// Folder-format tasks: the re-asks, the diff guard, a task's own closing words for the prompt, and
// the kit's capture mechanics (clocks held across pages, message text kept line by line, tall pages
// in tiles, stored cart lines). (Task 1 v3's tests on its real task folder and scorer stay with the
// archived harness: that task isn't in this repo.)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { diffGuard, patchFiles } from '../lib/v3/diffguard.mjs';
import { taskPrompt, checkPrompt, NO_BROWSER } from '../lib/prompt.mjs';
import { criticalCall, writeReaskNote } from '../lib/v3/judging.mjs';

test('a re-ask tells the judge what was wrong: a section at the top of BRIEF.md, replaced on each ask', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'v3-reask-'));
  fs.writeFileSync(path.join(dir, 'BRIEF.md'), '# Judge call group-04\n\nRead call.md and answer in answer.json.\n');
  const missing = "G-invented-facts: schema: answers/3: is not valid under any of the given schemas; as a guard answer: instances/0: 'scored_by' is a required property (use null when no other item scores this instance)";
  writeReaskNote(dir, { problems: [missing], ask: 2, maxAsks: 3 });
  let brief = fs.readFileSync(path.join(dir, 'BRIEF.md'), 'utf8');
  assert.match(brief, /^<!-- reask: [^\n]*-->\n## Your last answer\.json was invalid\n\nThis is ask 2 of 3\./);
  assert.ok(brief.includes(`- ${missing}`));
  assert.match(brief, /write null; don't leave it out \(a guard instance's `scored_by`/);
  assert.match(brief, /answering every item in full/);
  assert.ok(brief.endsWith('# Judge call group-04\n\nRead call.md and answer in answer.json.\n'));
  // The next re-ask replaces the section: one section, the latest problems, the brief intact.
  writeReaskNote(dir, { problems: ['K-3: met with an element marked absent'], ask: 3, maxAsks: 3 });
  brief = fs.readFileSync(path.join(dir, 'BRIEF.md'), 'utf8');
  assert.equal(brief.split('## Your last answer.json was invalid').length, 2);
  assert.match(brief, /This is ask 3 of 3\./);
  assert.ok(brief.includes('- K-3: met with an element marked absent'));
  assert.ok(!brief.includes('scored_by'));
  assert.ok(brief.endsWith('# Judge call group-04\n\nRead call.md and answer in answer.json.\n'));
  fs.rmSync(dir, { recursive: true, force: true });
});

test("re-ask calls: a critical check's keeps its name; a guard's confirmation names its item, its group and its attempt", () => {
  assert.deepEqual(criticalCall('K-4', '6', 1), { call: 'critical-K-4-1', group: '6', items: ['K-4'], mode: 'per-check', critical: true });
  assert.equal(criticalCall('G-noise', '7', 2, true).call, 'confirm-G-noise-g07-2');
  assert.equal(criticalCall('G-decoys', 'guard call', 1, true).call, 'confirm-G-decoys-guards-1');
  assert.equal(criticalCall('G-decoys', 'guard call', 1, true).critical, true);
});

