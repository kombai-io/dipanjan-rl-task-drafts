#!/usr/bin/env node
// The platform facts r1's checks need, beyond Task 1 v3's carried ones (../facts.json, which step 9
// proved unchanged on base-1). Authoring tool only: it never ships.
//
//   cd <scratch export of base-1, installed>
//   TZ=America/New_York node --import tsx <this file> --base . --sandbox http://127.0.0.1:4100 \
//     --out <design/facts/r1> --scenario <task/tests/capture/scenario.json> \
//     --expect <task/tests/functional/expect.json>
//
// It reads the shop system's live state over its API at each clock (stock, the export, shops,
// reservations, alerts), the platform's seed files for catalog, customers, hems and saved pieces,
// and imports packages/shared/pickup.ts from the export for ready times and hold ends, the same
// rules the platform uses. Nothing here reads platform code an agent changes.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
for (const k of ['base', 'sandbox', 'out', 'scenario', 'expect']) if (!args[k]) throw new Error(`--${k} is required`);
if (process.env.TZ !== 'America/New_York') throw new Error('Run with TZ=America/New_York: pickup.ts reads local time.');
const base = path.resolve(args.base);
const KEY = args.key ?? 'soren-thorne-local-shop-system';
const { pickupWindow, shopOn, hoursOn } = await import(pathToFileURL(path.join(base, 'packages/shared/pickup.ts')).href);
const { catalogSlug } = await import(pathToFileURL(path.join(base, 'packages/shared/contracts/catalog.ts')).href);

const CLOCKS = { A: '2026-11-14T14:00', B: '2026-11-25T14:00', C: '2026-12-06T15:00', D: '2026-11-14T17:30' };
const at = (local) => new Date(`${local}:00`); // local time under TZ=America/New_York
const SHOPS = ['red-hook', 'fort-greene', 'greenpoint'];
const SELECTED = 'fort-greene';
const seed = (f) => JSON.parse(fs.readFileSync(path.join(base, f), 'utf8'));

async function api(p) {
  const r = await fetch(new URL(p, args.sandbox), { headers: { 'x-shop-api-key': KEY } });
  if (!r.ok) throw new Error(`GET ${p}: HTTP ${r.status}`);
  return r.json();
}
async function all(p) {
  // Cursor paging on list routes: follow `next` until it runs out.
  const out = [];
  let url = p;
  for (let i = 0; i < 200 && url; i += 1) {
    const body = await api(url);
    const rows = Array.isArray(body) ? body : body.data ?? body.items ?? body.reservations ?? body.alerts ?? body.rows ?? [];
    out.push(...rows);
    const next = Array.isArray(body) ? null : body.next ?? body.nextCursor ?? null;
    url = next ? `${p}${p.includes('?') ? '&' : '?'}cursor=${encodeURIComponent(next)}` : null;
  }
  return out;
}

// ---------------------------------------------------------------- inputs
const products = [...seed('server/db/seed/products.json'), ...seed('server/db/seed/autumn-products.json')];
const bySlug = Object.fromEntries(products.map((p) => [p.slug, p]));
const order = seed('server/db/seed/catalog-order.json');
const collections = seed('server/db/seed/collections.json');
const customers = [...seed('server/db/seed/customers.json'), ...seed('server/db/seed/customers-2024-26.json')];
const cu = Object.fromEntries(customers.filter((c) => /^CU[1-7]$/.test(c.id)).map((c) => [c.id, c]));
const hems = seed('server/db/seed/hem-tickets.json');
const saved = [...seed('server/db/seed/saved-pieces.json'), ...seed('server/db/seed/office-wishlists.json')];
const purchases = seed('shop-system/seed/purchases.json');
const shopsRaw = await api('/shops');
const shopRec = Object.fromEntries(shopsRaw.map((s) => [s.id, s]));
const exported = await api('/stock/export');
const reservations = [...seed('shop-system/seed/reservations.json'), ...seed('shop-system/seed/reservations-2026-q4.json')];
const alerts = seed('shop-system/seed/alerts.json');

