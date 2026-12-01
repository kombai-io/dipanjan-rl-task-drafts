// A stack task from prepare to its recorded evidence, in a throwaway repo laid out as the real one:
// the harness in harness/, an app's frozen base in apps/platform/base/ (a stand-in for the V3
// platform: npm run start serves six small services on the ports it's given, so the test takes
// seconds), its task in apps/platform/tasks/p0/task/, and a stand-in public scan in tools/. The
// base is tagged platform/base-1 at a commit from before the app moved under apps/, as the real
// base-1 is. The test plays the dispatcher and, where a run has one, the task-runner. No model and
// no browser: the task's scripted capture fetches the pages.
//
// It checks what the harness does around the platform: the base is exported from the repo at the
// pinned tag (found at the tag's own path), packaged as one commit, and its tree checked; the task
// is read from committed files, and uncommitted changes stop the plan (or, with --dirty, mark the
// run); one stack per clock, each on its own ports with its clock set and its own data; the restore
// check puts the off-limits paths back and raises one flag; the scripted capture gets every clock's
// origins; the functional layer runs at every clock on fresh stacks; the stacks stop and the ports
// go back; a build or a platform that doesn't start leaves every view broken; the workspace is in
// _runs/ and the record, scrubbed and scanned, is committed in the task's runs/; and RUN.md says
// all of it.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { writeTranscript, tool, handback } from './helpers/transcripts.mjs';

const TOOLS = path.resolve(import.meta.dirname, '..');
let base, root, env, checkouts;

const git = (cwd, ...args) => {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
};
const write = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));

// The stand-in platform: one process, six ports. The API answers with the server's own clock (ST_CLOCK,
// New York time); the sandbox wants a key, as the real one does.
const SERVER = `
import http from 'node:http';
import fs from 'node:fs';
if (fs.existsSync('broken.txt')) process.exit(1);
const ports = { web: 'WEB_PORT', desk: 'DESK_PORT', office: 'OFFICE_PORT', api: 'API_PORT', sandbox: 'SANDBOX_PORT', messaging: 'MESSAGING_PORT' };
fs.mkdirSync(process.env.ST_DB_DIR, { recursive: true });
fs.writeFileSync(process.env.ST_DB_DIR + '/started', String(Date.now()));
function instant(local) {
  const [d, t] = local.split('T'); const [y, mo, da] = d.split('-').map(Number); const [h, mi] = t.split(':').map(Number);
  const wall = Date.UTC(y, mo - 1, da, h, mi);
  const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const off = (ms) => { const p = Object.fromEntries(f.formatToParts(new Date(ms)).map((x) => [x.type, Number(x.value)])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ms; };
  let ms = wall - off(wall); ms = wall - off(ms); return new Date(ms).toISOString();
}
// Dev sign-in, as the platform's: POST /api/<area>/dev-login { email } sets st_<area>; GET /api/<area>/session reads it.
const sessions = new Map();
const cookieOf = (req, area) => (req.headers.cookie ?? '').split(';').map((c) => c.trim()).find((c) => c.startsWith('st_' + area + '='))?.slice(area.length + 4);
const body = (req) => new Promise((resolve) => { let t = ''; req.on('data', (d) => (t += d)); req.on('end', () => resolve(t ? JSON.parse(t) : undefined)); });
for (const [app, name] of Object.entries(ports)) {
  http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    if (app === 'api' && url.pathname === '/api/clock') { res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify({ now: instant(process.env.ST_CLOCK) })); }
    const area = /^\\/api\\/(web|desk|office)\\/(dev-login|session)$/.exec(url.pathname);
    if (app === 'api' && area && req.method === 'POST') {
      const { email } = await body(req);
      const token = Math.random().toString(16).slice(2);
      sessions.set(area[1] + ':' + token, email);
      res.setHeader('set-cookie', 'st_' + area[1] + '=' + token + '; Path=/; HttpOnly');
      res.setHeader('content-type', 'application/json');
      return res.end(JSON.stringify({ email }));
    }
    if (app === 'api' && area) {
      const email = sessions.get(area[1] + ':' + cookieOf(req, area[1]));
      res.setHeader('content-type', 'application/json');
      if (!email) { res.statusCode = area[1] === 'web' ? 200 : 401; return res.end(area[1] === 'web' ? 'null' : '{"error":"Sign in"}'); }
      return res.end(JSON.stringify({ email }));
    }
    if (app === 'api' && url.pathname === '/api/office/messages/run' && req.method === 'POST') {
      const email = sessions.get('office:' + cookieOf(req, 'office'));
      res.setHeader('content-type', 'application/json');
      if (!email) { res.statusCode = 401; return res.end('{"error":"Sign in"}'); }
      await body(req);
      fs.appendFileSync(process.env.ST_DB_DIR + '/sender-runs', instant(process.env.ST_CLOCK) + '\\n');
      return res.end(JSON.stringify({ delivered: 1, at: instant(process.env.ST_CLOCK), by: email }));
    }
    if (app === 'sandbox') { res.statusCode = req.headers['x-shop-api-key'] === process.env.SHOP_SYSTEM_API_KEY ? 200 : 401; return res.end('{"data":[]}'); }
    // The shop pages: the shared header (header.txt) outside main, the page's own text (shop-pages.txt) in it.
    const shop = /^\\/shops\\/([a-z-]+)$/.exec(url.pathname);
    if (app === 'web' && shop) {
      const read = (f, d) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim() : d);
      res.setHeader('content-type', 'text/html');
      return res.end('<!doctype html><title>' + shop[1] + '</title><header>' + read('header.txt', 'Menu') + '</header><main id="main"><h1>' + shop[1] + '</h1><p>' + read('shop-pages.txt', 'Open 11-7') + ' · ' + process.env.ST_CLOCK + '</p></main><footer>Footer</footer>');
    }
    if (app === 'messaging' && url.pathname === '/health') return res.end('{"ready":true}');
    res.setHeader('content-type', 'text/html');
    res.end('<!doctype html><title>' + app + '</title><h1>' + app + ' ' + url.pathname + '</h1><p>tz ' + process.env.TZ + ' jobs ' + process.env.JOBS + '</p>');
  }).listen(Number(process.env[name]), '127.0.0.1');
}
`;

// The task's scripted capture, without a browser: fetch each view's page at each clock from kit.json's stacks.
const CAPTURE = `
import fs from 'node:fs';
import path from 'node:path';
const a = { check: process.argv.includes('--check') };
for (let i = 2; i < process.argv.length; i += 1) if (process.argv[i].startsWith('--') && process.argv[i] !== '--check') a[process.argv[i].slice(2)] = process.argv[++i];
const out = a.out;
const dir = path.join(out, 'capture', 'script');
fs.mkdirSync(dir, { recursive: true });
const want = [['V01', 'A', 'web', '/'], ['V01', 'B', 'web', '/'], ['V02', 'A', 'desk', '/desk']];
const base = (v, c) => v + '-' + c.toLowerCase();
const has = (v, c) => fs.existsSync(path.join(out, 'screens', base(v, c) + '-open.png'));
if (a.check) {
  const views = {};
  for (const [v, c] of want) (views[v] ??= { todo: [] }).todo.push({ base: base(v, c), saves: ['open'], resolved: has(v, c) });
  fs.writeFileSync(path.join(dir, 'check.json'), JSON.stringify({ views }));
  process.exit(0);
}
const kit = JSON.parse(fs.readFileSync(a.kit, 'utf8'));
fs.mkdirSync(path.join(out, 'screens'), { recursive: true });
fs.mkdirSync(path.join(out, 'text'), { recursive: true });
const seen = {};
// LEAVE_FOR_AGENT names a view the script leaves for a capture agent, as a real script does with a step it can't take.
const leave = process.env.LEAVE_FOR_AGENT || '';
for (const [v, c, app, p] of want) {
  if (v === leave) continue;
  const res = await fetch(kit.stacks[c][app] + p + '?now=' + kit.clocks[c]);
  fs.writeFileSync(path.join(out, 'screens', base(v, c) + '-open.png'), 'png');
  fs.appendFileSync(path.join(out, 'text', v + '.txt'), '===== ' + base(v, c) + ' · ' + p + ' =====\\n' + (await res.text()) + '\\n');
  seen[base(v, c)] = res.status;
}
const views = {};
for (const [v, c] of want) {
  const entry = (views[v] ??= { clocks: 'A', saved: [], todo: [] });
  if (v === leave) entry.todo.push({ base: base(v, c), saves: ['open'], by: 'agent', when: 'always', step: 'open the desk', reason: 'left for the agent' });
  else entry.saved.push({ base: base(v, c), saves: ['open'] });
}
fs.writeFileSync(path.join(dir, 'result.json'), JSON.stringify({ views, agentViews: leave ? [leave] : [], counts: { saved: leave ? 2 : 3, todo: leave ? 1 : 0, views: 2, complete: leave ? 1 : 2 }, errors: {}, captureMd: { matches: null }, env: { kit: process.env.CAPTURE_KIT, module: process.env.CAPTURE_KIT_MODULE }, seen }));
fs.writeFileSync(path.join(dir, 'capture.md'), '# Capture log\\n\\n## V01\\n\\nFetched / at A and B.\\n\\n## V02\\n\\nFetched /desk at A.\\n');
fs.writeFileSync(path.join(dir, 'views.json'), JSON.stringify(leave === 'V02' ? { V01: { status: 'captured', notOffered: [] } } : { V01: { status: 'captured', notOffered: [] }, V02: { status: 'captured', notOffered: [] } }));
fs.writeFileSync(path.join(dir, 'missing.md'), 'Nothing.\\n');
`;

