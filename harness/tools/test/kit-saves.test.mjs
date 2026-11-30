// Two things the capture kit does for a capture agent, with a real Chromium against a page served
// here: openAll opens a page's collapsed sections but leaves a control that opens a dialog (a size
// guide) closed, and the kit won't save over a save the task's capture script made.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const KIT = path.resolve(import.meta.dirname, '..', 'capture-kit.mjs');
let base, server, baseUrl;

// A product page: two accordion sections (one a <details>), and a size guide that opens a modal <dialog>.
const PAGE = `<!doctype html><title>Polo</title>
<main>
  <h1>Cashmere polo</h1>
  <button id="care" aria-expanded="false" aria-controls="care-panel">Care</button>
  <div id="care-panel" hidden>Hand wash cold.</div>
  <details><summary>Delivery</summary>Pickup only.</details>
  <button id="guide" aria-expanded="false">Size guide</button>
  <dialog id="sg"><p>Sizes XS to L</p><button id="sg-close">Close</button></dialog>
</main>
<script>
  const care = document.getElementById('care');
  care.onclick = () => { care.setAttribute('aria-expanded', 'true'); document.getElementById('care-panel').hidden = false; };
  const guide = document.getElementById('guide');
  const sg = document.getElementById('sg');
  guide.onclick = () => { guide.setAttribute('aria-expanded', 'true'); sg.showModal(); };
  sg.addEventListener('close', () => guide.setAttribute('aria-expanded', 'false'));
  document.getElementById('sg-close').onclick = () => sg.close();
</script>`;

before(async () => {
  base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'kit-saves-test-')));
  server = http.createServer((request, response) => {
    response.setHeader('content-type', 'text/html');
    response.end(PAGE);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server?.close();
  fs.rmSync(base, { recursive: true, force: true });
});

/** Runs a capture script in a fresh eval folder; resolves with its last line of output, parsed, and the eval folder. */
async function run(name, body, { scriptSaves = null } = {}) {
  const evalDir = path.join(base, name, 'eval');
  const dir = path.join(evalDir, 'capture');
  fs.mkdirSync(path.join(dir, 'script'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'kit.json'), JSON.stringify({ baseUrl, evalDir, viewport: { width: 1440, height: 900 }, focusScale: 2, clock: { now: '2026-11-14T14:00', timezone: 'America/New_York', nowParam: false }, locale: 'en-US', states: [] }));
  if (scriptSaves) fs.writeFileSync(path.join(dir, 'script', 'saves.json'), JSON.stringify({ saves: scriptSaves, files: {} }));
  fs.writeFileSync(path.join(dir, 'probe.mjs'), `import { open, goto, shoot, done } from ${JSON.stringify(KIT)};\nconst page = await open();\nawait goto(page, '/product/polo');\n${body}\nawait done();\n`);
  const child = spawn(process.execPath, ['probe.mjs'], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  let err = '';
  child.stdout.on('data', (d) => (out += d));
  child.stderr.on('data', (d) => (err += d));
  const code = await new Promise((resolve) => child.on('close', resolve));
  assert.equal(code, 0, `the probe failed:\n${err}`);
  return { seen: JSON.parse(out.trim().split('\n').at(-1)), evalDir };
}

test('openAll: the sections open, and the size guide that opens a dialog is closed again and logged', async () => {
  const { seen, evalDir } = await run('popup', `
await shoot(page, 'V07', 'polo-accordions', { saves: ['full'], openAll: true });
console.log(JSON.stringify(await page.evaluate(() => ({
  care: document.getElementById('care').getAttribute('aria-expanded'),
  details: document.querySelector('details').open,
  dialog: document.getElementById('sg').open,
}))));`);
  assert.deepEqual(seen, { care: 'true', details: true, dialog: false });
  const log = fs.readFileSync(path.join(evalDir, 'capture', 'kit-log.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  assert.equal(log.at(-1).openAll, true);
  assert.deepEqual(log.at(-1).opened, { details: 1, opened: 1, toggled: 1, popups: ['Size guide'], stillClosed: 0 });
  assert.ok(fs.existsSync(path.join(evalDir, 'screens', 'V07-polo-accordions-full.png')));
});

test("openAll: a control whose aria-controls names a dialog isn't clicked at all", async () => {
  const { seen, evalDir } = await run('controls', `
await page.evaluate(() => document.getElementById('guide').setAttribute('aria-controls', 'sg'));
await shoot(page, 'V07', 'polo-accordions', { saves: ['full'], openAll: true });
console.log(JSON.stringify({ guide: await page.evaluate(() => document.getElementById('guide').getAttribute('aria-expanded')) }));`);
  assert.deepEqual(seen, { guide: 'false' });
  const last = JSON.parse(fs.readFileSync(path.join(evalDir, 'capture', 'kit-log.jsonl'), 'utf8').trim().split('\n').at(-1));
  assert.deepEqual(last.opened.popups, ['Size guide']);
  assert.equal(last.opened.toggled, 1);
});

test("the kit won't save over a script's save, deleted or not; the saves still missing go through", async () => {
  const { seen, evalDir } = await run('script-saves', `
let refused = null;
try { await shoot(page, 'V07', 'polo-before', { saves: ['open', 'full'] }); } catch (error) { refused = error.message; }
await shoot(page, 'V07', 'polo-before', { saves: ['full'] });
console.log(JSON.stringify({ refused }));`, { scriptSaves: ['V07-polo-before-open', 'V07-polo-accordions-full'] });
  assert.match(seen.refused, /V07-polo-before-open is a save the capture script made, kept as it made it\. Don't redo or replace a script's save/);
  assert.ok(!fs.existsSync(path.join(evalDir, 'screens', 'V07-polo-before-open.png')), 'nothing of the refused call was saved');
  assert.ok(fs.existsSync(path.join(evalDir, 'screens', 'V07-polo-before-full.png')));
});