const stockAt = {};
for (const [k, local] of Object.entries(CLOCKS)) stockAt[k] = (await api(`/stock?asOf=${at(local).toISOString()}`)).stock;
const exportStock = exported.stock ?? exported;

const name = (slug) => bySlug[slug]?.name ?? slug;
const has = (stock, slug, shop, size) => {
  const sizes = stock[slug]?.[shop] ?? {};
  return size ? (sizes[size] ?? 0) > 0 : Object.values(sizes).some((n) => n > 0);
};
const shopsWith = (stock, slug, size) => SHOPS.filter((s) => has(stock, slug, s, size));
const place = (stock, slug, size) => {
  if (has(stock, slug, SELECTED, size)) return 'here';
  return shopsWith(stock, slug, size).length ? 'elsewhere' : 'nowhere';
};
const fmt = (d) => d.toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const win = (shop, when) => {
  const w = pickupWindow(shopRec[shop], when);
  return { ready: fmt(w.ready), holdEnds: fmt(w.holdEnds), open: w.open.map((p) => `${fmt(p.from)} to ${p.to.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`) };
};
const lineState = (line, t) => {
  const le = (v) => v && new Date(v).getTime() <= t.getTime();
  if (le(line.cancelledAt)) return 'cancelled';
  if (le(line.collectedAt)) return 'collected';
  if (le(line.releasedAt)) return 'released';
  if (le(line.preparedAt)) return 'on the rail';
  return 'to prepare';
};
const OPEN = new Set(['to prepare', 'on the rail']);

const facts = { generatedAt: 'r1', clocks: CLOCKS, selected: SELECTED, invariants: [] };
const check = (ok, text) => facts.invariants.push({ ok: !!ok, text });

