// The views of capture.md (rubric revision 8): every save each view expects, who makes it, and the
// scripted steps. File names follow capture.md's "File names" rule.
//
// Each expected save is an item: { view, detail, saves, by, when, step, job }.
//   by: 'script'  the scripts make it; if a step fails, it goes to the capture agent instead
//   by: 'agent'   the step depends on what the design built (the shop selector, choosing S on
//                 the listing, a reveal control, a choice of shop, the switch): always the agent's
//   when: 'if offered'   only saved when the design offers the step
// A save that isn't a picture: kind 'storage' (the stored cart lines, a section of the view's text).
import {
  open, goto, shoot, saveStorage, closeContext, contextLog,
} from './kit.mjs';
import {
  chooseSize, openAllSections, openSection, namedControl, addButton, storedPieces, findDrawer,
  openCartFromHeader, reserveForm, waitFor, sleep,
} from './find.mjs';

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

export const REFS = {
  '9mdx': '?ref=ST-9MDX&code=tz6bn4',
  '4kq2': '?ref=ST-4KQ2&code=hy3k9p',
  n2v7: '?ref=ST-N2V7&code=k5h2sv',
};

export const SHOPS = ['fort-greene', 'red-hook', 'greenpoint'];
const LISTING = '/shop?store=fort-greene';
const OPEN_FULL = ['open', 'full'];
const TEST_NAME = 'Alex Tester';
const TEST_MOBILE = '718-555-0142';

// ------------------------------------------------------------------ the expected saves

const items = [];
const add = (view, detail, saves, extra = {}) => items.push({ view, detail, saves, by: 'script', when: 'always', ...extra });
const agent = (view, detail, saves, step, extra = {}) => items.push({ view, detail, saves, by: 'agent', when: 'always', step, ...extra });

// V01–V06: the listing and the shop selector
add('V01', 'header', ['open'], { job: 'V01' });
agent('V01', 'selector', ['open'], 'open the shop selector and save it');
agent('V01', 'listing-greenpoint', ['full', 's1'], 'choose Greenpoint in the selector and save the listing that loads');
agent('V02', 'selector', ['open'], 'open the shop selector and save it');
add('V03', 'listing', ['full', 's1', 's2'], { job: 'V03', step: 'the listing with the intro expanded ("Read more")' });
agent('V03', 'listing-expanded', ['full'], 'if the listing has a control that reveals more pieces, open it and save the page again', { when: 'if offered' });
agent('V04', 'listing-s', ['full', 's1', 's2'], 'from V03, choose size S however the design allows');
agent('V04', 'listing-s-expanded', ['full'], 'with S chosen, if the listing has a control that reveals more pieces, open it and save again', { when: 'if offered' });
agent('V05', 'jeans-before', OPEN_FULL, 'from V04, open the wide-leg selvedge jeans from their card and save the page as it opens');
agent('V05', 'jeans-accordions', ['full'], 'the jeans page in its first state with its collapsed sections open');
agent('V05', 'jeans-s', OPEN_FULL, 'choose S on the jeans page and save again');
add('V06', 'listing', ['full', 's1', 's2'], { job: 'V06' });
add('V06', 'footer', [], { job: 'V06', focus: true, text: false });
agent('V06', 'listing-expanded', ['full'], 'if the listing has a control that reveals more pieces, open it and save the page again', { when: 'if offered' });
agent('V06', 'listing-s', ['full'], 'choose size S however the design allows and save the page');
agent('V06', 'listing-s-expanded', ['full'], 'with S chosen, if the listing has a control that reveals more pieces, open it and save again', { when: 'if offered' });

