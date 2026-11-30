// The capture agent's kit: Playwright with this run's settings applied.
//
//   import { open, goto, shoot, done } from '<this file>';
//   const page = await open();                       // fresh context, clock frozen
//   await goto(page, '/');
//   await shoot(page, 'B1', { focus: 'main' });      // screens/B1.png, screens/B1-focus.png, text/B1.txt
//   await done();
//
// Settings come from kit.json, which the harness writes into the run's
// eval/capture/ folder from the run's site: the window, the moment the clock is
// frozen at, the site's time zone and locale, and whether the site reads ?now=.
// Run scripts from that folder (or from eval/).
//
// A task with named clocks (kit.json "clocks", e.g. { "A": "2026-11-14T14:00" })
// also gets, without changing anything above for older tasks:
//   open({ clock: 'B' })                    the context's clock, held on every page it opens
//                                           (kit.json "clock.holdAcrossPages")
//   shoot(page, 'V03', { saves: ['full', 's1', 's2'] })
//                                           screens/V03-full.png, V03-s1.png, V03-s2.png
//   shoot(page, 'V11', 'c2', { saves: ['open', 'full'], drawer: '.drawer' })
//                                           the drawer as it opens, and all of it in one picture
//   saveStorage(page, 'V07', 'cart-lines', 'st-pickup-cart')
//                                           a localStorage value, into text/V07.txt
//   shoot(page, 'V07', 'polo-accordions', { saves: ['full'], openAll: true })
//                                           the page with every collapsed section opened by the kit,
//                                           and any control that opens a dialog or pop-up (a size
//                                           guide) left closed (logged in capture/kit-log.jsonl,
//                                           which stage checks)
// A save the task's capture script made (capture/script/saves.json) is never saved over.
// Every wait (goto, shoot) also waits, up to 30 seconds (kit.json "loadingTimeoutMs"), until the
// page shows no loading state: no visible aria-busy="true", and no visible status or line that
// reads "Loading…". A page still loading after that isn't saved: shoot() logs why in
// capture/kit-log.jsonl and returns no files, so the save is left missing. settle: false saves the
// page as it is.
// and page text that keeps the line breaks of pre-formatted text (kit.json
// "text.keepLineBreaks"), so an email or a text message reads as it's sent.
//
// A site that runs as several apps (kit.json "stacks": one stack per clock, each with its own
// origins, e.g. { "A": { "web": "http://127.0.0.1:59700", "desk": …, "office": … } }) also gets:
//   open({ clock: 'B', desk: 'fort-greene' })   a browser at clock B, signed in to the desk at that
//                                               shop (kit.json "logins": a shop, a role or an email)
//   open({ clock: 'B', office: 'owner' })       … signed in to the back office
//   open({ clock: 'B', customer: 'x@example.com' })  … signed in to the storefront as that customer
//   goto(page, '/desk/stock')                   each path on its own app's origin, by its prefix
//                                               (kit.json "apps"; anything else is the storefront)
//   originOf(page, 'api')                       an origin of the page's own stack
// ?now= goes on every page of every app origin of that clock, however it was reached.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

export const kit = loadSettings();

let browser;
const contexts = new Set();
// The clock each context was opened at. A page opened later in the same context
// (a link that opens a new tab) has the same clock.
const contextNow = new WeakMap();
const pageNow = {
  get: (page) => contextNow.get(page.context()),
};
// The stack (one clock's origins) each context was opened on, where the run has stacks.
const contextStack = new WeakMap();

function loadSettings() {
  const candidates = [];
  if (process.env.CAPTURE_KIT) candidates.push(process.env.CAPTURE_KIT);
  let dir = process.cwd();
  for (let i = 0; i < 4; i += 1) {
    candidates.push(path.join(dir, 'kit.json'), path.join(dir, 'capture', 'kit.json'));
    dir = path.dirname(dir);
  }
  for (const file of candidates) {
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  }
  throw new Error("capture-kit: no kit.json found. Run your script from the run's eval/capture/ folder.");
}

/**
 * The instant at which clocks in `timeZone` read `local` ("2026-11-14T14:00").
 * The site's own time zone, whatever zone this machine is in.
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
 * A page in a fresh browser context: 1440px wide, in the site's time zone and
 * locale, and the browser clock frozen at the run's time (or at `now`,
 * "YYYY-MM-DDTHH:mm"). Nothing carries over from other contexts: no cookies and
 * no storage, so nothing a customer chose earlier.
 */