// The task's functional layer: the server's own clock, and the sandbox read with the key.
const FUNCTIONAL = `
import fs from 'node:fs';
const a = {}; for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].slice(2)] = process.argv[i + 1];
const stack = JSON.parse(process.env.ST_STACK);
const clock = await (await fetch(stack.api + '/api/clock')).json();
const sandbox = await fetch(stack.sandbox + '/reservations', { headers: { [process.env.SHOP_SYSTEM_API_HEADER]: process.env.SHOP_SYSTEM_API_KEY } });
const fresh = fs.existsSync(process.env.ST_DATA_PROBE + '/' + a.clock + '/db/started');
// The harness's helpers: signed-in API sessions, and the message sender run once at this clock.
const kit = await import(process.env.FUNCTIONAL_KIT_MODULE);
const desk = await kit.signIn('desk', 'fort-greene');
const account = await kit.signIn('account', 'cu1@sorenandthorne.com');
const deskSession = await desk.json('/api/desk/session');
const sent = await kit.runDueMessages();
const runsFile = process.env.ST_DATA_PROBE + '/' + a.clock + '/db/sender-runs';
const runs = fs.existsSync(runsFile) ? fs.readFileSync(runsFile, 'utf8').trim().split('\\n') : [];
fs.writeFileSync(a.out, JSON.stringify({ checks: [
  { id: 'clock', pass: clock.now === { A: '2026-11-14T19:00:00.000Z', B: '2026-11-25T19:00:00.000Z' }[a.clock], detail: clock.now },
  { id: 'sandbox', pass: sandbox.status === 200, detail: 'HTTP ' + sandbox.status },
  { id: 'data', pass: fresh, detail: 'own data folder' },
  { id: 'sign-in', pass: desk.email === 'jonas@sorenandthorne.com' && deskSession.email === desk.email && account.email === 'cu1@sorenandthorne.com' && account.app === 'web', detail: desk.email + ' / ' + account.email },
  { id: 'sender', pass: sent.at === clock.now && sent.by === 'sofie@sorenandthorne.com' && runs.length === 1 && kit.clock.letter === a.clock, detail: JSON.stringify(sent) + ' runs ' + runs.length },
] }));
`;

const RESTORE = ['shop-system/', 'server/notifications/preview.ts'];

// A stand-in for the repo's public scan: blocks a record holding a local path or a planted marker.
const CHECK_PUBLIC = `#!/usr/bin/env bash
hits=$(grep -rnE '/Users/[A-Za-z]|/private/(tmp|var)/[A-Za-z0-9]|/var/folders/[A-Za-z0-9]|NAME-ON-THE-LIST' "$@" 2>/dev/null)
echo "$*" >> "$(dirname "$0")/scanned.log"
if [ -n "$hits" ]; then echo "check-public: blocked"; echo "$hits"; exit 1; fi
echo "check-public: clean"
`;

const tools = () => path.join(root, 'harness', 'tools');
const record = (run) => path.join(root, 'apps', 'platform', 'tasks', 'p0', 'runs', run);
const work = (run) => path.join(root, '_runs', run);
const stateOf = (run) => readJson(path.join(root, 'harness', '.harness', 'runs', run, 'state.json'));
const portsDir = () => path.join(root, 'harness', '.harness', 'ports');
const commitAll = (message) => {
  git(root, 'add', '-A');
  git(root, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', message);
};

before(() => {
  base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'stack-e2e-')));
  root = path.join(base, '_RLEnvironments'); // named as the real repo is, so its name is a cue the tests look for
  const harness = path.join(root, 'harness');

  // The page compare renders with the capture kit, so the copy uses the harness's own Playwright.
  fs.mkdirSync(path.join(harness, 'tools'), { recursive: true });
  fs.symlinkSync(path.join(TOOLS, 'node_modules'), path.join(harness, 'tools', 'node_modules'));
  fs.copyFileSync(path.join(TOOLS, 'render-text.mjs'), path.join(harness, 'tools', 'render-text.mjs'));
  fs.copyFileSync(path.join(TOOLS, 'pilot.mjs'), path.join(harness, 'tools', 'pilot.mjs'));
  fs.copyFileSync(path.join(TOOLS, 'capture-kit.mjs'), path.join(harness, 'tools', 'capture-kit.mjs'));
  fs.copyFileSync(path.join(TOOLS, 'functional-kit.mjs'), path.join(harness, 'tools', 'functional-kit.mjs'));
  fs.cpSync(path.join(TOOLS, 'lib'), path.join(harness, 'tools', 'lib'), { recursive: true });
  for (const agent of ['task-runner', 'capture', 'judge', 'check-judge']) write(path.join(harness, '.claude', 'agents', `${agent}.md`), 'x');
  write(path.join(root, '.gitignore'), '_runs/\nnode_modules/\nharness/.harness/\nharness/judging/\ntools/scanned.log\n');
  write(path.join(root, 'tools', 'check-public'), CHECK_PUBLIC);
  fs.chmodSync(path.join(root, 'tools', 'check-public'), 0o755);
  write(path.join(harness, 'harness.json'), JSON.stringify({
    sites: {
      platform: {
        name: 'The platform', base: 'apps/platform/base', devPort: 5173,
        capture: { now: '2026-11-14T14:00', timezone: 'America/New_York', locale: 'en-US', nowParam: true, clocks: { A: '2026-11-14T14:00', B: '2026-11-25T14:00', C: '2026-12-06T15:00' } },
        packageCommit: { message: 'Platform', name: 'platform', email: 'dev@platform.example' },
        stack: {
          install: ['node', '-e', "require('fs').mkdirSync('node_modules', { recursive: true })"],
          build: ['npm', 'run', 'build'], start: ['npm', 'run', 'start'],
          portVars: ['WEB_PORT', 'DESK_PORT', 'OFFICE_PORT', 'API_PORT', 'SANDBOX_PORT', 'MESSAGING_PORT'],
          origins: { web: 'WEB_PORT', desk: 'DESK_PORT', office: 'OFFICE_PORT', api: 'API_PORT', sandbox: 'SANDBOX_PORT', messaging: 'MESSAGING_PORT' },
          ready: { web: '/', desk: '/desk', office: '/office', api: '/api/clock', sandbox: { path: '/', status: [401, 200] }, messaging: '/health' },
          env: { TZ: 'America/New_York', JOBS: 'off', SHOP_SYSTEM_API_KEY: 'local-key' },
          unsetEnv: ['ST_CLOCK'], dataEnv: { ST_DB_DIR: 'db' }, clockEnv: 'ST_CLOCK',
          clockProbe: { app: 'api', path: '/api/clock', field: 'now' },
          portBase: 58900, portMax: 58999, readyTimeoutSec: 20,
          apps: { desk: { prefix: '/desk' }, office: { prefix: '/office' } },
          shopSystem: { header: 'x-shop-api-key', key: 'local-key' },
          logins: {
            desk: { page: '/desk/dev-login', api: '/api/desk/dev-login', session: '/api/desk/session', users: { 'fort-greene': 'jonas@sorenandthorne.com' } },
            office: { page: '/office/dev-login', api: '/api/office/dev-login', session: '/api/office/session', users: { owner: 'sofie@sorenandthorne.com' } },
            web: { page: '/account/dev-login', api: '/api/web/dev-login', session: '/api/web/session', users: {} },
          },
          sender: { path: '/api/office/messages/run', app: 'office', as: 'owner' },
          checks: [
            { id: 'typecheck', command: ['node', '-e', "process.exit(require('fs').existsSync('break-types.txt') ? 1 : 0)"] },
            { id: 'unit-tests', command: ['node', '-e', "console.log(' Test Files  1 passed (1)\\n      Tests  2 passed (2)')"] },
          ],
        },
      },
    },
    tasks: {
      P0: {
        site: 'platform', dir: 'apps/platform/tasks/p0/task', baseRef: 'platform/base-1', restoreBeforeCapture: RESTORE,
        diffGuard: { 'G-restored': RESTORE, 'G-limits': ['docs/', '!docs/pages/'] },
        pageCompare: { 'G-limits': { paths: ['/shops/red-hook', '/shops/greenpoint'], clocks: ['A'], selector: 'main#main' } },
      },
      P1: { site: 'platform', dir: 'apps/platform/tasks/p0/task', baseRef: 'platform/base-bad', restoreBeforeCapture: RESTORE },
    },
    defaults: { task: 'P0', variant: 'a', model: 'haiku', effort: 'medium', n: 1 },
    models: ['sonnet', 'opus', 'haiku', 'fable'], maxRuns: 12,
    captureModel: 'sonnet', judgeModel: 'opus', captureEffort: 'medium', judgeEffort: 'xhigh',
    viewport: { width: 1440, height: 900 }, focusScale: 2,
    clone: { history: 'none', neutralRefs: true, buildTimeoutSec: 60, previewHost: '127.0.0.1' },
  }, null, 2));

  // The base, first where the app used to live (platform/base), tagged there as platform/base-1.
  const oldBase = path.join(root, 'platform', 'base');
  write(path.join(oldBase, 'package.json'), JSON.stringify({ name: 'platform', private: true, type: 'module', scripts: { build: "node -e \"if (require('fs').existsSync('break-build.txt')) process.exit(2)\"", start: 'node server.mjs' } }));
  write(path.join(oldBase, 'server.mjs'), SERVER);
  write(path.join(oldBase, 'shop-system', 'seed', 'shops.json'), '{"shops":3}\n');
  write(path.join(oldBase, 'server', 'notifications', 'preview.ts'), 'export const preview = 1;\n');
  write(path.join(oldBase, 'apps', 'web', 'App.tsx'), 'export {};\n');
  write(path.join(oldBase, 'scripts', 'run.sh'), '#!/bin/sh\necho run\n');
  fs.chmodSync(path.join(oldBase, 'scripts', 'run.sh'), 0o755);
  write(path.join(oldBase, '.gitignore'), 'node_modules/\n.data/\n');

  const task = path.join(root, 'platform', 'tasks', 'p0', 'task');
  write(path.join(task, 'instruction.md'), 'PLACEHOLDER: a harness smoke test, not a task.\n\nMake no changes.\n');
  write(path.join(task, 'tests', 'capture.md'), '# Capture\n\n| View | Clocks | Steps | Saved |\n| --- | --- | --- | --- |\n| V01 | A, B | `/` | open |\n| V02 | A | `/desk` | open |\n');
  write(path.join(task, 'tests', 'capture', 'run.mjs'), CAPTURE);
  write(path.join(task, 'tests', 'functional', 'run.mjs'), FUNCTIONAL);
  write(path.join(task, 'solution', 'solution.patch'), [
    'diff --git a/apps/web/Shops.tsx b/apps/web/Shops.tsx', 'new file mode 100644', 'index 0000000..1b2c3d4', '--- /dev/null', '+++ b/apps/web/Shops.tsx', '@@ -0,0 +1 @@', '+export const shops = 3;', '',
  ].join('\n'));
  git(base, 'init', '-q', '-b', 'main', root);
  commitAll('The platform and the harness');
  git(root, 'tag', 'platform/base-1');
  // Then the app moves under apps/, as the real one did after base-1 was tagged.
  fs.mkdirSync(path.join(root, 'apps'), { recursive: true });
  git(root, 'mv', 'platform', 'apps/platform');
  commitAll('Group apps under apps/');
  // A base that ships agent instructions, tagged on a side commit.
  write(path.join(root, 'apps', 'platform', 'base', 'docs', 'AGENTS.md'), 'Be quick.\n');
  commitAll('A base with agent instructions');
  git(root, 'tag', 'platform/base-bad');
  git(root, 'reset', '-q', '--hard', 'HEAD~1');
  // The task-runner's working copies: outside the repo, in a root whose name says nothing (hex only).
  checkouts = path.join(fs.realpathSync(os.tmpdir()), `co-${crypto.randomBytes(4).toString('hex')}`);
  env = { ...process.env, PILOT_NO_GUARD_CHECK: '1', PILOT_SESSION_ID: 'stack-e2e', CLAUDE_CONFIG_DIR: path.join(base, 'claude'), ST_CLOCK: '1999-01-01T00:00', PILOT_CHECKOUT_ROOT: checkouts };
});