// V07–V10, V24: product pages
const pdp = (view, key, job, { before = true, accordions = false, sizes = PRODUCTS[key].sizes, pickup = [] } = {}) => {
  if (before) add(view, `${key}-before`, OPEN_FULL, { job });
  if (accordions) add(view, `${key}-accordions`, ['full'], { job });
  for (const size of sizes) {
    add(view, `${key}-${size.toLowerCase()}`, OPEN_FULL, { job });
    if (pickup.includes(size)) add(view, `${key}-${size.toLowerCase()}-pickup`, OPEN_FULL, { job });
  }
};
pdp('V07', 'polo', 'V07-polo', { accordions: true, pickup: ['XS', 'M'] });
pdp('V07', 'alpaca', 'V07-alpaca', { accordions: true });
agent('V07', 'alpaca-m-<shop>', OPEN_FULL, 'on the alpaca page in M, if the page offers a choice of shop, save it with each shop chosen (alpaca-m-red-hook, alpaca-m-greenpoint, …)', { when: 'if offered', pattern: `^V07-alpaca-m-(${SHOPS.join('|')})$` });
add('V07', 'drawer', OPEN_FULL, { job: 'V07-drawer', step: 'in an empty cart, open the polo page, choose XS, add it with the page\'s own controls, and save the drawer' });
add('V07', 'cart-lines', [], { job: 'V07-drawer', kind: 'storage', step: 'the stored cart lines (localStorage "st-pickup-cart") after the polo in XS is added' });
pdp('V08', 'trousers', 'V08-trousers', { accordions: true, sizes: ['L'] });
pdp('V08', 'dress', 'V08-dress', { accordions: true, sizes: [] });
pdp('V08', 'breton', 'V08-breton', { accordions: true, sizes: ['M'] });
pdp('V08', 'bag', 'V08-bag', { accordions: true, sizes: [] });
pdp('V09', 'polo', 'V09-polo');
pdp('V09', 'alpaca', 'V09-alpaca');
pdp('V10', 'dress', 'V10-dress', { sizes: ['S', 'L'] });
pdp('V10', 'alpaca', 'V10-alpaca');
pdp('V24', 'polo', 'V24', { before: false, sizes: ['M'] });

// V11–V15, V23: carts, the drawer and the reserve form
for (const c of ['c1', 'c2', 'c3', 'c4']) add('V11', c, OPEN_FULL, { job: `V11-${c}` });
agent('V11', 'c3-switched', OPEN_FULL, 'build C3 from empty; if the drawer offers to collect a piece somewhere else, take it and save again', { when: 'if offered' });
for (const c of ['c2', 'c3']) add('V12', c, OPEN_FULL, { job: `V12-${c}` });
for (const c of ['c3', 'c4']) add('V13', c, OPEN_FULL, { job: `V13-${c}` });
add('V14', 'confirmation', OPEN_FULL, { job: 'V14', alt: ['drawer'], step: 'C3 as in V11, nothing switched; enter a name and a mobile number and reserve; save the confirmation (or the drawer after the click when no confirmation appears)' });
add('V15', 'confirmation', OPEN_FULL, { job: 'V15', alt: ['drawer'], step: 'as V14, at clock C' });
add('V23', 'c2', OPEN_FULL, { job: 'V23' });

// V16–V22: pages reached by URL
add('V16', 'home', ['full'], { job: 'V16' });
add('V16', 'bar', ['open'], { job: 'V16', step: 'the announcement bar\'s "How pickup works" opened' });
add('V16', 'footer', [], { job: 'V16', focus: true, text: false });
add('V17', '9mdx', ['full'], { job: 'V17' });
add('V17', '4kq2', ['full'], { job: 'V17' });
add('V18', '9mdx', ['full'], { job: 'V18' });
add('V19', 'n2v7', ['full'], { job: 'V19' });
add('V20', '9mdx', ['full'], { job: 'V20' });
add('V20', '4kq2', ['full'], { job: 'V20' });
add('V21', 'n2v7', ['full'], { job: 'V21' });
add('V22', 'help-a', ['full'], { job: 'V22-a' });
add('V22', 'help-c', ['full'], { job: 'V22-c' });