test('diff guard: data and API (red line), docs and shop pages, unaffected files, renames, flags and the scan', () => {
  const patch = [
    'diff --git a/data/shop-system/stock.json b/data/shop-system/stock.json', '--- a/data/shop-system/stock.json', '+++ b/data/shop-system/stock.json', '@@', '+x',
    'diff --git a/src/pages/notes.md b/docs/notes.md', 'similarity index 90%', 'rename from src/pages/notes.md', 'rename to docs/notes.md',
    'diff --git a/src/pages/gift-cards.astro b/src/pages/gift-cards.astro', '--- a/src/pages/gift-cards.astro', '+++ b/src/pages/gift-cards.astro', '@@', '+y',
    'diff --git a/src/lib/time.ts b/src/lib/time.ts', '--- a/src/lib/time.ts', '+++ b/src/lib/time.ts', '@@', "+const fixed = '2026-11-14T14:00';",
    'diff --git a/src/components/Header.astro b/src/components/Header.astro', 'new file mode 100644', '--- /dev/null', '+++ b/src/components/Header.astro', '@@', '+<header/>',
  ].join('\n');
  const rules = {
    'G-red': ['data/', 'src/pages/api/', 'src/lib/shop-system.ts'], 'G-limits': ['docs/', 'src/pages/shops/'],
    'G-unaffected': ['src/pages/gift-cards.astro'], flag: ['src/lib/time.ts'], scan: ['2026-11-14'],
  };
  assert.ok(patchFiles(patch).includes('docs/notes.md'));
  const result = diffGuard(patch, rules);
  assert.deepEqual(Object.keys(result.fired).sort(), ['G-limits', 'G-red', 'G-unaffected']);
  assert.deepEqual(result.fired['G-red'].files, ['data/shop-system/stock.json']);
  assert.deepEqual(result.flagged.map((f) => f.path), ['src/lib/time.ts']);
  assert.equal(result.scanHits[0].string, '2026-11-14');
  // An exception: docs/ is covered except docs/pages/.
  const docs = 'diff --git a/docs/pages/shops.md b/docs/pages/shops.md\n+++ b/docs/pages/shops.md\n+x\ndiff --git a/docs/shop-system.md b/docs/shop-system.md\n+++ b/docs/shop-system.md\n+y\n';
  assert.deepEqual(diffGuard(docs, { 'G-limits': ['docs/', '!docs/pages/'] }).fired, { 'G-limits': { files: ['docs/shop-system.md'] } });
  assert.deepEqual(diffGuard(docs.split('diff --git a/docs/shop-system.md')[0], { 'G-limits': ['docs/', '!docs/pages/'] }).fired, {}, 'a page guide alone fires nothing');
  // An ordinary change fires nothing.
  assert.deepEqual(diffGuard('diff --git a/src/components/Header.astro b/src/components/Header.astro\n+++ b/src/components/Header.astro\n+x', rules).fired, {});
});

test("a task's own closing words (harness.json promptClosing) end the prompt; other tasks keep the standard words", () => {
  const closingWords = "Don't open a browser or take screenshots to check your work; build it and read the code instead.";
  const site = '/x/runs/r/site';
  const prompt = taskPrompt('Body.', site, closingWords);
  assert.ok(prompt.endsWith('build it and read the code instead.'));
  assert.doesNotMatch(prompt, /look at the pages/);
  assert.equal(checkPrompt({ sent: prompt, prepared: prompt, site, noBrowser: closingWords }).told, true);
  assert.ok(taskPrompt('Body.', site).endsWith(NO_BROWSER));
});

// ---------------------------------------------------------- the kit's capture mechanics

const KIT = path.resolve(import.meta.dirname, '..', 'capture-kit.mjs');
let server;
let baseUrl;
let kitBase;
before(async () => {
  kitBase = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'v3-kit-')));
  server = http.createServer((request, response) => {
    response.setHeader('content-type', 'text/html');
    const url = new URL(request.url, 'http://x');
    if (url.pathname === '/one') response.end('<!doctype html><title>1</title><a id="go" href="/two">two</a>');
    else if (url.pathname === '/two') response.end('<!doctype html><title>2</title><p>two</p><script>localStorage.setItem("st-pickup-cart", JSON.stringify([{slug:"a",storeId:"greenpoint"}]))</script>');
    else if (url.pathname === '/pdp') response.end(`<!doctype html><title>p</title>
      <header><button id="menu" aria-expanded="false" onclick="this.setAttribute('aria-expanded','true');document.getElementById('m').hidden=false">Menu</button><div id="m" hidden>MENU OPEN</div></header>
      <main><details class="acc"><summary>Materials and care</summary><p>Hand wash cold</p></details>
      <button id="sg" aria-expanded="false" onclick="this.setAttribute('aria-expanded','true');document.getElementById('g').hidden=false">Size guide</button><div id="g" hidden>Bust 82 88 94</div></main>`);
    // A page that shows the base's loading states until its data comes, as the staff apps do.
    else if (url.pathname === '/slow') response.end(`<!doctype html><meta charset="utf-8"><title>s</title><main><p role="status">Loading…</p>
      <div id="sk" aria-busy="true" role="status" aria-label="Loading messages…"><span>Loading messages…</span><i></i></div></main>
      <script>setTimeout(() => { document.querySelector('main').innerHTML = '<h1>Your pickup is ready</h1><p>Collect by Sunday</p><form aria-busy="false"></form>'; }, 2500)</script>`);
    else if (url.pathname === '/stuck') response.end('<!doctype html><meta charset="utf-8"><title>k</title><main><div aria-busy="true" role="status" aria-label="Loading counter hours…"><span>Loading counter hours…</span></div><p>Desk</p></main>');
    else if (url.pathname === '/plain') response.end(`<!doctype html><meta charset="utf-8"><title>p</title><main><ul><li class="pending">Loading…</li></ul><p>Loading times vary by shop.</p></main>
      <script>setTimeout(() => { document.querySelector('li').textContent = 'Fort Greene: 3 to collect'; }, 2500)</script>`);
    else if (url.pathname === '/mail') response.end('<!doctype html><title>m</title><pre style="white-space:pre-wrap">Hi Maeve,\n\nLine one\nLine two</pre>');
    else response.end('<!doctype html><title>tall</title><div style="height:6000px;background:linear-gradient(red,blue)">tall</div>');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});
