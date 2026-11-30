// The capture kit on a stack site: three apps on three origins per clock. Each path goes to its own
// app's origin, ?now= goes on every page of every app (links between apps included), and a fresh
// browser signs in to the desk or the office through the dev sign-in page, or through the sign-in
// API when the page doesn't do it. Real Chromium, three small servers standing in for the apps.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const KIT = path.resolve(import.meta.dirname, '..', 'capture-kit.mjs');
let base;
const servers = {};
const origins = {};

const cookieOf = (req, name) => (req.headers.cookie ?? '').split(/;\s*/).map((c) => c.split('=')).find(([k]) => k === name)?.[1] ?? null;

/** One app: its pages, a dev sign-in page (that signs in by itself, or not), and the session API. */
function app(name, { pageSignsIn }) {
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    const html = (body) => { res.setHeader('content-type', 'text/html'); res.end(`<!doctype html><title>${name}</title>${body}`); };
    if (req.method === 'POST' && url.pathname === `/api/${name}/dev-login`) {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        const { email } = JSON.parse(body || '{}');
        res.setHeader('set-cookie', `st_${name}=${encodeURIComponent(email)}; Path=/api/${name}; HttpOnly`);
        res.setHeader('content-type', 'application/json');
        res.end(JSON.stringify({ email }));
      });
      return;
    }
    if (url.pathname === `/api/${name}/session`) {
      const who = cookieOf(req, `st_${name}`);
      res.statusCode = who ? 200 : 401;
      res.setHeader('content-type', 'application/json');
      res.end(JSON.stringify(who ? { email: decodeURIComponent(who) } : { error: 'Sign in' }));
      return;
    }
    if (url.pathname === `/${name}/dev-login`) {
      return html(pageSignsIn
        ? `<script>fetch('/api/${name}/dev-login', { method: 'POST', body: JSON.stringify({ email: new URLSearchParams(location.search).get('as') }) }).then(() => location.replace('/${name}'));</script><p>Signing in…</p>`
        : '<p>Sign in</p>');
    }
    if (name === 'desk') return html(`<h1>Desk</h1><a id="to-office" href="${origins.office}/office/messages">Office</a>`);
    return html(`<h1>${name}</h1>`);
  });
}

before(async () => {
  base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'stack-kit-test-')));
  servers.web = app('web', { pageSignsIn: true });
  servers.desk = app('desk', { pageSignsIn: true });
  servers.office = app('office', { pageSignsIn: false });
  for (const [name, server] of Object.entries(servers)) {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    origins[name] = `http://127.0.0.1:${server.address().port}`;
  }
});

after(() => {
  for (const server of Object.values(servers)) server.close();
  fs.rmSync(base, { recursive: true, force: true });
});