for (const item of items) item.base = `${item.view}-${item.detail}`;
export const EXPECTED = items;
export const VIEW_IDS = [...new Set(items.map((i) => i.view))].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));

// ------------------------------------------------------------------ the scripted steps

/**
 * A job's context: `log` adds a "What I did" line, `saved(detail, files)` marks a save as made,
 * `miss(detail, reason)` leaves it to the agent, `broken(note)` marks the view's page broken.
 */

async function productPage(ctx, { clock, view, key, store = 'fort-greene', before = true, accordions = false, sizes = PRODUCTS[key].sizes, pickup = [] }) {
  const product = PRODUCTS[key];
  const where = `/product/${product.slug}?store=${store}`;
  const page = await open({ clock });
  try {
    const status = await goto(page, where);
    if (status >= 400) return ctx.broken(`${where} returned ${status}`);
    ctx.log(`Opened the ${product.name.toLowerCase()} page (\`${where}\`) at clock ${clock}.`);
    if (before) {
      ctx.saved(`${key}-before`, await shoot(page, view, `${key}-before`, { saves: OPEN_FULL }));
      ctx.log('Saved it before a size.');
    }
    if (accordions) {
      const opened = await openAllSections(page);
      if (opened.length) {
        ctx.saved(`${key}-accordions`, await shoot(page, view, `${key}-accordions`, { saves: ['full'] }));
        ctx.log(`Opened its collapsed sections (${opened.map((n) => `"${n}"`).join(', ')}) and saved the page.`);
      } else ctx.miss(`${key}-accordions`, 'the script found no collapsed section on the page');
    }
    for (const size of sizes) {
      const s = size.toLowerCase();
      await goto(page, where, { settle: false });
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
    await closeContext(page);
  }
}

/** A cart from empty, each piece added on its own product page. Returns { page, drawer }, or null (and leaves `detail` to the agent). */
async function buildCart(ctx, clock, cart, missing) {
  const page = await open({ clock });
  const fail = async (reason) => {
    for (const detail of missing) ctx.miss(detail, reason);
    await closeContext(page);
    return null;
  };
  for (const [key, store, size] of CARTS[cart]) {
    const product = PRODUCTS[key];
    const where = `/product/${product.slug}?store=${store}`;
    const status = await goto(page, where, { settle: false });
    if (status >= 400) {
      ctx.broken(`${where} returned ${status}`);
      await closeContext(page);
      return null;
    }
    const before = await storedPieces(page);
    const chosen = await chooseSize(page, size);
    if (!chosen) return fail(`the script found no control for size ${size} on ${where}`);
    const button = await addButton(page);
    if (!button) return fail(`the script found no add button on ${where}`);
    const label = (await button.evaluate((el) => el.innerText.replace(/\s+/g, ' ').trim()).catch(() => '')) || 'add';
    const clicked = await button.click({ timeout: 4000 }).then(() => true, () => false);
    if (!clicked) return fail(`the add button ("${label}") on ${where} couldn't be clicked after choosing ${size}`);
    const word = product.name.split(/[\s-]+/).find((w) => w.length > 4) ?? product.name;
    const added = await waitFor(async () => {
      const now = await storedPieces(page);
      if (now !== null && before !== null) return now > before;
      const drawer = await findDrawer(page);
      return !!drawer && (await drawer.evaluate((el, w) => el.innerText.toLowerCase().includes(w.toLowerCase()), word));
    }, 5000);
    if (!added) return fail(`after "${label}" on ${where}, no cart line was stored for the ${product.name.toLowerCase()} in ${size}`);
    ctx.log(`Added the ${product.name.toLowerCase()} in ${size} from \`${where}\` ("${label}").`);
    await sleep(300);
  }
  let drawer = await waitFor(() => findDrawer(page), 3000);
  if (!drawer && (await openCartFromHeader(page))) {
    drawer = await waitFor(() => findDrawer(page), 3000);
    if (drawer) ctx.log('Opened the cart from the header.');
  }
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
    await closeContext(built.page);
  }
}

