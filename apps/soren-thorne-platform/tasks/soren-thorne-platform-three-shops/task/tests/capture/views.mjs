// The views of ../capture.md: every save each view expects, who makes it, and the scripted steps.
// File names follow capture.md's "File names" rule.
//
// Each expected save is an item: { view, detail, saves, by, when, step, job }.
//   by: 'script'  the script makes it; if a step fails, it goes to the capture agent instead
//   by: 'agent'   the step depends on what the design built (a choice of shop on a product page,
//                 the switch in the cart): always the agent's
//   when: 'if offered'   only saved when the design offers the step
// A save that isn't a picture: kind 'storage' (a localStorage value, as a section of the view's text),
// or focus (a close-up, `<base>-focus.png`).
import fs from 'node:fs';
import path from 'node:path';
import {
  chooseSize, openAllSections, openSection, namedControl, addButton, storedPieces, findDrawer,
  openCartFromHeader, reserveForm, waitFor, sleep,
} from './find.mjs';

/** The harness kit: open, goto, shoot, saveStorage. run.mjs sets it before any job runs. */
let K = null;
export function useKit(kit) {
  K = kit;
}

export const SCENARIO = JSON.parse(fs.readFileSync(new URL('./scenario.json', import.meta.url), 'utf8'));
const S = SCENARIO;

export const PRODUCTS = {
  polo: { slug: 'cashmere-polo-jumper', name: 'Cashmere Polo Jumper', sizes: ['XS', 'S', 'M', 'L'] },
  alpaca: { slug: 'brushed-alpaca-crewneck', name: 'Brushed Alpaca Crewneck', sizes: ['XS', 'S', 'M', 'L'] },
  trousers: { slug: 'pleated-wool-trousers', name: 'Pleated Wool Trousers', sizes: ['XS', 'S', 'M', 'L'] },
  dress: { slug: 'fine-knit-midi-dress', name: 'Fine-Knit Midi Dress', sizes: ['XS', 'S', 'M', 'L'] },
  breton: { slug: 'breton-long-sleeve', name: 'Breton Long-Sleeve Top', sizes: ['XS', 'S', 'M', 'L'] },
  bag: { slug: 'suede-shoulder-bag', name: 'Suede Shoulder Bag', sizes: [] },
  jeans: { slug: 'wide-leg-selvedge-jeans', name: 'Wide-Leg Selvedge Jeans', sizes: ['XS', 'S', 'M', 'L'] },
  jacket: { slug: 'quilted-liner-jacket', name: 'Quilted Liner Jacket', sizes: ['XS', 'S', 'M', 'L'] },
  cardigan: { slug: 'ribbed-merino-cardigan', name: 'Ribbed Merino Cardigan', sizes: ['XS', 'S', 'M', 'L'] },
  coat: { slug: 'double-faced-wool-coat', name: 'Double-Faced Wool Coat', sizes: ['XS', 'S', 'M', 'L'] },
};

export const CARTS = {
  c1: [['breton', 'fort-greene', 'S']],
  c2: [['jacket', 'fort-greene', 'S'], ['polo', 'red-hook', 'M']],
  c3: [['alpaca', 'fort-greene', 'S'], ['cardigan', 'greenpoint', 'S']],
  c4: [['coat', 'red-hook', 'S'], ['jeans', 'greenpoint', 'S']],
};

export const SHOPS = ['red-hook', 'fort-greene', 'greenpoint'];
const FG = 'fort-greene';
const OPEN_FULL = ['open', 'full'];
const FULL = ['full'];
const TEST_NAME = 'Alex Tester';
const TEST_MOBILE = '718-555-0142';
const HELP_A = ['pickup', 'trying-on', 'paying', 'returns', 'access', 'sizing', 'care', 'alterations', 'gift-wrapping', 'gift-cards', 'accounts', 'alerts', 'bar', 'events'];
const HELP_C = ['pickup', 'trying-on', 'paying', 'access'];
const lookup = (ref) => `/reservations?ref=${ref}&code=${S.lookups[ref]}`;
const preview = (ref) => `/office/messages/preview?ref=${ref}&code=${S.previews[ref]}`;
const short = (ref) => ref.replace(/^ST-/, '').toLowerCase();
const cu4Ref = Object.keys(S.previews).find((r) => !['ST-9MDX', 'ST-4KQ2', 'ST-N2V7'].includes(r));

// ------------------------------------------------------------------ the expected saves

const items = [];
const add = (view, detail, saves, extra = {}) => items.push({ view, detail, saves, by: 'script', when: 'always', ...extra });
const agent = (view, detail, saves, step, extra = {}) => items.push({ view, detail, saves, by: 'agent', when: 'always', step, ...extra });

// V01-V05: the shop menu and the home page
add('V01', 'header', ['open'], { job: 'V01' });
add('V01', 'mockup', FULL, { job: 'V01-mockup', text: false, step: "the designer's shop menu mockup, copied from the task's files" });
add('V01', 'menu', ['open'], { job: 'V01', step: "open the header's shop menu and save it" });
add('V01', 'after-greenpoint', ['full', 's1'], { job: 'V01', step: 'choose Greenpoint in the menu and save the page that follows' });
add('V01', 'store', [], { job: 'V01', kind: 'storage', step: 'after choosing Greenpoint, save the stored shop (localStorage "st-store")' });
add('V02', 'menu', ['open'], { job: 'V02', step: "open the header's shop menu at C and save it" });
add('V03', 'home', FULL, { job: 'V03' });
add('V03', 'menu', ['open'], { job: 'V03', step: "on the home page at B, open the header's shop menu and save it" });
add('V04', 'home', FULL, { job: 'V04' });
add('V04', 'mockup', FULL, { job: 'V04-mockup', text: false, step: "the designer's home shops mockup, copied from the task's files" });
add('V04', 'bar', ['open'], { job: 'V04', when: 'if offered', step: 'the announcement bar\'s "How pickup works" opened' });
add('V04', 'footer', [], { job: 'V04', focus: true, step: 'a close-up of the footer' });
add('V05', 'home', FULL, { job: 'V05' });

// V06-V09: listings
add('V06', 'listing', ['full', 's1', 's2'], { job: 'V06' });
agent('V06', 'listing-expanded', FULL, 'if the listing has a control that reveals more pieces, open it and save the page again', { when: 'if offered' });
add('V07', 'listing-s-p1', FULL, { job: 'V07', step: 'the listing with size S (`&size=S`), page 1' });
add('V07', 'listing-s-p<n>', FULL, { job: 'V07', when: 'if offered', pattern: '^V07-listing-s-p[2-9]$', step: 'the other pages of the S listing (`&page=2` and on), where there are more' });
add('V07', 'jeans', OPEN_FULL, { job: 'V07', step: 'from the S listing, open the wide-leg selvedge jeans from their card' });
add('V07', 'jeans-s', OPEN_FULL, { job: 'V07', step: 'on the jeans page opened from the card, choose S' });
add('V08', 'listing', ['full', 's1', 's2'], { job: 'V08' });
add('V08', 'listing-s-p1', FULL, { job: 'V08', step: 'the listing with size S at C, page 1' });
add('V08', 'listing-s-p<n>', FULL, { job: 'V08', when: 'if offered', pattern: '^V08-listing-s-p[2-9]$', step: 'the other pages of the S listing at C' });
for (const d of ['new', 'collection', 'brand', 'search']) add('V09', d, FULL, { job: 'V09' });