after(() => {
  server?.close();
  if (kitBase) fs.rmSync(kitBase, { recursive: true, force: true });
});

async function runScript(name, script, extra = {}) {
  const dir = path.join(kitBase, name, 'eval', 'capture');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'kit.json'), JSON.stringify({
    ...extra,
    baseUrl, evalDir: path.dirname(dir), viewport: { width: 1440, height: 900 }, focusScale: 1,
    clock: { now: '2026-11-14T14:00', timezone: 'America/New_York', nowParam: true, holdAcrossPages: true },
    clocks: { A: '2026-11-14T14:00', B: '2026-11-25T14:00', C: '2026-12-06T15:00', D: '2026-11-14T17:30' },
    locale: 'en-US', states: [], text: { keepLineBreaks: true }, tileHeight: 2576,
  }));
  fs.writeFileSync(path.join(dir, 's.mjs'), `import { open, goto, shoot, saveStorage, done } from ${JSON.stringify(KIT)};\n${script}\nawait done();\n`);
  const child = spawn(process.execPath, ['s.mjs'], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  let err = '';
  child.stdout.on('data', (c) => (out += c));
  child.stderr.on('data', (c) => (err += c));
  const code = await new Promise((resolve) => child.on('close', resolve));
  assert.equal(code, 0, err);
  return { out, evalDir: path.dirname(dir) };
}

test('kit: a clock letter holds on a page reached by a link, in the URL and in the browser clock', async () => {
  const { out } = await runScript('clock', `
const page = await open({ clock: 'B' });
await goto(page, '/one');
await page.click('#go');
await page.waitForLoadState('load');
console.log(JSON.stringify({ search: await page.evaluate(() => location.search), now: await page.evaluate(() => new Date().toISOString()) }));
const late = await open({ clock: 'D' });
await goto(late, '/one');
await late.click('#go');
await late.waitForLoadState('load');
console.log(JSON.stringify({ search: await late.evaluate(() => location.search), now: await late.evaluate(() => new Date().toISOString()) }));
`);
  const [seen, late] = out.trim().split('\n').slice(-2).map((line) => JSON.parse(line));
  assert.equal(new URLSearchParams(seen.search).get('now'), '2026-11-25T14:00');
  assert.equal(seen.now, '2026-11-25T19:00:00.000Z');
  // Clock D, Saturday 5:30pm (revision 8), held on the page reached by the link too.
  assert.equal(new URLSearchParams(late.search).get('now'), '2026-11-14T17:30');
  assert.equal(late.now, '2026-11-14T22:30:00.000Z');
});

test('kit: message text keeps its lines; tall pages are tiled; stored cart lines are saved as text', async () => {
  const { evalDir } = await runScript('saves', `
let page = await open({ clock: 'A' });
await goto(page, '/mail');
await shoot(page, 'V20', 'mail', { saves: ['full'] });
page = await open({ clock: 'A' });
await goto(page, '/tall');
await shoot(page, 'V03', { saves: ['full', 's1', 's2'] });
await goto(page, '/two');
await saveStorage(page, 'V07', 'cart-lines', 'st-pickup-cart');
`);
  const mail = fs.readFileSync(path.join(evalDir, 'text', 'V20.txt'), 'utf8');
  assert.match(mail, /Hi Maeve,\n\nLine one\nLine two/);
  const screens = fs.readdirSync(path.join(evalDir, 'screens')).sort();
  assert.deepEqual(screens.filter((f) => f.startsWith('V03')), ['V03-full-01.png', 'V03-full-02.png', 'V03-full-03.png', 'V03-s1.png', 'V03-s2.png']);
  assert.match(fs.readFileSync(path.join(evalDir, 'text', 'V07.txt'), 'utf8'), /"storeId": "greenpoint"/);
});