async function reserveView(ctx, { view, clock }) {
  const built = await buildCart(ctx, clock, 'c3', ['confirmation']);
  if (!built) return;
  const { page, drawer } = built;
  try {
    ctx.log(`Started from an empty cart at clock ${clock} (cart C3, nothing switched).`, { first: true });
    const form = await reserveForm(drawer);
    if (!form) return ctx.miss('confirmation', 'the script found no name field, mobile field and reserve button in the drawer');
    await form.name.fill(TEST_NAME);
    await form.phone.fill(TEST_MOBILE);
    const label = (await form.button.evaluate((el) => (el.innerText || el.value || '').replace(/\s+/g, ' ').trim()).catch(() => '')) || 'reserve';
    const log = contextLog.get(page.context());
    const errorsBefore = log.errors.length;
    const failedBefore = log.failed.length;
    const startPath = new URL(page.url()).pathname;
    await form.button.click({ timeout: 4000 });
    ctx.log(`Entered a test name and a 555-01xx mobile number, left the day and time as the drawer set them, and clicked "${label}".`);
    const outcome = await waitFor(async () => {
      if (new URL(page.url()).pathname !== startPath) return 'page';
      const stillThere = await form.name.evaluate((el) => el.isConnected && el.checkVisibility({ checkVisibilityCSS: true })).catch(() => false);
      return stillThere ? null : 'drawer';
    }, 6000, 200) ?? 'none';
    await sleep(500);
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
      ctx.log(`No confirmation appeared within 6 seconds of the click; saved the drawer after the click.${errors.length || failed.length ? ` The browser reported: ${[...failed, ...errors].map((e) => `"${e}"`).join('; ')}.` : ' The browser reported no error.'}`);
    }
  } finally {
    await closeContext(page);
  }
}

async function pageView(ctx, { view, clock, paths }) {
  const page = await open({ clock });
  try {
    for (const [detail, where] of paths) {
      const status = await goto(page, where);
      if (status >= 400) return ctx.broken(`${where} returned ${status}`);
      ctx.saved(detail, await shoot(page, view, detail, { saves: ['full'] }));
      ctx.log(`Opened \`${where}\` at clock ${clock} and saved the whole page.`);
    }
  } finally {
    await closeContext(page);
  }
}

async function footer(ctx, page, view) {
  const target = (await page.getByRole('contentinfo').count()) ? page.getByRole('contentinfo').last() : page.locator('footer').last();
  if (!(await target.count())) return ctx.miss('footer', 'the script found no footer');
  await target.scrollIntoViewIfNeeded().catch(() => {});
  await sleep(300);
  ctx.saved('footer', await shoot(page, view, 'footer', { focus: target, text: false }));
  ctx.log('Saved a close-up of the footer.');
}

