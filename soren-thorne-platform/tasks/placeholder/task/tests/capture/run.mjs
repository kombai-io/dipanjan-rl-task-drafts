#!/usr/bin/env node
// PLACEHOLDER scripted capture: ../capture.md's four views, at every clock, across the storefront,
// the Shop Desk (signed in at each shop) and the back office. It tests the harness's side of the
// scripted capture; step 12 writes the real one.
//
//   node run.mjs --base-url <web origin> --kit <kit.json> --out <eval folder> [--jobs n]   capture, then check
//   node run.mjs --out <eval folder> --check                                              check only
//
// It drives the harness's kit (CAPTURE_KIT_MODULE, with CAPTURE_KIT naming kit.json). Writes, in
// <out>/capture/script/: result.json (every expected save: made, or left for an agent and why),
// missing.md, capture.md (one section per view), views.json (views with nothing left), and with
// --check, check.json.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = { jobs: 4 };
for (let i = 2; i < process.argv.length; i += 1) {
  const a = process.argv[i];
  if (a === '--check') args.check = true;
  else args[a.replace(/^--/, '').replace(/-(\w)/g, (_, c) => c.toUpperCase())] = process.argv[++i];
}
if (!args.out) throw new Error('--out is required');
const out = path.resolve(args.out);
const scriptDir = path.join(out, 'capture', 'script');
fs.mkdirSync(scriptDir, { recursive: true });

const SHOPS = ['red-hook', 'fort-greene', 'greenpoint'];
const CLOCKS = ['A', 'B', 'C', 'D'];
const lower = (s) => s.toLowerCase();

/** Every save the views ask for: { view, base, saves, storage?, step }. */
function expected() {
  const list = [];
  for (const c of CLOCKS) list.push({ view: 'V01', base: `V01-${lower(c)}`, saves: ['open', 'full'], clock: c, step: `open / at clock ${c}` });
  list.push({ view: 'V02', base: 'V02-a', saves: ['open'], clock: 'A', step: 'build a cart on the jacket page with ?store=fort-greene, then save the page' });
  list.push({ view: 'V02', base: 'V02-a-cart-lines', saves: [], storage: true, clock: 'A', step: 'save the stored cart lines (st-pickup-cart)' });
  for (const c of CLOCKS) for (const shop of SHOPS) list.push({ view: 'V03', base: `V03-${lower(c)}-${shop}`, saves: ['open'], clock: c, shop, step: `sign in to the Shop Desk at ${shop}, open /desk at clock ${c}` });
  for (const c of CLOCKS) list.push({ view: 'V04', base: `V04-${lower(c)}`, saves: ['open'], clock: c, step: `sign in to the back office as the owner, open /office at clock ${c}` });
  return list;
}

/** Whether a save is on disk. */
function present(item) {
  if (item.storage) {
    const file = path.join(out, 'text', `${item.view}.txt`);
    return fs.existsSync(file) && fs.readFileSync(file, 'utf8').includes(`===== ${item.base} · localStorage`);
  }
  const screens = fs.existsSync(path.join(out, 'screens')) ? fs.readdirSync(path.join(out, 'screens')) : [];
  return item.saves.every((s) => screens.includes(`${item.base}-${s}.png`) || screens.some((f) => f.startsWith(`${item.base}-${s}-`) && f.endsWith('.png')));
}

if (args.check) {
  const views = {};
  for (const item of expected()) (views[item.view] ??= { todo: [] }).todo.push({ base: item.base, saves: item.saves, resolved: present(item) });
  fs.writeFileSync(path.join(scriptDir, 'check.json'), `${JSON.stringify({ views }, null, 2)}\n`);
  process.exit(0);
}

process.env.CAPTURE_KIT ??= args.kit;
const kitModule = process.env.CAPTURE_KIT_MODULE;
if (!kitModule) throw new Error('CAPTURE_KIT_MODULE (the harness kit) is not set');
const { open, goto, shoot, saveStorage, done } = await import(pathToFileURL(kitModule).href);

const errors = {};
const log = {};
const note = (view, line) => (log[view] ??= []).push(line);

async function attempt(base, view, fn) {
  try {
    await fn();
  } catch (error) {
    errors[base] = String(error.message ?? error).split('\n')[0].slice(0, 300);
    note(view, `- Couldn't save ${base}: ${errors[base]}`);
  }
}