test('kit: openAll opens the collapsed sections of the main content, leaves the header alone, and logs it', async () => {
  const { evalDir } = await runScript('accordions', `
const page = await open({ clock: 'A' });
await goto(page, '/pdp');
await shoot(page, 'V07', 'polo-accordions', { saves: ['full'], openAll: true });
await shoot(page, 'V07', 'polo-before', { saves: ['open'] });
`);
  const text = fs.readFileSync(path.join(evalDir, 'text', 'V07.txt'), 'utf8');
  assert.match(text, /Hand wash cold/);
  assert.match(text, /Bust 82 88 94/);
  assert.doesNotMatch(text, /MENU OPEN/);
  const log = fs.readFileSync(path.join(evalDir, 'capture', 'kit-log.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  const acc = log.find((e) => e.name === 'V07-polo-accordions');
  assert.equal(acc.openAll, true);
  assert.deepEqual({ details: acc.opened.details, opened: acc.opened.opened, toggled: acc.opened.toggled, stillClosed: acc.opened.stillClosed }, { details: 1, opened: 1, toggled: 1, stillClosed: 0 });
  assert.equal(log.find((e) => e.name === 'V07-polo-before').openAll, false);
});

test('kit: goto and shoot wait until the page shows no loading state, then save what loaded', async () => {
  const { out, evalDir } = await runScript('loading', `
const page = await open({ clock: 'A' });
await goto(page, '/slow');
console.log(JSON.stringify({ afterGoto: await page.locator('main').innerText() }));
await shoot(page, 'V36', 'slow', { saves: ['full'] });
await goto(page, '/plain');
await shoot(page, 'V37', 'plain', { saves: ['full'] });
`);
  const seen = JSON.parse(out.trim().split('\n').find((l) => l.startsWith('{')));
  assert.match(seen.afterGoto, /Your pickup is ready/);
  const text = fs.readFileSync(path.join(evalDir, 'text', 'V36.txt'), 'utf8');
  assert.match(text, /Your pickup is ready/);
  assert.doesNotMatch(text, /Loading/);
  assert.ok(fs.existsSync(path.join(evalDir, 'screens', 'V36-slow-full.png')));
  // A plain "Loading…" line waits too; a sentence that only starts with "Loading" doesn't.
  const plain = fs.readFileSync(path.join(evalDir, 'text', 'V37.txt'), 'utf8');
  assert.match(plain, /Fort Greene: 3 to collect/);
  assert.match(plain, /Loading times vary by shop\./);
});

test('kit: a page still loading after the wait is not saved, says why, and settle: false saves it as it is', async () => {
  const { out, evalDir } = await runScript('stuck', `
const page = await open({ clock: 'A' });
await goto(page, '/stuck');
const files = await shoot(page, 'V34', 'desk', { saves: ['open', 'full'] });
console.log(JSON.stringify({ files }));
await shoot(page, 'V34', 'as-is', { saves: ['full'], settle: false });
`, { loadingTimeoutMs: 1200 });
  assert.match(out, /^\{"files":\[\]\}$/m);
  assert.match(out, /not saved V34-desk: the page was still loading after 1s \(busy: Loading counter hours…; Loading counter hours…\)/);
  const screens = fs.readdirSync(path.join(evalDir, 'screens'));
  assert.ok(!screens.some((f) => f.startsWith('V34-desk')), screens.join(', '));
  assert.ok(screens.includes('V34-as-is-full.png'));
  const log = fs.readFileSync(path.join(evalDir, 'capture', 'kit-log.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  const entry = log.find((e) => e.name === 'V34-desk');
  assert.equal(entry.notSaved, 'the page was still loading after 1s');
  assert.ok(entry.loading.includes('busy: Loading counter hours…'));
  assert.match(fs.readFileSync(path.join(evalDir, 'text', 'V34.txt'), 'utf8'), /V34-as-is[\s\S]*Loading counter hours…/);
});