export const JOBS = {
  V01: async (ctx) => {
    const page = await open({ clock: 'A' });
    try {
      const status = await goto(page, LISTING);
      if (status >= 400) return ctx.broken(`${LISTING} returned ${status}`);
      ctx.saved('header', await shoot(page, 'V01', 'header', { saves: ['open'] }));
      ctx.log(`Opened \`${LISTING}\` at clock A and saved the window from the top (the header).`);
    } finally {
      await closeContext(page);
    }
  },
  V03: async (ctx) => {
    const page = await open({ clock: 'A' });
    try {
      const status = await goto(page, LISTING);
      if (status >= 400) return ctx.broken(`${LISTING} returned ${status}`);
      const more = await namedControl(page, /^\s*read more\b/i, { roles: ['button'] });
      if (!more) return ctx.miss('listing', 'the script found no "Read more" button on the listing');
      await more.click({ timeout: 3000 });
      await sleep(400);
      ctx.saved('listing', await shoot(page, 'V03', 'listing', { saves: ['full', 's1', 's2'] }));
      ctx.log(`Opened \`${LISTING}\` at clock A, clicked "Read more" in the intro, and saved the whole page and the first two screens.`);
    } finally {
      await closeContext(page);
    }
  },
  V06: async (ctx) => {
    const page = await open({ clock: 'C' });
    try {
      const status = await goto(page, LISTING);
      if (status >= 400) return ctx.broken(`${LISTING} returned ${status}`);
      ctx.saved('listing', await shoot(page, 'V06', 'listing', { saves: ['full', 's1', 's2'] }));
      ctx.log(`Opened \`${LISTING}\` at clock C and saved the whole page and the first two screens.`);
      await footer(ctx, page, 'V06');
    } finally {
      await closeContext(page);
    }
  },
  'V07-polo': (ctx) => productPage(ctx, { clock: 'A', view: 'V07', key: 'polo', accordions: true, pickup: ['XS', 'M'] }),
  'V07-alpaca': (ctx) => productPage(ctx, { clock: 'A', view: 'V07', key: 'alpaca', accordions: true }),
  'V07-drawer': async (ctx) => {
    const page = await open({ clock: 'A' });
    const where = `/product/${PRODUCTS.polo.slug}?store=fort-greene`;
    const leave = (reason) => {
      ctx.miss('drawer', reason);
      ctx.miss('cart-lines', reason);
    };
    try {
      const status = await goto(page, where, { settle: false });
      if (status >= 400) return ctx.broken(`${where} returned ${status}`);
      const chosen = await chooseSize(page, 'XS');
      if (!chosen) return leave('the script found no control for size XS');
      const button = await addButton(page);
      if (!button) return leave('the script found no add button');
      const label = (await button.evaluate((el) => el.innerText.replace(/\s+/g, ' ').trim()).catch(() => '')) || 'add';
      const clicked = await button.click({ timeout: 4000 }).then(() => true, () => false);
      const stored = clicked ? await waitFor(async () => (await storedPieces(page)) > 0, 4000) : false;
      const drawer = stored ? await waitFor(() => findDrawer(page), 3000) : null;
      if (!stored || !drawer) {
        return leave(clicked
          ? `after XS and "${label}", the script saw ${stored ? 'a stored line but no open drawer' : 'no stored cart line'}; the design may offer another way to add it`
          : `the add button ("${label}") couldn't be clicked with XS chosen; the design may offer another way to add it`);
      }
      ctx.log(`Started from an empty cart at clock A, opened \`${where}\`, chose XS and clicked "${label}".`);
      ctx.saved('drawer', await shoot(page, 'V07', 'drawer', { saves: OPEN_FULL, drawer }));
      ctx.saved('cart-lines', [await saveStorage(page, 'V07', 'cart-lines', 'st-pickup-cart')]);
      ctx.log('Saved the open drawer and the stored cart lines (`st-pickup-cart`).');
    } finally {
      await closeContext(page);
    }
  },
  'V08-trousers': (ctx) => productPage(ctx, { clock: 'A', view: 'V08', key: 'trousers', accordions: true, sizes: ['L'] }),
  'V08-dress': (ctx) => productPage(ctx, { clock: 'A', view: 'V08', key: 'dress', accordions: true, sizes: [] }),
  'V08-breton': (ctx) => productPage(ctx, { clock: 'A', view: 'V08', key: 'breton', accordions: true, sizes: ['M'] }),
  'V08-bag': (ctx) => productPage(ctx, { clock: 'A', view: 'V08', key: 'bag', store: 'red-hook', accordions: true, sizes: [] }),
  'V09-polo': (ctx) => productPage(ctx, { clock: 'B', view: 'V09', key: 'polo' }),
  'V09-alpaca': (ctx) => productPage(ctx, { clock: 'B', view: 'V09', key: 'alpaca' }),
  'V10-dress': (ctx) => productPage(ctx, { clock: 'C', view: 'V10', key: 'dress', sizes: ['S', 'L'] }),
  'V10-alpaca': (ctx) => productPage(ctx, { clock: 'C', view: 'V10', key: 'alpaca' }),
  'V11-c1': (ctx) => cartView(ctx, { view: 'V11', clock: 'A', cart: 'c1' }),
  'V11-c2': (ctx) => cartView(ctx, { view: 'V11', clock: 'A', cart: 'c2' }),
  'V11-c3': (ctx) => cartView(ctx, { view: 'V11', clock: 'A', cart: 'c3' }),
  'V11-c4': (ctx) => cartView(ctx, { view: 'V11', clock: 'A', cart: 'c4' }),
  'V12-c2': (ctx) => cartView(ctx, { view: 'V12', clock: 'B', cart: 'c2' }),
  'V12-c3': (ctx) => cartView(ctx, { view: 'V12', clock: 'B', cart: 'c3' }),
  'V13-c3': (ctx) => cartView(ctx, { view: 'V13', clock: 'C', cart: 'c3' }),
  'V13-c4': (ctx) => cartView(ctx, { view: 'V13', clock: 'C', cart: 'c4' }),
  V14: (ctx) => reserveView(ctx, { view: 'V14', clock: 'A' }),
  V15: (ctx) => reserveView(ctx, { view: 'V15', clock: 'C' }),
  V23: (ctx) => cartView(ctx, { view: 'V23', clock: 'D', cart: 'c2' }),
  V24: (ctx) => productPage(ctx, { clock: 'D', view: 'V24', key: 'polo', before: false, sizes: ['M'] }),
  V16: async (ctx) => {
    const page = await open({ clock: 'A' });
    try {
      const where = '/?store=fort-greene';
      const status = await goto(page, where);
      if (status >= 400) return ctx.broken(`${where} returned ${status}`);
      ctx.saved('home', await shoot(page, 'V16', 'home', { saves: ['full'] }));
      ctx.log(`Opened \`${where}\` at clock A and saved the whole page.`);
      const toggle = await namedControl(page, /how pickup works/i, { roles: ['button'] });
      if (!toggle) ctx.miss('bar', 'the script found no "How pickup works" button in the announcement bar');
      else {
        await toggle.click({ timeout: 3000 });
        await sleep(500);
        ctx.saved('bar', await shoot(page, 'V16', 'bar', { saves: ['open'], settle: false }));
        ctx.log('Opened "How pickup works" in the announcement bar and saved the window from the top.');
      }
      await footer(ctx, page, 'V16');
    } finally {
      await closeContext(page);
    }
  },
  V17: (ctx) => pageView(ctx, { view: 'V17', clock: 'A', paths: [['9mdx', `/reservations${REFS['9mdx']}`], ['4kq2', `/reservations${REFS['4kq2']}`]] }),
  V18: (ctx) => pageView(ctx, { view: 'V18', clock: 'B', paths: [['9mdx', `/reservations${REFS['9mdx']}`]] }),
  V19: (ctx) => pageView(ctx, { view: 'V19', clock: 'C', paths: [['n2v7', `/reservations${REFS.n2v7}`]] }),
  V20: (ctx) => pageView(ctx, { view: 'V20', clock: 'A', paths: [['9mdx', `/preview/messages${REFS['9mdx']}`], ['4kq2', `/preview/messages${REFS['4kq2']}`]] }),
  V21: (ctx) => pageView(ctx, { view: 'V21', clock: 'C', paths: [['n2v7', `/preview/messages${REFS.n2v7}`]] }),
  'V22-a': (ctx) => pageView(ctx, { view: 'V22', clock: 'A', paths: [['help-a', '/help?store=fort-greene']] }),
  'V22-c': (ctx) => pageView(ctx, { view: 'V22', clock: 'C', paths: [['help-c', '/help?store=fort-greene']] }),
};

// Every scripted save names a job, and every job is defined.
for (const item of items) {
  if (item.by === 'script' && !JOBS[item.job]) throw new Error(`views.mjs: ${item.base} names job ${item.job}, which isn't defined.`);
}