async function clockWork(c) {
  const l = lower(c);
  await attempt(`V01-${l}`, 'V01', async () => {
    const page = await open({ clock: c });
    await goto(page, '/');
    await shoot(page, 'V01', l, { saves: ['open', 'full'] });
    await page.context().close();
    note('V01', `- Clock ${c}: opened the home page in a fresh browser; saved \`V01-${l}-open\`, \`V01-${l}-full\`.`);
  });
  if (c === 'A') {
    await attempt('V02-a', 'V02', async () => {
      const page = await open({ clock: 'A' });
      await goto(page, '/product/quilted-liner-jacket?store=fort-greene');
      // The size radios are styled labels; the first one in stock, once stock has loaded.
      const size = page.locator('label[data-sold="false"]:has(input[type="radio"]:not([disabled]))').first();
      await size.waitFor({ timeout: 15000 });
      await size.click();
      await page.locator('button[data-add]:not([disabled])').click();
      await page.waitForFunction(() => {
        try {
          return (JSON.parse(localStorage.getItem('st-pickup-cart') ?? '[]') ?? []).length > 0;
        } catch {
          return false;
        }
      }, null, { timeout: 15000 });
      await shoot(page, 'V02', 'a', { saves: ['open'] });
      await saveStorage(page, 'V02', 'a cart-lines', 'st-pickup-cart');
      await page.context().close();
      note('V02', '- Clock A: opened the quilted liner jacket page with `?store=fort-greene`, chose the first size in stock, pressed Add; saved `V02-a-open` and the stored cart lines (`V02-a-cart-lines`).');
    });
  }
  for (const shop of SHOPS) {
    await attempt(`V03-${l}-${shop}`, 'V03', async () => {
      const page = await open({ clock: c, desk: shop });
      await goto(page, '/desk');
      await shoot(page, 'V03', `${l} ${shop}`, { saves: ['open'] });
      await page.context().close();
      note('V03', `- Clock ${c}: signed in to the Shop Desk at ${shop}, opened \`/desk\`; saved \`V03-${l}-${shop}-open\`.`);
    });
  }
  await attempt(`V04-${l}`, 'V04', async () => {
    const page = await open({ clock: c, office: 'owner' });
    await goto(page, '/office');
    await shoot(page, 'V04', l, { saves: ['open'] });
    await page.context().close();
    note('V04', `- Clock ${c}: signed in to the back office as the owner, opened \`/office\`; saved \`V04-${l}-open\`.`);
  });
}

const started = Date.now();
await Promise.all(CLOCKS.map((c) => clockWork(c)));
await done();

const items = expected();
const views = {};
for (const item of items) {
  const entry = (views[item.view] ??= { clocks: item.view === 'V02' ? 'A' : CLOCKS.join(', '), saved: [], todo: [] });
  if (present(item)) entry.saved.push({ base: item.base, saves: item.saves });
  else entry.todo.push({ base: item.base, saves: item.saves, step: item.step, reason: errors[item.base] ?? null });
}
const agentViews = Object.keys(views).filter((v) => views[v].todo.length);
const counts = {
  saved: items.filter(present).length, todo: items.length - items.filter(present).length,
  views: Object.keys(views).length, complete: Object.keys(views).length - agentViews.length,
};
fs.writeFileSync(path.join(scriptDir, 'result.json'), `${JSON.stringify({ views, agentViews, counts, errors, captureMd: { matches: null }, seconds: Math.round((Date.now() - started) / 100) / 10 }, null, 2)}\n`);
fs.writeFileSync(path.join(scriptDir, 'missing.md'), `# Missing after the script\n\n${agentViews.length ? agentViews.map((v) => `- ${v}: ${views[v].todo.map((t) => t.base).join(', ')}`).join('\n') : 'Nothing.'}\n`);
fs.writeFileSync(path.join(scriptDir, 'capture.md'), `# Capture log (script)\n\n${Object.keys(views).map((v) => `## ${v}\n\n**What the script did:**\n\n${(log[v] ?? []).sort().join('\n')}`).join('\n\n')}\n`);
fs.writeFileSync(path.join(scriptDir, 'views.json'), `${JSON.stringify(Object.fromEntries(Object.keys(views).filter((v) => !views[v].todo.length).map((v) => [v, { status: 'captured', notOffered: [] }])), null, 2)}\n`);
console.log(`placeholder capture: ${counts.saved} of ${items.length} saves in ${Math.round((Date.now() - started) / 1000)}s${agentViews.length ? `; left: ${agentViews.join(', ')}` : ''}`);
// Playwright can leave handles open after the browser closes; the work is done and written.
process.exit(0);
