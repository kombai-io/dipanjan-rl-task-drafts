// Finding the controls a customer uses, by role, label and visible name rather than by the
// base's class names, so the steps survive a redesign: "the size button named S", "the button
// named /add to … cart/i", "the drawer that holds the cart". Each finder returns null when it
// can't find what it's after; the caller then leaves that save to the capture agent.

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Poll fn until it returns something truthy, or ms pass. */
export async function waitFor(fn, ms = 4000, step = 150) {
  const end = Date.now() + ms;
  for (;;) {
    const value = await fn().catch(() => null);
    if (value || Date.now() >= end) return value;
    await sleep(step);
  }
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The page's main content, or the body when it has no <main>. */
export async function mainScope(page) {
  const main = page.locator('main, [role=main]');
  if (await main.count()) return main.first();
  return page.locator('body');
}

/** Handles of the visible matches, outside the header, footer, navigation and any dialog. */
async function shown(locator, { outside = 'header, footer, nav, dialog, [role=dialog], [aria-modal=true]', min = 1 } = {}) {
  const out = [];
  for (const handle of await locator.elementHandles()) {
    const ok = await handle.evaluate((el, { outside: notIn, min: least }) => {
      if (notIn && el.closest(notIn)) return false;
      const r = el.getBoundingClientRect();
      if (r.width < least || r.height < least) return false;
      return el.checkVisibility({ checkVisibilityCSS: true });
    }, { outside, min }).catch(() => false);
    if (ok) out.push(handle);
    else await handle.dispose();
  }
  return out;
}

/** A control's name as written (not as CSS cases it): its text, else its aria-label. */
export const nameOf = (handle) =>
  handle.evaluate((el) => (el.textContent || '').replace(/\s+/g, ' ').trim() || el.getAttribute('aria-label') || el.value || '').catch(() => '');

// ------------------------------------------------------------------ sizes

const SIZE_WORDS = {
  XS: ['xs', 'x-small', 'extra small', 'extra-small'],
  S: ['s', 'small'],
  M: ['m', 'medium'],
  L: ['l', 'large'],
  XL: ['xl', 'x-large', 'extra large', 'extra-large'],
};

/** "S", "Size S", "S, not in the shop right now", "Small": not "XS" or "S/M". */
export function sizePattern(size) {
  const words = SIZE_WORDS[size.toUpperCase()] ?? [size.toLowerCase()];
  return new RegExp(`^\\s*(size\\s*[:\\-]?\\s*)?(${words.map(escape).join('|')})(?![\\w/-])`, 'i');
}

/**
 * The control that chooses a size on a product page: a radio, button, option or tab named for
 * the size, or a label whose text is the size (for a hidden radio), or a <select> that offers it.
 * Where several match, the one inside a group about sizes wins.
 */
export async function sizeControl(page, size) {
  const re = sizePattern(size);
  const scope = await mainScope(page);
  const exact = new RegExp(`^\\s*${escape(size)}\\s*$`, 'i');
  const tries = [
    () => scope.getByRole('radio', { name: re }),
    () => scope.getByRole('button', { name: re }),
    () => scope.getByRole('option', { name: re }),
    () => scope.getByRole('tab', { name: re }),
    () => scope.locator('label').filter({ hasText: exact }),
  ];
  for (const make of tries) {
    let handles = await shown(make(), { min: 8 });
    if (!handles.length) continue;
    // A hidden radio: its label is what a customer clicks.
    handles = await Promise.all(handles.map(async (h) => (await h.evaluate((el) => el.matches('input') && !!el.labels?.[0]))
      ? (await h.evaluateHandle((el) => el.labels[0])).asElement() ?? h
      : h));
    const ranked = [];
    for (const h of handles) {
      const score = await h.evaluate((el) => {
        const group = el.closest('[role=radiogroup], [role=group], [role=listbox], [role=tablist], fieldset, ul, ol, div');
        const words = group ? [group.getAttribute('aria-label'), group.className, group.id, group.querySelector('legend')?.textContent, ...Object.keys(group.dataset ?? {})].join(' ') : '';
        return /size/i.test(words) ? 1 : 0;
      }).catch(() => 0);
      ranked.push({ h, score });
    }
    ranked.sort((a, b) => b.score - a.score);
    return { handle: ranked[0].h, kind: 'control' };
  }
  for (const select of await shown(scope.locator('select'))) {
    const label = await select.evaluate((el, source) => {
      const pattern = new RegExp(source, 'i');
      return [...el.options].find((o) => pattern.test(o.textContent))?.textContent ?? null;
    }, re.source);
    if (label) return { handle: select, kind: 'select', label };
  }
  return null;
}

/**
 * Choose a size the way a customer would: click its control (even one marked unavailable: the
 * click is what a customer does, and the page answers it). Returns what was clicked and how the
 * control reads afterwards, or null when the page has no control for the size.
 */
export async function chooseSize(page, size) {
  const found = await sizeControl(page, size);
  if (!found) return null;
  const before = page.url();
  const label = found.kind === 'select' ? found.label.trim() : await nameOf(found.handle);
  const marked = await found.handle.evaluate((el) => {
    const target = el.matches('label') ? (el.control ?? el) : el;
    return !!(target.disabled || target.getAttribute('aria-disabled') === 'true');
  }).catch(() => false);
  if (found.kind === 'select') await found.handle.selectOption({ label: found.label });
  else {
    await found.handle.scrollIntoViewIfNeeded().catch(() => {});
    await found.handle.click({ force: true, timeout: 5000 });
  }
  await sleep(400);
  if (page.url() !== before) await page.waitForLoadState('load').catch(() => {});
  return { label, disabled: marked };
}

// ------------------------------------------------------------------ disclosures

const NOT_SECTIONS = /menu|cart|bag|basket|search|filter|sort|share|close|image|photo|gallery|zoom|thumbnail|next|previous|read (more|less)/i;

/** The collapsed sections of the page's main content: closed <details>, and buttons with aria-expanded="false". */
async function closedSections(page) {
  const scope = await mainScope(page);
  const out = [];
  for (const h of await shown(scope.locator('details:not([open]) > summary'))) out.push({ handle: h, name: await nameOf(h) });
  for (const h of await shown(scope.locator('[aria-expanded="false"]'))) {
    const isControl = await h.evaluate((el) => el.matches('button, [role=button], summary')).catch(() => false);
    if (!isControl) continue;
    const name = await nameOf(h);
    if (NOT_SECTIONS.test(name)) continue;
    if (out.some((o) => o.name === name)) continue;
    out.push({ handle: h, name });
  }
  return out;
}

/** Open every collapsed section of the main content, nested ones too. Returns the names opened. */
export async function openAllSections(page) {
  const opened = [];
  for (let round = 0; round < 3; round += 1) {
    const closed = (await closedSections(page)).filter((s) => !opened.includes(s.name));
    if (!closed.length) break;
    for (const section of closed) {
      await section.handle.scrollIntoViewIfNeeded().catch(() => {});
      await section.handle.click({ timeout: 3000 }).catch(() => section.handle.click({ force: true, timeout: 3000 }).catch(() => {}));
      opened.push(section.name);
      await sleep(250);
    }
  }
  return opened;
}

/**
 * Open one collapsed section by name: `preferred` first; else `fallback`, when exactly one closed
 * section matches it. Returns the section's name, or null.
 */
export async function openSection(page, preferred, fallback) {
  const closed = await closedSections(page);
  let hit = closed.filter((s) => preferred.test(s.name));
  if (!hit.length && fallback) {
    hit = closed.filter((s) => fallback.test(s.name));
    if (hit.length !== 1) return null;
  }
  if (!hit.length) return null;
  await hit[0].handle.scrollIntoViewIfNeeded().catch(() => {});
  await hit[0].handle.click({ timeout: 3000 }).catch(() => hit[0].handle.click({ force: true, timeout: 3000 }));
  await sleep(350);
  return hit[0].name;
}

/** A visible button or link named `re`, anywhere on the page (the announcement bar, the intro). */
export async function namedControl(page, re, { roles = ['button', 'link'], outside = null } = {}) {
  for (const role of roles) {
    const handles = await shown(page.getByRole(role, { name: re }), { outside });
    if (handles.length) return handles[0];
  }
  return null;
}

// ------------------------------------------------------------------ the pickup cart

const CART_KEY = 'st-pickup-cart';

/** How many pieces the browser has stored as cart lines; null when the stored value isn't readable. */
export function storedPieces(page, key = CART_KEY) {
  return page.evaluate((k) => {
    try {
      const raw = localStorage.getItem(k);
      if (!raw) return 0;
      const value = JSON.parse(raw);
      const lines = Array.isArray(value) ? value : Array.isArray(value?.items) ? value.items : Array.isArray(value?.lines) ? value.lines : null;
      return lines ? lines.reduce((n, line) => n + (Number(line?.qty) || 1), 0) : null;
    } catch {
      return null;
    }
  }, key).catch(() => null);
}

/**
 * The product page's own add button: named "Add to … cart" (or bag), else "Add …", else a button that
 * reserves, holds or collects the piece ("Reserve at Greenpoint"), which a design may use for a size
 * at another shop. A disabled "Sold out" button isn't one.
 */
export async function addButton(page) {
  const scope = await mainScope(page);
  for (const re of [/add to (the |your )?(pickup )?(cart|bag|basket)/i, /^\s*add\b/i, /^\s*(reserve|hold|collect)\b(?!.*\bfitting\b)/i]) {
    const handles = await shown(scope.getByRole('button', { name: re }));
    if (handles.length) return handles[0];
  }
  return null;
}

/**
 * The open drawer (or dialog) that holds the cart: a visible, fixed panel that is a dialog, an
 * aside or named for the cart. Returns an element handle, or null.
 */
export async function findDrawer(page) {
  const handle = await page.evaluateHandle(() => {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const visible = (el) => {
      if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
      const r = el.getBoundingClientRect();
      return r.width >= 200 && r.height >= 200 && r.right > 1 && r.left < W - 1 && r.bottom > 1 && r.top < H - 1;
    };
    const fixed = (el) => {
      for (let e = el; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return true;
      return false;
    };
    const words = (el) => [
      el.getAttribute('aria-label'), el.id, typeof el.className === 'string' ? el.className : '', ...Object.keys(el.dataset ?? {}),
      document.getElementById(el.getAttribute('aria-labelledby') ?? '')?.textContent,
    ].filter(Boolean).join(' ');
    const selector = 'dialog, [role=dialog], [aria-modal=true], aside, [data-cart], [class*=drawer i], [class*=cart i], [id*=cart i], [id*=drawer i]';
    let best = null;
    let bestScore = -Infinity;
    for (const el of document.querySelectorAll(selector)) {
      if (el.closest('header, nav, footer') && !el.matches('dialog, [role=dialog]')) continue;
      if (!visible(el) || !fixed(el)) continue;
      if ((el.innerText ?? '').trim().length < 10) continue;
      let score = 0;
      if (el.matches('dialog, [role=dialog], [aria-modal=true]')) score += 2;
      if (el.tagName === 'ASIDE') score += 1;
      if (/cart|bag|basket|pickup|reserv|drawer/i.test(words(el))) score += 3;
      const r = el.getBoundingClientRect();
      if (r.width > W * 0.95 && r.height > H * 0.95) score -= 2; // a window-wide wrapper or scrim, not the panel
      if (score > bestScore || (score === bestScore && best && el.contains(best))) {
        best = el;
        bestScore = score;
      }
    }
    return bestScore >= 3 ? best : null;
  });
  const element = handle.asElement();
  if (!element) await handle.dispose();
  return element;
}

/** The header's cart button ("Open pickup cart", "Cart", "Bag"), for a design that doesn't open the drawer on add. */
export async function openCartFromHeader(page) {
  const handles = await shown(page.getByRole('button', { name: /cart|bag|basket/i }), { outside: 'main, footer, dialog, [role=dialog]' });
  if (!handles.length) return false;
  await handles[0].click({ timeout: 3000 }).catch(() => {});
  await sleep(500);
  return true;
}

/** In a drawer: the name field, the mobile field and the button that reserves. */
export async function reserveForm(drawer) {
  const pick = async (selectors) => {
    for (const sel of selectors) {
      const hits = [];
      for (const h of await drawer.$$(sel)) {
        if (await h.evaluate((el) => el.checkVisibility({ checkVisibilityCSS: true }) && el.getBoundingClientRect().width > 0).catch(() => false)) hits.push(h);
      }
      if (hits.length) return hits[0];
    }
    return null;
  };
  const fieldByLabel = async (re, types) => {
    for (const h of await drawer.$$('input, textarea')) {
      const ok = await h.evaluate((el, { source, kinds }) => {
        if (!el.checkVisibility({ checkVisibilityCSS: true })) return false;
        if (!kinds.includes((el.getAttribute('type') || 'text').toLowerCase())) return false;
        const pattern = new RegExp(source, 'i');
        const label = [...(el.labels ?? [])].map((l) => l.textContent).join(' ') + ' ' + (el.getAttribute('aria-label') ?? '') + ' ' + (el.placeholder ?? '');
        return pattern.test(label);
      }, { source: re.source, kinds: types }).catch(() => false);
      if (ok) return h;
    }
    return null;
  };
  const name = (await fieldByLabel(/\bname\b/, ['text'])) ?? (await pick(['input[autocomplete="name"]', 'input[name*="name" i]']));
  const phone = (await fieldByLabel(/mobile|phone|cell|text/, ['tel', 'text'])) ?? (await pick(['input[type="tel"]', 'input[autocomplete="tel"]', 'input[name*="phone" i]']));
  let button = null;
  for (const h of await drawer.$$('button, [role=button], input[type=submit]')) {
    const label = await nameOf(h);
    const ok = await h.evaluate((el) => el.checkVisibility({ checkVisibilityCSS: true })).catch(() => false);
    if (ok && /reserve|place|confirm|book|hold/i.test(label) && !/close|cancel/i.test(label)) {
      button = h;
      break;
    }
  }
  if (!name || !phone || !button) return null;
  if (await name.evaluate((a, b) => a === b, phone).catch(() => true)) return null;
  return { name, phone, button };
}