export async function open({ now, clock, desk, office, customer } = {}) {
  if (now && clock) throw new Error('capture-kit: open() takes a clock letter or a time, not both.');
  let at = now ?? kit.clock.now;
  let letter = null;
  if (clock !== undefined) {
    letter = String(clock).trim().toUpperCase();
    const named = kit.clocks?.[letter];
    if (!named) {
      throw new Error(`capture-kit: no clock "${clock}". This run's clocks: ${Object.keys(kit.clocks ?? {}).join(', ') || 'none'}.`);
    }
    at = named;
  }
  // A run with stacks: each clock is served by its own stack, so the clock picks the origins.
  let stack = null;
  if (kit.stacks) {
    letter ??= Object.keys(kit.clocks ?? {}).find((k) => kit.clocks[k] === at) ?? null;
    stack = letter ? kit.stacks[letter] : null;
    if (!stack) {
      throw new Error(`capture-kit: this run serves each clock from its own stack, so open() needs a clock letter (${Object.keys(kit.stacks).join(', ')}).`);
    }
  } else if (desk || office || customer) {
    throw new Error('capture-kit: signing in needs a run with stacks (kit.json "stacks" and "logins").');
  }
  browser ??= await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: kit.viewport.width, height: kit.viewport.height },
    deviceScaleFactor: kit.focusScale ?? 2,
    timezoneId: kit.clock.timezone || undefined,
    locale: kit.locale || 'en-US', // a kit.json from before sites has none: those runs were all en-US
  });
  contexts.add(context);
  contextNow.set(context, at);
  if (stack) contextStack.set(context, stack);
  // The browser clock is the context's, so every page in it reads the same time. Where the site
  // also reads ?now= and the task asks for it, every page the context loads on the site carries it
  // too, however it was reached: a link, a form, a redirect or a new tab, not only goto().
  // With stacks, that's every app origin of the context's clock (each app keeps its own ?now=).
  await context.clock.setFixedTime(instantIn(at, kit.clock.timezone));
  if (kit.clock.nowParam && kit.clock.holdAcrossPages) {
    await context.addInitScript(({ origins, now: when }) => {
      try {
        if (!origins.includes(location.origin)) return;
        const here = new URL(location.href);
        if (here.searchParams.has('now')) return;
        here.searchParams.set('now', when);
        history.replaceState(history.state, '', here.href);
      } catch {
        // a page that can't be rewritten keeps its own URL; the frozen browser clock still holds
      }
    }, { origins: stack ? appOrigins(stack) : [new URL(kit.baseUrl).origin], now: at });
  }
  const page = await context.newPage();
  // Sign-ins, one app at a time: each app's session cookie is its own, so one browser can hold all three.
  if (desk) await signIn(page, 'desk', desk);
  if (office) await signIn(page, 'office', office === true ? 'owner' : office);
  if (customer) await signIn(page, 'web', customer);
  return page;
}

/** The clock a page's context was opened at ("2026-11-14T14:00"). */
export const clockOf = (page) => pageNow.get(page) ?? kit.clock.now;

/** The origins of a stack's apps that people open in a browser (kit.json "apps"; the storefront at least). */
function appOrigins(stack) {
  const names = Object.keys(kit.apps ?? { web: {} });
  return [...new Set(names.map((app) => stack[app]).filter(Boolean).map((u) => new URL(u).origin))];
}

/** The app a path belongs to: the one whose prefix it starts with (kit.json "apps"), else the storefront. */
function appFor(pathname) {
  let best = null;
  for (const [app, spec] of Object.entries(kit.apps ?? {})) {
    const prefix = String(spec?.prefix ?? '').replace(/\/+$/, '');
    if (!prefix) continue;
    if ((pathname === prefix || pathname.startsWith(`${prefix}/`)) && (!best || prefix.length > best.prefix.length)) best = { app, prefix };
  }
  return best?.app ?? kit.defaultApp ?? 'web';
}

/** An origin of the page's own stack: originOf(page, 'api'), originOf(page, 'desk'). */
export function originOf(page, app) {
  const stack = contextStack.get(page.context());
  if (!stack) throw new Error('capture-kit: originOf() is for runs with stacks, on a page from open({ clock }).');
  if (!stack[app]) throw new Error(`capture-kit: this run's stacks have no "${app}" (they have ${Object.keys(stack).join(', ')}).`);
  return stack[app];
}

