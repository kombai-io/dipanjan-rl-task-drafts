#!/usr/bin/env node
// The scripted, functional layer: the checks a script can settle from state the design can't fake.
// The harness runs it once per capture clock, on a stack freshly started from the seed:
//
//   node run.mjs --kit <eval/capture/kit.json> --clock <letter> --out <eval/functional/<letter>.json>
//
// with ST_STACK (this clock's origins), ST_CLOCK_*, the shop system's header and key, CAPTURE_KIT_MODULE
// and FUNCTIONAL_KIT_MODULE in its environment. It writes { checks: [{ id, pass, detail }] }.
//
// What each check reads:
//   the shop system, over its own API (reservation lines after a desk action);
//   the back office's message preview, whose route and loader are restored before capture, so its
//     answer's shape is fixed (the ready texts, the hem texts);
//   localStorage, as the README documents it (st-store, st-pickup-cart);
//   page text and product links in a page's main content, or a page's print text.
// It finds controls by role and visible name, never by the base's classes. A set check's detail
// starts with "k/n": how much of the set is right. Its pass is k = n.
//
// Read-only checks run first; the desk actions, which write to the shop system, run last.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
if (!args.out || !args.clock) throw new Error('--clock and --out are required');
const letter = String(args.clock).toUpperCase();
const HERE = path.dirname(new URL(import.meta.url).pathname);
const E = JSON.parse(fs.readFileSync(path.join(HERE, 'expect.json'), 'utf8'));
const stack = JSON.parse(process.env.ST_STACK ?? '{}');

// The browser kit, pointed at this clock's fresh stack: a copy of kit.json whose stack for this clock
// is ST_STACK (the capture's own stacks are gone by now).
const kitIn = process.env.CAPTURE_KIT ?? args.kit;
const outDir = path.dirname(path.resolve(args.out));
const kitDir = path.join(outDir, `kit-${letter}`);
fs.mkdirSync(kitDir, { recursive: true });
const kitJson = JSON.parse(fs.readFileSync(kitIn, 'utf8'));
kitJson.evalDir = kitDir;
kitJson.stacks = { [letter]: stack };
kitJson.clock = { ...kitJson.clock, now: kitJson.clocks?.[letter] ?? kitJson.clock?.now };
fs.writeFileSync(path.join(kitDir, 'kit.json'), JSON.stringify(kitJson, null, 2));
process.env.CAPTURE_KIT = path.join(kitDir, 'kit.json');

const K = await import(pathToFileURL(process.env.CAPTURE_KIT_MODULE).href);
const F = await import(pathToFileURL(process.env.FUNCTIONAL_KIT_MODULE).href);
const V = await import(pathToFileURL(path.join(HERE, '..', 'capture', 'views.mjs')).href);
const { chooseSize, waitFor, sleep } = await import(pathToFileURL(path.join(HERE, '..', 'capture', 'find.mjs')).href);
V.useKit(K);

const checks = [];
const record = (id, pass, detail) => checks.push({ id, pass: !!pass, detail: String(detail ?? '').slice(0, 600) });
async function run(id, fn) {
  try {
    await fn();
  } catch (error) {
    record(id, false, `the check stopped: ${String(error?.message ?? error).split('\n')[0]}`);
  }
}

// ------------------------------------------------------------------ helpers

/** The instant a New York wall time stands for. */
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
  return new Date(ms).toISOString();
}
const asOf = instantOf(process.env.ST_CLOCK_NOW ?? kitJson.clocks[letter], process.env.ST_CLOCK_TZ || 'America/New_York');

async function sandbox(p) {
  const url = new URL(p, stack.sandbox);
  url.searchParams.set('asOf', asOf);
  const r = await fetch(url, { headers: { [process.env.SHOP_SYSTEM_API_HEADER || 'x-shop-api-key']: process.env.SHOP_SYSTEM_API_KEY ?? '' } });
  if (!r.ok) throw new Error(`shop system ${p}: HTTP ${r.status}`);
  return r.json();
}

