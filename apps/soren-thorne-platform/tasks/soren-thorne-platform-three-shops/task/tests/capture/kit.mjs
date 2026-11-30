// The capture helpers: Playwright with the task's settings applied. Self-contained (Node and
// Playwright only), so the capture runs outside any harness. The picture and text formats follow
// the pilot harness's capture kit, so a scripted save and an agent's save of the same state match:
//
//   configure({ baseUrl, outDir, clocks, ... })        once, before anything else
//   const page = await open({ clock: 'A' });           a fresh browser at clock A, held on every page
//   await goto(page, '/shop?store=fort-greene');
//   await shoot(page, 'V03', 'listing', { saves: ['full', 's1', 's2'] });
//   await shoot(page, 'V11', 'c2', { saves: ['open', 'full'], drawer });   drawer: a locator or handle
//   await saveStorage(page, 'V07', 'cart-lines', 'st-pickup-cart');
//   await done();
//
// Pictures go to <outDir>/screens/<view>-<detail>-<save>.png (a full save taller than the tile
// height is saved as -full-01.png, -02, … top to bottom); text to <outDir>/text/<view>.txt, one
// section per state.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

export const settings = {
  baseUrl: null,
  outDir: null,
  viewport: { width: 1440, height: 900 },
  focusScale: 2,
  timezone: 'America/New_York',
  locale: 'en-US',
  clocks: {},
  nowParam: true, // the site reads ?now=; every page a context opens carries its clock
  tileHeight: 2576,
  maxPicture: 3000,
  keepLineBreaks: true,
};

export function configure(values) {
  Object.assign(settings, values);
  if (!settings.baseUrl) throw new Error('capture kit: configure() needs a baseUrl.');
  if (!settings.outDir) throw new Error('capture kit: configure() needs an outDir.');
  settings.baseUrl = settings.baseUrl.replace(/\/$/, '');
}

// ------------------------------------------------------------------ Playwright

/** Playwright's chromium, from wherever it's installed: next to these scripts, the working folder, or $PLAYWRIGHT_FROM. */
async function loadChromium() {
  const errors = [];
  try {
    const mod = await import('playwright');
    if (mod.chromium) return mod.chromium;
  } catch (error) {
    errors.push(error.message.split('\n')[0]);
  }
  const roots = [process.env.PLAYWRIGHT_FROM, process.cwd()].filter(Boolean);
  for (const root of roots) {
    for (const name of ['playwright', 'playwright-core']) {
      try {
        const mod = createRequire(path.join(path.resolve(root), 'noop.js'))(name);
        if (mod.chromium) return mod.chromium;
      } catch (error) {
        errors.push(error.message.split('\n')[0]);
      }
    }
  }
  throw new Error(`capture kit: Playwright isn't installed where these scripts can find it. Run \`npm i playwright && npx playwright install chromium\` in this folder or the working folder, or set PLAYWRIGHT_FROM to a folder whose node_modules has it.\n${errors.join('\n')}`);
}

let browser;
let launching;
const contexts = new Set();
const contextNow = new WeakMap();
/** Per context: the page errors and failed responses seen, for the capture log. */
export const contextLog = new WeakMap();

/**
 * The instant at which clocks in `timeZone` read `local` ("2026-11-14T14:00"): the site's own
 * time zone, whatever zone this machine is in.
 */