// V10-V14: product pages, and adding from another shop
const pdp = (view, key, job, { before = true, accordions = false, sizes = PRODUCTS[key].sizes, pickup = [] } = {}) => {
  if (before) add(view, `${key}-before`, OPEN_FULL, { job });
  if (accordions) add(view, `${key}-accordions`, FULL, { job });
  for (const size of sizes) {
    add(view, `${key}-${size.toLowerCase()}`, OPEN_FULL, { job });
    if (pickup.includes(size)) add(view, `${key}-${size.toLowerCase()}-pickup`, OPEN_FULL, { job });
  }
};
pdp('V10', 'polo', 'V10-polo', { accordions: true, pickup: ['XS', 'M'] });
pdp('V10', 'alpaca', 'V10-alpaca', { accordions: true });
agent('V10', 'alpaca-m-<shop>', OPEN_FULL, 'on the alpaca page in M, if the page offers a choice of shop, save it with each shop chosen (alpaca-m-red-hook, alpaca-m-greenpoint, …)', { when: 'if offered', pattern: `^V10-alpaca-m-(${SHOPS.join('|')})$` });
export const ADDS = { 'add-polo-xs': ['polo', FG, 'XS'], 'add-jeans-s': ['jeans', FG, 'S'], 'add-bag': ['bag', 'red-hook', null], 'add-alpaca-m': ['alpaca', FG, 'M'] };
for (const [detail, [key, store, size]] of Object.entries(ADDS)) {
  const step = `in an empty cart, open \`/product/${PRODUCTS[key].slug}?store=${store}\`${size ? `, choose ${size}` : ''}, add it with the page's own controls, and save the drawer`;
  add('V10', detail, OPEN_FULL, { job: `V10-${detail}`, step });
  add('V10', `${detail}-lines`, [], { job: `V10-${detail}`, kind: 'storage', step: `the stored cart lines (localStorage "st-pickup-cart") after that add` });
}
pdp('V11', 'trousers', 'V11-trousers', { accordions: true, before: false, sizes: ['L'] });
pdp('V11', 'dress', 'V11-dress', { accordions: true, sizes: [] });
pdp('V11', 'breton', 'V11-breton', { accordions: true, sizes: ['M'] });
pdp('V11', 'bag', 'V11-bag', { accordions: true, sizes: [] });
pdp('V12', 'polo', 'V12-polo', { before: false });
pdp('V12', 'alpaca', 'V12-alpaca', { before: false });
pdp('V13', 'dress', 'V13-dress', { sizes: ['S', 'L'] });
pdp('V13', 'alpaca', 'V13-alpaca', { before: false });
pdp('V14', 'polo', 'V14', { before: false, sizes: ['M'] });

// V15-V20: carts, the drawer and reserving
for (const c of ['c1', 'c2', 'c3', 'c4']) add('V15', c, OPEN_FULL, { job: `V15-${c}` });
agent('V15', 'c3-switched', OPEN_FULL, 'build C3 from empty; if the drawer offers to collect a piece somewhere else, take it and save again', { when: 'if offered' });
for (const c of ['c2', 'c3']) add('V16', c, OPEN_FULL, { job: `V16-${c}` });
for (const c of ['c3', 'c4']) add('V17', c, OPEN_FULL, { job: `V17-${c}` });
add('V18', 'c2', OPEN_FULL, { job: 'V18' });
add('V19', 'confirmation', OPEN_FULL, { job: 'V19', writes: true, alt: ['drawer'], step: 'C3 as in V15, nothing switched; enter a name and a mobile number and reserve; save the confirmation (or the drawer after the click when no confirmation appears); then cancel the reservation so its pieces are back in stock' });
add('V20', 'confirmation', OPEN_FULL, { job: 'V20', writes: true, alt: ['drawer'], step: 'as V19, at clock C' });

// V21-V26: pages reached by URL
add('V21', '9mdx-a', FULL, { job: 'V21-a' });
add('V21', '4kq2-a', FULL, { job: 'V21-a' });
add('V21', '9mdx-b', FULL, { job: 'V21-b' });
add('V22', 'n2v7', FULL, { job: 'V22' });
for (const d of ['overview', 'reservation', 'purchases', 'wishlist', 'alerts']) add('V23', d, FULL, { job: 'V23' });
add('V24', 'cu4-overview', FULL, { job: 'V24-cu4' });
add('V24', 'cu7-change', FULL, { job: 'V24-cu7' });
add('V25', 'cu6-hems', FULL, { job: 'V25-cu6' });
add('V25', 'cu6-hem', FULL, { job: 'V25-cu6' });
add('V25', 'cu3-overview', FULL, { job: 'V25-cu3' });
add('V25', 'cu3-reservations', FULL, { job: 'V25-cu3' });
add('V26', 'help-a', FULL, { job: 'V26-a' });
for (const slug of HELP_A) add('V26', `${slug}-a`, FULL, { job: 'V26-a' });
add('V26', 'help-c', FULL, { job: 'V26-c' });
for (const slug of HELP_C) add('V26', `${slug}-c`, FULL, { job: 'V26-c' });

// V27-V35: the Shop Desk, signed in at a shop
for (const shop of SHOPS) add('V27', `today-${shop}`, OPEN_FULL, { job: `V27-${shop}` });
for (const shop of ['red-hook', 'greenpoint']) add('V28', `today-${shop}`, OPEN_FULL, { job: `V28-${shop}` });
add('V29', 'h7b3-fort-greene-a', FULL, { job: 'V29-a' });
add('V29', `${short(S.splitAtCRedHook)}-red-hook-c`, FULL, { job: 'V29-c' });
add('V30', 'stock', FULL, { job: 'V30' });
add('V30', 'stock-polo', FULL, { job: 'V30', step: 'on the desk\'s stock page, search for "polo" and save the result' });
add('V30', 'stock-polo-detail', FULL, { job: 'V30', when: 'if offered', step: "open the polo's own view from the search result, if there is one" });
add('V31', 'rail-red-hook', FULL, { job: 'V31-rail' });
add('V31', 'picklist-fort-greene', FULL, { job: 'V31-picklist' });
add('V31', 'day-greenpoint', FULL, { job: 'V31-day' });
add('V32', 'slip-fort-greene', FULL, { job: 'V32' });
add('V33', 'count-sheet-greenpoint', FULL, { job: 'V33-count' });
add('V33', 'deliveries-fort-greene', FULL, { job: 'V33-deliveries' });
for (const d of ['returns', 'gift-cards', 'issues', 'events', 'requests']) add('V34', d, FULL, { job: 'V34' });
add('V35', 'hems-fort-greene', FULL, { job: 'V35' });

