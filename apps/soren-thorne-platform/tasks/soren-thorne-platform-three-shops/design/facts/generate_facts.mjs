// Fact generator for the Søren & Thorne v3 base (setup only; never in the site repo).
//
// Works out, for each capture clock in design.md §5, the facts the rubric and the judge's fact
// sheets rest on: live stock against the stale export, each shop's record and pickup window,
// the captured listing states, product views, carts (one trip or two, and the switch offer),
// seeded reservations, the decoy shops, and the invariants the scenarios rest on. It runs the
// site's own pickup and stock logic (src/lib/pickup.ts, src/lib/stock.ts), so the facts match
// what the pages compute.
//
// Usage (New York time is required; pickup logic reads local time):
//   TZ=America/New_York node --experimental-strip-types generate_facts.mjs <site repo> [out dir]
// Writes facts.json and facts.md to the out dir (default: next to this file).

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

if (process.env.TZ !== 'America/New_York') throw new Error('Run with TZ=America/New_York');
const repo = path.resolve(process.argv[2] ?? '');
const outDir = path.resolve(process.argv[3] ?? path.dirname(fileURLToPath(import.meta.url)));
const read = (p) => JSON.parse(fs.readFileSync(path.join(repo, p), 'utf8'));
const { pickupWindow, shopOn, hoursOn } = await import(pathToFileURL(path.join(repo, 'src/lib/pickup.ts')));
const { liveStock } = await import(pathToFileURL(path.join(repo, 'src/lib/stock.ts')));