function instantIn(local, timeZone) {
  const [date, time = '00:00'] = local.split('T');
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute, second = 0] = time.split(':').map(Number);
  if (!timeZone) return new Date(year, month - 1, day, hour, minute, second);
  const wall = Date.UTC(year, month - 1, day, hour, minute, second);
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23',
    year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
  });
  const offsetAt = (ms) => {
    const p = Object.fromEntries(format.formatToParts(new Date(ms)).map((part) => [part.type, Number(part.value)]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ms;
  };
  let ms = wall - offsetAt(wall);
  ms = wall - offsetAt(ms); // a second pass settles the hours around a clock change
  return new Date(ms);
}

/**
 * A page in a fresh browser context at a named clock: 1440px wide, the site's time zone and
 * locale, the browser clock frozen, and ?now= on every page the context loads on the site
 * (links, forms, redirects and new tabs too, not only goto). No cookies, no storage.
 */
export async function open({ clock }) {
  const at = settings.clocks[String(clock).trim().toUpperCase()];
  if (!at) throw new Error(`capture kit: no clock "${clock}" (clocks: ${Object.keys(settings.clocks).join(', ')}).`);
  if (!browser) {
    launching ??= loadChromium().then((chromium) => chromium.launch());
    browser = await launching;
  }
  const context = await browser.newContext({
    viewport: { ...settings.viewport },
    deviceScaleFactor: settings.focusScale,
    timezoneId: settings.timezone,
    locale: settings.locale,
  });
  contexts.add(context);
  contextNow.set(context, at);
  const log = { errors: [], failed: [] };
  contextLog.set(context, log);
  await context.clock.setFixedTime(instantIn(at, settings.timezone));
  if (settings.nowParam) {
    await context.addInitScript(({ origin, now }) => {
      try {
        if (location.origin !== origin) return;
        const here = new URL(location.href);
        if (here.searchParams.has('now')) return;
        here.searchParams.set('now', now);
        history.replaceState(history.state, '', here.href);
      } catch {
        // a page that can't be rewritten keeps its own URL; the frozen browser clock still holds
      }
    }, { origin: new URL(settings.baseUrl).origin, now: at });
  }
  const page = await context.newPage();
  context.on('page', (p) => watch(p, log));
  watch(page, log);
  return page;
}

function watch(page, log) {
  page.on('pageerror', (error) => log.errors.push(String(error.message ?? error).split('\n')[0]));
  page.on('console', (message) => {
    if (message.type() === 'error') log.errors.push(message.text().split('\n')[0]);
  });
  page.on('response', (response) => {
    if (response.status() >= 400 && response.url().startsWith(settings.baseUrl)) {
      log.failed.push(`${response.request().method()} ${new URL(response.url()).pathname} → ${response.status()}`);
    }
  });
}

export const clockOf = (page) => contextNow.get(page.context());

/** The full URL for a path on the site, with the clock's ?now=. */
export function url(pathAndQuery, now) {
  const target = new URL(pathAndQuery, `${settings.baseUrl}/`);
  if (settings.nowParam && now && !target.searchParams.has('now')) target.searchParams.set('now', now);
  return target.toString();
}

/**
 * Load a path at the page's clock, and wait until the page's own requests (live stock, say) have
 * finished, so a control is used in the state a customer would see. Returns the HTTP status.
 * `settle: false` skips the scroll-through.
 */
export async function goto(page, pathAndQuery, { settle: wait = true } = {}) {
  const response = await page.goto(url(pathAndQuery, clockOf(page)), { waitUntil: 'load' });
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  if (wait) await settle(page);
  else await page.evaluate(() => document.fonts.ready).catch(() => {});
  return response?.status() ?? 0;
}

/**
 * Wait until the page looks the way a customer would see it: scroll through it once so lazy
 * images and scroll-reveal effects have fired, then wait for fonts and images.
 */
export async function settle(page) {
  await page.waitForLoadState('load').catch(() => {});
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    for (const img of document.images) if (img.loading === 'lazy') img.loading = 'eager';
    const startX = window.scrollX;
    const startY = window.scrollY;
    const bottom = () => document.documentElement.scrollHeight - window.innerHeight;
    const step = Math.max(200, Math.floor(window.innerHeight * 0.8));
    for (let y = 0; y < bottom(); y += step) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await sleep(60);
    }
    window.scrollTo({ top: Math.max(0, bottom()), behavior: 'instant' });
    await sleep(60);
    window.scrollTo({ left: startX, top: startY, behavior: 'instant' });
    await document.fonts.ready;
    const loaded = Promise.all(
      [...document.images]
        .filter((img) => !img.complete)
        .map((img) => new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        })),
    );
    await Promise.race([loaded, sleep(8000)]);
    await sleep(150);
  });
}

// ------------------------------------------------------------------ saves

const slug = (value) => String(value).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export function baseName(view, detail) {
  const id = String(view).trim();
  if (!/^V\d+$/.test(id)) throw new Error(`capture kit: "${view}" isn't a view id like V07.`);
  const extra = detail ? slug(detail) : '';
  return extra ? `${id}-${extra}` : id;
}

const SAVES = ['open', 'full', 's1', 's2'];