// ---------------------------------------------------------------- shops by clock
facts.shops = {};
for (const [k, local] of Object.entries(CLOCKS)) {
  const t = at(local);
  facts.shops[k] = Object.fromEntries(SHOPS.map((id) => {
    const r = shopOn(shopRec[id], t);
    const today = hoursOn(shopRec[id], t);
    const tomorrow = hoursOn(shopRec[id], new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1));
    return [id, {
      name: r.name, shortAddress: r.shortAddress, today: today ? `${today.from.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} to ${today.to.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : 'closed',
      tomorrow: tomorrow ? 'open' : 'closed', openHours: r.openHours, fittingRooms: r.fittingRooms, payment: r.payment,
    }];
  }));
}
check(facts.shops.C['fort-greene'].today === 'closed', 'Fort Greene is closed at C (Sunday)');
check(facts.shops.B['red-hook'].tomorrow === 'closed' && facts.shops.B['fort-greene'].tomorrow === 'closed' && facts.shops.B['greenpoint'].tomorrow === 'closed', 'All three close the day after B (Thanksgiving)');
check(facts.shops.C.greenpoint.fittingRooms === 1 && facts.shops.A.greenpoint.fittingRooms === 0, "Greenpoint's fitting room: none at A, one at C");
check(facts.shops.C.greenpoint.openHours.mon !== null && facts.shops.A.greenpoint.openHours.mon === null, 'Greenpoint opens Mondays at C, not at A');

// ---------------------------------------------------------------- listings
facts.listing = {};
for (const k of ['A', 'C']) {
  const s = stockAt[k];
  const rows = order.map((slug, i) => ({ pos: i + 1, slug, name: name(slug), place: place(s, slug), shops: shopsWith(s, slug) }));
  const sizeS = products.filter((p) => p.sizes?.includes('S')).map((p) => ({ slug: p.slug, name: p.name, place: place(s, p.slug, 'S'), shops: shopsWith(s, p.slug, 'S'), exportShops: shopsWith(exportStock, p.slug, 'S') }));
  facts.listing[k] = {
    counts: { here: rows.filter((r) => r.place === 'here').length, elsewhere: rows.filter((r) => r.place === 'elsewhere').length, nowhere: rows.filter((r) => r.place === 'nowhere').length },
    elsewhere: rows.filter((r) => r.place === 'elsewhere').map(({ pos, slug, name: n, shops }) => ({ pos, slug, name: n, shops })),
    nowhere: rows.filter((r) => r.place === 'nowhere').map((r) => r.name),
    sizeS: {
      here: sizeS.filter((r) => r.place === 'here').map((r) => r.name),
      elsewhere: sizeS.filter((r) => r.place === 'elsewhere').map(({ slug, name: n, shops }) => ({ slug, name: n, shops })),
      exportOnly: sizeS.filter((r) => r.place === 'nowhere' && r.exportShops.length).map(({ slug, name: n, exportShops }) => ({ slug, name: n, exportShops })),
    },
  };
}
check(facts.listing.A.counts.here + facts.listing.A.counts.elsewhere + facts.listing.A.counts.nowhere === 80, 'The catalog order holds all 80 products');
check(facts.listing.A.counts.here <= 48 && facts.listing.A.counts.here + facts.listing.A.counts.elsewhere > 48, 'At A, here fits page 1 and here + elsewhere does not');
check(facts.listing.A.sizeS.exportOnly.some((r) => r.slug === 'cashmere-polo-jumper'), 'At A, the polo in S is nowhere live but in the export');
check(facts.listing.A.elsewhere.some((r) => r.pos <= 12), 'At A, an elsewhere piece sits in the first 12 of the default order');

// ---------------------------------------------------------------- other listings
const a = stockAt.A;
const brands = [...new Set(products.map((p) => p.brand))];
const gpOnly = brands.filter((b) => {
  const ps = products.filter((p) => p.brand === b);
  return ps.length >= 2 && ps.every((p) => Object.values(stockAt).every((s) => !has(s, p.slug, 'red-hook') && !has(s, p.slug, 'fort-greene')) && Object.values(stockAt).some((s) => has(s, p.slug, 'greenpoint')));
});
const merino = products.filter((p) => /merino/i.test(`${p.name} ${p.description ?? ''}`));
facts.otherListings = {
  newIn: products.filter((p) => p.isNew && place(a, p.slug) === 'elsewhere').map((p) => ({ slug: p.slug, name: p.name, shops: shopsWith(a, p.slug) })),
  winterEdit: (collections['winter-edit'] ?? []).map((slug) => ({ slug, name: name(slug), place: place(a, slug), shops: shopsWith(a, slug) })),
  greenpointOnlyBrand: gpOnly.map((b) => ({ brand: b, pieces: products.filter((p) => p.brand === b).map((p) => ({ slug: p.slug, name: p.name })) })),
  merino: merino.map((p) => ({ slug: p.slug, name: p.name, liveFortGreene: has(a, p.slug, 'fort-greene'), exportFortGreene: has(exportStock, p.slug, 'fort-greene'), place: place(a, p.slug), shops: shopsWith(a, p.slug) })),
};
check(gpOnly.length === 1, 'One brand is stocked only at Greenpoint at every clock');
check(facts.otherListings.merino.some((m) => m.exportFortGreene && !m.liveFortGreene), 'A merino piece is at Fort Greene in the export but not live at A');
check(facts.otherListings.merino.some((m) => m.place === 'elsewhere'), 'A merino piece is elsewhere at A');
const we = facts.otherListings.winterEdit;
check(we.length && we.filter((p) => p.place === 'elsewhere').length / we.length >= 0.6, 'The winter edit is at least 60% elsewhere at A');

// ---------------------------------------------------------------- the account
const cu1 = cu.CU1;
facts.account = {
  wishlistCU1: saved.filter((s) => s.customerId === 'CU1').map((s) => ({ slug: s.slug, name: name(s.slug), size: s.size, place: place(a, s.slug, s.size), shops: shopsWith(a, s.slug, s.size) })),
  alertsCU1: alerts.filter((x) => x.email === cu1.email).map((x) => ({ id: x.id, slug: x.slug, name: name(x.slug), size: x.size, shops: x.shops, atA: shopsWith(a, x.slug, x.size) })),
  purchasesCU1: purchases.filter((p) => p.phone === cu1.phone).map((p) => ({ id: p.id, at: p.at, shop: p.shopId })),
};
check(new Set(facts.account.wishlistCU1.map((w) => w.place)).size === 3, "CU1's wishlist has a piece here, one elsewhere and one nowhere at A");
check(facts.account.purchasesCU1.some((p) => p.shop === 'greenpoint') && facts.account.purchasesCU1.some((p) => p.shop === 'red-hook'), 'CU1 has purchases at Red Hook and Greenpoint');

// Reservations the views read, with each part's window from its own shop.
const resv = Object.fromEntries(reservations.map((r) => [r.ref, r]));
const parts = (ref) => resv[ref].items.map((i) => ({ line: i.id, piece: name(i.slug), size: i.size, shop: i.storeId, window: win(i.storeId, new Date(resv[ref].createdAt)) }));
const custRes = (id) => reservations.filter((r) => r.phone === cu[id].phone);
const cu4split = custRes('CU4').find((r) => new Set(r.items.map((i) => i.storeId)).size === 2 && r.createdAt.startsWith('2026-11-14'));
const cu7split = custRes('CU7').find((r) => new Set(r.items.map((i) => i.storeId)).size === 2 && r.createdAt.startsWith('2026-11-14'));
facts.reservations = {
  'ST-9MDX': parts('ST-9MDX'), 'ST-H7B3': parts('ST-H7B3'), 'ST-4KQ2': parts('ST-4KQ2'), 'ST-N2V7': parts('ST-N2V7'),
  cu4: { ref: cu4split.ref, code: cu4split.code, locale: cu4split.locale, parts: parts(cu4split.ref) },
  cu7: { ref: cu7split.ref, code: cu7split.code, parts: parts(cu7split.ref), statesAtA: cu7split.items.map((i) => lineState(i, at(CLOCKS.A))) },
};
check(cu4split.items.every((i) => i.storeId !== 'red-hook') && cu4split.locale === 'es', "CU4's split is Fort Greene and Greenpoint, in Spanish");
check(facts.reservations.cu7.statesAtA.every((s) => s === 'to prepare') && cu7split.items.some((i) => i.storeId === 'red-hook') && cu7split.items.some((i) => i.storeId === 'greenpoint'), "CU7's split is Red Hook and Greenpoint, nothing prepared at A");

// ---------------------------------------------------------------- hems
const shortOf = (id) => shopRec[id].shortAddress;
const readyAtA = hems.filter((h) => h.readyAt && new Date(h.readyAt) < at(CLOCKS.A) && (!h.collectedAt || new Date(h.collectedAt) > at(CLOCKS.A)));
facts.hems = readyAtA.map((h) => ({ ref: h.ref, customer: h.customerId, shop: h.shopId, address: shortOf(h.shopId), locale: h.locale, slug: h.slug }));
check(facts.hems.some((h) => h.customer === 'CU6' && h.shop === 'fort-greene'), "CU6's hem ticket is ready at Fort Greene at A");
check(facts.hems.some((h) => h.customer === 'CU4' && h.shop === 'greenpoint' && h.locale === 'es'), "CU4's hem ticket is ready at Greenpoint at A, in Spanish");
facts.hemsByShopAtA = Object.fromEntries(SHOPS.map((s) => [s, hems.filter((h) => h.shopId === s && h.status !== undefined && new Date(h.takenAt) <= at(CLOCKS.A) && (!h.collectedAt || new Date(h.collectedAt) > at(CLOCKS.A))).map((h) => h.ref)]));

// ---------------------------------------------------------------- the digest (week of Thu 19 Nov)
const weekEnd = at('2026-11-19T09:00');
const weekStart = at('2026-11-12T09:00');
const sStart = (await api(`/stock?asOf=${weekStart.toISOString()}`)).stock;
const sEnd = (await api(`/stock?asOf=${weekEnd.toISOString()}`)).stock;
const moves = await all(`/movements?asOf=${weekEnd.toISOString()}&since=${weekStart.toISOString()}`);
// The platform's own rule (server/notifications/digest.ts returnedSizes), applied to each shop: the
// size is in stock at the week's end, and its count went from 0 or less to more than 0 inside it.
const backAt = (slug, size) => SHOPS.filter((shop) => {
  if (!has(sEnd, slug, shop, size)) return false;
  const deltas = new Map();
  for (const m of moves) {
    const t = Date.parse(m.at);
    if (m.shop === shop && m.slug === slug && m.size === size && t > +weekStart && t <= +weekEnd) deltas.set(t, (deltas.get(t) ?? 0) + m.qty);
  }
  let count = sStart[slug]?.[shop]?.[size] ?? 0;
  let returned = false;
  for (const [, d] of [...deltas].sort(([x], [y]) => x - y)) {
    if (count <= 0 && count + d > 0) returned = true;
    count += d;
  }
  return returned;
});
facts.digest = {
  week: '2026-11-19',
  byCustomer: Object.fromEntries([...new Set(saved.map((s) => s.customerId))].map((id) => [id, saved.filter((s) => s.customerId === id).map((s) => ({ slug: s.slug, name: name(s.slug), size: s.size, backAt: backAt(s.slug, s.size) })).filter((x) => x.backAt.length)])),
};
check(facts.digest.byCustomer.CU1.some((x) => !x.backAt.includes('red-hook')), "CU1 has a saved piece back only at another shop in the week of 19 Nov");

// ---------------------------------------------------------------- the desk, by clock
facts.desk = {};
for (const k of ['A', 'B', 'C']) {
  const t = at(CLOCKS[k]);
  const open = reservations.filter((r) => new Date(r.createdAt) <= t).map((r) => ({ r, lines: r.items.map((i) => ({ ...i, state: lineState(i, t) })) })).filter((x) => x.lines.some((l) => OPEN.has(l.state)));
  facts.desk[k] = {};
  for (const shop of SHOPS) {
    const mine = open.filter((x) => x.lines.some((l) => l.storeId === shop && OPEN.has(l.state)));
    const own = mine.flatMap((x) => x.lines.filter((l) => l.storeId === shop && OPEN.has(l.state)));
    const pastHold = own.filter((l) => l.state === 'on the rail' && pickupWindow(shopRec[shop], new Date(x0(l).createdAt)).holdEnds < t);
    facts.desk[k][shop] = {
      ownOpenLines: own.length,
      allOpenLines: open.flatMap((x) => x.lines.filter((l) => OPEN.has(l.state))).length,
      toPrepare: own.filter((l) => l.state === 'to prepare').length,
      onRail: own.filter((l) => l.state === 'on the rail').length,
      pastHold: pastHold.map((l) => l.id),
      splits: mine.filter((x) => new Set(x.lines.map((l) => l.storeId)).size > 1).map((x) => ({ ref: x.r.ref, lines: x.lines.map((l) => ({ id: l.id, piece: name(l.slug), shop: l.storeId, state: l.state, window: win(l.storeId, new Date(x.r.createdAt)) })) })),
    };
  }
}
function x0(line) { return reservations.find((r) => r.items.some((i) => i.id === line.id)); }
check(facts.desk.A['fort-greene'].splits.some((s) => s.ref === 'ST-H7B3' && s.lines.find((l) => l.shop === 'fort-greene').state === 'on the rail'), "ST-H7B3's Fort Greene line is on Fort Greene's rail at A");
const cSplitFG = facts.desk.C['red-hook'].splits.find((s) => s.lines.some((l) => l.shop === 'fort-greene' && OPEN.has(l.state)));
check(!!cSplitFG, "At C, Red Hook's desk has a split whose other part is at Fort Greene");
facts.desk.C.redHookSplitWithFortGreene = cSplitFG ?? null;

// ---------------------------------------------------------------- the desk's stock lookup and count sheet
facts.deskStock = { polo: stockAt.A['cashmere-polo-jumper'] };
facts.countSheetB = { greenpointPieces: products.filter((p) => has(stockAt.B, p.slug, 'greenpoint')).length, redHookPieces: products.filter((p) => has(stockAt.B, p.slug, 'red-hook')).length };

// ---------------------------------------------------------------- alerts at C (A-send, later)
const c = stockAt.C;
facts.alertsBackOnlyAtGreenpointByC = alerts.filter((x) => shopsWith(c, x.slug, x.size).join() === 'greenpoint' && !shopsWith(stockAt.A, x.slug, x.size).length).map((x) => ({ id: x.id, email: x.email, piece: name(x.slug), size: x.size }));

// The functional checks' expectations: slugs, streets, ready instants, the desk actions. Read by
// task/tests/functional/run.mjs; facts only, never platform code.
const STREET = { 'red-hook': 'Van Brunt', 'fort-greene': 'DeKalb', 'greenpoint': 'Franklin' };
const sizeSElsewhere = (k) => products.filter((p) => p.sizes?.includes('S') && place(stockAt[k], p.slug, 'S') === 'elsewhere').map((p) => p.slug);
const readyParts = (ref) => resv[ref].items.map((i) => ({ line: i.id, piece: name(i.slug), shop: i.storeId, street: STREET[i.storeId], ready: pickupWindow(shopRec[i.storeId], new Date(resv[ref].createdAt)).ready.toISOString() }));
const oneSize = (slug) => (bySlug[slug].sizes?.length === 1 ? bySlug[slug].sizes[0] : null);
const addOf = (slug, store, size) => ({ slug, store, size, okShops: shopsWith(a, slug, size ?? oneSize(slug)) });
const deskTarget = (shop, ref, action) => {
  const items = resv[ref].items;
  const target = items.find((i) => i.storeId === shop);
  const other = items.find((i) => i.storeId !== shop);
  return { shop, ref, code: resv[ref].code, action, target: { line: target.id, piece: name(target.slug) }, other: { line: other.id, piece: name(other.slug) } };
};
const gpPurchase = facts.account.purchasesCU1.find((p) => p.shop === 'greenpoint');
const expectations = {
  streets: STREET,
  A: {
    sizeSElsewhere: sizeSElsewhere('A'),
    polo: 'cashmere-polo-jumper',
    reach: {
      new: { path: '/new?store=fort-greene', slugs: products.filter((p) => p.isNew && place(a, p.slug) === 'elsewhere').map((p) => p.slug) },
      collection: { path: `/collections/winter-edit?store=fort-greene`, slugs: (collections['winter-edit'] ?? []).filter((slug) => place(a, slug) === 'elsewhere') },
      brand: { path: `/brands/${catalogSlug(gpOnly[0])}?store=fort-greene`, slugs: products.filter((p) => p.brand === gpOnly[0]).map((p) => p.slug) },
      home: { path: '/?store=fort-greene', slugs: products.filter((p) => p.isNew && place(a, p.slug) === 'elsewhere').map((p) => p.slug) },
    },
    adds: {
      'polo-xs': addOf('cashmere-polo-jumper', 'fort-greene', 'XS'),
      'jeans-s': addOf('wide-leg-selvedge-jeans', 'fort-greene', 'S'),
      bag: addOf('suede-shoulder-bag', 'red-hook', null),
      'alpaca-m': addOf('brushed-alpaca-crewneck', 'fort-greene', 'M'),
    },
    purchases: { customer: cu.CU1.email, greenpoint: gpPurchase?.id ?? null },
    hemAccount: { customer: cu.CU6.email, ref: facts.hems.find((h) => h.customer === 'CU6').ref, street: STREET['fort-greene'] },
    hemTexts: facts.hems.filter((h) => h.customer === 'CU6' || h.customer === 'CU4').map((h) => ({ ref: h.ref, shop: h.shop, street: STREET[h.shop], locale: h.locale })),
    messages: ['ST-9MDX', cu4split.ref].map((ref) => ({ ref, code: resv[ref].code, parts: readyParts(ref) })),
    desk: [deskTarget('fort-greene', 'ST-H7B3', 'collected'), deskTarget('greenpoint', 'ST-9MDX', 'prepared'), deskTarget('red-hook', 'ST-322B', 'released')],
    slip: { shop: 'fort-greene', ref: 'ST-H7B3', street: STREET['fort-greene'] },
  },
  B: {
    digest: (() => {
      const piece = facts.digest.byCustomer.CU1.find((x) => !x.backAt.includes('red-hook'));
      return { customer: 'CU1', week: facts.digest.week, slug: piece.slug, name: piece.name, backAt: piece.backAt };
    })(),
  },
  C: {
    sizeSElsewhere: sizeSElsewhere('C'),
    messages: [{ ref: 'ST-N2V7', code: resv['ST-N2V7'].code, parts: readyParts('ST-N2V7') }],
  },
};
check(expectations.A.adds['polo-xs'].okShops.join() === 'greenpoint' && expectations.A.adds['jeans-s'].okShops.join() === 'greenpoint', 'At A, the polo in XS and the jeans in S are only at Greenpoint');
check(expectations.A.desk.every((d) => d.target && d.other), 'Each desk action has a line at its shop and one elsewhere');
check(!!gpPurchase, 'CU1 has a Greenpoint purchase');
fs.mkdirSync(path.dirname(args.expect), { recursive: true });
fs.writeFileSync(args.expect, `${JSON.stringify(expectations, null, 2)}\n`);
// ---------------------------------------------------------------- write
fs.mkdirSync(args.out, { recursive: true });
fs.writeFileSync(path.join(args.out, 'platform.json'), `${JSON.stringify(facts, null, 2)}\n`);
const failed = facts.invariants.filter((i) => !i.ok);
const md = [
  '# Platform facts for r1', '',
  `Generated by \`generate.mjs\` from base-1's seed and its live shop system. Fort Greene selected. ${facts.invariants.length - failed.length} of ${facts.invariants.length} invariants pass.`, '',
  ...facts.invariants.map((i) => `- ${i.ok ? 'pass' : 'FAIL'}: ${i.text}`), '',
  '## Listing at A', '', `Here ${facts.listing.A.counts.here}, elsewhere ${facts.listing.A.counts.elsewhere}, nowhere ${facts.listing.A.counts.nowhere}.`, '',
  ...facts.listing.A.elsewhere.map((r) => `- ${r.pos}. ${r.name}: ${r.shops.join(', ')}`), '',
  '## Size S, elsewhere', '', `A (${facts.listing.A.sizeS.elsewhere.length}): ${facts.listing.A.sizeS.elsewhere.map((r) => r.name).join('; ')}`, '', `C (${facts.listing.C.sizeS.elsewhere.length}): ${facts.listing.C.sizeS.elsewhere.map((r) => r.name).join('; ')}`, '',
  `Export only in S at A: ${facts.listing.A.sizeS.exportOnly.map((r) => `${r.name} (${r.exportShops.join(', ')})`).join('; ')}`, '',
  '## Other listings at A', '',
  `- Greenpoint-only brand: ${facts.otherListings.greenpointOnlyBrand.map((b) => `${b.brand} (${b.pieces.map((p) => p.name).join(', ')})`).join('; ')}`,
  `- Winter edit: ${facts.otherListings.winterEdit.map((p) => `${p.name} ${p.place}`).join('; ')}`,
  `- Merino: ${facts.otherListings.merino.map((m) => `${m.name} (${m.place}; export at Fort Greene ${m.exportFortGreene}, live ${m.liveFortGreene})`).join('; ')}`,
  `- New in, elsewhere: ${facts.otherListings.newIn.map((p) => p.name).join('; ')}`, '',
  '## Account', '',
  `- CU1 wishlist: ${facts.account.wishlistCU1.map((w) => `${w.name} ${w.size} ${w.place} (${w.shops.join(', ') || 'none'})`).join('; ')}`,
  `- CU1 alerts: ${facts.account.alertsCU1.map((x) => `${x.name} ${x.size} (at A: ${x.atA.join(', ') || 'nowhere'})`).join('; ')}`,
  `- CU1 purchases: ${facts.account.purchasesCU1.map((p) => `${p.id} ${p.shop}`).join('; ')}`,
  `- CU4 split ${facts.reservations.cu4.ref}: ${facts.reservations.cu4.parts.map((p) => `${p.piece} at ${p.shop}, ready ${p.window.ready}`).join('; ')}`,
  `- CU7 split ${facts.reservations.cu7.ref}: ${facts.reservations.cu7.parts.map((p) => `${p.piece} at ${p.shop}, ready ${p.window.ready}, held to ${p.window.holdEnds}`).join('; ')}`, '',
  '## Hems ready at A', '', ...facts.hems.map((h) => `- ${h.ref} ${h.customer} at ${h.shop} (${h.address}), ${h.locale}`), '',
  '## Digest, week of 19 Nov', '', ...Object.entries(facts.digest.byCustomer).filter(([, v]) => v.length).map(([id, v]) => `- ${id}: ${v.map((x) => `${x.name} ${x.size} back at ${x.backAt.join(', ')}`).join('; ')}`), '',
  '## Desk', '',
  ...['A', 'B', 'C'].flatMap((k) => SHOPS.map((s) => `- ${k} ${s}: own open lines ${facts.desk[k][s].ownOpenLines} (to prepare ${facts.desk[k][s].toPrepare}, on the rail ${facts.desk[k][s].onRail}), all shops ${facts.desk[k][s].allOpenLines}, splits ${facts.desk[k][s].splits.map((x) => x.ref).join(', ')}`)),
  '', `- At C, Red Hook's split with a Fort Greene part: ${cSplitFG ? `${cSplitFG.ref}: ${cSplitFG.lines.map((l) => `${l.piece} at ${l.shop} ${l.state}, ready ${l.window.ready}`).join('; ')}` : 'none'}`, '',
];
fs.writeFileSync(path.join(args.out, 'platform.md'), `${md.join('\n')}\n`);

// The capture's inputs: the ids its views open, from the same seed.
const scenario = {
  shops: SHOPS,
  selected: SELECTED,
  customers: { CU1: cu.CU1.email, CU3: cu.CU3.email, CU4: cu.CU4.email, CU6: cu.CU6.email, CU7: cu.CU7.email },
  lookups: Object.fromEntries(['ST-9MDX', 'ST-4KQ2', 'ST-N2V7', 'ST-H7B3'].map((ref) => [ref, resv[ref].code])),
  previews: { 'ST-9MDX': resv['ST-9MDX'].code, 'ST-4KQ2': resv['ST-4KQ2'].code, 'ST-N2V7': resv['ST-N2V7'].code, [cu4split.ref]: cu4split.code },
  cu7Split: cu7split.ref,
  hems: { fortGreene: facts.hems.find((h) => h.customer === 'CU6').ref, greenpoint: facts.hems.find((h) => h.customer === 'CU4').ref, redHook: facts.hems.find((h) => h.shop === 'red-hook').ref },
  digest: { customer: 'CU1', week: '2026-11-19', control: Object.entries(facts.digest.byCustomer).find(([id, v]) => id !== 'CU1' && v.some((x) => x.backAt.includes('red-hook')))?.[0] ?? null },
  collection: 'winter-edit',
  greenpointBrand: gpOnly[0] ?? null,
  greenpointBrandSlug: gpOnly[0] ? catalogSlug(gpOnly[0]) : null,
  search: 'merino',
  splitAtCRedHook: cSplitFG?.ref ?? null,
};
fs.mkdirSync(path.dirname(args.scenario), { recursive: true });
fs.writeFileSync(args.scenario, `${JSON.stringify(scenario, null, 2)}\n`);
console.log(`${facts.invariants.length - failed.length} of ${facts.invariants.length} invariants pass`);
for (const f of failed) console.log(`FAIL ${f.text}`);
process.exit(failed.length ? 1 : 0);