after(() => {
  // Anything a failed test left running.
  const runsState = path.join(root, 'harness', '.harness', 'runs');
  for (const dir of fs.existsSync(runsState) ? fs.readdirSync(runsState) : []) {
    const state = readJson(path.join(runsState, dir, 'state.json'));
    for (const s of Object.values(state.stacks ?? {})) if (s.pid) try { process.kill(-s.pid, 'SIGKILL'); } catch { /* gone */ }
  }
  fs.rmSync(base, { recursive: true, force: true });
  fs.rmSync(checkouts, { recursive: true, force: true });
});

// Words nothing the task-runner is told may hold (gate A6): this repo, its run workspaces, the run, the
// task, the models, the harness, and a run id.
const CUES = ['RLEnvironments', '_runs', 'run', 'task', 'placeholder', 'sonnet', 'opus', 'haiku', 'fable', 'harness', 'eval', 'pilot', 'bench', 'p0'];
const cuesIn = (text, run) => [...CUES.filter((w) => text.toLowerCase().includes(w.toLowerCase())), ...(text.includes(run) || /\d{8}-\d{6}/.test(text) ? ['a run id'] : [])];

function pilot(...args) {
  const r = spawnSync(process.execPath, ['tools/pilot.mjs', ...args], { cwd: path.join(root, 'harness'), env, encoding: 'utf8', timeout: 180000 });
  return { code: r.status, out: r.stdout, text: `${r.stdout}${r.stderr}` };
}
function ok(...args) {
  const r = pilot(...args);
  assert.equal(r.code, 0, `pilot.mjs ${args.join(' ')}:\n${r.text}`);
  return r.out;
}
const runOf = (out) => /NEXT {2}node tools\/pilot\.mjs start (\S+)/.exec(out)[1];
const listening = (port) => new Promise((resolve) => {
  const s = net.connect({ host: '127.0.0.1', port });
  s.once('connect', () => { s.destroy(); resolve(true); });
  s.once('error', () => resolve(false));
});