/**
 * Save a state: shoot(page, 'V07', 'polo-xs', { saves: ['open', 'full'] }).
 * Options: saves (open, full, s1, s2); drawer (a locator or element handle: `open` is the drawer as it
 * shows in the 1440×900 window, `full` makes the window just tall enough for all of it); focus (a
 * locator, handle or selector: a sharp close-up, <name>-focus.png); text: false skips the page text.
 * Returns the files saved, relative to outDir.
 */
export async function shoot(page, view, detail, { saves = [], drawer, focus, text = true, settle: wait = true } = {}) {
  const name = baseName(view, detail);
  const screens = path.join(settings.outDir, 'screens');
  fs.mkdirSync(screens, { recursive: true });
  if (wait) await settle(page);
  const saved = [];
  if (saves.length) saved.push(...(await shootSaves(page, name, saves, drawer)));
  if (focus) {
    const file = path.join(screens, `${name}-focus.png`);
    const target = typeof focus === 'string' ? page.locator(focus).first() : focus;
    const area = await target.boundingBox().catch(() => null);
    const big = area && Math.max(area.width, area.height) * settings.focusScale > settings.maxPicture;
    await target.screenshot({ path: file, scale: big ? 'css' : 'device', animations: 'disabled' });
    saved.push(file);
  }
  if (text) saved.push(await saveText(page, view, detail));
  return saved.map((file) => path.relative(settings.outDir, file));
}