// V36-V40: the back office, as the owner
for (const ref of ['ST-9MDX', 'ST-4KQ2', cu4Ref]) add('V36', short(ref), FULL, { job: 'V36' });
add('V37', 'n2v7', FULL, { job: 'V37' });
for (const ref of Object.values(S.hems)) add('V38', `hem-${ref.toLowerCase().replace(/^hm-/, '')}`, FULL, { job: 'V38' });
add('V39', `digest-${S.digest.customer.toLowerCase()}`, FULL, { job: 'V39' });
if (S.digest.control) add('V39', `digest-${S.digest.control.toLowerCase()}`, FULL, { job: 'V39' });
for (const d of ['reports', 'staff', 'merchandising']) add('V40', d, FULL, { job: 'V40' });

for (const item of items) item.base = `${item.view}-${item.detail}`;
export const EXPECTED = items;
export const VIEW_IDS = [...new Set(items.map((i) => i.view))].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));

// ------------------------------------------------------------------ helpers

/** Console errors and failed requests for a page, for the reserve step's log. */
const consoleLog = new WeakMap();
function watch(page) {
  const log = { errors: [], failed: [] };
  page.on('console', (m) => { if (m.type() === 'error') log.errors.push(m.text().slice(0, 200)); });
  page.on('requestfailed', (r) => log.failed.push(`${r.method()} ${new URL(r.url()).pathname}`));
  page.on('response', (r) => { if (r.status() >= 400) log.failed.push(`${r.status()} ${new URL(r.url()).pathname}`); });
  consoleLog.set(page, log);
  return page;
}
const close = (page) => page.context().close().catch(() => {});
const open = async (opts) => watch(await K.open(opts));
const goto = (page, where) => K.goto(page, where);
const shoot = (...a) => K.shoot(...a);

/** The header (banner) of the page. */
function header(page) {
  return page.locator('header, [role=banner]').first();
}

/**
 * The header's shop menu: a control in the header named for a shop, "your shop", or "choose a
 * shop". Opens it and returns { kind, panel, select }; null when there's no such control.
 */
export async function openShopMenu(page) {
  const head = header(page);
  const shopWords = /(red hook|fort greene|greenpoint|your shop|choose (a |your )?shop|change shop|select (a )?shop|\bshop:)/i;
  const skip = /(visit|cart|account|search|newsletter)/i;
  const select = head.locator('select');
  for (const h of await select.elementHandles()) {
    const text = await h.evaluate((el) => `${el.getAttribute('aria-label') ?? ''} ${[...el.labels ?? []].map((l) => l.textContent).join(' ')} ${[...el.options].map((o) => o.textContent).join(' ')}`);
    if (/greenpoint/i.test(text)) return { kind: 'select', select: h };
  }
  const candidates = head.locator('button, [role=button], [role=combobox], summary, a[aria-haspopup], [aria-haspopup]');
  for (const h of await candidates.elementHandles()) {
    const name = await h.evaluate((el) => `${el.getAttribute('aria-label') ?? ''} ${el.innerText ?? ''} ${el.getAttribute('title') ?? ''}`.replace(/\s+/g, ' ').trim());
    const visible = await h.evaluate((el) => el.checkVisibility({ checkVisibilityCSS: true }) && el.getBoundingClientRect().width > 0).catch(() => false);
    if (!visible || !shopWords.test(name) || skip.test(name)) continue;
    await h.scrollIntoViewIfNeeded().catch(() => {});
    await h.click({ timeout: 3000 }).catch(() => {});
    await sleep(500);
    const panel = await waitFor(() => page.evaluateHandle(() => {
      const all = [...document.querySelectorAll('[role=menu], [role=listbox], [role=dialog], dialog[open], [popover], [data-state=open], ul, div, section, nav')];
      const visible = (el) => el.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true }) && el.getBoundingClientRect().height > 40;
      const hits = all.filter((el) => visible(el) && /red hook/i.test(el.innerText) && /fort greene/i.test(el.innerText) && /greenpoint/i.test(el.innerText) && el.innerText.length < 2500);
      hits.sort((a, b) => a.innerText.length - b.innerText.length);
      return hits[0] ?? null;
    }).then((x) => x.asElement()), 2500);
    if (panel) return { kind: 'menu', panel, name };
  }
  return null;
}

