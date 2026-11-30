// The capture kit applies each site's settings from kit.json: the time zone,
// the locale, the frozen clock, and ?now= only where the site reads it. Each
// case runs the kit in its own process with a real Chromium, against a page
// served here, the way a capture agent's script does.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const KIT = path.resolve(import.meta.dirname, '..', 'capture-kit.mjs');
let base, server, baseUrl;

before(async () => {
  base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'kit-test-')));
  server = http.createServer((request, response) => {
    response.setHeader('content-type', 'text/html');
    response.end('<!doctype html><title>x</title><h1>Menu</h1>');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server?.close();
  fs.rmSync(base, { recursive: true, force: true });
});

/** Runs a capture script with this kit.json; resolves with what the page saw. (Not spawnSync: the page is served from this process.) */
async function capture(name, settings) {
  const dir = path.join(base, name, 'eval', 'capture');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'kit.json'), JSON.stringify({ baseUrl, evalDir: path.dirname(dir), viewport: { width: 1440, height: 900 }, focusScale: 2, ...settings }));
  fs.writeFileSync(
    path.join(dir, 'probe.mjs'),
    `import { open, goto, done } from ${JSON.stringify(KIT)};
const page = await open();
await goto(page, '/menu');
const seen = await page.evaluate(() => ({
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  language: navigator.language,
  now: new Date().toISOString(),
}));
console.log(JSON.stringify({ ...seen, url: page.url() }));
await done();
`,
  );
  const child = spawn(process.execPath, ['probe.mjs'], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  let err = '';
  child.stdout.on('data', (chunk) => (out += chunk));
  child.stderr.on('data', (chunk) => (err += chunk));
  const code = await new Promise((resolve) => child.on('close', resolve));
  assert.equal(code, 0, err);
  return JSON.parse(out.trim().split('\n').at(-1));
}

test("Søren & Thorne's kit.json: New York, en-US, ?now= on every URL", async () => {
  const seen = await capture('soren', { clock: { now: '2026-11-14T14:00', timezone: 'America/New_York', nowParam: true }, locale: 'en-US', states: [] });
  assert.equal(seen.timezone, 'America/New_York');
  assert.equal(seen.language, 'en-US');
  assert.equal(seen.now, '2026-11-14T19:00:00.000Z', '2pm in New York');
  assert.equal(seen.url, `${baseUrl}/menu?now=2026-11-14T14%3A00`);
});

test("Tolliver's kit.json: London, en-GB, the clock frozen at the same moment, no ?now=", async () => {
  const seen = await capture('tollivers', { clock: { now: '2026-11-14T14:00', timezone: 'Europe/London', nowParam: false }, locale: 'en-GB', states: [] });
  assert.equal(seen.timezone, 'Europe/London');
  assert.equal(seen.language, 'en-GB');
  assert.equal(seen.now, '2026-11-14T14:00:00.000Z', '2pm in London');
  assert.equal(seen.url, `${baseUrl}/menu`);
});

test('a kit.json from before sites, with no locale, is en-US as it always was', async () => {
  const seen = await capture('older', { clock: { now: '2026-11-14T14:00', timezone: 'America/New_York', nowParam: true }, states: [] });
  assert.equal(seen.language, 'en-US');
});