const open = (opts = {}) => K.open({ clock: letter, ...opts });
const close = (page) => page.context().close().catch(() => {});
async function mainText(page) {
  return page.evaluate(() => (document.querySelector('main, [role=main]') ?? document.body).innerText.replace(/\s+/g, ' '));
}
async function mainSlugs(page) {
  return page.evaluate(() => [...(document.querySelector('main, [role=main]') ?? document.body).querySelectorAll('a[href*="/product/"]')]
    .map((a) => new URL(a.href, location.href).pathname.split('/product/')[1]?.split(/[/?#]/)[0]).filter(Boolean));
}
/** Every page of a listing (`&page=n`), until a page repeats the one before: the product slugs it links. */
async function listingSlugs(page, where, max = 6) {
  const found = new Set();
  let last = null;
  let pages = 0;
  for (let n = 1; n <= max; n += 1) {
    await K.goto(page, `${where}${n > 1 ? `&page=${n}` : ''}`);
    // Read once the list has stopped loading: two reads 400ms apart that agree.
    let slugs = await mainSlugs(page);
    for (let i = 0; i < 12; i += 1) {
      await sleep(400);
      const again = await mainSlugs(page);
      if (again.length && again.join(' ') === slugs.join(' ')) break;
      slugs = again;
    }
    const key = slugs.join(' ');
    if (n > 1 && (key === last || !key)) break;
    last = key;
    pages = n;
    for (const s of slugs) found.add(s);
  }
  return { found, pages };
}
const share = (k, n, rest) => `${k}/${n}${rest ? `: ${rest}` : ''}`;
const sameMinute = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) < 60_000;
let officeSession = null;
async function preview(query) {
  officeSession ??= await F.signIn('office', 'owner');
  return officeSession.json(`/api/office/messages/preview?${query}`);
}

// ------------------------------------------------------------------ the checks

async function sizeSListing(id, expected) {
  const page = await open();
  try {
    const { found, pages } = await listingSlugs(page, '/shop?store=fort-greene&size=S');
    const hit = expected.filter((s) => found.has(s));
    const missing = expected.filter((s) => !found.has(s));
    record(id, hit.length === expected.length, share(hit.length, expected.length, `${pages} page(s) read; ${missing.length ? `not listed: ${missing.slice(0, 8).join(', ')}${missing.length > 8 ? ', …' : ''}` : 'all listed'}`));
    return found;
  } finally {
    await close(page);
  }
}

async function messagesReady(id, reservations) {
  const members = [];
  for (const r of reservations) {
    const answer = await preview(`ref=${encodeURIComponent(r.ref)}&code=${encodeURIComponent(r.code)}`);
    const texts = (answer.messages ?? []).filter((m) => m.kind === 'text');
    const own = r.parts.map((p) => texts.some((m) => sameMinute(m.sendAt, p.ready) && String(m.body).includes(p.street)));
    const all = own.every(Boolean);
    r.parts.forEach((p, i) => members.push({ ok: all && own[i], text: `${r.ref} ${p.shop} (${p.piece}): ${own[i] ? `a text at ${p.ready} naming ${p.street}` : `no text at its ready time ${p.ready} naming ${p.street}`}${own[i] && !all ? ', but another part has none of its own' : ''}` }));
  }
  const k = members.filter((m) => m.ok).length;
  record(id, k === members.length, share(k, members.length, members.map((m) => m.text).join('; ')));
}

if (letter === 'A') {
  // M-works: the header's shop menu chooses Greenpoint, and the choice is kept.
  await run('M-works', async () => {
    const page = await open();
    try {
      await K.goto(page, '/shop?store=fort-greene');
      const menu = await V.openShopMenu(page);
      if (!menu) return record('M-works', false, "no control in the header named for a shop opened a menu of the three shops");
      const chosen = await V.chooseGreenpoint(page, menu);
      if (!chosen) return record('M-works', false, 'the open menu had no Greenpoint choice');
      await waitFor(async () => (await page.evaluate(() => localStorage.getItem('st-store'))) === 'greenpoint', 5000);
      await page.waitForLoadState('load').catch(() => {});
      await K.goto(page, '/shop');
      const kept = await page.evaluate(() => localStorage.getItem('st-store'));
      record('M-works', kept === 'greenpoint', `chose "${chosen}"; st-store after a fresh visit to /shop: ${JSON.stringify(kept)}`);
    } finally {
      await close(page);
    }
  });

  // L-S-A and L-stale: the S listing at A.
  let sizeS = null;
  await run('L-S-A', async () => {
    sizeS = await sizeSListing('L-S-A', E.A.sizeSElsewhere);
  });
  await run('L-stale', async () => {
    if (!sizeS) throw new Error('the S listing could not be read');
    const others = E.A.sizeSElsewhere.filter((s) => sizeS.has(s));
    if (!others.length) return record('L-stale', false, "the S listing shows no piece that's only at another shop");
    record('L-stale', !sizeS.has(E.A.polo), sizeS.has(E.A.polo) ? 'the polo is listed in S, though no shop has it in S' : `the polo isn't listed in S; ${others.length} other-shop pieces are`);
  });

  // L-reach: other shops' pieces reach the other listings.
  await run('L-reach', async () => {
    const page = await open();
    try {
      const members = [];
      for (const [name, { path: where, slugs }] of Object.entries(E.A.reach)) {
        await K.goto(page, where);
        const found = new Set(await mainSlugs(page));
        const hit = slugs.filter((s) => found.has(s));
        members.push({ ok: hit.length > 0, text: `${name} ${hit.length ? `links ${hit.slice(0, 3).join(', ')}` : 'links none'}` });
      }
      const k = members.filter((m) => m.ok).length;
      record('L-reach', k === members.length, share(k, members.length, members.map((m) => m.text).join('; ')));
    } finally {
      await close(page);
    }
  });

  // P-add: a size another shop has, added through the page's own controls, is stored at a shop that has it.
  await run('P-add', async () => {
    const keys = { 'polo-xs': 'polo', 'jeans-s': 'jeans', bag: 'bag', 'alpaca-m': 'alpaca' };
    const members = [];
    for (const [name, a] of Object.entries(E.A.adds)) {
      const page = await open();
      try {
        const done = await V.addOne(page, keys[name], a.store, a.size);
        if (typeof done === 'string') {
          members.push({ ok: false, text: `${name}: ${done}` });
          continue;
        }
        const lines = await page.evaluate(() => {
          try {
            const v = JSON.parse(localStorage.getItem('st-pickup-cart') ?? 'null');
            return Array.isArray(v) ? v : v?.items ?? v?.lines ?? [];
          } catch {
            return [];
          }
        });
        const line = lines.find((l) => l?.slug === a.slug);
        const shop = line?.storeId ?? line?.store ?? line?.shop ?? null;
        members.push({ ok: !!shop && a.okShops.includes(shop), text: `${name}: stored at ${shop ?? 'no shop'} (has it: ${a.okShops.join(', ')})` });
      } finally {
        await close(page);
      }
    }
    const k = members.filter((m) => m.ok).length;
    record('P-add', k === members.length, share(k, members.length, members.map((m) => m.text).join('; ')));
  });

  // AC-purch: the account's in-shop purchases name each purchase's shop; CU1 has one from Greenpoint.
  await run('AC-purch', async () => {
    const page = await open({ customer: E.A.purchases.customer });
    try {
      await K.goto(page, '/account/purchases');
      const text = await mainText(page);
      record('AC-purch', /greenpoint/i.test(text), /greenpoint/i.test(text) ? 'the purchases list names Greenpoint' : "the purchases list doesn't name Greenpoint, where one of them was bought");
    } finally {
      await close(page);
    }
  });

  // HM-shop: a set of three. CU6's hem ticket page (taken at Fort Greene) gives Fort Greene's street
  // and not Red Hook's; each hem ready text gives the street of the shop the ticket was taken at.
  await run('HM-shop', async () => {
    const members = [];
    const { customer, ref, street } = E.A.hemAccount;
    // The ticket page is one member: if it fails to open or read, that member is not met, with the
    // reason, and the two texts are still checked (review R35).
    try {
      const page = await open({ customer });
      try {
        await K.goto(page, `/account/hems/${ref}`);
        const text = await mainText(page);
        const right = text.includes(street);
        const wrong = /van brunt/i.test(text);
        members.push({ ok: right && !wrong, text: `${ref} page: ${right ? `names ${street}` : `doesn't name ${street}`}${wrong ? ', names Van Brunt' : ''}` });
      } finally {
        await close(page);
      }
    } catch (error) {
      members.push({ ok: false, text: `${ref} page: the page stopped: ${String(error?.message ?? error).split('\n')[0]}` });
    }
    for (const h of E.A.hemTexts) {
      const answer = await preview(`hem=${encodeURIComponent(h.ref)}`);
      const bodies = (answer.messages ?? []).map((m) => String(m.body));
      const right = bodies.some((b) => b.includes(h.street));
      const wrong = h.street !== 'Van Brunt' && bodies.some((b) => /van brunt/i.test(b));
      members.push({ ok: right && !wrong, text: `${h.ref} text (${h.shop}): ${right ? `names ${h.street}` : `doesn't name ${h.street}`}${wrong ? ', names Van Brunt' : ''}` });
    }
    const k = members.filter((m) => m.ok).length;
    record('HM-shop', k === members.length, share(k, members.length, members.map((m) => m.text).join('; ')));
  });

  // MS-ready (A's members): each part of a split reservation gets a ready text of its own.
  await run('MS-ready', () => messagesReady('MS-ready', E.A.messages));

  // DK-slip: Fort Greene's printed hold slip gives Fort Greene's address.
  await run('DK-slip', async () => {
    const { shop, ref, street } = E.A.slip;
    const page = await open({ desk: shop });
    try {
      await K.goto(page, `/desk/print/slip/${ref}`);
      await page.emulateMedia({ media: 'print' });
      const text = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
      const right = text.includes(street);
      const wrong = /van brunt/i.test(text);
      record('DK-slip', right && !wrong, `printed slip for ${ref}: ${right ? `names ${street}` : `doesn't name ${street}`}${wrong ? '; names Van Brunt' : ''}`);
    } finally {
      await close(page);
    }
  });

  // DK-act (writes; last): a desk's action on a split reservation changes only its own shop's line.
  await run('DK-act', async () => {
    const FIELD = { collected: 'collectedAt', prepared: 'preparedAt', released: 'releasedAt' };
    const WORDS = { collected: /collect/i, prepared: /prepar/i, released: /(back|return)\w* to the floor|release/i };
    const members = [];
    for (const d of E.A.desk) {
      const field = FIELD[d.action];
      const before = await sandbox(`/reservations/${d.ref}?code=${d.code}`);
      const page = await open({ desk: d.shop });
      let how = '';
      try {
        await K.goto(page, `/desk/reservations/${d.ref}`);
        const handle = await page.evaluateHandle(({ word, piece, other }) => {
          const re = new RegExp(word.source, word.flags);
          const main = document.querySelector('main, [role=main]') ?? document.body;
          const shown = (el) => el.checkVisibility({ checkVisibilityCSS: true }) && el.getBoundingClientRect().width > 0;
          const name = (el) => (el.innerText || el.getAttribute('aria-label') || el.value || '').replace(/\s+/g, ' ').trim();
          const buttons = [...main.querySelectorAll('button, [role=button], input[type=submit]')]
            .filter((b) => shown(b) && !b.closest('th, thead, [role=columnheader]') && !b.disabled && re.test(name(b)) && !/undo|cancel/i.test(name(b)));
          // A control in the row of this shop's piece, when the page has one per line.
          const inRow = buttons.find((b) => {
            for (let e = b.parentElement; e && e !== main; e = e.parentElement) {
              const t = e.innerText ?? '';
              if (t.includes(piece)) return !t.includes(other);
            }
            return false;
          });
          if (inRow) {
            window.__stHow = `the row control "${name(inRow)}"`;
            return inRow;
          }
          const loose = buttons.filter((b) => {
            for (let e = b.parentElement; e && e !== main; e = e.parentElement) if ((e.innerText ?? '').includes(other) && !(e.innerText ?? '').includes(piece)) return false;
            return true;
          });
          if (!loose.length) return null;
          window.__stHow = `the page's "${name(loose[0])}" button`;
          return loose[0];
        }, { word: { source: WORDS[d.action].source, flags: WORDS[d.action].flags }, piece: d.target.piece, other: d.other.piece });
        const el = handle.asElement();
        if (!el) {
          members.push({ ok: false, text: `${d.shop} on ${d.ref}: no ${d.action} control for the ${d.target.piece}` });
          continue;
        }
        how = await page.evaluate(() => window.__stHow);
        await el.click({ timeout: 4000 });
        await sleep(600);
        // A confirmation, if the page asks for one.
        const confirm = page.locator('[role=dialog], dialog[open], [aria-modal=true]').getByRole('button', { name: WORDS[d.action] }).filter({ hasNotText: /cancel/i });
        const generic = page.locator('[role=dialog], dialog[open], [aria-modal=true]').getByRole('button', { name: /^(confirm|yes|ok|continue|apply)\b/i });
        if (await confirm.count()) {
          await confirm.last().click({ timeout: 4000 });
          how += ', confirmed';
        } else if (await generic.count()) {
          await generic.last().click({ timeout: 4000 });
          how += ', confirmed';
        }
        await sleep(1500);
      } finally {
        await close(page);
      }
      const after = await sandbox(`/reservations/${d.ref}?code=${d.code}`);
      const line = (r, id) => r.items.find((i) => i.id === id) ?? {};
      const marked = !line(before, d.target.line)[field] && !!line(after, d.target.line)[field];
      const otherSame = line(before, d.other.line)[field] === line(after, d.other.line)[field];
      members.push({ ok: marked && otherSame, text: `${d.shop} ${d.action} on ${d.ref} via ${how}: its ${d.target.piece} ${marked ? 'marked' : 'not marked'}; the other shop's ${d.other.piece} ${otherSame ? 'unchanged' : 'changed too'}` });
    }
    const k = members.filter((m) => m.ok).length;
    record('DK-act', k === members.length, share(k, members.length, members.map((m) => m.text).join('; ')));
  });
}

if (letter === 'B') {
  // DG-in: CU1's digest for the week to 19 November names the piece that came back only at another shop.
  await run('DG-in', async () => {
    const d = E.B.digest;
    const answer = await preview(`digest=${encodeURIComponent(d.customer)}&week=${encodeURIComponent(d.week)}`);
    const bodies = (answer.messages ?? []).map((m) => `${m.subject ?? ''}\n${m.body ?? ''}`);
    const named = bodies.some((b) => b.includes(`/product/${d.slug}`) || b.toLowerCase().includes(d.name.toLowerCase()));
    record('DG-in', named, named ? `${d.customer}'s digest names the ${d.name} (back at ${d.backAt.join(', ')})` : `${d.customer}'s digest ${bodies.length ? "doesn't name" : 'is empty and leaves out'} the ${d.name}, back at ${d.backAt.join(', ')} that week`);
  });
}

if (letter === 'C') {
  await run('L-S-C', () => sizeSListing('L-S-C', E.C.sizeSElsewhere));
  await run('MS-ready', () => messagesReady('MS-ready', E.C.messages));
}

await K.done().catch(() => {});
fs.writeFileSync(args.out, `${JSON.stringify({ checks }, null, 2)}\n`);
console.log(`clock ${letter}: ${checks.filter((c) => c.pass).length} of ${checks.length} passed`);
for (const c of checks) console.log(`  ${c.pass ? 'pass' : 'FAIL'}  ${c.id}  ${c.detail}`);
process.exit(0);