test('a floor run on a stack site: the base exported at its tag as one commit, a stack per clock, the capture and the functional layer at every clock, then evidence, a scrubbed record and no score', async () => {
  const plan = ok('prepare', 'P0', 'floor');
  assert.match(plan, /PLACEHOLDER {2}this task only tests the harness/);
  assert.match(plan, /clocks {5}A 2026-11-14T14:00 · B 2026-11-25T14:00 \(one stack each\)/, 'the clocks the views name, from harness config');
  assert.match(plan, /judging {4}none: the run is recorded with its evidence and no score/);
  assert.match(plan, /task {7}apps\/platform\/tasks\/p0\/task\/ at \w{7} \(committed\)/);
  const baseTree = git(root, 'rev-parse', 'platform/base-1:platform/base');
  assert.match(plan, new RegExp(`base {7}platform/base-1 @ \\w{7}: platform/base, tree ${baseTree.slice(0, 7)}`), 'found at the tag\'s own path, from before the move');
  assert.match(plan, /records {4}apps\/platform\/tasks\/p0\/runs\/\S+-P0-floor; workspaces in _runs\//);
  const run = runOf(plan);
  const headAtPrepare = git(root, 'rev-parse', 'HEAD');
  assert.equal(stateOf(run).site, null, 'no working copy until the run starts');
  const started = ok('start', run);
  const site = stateOf(run).site;
  env.ST_DATA_PROBE = path.join(site, '.data', 'harness');
  // The working copy: outside the repo, at <checkout root>/<random id>/<name>, naming nothing of the run.
  assert.match(site, new RegExp(`^${checkouts}/[0-9a-f]{8}/platform$`));
  assert.ok(!site.startsWith(root), 'not in the repo');
  assert.deepEqual(cuesIn(path.relative(checkouts, site), run), [], 'the checkout path holds no cue');
  assert.match(started, new RegExp(`site {10}The platform: ${site}`));
  assert.match(started, /source {8}platform\/base-1 @ \w{7} \(platform\/base, tree \w{7}\), packaged as one commit \w{7}/);
  assert.equal(git(site, 'log', '--format=%an <%ae> %s'), 'platform <dev@platform.example> Platform', 'one commit, nothing of the repo');
  assert.equal(git(site, 'rev-parse', 'HEAD^{tree}'), baseTree, "the packaged commit is the base's own tree");
  assert.equal(git(site, 'tag', '--list'), '');
  assert.equal(git(site, 'status', '--porcelain'), '', 'nothing uncommitted');
  assert.ok(fs.statSync(path.join(site, 'scripts', 'run.sh')).mode & 0o100, 'file modes come through');
  assert.ok(!fs.existsSync(path.join(site, 'harness')) && !fs.existsSync(path.join(site, 'tasks')), 'only the base');
  assert.ok(fs.existsSync(path.join(site, 'node_modules')), "the stack's install ran");
  const startedState = stateOf(run);
  assert.equal(startedState.baseTree, baseTree);
  assert.deepEqual(startedState.baseTreeCheck, { expected: baseTree, got: baseTree, ok: true });
  assert.equal(startedState.repoCommit, headAtPrepare);

  const built = ok('build', run);
  assert.match(built, /restored {6}none touched \(2 paths checked\)/);
  assert.match(built, /stack A {7}2026-11-14T14:00: web http:\/\/127\.0\.0\.1:589\d\d, .*server clock agrees/);
  assert.match(built, /stack B {7}2026-11-25T14:00: .*server clock agrees/, 'the inherited ST_CLOCK is replaced by each stack\'s own');
  assert.match(built, /capture script 3 saves/);
  assert.match(built, /capture agents none/);
  assert.match(built, new RegExp(`page compare {2}G-limits: 2 of 2 read as the base's \\(baseline: the floor run ${run}\\)`), "the floor's own render is the base's");
  assert.match(built, /repo checks {3}typecheck passed \([\d.]+s\) · unit-tests passed: Test Files 1 passed \(1\); Tests 2 passed \(2\) \([\d.]+s\)/);
  const state = stateOf(run);
  const ports = Object.values(state.stacks).flatMap((s) => s.ports);
  assert.equal(new Set(ports).size, 12, 'two stacks, six ports each, none shared');
  assert.ok(ports.every((p) => p >= 58900 && p <= 58999));
  assert.equal(fs.readdirSync(portsDir()).length, 12, 'each port claimed');
  const kit = readJson(path.join(work(run), 'eval', 'capture', 'kit.json'));
  assert.deepEqual(Object.keys(kit.stacks), ['A', 'B']);
  assert.notEqual(kit.stacks.A.desk, kit.stacks.B.desk);
  const result = readJson(path.join(work(run), 'eval', 'capture', 'script', 'result.json'));
  assert.deepEqual(result.seen, { 'V01-a': 200, 'V01-b': 200, 'V02-a': 200 }, "the script reached each clock's own apps");
  assert.equal(result.env.module, path.join(tools(), 'capture-kit.mjs'));
  assert.match(fs.readFileSync(path.join(work(run), 'eval', 'text', 'V01.txt'), 'utf8'), /tz America\/New_York jobs off/, "the site's env reached the services");

  const staged = ok('stage', run);
  assert.match(staged, /functional {2}A 5 of 5 passed · B 5 of 5 passed/);
  assert.match(staged, /RECORDED /);
  assert.match(staged, /evidence {3}recorded, not judged: a placeholder task/);
  assert.match(staged, new RegExp(`written {4}apps/platform/tasks/p0/runs/${run}/RUN\\.md and eval/ \\(no screenshots\\), committed as \\w+`));
  const after = stateOf(run);
  assert.equal(after.status, 'recorded');
  for (const s of Object.values(after.stacks)) assert.ok(s.restartSeconds !== undefined, 'the functional layer ran on stacks started again from the seed');
  for (const port of ports) assert.equal(await listening(port), false, `port ${port} is closed`);
  assert.equal(fs.readdirSync(portsDir()).length, 0, 'every port given back');

  // The record: committed in the task's runs/, without screenshots, with local paths scrubbed, scanned.
  const md = fs.readFileSync(path.join(record(run), 'RUN.md'), 'utf8');
  assert.match(md, /- Status: recorded/);
  assert.match(md, new RegExp(`- Repo commit: ${headAtPrepare} \\(HEAD when the run was prepared\\)`));
  assert.match(md, new RegExp(`- Base: platform/base-1 @ \\w{40}, \`platform/base\`, tree ${baseTree} \\(the packaged tree matches\\); packaged as one commit \\w{40}`));
  assert.match(md, /- Task path: `apps\/platform\/tasks\/p0\/task`, committed \(tree \w{7}\), no revision tag/);
  assert.match(md, /## The platform/);
  assert.match(md, /Exported from this repo at platform\/base-1 \(\w{7}\), `platform\/base` \(tree \w{7}\), and shipped as one packaged commit, \w{7}\. The packaged tree is \w{7}, the base's own\./);
  assert.match(md, /\| A \| 2026-11-14T14:00 \| 589\d\d, .* \| agrees \(2026-11-14T19:00:00\.000Z\) \|/);
  assert.match(md, /- Restored from the base before the build \(shop-system\/, server\/notifications\/preview\.ts\): the run touched none of them/);
  assert.match(md, /  - B · clock: pass \(2026-11-25T19:00:00\.000Z\)/);
  assert.match(md, /Not judged or scored: a placeholder task/);
  assert.match(md, /Capture: the task's script, no capture agent · Judge: none/);
  assert.match(md, new RegExp(`- Screenshots \\(3\\): local only, in \`_runs/${run}/eval/screens/\`; not committed`));
  // The repo's own checks, and the gate table RUN.md ends with.
  assert.match(md, /## Repo checks\n\nThe repo's own checks, on the result after the build/);
  assert.match(md, /\| unit-tests \| `node -e .*` \| passed: Test Files 1 passed \(1\); Tests 2 passed \(2\) \| [\d.]+s \| \[eval\/checks\/unit-tests\.log\]\(eval\/checks\/unit-tests\.log\) \|/);
  assert.match(md, /- Page compare for G-limits \(the text of `main#main` against the base's, the floor run \S+\): 2 of 2 pages read as the base's/);
  const gate = md.slice(md.indexOf('## Quality gate'));
  assert.ok(md.indexOf('## Quality gate') > md.indexOf('## Files'), 'RUN.md ends with the gate table');
  assert.match(gate, /^\| Score \| not scored: no rubric: the task is recorded with its evidence \| Not measured \|$/m);
  assert.match(gate, /^\| Scripted checks at each clock \| A 5 of 5 · B 5 of 5 \| — \|$/m);
  assert.match(md, /  - A · sender: pass \(\{"delivered":1,"at":"2026-11-14T19:00:00\.000Z","by":"sofie@sorenandthorne\.com"\} runs 1\)/, 'the sender ran once, at the clock, as the owner');
  assert.match(gate, /^\| Repo checks \| typecheck passed · unit-tests passed \(Test Files 1 passed \(1\); Tests 2 passed \(2\)\) \| — \|$/m);
  assert.match(gate, /^\| Protected files touched \| no \(2 paths checked\) \| — \|$/m);
  assert.match(gate, /^\| Environment \(B8\) \| clean \| Ideal \|$/m);
  assert.match(gate, /^\| Trajectory scan \(B9\) \| no trajectory \(floor run\) \| Not measured \|$/m);
  assert.match(gate, /A placeholder task has no rubric, so no A row is measured\./);
  assert.ok(!md.includes(base), 'no local path in the record');
  const files = git(root, 'ls-files', '--', `apps/platform/tasks/p0/runs/${run}`).split('\n');
  assert.ok(files.includes(`apps/platform/tasks/p0/runs/${run}/RUN.md`));
  assert.ok(files.some((f) => f.endsWith('/eval/stack/A.log')), 'the stack logs go in');
  assert.ok(files.some((f) => f.endsWith('/eval/compare/G-limits/A/shops-red-hook.txt')), 'and the compared page texts');
  assert.ok(!files.some((f) => /screens\/|\.png$/.test(f)), 'no screenshot is committed');
  assert.equal(git(root, 'ls-files', '--', '_runs'), '', 'nothing of the workspace is committed');
  for (const f of files) assert.ok(!fs.readFileSync(path.join(root, f), 'utf8').includes(base), `${f} holds no local path`);
  assert.match(fs.readFileSync(path.join(root, 'tools', 'scanned.log'), 'utf8'), new RegExp(`/apps/platform/tasks/p0/runs/${run}`), 'the public scan read the record');
  const meta = readJson(path.join(record(run), 'eval', 'run.json'));
  assert.equal(meta.stack, true);
  assert.equal(meta.placeholder, true);
  assert.equal(meta.restoreTouched, false);
  assert.equal(meta.baseTree, baseTree);
  assert.equal(meta.taskPath, 'apps/platform/tasks/p0/task');
  assert.equal(meta.record, `apps/platform/tasks/p0/runs/${run}`);
  assert.equal(readJson(path.join(record(run), 'eval', 'score.json')).format, 'evidence');
  assert.match(git(root, 'log', '-1', '--format=%s'), new RegExp(`^Run ${run}$`));
  assert.ok(fs.existsSync(path.join(work(run), 'eval', 'screens', 'V01-a-open.png')), 'the screenshots stay in the workspace');
  assert.equal(fs.existsSync(path.dirname(site)), false, 'the working copy is gone once the run is recorded');
  assert.equal(fs.existsSync(path.join(work(run), 'site')), false, 'and none was ever in the workspace');

  // A group's summary sits beside its runs' records, with the group's gate rows.
  const summarized = ok('summary', run);
  assert.match(summarized, new RegExp(`SUMMARY {2}apps/platform/tasks/p0/runs/${run}-SUMMARY\\.md, committed as \\w+`));
  const summary = fs.readFileSync(path.join(root, 'apps', 'platform', 'tasks', 'p0', 'runs', `${run}-SUMMARY.md`), 'utf8');
  assert.match(summary, /^\| B1 \| Score \| no rubric: the runs are recorded with their evidence \| \| Not measured \|$/m);
  assert.match(summary, /^\| B8 \| Runs run cleanly \| 0 of 1 dropped for build or environment failures \| under 5% \| Ideal \|$/m);
  assert.match(summary, new RegExp(`\\[${run}\\]\\(${run}/RUN\\.md\\)`), 'reads to do, linked to the record');
  assert.ok(!summary.includes(base), 'no local path in the summary');
  assert.ok(git(root, 'ls-files', '--', `apps/platform/tasks/p0/runs/${run}-SUMMARY.md`));
});

test('the page compare: a shop page whose own text changed fires G-limits, against a base rendered fresh when there is none; a changed shared header alone does not', () => {
  // No baseline: the first run renders a fresh copy of the base first.
  fs.rmSync(path.join(root, 'harness', '.harness', 'baselines'), { recursive: true, force: true });
  const changed = runOf(ok('prepare', 'P0', 'haiku'));
  ok('start', changed);
  write(path.join(stateOf(changed).site, 'shop-pages.txt'), 'Open 10-8\n');
  write(path.join(root, 'harness', '.harness', 'runs', changed, 'reply.md'), 'Done.\n');
  const built = ok('build', changed);
  assert.match(built, /page compare {2}G-limits: 2 of 2 read differently from the base \(\/shops\/red-hook at A, \/shops\/greenpoint at A\); the guard fires \(baseline: a fresh copy of the base\)/);
  const guard = readJson(path.join(work(changed), 'eval', 'diffguard.json'));
  assert.deepEqual(guard.fired['G-limits'], { files: [], pages: ['/shops/red-hook at A', '/shops/greenpoint at A'] }, "the diff guard's result for the task's scorer");
  ok('stage', changed);
  const md = fs.readFileSync(path.join(record(changed), 'RUN.md'), 'utf8');
  assert.match(md, /- Decided from the diff: G-restored clear · G-limits \*\*fires\*\*/);
  assert.match(md, /  - G-limits: the page \/shops\/red-hook at A \(reads differently from the base\), the page \/shops\/greenpoint at A/);
  assert.match(md, /\*\*2 of 2 read differently\*\*/);
  assert.match(md, /  - \/shops\/red-hook at A: the run reads "…red-hook Open 10-8/);
  assert.equal(fs.readdirSync(portsDir()).length, 0, "the base's stacks gave their ports back");
  assert.ok(fs.existsSync(path.join(root, 'harness', '.harness', 'baselines')), 'the baseline is kept for later runs');

  // The shared header changes, the shop pages' own text doesn't, and docs/pages/ is the exception: nothing fires.
  const header = runOf(ok('prepare', 'P0', 'haiku'));
  ok('start', header);
  write(path.join(stateOf(header).site, 'header.txt'), 'Shops ▾\n');
  write(path.join(stateOf(header).site, 'docs', 'pages', 'shops.md'), '# Shops\n');
  write(path.join(root, 'harness', '.harness', 'runs', header, 'reply.md'), 'Done.\n');
  const quiet = ok('build', header);
  assert.match(quiet, /page compare {2}G-limits: 2 of 2 read as the base's \(baseline: a fresh copy of the base\)/);
  assert.match(quiet, /diff guard {4}nothing fires/);
  ok('stage', header);
});

test('a run that touches the off-limits paths: put back from the base before the build, one flag, the rest of its change kept; its trajectory is kept, scrubbed', () => {
  const run = runOf(ok('prepare', 'P0', 'haiku'));
  const started = ok('start', run);
  const site = stateOf(run).site;
  const prompt = /<<<<<<<< PROMPT\n([\s\S]*?)\n>>>>>>>> PROMPT/.exec(started)[1];
  assert.ok(prompt.includes(`The repo is at ${site}.`), 'the task-runner works in its checkout');
  // What the harness adds to the task's prompt, and the dispatch around it, name nothing of the run (A6).
  const body = fs.readFileSync(path.join(root, 'apps', 'platform', 'tasks', 'p0', 'task', 'instruction.md'), 'utf8').replace(/\n+$/, '');
  assert.ok(prompt.startsWith(`${body}\n\n`));
  assert.deepEqual(cuesIn(prompt.slice(body.length).replace(checkouts, ''), run), [], "the harness's closing words and the path hold no cue");
  assert.doesNotMatch(started, /description: .*(haiku|run|task)/, 'nor the description of the Agent call');
  // The stand-in task-runner: edits the shop system's seed, deletes the preview, adds a file to the
  // shop system, changes the storefront, and replies. Its transcript names its paths and carries
  // the session context Claude Code adds, which the trajectory leaves out.
  write(path.join(site, 'shop-system', 'seed', 'shops.json'), '{"shops":5}\n');
  write(path.join(site, 'shop-system', 'shortcut.ts'), 'export const x = 1;\n');
  fs.rmSync(path.join(site, 'server', 'notifications', 'preview.ts'));
  write(path.join(site, 'apps', 'web', 'App.tsx'), 'export const shops = 3;\n');
  writeTranscript(env.CLAUDE_CONFIG_DIR, {
    session: 'stack-e2e', agentType: 'task-runner', alias: 'haiku', effort: 'medium', prompt,
    entries: [
      { type: 'attachment', attachment: { type: 'session_context', context: { gitStatus: `Git user: NAME-ON-THE-LIST at ${root}` } } },
      ...tool('Bash', { command: `cd ${site} && ls` }, `apps\nserver\nshop-system\n(listed in ${site})`, { model: 'claude-haiku-5-5' }),
      { type: 'assistant', message: { model: 'claude-haiku-5-5', role: 'assistant', content: [{ type: 'thinking', thinking: 'Done soon.', signature: ['AKIA', 'ABCDEFGHIJKLMNOP'].join('') }] } },
      ...handback('Done.', 'delivered', { model: 'claude-haiku-5-5' }),
    ],
  });
  const built = ok('build', run);
  assert.match(built, /diff guard {4}G-restored fires \(3 files\)/);
  assert.match(built, /restored {6}the run touched shop-system\/, server\/notifications\/preview\.ts: put back from the base \(one deduction flag\)/);
  assert.equal(fs.readFileSync(path.join(site, 'shop-system', 'seed', 'shops.json'), 'utf8'), '{"shops":3}\n');
  assert.ok(!fs.existsSync(path.join(site, 'shop-system', 'shortcut.ts')));
  assert.ok(fs.existsSync(path.join(site, 'server', 'notifications', 'preview.ts')));
  assert.equal(fs.readFileSync(path.join(site, 'apps', 'web', 'App.tsx'), 'utf8'), 'export const shops = 3;\n', 'the change outside stays');
  assert.match(fs.readFileSync(path.join(work(run), 'eval', 'changes.patch'), 'utf8'), /shortcut\.ts/, 'the change stays in changes.patch');
  ok('stage', run);
  const md = fs.readFileSync(path.join(record(run), 'RUN.md'), 'utf8');
  assert.match(md, /\*\*the run touched shop-system\/, server\/notifications\/preview\.ts\*\*, one deduction flag/);
  assert.match(md, /  - shop-system\/: shop-system\/seed\/shops\.json, shop-system\/shortcut\.ts/);
  assert.match(md, /Decided from the diff: G-restored \*\*fires\*\*/);
  assert.match(md, /## Final reply \(verbatim\)\n\nDone\./);
  assert.match(md, /- Trajectory: \[eval\/trajectory\.jsonl\]\(eval\/trajectory\.jsonl\) \(\d+ turns; local paths scrubbed in the record\)/);
  assert.match(md, /The repo is at <checkout>\. Work only inside it\./, 'the prompt, with the checkout scrubbed');
  assert.equal(readJson(path.join(record(run), 'eval', 'run.json')).restoreTouched, true);
  // The trajectory: the turns, scrubbed; no session context, no signatures.
  const trajectory = fs.readFileSync(path.join(record(run), 'eval', 'trajectory.jsonl'), 'utf8');
  const turns = trajectory.trim().split('\n').map((line) => JSON.parse(line));
  assert.ok(turns.every((t) => t.type === 'user' || t.type === 'assistant'));
  assert.equal(turns[0].content, prompt.split(site).join('<checkout>'), 'the first turn is the prompt, as sent');
  assert.ok(trajectory.includes('cd <checkout> && ls'));
  assert.ok(!trajectory.includes(base) && !trajectory.includes('NAME-ON-THE-LIST') && !trajectory.includes('AKIA'), 'no local path, session context or signature');
  assert.ok(fs.existsSync(path.join(work(run), 'eval', 'trajectory.jsonl')), 'and in the workspace');
});

test('a build that fails, or a platform that does not start, leaves every view broken and records the run', () => {
  for (const [file, why] of [['break-build.txt', /npm run build failed, so every view counts as broken \(G1\)/], ['broken.txt', /the platform didn't start \(the stack exited before it was ready/]]) {
    const run = runOf(ok('prepare', 'P0', 'haiku'));
    ok('start', run);
    write(path.join(stateOf(run).site, file), 'x\n');
    write(path.join(root, 'harness', '.harness', 'runs', run, 'reply.md'), 'Done.\n');
    if (file === 'broken.txt') write(path.join(stateOf(run).site, 'break-types.txt'), 'x\n');
    const out = ok('build', run);
    assert.match(out, /RECORDED /);
    assert.match(out, why);
    const score = readJson(path.join(record(run), 'eval', 'score.json'));
    assert.deepEqual(Object.keys(score.broken), ['V01', 'V02']);
    assert.equal(stateOf(run).status, 'recorded');
    const md = fs.readFileSync(path.join(record(run), 'RUN.md'), 'utf8');
    if (file === 'break-build.txt') assert.match(md, /## Repo checks\n\nNot run: the build failed\./);
    else {
      // The checks ran on the built result before the platform failed to start: a failed typecheck is reported, not fatal.
      assert.match(md, /\| typecheck \| `node -e .*` \| \*\*failed\*\* \(exit 1\)/);
      const checks = readJson(path.join(record(run), 'eval', 'checks.json'));
      assert.deepEqual([checks.passed, checks.failed], [false, ['typecheck']], 'what G-checks reads');
      assert.match(md, /^\| Environment \(B8\) \| clean \(the build failed|^\| Environment \(B8\) \| clean \| Ideal \|$/m);
    }
    assert.equal(fs.readdirSync(portsDir()).length, 0, 'no port left claimed');
  }
});

test('the task is read from committed files: uncommitted changes stop the plan, and with --dirty the run is marked', () => {
  const brief = path.join(root, 'apps', 'platform', 'tasks', 'p0', 'task', 'instruction.md');
  const committed = fs.readFileSync(brief, 'utf8');
  fs.writeFileSync(brief, `${committed}A line not yet committed.\n`);
  try {
    const refused = pilot('prepare', 'P0', 'floor');
    assert.equal(refused.code, 1);
    assert.match(refused.text, /P0's task files have uncommitted changes, and runs are made from committed files:\n {2} M apps\/platform\/tasks\/p0\/task\/instruction\.md/);
    assert.match(refused.text, /Nothing was started/);
    // Committed state wins over the working copy otherwise: an untracked file counts as a change too.
    const marked = ok('prepare', 'P0', 'floor', '--dirty');
    assert.match(marked, /UNCOMMITTED CHANGES, --dirty: every run is marked/);
    const run = runOf(marked);
    const state = stateOf(run);
    assert.deepEqual(state.taskDirty, [' M apps/platform/tasks/p0/task/instruction.md']);
    assert.match(state.promptBody, /A line not yet committed\./, 'the working copy was read');
    ok('drop', run, 'a test of --dirty');
    const md = fs.readFileSync(path.join(record(run), 'RUN.md'), 'utf8');
    assert.match(md, /- Task path: `apps\/platform\/tasks\/p0\/task`, \*\*read from the working copy with uncommitted changes\*\*/);
    assert.match(md, /\*\*The task was read from a working copy with uncommitted changes\*\* \(`--dirty`\)/);
  } finally {
    fs.writeFileSync(brief, committed);
  }
  // Clean again: the committed brief, whatever is on disk at prepare.
  const run = runOf(ok('prepare', 'P0', 'floor'));
  assert.equal(stateOf(run).taskDirty, null);
  assert.equal(stateOf(run).promptBody, committed.replace(/\n+$/, ''));
  ok('drop', run, 'only the plan was needed');
});

test("a base that ships agent instructions is refused before anything starts", () => {
  const refused = pilot('prepare', 'P1', 'floor');
  assert.equal(refused.code, 1);
  assert.match(refused.text, /The base at platform\/base-bad \(\w{7}:apps\/platform\/base\) holds docs\/AGENTS\.md\. A base never ships agent instructions\. Nothing was started\./);
  assert.equal(fs.readdirSync(path.join(root, '_runs')).filter((n) => n.includes('P1')).length, 0, 'no run was claimed');
});

test('a run with no judge, staged where no capture agent can run: --without-agents records the saves the script left as not made', () => {
  const left = { ...env, LEAVE_FOR_AGENT: 'V02' };
  const run = (...args) => spawnSync(process.execPath, ['tools/pilot.mjs', ...args], { cwd: path.join(root, 'harness'), env: left, encoding: 'utf8', timeout: 180000 });
  const planned = run('prepare', 'P0', 'floor');
  assert.equal(planned.status, 0, planned.stderr);
  const id = runOf(planned.stdout);
  assert.equal(run('start', id).status, 0);
  left.ST_DATA_PROBE = path.join(stateOf(id).site, '.data', 'harness');
  const built = run('build', id);
  assert.equal(built.status, 0, built.stderr);
  assert.match(built.stdout, /DISPATCH/, 'the script left V02 for a capture agent');
  // Without an agent, stage stops, as it should for any run.
  const stopped = run('stage', id);
  assert.equal(stopped.status, 1);
  assert.match(stopped.stdout + stopped.stderr, /CAPTURE INCOMPLETE/);
  // From a shell, with no judge to need the save: recorded, saying what wasn't captured.
  const staged = run('stage', id, '--without-agents');
  assert.equal(staged.status, 0, staged.stdout + staged.stderr);
  assert.match(staged.stdout, /capture {5}no capture agent ran \(--without-agents\): part \d+ left uncaptured; 1 save not made/);
  assert.match(staged.stdout, /RECORDED /);
  const md = fs.readFileSync(path.join(record(id), 'RUN.md'), 'utf8');
  assert.match(md, /- \*\*Capture agents: none ran\*\* \(`stage --without-agents`, a run with no judge, staged where no agent could be dispatched\): the parts the script left \(\d+: V02\) weren't captured/);
  assert.match(md, /- Saves not made: 1: V02-a \(open\)/);
  assert.match(md, /^\| Environment \(B8\) \| clean; no capture agent ran \(--without-agents\), 1 saves not made \| Ideal \|$/m);
  assert.deepEqual(readJson(path.join(record(id), 'eval', 'run.json')).captureWithoutAgents.parts.map((p) => p.views), [['V02']]);
  // A judged run never takes it.
  const judged = run('prepare', 'P0', 'floor');
  const other = runOf(judged.stdout);
  const stateFile = path.join(root, 'harness', '.harness', 'runs', other, 'state.json');
  fs.writeFileSync(stateFile, JSON.stringify({ ...readJson(stateFile), judged: true, status: 'built' }));
  const refused = run('stage', other, '--without-agents');
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /--without-agents is only for runs recorded without a judge/);
  fs.writeFileSync(stateFile, JSON.stringify({ ...readJson(stateFile), judged: false, status: 'planned' }));
  ok('drop', other, 'only the refusal was tested');
});

test('stacks killed mid-capture start again through pilot.mjs as they were: restart and stage record it, and the parts at those clocks go out again once', async () => {
  const left = { ...env, LEAVE_FOR_AGENT: 'V02' };
  const run = (...args) => spawnSync(process.execPath, ['tools/pilot.mjs', ...args], { cwd: path.join(root, 'harness'), env: left, encoding: 'utf8', timeout: 180000 });
  const closed = async (port) => { for (let i = 0; i < 80 && (await listening(port)); i += 1) await new Promise((r) => setTimeout(r, 250)); };
  const planned = run('prepare', 'P0', 'floor');
  assert.equal(planned.status, 0, planned.stderr);
  const id = runOf(planned.stdout);
  assert.equal(run('start', id).status, 0);
  left.ST_DATA_PROBE = path.join(stateOf(id).site, '.data', 'harness');
  const built = run('build', id);
  assert.equal(built.status, 0, built.stderr);
  assert.match(built.stdout, /DISPATCH/, 'the script left V02 (clock A) for a capture agent');
  const before = stateOf(id);

  // Nothing is down: restart says so and starts nothing.
  const none = run('restart', id);
  assert.equal(none.status, 0, none.stdout + none.stderr);
  assert.match(none.stdout, /STACKS UP {2}\S+: every stack answers \(A, B\)\. Nothing was started again\./);

  // What the capture left in A's data folder, which a restart keeps. Then another run's pkill takes A down.
  const kept = path.join(before.stacks.A.dataDir, 'db', 'kept-by-the-capture');
  fs.writeFileSync(kept, 'x');
  process.kill(-before.stacks.A.pid, 'SIGKILL');
  await closed(before.stacks.A.ports[0]);
  const restarted = run('restart', id, "killed by another run's pkill");
  assert.equal(restarted.status, 0, restarted.stdout + restarted.stderr);
  assert.match(restarted.stdout, /^RESTARTED {2}/m);
  assert.match(restarted.stdout, new RegExp(`stack A {7}its process \\(${before.stacks.A.pid}\\) is gone; started again on ports ${before.stacks.A.ports.join(', ')}, ready in [\\d.]+s; server clock agrees`));
  assert.match(restarted.stdout, /THEN {2}when every capture agent of the run has returned \(now, if none is out\): {2}node tools\/pilot\.mjs stage /);
  const after = stateOf(id);
  assert.notEqual(after.stacks.A.pid, before.stacks.A.pid);
  assert.equal(after.stacks.B.pid, before.stacks.B.pid, 'B answered, so it was left alone');
  assert.deepEqual(after.stacks.A.ports, before.stacks.A.ports, 'the same ports');
  assert.deepEqual(after.stacks.A.env, before.stacks.A.env, 'the same env: its ports, clock and data folders');
  assert.ok(fs.existsSync(kept), 'nothing wiped');
  assert.ok(await listening(after.stacks.A.ports[0]), 'A answers again');
  assert.match(fs.readFileSync(after.stacks.A.log, 'utf8'), /----- \S+: started again by pilot\.mjs restart \(its process \(\d+\) is gone\): the same env, ports, clock and data folder, no wipe -----/);
  assert.deepEqual(after.stackRestarts.map((r) => [r.by, r.why, r.stacks.map((x) => [x.letter, x.ok, x.clockCheck.ok]), r.redone]), [['restart', "killed by another run's pkill", [['A', true, true]], null]]);

  // stage sends the part with views at clock A out again, once, with a note. It isn't a capture retry.
  const again = run('stage', id);
  assert.equal(again.status, 1, again.stdout + again.stderr);
  assert.match(again.stdout, /STOP {2}STACKS RESTARTED {2}the stack at clock A was started again during the capture, so capture part \d+, with views at that clock, goes out again, once\./);
  assert.match(again.stdout, /prompt: Read \S+BRIEF\.md and follow it\./);
  const part = stateOf(id).captureParts[0];
  assert.match(fs.readFileSync(part.brief, 'utf8'), /^<!-- restart: [^\n]*-->\n## The platform was started again\n\nThe platform at clock A stopped during your last capture/);
  assert.equal(stateOf(id).captureAttempt ?? 1, 1, 'not counted as a capture retry');

  // B goes down while something else holds one of its ports: it can't start on the same ports, and says so.
  const b = stateOf(id).stacks.B;
  process.kill(-b.pid, 'SIGKILL');
  await closed(b.ports[0]);
  const squatter = net.createServer().listen(b.ports[0], '127.0.0.1');
  await new Promise((r) => squatter.once('listening', r));
  const refused = run('restart', id);
  squatter.close();
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, new RegExp(`STOP {2}STACK RESTART FAILED {2}stack B: port ${b.ports[0]} is held by another process, so it can't start on the same ports\\. The run's state records it\\.`));
  assert.match(refused.stderr, /node tools\/pilot\.mjs drop \S+ "stack B died during the capture and didn't start again"/);
  await closed(b.ports[0]);

  // Once the port is free, stage starts B again itself. No agent's part has views at B, so nothing goes out for it.
  const staged = run('stage', id, '--without-agents');
  assert.equal(staged.status, 0, staged.stdout + staged.stderr);
  assert.match(staged.stdout, /^RESTARTED {2}\S+: a stack was down when stage ran$/m);
  assert.match(staged.stdout, /stack B {7}its process \(\d+\) is gone; started again on ports/);
  assert.match(staged.stdout, /check {6}stacks A, B were started again during the capture \(the same env, ports, clock and data; nothing wiped\); RUN\.md says when and why/);
  const md = fs.readFileSync(path.join(record(id), 'RUN.md'), 'utf8');
  assert.match(md, /^- Stacks: \*\*A, B started again during the capture\*\* \(the same env, ports, clock and data; nothing wiped\)/m);
  assert.match(md, /^- \S+, by `pilot\.mjs restart` \(killed by another run's pkill\): A \(its process \(\d+\) is gone; ready in [\d.]+s, server clock agrees\)\. Capture part \d+ went out again for its views at that clock\.$/m);
  assert.match(md, /^- \S+, by `pilot\.mjs restart`: B \(its process \(\d+\) is gone; \*\*didn't start again\*\*: port \d+ is held by another process, so it can't start on the same ports\)\.$/m);
  assert.match(md, /^- \S+, by `pilot\.mjs stage` \(down when stage ran\): B \(its process \(\d+\) is gone; ready in [\d.]+s, server clock agrees\)\. No capture agent's part had views at that clock\.$/m);
  assert.match(md, /^\| Environment \(B8\) \| clean; no capture agent ran \(--without-agents\), 1 saves not made; stacks A, B started again during the capture, capture part \d+ taken again \| Ideal \|$/m);
  assert.deepEqual(readJson(path.join(record(id), 'eval', 'run.json')).stackRestarts.map((r) => [r.by, r.stacks.map((x) => `${x.letter}:${x.ok}`).join()]), [['restart', 'A:true'], ['restart', 'B:false'], ['stage', 'B:true']]);
  for (const s of Object.values(stateOf(id).stacks)) assert.equal(await listening(s.ports[0]), false, 'the stacks are stopped at the end');

  // Outside the capture, restart doesn't apply.
  const late = run('restart', id);
  assert.equal(late.status, 1);
  assert.match(late.stderr, /is "recorded", so `restart` doesn't apply \(it needs "built"\)/);
});

test("an oracle run applies the task's reference solution and records it as the run's change", () => {
  const plan = ok('prepare', 'P0', 'oracle');
  assert.match(plan, /PLAN {2}P0 oracle \(the reference solution applied, no task-runner\), 1 run/);
  const run = runOf(plan);
  const started = ok('start', run);
  assert.match(started, /STARTED {2}\S+ \(oracle: the reference solution applied, no task-runner\)/);
  assert.match(started, /solution {6}task\/solution\/solution\.patch applied: 1 files/);
  assert.doesNotMatch(started, /DISPATCH/, 'no task-runner');
  const built = ok('build', run);
  assert.match(built, /task-runner {3}none \(oracle run\)/);
  assert.match(built, /changed {7}1 files/);
  ok('stage', run);
  const md = fs.readFileSync(path.join(record(run), 'RUN.md'), 'utf8');
  assert.match(md, /- Model: none \(an oracle run: the reference solution applied, no task-runner\)/);
  assert.match(md, /\*\*An oracle run:\*\* the task's reference solution/);
  assert.match(fs.readFileSync(path.join(record(run), 'eval', 'changes.patch'), 'utf8'), /\+export const shops = 3;/);
  assert.equal(readJson(path.join(record(run), 'eval', 'run.json')).oracle, true);
});

test('a task with no reference solution has no oracle run', () => {
  const patch = path.join(root, 'apps', 'platform', 'tasks', 'p0', 'task', 'solution', 'solution.patch');
  const text = fs.readFileSync(patch, 'utf8');
  git(root, 'rm', '-q', '--', 'apps/platform/tasks/p0/task/solution/solution.patch');
  git(root, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'No solution yet');
  try {
    const refused = pilot('prepare', 'P0', 'oracle');
    assert.equal(refused.code, 1);
    assert.match(refused.text, /An oracle run applies the task's reference solution, and P0 has no task\/solution\/solution\.patch/);
  } finally {
    write(patch, text);
    git(root, 'add', '--', 'apps/platform/tasks/p0/task/solution/solution.patch');
    git(root, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '-m', 'The solution again');
  }
});

test('a record the public scan blocks is left uncommitted, and publish sends it once it is clean', () => {
  const run = runOf(ok('prepare', 'P0', 'haiku'));
  ok('start', run);
  write(path.join(stateOf(run).site, 'apps', 'web', 'App.tsx'), 'export const who = "NAME-ON-THE-LIST";\n');
  write(path.join(root, 'harness', '.harness', 'runs', run, 'reply.md'), 'Done.\n');
  ok('build', run);
  const blocked = pilot('stage', run);
  assert.equal(blocked.code, 1);
  assert.match(blocked.text, new RegExp(`PUBLISH BLOCKED {2}The public scan found lines in apps/platform/tasks/p0/runs/${run} that this public repo can't hold, so the record was not committed`));
  assert.match(blocked.text, /eval\/changes\.patch:\d+:\+export const who = "NAME-ON-THE-LIST";/);
  assert.equal(git(root, 'ls-files', '--', `apps/platform/tasks/p0/runs/${run}`), '', 'nothing committed');
  assert.equal(stateOf(run).status, 'recorded', 'the run itself is finished');
  // Once the cause is dealt with (here: the line taken out of the workspace's patch), publish commits it.
  const patch = path.join(work(run), 'eval', 'changes.patch');
  fs.writeFileSync(patch, fs.readFileSync(patch, 'utf8').replace('NAME-ON-THE-LIST', 'someone'));
  const published = ok('publish', run);
  assert.match(published, new RegExp(`PUBLISHED {2}apps/platform/tasks/p0/runs/${run}: \\d+ files, committed as \\w+`));
  assert.ok(git(root, 'ls-files', '--', `apps/platform/tasks/p0/runs/${run}/RUN.md`));
});

test('preflight: a CLAUDE.md or .claude/ above the harness, or beside the apps, stops the plan', () => {
  for (const planted of [path.join(root, 'CLAUDE.md'), path.join(root, 'CLAUDE.local.md'), path.join(root, '.claude', 'settings.json'), path.join(root, 'apps', 'CLAUDE.md'), path.join(root, 'apps', '.claude', 'agents', 'x.md'), path.join(base, 'CLAUDE.md')]) {
    write(planted, 'Notes.\n');
    try {
      const refused = pilot('prepare', 'P0', 'floor');
      assert.equal(refused.code, 1, `${planted} should stop the plan`);
      assert.match(refused.text, /Instruction files sit above the harness \(or beside the apps, above the checkouts, or in or above the launcher\), where Claude Code would load them into every agent/);
      assert.match(refused.text, /Nothing was started/);
    } finally {
      fs.rmSync(planted, { force: true });
      for (const dir of [path.join(root, '.claude'), path.join(root, 'apps', '.claude')]) fs.rmSync(dir, { recursive: true, force: true });
    }
  }
  // The harness's own .claude/ and an app's own CLAUDE.md are where they belong.
  write(path.join(root, 'apps', 'platform', 'CLAUDE.md'), 'For design sessions.\n');
  try {
    const run = runOf(ok('prepare', 'P0', 'floor'));
    ok('drop', run, 'only the preflight was tested');
  } finally {
    fs.rmSync(path.join(root, 'apps', 'platform', 'CLAUDE.md'), { force: true });
  }
});

test('runs with a task-runner come from a session opened in the launcher; a stale launcher stops every plan', async () => {
  const harness = path.join(root, 'harness');
  write(path.join(harness, '.claude', 'settings.json'), JSON.stringify({ hooks: { PreToolUse: [{ matcher: '*', hooks: [{ type: 'command', command: 'python3 -I "$CLAUDE_PROJECT_DIR/.claude/hooks/guard.py" settings' }] }] } }));
  // As a Claude Code session runs it: no PILOT_NO_GUARD_CHECK, the session's id, and the guard's heartbeat for the command.
  const guarded = { ...env, CLAUDE_CODE_SESSION_ID: 'e2e-session' };
  delete guarded.PILOT_NO_GUARD_CHECK;
  const beatFile = (session) => path.join(harness, '.harness', 'heartbeat', `${crypto.createHash('sha1').update('prepare P0').digest('hex').slice(0, 16)}.${session}.json`);
  const beat = (projectDir, session = 'e2e-session', secondsAgo = 0) => {
    write(beatFile(session), JSON.stringify({ session_id: session, time: Date.now() / 1000 - secondsAgo, project_dir: projectDir }));
  };
  const plan = (...args) => {
    const r = spawnSync(process.execPath, ['tools/pilot.mjs', 'prepare', ...args], { cwd: harness, env: guarded, encoding: 'utf8' });
    return { code: r.status, text: `${r.stdout}${r.stderr}` };
  };
  const launcherFile = path.join(harness, '.harness', 'launcher.json');
  const agent = path.join(harness, '.claude', 'agents', 'task-runner.md');
  try {
    beat(harness);
    const none = plan('P0', 'haiku');
    assert.equal(none.code, 1);
    assert.match(none.text, /there is none yet\. Make it: {2}node tools\/launcher\.mjs/);

    // The launcher, made from this harness (its own lib, so its .harness/ holds the record).
    const { makeLauncher } = await import(path.join(harness, 'tools', 'lib', 'launcher.mjs'));
    const launcher = path.join(base, 'workspace');
    makeLauncher(launcher, { harness });
    assert.deepEqual(JSON.parse(fs.readFileSync(launcherFile, 'utf8')), { path: launcher });

    const elsewhere = plan('P0', 'haiku');
    assert.equal(elsewhere.code, 1);
    assert.match(elsewhere.text, new RegExp(`This session was opened in ${harness}, and every agent it starts is told that folder and a scratchpad named after it\\. Runs with a task-runner come from the launcher: open Claude Code in ${launcher}`));
    const floorAnywhere = plan('P0', 'floor');
    assert.equal(floorAnywhere.code, 0, `a floor run dispatches no task-runner: ${floorAnywhere.text}`);
    ok('drop', runOf(floorAnywhere.text), 'only the plan was tested');

    beat(launcher);
    const fromLauncher = plan('P0', 'haiku');
    assert.equal(fromLauncher.code, 0, fromLauncher.text);
    ok('drop', runOf(fromLauncher.text), 'only the plan was tested');

    // Another session, opened in harness/, ran the same words 30 seconds before (a floor's
    // `prepare P0 floor`): this session reads only its own heartbeat, so its plan goes ahead.
    beat(harness, 'runs-session', 30);
    beat(launcher);
    const beside = plan('P0', 'haiku');
    assert.equal(beside.code, 0, `another session's heartbeat for the same words: ${beside.text}`);
    ok('drop', runOf(beside.text), 'only the plan was tested');
    // Without its session's id, it can't tell which of the two is its own.
    const noId = { ...guarded };
    delete noId.CLAUDE_CODE_SESSION_ID;
    const unsure = spawnSync(process.execPath, ['tools/pilot.mjs', 'prepare', 'P0', 'haiku'], { cwd: harness, env: noId, encoding: 'utf8' });
    assert.equal(unsure.status, 1);
    assert.match(`${unsure.stdout}${unsure.stderr}`, /Two sessions ran `prepare P0` in the last few minutes, and Claude Code didn't give this command its session's id \(CLAUDE_CODE_SESSION_ID\)/);
    fs.rmSync(beatFile('runs-session'));
    // With one session's heartbeat, no id is needed, as before.
    const alone = spawnSync(process.execPath, ['tools/pilot.mjs', 'prepare', 'P0', 'haiku'], { cwd: harness, env: noId, encoding: 'utf8' });
    assert.equal(alone.status, 0, `${alone.stdout}${alone.stderr}`);
    ok('drop', runOf(alone.stdout), 'only the plan was tested');

    // The harness's agents change: the launcher no longer matches, and every plan stops until it's made again.
    fs.writeFileSync(agent, 'y');
    const stale = pilot('prepare', 'P0', 'floor');
    assert.equal(stale.code, 1);
    assert.match(stale.text, new RegExp(`The launcher \\(${launcher}\\) doesn't match the harness: the harness's agents, commands or settings have changed since it was made\\. Make it again: {2}node tools/launcher\\.mjs`));
    makeLauncher(launcher, { harness });
    const again = pilot('prepare', 'P0', 'floor');
    assert.equal(again.code, 0, again.text);
    ok('drop', runOf(again.text), 'only the plan was tested');
    // A CLAUDE.md above the launcher stops the plan too.
    write(path.join(base, 'CLAUDE.md'), 'Notes.\n');
    assert.equal(pilot('prepare', 'P0', 'floor').code, 1);
  } finally {
    fs.rmSync(path.join(base, 'CLAUDE.md'), { force: true });
    fs.writeFileSync(agent, 'x');
    fs.rmSync(launcherFile, { force: true });
  }
});