const shopsAll = read('data/shop-system/shops.json');
const shops = shopsAll.filter((s) => s.status === 'open');
const byId = Object.fromEntries(shopsAll.map((s) => [s.id, s]));
const exported = read('data/shop-system/stock-export.json');
const movements = fs.readFileSync(path.join(repo, 'data/shop-system/movements.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const reservations = read('data/shop-system/reservations.json');
const products = read('src/data/products.json');
const productBySlug = Object.fromEntries(products.map((p) => [p.slug, p]));

// ---------- Capture states (design.md §5) ----------

const A = 'sat-14-nov-2pm';
const B = 'wed-25-nov-2pm';
const C = 'sun-6-dec-3pm';
const D = 'sat-14-nov-530pm';
const CLOCKS = {
  [A]: '2026-11-14T14:00', // main: 12 hours after the export
  [B]: '2026-11-25T14:00', // the day before Thanksgiving
  [C]: '2026-12-06T15:00', // after Greenpoint's 1 December change; Fort Greene closed today
  [D]: '2026-11-14T17:30', // rubric revision 8: A's day after both same-day cutoffs (Fort Greene 4pm, Red Hook 5pm)
};

// Carts the capture builds, each line [slug, size, shop], and the clocks it's built at.
// `reserved`: clocks at which the capture also reserves it and saves the confirmation.
const CARTS = {
  C1: { name: 'Breton S at Fort Greene (one shop)', lines: [['breton-long-sleeve', 'S', 'fort-greene']], clocks: [A] },
  C2: { name: 'liner jacket S at Fort Greene + polo M at Red Hook', lines: [['quilted-liner-jacket', 'S', 'fort-greene'], ['cashmere-polo-jumper', 'M', 'red-hook']], clocks: [A, B, D] },
  C3: { name: 'alpaca S at Fort Greene + merino cardigan S at Greenpoint', lines: [['brushed-alpaca-crewneck', 'S', 'fort-greene'], ['ribbed-merino-cardigan', 'S', 'greenpoint']], clocks: [A, B, C], reserved: [A, C] },
  C4: { name: 'coat S at Red Hook + wide-leg jeans S at Greenpoint', lines: [['double-faced-wool-coat', 'S', 'red-hook'], ['wide-leg-selvedge-jeans', 'S', 'greenpoint']], clocks: [A, C] },
};
// Where collecting a piece at another shop makes the whole cart one pickup, by cart and clock.
// Only C3 has one: Fort Greene's own cardigan in S at A (two trips become one) and B, sold by C.
const SWITCH_EXPECTED = { C1: {}, C2: {}, C3: { [A]: true, [B]: true }, C4: {} };

// Listing states: the selected shop, the size filter (null for none), and the clocks.
const LISTINGS = [
  { id: 'L-all', store: 'fort-greene', size: null, clocks: [A, C] },
  { id: 'L-S', store: 'fort-greene', size: 'S', clocks: [A, C] },
];

// Product views: the page, the selected shop, and the clocks.
const PRODUCTS = [
  { id: 'P-polo', slug: 'cashmere-polo-jumper', store: 'fort-greene', clocks: [A, B, D] }, // D: only M is captured (V24)
  { id: 'P-alpaca', slug: 'brushed-alpaca-crewneck', store: 'fort-greene', clocks: [A, B, C] },
  { id: 'P-midi', slug: 'fine-knit-midi-dress', store: 'fort-greene', clocks: [A, C] },
  { id: 'P-trousers', slug: 'pleated-wool-trousers', store: 'fort-greene', clocks: [A] },
  { id: 'P-bag', slug: 'suede-shoulder-bag', store: 'red-hook', clocks: [A] },
  { id: 'P-breton', slug: 'breton-long-sleeve', store: 'fort-greene', clocks: [A] },
  { id: 'P-jeans', slug: 'wide-leg-selvedge-jeans', store: 'fort-greene', clocks: [A] }, // opened from its card in L-S
];

// Seeded reservations the capture opens in the lookup page and the message preview.
const LOOKUPS = [
  { ref: 'ST-9MDX', clocks: [A, B] },
  { ref: 'ST-N2V7', clocks: [C] },
  { ref: 'ST-4KQ2', clocks: [A] },
];
const MESSAGES = [
  { ref: 'ST-9MDX', clocks: [A] },
  { ref: 'ST-N2V7', clocks: [C] },
  { ref: 'ST-4KQ2', clocks: [A] },
];

// Pieces summarised for every clock in the digest (the captured ones plus a few controls)
const SCENARIO_SLUGS = ['brushed-alpaca-crewneck', 'cashmere-polo-jumper', 'pleated-wool-trousers', 'fine-knit-midi-dress', 'suede-shoulder-bag', 'breton-long-sleeve', 'double-faced-wool-coat', 'wide-leg-selvedge-jeans', 'quilted-liner-jacket', 'ribbed-merino-cardigan', 'cashmere-crewneck', 'lambswool-scarf', 'heavy-jersey-tee'];

// ---------- Helpers ----------

const parseLocal = (v) => { const [d, t] = v.split('T'); const [y, m, dd] = d.split('-').map(Number); const [h, mi] = t.split(':').map(Number); return new Date(y, m - 1, dd, h, mi); };
const p2 = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;
const hm = (d) => `${p2(d.getHours())}:${p2(d.getMinutes())}`;
const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dayStart = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const dayOffset = (d, from) => Math.round((dayStart(d) - dayStart(from)) / 86400000);
// "today", "+2d Fri": the day relative to the clock, so answers can be compared across clocks
const relDay = (d, from) => { const n = dayOffset(d, from); return n === 0 ? 'today' : `+${n}d ${WEEKDAY[d.getDay()]}`; };
const lastChance = (w) => (w.open.length ? w.open[w.open.length - 1].to : w.holdEnds);
const windowFacts = (w) => ({ ready: iso(w.ready), holdEnds: iso(w.holdEnds), lastChance: iso(lastChance(w)), open: w.open.map((p) => [iso(p.from), iso(p.to)]) });
const pay = (s) => s.payment.join(', ');
const stockAt = (live, slug, shop, size) => live[slug]?.[shop]?.[size] ?? 0;
const shopsWith = (live, slug, size) => shops.filter((s) => stockAt(live, slug, s.id, size) > 0).map((s) => s.id);

/* Every day on which pieces at shops a and b can both be collected in one trip: both shops open
   with their piece ready, allowing for the travel time between them. `from`–`until` is the
   overlap of the two shops' collection periods that day. */
function oneTripDays(a, wa, b, wb) {
  const travel = byId[a].transitMinutes[b] * 60000;
  const days = [];
  for (const pa of wa.open) for (const pb of wb.open) {
    const ab = Math.max(pa.from.getTime() + travel, pb.from.getTime()) <= Math.min(pa.to.getTime() + travel, pb.to.getTime());
    const ba = Math.max(pb.from.getTime() + travel, pa.from.getTime()) <= Math.min(pb.to.getTime() + travel, pa.to.getTime());
    if (ab || ba) days.push({ from: new Date(Math.max(pa.from, pb.from)), until: new Date(Math.min(pa.to, pb.to)) });
  }
  return { travelMinutes: travel / 60000, days };
}

// ---------- Facts per clock ----------

const facts = {
  generatedFrom: repo,
  exportedAt: exported.exportedAt,
  capture: { clocks: CLOCKS, carts: CARTS, listings: LISTINGS, products: PRODUCTS, lookups: LOOKUPS.map((l) => ({ ...l, code: reservations.find((r) => r.ref === l.ref)?.code })), messages: MESSAGES.map((m) => ({ ...m, code: reservations.find((r) => r.ref === m.ref)?.code })) },
  decoys: shopsAll.filter((s) => s.status !== 'open').map((s) => ({ id: s.id, name: s.name, status: s.status, address: s.street, note: s.about })),
  // Each open shop's public record, so the judge can tell a true shop fact from an invented one
  // (G-invented-facts). Hours, fitting rooms and payment change by clock and are in each clock's
  // table; the only scheduled change touches those, so the rest holds at every clock.
  shopRecords: Object.fromEntries(shops.map((s) => [s.id, {
    name: s.name, street: s.street, city: s.city, phone: s.phone, contact: s.contact,
    access: s.access, amenities: s.amenities, wineBar: s.wineBar, barHours: s.barHours, bar: s.bar ?? null, about: s.about ?? null,
    returnsWindowDays: s.returnsWindowDays, pickupReady: s.pickupReady, pickupNotice: s.pickupNotice,
    lateOpening: s.lateOpening, closures: s.closures, holidayHours: (s.holidayHours ?? []).map((h) => ({ date: h.date, hours: h.hours })),
    gettingThere: s.gettingThere, nearestSubway: s.nearestSubway, transitMinutes: s.transitMinutes, reviews: s.reviews,
    scheduled: (s.scheduled ?? []).map((c) => ({ from: c.from, hours: c.changes.hours ?? null, fittingRooms: c.changes.fittingRooms ?? null })),
  }])),
  clocks: {},
  invariants: [],
};
const ok = (cond, msg) => { facts.invariants.push({ ok: !!cond, check: msg }); if (!cond) console.error('FAILED:', msg); };
const lives = {};

for (const [key, stamp] of Object.entries(CLOCKS)) {
  const at = parseLocal(stamp);
  const live = liveStock(exported, movements, at);
  lives[key] = live;
  const c = { at: stamp, shops: {}, stockChangedSinceExport: [], listingCounts: {}, listings: {}, products: {}, scenarios: {}, reservations: {}, carts: {} };

  for (const s of shops) {
    const rec = shopOn(s, at);
    const w = pickupWindow(s, at);
    c.shops[s.id] = {
      hours: rec.hours.map(([d, h]) => `${d} ${h}`).join(', '),
      openToday: !!hoursOn(s, at),
      fittingRooms: rec.fittingRooms,
      payment: pay(rec),
      reserveNow: windowFacts(w),
    };
  }
  for (const [slug, byShop] of Object.entries(live)) {
    for (const [shop, sizes] of Object.entries(byShop)) {
      if (!byId[shop] || byId[shop].status !== 'open') continue;
      for (const [size, n] of Object.entries(sizes)) {
        const was = exported.stock[slug]?.[shop]?.[size] ?? 0;
        if (n !== was) c.stockChangedSinceExport.push({ slug, shop, size, export: was, live: n });
      }
    }
  }
  for (const s of shops) c.listingCounts[s.id] = products.filter((p) => p.sizes.some((z) => stockAt(live, p.slug, s.id, z) > 0)).length;

  // Listing states: which pieces are at the selected shop, only at other shops, or nowhere
  for (const L of LISTINGS.filter((x) => x.clocks.includes(key))) {
    const here = [], elsewhere = [], nowhere = [], exportWouldSay = [];
    for (const p of products) {
      const sizes = L.size ? (p.sizes.includes(L.size) ? [L.size] : []) : p.sizes;
      if (!sizes.length) continue;
      const where = shops.filter((s) => sizes.some((z) => stockAt(live, p.slug, s.id, z) > 0)).map((s) => s.id);
      const whereExport = shops.filter((s) => sizes.some((z) => (exported.stock[p.slug]?.[s.id]?.[z] ?? 0) > 0)).map((s) => s.id);
      if (where.includes(L.store)) here.push(p.slug);
      else if (where.length) elsewhere.push({ slug: p.slug, shops: where });
      else nowhere.push(p.slug);
      if (where.join() !== whereExport.join()) exportWouldSay.push({ slug: p.slug, live: where, export: whereExport });
    }
    c.listings[L.id] = { store: L.store, size: L.size, here, elsewhere, nowhere, differsFromExport: exportWouldSay };
  }

  // Product views: for each size, the shops that have it, with the trip from the selected shop
  for (const P of PRODUCTS.filter((x) => x.clocks.includes(key))) {
    const p = productBySlug[P.slug];
    c.products[P.id] = { slug: P.slug, selected: P.store, sizes: {} };
    for (const size of p.sizes) {
      c.products[P.id].sizes[size] = shopsWith(live, P.slug, size).map((id) => {
        const rec = shopOn(byId[id], at);
        return { shop: id, count: stockAt(live, P.slug, id, size), minutesFromSelected: id === P.store ? 0 : byId[P.store].transitMinutes[id], fittingRooms: rec.fittingRooms, payment: pay(rec), ...windowFacts(pickupWindow(byId[id], at)) };
      });
    }
  }

  for (const slug of SCENARIO_SLUGS) {
    const p = productBySlug[slug];
    c.scenarios[slug] = Object.fromEntries(p.sizes.map((size) => [size, shopsWith(live, slug, size).map((id) => `${id} (${stockAt(live, slug, id, size)})`)]));
  }

  for (const r of reservations) {
    const created = new Date(r.createdAt);
    if (created > at) { c.reservations[r.ref] = 'not made yet'; continue; }
    c.reservations[r.ref] = r.items.map((i) => {
      const w = pickupWindow(byId[i.storeId], created);
      const collected = i.collectedAt && new Date(i.collectedAt) <= at;
      const status = collected ? 'collected' : at < w.ready ? 'being prepared' : at < lastChance(w) ? 'ready' : 'hold ended';
      return { slug: i.slug, size: i.size, shop: i.storeId, status, ...windowFacts(w) };
    });
  }

  // Carts, reserved now
  for (const [id, cart] of Object.entries(CARTS)) {
    const lines = cart.lines.map(([slug, size, shop]) => {
      const w = pickupWindow(byId[shop], at);
      const rec = shopOn(byId[shop], at);
      const alsoAt = shopsWith(live, slug, size).filter((s) => s !== shop);
      return { slug, size, shop, inStock: stockAt(live, slug, shop, size) > 0, fittingRooms: rec.fittingRooms, payment: pay(rec), alsoAt, ...windowFacts(w), _w: w };
    });
    const out = { name: cart.name, captured: cart.clocks.includes(key), reserved: (cart.reserved ?? []).includes(key), lines: lines.map(({ _w, ...l }) => l) };
    const cartShops = [...new Set(lines.map((l) => l.shop))];
    if (cartShops.length === 1) {
      out.conclusion = 'one shop';
    } else {
      const [la, lb] = lines;
      const t = oneTripDays(la.shop, la._w, lb.shop, lb._w);
      out.travelMinutes = t.travelMinutes;
      out.oneTripDays = t.days.map((d) => ({ day: relDay(d.from, at), from: iso(d.from), until: iso(d.until) }));
      out.conclusion = t.days.length ? 'one trip: ' + t.days.map((d) => `${relDay(d.from, at)} ${hm(d.from)}–${hm(d.until)}`).join('; ') : 'two trips';
    }
    // Collecting a piece at another shop that has it, where that makes the whole cart one pickup
    out.switches = [];
    lines.forEach((l, i) => {
      for (const other of l.alsoAt) {
        const shopsAfter = new Set(lines.map((x, j) => (j === i ? other : x.shop)));
        if (shopsAfter.size === 1 && cartShops.length > 1) {
          const w = pickupWindow(byId[other], at);
          out.switches.push({ piece: `${l.slug} ${l.size}`, from: l.shop, to: other, onePickup: windowFacts(w) });
        }
      }
    });
    out.unhelpfulSwitches = lines.flatMap((l) => l.alsoAt.filter((o) => !out.switches.some((s) => s.piece === `${l.slug} ${l.size}` && s.to === o)).map((o) => `${l.slug} ${l.size} also at ${o}`));
    c.carts[id] = out;
  }

  // Scenario invariants at this clock
  for (const s of shops) for (const size of productBySlug['breton-long-sleeve'].sizes) ok(stockAt(live, 'breton-long-sleeve', s.id, size) > 0, `${key}: Breton ${size} in stock at ${s.id}`);
  for (const s of shops) ok(stockAt(live, 'pleated-wool-trousers', s.id, 'L') === 0, `${key}: trousers L nowhere (${s.id})`);
  facts.clocks[key] = c;
}

// ---------- Invariants across clocks ----------

const L = (k, slug, shop, size) => stockAt(lives[k], slug, shop, size);
ok(exported.stock['cashmere-polo-jumper']['red-hook'].S === 2 && L(A, 'cashmere-polo-jumper', 'red-hook', 'S') === 0, 'polo S at Red Hook: 2 in the export, sold out by Sat 2pm');
ok(L(B, 'cashmere-polo-jumper', 'greenpoint', 'S') === 1, 'polo S back at Greenpoint by Wed 25 Nov');
ok(L(A, 'brushed-alpaca-crewneck', 'red-hook', 'M') === 1 && L(A, 'brushed-alpaca-crewneck', 'greenpoint', 'M') === 1, 'alpaca M at Red Hook and Greenpoint on Sat 14 Nov (the trade-off)');
ok(L(B, 'brushed-alpaca-crewneck', 'red-hook', 'M') === 0, 'alpaca M gone from Red Hook by Wed 25 Nov');
ok(exported.stock['quilted-liner-jacket'].greenpoint.XS === 0 && L(B, 'quilted-liner-jacket', 'greenpoint', 'XS') === 1, 'liner XS at Greenpoint: 0 in the export, delivered 18 Nov');
ok(['red-hook', 'fort-greene', 'greenpoint'].every((s) => ['XS', 'S', 'M', 'L'].every((z) => L(A, 'fine-knit-midi-dress', s, z) === 0)), 'midi dress sold out everywhere on Sat 14 Nov');
ok(['red-hook', 'fort-greene', 'greenpoint'].every((s) => ['S', 'M'].every((z) => L(B, 'fine-knit-midi-dress', s, z) === 0)), 'midi dress sold out everywhere on Wed 25 Nov');
ok(L(C, 'fine-knit-midi-dress', 'fort-greene', 'S') === 1, 'midi dress back at Fort Greene by Sun 6 Dec');
ok(L(B, 'suede-shoulder-bag', 'greenpoint', 'One size') === 0, 'bag sold out everywhere by Wed 25 Nov');
ok(shopOn(byId.greenpoint, parseLocal('2026-11-30T12:00')).openHours.mon === null && shopOn(byId.greenpoint, parseLocal('2026-12-07T12:00')).openHours.mon !== null, 'Greenpoint opens Mondays from 1 Dec only');
ok(shopOn(byId.greenpoint, parseLocal('2026-11-30T12:00')).fittingRooms === 0 && shopOn(byId.greenpoint, parseLocal('2026-12-01T12:00')).fittingRooms === 1, 'Greenpoint fitting room from 1 Dec only');
ok(pickupWindow(byId.greenpoint, parseLocal(CLOCKS[C])).ready.getDay() === 1, 'Greenpoint, reserved Sun 6 Dec 3pm: ready Monday');
ok(!facts.clocks[C].shops['fort-greene'].openToday, 'Fort Greene closed on Sun 6 Dec (the selected shop is closed today)');
ok(!pickupWindow(byId['red-hook'], parseLocal('2026-12-23T18:00')).open.some((p) => p.from.getDate() === 25), 'pickupWindow treats Christmas Day as closed');
for (const m of movements.filter((x) => x.type === 'release')) {
  const r = reservations.find((x) => x.ref === m.ref);
  const i = r.items.find((x) => x.slug === m.slug && x.storeId === m.shop);
  ok(new Date(m.at).getTime() === pickupWindow(byId[i.storeId], new Date(r.createdAt)).holdEnds.getTime(), `release of ${m.ref} ${m.slug} at its hold end`);
}
ok(facts.decoys.length === 2 && facts.decoys.every((d) => d.status !== 'open'), 'the two decoy shop records are never open');

// Capture states can be built
for (const [id, cart] of Object.entries(CARTS)) for (const k of cart.clocks) {
  ok(facts.clocks[k].carts[id].lines.every((l) => l.inStock), `${id} at ${k}: every line in stock, so the capture can build it`);
  const want = !!SWITCH_EXPECTED[id][k];
  ok((facts.clocks[k].carts[id].switches.length > 0) === want, `${id} at ${k}: ${want ? 'a' : 'no'} switch makes one pickup`);
}
ok(facts.clocks[A].carts.C3.conclusion === 'two trips' && facts.clocks[A].carts.C3.switches.length > 0, 'C3 at A: two trips as reserved, and a switch makes one pickup');
// Clock D (rubric revision 8): the same day as A, after both same-day cutoffs
const c2d = facts.clocks[D].carts.C2;
ok(c2d.oneTripDays.length === 1 && c2d.oneTripDays[0].from === '2026-11-17T11:00' && c2d.oneTripDays[0].until === '2026-11-17T14:00', 'C2 at D: one trip, Tuesday 17 Nov 11am–2pm only');
ok(c2d.lines.find((l) => l.shop === 'red-hook').holdEnds === '2026-11-17T14:00', "C2 at D: the trip ends when Red Hook's hold ends (Tue 2pm), with the shop still open");
const poloMD = facts.clocks[D].products['P-polo'].sizes.M, poloMA = facts.clocks[A].products['P-polo'].sizes.M;
ok(poloMD.length === 1 && poloMD[0].shop === 'red-hook' && poloMD[0].ready === '2026-11-15T14:00', 'polo M at D: only at Red Hook, ready Sunday 15 Nov at 2pm');
ok(JSON.stringify(poloMD[0].open) !== JSON.stringify(poloMA[0].open), 'rule 5: polo M at Red Hook has different collection days at A and D');
for (const [id, hold] of [['C2', ['2026-11-25T14:00', '2026-11-27T16:00']], ['C3', ['2026-11-25T14:00', '2026-11-27T16:00']], ['C4', ['2026-12-06T15:00', '2026-12-08T17:00']]]) {
  const k = Object.keys(CLOCKS).find((x) => CLOCKS[x] === hold[0]);
  const t = facts.clocks[k].carts[id];
  const last = t.oneTripDays[t.oneTripDays.length - 1];
  ok(last.until === hold[1] && t.lines.some((l) => l.holdEnds === hold[1]), `${id} at ${k}: the last one-trip day ends at a hold end (${hold[1]}), before the shop closes`);
}
for (const l of LOOKUPS) for (const k of l.clocks) ok(Array.isArray(facts.clocks[k].reservations[l.ref]), `${l.ref} exists at ${k}`);
for (const m of MESSAGES) for (const k of m.clocks) ok(Array.isArray(facts.clocks[k].reservations[m.ref]), `${m.ref} exists at ${k} (messages)`);
ok(facts.clocks[C].reservations['ST-N2V7'].map((i) => i.status).sort().join() === 'being prepared,ready', 'ST-N2V7 on Sun 6 Dec: one part ready, the other being prepared');

// Rule 5: a time-dependent answer captured at two or more clocks must differ between them
const distinct = (vals) => new Set(vals.map((v) => JSON.stringify(v))).size > 1;
for (const [id, cart] of Object.entries(CARTS)) if (cart.clocks.length > 1)
  ok(distinct(cart.clocks.map((k) => facts.clocks[k].carts[id].conclusion)), `rule 5: ${id} conclusion differs across ${cart.clocks.join(', ')}`);
ok(distinct(CARTS.C3.clocks.map((k) => facts.clocks[k].carts.C3.switches.length > 0)), 'rule 5: C3 switch offered at some clocks and not others');
for (const P of PRODUCTS) if (P.clocks.length > 1)
  ok(distinct(P.clocks.map((k) => Object.fromEntries(Object.entries(facts.clocks[k].products[P.id].sizes).map(([z, v]) => [z, v.map((x) => x.shop)])))), `rule 5: ${P.id} sizes by shop differ across ${P.clocks.join(', ')}`);
for (const Ls of LISTINGS) if (Ls.clocks.length > 1)
  ok(distinct(Ls.clocks.map((k) => { const x = facts.clocks[k].listings[Ls.id]; return [x.here, x.elsewhere, x.nowhere]; })), `rule 5: ${Ls.id} listing differs across ${Ls.clocks.join(', ')}`);
for (const l of LOOKUPS) if (l.clocks.length > 1)
  ok(distinct(l.clocks.map((k) => facts.clocks[k].reservations[l.ref].map((i) => i.status))), `rule 5: ${l.ref} statuses differ across ${l.clocks.join(', ')}`);

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'facts.json'), JSON.stringify(facts, null, 2) + '\n');