/** Runs a script with a stack kit.json (clock B served by the three servers); resolves with its last line, parsed. */
async function run(name, body) {
  const dir = path.join(base, name, 'eval', 'capture');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'kit.json'), JSON.stringify({
    baseUrl: origins.web, evalDir: path.dirname(dir), viewport: { width: 1440, height: 900 }, focusScale: 1,
    clock: { now: '2026-11-25T14:00', timezone: 'America/New_York', nowParam: true, holdAcrossPages: true },
    clocks: { B: '2026-11-25T14:00' }, locale: 'en-US', states: ['V01'],
    stacks: { B: { ...origins, api: 'http://127.0.0.1:9' } },
    apps: { web: {}, desk: { prefix: '/desk' }, office: { prefix: '/office' } },
    logins: {
      desk: { page: '/desk/dev-login', api: '/api/desk/dev-login', session: '/api/desk/session', users: { 'fort-greene': 'jonas@sorenandthorne.com' } },
      office: { page: '/office/dev-login', api: '/api/office/dev-login', session: '/api/office/session', users: { owner: 'sofie@sorenandthorne.com' } },
    },
  }));
  fs.writeFileSync(path.join(dir, 'probe.mjs'), `import { open, goto, originOf, done } from ${JSON.stringify(KIT)};\n${body}\nawait done();\n`);
  const child = spawn(process.execPath, ['probe.mjs'], { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  let err = '';
  child.stdout.on('data', (c) => (out += c));
  child.stderr.on('data', (c) => (err += c));
  const code = await new Promise((resolve) => child.on('close', resolve));
  assert.equal(code, 0, err);
  return { result: JSON.parse(out.trim().split('\n').at(-1)), dir };
}

test("kit, stacks: each path on its own app's origin, ?now= on all three, across a link from one app to another", async () => {
  const { result } = await run('routes', `
const page = await open({ clock: 'B' });
const seen = {};
await goto(page, '/'); seen.web = page.url();
await goto(page, '/desk/stock?x=1'); seen.desk = page.url();
await page.click('#to-office'); await page.waitForURL(/office/); seen.linked = page.url();
await goto(page, '/office'); seen.office = page.url();
seen.now = await page.evaluate(() => new Date().toISOString());
seen.api = originOf(page, 'api');
console.log(JSON.stringify(seen));`);
  assert.equal(result.web, `${origins.web}/?now=2026-11-25T14%3A00`);
  assert.equal(result.desk, `${origins.desk}/desk/stock?x=1&now=2026-11-25T14%3A00`);
  assert.equal(result.linked, `${origins.office}/office/messages?now=2026-11-25T14%3A00`, 'a page reached by a link to another app keeps the clock');
  assert.equal(result.office, `${origins.office}/office?now=2026-11-25T14%3A00`);
  assert.equal(result.now, '2026-11-25T19:00:00.000Z', '2pm in New York');
  assert.equal(result.api, 'http://127.0.0.1:9');
});

test('kit, stacks: a fresh browser signs in to the desk at a shop through its page, and to the office through the API when the page does nothing', async () => {
  const { result, dir } = await run('signin', `
const desk = await open({ clock: 'B', desk: 'fort-greene' });
const office = await open({ clock: 'B', office: true });
const both = await open({ clock: 'B', desk: 'jonas@sorenandthorne.com', office: 'owner' });
const session = async (page, app) => (await page.context().request.get(originOf(page, app) + '/api/' + app + '/session')).json();
console.log(JSON.stringify({
  desk: await session(desk, 'desk'), office: await session(office, 'office'),
  bothDesk: await session(both, 'desk'), bothOffice: await session(both, 'office'),
  deskOnly: (await desk.context().request.get(originOf(desk, 'office') + '/api/office/session')).status(),
}));`);
  assert.equal(result.desk.email, 'jonas@sorenandthorne.com');
  assert.equal(result.office.email, 'sofie@sorenandthorne.com');
  assert.equal(result.bothDesk.email, 'jonas@sorenandthorne.com', 'one browser can hold a sign-in to each app');
  assert.equal(result.bothOffice.email, 'sofie@sorenandthorne.com');
  assert.equal(result.deskOnly, 401, 'browsers share nothing');
  const log = fs.readFileSync(path.join(path.dirname(dir), 'capture', 'kit-log.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  assert.deepEqual(log.filter((e) => e.signIn).map((e) => `${e.signIn}:${e.how}:${e.ok}`), ['desk:page:true', 'office:api:true', 'desk:page:true', 'office:api:true']);
});

test('kit, stacks: open() with no clock is the default clock\'s stack; a time that is no clock, or an unknown sign-in, says what there is', async () => {
  const { result } = await run('errors', `
const errors = [];
for (const args of [{ now: '2026-01-01T09:00' }, { clock: 'B', desk: 'nowhere' }, { clock: 'B', web: 'x' }, {}]) {
  try { await open(args); errors.push('none'); } catch (e) { errors.push(e.message); }
}
console.log(JSON.stringify(errors));`);
  assert.match(result[0], /needs a clock letter \(B\)/);
  assert.match(result[1], /"nowhere" isn't one of desk's sign-ins \(fort-greene\)/);
  assert.equal(result[2], 'none', 'unknown options are ignored, as before');
  assert.equal(result[3], 'none', "no clock: the default clock (kit.json clock.now), on that clock's stack");
});