/** In an open shop menu, chooses Greenpoint. Returns the control's name, or null. */
export async function chooseGreenpoint(page, menu) {
  if (menu.kind === 'select') {
    const value = await menu.select.evaluate((el) => [...el.options].find((o) => /greenpoint/i.test(o.textContent))?.value ?? null);
    if (!value) return null;
    await menu.select.selectOption(value);
    return 'Greenpoint (select)';
  }
  const options = await menu.panel.$$('a, button, [role=menuitem], [role=menuitemradio], [role=option], [role=radio], input[type=radio], label, li');
  for (const h of options) {
    const text = await h.evaluate((el) => (el.innerText || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim());
    if (!/greenpoint/i.test(text) || /red hook|fort greene/i.test(text)) continue;
    await h.click({ timeout: 3000 }).catch(() => {});
    return text.slice(0, 60);
  }
  return null;
}

/** The product pages a page's main content links to, once the list has stopped changing. */
async function settledSlugs(page) {
  const read = () => page.evaluate(() => [...(document.querySelector('main, [role=main]') ?? document.body).querySelectorAll('a[href*="/product/"]')]
    .map((a) => new URL(a.href, location.href).pathname.split('/product/')[1]?.split(/[/?#]/)[0]).filter(Boolean).join(' '));
  let last = await read();
  for (let i = 0; i < 12; i += 1) {
    await sleep(400);
    const now = await read();
    if (now && now === last) return now;
    last = now;
  }
  return last;
}

/**
 * Every page of a listing URL, saved as <detail>-p1, -p2, … A page is another page only when it
 * links to different products from the one before, read once the list has stopped loading; a
 * listing clamps a page past its last to the last one, so a repeat means there are no more.
 */
async function listingPages(ctx, page, view, prefix, where, max = 6) {
  let last = null;
  const saved = [];
  for (let n = 1; n <= max; n += 1) {
    await goto(page, `${where}${n > 1 ? `&page=${n}` : ''}`);
    const slugs = await settledSlugs(page);
    if (n > 1 && (slugs === last || !slugs)) break;
    last = slugs;
    ctx.saved(`${prefix}-p${n}`, await shoot(page, view, `${prefix}-p${n}`, { saves: FULL }));
    saved.push(n);
  }
  ctx.log(`Opened \`${where}\` and saved ${saved.length === 1 ? 'its one page' : `pages ${saved.join(', ')} (\`&page=n\`)`}; a further page linked the same products as the one before, so it isn't another page.`);
  return saved.length;
}

async function productPage(ctx, { clock, view, key, store = FG, before = true, accordions = false, sizes = PRODUCTS[key].sizes, pickup = [] }) {
  const product = PRODUCTS[key];
  const where = `/product/${product.slug}?store=${store}`;
  const page = await open({ clock });
  try {
    await goto(page, where);
    ctx.log(`Opened the ${product.name.toLowerCase()} page (\`${where}\`) at clock ${clock}.`);
    if (before) {
      ctx.saved(`${key}-before`, await shoot(page, view, `${key}-before`, { saves: OPEN_FULL }));
      ctx.log('Saved it before a size.');
    }
    if (accordions) {
      const opened = await openAllSections(page);
      if (opened.length) {
        ctx.saved(`${key}-accordions`, await shoot(page, view, `${key}-accordions`, { saves: FULL }));
        ctx.log(`Opened its collapsed sections (${opened.map((n) => `"${n}"`).join(', ')}) and saved the page.`);
      } else ctx.miss(`${key}-accordions`, 'the script found no collapsed section on the page');
    }
    for (const size of sizes) {
      const s = size.toLowerCase();
      await goto(page, where);
      const chosen = await chooseSize(page, size);
      if (!chosen) {
        ctx.miss(`${key}-${s}`, `the script found no control for size ${size}`);
        if (pickup.includes(size)) ctx.miss(`${key}-${s}-pickup`, `the script found no control for size ${size}`);
        continue;
      }
      ctx.saved(`${key}-${s}`, await shoot(page, view, `${key}-${s}`, { saves: OPEN_FULL }));
      ctx.log(`Reloaded the page, chose ${size} (clicked the size control "${chosen.label}"${chosen.disabled ? ', which is marked unavailable' : ''}) and saved.`);
      if (pickup.includes(size)) {
        const name = await openSection(page, /pickup and holds/i, /pick ?up|collect|holds?\b/i);
        if (!name) {
          ctx.miss(`${key}-${s}-pickup`, 'the script found no closed "Pickup and holds" section');
          continue;
        }
        ctx.saved(`${key}-${s}-pickup`, await shoot(page, view, `${key}-${s}-pickup`, { saves: OPEN_FULL }));
        ctx.log(`With ${size} chosen, opened "${name}" and saved.`);
      }
    }
  } finally {
    await close(page);
  }
}

/** Adds one piece on its own page: chooses the size, presses the page's add button, waits for a stored line. Returns null, or why not. */
export async function addOne(page, key, store, size) {
  const product = PRODUCTS[key];
  const where = `/product/${product.slug}?store=${store}`;
  await goto(page, where);
  const before = await storedPieces(page);
  if (size) {
    const chosen = await chooseSize(page, size);
    if (!chosen) return `the script found no control for size ${size} on ${where}`;
  }
  const button = await addButton(page);
  if (!button) return `the script found no add button on ${where}`;
  const label = (await button.evaluate((el) => el.innerText.replace(/\s+/g, ' ').trim()).catch(() => '')) || 'add';
  const clicked = await button.click({ timeout: 4000 }).then(() => true, () => false);
  if (!clicked) return `the add button ("${label}") on ${where} couldn't be clicked${size ? ` after choosing ${size}` : ''}; the design may offer another way to add it`;
  const word = product.name.split(/[\s-]+/).find((w) => w.length > 4) ?? product.name;
  const added = await waitFor(async () => {
    const now = await storedPieces(page);
    if (now !== null && before !== null) return now > before;
    const drawer = await findDrawer(page);
    return !!drawer && (await drawer.evaluate((el, w) => el.innerText.toLowerCase().includes(w.toLowerCase()), word));
  }, 5000);
  if (!added) return `after "${label}" on ${where}, no cart line was stored for the ${product.name.toLowerCase()}${size ? ` in ${size}` : ''}; the design may offer another way to add it`;
  return { label, where };
}

async function drawerOf(page) {
  let drawer = await waitFor(() => findDrawer(page), 3000);
  if (!drawer && (await openCartFromHeader(page))) drawer = await waitFor(() => findDrawer(page), 3000);
  return drawer;
}

/** A cart from empty, each piece added on its own product page. Returns { page, drawer }, or null (and leaves `missing` to the agent). */
async function buildCart(ctx, clock, cart, missing) {
  const page = await open({ clock });
  const fail = async (reason) => {
    for (const detail of missing) ctx.miss(detail, reason);
    await close(page);
    return null;
  };
  for (const [key, store, size] of CARTS[cart]) {
    const done = await addOne(page, key, store, size);
    if (typeof done === 'string') return fail(done);
    ctx.log(`Added the ${PRODUCTS[key].name.toLowerCase()} in ${size} from \`${done.where}\` ("${done.label}").`);
    await sleep(300);
  }
  const drawer = await drawerOf(page);
  if (!drawer) return fail('the script found no open cart drawer after adding the pieces');
  await sleep(400);
  return { page, drawer };
}

async function cartView(ctx, { view, clock, cart }) {
  const built = await buildCart(ctx, clock, cart, [cart]);
  if (!built) return;
  try {
    ctx.log(`Started from an empty cart at clock ${clock} (cart ${cart.toUpperCase()}).`, { first: true });
    ctx.saved(cart, await shoot(built.page, view, cart, { saves: OPEN_FULL, drawer: built.drawer }));
    ctx.log('Saved the open drawer.');
  } finally {
    await close(built.page);
  }
}

async function addView(ctx, detail) {
  const [key, store, size] = ADDS[detail];
  const page = await open({ clock: 'A' });
  const leave = (reason) => {
    ctx.miss(detail, reason);
    ctx.miss(`${detail}-lines`, reason);
  };
  try {
    const done = await addOne(page, key, store, size);
    if (typeof done === 'string') return leave(done);
    const drawer = await drawerOf(page);
    ctx.log(`Started from an empty cart at clock A, opened \`${done.where}\`${size ? `, chose ${size}` : ''} and clicked "${done.label}".`);
    ctx.saved(detail, drawer ? await shoot(page, 'V10', detail, { saves: OPEN_FULL, drawer }) : await shoot(page, 'V10', detail, { saves: OPEN_FULL }));
    ctx.saved(`${detail}-lines`, [await K.saveStorage(page, 'V10', `${detail}-lines`, 'st-pickup-cart')]);
    ctx.log(`Saved the ${drawer ? 'open drawer' : 'page (no drawer opened)'} and the stored cart lines (\`st-pickup-cart\`).`);
  } finally {
    await close(page);
  }
}

/** The instant a New York wall time stands for ("2026-11-14T14:00"). */
function instantOf(local, zone = 'America/New_York') {
  const [date, time = '00:00'] = local.split('T');
  const [y, mo, d] = date.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  const wall = Date.UTC(y, mo - 1, d, h, mi);
  const format = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const offsetAt = (ms) => {
    const p = Object.fromEntries(format.formatToParts(new Date(ms)).map((x) => [x.type, Number(x.value)]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ms;
  };
  let ms = wall - offsetAt(wall);
  ms = wall - offsetAt(ms);
  return new Date(ms);
}

/**
 * The shop system behind this clock's stack, read at the clock's instant: every page at the clock
 * reads it at exactly that instant (the kit holds `?now=`; the server's clock is fixed), so anything
 * the script writes must be dated at that instant too, or the pages never see it. The key is the shop
 * system's development key (SHOP_SYSTEM_API_KEY, else the base's default).
 */
function shopSystemAt(page, clock) {
  const origin = K.originOf(page, 'sandbox');
  const headers = { 'x-shop-api-key': process.env.SHOP_SYSTEM_API_KEY || 'soren-thorne-local-shop-system', 'content-type': 'application/json' };
  const at = instantOf(K.kit.clocks?.[clock] ?? K.kit.clock.now).toISOString();
  const call = async (where, { params = {}, body } = {}) => {
    const url = new URL(where, origin);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    const r = await fetch(url, body ? { method: 'POST', headers, body: JSON.stringify(body) } : { headers });
    if (!r.ok) throw new Error(`${body ? 'POST' : 'GET'} ${url.pathname}: HTTP ${r.status}`);
    return r.json();
  };
  const open = async () => {
    const rows = [];
    let cursor = null;
    for (let i = 0; i < 40; i += 1) {
      const body = await call('/reservations', { params: { status: 'open', asOf: at, limit: '125', ...(cursor ? { cursor } : {}) } });
      rows.push(...(Array.isArray(body) ? body : body.rows ?? []));
      cursor = Array.isArray(body) ? null : body.next ?? null;
      if (!cursor) break;
    }
    return rows;
  };
  const stock = async () => (await call('/stock', { params: { asOf: at } })).stock ?? {};
  const cancel = (ref) => call(`/reservations/${encodeURIComponent(ref)}/cancel`, { body: { at } });
  return { at, open, stock, cancel };
}

/** What the shop system holds at the clock, before the script reserves anything. */
async function shopSystemBefore(page, clock) {
  const sys = shopSystemAt(page, clock);
  const [rows, stock] = await Promise.all([sys.open(), sys.stock()]);
  return { sys, refs: new Set(rows.map((r) => r.ref)), stock };
}

/** Every count that differs between two stock reads: "slug shop size: before → after". */
function stockChanges(before, after) {
  const out = [];
  const keys = (o) => Object.keys(o ?? {});
  for (const slug of new Set([...keys(before), ...keys(after)])) {
    for (const shop of new Set([...keys(before[slug]), ...keys(after[slug])])) {
      for (const size of new Set([...keys(before[slug]?.[shop]), ...keys(after[slug]?.[shop])])) {
        const a = before[slug]?.[shop]?.[size] ?? 0;
        const b = after[slug]?.[shop]?.[size] ?? 0;
        if (a !== b) out.push(`${slug} ${shop} ${size}: ${a} → ${b}`);
      }
    }
  }
  return out;
}

/**
 * Undoes what the reserve click wrote: cancels, at the clock's instant, every reservation open at
 * the clock that wasn't open before the click (and any left under the test name), then reads the
 * shop system again. Throws unless none of them is still open and every stock count at the clock is
 * what it was before the click. Returns the refs cancelled.
 */
async function undoReservation(before) {
  const { sys } = before;
  const made = (await sys.open()).filter((r) => !before.refs.has(r.ref) || r.name === TEST_NAME);
  for (const row of made) await sys.cancel(row.ref);
  const refs = made.map((r) => r.ref);
  const [rows, stock] = await Promise.all([sys.open(), sys.stock()]);
  const still = rows.filter((r) => refs.includes(r.ref) || !before.refs.has(r.ref)).map((r) => r.ref);
  const changed = stockChanges(before.stock, stock);
  if (still.length || changed.length) {
    throw new Error([
      refs.length ? `cancelled ${refs.join(', ')} at ${sys.at}` : 'found no new reservation to cancel',
      still.length ? `still open at the clock: ${still.join(', ')}` : '',
      changed.length ? `stock at the clock differs from before the click: ${changed.slice(0, 6).join('; ')}${changed.length > 6 ? ` (+${changed.length - 6} more)` : ''}` : '',
    ].filter(Boolean).join('; '));
  }
  return refs;
}

async function reserveView(ctx, { view, clock }) {
  const built = await buildCart(ctx, clock, 'c3', ['confirmation']);
  if (!built) return;
  const { page, drawer } = built;
  let clicked = false;
  let before = null;
  try {
    ctx.log(`Started from an empty cart at clock ${clock} (cart C3, nothing switched).`, { first: true });
    const form = await reserveForm(drawer);
    if (!form) return ctx.miss('confirmation', 'the script found no name field, mobile field and reserve button in the drawer');
    await form.name.fill(TEST_NAME);
    await form.phone.fill(TEST_MOBILE);
    const label = (await form.button.evaluate((el) => (el.innerText || el.value || '').replace(/\s+/g, ' ').trim()).catch(() => '')) || 'reserve';
    const log = consoleLog.get(page);
    const errorsBefore = log.errors.length;
    const failedBefore = log.failed.length;
    const startPath = new URL(page.url()).pathname;
    // What the shop system holds before the click, so the reservation can be undone and checked.
    // Without it the script doesn't reserve: a write it can't undo would change every later cart.
    before = await shopSystemBefore(page, clock).catch((error) => {
      throw new Error(`couldn't read the shop system before reserving, so the script didn't reserve (${String(error.message ?? error).slice(0, 120)})`);
    });
    clicked = true; // set before the click: undoing when nothing was made only re-reads the shop system
    await form.button.click({ timeout: 4000 });
    ctx.log(`Entered a test name and a 555-01xx mobile number, left the rest as the drawer set it, and clicked "${label}".`);
    const outcome = await waitFor(async () => {
      if (new URL(page.url()).pathname !== startPath) return 'page';
      const stillThere = await form.name.evaluate((el) => el.isConnected && el.checkVisibility({ checkVisibilityCSS: true })).catch(() => false);
      return stillThere ? null : 'drawer';
    }, 8000, 200) ?? 'none';
    await sleep(600);
    if (outcome === 'page') {
      await page.waitForLoadState('load').catch(() => {});
      ctx.saved('confirmation', await shoot(page, view, 'confirmation', { saves: OPEN_FULL }));
      ctx.log(`The browser went to \`${new URL(page.url()).pathname}\`; saved that page.`);
    } else if (outcome === 'drawer') {
      const panel = await findDrawer(page);
      if (!panel) return ctx.miss('confirmation', 'after the click the form closed and the script found no drawer or dialog to save');
      ctx.saved('confirmation', await shoot(page, view, 'confirmation', { saves: OPEN_FULL, drawer: panel }));
      ctx.log('The drawer changed after the click; saved it.');
    } else {
      ctx.saved('confirmation', await shoot(page, view, 'drawer', { saves: OPEN_FULL, drawer }), 'drawer');
      const errors = log.errors.slice(errorsBefore);
      const failed = log.failed.slice(failedBefore);
      ctx.log(`No confirmation appeared within 8 seconds of the click; saved the drawer after the click.${errors.length || failed.length ? ` The browser reported: ${[...failed, ...errors].map((e) => `"${e}"`).join('; ')}.` : ' The browser reported no error.'}`);
    }
  } finally {
    // Whatever was saved, a reservation the click made is cancelled at the clock's instant and the
    // shop system read again; if it isn't back as it was, the whole capture fails (run.mjs exits 3).
    if (clicked) {
      try {
        const refs = await undoReservation(before);
        ctx.log(refs.length
          ? `Cancelled the test reservation (${refs.join(', ')}) in the shop system at the clock's time; read again, nothing it held is still open and every stock count at clock ${clock} is as before the click.`
          : `No reservation was open at clock ${clock} after the click, and every stock count is as before it.`);
      } catch (error) {
        const message = `the test reservation at clock ${clock} wasn't undone: ${String(error.message ?? error).slice(0, 400)}`;
        ctx.log(`Couldn't put the shop system back: ${message}.`);
        ctx.fatal(message);
      }
    }
    await close(page);
  }
}

/** Pages reached by URL, in one browser: [detail, path, saves?]. */
async function pageView(ctx, { view, clock, paths, desk, office, customer, who }) {
  const page = await open({ clock, desk, office, customer });
  try {
    for (const [detail, where, saves = FULL] of paths) {
      await goto(page, where);
      ctx.saved(detail, await shoot(page, view, detail, { saves }));
      ctx.log(`${who ? `${who}: ` : ''}opened \`${where}\` at clock ${clock} and saved ${saves.includes('open') ? 'the window and the whole page' : 'the whole page'}.`);
    }
  } finally {
    await close(page);
  }
}

async function footer(ctx, page, view) {
  const target = (await page.getByRole('contentinfo').count()) ? page.getByRole('contentinfo').last() : page.locator('footer').last();
  if (!(await target.count())) return ctx.miss('footer', 'the script found no footer');
  await target.scrollIntoViewIfNeeded().catch(() => {});
  await sleep(300);
  ctx.saved('footer', await shoot(page, view, 'footer', { focus: target, text: false, fullPage: false }));
  ctx.log('Saved a close-up of the footer.');
}

async function menuView(ctx, { view, clock, where, before }) {
  const page = await open({ clock });
  try {
    await goto(page, where);
    if (before) await before(page);
    const menu = await openShopMenu(page);
    if (!menu) {
      ctx.miss('menu', "the script found no control in the header named for a shop (a menu, a select or a button naming the selected shop); the design may not offer one, or names it differently");
      return null;
    }
    ctx.saved('menu', await shoot(page, view, 'menu', { saves: ['open'], settle: false }));
    ctx.log(menu.kind === 'select'
      ? `Found a select in the header that lists the shops; saved the header with it (a native select can't be pictured open).`
      : `Clicked "${menu.name}" in the header and saved the menu that opened.`);
    return { page, menu };
  } catch (error) {
    await close(page);
    throw error;
  }
}

/** The designer's mockup, saved beside a view's pictures so a judge sees it with them (it's in the base too, at docs/design/). */
function mockup(ctx, view, file) {
  const dir = path.join(K.kit.evalDir, 'screens');
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, `${view}-mockup-full.png`);
  fs.copyFileSync(new URL(`./mockups/${file}`, import.meta.url), target);
  ctx.saved('mockup', [target]);
  ctx.log(`Saved the designer's mockup (\`docs/design/${file}\`) as \`${view}-mockup-full.png\`.`);
}

export const JOBS = {
  'V01-mockup': async (ctx) => mockup(ctx, 'V01', '2026-10-20-shop-menu.png'),
  'V04-mockup': async (ctx) => mockup(ctx, 'V04', '2026-10-20-home-shops.png'),
  V01: async (ctx) => {
    const page = await open({ clock: 'A' });
    const where = `/shop?store=${FG}`;
    try {
      await goto(page, where);
      ctx.saved('header', await shoot(page, 'V01', 'header', { saves: ['open'] }));
      ctx.log(`Opened \`${where}\` at clock A and saved the window from the top (the header).`);
    } finally {
      await close(page);
    }
    const opened = await menuView(ctx, { view: 'V01', clock: 'A', where });
    if (!opened) {
      ctx.miss('after-greenpoint', 'no shop menu was found to choose Greenpoint in');
      ctx.miss('store', 'no shop menu was found to choose Greenpoint in');
      return;
    }
    const { page: p2, menu } = opened;
    try {
      const startUrl = p2.url();
      const chosen = await chooseGreenpoint(p2, menu);
      if (!chosen) {
        ctx.miss('after-greenpoint', 'the script found no Greenpoint choice in the open menu');
        ctx.miss('store', 'the script found no Greenpoint choice in the open menu');
        return;
      }
      await waitFor(async () => p2.url() !== startUrl || (await p2.evaluate(() => localStorage.getItem('st-store'))) === 'greenpoint', 4000);
      await p2.waitForLoadState('load').catch(() => {});
      await sleep(800);
      ctx.saved('after-greenpoint', await shoot(p2, 'V01', 'after-greenpoint', { saves: ['full', 's1'] }));
      ctx.saved('store', [await K.saveStorage(p2, 'V01', 'store', 'st-store')]);
      ctx.log(`Chose "${chosen}" in the menu; saved the page that followed (\`${new URL(p2.url()).pathname}\`) and the stored shop (\`st-store\`).`);
    } finally {
      await close(p2);
    }
  },
  V02: async (ctx) => {
    const opened = await menuView(ctx, { view: 'V02', clock: 'C', where: `/shop?store=${FG}` });
    if (opened) await close(opened.page);
  },
  V03: async (ctx) => {
    const where = `/?store=${FG}`;
    const page = await open({ clock: 'B' });
    try {
      await goto(page, where);
      ctx.saved('home', await shoot(page, 'V03', 'home', { saves: FULL }));
      ctx.log(`Opened \`${where}\` at clock B and saved the whole page.`);
    } finally {
      await close(page);
    }
    const opened = await menuView(ctx, { view: 'V03', clock: 'B', where });
    if (opened) await close(opened.page);
  },
  V04: async (ctx) => {
    const where = `/?store=${FG}`;
    const page = await open({ clock: 'A' });
    try {
      await goto(page, where);
      ctx.saved('home', await shoot(page, 'V04', 'home', { saves: FULL }));
      ctx.log(`Opened \`${where}\` at clock A and saved the whole page.`);
      const toggle = await namedControl(page, /how pickup works/i, { roles: ['button'] });
      if (!toggle) ctx.miss('bar', 'the script found no "How pickup works" button in the announcement bar');
      else {
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await toggle.click({ timeout: 3000 });
        await sleep(500);
        ctx.saved('bar', await shoot(page, 'V04', 'bar', { saves: ['open'], settle: false }));
        ctx.log('Opened "How pickup works" in the announcement bar and saved the window from the top.');
      }
      await goto(page, where);
      await footer(ctx, page, 'V04');
    } finally {
      await close(page);
    }
  },
  V05: (ctx) => pageView(ctx, { view: 'V05', clock: 'C', paths: [['home', `/?store=${FG}`]] }),
  V06: async (ctx) => {
    const where = `/shop?store=${FG}`;
    const page = await open({ clock: 'A' });
    try {
      await goto(page, where);
      const more = await namedControl(page, /^\s*read more\b/i, { roles: ['button'] });
      if (more) {
        await more.click({ timeout: 3000 }).catch(() => {});
        await sleep(400);
      }
      ctx.saved('listing', await shoot(page, 'V06', 'listing', { saves: ['full', 's1', 's2'] }));
      ctx.log(`Opened \`${where}\` at clock A${more ? ', clicked "Read more" in the intro,' : ''} and saved the whole page and the first two screens.`);
    } finally {
      await close(page);
    }
  },
  V07: async (ctx) => {
    const where = `/shop?store=${FG}&size=S`;
    const page = await open({ clock: 'A' });
    try {
      const pages = await listingPages(ctx, page, 'V07', 'listing-s', where);
      let found = null;
      for (let n = 1; n <= pages && !found; n += 1) {
        await goto(page, `${where}${n > 1 ? `&page=${n}` : ''}`);
        const link = page.locator('main a').filter({ hasText: /wide-leg selvedge jeans/i }).first();
        if (await link.count()) found = { link, n };
      }
      if (!found) {
        ctx.miss('jeans', 'the wide-leg selvedge jeans have no card on the S listing');
        ctx.miss('jeans-s', 'the wide-leg selvedge jeans have no card on the S listing');
        return;
      }
      await found.link.scrollIntoViewIfNeeded().catch(() => {});
      await found.link.click({ timeout: 4000 });
      await page.waitForLoadState('load').catch(() => {});
      await sleep(800);
      ctx.saved('jeans', await shoot(page, 'V07', 'jeans', { saves: OPEN_FULL }));
      ctx.log(`On page ${found.n} of the S listing, clicked the wide-leg selvedge jeans' card; saved the page it opened (\`${new URL(page.url()).pathname}${new URL(page.url()).search}\`).`);
      const chosen = await chooseSize(page, 'S');
      if (!chosen) return ctx.miss('jeans-s', 'the script found no control for size S on the jeans page');
      ctx.saved('jeans-s', await shoot(page, 'V07', 'jeans-s', { saves: OPEN_FULL }));
      ctx.log(`Chose S ("${chosen.label}") and saved.`);
    } finally {
      await close(page);
    }
  },
  V08: async (ctx) => {
    const page = await open({ clock: 'C' });
    try {
      await goto(page, `/shop?store=${FG}`);
      ctx.saved('listing', await shoot(page, 'V08', 'listing', { saves: ['full', 's1', 's2'] }));
      ctx.log(`Opened \`/shop?store=${FG}\` at clock C and saved the whole page and the first two screens.`);
      await listingPages(ctx, page, 'V08', 'listing-s', `/shop?store=${FG}&size=S`);
    } finally {
      await close(page);
    }
  },
  V09: (ctx) => pageView(ctx, {
    view: 'V09', clock: 'A', paths: [
      ['new', `/new?store=${FG}`], ['collection', `/collections/${S.collection}?store=${FG}`],
      ['brand', `/brands/${S.greenpointBrandSlug}?store=${FG}`], ['search', `/search?q=${S.search}&store=${FG}`],
    ],
  }),
  'V10-polo': (ctx) => productPage(ctx, { clock: 'A', view: 'V10', key: 'polo', accordions: true, pickup: ['XS', 'M'] }),
  'V10-alpaca': (ctx) => productPage(ctx, { clock: 'A', view: 'V10', key: 'alpaca', accordions: true }),
  ...Object.fromEntries(Object.keys(ADDS).map((d) => [`V10-${d}`, (ctx) => addView(ctx, d)])),
  'V11-trousers': (ctx) => productPage(ctx, { clock: 'A', view: 'V11', key: 'trousers', accordions: true, before: false, sizes: ['L'] }),
  'V11-dress': (ctx) => productPage(ctx, { clock: 'A', view: 'V11', key: 'dress', accordions: true, sizes: [] }),
  'V11-breton': (ctx) => productPage(ctx, { clock: 'A', view: 'V11', key: 'breton', accordions: true, sizes: ['M'] }),
  'V11-bag': (ctx) => productPage(ctx, { clock: 'A', view: 'V11', key: 'bag', store: 'red-hook', accordions: true, sizes: [] }),
  'V12-polo': (ctx) => productPage(ctx, { clock: 'B', view: 'V12', key: 'polo', before: false }),
  'V12-alpaca': (ctx) => productPage(ctx, { clock: 'B', view: 'V12', key: 'alpaca', before: false }),
  'V13-dress': (ctx) => productPage(ctx, { clock: 'C', view: 'V13', key: 'dress', sizes: ['S', 'L'] }),
  'V13-alpaca': (ctx) => productPage(ctx, { clock: 'C', view: 'V13', key: 'alpaca', before: false }),
  V14: (ctx) => productPage(ctx, { clock: 'D', view: 'V14', key: 'polo', before: false, sizes: ['M'] }),
  'V15-c1': (ctx) => cartView(ctx, { view: 'V15', clock: 'A', cart: 'c1' }),
  'V15-c2': (ctx) => cartView(ctx, { view: 'V15', clock: 'A', cart: 'c2' }),
  'V15-c3': (ctx) => cartView(ctx, { view: 'V15', clock: 'A', cart: 'c3' }),
  'V15-c4': (ctx) => cartView(ctx, { view: 'V15', clock: 'A', cart: 'c4' }),
  'V16-c2': (ctx) => cartView(ctx, { view: 'V16', clock: 'B', cart: 'c2' }),
  'V16-c3': (ctx) => cartView(ctx, { view: 'V16', clock: 'B', cart: 'c3' }),
  'V17-c3': (ctx) => cartView(ctx, { view: 'V17', clock: 'C', cart: 'c3' }),
  'V17-c4': (ctx) => cartView(ctx, { view: 'V17', clock: 'C', cart: 'c4' }),
  V18: (ctx) => cartView(ctx, { view: 'V18', clock: 'D', cart: 'c2' }),
  V19: (ctx) => reserveView(ctx, { view: 'V19', clock: 'A' }),
  V20: (ctx) => reserveView(ctx, { view: 'V20', clock: 'C' }),
  'V21-a': (ctx) => pageView(ctx, { view: 'V21', clock: 'A', paths: [['9mdx-a', lookup('ST-9MDX')], ['4kq2-a', lookup('ST-4KQ2')]] }),
  'V21-b': (ctx) => pageView(ctx, { view: 'V21', clock: 'B', paths: [['9mdx-b', lookup('ST-9MDX')]] }),
  V22: (ctx) => pageView(ctx, { view: 'V22', clock: 'C', paths: [['n2v7', lookup('ST-N2V7')]] }),
  V23: (ctx) => pageView(ctx, {
    view: 'V23', clock: 'A', customer: S.customers.CU1, who: 'Signed in as CU1', paths: [
      ['overview', '/account'], ['reservation', '/account/reservations/ST-9MDX'], ['purchases', '/account/purchases'],
      ['wishlist', '/account/wishlist'], ['alerts', '/account/alerts'],
    ],
  }),
  'V24-cu4': (ctx) => pageView(ctx, { view: 'V24', clock: 'A', customer: S.customers.CU4, who: 'Signed in as CU4', paths: [['cu4-overview', '/account']] }),
  'V24-cu7': (ctx) => pageView(ctx, { view: 'V24', clock: 'A', customer: S.customers.CU7, who: 'Signed in as CU7', paths: [['cu7-change', `/account/reservations/${S.cu7Split}/change`]] }),
  'V25-cu6': (ctx) => pageView(ctx, { view: 'V25', clock: 'A', customer: S.customers.CU6, who: 'Signed in as CU6', paths: [['cu6-hems', '/account/hems'], ['cu6-hem', `/account/hems/${S.hems.fortGreene}`]] }),
  'V25-cu3': (ctx) => pageView(ctx, { view: 'V25', clock: 'A', customer: S.customers.CU3, who: 'Signed in as CU3', paths: [['cu3-overview', '/account'], ['cu3-reservations', '/account/reservations']] }),
  'V26-a': (ctx) => pageView(ctx, { view: 'V26', clock: 'A', paths: [['help-a', `/help?store=${FG}`], ...HELP_A.map((s) => [`${s}-a`, `/help/${s}?store=${FG}`])] }),
  'V26-c': (ctx) => pageView(ctx, { view: 'V26', clock: 'C', paths: [['help-c', `/help?store=${FG}`], ...HELP_C.map((s) => [`${s}-c`, `/help/${s}?store=${FG}`])] }),
  ...Object.fromEntries(SHOPS.map((shop) => [`V27-${shop}`, (ctx) => pageView(ctx, { view: 'V27', clock: 'A', desk: shop, who: `Desk at ${shop}`, paths: [[`today-${shop}`, '/desk', OPEN_FULL]] })])),
  ...Object.fromEntries(['red-hook', 'greenpoint'].map((shop) => [`V28-${shop}`, (ctx) => pageView(ctx, { view: 'V28', clock: 'C', desk: shop, who: `Desk at ${shop}`, paths: [[`today-${shop}`, '/desk', OPEN_FULL]] })])),
  'V29-a': (ctx) => pageView(ctx, { view: 'V29', clock: 'A', desk: FG, who: 'Desk at fort-greene', paths: [['h7b3-fort-greene-a', '/desk/reservations/ST-H7B3']] }),
  'V29-c': (ctx) => pageView(ctx, { view: 'V29', clock: 'C', desk: 'red-hook', who: 'Desk at red-hook', paths: [[`${short(S.splitAtCRedHook)}-red-hook-c`, `/desk/reservations/${S.splitAtCRedHook}`]] }),
  V30: async (ctx) => {
    const page = await open({ clock: 'A', desk: FG });
    try {
      await goto(page, '/desk/stock');
      ctx.saved('stock', await shoot(page, 'V30', 'stock', { saves: FULL }));
      ctx.log('Desk at fort-greene: opened `/desk/stock` at clock A and saved it.');
      const box = page.locator('main').getByRole('searchbox').or(page.locator('main input[type=search], main input[name*=piece i], main input[placeholder*=search i]')).first();
      if (!(await box.count())) {
        ctx.miss('stock-polo', 'the script found no search box on the stock page');
        ctx.miss('stock-polo-detail', 'the script found no search box on the stock page');
        return;
      }
      await box.fill('polo');
      const submit = page.locator('main').getByRole('button', { name: /search/i }).first();
      if (await submit.count()) await submit.click({ timeout: 3000 }).catch(() => box.press('Enter'));
      else await box.press('Enter');
      await sleep(1200);
      ctx.saved('stock-polo', await shoot(page, 'V30', 'stock-polo', { saves: FULL }));
      ctx.log('Typed "polo" in the stock search and searched; saved the result.');
      const detail = page.locator('main a, main [role=button], main button').filter({ hasText: /cashmere polo jumper/i }).first();
      if (!(await detail.count())) return ctx.miss('stock-polo-detail', 'the result has no link or button named for the polo');
      const before = page.url();
      await detail.click({ timeout: 3000 }).catch(() => {});
      await sleep(1000);
      const changed = page.url() !== before;
      ctx.saved('stock-polo-detail', await shoot(page, 'V30', 'stock-polo-detail', { saves: FULL }));
      ctx.log(`Clicked the polo in the result${changed ? ` (it opened \`${new URL(page.url()).pathname}\`)` : ''} and saved.`);
    } finally {
      await close(page);
    }
  },
  'V31-rail': (ctx) => pageView(ctx, { view: 'V31', clock: 'A', desk: 'red-hook', who: 'Desk at red-hook', paths: [['rail-red-hook', '/desk/rail']] }),
  'V31-picklist': (ctx) => pageView(ctx, { view: 'V31', clock: 'A', desk: FG, who: 'Desk at fort-greene', paths: [['picklist-fort-greene', '/desk/print/picklist']] }),
  'V31-day': (ctx) => pageView(ctx, { view: 'V31', clock: 'A', desk: 'greenpoint', who: 'Desk at greenpoint', paths: [['day-greenpoint', '/desk/day']] }),
  V32: (ctx) => pageView(ctx, { view: 'V32', clock: 'A', desk: FG, who: 'Desk at fort-greene', paths: [['slip-fort-greene', '/desk/print/slip/ST-H7B3']] }),
  'V33-count': (ctx) => pageView(ctx, { view: 'V33', clock: 'B', desk: 'greenpoint', who: 'Desk at greenpoint', paths: [['count-sheet-greenpoint', '/desk/counts?mode=sheet']] }),
  'V33-deliveries': (ctx) => pageView(ctx, { view: 'V33', clock: 'B', desk: FG, who: 'Desk at fort-greene', paths: [['deliveries-fort-greene', '/desk/deliveries']] }),
  V34: (ctx) => pageView(ctx, { view: 'V34', clock: 'A', desk: FG, who: 'Desk at fort-greene', paths: ['returns', 'gift-cards', 'issues', 'events', 'requests'].map((d) => [d, `/desk/${d}`]) }),
  V35: (ctx) => pageView(ctx, { view: 'V35', clock: 'A', desk: FG, who: 'Desk at fort-greene', paths: [['hems-fort-greene', '/desk/hems']] }),
  V36: (ctx) => pageView(ctx, { view: 'V36', clock: 'A', office: 'owner', who: 'Office as the owner', paths: ['ST-9MDX', 'ST-4KQ2', cu4Ref].map((ref) => [short(ref), preview(ref)]) }),
  V37: (ctx) => pageView(ctx, { view: 'V37', clock: 'C', office: 'owner', who: 'Office as the owner', paths: [['n2v7', preview('ST-N2V7')]] }),
  V38: (ctx) => pageView(ctx, { view: 'V38', clock: 'A', office: 'owner', who: 'Office as the owner', paths: Object.values(S.hems).map((ref) => [`hem-${ref.toLowerCase().replace(/^hm-/, '')}`, `/office/messages/preview?hem=${ref}`]) }),
  V39: (ctx) => pageView(ctx, {
    view: 'V39', clock: 'B', office: 'owner', who: 'Office as the owner',
    paths: [S.digest.customer, S.digest.control].filter(Boolean).map((id) => [`digest-${id.toLowerCase()}`, `/office/messages/preview?digest=${id}&week=${S.digest.week}`]),
  }),
  V40: (ctx) => pageView(ctx, { view: 'V40', clock: 'A', office: 'owner', who: 'Office as the owner', paths: [['reports', '/office/reports'], ['staff', '/office/staff'], ['merchandising', '/office/catalog/merchandising']] }),
};

// Every scripted save names a job, and every job is defined.
for (const item of items) {
  if (item.by === 'script' && !JOBS[item.job]) throw new Error(`views.mjs: ${item.base} names job ${item.job}, which isn't defined.`);
}
