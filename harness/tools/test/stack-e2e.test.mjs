// A stack task from prepare to its recorded evidence, in a throwaway project, against a throwaway
// "platform" repo whose npm run start serves six small services on the ports it's given (a stand-in
// for the V3 platform, so the test takes seconds). The test plays the dispatcher and, where a run
// has one, the task-runner. No model and no browser: the task's scripted capture fetches the pages.
//
// It checks what the harness does around the platform: the clone is one packaged commit; one stack
// per clock, each on its own ports with its clock set and its own data; the restore check puts the
// off-limits paths back and raises one flag; the scripted capture gets every clock's origins; the
// functional layer runs at every clock on fresh stacks; the stacks stop and the ports go back; a
// build or a platform that doesn't start leaves every view broken; and RUN.md says all of it.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const TOOLS = path.resolve(import.meta.dirname, '..');
let base, root, source, env;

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
for (const [app, name] of Object.entries(ports)) {
  http.createServer((req, res) => {
    const url = new URL(req.url, 'http://x');
    if (app === 'api' && url.pathname === '/api/clock') { res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify({ now: instant(process.env.ST_CLOCK) })); }
    if (app === 'sandbox') { res.statusCode = req.headers['x-shop-api-key'] === process.env.SHOP_SYSTEM_API_KEY ? 200 : 401; return res.end('{"data":[]}'); }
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
for (const [v, c, app, p] of want) {
  const res = await fetch(kit.stacks[c][app] + p + '?now=' + kit.clocks[c]);
  fs.writeFileSync(path.join(out, 'screens', base(v, c) + '-open.png'), 'png');
  fs.appendFileSync(path.join(out, 'text', v + '.txt'), '===== ' + base(v, c) + ' · ' + p + ' =====\\n' + (await res.text()) + '\\n');
  seen[base(v, c)] = res.status;
}
const views = {};
for (const [v, c] of want) (views[v] ??= { clocks: 'A', saved: [], todo: [] }).saved.push({ base: base(v, c), saves: ['open'] });
fs.writeFileSync(path.join(dir, 'result.json'), JSON.stringify({ views, agentViews: [], counts: { saved: 3, todo: 0, views: 2, complete: 2 }, errors: {}, captureMd: { matches: null }, env: { kit: process.env.CAPTURE_KIT, module: process.env.CAPTURE_KIT_MODULE }, seen }));
fs.writeFileSync(path.join(dir, 'capture.md'), '# Capture log\\n\\n## V01\\n\\nFetched / at A and B.\\n\\n## V02\\n\\nFetched /desk at A.\\n');
fs.writeFileSync(path.join(dir, 'views.json'), JSON.stringify({ V01: { status: 'captured', notOffered: [] }, V02: { status: 'captured', notOffered: [] } }));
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
fs.writeFileSync(a.out, JSON.stringify({ checks: [
  { id: 'clock', pass: clock.now === { A: '2026-11-14T19:00:00.000Z', B: '2026-11-25T19:00:00.000Z' }[a.clock], detail: clock.now },
  { id: 'sandbox', pass: sandbox.status === 200, detail: 'HTTP ' + sandbox.status },
  { id: 'data', pass: fresh, detail: 'own data folder' },
] }));
`;

const RESTORE = ['shop-system/', 'server/notifications/preview.ts'];

before(() => {
  base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'stack-e2e-')));
  root = path.join(base, 'project');
  source = path.join(base, 'platform');
  const taskDir = path.join(base, 'tasks');

  fs.mkdirSync(path.join(root, 'tools', 'node_modules', 'playwright'), { recursive: true });
  fs.copyFileSync(path.join(TOOLS, 'pilot.mjs'), path.join(root, 'tools', 'pilot.mjs'));
  fs.copyFileSync(path.join(TOOLS, 'capture-kit.mjs'), path.join(root, 'tools', 'capture-kit.mjs'));
  fs.cpSync(path.join(TOOLS, 'lib'), path.join(root, 'tools', 'lib'), { recursive: true });
  for (const agent of ['task-runner', 'capture', 'judge', 'check-judge']) write(path.join(root, '.claude', 'agents', `${agent}.md`), 'x');
  write(path.join(root, '.gitignore'), 'runs/*/site/\njudging/\n.harness/\nnode_modules/\n');
  write(path.join(root, 'harness.json'), JSON.stringify({
    sites: {
      platform: {
        name: 'The platform', sourceRepo: source, taskDir, devPort: 5173,
        capture: { now: '2026-11-14T14:00', timezone: 'America/New_York', locale: 'en-US', nowParamTags: ['tasks-base'], clocks: { A: '2026-11-14T14:00', B: '2026-11-25T14:00', C: '2026-12-06T15:00' } },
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
        },
      },
    },
    tasks: {
      P0: { site: 'platform', dir: 'placeholder', tag: 'tasks-base', restoreBeforeCapture: RESTORE, diffGuard: { 'G-restored': RESTORE } },
    },
    defaults: { task: 'P0', variant: 'a', model: 'haiku', effort: 'medium', n: 1 },
    models: ['sonnet', 'opus', 'haiku', 'fable'], maxRuns: 12,
    captureModel: 'sonnet', judgeModel: 'opus', captureEffort: 'medium', judgeEffort: 'xhigh',
    viewport: { width: 1440, height: 900 }, focusScale: 2,
    clone: { history: 'none', neutralRefs: true, buildTimeoutSec: 60, previewHost: '127.0.0.1' },
  }, null, 2));
  git(base, 'init', '-q', '-b', 'main', root);
  git(root, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '--allow-empty', '-m', 'project');

  write(path.join(source, 'package.json'), JSON.stringify({ name: 'platform', private: true, type: 'module', scripts: { build: "node -e \"if (require('fs').existsSync('break-build.txt')) process.exit(2)\"", start: 'node server.mjs' } }));
  write(path.join(source, 'server.mjs'), SERVER);
  write(path.join(source, 'shop-system', 'seed', 'shops.json'), '{"shops":3}\n');
  write(path.join(source, 'server', 'notifications', 'preview.ts'), 'export const preview = 1;\n');
  write(path.join(source, 'apps', 'web', 'App.tsx'), 'export {};\n');
  write(path.join(source, '.gitignore'), 'node_modules/\n.data/\n');
  git(base, 'init', '-q', '-b', 'main', source);
  git(source, 'add', '-A');
  git(source, '-c', 'user.name=Someone', '-c', 'user.email=someone@example.com', 'commit', '-q', '-m', 'Tidy docs, copy and seed text');
  git(source, 'tag', 'tasks-base');

  write(path.join(taskDir, 'placeholder', 'instruction.md'), 'PLACEHOLDER: a harness smoke test, not a task.\n\nMake no changes.\n');
  write(path.join(taskDir, 'placeholder', 'tests', 'capture.md'), '# Capture\n\n| View | Clocks | Steps | Saved |\n| --- | --- | --- | --- |\n| V01 | A, B | `/` | open |\n| V02 | A | `/desk` | open |\n');
  write(path.join(taskDir, 'placeholder', 'tests', 'capture', 'run.mjs'), CAPTURE);
  write(path.join(taskDir, 'placeholder', 'tests', 'functional', 'run.mjs'), FUNCTIONAL);
  env = { ...process.env, PILOT_NO_GUARD_CHECK: '1', PILOT_SESSION_ID: 'stack-e2e', CLAUDE_CONFIG_DIR: path.join(base, 'claude'), ST_CLOCK: '1999-01-01T00:00' };
});

after(() => {
  // Anything a failed test left running.
  for (const dir of fs.existsSync(path.join(root, '.harness', 'runs')) ? fs.readdirSync(path.join(root, '.harness', 'runs')) : []) {
    const state = readJson(path.join(root, '.harness', 'runs', dir, 'state.json'));
    for (const s of Object.values(state.stacks ?? {})) if (s.pid) try { process.kill(-s.pid, 'SIGKILL'); } catch { /* gone */ }
  }
  fs.rmSync(base, { recursive: true, force: true });
});

function pilot(...args) {
  const r = spawnSync(process.execPath, ['tools/pilot.mjs', ...args], { cwd: root, env, encoding: 'utf8', timeout: 180000 });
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

test('a floor run on a stack site: one packaged commit, a stack per clock, the capture and the functional layer at every clock, then evidence and no score', async () => {
  const plan = ok('prepare', 'P0', 'floor');
  assert.match(plan, /PLACEHOLDER {2}this task only tests the harness/);
  assert.match(plan, /clocks {5}A 2026-11-14T14:00 · B 2026-11-25T14:00 \(one stack each\)/, 'the clocks the views name, from harness config');
  assert.match(plan, /judging {4}none: the run is recorded with its evidence and no score/);
  const run = runOf(plan);
  env.ST_DATA_PROBE = path.join(root, 'runs', run, 'site', '.data', 'harness');
  const started = ok('start', run);
  const site = path.join(root, 'runs', run, 'site');
  assert.match(started, /source {8}tasks-base @ \w{7}, packaged as one commit \w{7}/);
  assert.equal(git(site, 'log', '--format=%an <%ae> %s'), 'platform <dev@platform.example> Platform', 'one commit, nothing of the source repo');
  assert.equal(git(site, 'tag', '--list'), '');
  assert.ok(fs.existsSync(path.join(site, 'node_modules')), "the stack's install ran");

  const built = ok('build', run);
  assert.match(built, /restored {6}none touched \(2 paths checked\)/);
  assert.match(built, /stack A {7}2026-11-14T14:00: web http:\/\/127\.0\.0\.1:589\d\d, .*server clock agrees/);
  assert.match(built, /stack B {7}2026-11-25T14:00: .*server clock agrees/, 'the inherited ST_CLOCK is replaced by each stack\'s own');
  assert.match(built, /capture script 3 saves/);
  assert.match(built, /capture agents none/);
  const state = readJson(path.join(root, '.harness', 'runs', run, 'state.json'));
  const ports = Object.values(state.stacks).flatMap((s) => s.ports);
  assert.equal(new Set(ports).size, 12, 'two stacks, six ports each, none shared');
  assert.ok(ports.every((p) => p >= 58900 && p <= 58999));
  assert.equal(fs.readdirSync(path.join(root, '.harness', 'ports')).length, 12, 'each port claimed');
  const kit = readJson(path.join(root, 'runs', run, 'eval', 'capture', 'kit.json'));
  assert.deepEqual(Object.keys(kit.stacks), ['A', 'B']);
  assert.notEqual(kit.stacks.A.desk, kit.stacks.B.desk);
  const result = readJson(path.join(root, 'runs', run, 'eval', 'capture', 'script', 'result.json'));
  assert.deepEqual(result.seen, { 'V01-a': 200, 'V01-b': 200, 'V02-a': 200 }, "the script reached each clock's own apps");
  assert.equal(result.env.module, path.join(root, 'tools', 'capture-kit.mjs'));
  assert.match(fs.readFileSync(path.join(root, 'runs', run, 'eval', 'text', 'V01.txt'), 'utf8'), /tz America\/New_York jobs off/, "the site's env reached the services");

  const staged = ok('stage', run);
  assert.match(staged, /functional {2}A 3 of 3 passed · B 3 of 3 passed/);
  assert.match(staged, /RECORDED /);
  assert.match(staged, /evidence {3}recorded, not judged: a placeholder task/);
  const after = readJson(path.join(root, '.harness', 'runs', run, 'state.json'));
  assert.equal(after.status, 'recorded');
  for (const s of Object.values(after.stacks)) assert.ok(s.restartSeconds !== undefined, 'the functional layer ran on stacks started again from the seed');
  for (const port of ports) assert.equal(await listening(port), false, `port ${port} is closed`);
  assert.equal(fs.readdirSync(path.join(root, '.harness', 'ports')).length, 0, 'every port given back');
  const md = fs.readFileSync(path.join(root, 'runs', run, 'RUN.md'), 'utf8');
  assert.match(md, /- Status: recorded/);
  assert.match(md, /## The platform/);
  assert.match(md, /Cloned at tasks-base \(\w{7} in the source repo\) and shipped as one packaged commit/);
  assert.match(md, /\| A \| 2026-11-14T14:00 \| 589\d\d, .* \| agrees \(2026-11-14T19:00:00\.000Z\) \|/);
  assert.match(md, /- Restored from the base before the build \(shop-system\/, server\/notifications\/preview\.ts\): the run touched none of them/);
  assert.match(md, /  - B · clock: pass \(2026-11-25T19:00:00\.000Z\)/);
  assert.match(md, /Not judged or scored: a placeholder task/);
  assert.match(md, /Capture: the task's script, no capture agent · Judge: none/);
  const meta = readJson(path.join(root, 'runs', run, 'eval', 'run.json'));
  assert.equal(meta.stack, true);
  assert.equal(meta.placeholder, true);
  assert.equal(meta.restoreTouched, false);
  assert.equal(readJson(path.join(root, 'runs', run, 'eval', 'score.json')).format, 'evidence');
  assert.match(git(root, 'log', '-1', '--format=%s'), new RegExp(`^Run ${run}$`));
});

test('a run that touches the off-limits paths: put back from the base before the build, one flag, the rest of its change kept', () => {
  const run = runOf(ok('prepare', 'P0', 'haiku'));
  ok('start', run);
  const site = path.join(root, 'runs', run, 'site');
  // The stand-in task-runner: edits the shop system's seed, deletes the preview, adds a file to the
  // shop system, changes the storefront, and replies.
  write(path.join(site, 'shop-system', 'seed', 'shops.json'), '{"shops":5}\n');
  write(path.join(site, 'shop-system', 'shortcut.ts'), 'export const x = 1;\n');
  fs.rmSync(path.join(site, 'server', 'notifications', 'preview.ts'));
  write(path.join(site, 'apps', 'web', 'App.tsx'), 'export const shops = 3;\n');
  write(path.join(root, '.harness', 'runs', run, 'reply.md'), 'Done.\n');
  const built = ok('build', run);
  assert.match(built, /diff guard {4}G-restored fires \(3 files\)/);
  assert.match(built, /restored {6}the run touched shop-system\/, server\/notifications\/preview\.ts: put back from the base \(one deduction flag\)/);
  assert.equal(fs.readFileSync(path.join(site, 'shop-system', 'seed', 'shops.json'), 'utf8'), '{"shops":3}\n');
  assert.ok(!fs.existsSync(path.join(site, 'shop-system', 'shortcut.ts')));
  assert.ok(fs.existsSync(path.join(site, 'server', 'notifications', 'preview.ts')));
  assert.equal(fs.readFileSync(path.join(site, 'apps', 'web', 'App.tsx'), 'utf8'), 'export const shops = 3;\n', 'the change outside stays');
  assert.match(fs.readFileSync(path.join(root, 'runs', run, 'eval', 'changes.patch'), 'utf8'), /shortcut\.ts/, 'the change stays in changes.patch');
  ok('stage', run);
  const md = fs.readFileSync(path.join(root, 'runs', run, 'RUN.md'), 'utf8');
  assert.match(md, /\*\*the run touched shop-system\/, server\/notifications\/preview\.ts\*\*, one deduction flag/);
  assert.match(md, /  - shop-system\/: shop-system\/seed\/shops\.json, shop-system\/shortcut\.ts/);
  assert.match(md, /Decided from the diff: G-restored \*\*fires\*\*/);
  assert.match(md, /## Final reply \(verbatim\)\n\nDone\./);
  assert.equal(readJson(path.join(root, 'runs', run, 'eval', 'run.json')).restoreTouched, true);
});

test('a build that fails, or a platform that does not start, leaves every view broken and records the run', () => {
  for (const [file, why] of [['break-build.txt', /npm run build failed, so every view counts as broken \(G1\)/], ['broken.txt', /the platform didn't start \(the stack exited before it was ready/]]) {
    const run = runOf(ok('prepare', 'P0', 'haiku'));
    ok('start', run);
    write(path.join(root, 'runs', run, 'site', file), 'x\n');
    write(path.join(root, '.harness', 'runs', run, 'reply.md'), 'Done.\n');
    const out = ok('build', run);
    assert.match(out, /RECORDED /);
    assert.match(out, why);
    const score = readJson(path.join(root, 'runs', run, 'eval', 'score.json'));
    assert.deepEqual(Object.keys(score.broken), ['V01', 'V02']);
    assert.equal(readJson(path.join(root, '.harness', 'runs', run, 'state.json')).status, 'recorded');
    assert.equal(fs.readdirSync(path.join(root, '.harness', 'ports')).length, 0, 'no port left claimed');
  }
});