/**
 * The full URL for a path on the site. Where the site supports it, this adds
 * ?now= so the site's own clock agrees with the frozen browser clock.
 * With stacks, the path goes to its own app's origin in `stack` (a page's clock).
 */
export function url(pathAndQuery = '/', { now, stack } = {}) {
  let target;
  if (stack) {
    const probe = new URL(pathAndQuery, 'http://x.invalid');
    target = /^[a-z][a-z0-9+.-]*:/i.test(pathAndQuery) ? new URL(pathAndQuery) : new URL(pathAndQuery, stack[appFor(probe.pathname)]);
    if (!appOrigins(stack).includes(target.origin)) return target.toString();
  } else {
    target = new URL(pathAndQuery, kit.baseUrl);
  }
  if (kit.clock.nowParam && !target.searchParams.has('now')) {
    target.searchParams.set('now', now ?? kit.clock.now);
  }
  return target.toString();
}

/** Go to a path on the site with the page's clock, and wait for it to settle. */
export async function goto(page, pathAndQuery = '/') {
  await page.goto(url(pathAndQuery, { now: pageNow.get(page), stack: contextStack.get(page.context()) }), { waitUntil: 'load' });
  await settle(page);
  return page;
}

/**
 * Signs the page's browser in to an app, the way a person does in development: the app's dev
 * sign-in page (kit.json "logins.<app>.page", "?as=<email>"), at the page's clock. `who` is a key
 * of logins.<app>.users (a shop such as "fort-greene", or a role such as "owner") or an email.
 * Confirmed with the app's own session endpoint; if the page didn't sign in, the sign-in API is
 * called once from the page. Throws when neither works. Logged in capture/kit-log.jsonl.
 */
export async function signIn(page, app, who) {
  const login = kit.logins?.[app];
  if (!login) throw new Error(`capture-kit: no sign-in for "${app}" (kit.json "logins" has ${Object.keys(kit.logins ?? {}).join(', ') || 'none'}).`);
  const stack = contextStack.get(page.context());
  if (!stack) throw new Error('capture-kit: signIn() is for runs with stacks, on a page from open({ clock }).');
  const email = login.users?.[who] ?? (String(who).includes('@') ? String(who) : null);
  if (!email) throw new Error(`capture-kit: "${who}" isn't one of ${app}'s sign-ins (${Object.keys(login.users ?? {}).join(', ') || 'none'}), or an email.`);
  const origin = stack[app];
  const same = (s) => String(s?.email ?? '').toLowerCase() === email.toLowerCase();
  // The session is read with the browser's own cookies but outside the page (context.request), so a
  // page that navigates while signing in can't interrupt the check.
  const request = page.context().request;
  const readSession = async () => {
    try {
      const response = await request.get(new URL(login.session, origin).toString(), { timeout: 5000, failOnStatusCode: false });
      return response.ok() ? await response.json() : null;
    } catch {
      return null;
    }
  };
  const target = url(`${login.page}?as=${encodeURIComponent(email)}`, { now: clockOf(page), stack });
  await page.goto(target, { waitUntil: 'load' });
  let session = null;
  let how = 'page';
  for (let i = 0; i < 40 && !same(session); i += 1) {
    session = await readSession();
    if (!same(session)) await new Promise((resolve) => setTimeout(resolve, 250));
  }
  if (!same(session) && login.api) {
    how = 'api';
    await request.post(new URL(login.api, origin).toString(), { data: { email }, timeout: 10000, failOnStatusCode: false }).catch(() => null);
    session = await readSession();
  }
  // Let the app finish wherever its sign-in page sends it before the script goes on.
  await page.waitForLoadState('load').catch(() => {});
  logShot({ signIn: app, who, email, how, ok: same(session), url: origin });
  if (!same(session)) throw new Error(`capture-kit: couldn't sign in to ${app} as ${email} at ${origin} (session: ${JSON.stringify(session)}).`);
  return session;
}

/**
 * What the page shows as still loading, as short labels: a visible element marked
 * aria-busy="true", a visible role="status" or role="progressbar" that reads "Loading…", or a
 * visible line of text that reads only "Loading…" (or "Loading messages…"). Empty when none.
 */