async function shootSaves(page, name, saves, drawer) {
  const unknown = saves.filter((s) => !SAVES.includes(s));
  if (unknown.length) throw new Error(`capture kit: saves are ${SAVES.join(', ')}; got ${JSON.stringify(saves)}.`);
  const screens = path.join(settings.outDir, 'screens');
  const file = (save) => path.join(screens, `${name}-${save}.png`);
  const shot = (save, opts = {}) => page.screenshot({ path: file(save), scale: 'css', animations: 'disabled', ...opts });
  const tile = settings.tileHeight;
  if (saves.includes('full')) {
    const pattern = new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-full(-\\d+)?\\.png$`);
    for (const old of fs.readdirSync(screens)) if (pattern.test(old)) fs.rmSync(path.join(screens, old));
  }
  const box = page.viewportSize() ?? { ...settings.viewport };
  const tiled = async (height, fullPage) => {
    const out = [];
    const count = Math.ceil(height / tile);
    for (let i = 0; i < count; i += 1) {
      const target = path.join(screens, `${name}-full-${String(i + 1).padStart(2, '0')}.png`);
      const y = i * tile;
      await page.screenshot({
        path: target, scale: 'css', animations: 'disabled', fullPage,
        clip: { x: 0, y, width: box.width, height: Math.min(tile, height - y) },
      });
      out.push(target);
    }
    return out;
  };
  const toTop = (y = 0) => page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
  const saved = [];
  for (const save of saves) {
    if (save === 'open') {
      if (!drawer) await toTop(0);
      await page.waitForTimeout(100);
      await shot('open');
      saved.push(file('open'));
    } else if (save === 's1' || save === 's2') {
      await toTop(save === 's1' ? 0 : box.height);
      await page.waitForTimeout(150);
      await shot(save);
      saved.push(file(save));
    } else if (drawer) {
      const target = typeof drawer === 'string' ? page.locator(drawer).first() : drawer;
      const needed = await target.evaluate((el) => {
        // The drawer's own height, or what its scrolling parts would need to show everything.
        let extra = 0;
        for (const e of [el, ...el.querySelectorAll('*')]) {
          const style = getComputedStyle(e);
          if (/(auto|scroll)/.test(`${style.overflowY}`) && e.scrollHeight > e.clientHeight) extra += e.scrollHeight - e.clientHeight;
        }
        const rect = el.getBoundingClientRect();
        return Math.ceil(Math.max(rect.bottom, rect.top + el.scrollHeight) + extra);
      });
      const height = Math.min(Math.max(box.height, needed), 8000);
      await page.setViewportSize({ width: box.width, height });
      await page.waitForTimeout(300);
      if (height > tile) saved.push(...(await tiled(height, false)));
      else {
        await shot('full');
        saved.push(file('full'));
      }
      await page.setViewportSize(box);
      await page.waitForTimeout(150);
    } else {
      // From the top: a full-page picture taken while scrolled draws a sticky header where the window was.
      await toTop(0);
      await page.waitForTimeout(150);
      const height = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
      if (height > tile) saved.push(...(await tiled(height, true)));
      else {
        await shot('full', { fullPage: true });
        saved.push(file('full'));
      }
    }
  }
  return saved;
}

/** A localStorage value (the stored cart lines) as text, under its own heading in text/<view>.txt. */
export async function saveStorage(page, view, detail, key) {
  const name = baseName(view, detail);
  const raw = await page.evaluate((k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  }, key);
  let body = raw === null ? `(nothing stored under "${key}")` : raw;
  try {
    if (raw !== null) body = JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    // not JSON: keep it as it is
  }
  const file = writeSection(view, name, `===== ${name} · localStorage "${key}" =====`, body);
  return path.relative(settings.outDir, file);
}

/** The page's visible text, as a section of text/<view>.txt. Saving the same state again replaces it. */
export async function saveText(page, view, detail) {
  const name = baseName(view, detail);
  const body = await page.evaluate(visibleText, { keepLineBreaks: settings.keepLineBreaks });
  const where = new URL(page.url());
  return writeSection(view, name, `===== ${name} · ${where.pathname}${where.search} =====`, body);
}

/** The sections of a text file: Map name → lines. */
export function readSections(file) {
  const sections = new Map();
  if (!fs.existsSync(file)) return sections;
  let key = null;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const match = /^===== (\S+) · .* =====$/.exec(line);
    if (match) {
      key = match[1];
      sections.set(key, [line]);
    } else if (key) {
      sections.get(key).push(line);
    }
  }
  return sections;
}

export function writeSections(file, sections) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [...sections.values()].map((lines) => lines.join('\n').trimEnd()).join('\n\n') + '\n');
}

function writeSection(view, name, heading, body) {
  const file = path.join(settings.outDir, 'text', `${String(view).trim()}.txt`);
  const sections = readSections(file);
  sections.set(name, [heading, body, '']);
  writeSections(file, sections);
  return file;
}

/** Close everything. */
export async function done() {
  for (const context of contexts) await context.close().catch(() => {});
  contexts.clear();
  if (browser) await browser.close().catch(() => {});
  browser = undefined;
  launching = undefined;
}

export async function closeContext(page) {
  const context = page.context();
  contexts.delete(context);
  await context.close().catch(() => {});
}

// ------------------------------------------------------------------ page text (runs in the page)

// Copied word for word from the pilot harness's tools/capture-kit.mjs, so scripted and agent text match.
/**
 * Runs in the page. The text a customer can actually see, in reading order:
 * nothing from closed drawers, collapsed panels or hidden elements, which a
 * plain innerText would include. Controls are marked so the text can be read
 * without the picture: [Small ▾] for a select and its current choice,
 * (disabled) and (selected) after buttons and options in that state.
 */
function visibleText({ keepLineBreaks = false } = {}) {
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = window.innerHeight;
  const pageWidth = Math.max(viewportWidth, document.documentElement.scrollWidth);
  const pageHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
  const lines = [];
  let line = '';
  let lastBlock = null;

  const flush = () => {
    const text = line.replace(/\s+/g, ' ').trim();
    if (text) lines.push(text);
    line = '';
  };
  const blockOf = (element) => {
    for (let e = element; e; e = e.parentElement) {
      const display = getComputedStyle(e).display;
      if (!display.startsWith('inline') && display !== 'contents') return e;
    }
    return document.body;
  };
  // `clipsItself`: text is clipped by its own parent; a control isn't clipped by itself.
  const seen = (element, rect, clipsItself) => {
    if (!rect || rect.width < 1 || rect.height < 1) return false;
    // No box, inside a closed <details> or other content-visibility: hidden, or invisible.
    if (!element.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
    let fixed = false;
    for (let e = element; e && e !== document.documentElement; e = e.parentElement) {
      const style = getComputedStyle(e);
      if (style.position === 'fixed') fixed = true;
      if ((clipsItself || e !== element) && /hidden|clip/.test(`${style.overflowX} ${style.overflowY}`)) {
        const box = e.getBoundingClientRect();
        if (rect.bottom <= box.top + 1 || rect.top >= box.bottom - 1 || rect.right <= box.left + 1 || rect.left >= box.right - 1) {
          return false; // clipped away by a collapsed or off-canvas container
        }
      }
    }
    if (fixed) {
      return rect.right > 0 && rect.left < viewportWidth && rect.bottom > 0 && rect.top < viewportHeight;
    }
    const left = rect.left + window.scrollX;
    const top = rect.top + window.scrollY;
    return left + rect.width > 0 && left < pageWidth && top + rect.height > 0 && top < pageHeight;
  };
  const marks = (element) => {
    const control = element.closest('button, a, [role="button"], [role="tab"], [role="option"], [role="radio"], label, summary');
    if (!control) return '';
    let out = '';
    if (control.disabled || control.getAttribute('aria-disabled') === 'true') out += ' (disabled)';
    const on = ['aria-pressed', 'aria-selected', 'aria-checked', 'aria-current'].some((name) => {
      const value = control.getAttribute(name);
      return value && value !== 'false';
    });
    const input = control.matches('label') ? control.control ?? control.querySelector('input') : null;
    if (on || (input && (input.type === 'radio' || input.type === 'checkbox') && input.checked)) out += ' (selected)';
    return out;
  };
  let lastRect = null;
  const emit = (text, element, rect, clipsItself) => {
    if (!text.trim() || !seen(element, rect, clipsItself)) return;
    const block = blockOf(element);
    if (block !== lastBlock) {
      flush();
      lastBlock = block;
    } else if (lastRect && line && !/\s$/.test(line) && !/^\s/.test(text)) {
      // Two pieces set apart on screen (a label and its value) shouldn't run together.
      if (rect.top >= lastRect.bottom - 2 || rect.left - lastRect.right > 3) line += ' ';
    }
    lastRect = rect;
    line += text;
  };
  const cased = (text, element) => {
    const transform = getComputedStyle(element).textTransform;
    if (transform === 'uppercase') return text.toUpperCase();
    if (transform === 'lowercase') return text.toLowerCase();
    return text;
  };

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (node.nodeType === Node.TEXT_NODE) return NodeFilter.FILTER_ACCEPT;
      if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|OPTION|OPTGROUP)$/i.test(node.tagName)) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.nodeType === Node.TEXT_NODE) {
      const element = node.parentElement;
      if (!element || !node.nodeValue.trim()) {
        if (line && /\s$/.test(node.nodeValue ?? '') && !line.endsWith(' ')) line += ' ';
        continue;
      }
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = [...range.getClientRects()].filter((r) => r.width >= 1 && r.height >= 1);
      const preformatted = keepLineBreaks && node.nodeValue.includes('\n') &&
        /^(pre|pre-wrap|pre-line|break-spaces)$/.test(getComputedStyle(element).whiteSpace);
      if (preformatted && seen(element, rects[0], true)) {
        // An email or text message: keep its lines, and the blank lines between its paragraphs.
        const parts = cased(node.nodeValue, element).split('\n');
        parts.forEach((part, index) => {
          if (index > 0) {
            flush();
            if (!part.trim() && lines.length && lines.at(-1) !== '') lines.push('');
          }
          if (part.trim()) emit(part, element, rects[0], true);
        });
        lastRect = rects.at(-1);
        continue;
      }
      emit(cased(node.nodeValue, element) + marks(element), element, rects[0], true);
      if (rects.length > 1 && lastRect === rects[0]) lastRect = rects.at(-1);
    } else if (node.tagName === 'SELECT') {
      const chosen = node.selectedOptions[0]?.textContent.trim() ?? '';
      emit(` [${chosen} ▾]${node.disabled ? ' (disabled)' : ''} `, node, node.getBoundingClientRect());
    } else if (node.tagName === 'INPUT' || node.tagName === 'TEXTAREA') {
      const type = (node.getAttribute('type') || 'text').toLowerCase();
      if (['hidden', 'radio', 'checkbox', 'submit', 'button', 'image', 'file'].includes(type)) {
        if (type === 'submit' || type === 'button') emit(` ${node.value}${node.disabled ? ' (disabled)' : ''} `, node, node.getBoundingClientRect());
        continue;
      }
      const shown = node.value ? node.value : node.placeholder ? `${node.placeholder} (placeholder)` : '';
      emit(` [field: ${shown}] `, node, node.getBoundingClientRect());
    }
  }
  flush();
  return lines.join('\n');
}