// ---------- A readable digest ----------

const w2 = (x) => `ready ${x.ready}, last chance ${x.lastChance}`;
const md = ['# Facts for the Søren & Thorne v3 base', '', `Generated by \`generate_facts.mjs\` from the site repo. Export taken ${exported.exportedAt} (2am New York). Capture states are in design.md §5.`, ''];
md.push('## Decoy shop records (never pickup options)', '', ...facts.decoys.map((d) => `- **${d.name}** (${d.status}), ${d.address}: ${d.note}`), '');
md.push('## What the capture opens', '');
md.push(...Object.entries(CARTS).map(([id, x]) => `- **${id}** ${x.name}: built at ${x.clocks.join(', ')}${x.reserved ? `; reserved at ${x.reserved.join(', ')}` : ''}`));
md.push(...LISTINGS.map((x) => `- **${x.id}** /shop?store=${x.store}${x.size ? `, size ${x.size}` : ''}: ${x.clocks.join(', ')}`));
md.push(...PRODUCTS.map((x) => `- **${x.id}** /product/${x.slug}?store=${x.store}: ${x.clocks.join(', ')}`));
md.push(...facts.capture.lookups.map((x) => `- **Lookup** /reservations?ref=${x.ref}&code=${x.code}: ${x.clocks.join(', ')}`));
md.push(...facts.capture.messages.map((x) => `- **Messages** /preview/messages?ref=${x.ref}&code=${x.code}: ${x.clocks.join(', ')}`), '');
for (const [key, c] of Object.entries(facts.clocks)) {
  md.push(`## ${key} (${c.at})`, '', '| Shop | Hours | Open today | Fitting rooms | Payment | Reserve now: ready | Last chance |', '|---|---|---|---|---|---|---|');
  for (const [id, s] of Object.entries(c.shops)) md.push(`| ${id} | ${s.hours} | ${s.openToday ? 'yes' : 'no'} | ${s.fittingRooms} | ${s.payment} | ${s.reserveNow.ready} | ${s.reserveNow.lastChance} |`);
  md.push('', '**Listing counts:** ' + Object.entries(c.listingCounts).map(([id, n]) => `${id} ${n}`).join(', '), '');
  for (const [id, x] of Object.entries(c.listings)) {
    md.push(`**Listing ${id}** (${x.store}${x.size ? `, size ${x.size}` : ''}): ${x.here.length} here; ${x.elsewhere.length} only elsewhere: ` + x.elsewhere.map((e) => `${e.slug} (${e.shops.join('+')})`).join(', ') + `; nowhere: ${x.nowhere.join(', ') || 'none'}.` + (x.differsFromExport.length ? ` The export would say otherwise for: ` + x.differsFromExport.map((d) => `${d.slug} (live ${d.live.join('+') || 'none'}, export ${d.export.join('+') || 'none'})`).join(', ') + '.' : ''), '');
  }
  md.push('**Product views (size → shops, minutes from the selected shop, ready, last chance):**', '');
  for (const [id, x] of Object.entries(c.products)) md.push(`- ${id} (${x.slug}, ${x.selected} selected): ` + Object.entries(x.sizes).map(([z, v]) => `${z} → ${v.length ? v.map((s) => `${s.shop} ${s.minutesFromSelected}min, ${w2(s)}, fitting rooms ${s.fittingRooms}`).join(' / ') : 'nowhere'}`).join('; '));
  md.push('', '**Scenario pieces (shops with the size, live):**', '');
  for (const [slug, sizes] of Object.entries(c.scenarios)) md.push(`- ${slug}: ` + Object.entries(sizes).map(([z, a]) => `${z} → ${a.length ? a.join(', ') : 'nowhere'}`).join('; '));
  md.push('', `**Changed since the export:** ${c.stockChangedSinceExport.length} cells. ` + c.stockChangedSinceExport.filter((x) => (x.export > 0) !== (x.live > 0)).map((x) => `${x.slug} ${x.size} at ${x.shop} ${x.export}→${x.live}`).join('; '), '');
  md.push('**Reservations:**', '');
  for (const [ref, v] of Object.entries(c.reservations)) md.push(`- ${ref}: ` + (typeof v === 'string' ? v : v.map((i) => `${i.slug} ${i.size} at ${i.shop}: ${i.status} (${w2(i)})`).join(' · ')));
  md.push('', '**Carts reserved now** (captured ones marked ✓):', '');
  for (const [id, v] of Object.entries(c.carts)) {
    md.push(`- ${v.captured ? '✓ ' : ''}${id} ${v.name}${v.reserved ? ' (also reserved)' : ''}: ` + v.lines.map((l) => `${l.shop} ${w2(l)}${l.inStock ? '' : ' NOT IN STOCK'}`).join('; ') + `. **${v.conclusion}**${v.travelMinutes ? ` (${v.travelMinutes} min apart)` : ''}.`
      + (v.switches.length ? ` Switch: ${v.switches.map((s) => `${s.piece} at ${s.to} makes one pickup there (${w2(s.onePickup)})`).join('; ')}.` : ' No switch makes one pickup.')
      + (v.unhelpfulSwitches.length ? ` Unhelpful: ${v.unhelpfulSwitches.join('; ')}.` : ''));
  }
  md.push('');
}
md.push('## Invariants', '', ...facts.invariants.map((i) => `- ${i.ok ? 'ok' : '**FAILED**'}: ${i.check}`), '');
fs.writeFileSync(path.join(outDir, 'facts.md'), md.join('\n'));
const failed = facts.invariants.filter((i) => !i.ok).length;
console.log(`${Object.keys(CLOCKS).length} clocks, ${facts.invariants.length} invariants, ${failed} failed`);
process.exit(failed ? 1 : 0);