async function loadingNow(page) {
  try {
    return await page.evaluate(() => {
      const shown = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
      const said = (el) => (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim();
      const reads = (text) => /^loading\b[^.!?]{0,60}(…|\.\.\.)?$/i.test(text);
      const out = [];
      for (const el of document.querySelectorAll('[aria-busy="true"]')) if (shown(el)) out.push(`busy: ${said(el).slice(0, 60) || el.tagName.toLowerCase()}`);
      for (const el of document.querySelectorAll('[role="status"], [role="progressbar"]')) if (shown(el) && reads(said(el))) out.push(said(el).slice(0, 60));
      for (const el of document.body?.querySelectorAll('p, li, span, div, td, h1, h2, h3') ?? []) {
        if (el.children.length) continue;
        const text = said(el);
        if (text.length <= 70 && /^loading\b/i.test(text) && /(…|\.\.\.)$/.test(text) && shown(el)) out.push(text);
      }
      return [...new Set(out)];
    });
  } catch {
    // The page is navigating: wait for it, and count it as loading this time.
    await page.waitForLoadState('load').catch(() => {});
    return ['the page was navigating'];
  }
}

// The URL where each page last ran out the wait, so a page that never stops loading costs the
// whole wait once per visit, not at every settle.
const stuckAt = new WeakMap();

/**
 * Wait, up to kit.json "loadingTimeoutMs" (30 seconds), until the page shows no loading state
 * twice in a row, a quarter second apart. A page that already ran out the wait at this URL gets a
 * one-second look. Returns what still showed as loading when the time ran out, or null.
 */
export async function waitLoaded(page, timeoutMs = kit.loadingTimeoutMs ?? 30000) {
  const end = Date.now() + (stuckAt.get(page) === page.url() ? Math.min(timeoutMs, 1000) : timeoutMs);
  let clear = 0;
  for (;;) {
    const now = await loadingNow(page);
    clear = now.length ? 0 : clear + 1;
    if (clear >= 2) {
      stuckAt.delete(page);
      return null;
    }
    if (Date.now() >= end) {
      if (!now.length) return null;
      stuckAt.set(page, page.url());
      return now;
    }
    await page.waitForTimeout(250);
  }
}

/**
 * Wait until the page looks the way a customer would see it: wait until it shows
 * no loading state (waitLoaded()), scroll through it once so lazy images and
 * scroll-reveal effects have fired, then wait for fonts and images. Returns what
 * still showed as loading after the wait, or null.
 */
export async function settle(page) {
  await page.waitForLoadState('load').catch(() => {});
  await waitLoaded(page);
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    // A full-page picture shows the whole page at once, so nothing may still be waiting to load.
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
  return waitLoaded(page);
}

const slug = (value) => String(value).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function baseName(state, detail) {
  const id = String(state).trim();
  if (!/^[A-Za-z]+\d+$/.test(id)) throw new Error(`capture-kit: "${state}" isn't a state id like B5 or C3.`);
  if (kit.states?.length && !kit.states.includes(id)) {
    console.warn(`capture-kit: ${id} isn't one of this run's states (${kit.states.join(', ')}).`);
  }
  const extra = detail ? slug(detail) : '';
  return extra ? `${id}-${extra}` : id;
}

/**
 * Save a state.
 *
 *   shoot(page, 'B5')                              screens/B5.png, text/B5.txt
 *   shoot(page, 'B5', 's')                         screens/B5-s.png
 *   shoot(page, 'B5', 's', { focus: '.buy-box' })  ... and screens/B5-s-focus.png
 *
 * The main picture is the full page at 1440px. `focus` adds a sharp close-up
 * of one part: a Playwright locator, a selector, or a { x, y, width, height }
 * rectangle in page coordinates. Pass an array for several close-ups.
 * Options: fullPage: false skips the full-page picture; text: false skips the
 * text file; settle: false skips the wait.
 */
export async function shoot(page, state, detail, options) {
  if (detail && typeof detail === 'object') [detail, options] = [undefined, detail];
  const { focus, fullPage = true, text = true, settle: wait = true, saves, drawer, openAll = false } = options ?? {};
  const name = baseName(state, detail);
  // A save the task's capture script made stays as it made it (capture/script/saves.json, written
  // by the harness once the script has run): the kit won't save over it, even after it's deleted.
  const keys = saves !== undefined ? saves.map((save) => `${name}-${save}`) : fullPage ? [name] : [];
  const theirs = keys.filter((key) => scriptSaves().has(key));
  if (theirs.length) {
    throw new Error(`capture-kit: ${theirs.join(', ')} ${theirs.length === 1 ? 'is a save' : 'are saves'} the capture script made, kept as it made ${theirs.length === 1 ? 'it' : 'them'}. Don't redo or replace a script's save: pass only the saves still missing, and note in capture.md anything about a script's save that looks wrong.`);
  }
  const screens = path.join(kit.evalDir, 'screens');
  fs.mkdirSync(screens, { recursive: true });
  let loading = wait ? await settle(page) : null;
  // openAll: every collapsed section of the page opened by the kit itself, not left to the script.
  const opened = openAll && !loading ? await openCollapsed(page) : null;
  if (opened && wait) loading = await settle(page);
  // Still loading after the wait: nothing is saved, so the save is left missing, with the reason.
  if (loading) {
    const seconds = Math.round((kit.loadingTimeoutMs ?? 30000) / 1000);
    logShot({ name, saves: saves ?? null, notSaved: `the page was still loading after ${seconds}s`, loading, url: page.url() });
    console.log(`not saved ${name}: the page was still loading after ${seconds}s (${loading.join('; ')}). Nothing was saved; try again, or pass settle: false to save it as it is.`);
    return [];
  }
  logShot({ name, saves: saves ?? null, openAll, opened, url: page.url() });

  const saved = [];
  if (saves !== undefined) {
    // Named saves: each picture is <name>-<save>.png, and there is no plain <name>.png.
    saved.push(...(await shootSaves(page, name, saves, drawer)));
  } else if (fullPage) {
    const file = path.join(screens, `${name}.png`);
    await page.screenshot({ path: file, fullPage: true, scale: 'css', animations: 'disabled' });
    saved.push(file);
  }
  const targets = focus === undefined || focus === null ? [] : Array.isArray(focus) ? focus : [focus];
  for (const [index, target] of targets.entries()) {
    const file = path.join(screens, `${name}-focus${targets.length > 1 ? index + 1 : ''}.png`);
    if (typeof target === 'object' && typeof target.screenshot !== 'function') {
      await page.screenshot({ path: file, fullPage: true, clip: target, scale: 'device', animations: 'disabled' });
    } else {
      const locator = typeof target === 'string' ? page.locator(target) : target;
      // A close-up is sharp (device scale), unless that would pass the size a reader takes in whole.
      const area = await locator.boundingBox().catch(() => null);
      const big = kit.maxPicture && area && Math.max(area.width, area.height) * (kit.focusScale ?? 2) > kit.maxPicture;
      await locator.screenshot({ path: file, scale: big ? 'css' : 'device', animations: 'disabled' });
    }
    saved.push(file);
  }
  if (text) saved.push(await saveText(page, state, detail));
  for (const file of saved) console.log(`saved ${path.relative(kit.evalDir, file)}`);
  return saved;
}

let scriptSaveKeys = null;
/** The saves the task's capture script made (capture/script/saves.json "saves"), read once. Empty before the script has run. */
function scriptSaves() {
  if (!scriptSaveKeys) {
    try {
      scriptSaveKeys = new Set(JSON.parse(fs.readFileSync(path.join(kit.evalDir, 'capture', 'script', 'saves.json'), 'utf8')).saves ?? []);
    } catch {
      scriptSaveKeys = new Set();
    }
  }
  return scriptSaveKeys;
}

/**
 * Opens what a page keeps collapsed: every <details>, and every control in the page's main content
 * marked aria-expanded="false" (an accordion button). Controls in the header, a nav, the footer or
 * a dialog, ones that open a menu (aria-haspopup), and ones that open a dialog or pop-up (a size
 * guide: by what they control, or by what appears when clicked, which is then closed again with
 * Escape) are left alone. Returns counts, the pop-up controls left closed (popups), and what is
 * still closed afterwards.
 */
async function openCollapsed(page) {
  const found = await page.evaluate(() => {
    const main = document.querySelector('main') ?? document.body;
    const POPUP = 'dialog, [role="dialog"], [role="alertdialog"], [aria-modal="true"], [popover]';
    const offLimits = (el) => el.closest('header, nav, footer, dialog, [role="dialog"], [aria-modal="true"]') || el.hasAttribute('aria-haspopup');
    const opensPopup = (el) => {
      const target = el.getAttribute('aria-controls') && document.getElementById(el.getAttribute('aria-controls'));
      return !!target && (target.matches(POPUP) || !!target.closest(POPUP));
    };
    const label = (el) => (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    const details = [...document.querySelectorAll('details')].filter((d) => !offLimits(d));
    let opened = 0;
    for (const d of details) {
      if (!d.open) {
        d.open = true;
        opened += 1;
      }
    }
    const popups = [];
    const toggles = [];
    for (const el of main.querySelectorAll('[aria-expanded="false"]')) {
      if (offLimits(el)) continue;
      if (opensPopup(el)) {
        el.setAttribute('data-kit-popup', '');
        popups.push(label(el));
      } else toggles.push(el);
    }
    toggles.forEach((el, i) => el.setAttribute('data-kit-toggle', String(i)));
    return { details: details.length, opened, toggles: toggles.length, popups };
  });
  const out = { details: found.details, opened: found.opened, toggled: 0, popups: found.popups, stillClosed: 0 };
  for (let i = 0; i < found.toggles; i += 1) {
    const tried = await page.evaluate(async (i) => {
      const el = document.querySelector(`[data-kit-toggle="${i}"]`);
      if (!el || el.getAttribute('aria-expanded') !== 'false') return null;
      const shown = (p) => (p.matches('[popover]') ? p.matches(':popover-open') : p.matches('dialog') ? p.open : p.getClientRects().length > 0 && getComputedStyle(p).visibility !== 'hidden');
      const open = () => [...document.querySelectorAll('dialog, [role="dialog"], [role="alertdialog"], [aria-modal="true"], [popover]')].filter(shown);
      const before = new Set(open());
      el.click();
      await new Promise((resolve) => setTimeout(resolve, 150));
      const appeared = open().filter((p) => !before.has(p));
      appeared.forEach((p) => p.setAttribute('data-kit-appeared', ''));
      return { popup: appeared.length > 0, label: (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60) };
    }, i);
    if (!tried) continue;
    if (!tried.popup) {
      out.toggled += 1;
      continue;
    }
    // It opened a dialog or pop-up, not a section of the page: closed again, as a person would.
    out.popups.push(tried.label);
    await page.evaluate((i) => document.querySelector(`[data-kit-toggle="${i}"]`)?.setAttribute('data-kit-popup', ''), i);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    await page.evaluate(() => {
      for (const p of document.querySelectorAll('[data-kit-appeared]')) {
        const stillOpen = p.matches('[popover]') ? p.matches(':popover-open') : p.matches('dialog') ? p.open : p.getClientRects().length > 0;
        if (stillOpen) {
          const close = p.querySelector('button[aria-label*="close" i], button[value="close"], [data-close]') ?? [...p.querySelectorAll('button')].find((b) => /close|done/i.test(b.textContent ?? ''));
          if (close) close.click();
          else if (p.matches('dialog')) p.close();
          else if (p.matches('[popover]')) p.hidePopover();
        }
        p.removeAttribute('data-kit-appeared');
      }
    });
  }
  await page.waitForTimeout(400);
  out.stillClosed = await page.evaluate(() => {
    const main = document.querySelector('main') ?? document.body;
    const offLimits = (el) => el.closest('header, nav, footer, dialog, [role="dialog"], [aria-modal="true"]') || el.hasAttribute('aria-haspopup');
    const closedDetails = [...document.querySelectorAll('details')].filter((d) => !offLimits(d) && !d.open).length;
    const closedToggles = [...main.querySelectorAll('[aria-expanded="false"]')].filter((el) => !offLimits(el) && !el.hasAttribute('data-kit-popup')).length;
    for (const el of document.querySelectorAll('[data-kit-toggle], [data-kit-popup]')) {
      el.removeAttribute('data-kit-toggle');
      el.removeAttribute('data-kit-popup');
    }
    return closedDetails + closedToggles;
  });
  return out;
}

/** One line per shoot() in capture/kit-log.jsonl: what was saved, and whether the kit opened the page's collapsed sections. */
function logShot(entry) {
  try {
    const file = path.join(kit.evalDir, 'capture', 'kit-log.jsonl');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.appendFileSync(file, `${JSON.stringify({ ...entry, at: new Date().toISOString() })}\n`);
  } catch {
    // the log is a check for the harness; a capture never fails over it
  }
}

const SAVES = ['open', 'full', 's1', 's2'];

/**
 * The named saves, at the window's width:
 *   open  the page (from the top) or the open drawer, as it shows in a 1440×900 window
 *   full  the whole page; with `drawer`, the whole drawer, the window made just tall enough for it
 *   s1    the first screen of the page, from the top
 *   s2    the second screen
 */
async function shootSaves(page, name, saves, drawer) {
  const list = Array.isArray(saves) ? saves : [saves];
  const unknown = list.filter((s) => !SAVES.includes(s));
  if (unknown.length || !list.length) {
    throw new Error(`capture-kit: saves are ${SAVES.join(', ')}; got ${JSON.stringify(saves)}.`);
  }
  const screens = path.join(kit.evalDir, 'screens');
  const file = (save) => path.join(screens, `${name}-${save}.png`);
  const shot = (save, opts = {}) => page.screenshot({ path: file(save), scale: 'css', animations: 'disabled', ...opts });
  // A picture taller than this is shrunk by whoever reads it until small type can't be read, so a
  // taller "full" is saved as tiles, top to bottom: <name>-full-01.png, -02, …
  const tile = kit.tileHeight ?? null;
  for (const old of list.includes('full') && fs.existsSync(screens) ? fs.readdirSync(screens) : []) {
    if (new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-full(-\\d+)?\\.png$`).test(old)) fs.rmSync(path.join(screens, old));
  }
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
  const box = page.viewportSize() ?? { width: kit.viewport.width, height: kit.viewport.height };
  const saved = [];
  for (const save of list) {
    if (save === 'open') {
      if (!drawer) await toTop(0);
      await shot('open');
    } else if (save === 's1' || save === 's2') {
      await toTop(save === 's1' ? 0 : box.height);
      await page.waitForTimeout(150);
      await shot(save);
    } else if (save === 'full' && drawer) {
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
      if (tile && height > tile) saved.push(...(await tiled(height, false)));
      else saved.push(await shot('full').then(() => file('full')));
      await page.setViewportSize(box);
      await page.waitForTimeout(150);
      continue;
    } else {
      const height = await page.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
      if (tile && height > tile) saved.push(...(await tiled(height, true)));
      else saved.push(await shot('full', { fullPage: true }).then(() => file('full')));
      continue;
    }
    saved.push(file(save));
  }
  return saved;
}

/**
 * Save a value the page keeps in localStorage (the stored cart lines, say) as
 * text, under its own heading in text/<state>.txt. JSON is pretty-printed.
 */
export async function saveStorage(page, state, detail, key) {
  const name = baseName(state, detail);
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
  const file = writeSection(state, name, `===== ${name} · localStorage "${key}" =====`, body);
  console.log(`saved ${path.relative(kit.evalDir, file)}`);
  return file;
}

/**
 * Add the page's visible text to text/<state>.txt, under a heading for this
 * view. Saving the same view again replaces its section.
 */
export async function saveText(page, state, detail) {
  const name = baseName(state, detail);
  const body = await page.evaluate(visibleText, { keepLineBreaks: !!kit.text?.keepLineBreaks });
  const where = new URL(page.url());
  return writeSection(state, name, `===== ${name} · ${where.pathname}${where.search} =====`, body);
}

/** Put one section into text/<state>.txt, replacing a section of the same name. */
function writeSection(state, name, heading, body) {
  const id = String(state).trim();
  const file = path.join(kit.evalDir, 'text', `${id}.txt`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const sections = new Map();
  if (fs.existsSync(file)) {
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
  }
  sections.set(name, [heading, body, '']);
  fs.writeFileSync(file, [...sections.values()].map((lines) => lines.join('\n').trimEnd()).join('\n\n') + '\n');
  return file;
}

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

/** Close everything. Call it at the end of every script, or the script won't exit. */
export async function done() {
  for (const context of contexts) await context.close().catch(() => {});
  contexts.clear();
  if (browser) await browser.close().catch(() => {});
  browser = undefined;
}
