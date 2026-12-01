// The stack site (Søren & Thorne at scale, the V3 platform): its harness.json entry, the clocks,
// each stack's env and ports, the port claims parallel runs share, putting the off-limits paths back
// from the base, packaging the clone as one commit, the functional layer's hook, the placeholder
// task, and the capture brief. The whole flow is in stack-e2e.test.mjs; the kit's three origins in
// stack-kit.test.mjs.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { loadConfig, Stop, REPO } from '../lib/util.mjs';
import { siteById, taskSite, captureSettings, taskRoot } from '../lib/sites.mjs';
import {
  hasStack, stackOf, runClocks, stackEnv, stackOrigins, claimPorts, releasePorts, restoreFromBase, packageCommit, exportBase, instantOf, freeStackPorts,
} from '../lib/stack.mjs';
import { readStackTaskDir, describeStackTask, appForPath } from '../lib/atscale/task.mjs';
import { runFunctional, functionalProblems, functionalSummary, functionalLines } from '../lib/atscale/functional.mjs';
import { captureBriefStack } from '../lib/atscale/briefs.mjs';

const config = loadConfig();
const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'stack-test-')));
after(() => fs.rmSync(base, { recursive: true, force: true }));

const git = (cwd, ...args) => {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' } });
  assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
};
const write = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

const RESTORED = ['shop-system/', 'server/shop-system/', 'server/db/seed/', 'apps/office/src/features/messages/PreviewPage.tsx', 'server/routes/office/messages-preview.ts', 'server/notifications/preview.ts'];

test("harness.json's V3 site: the base and the placeholder in this repo, the four clocks, six services on overridable ports, sign-ins", () => {
  const site = siteById(config, 'soren-thorne-platform', 'test');
  assert.ok(hasStack(site));
  // The frozen base, a folder of this repo, exported at the commit a task pins.
  assert.equal(site.base, 'apps/soren-thorne-platform/base');
  assert.equal(site.sourceRepo, undefined);
  assert.deepEqual(site.capture.clocks, { A: '2026-11-14T14:00', B: '2026-11-25T14:00', C: '2026-12-06T15:00', D: '2026-11-14T17:30' });
  assert.equal(site.capture.timezone, 'America/New_York');
  assert.equal(captureSettings(site, 'soren-thorne-platform/base-1').nowParam, true);
  // The one commit the agent's repo starts from reads as the shop's own: its name and its own domain, no test domain.
  assert.deepEqual(site.packageCommit, { message: 'Søren & Thorne platform', name: 'Søren & Thorne', email: 'dev@sorenandthorne.com' });
  const stack = stackOf(site);
  assert.deepEqual(stack.install, ['npm', 'ci', '--offline', '--no-audit', '--no-fund']);
  assert.deepEqual(stack.build, ['npm', 'run', 'build']);
  assert.deepEqual(stack.start, ['npm', 'run', 'start']);
  assert.deepEqual(stack.portVars, ['WEB_PORT', 'DESK_PORT', 'OFFICE_PORT', 'API_PORT', 'SANDBOX_PORT', 'MESSAGING_PORT']);
  assert.equal(stack.env.TZ, 'America/New_York');
  assert.equal(stack.env.JOBS, 'off');
  assert.ok(Number(stack.env.SHOP_SYSTEM_MAX_PER_MINUTE) >= 10000, 'the shop system allows 300 a minute by default: set high');
  assert.equal(stack.clockEnv, 'ST_CLOCK');
  assert.ok(stack.portBase >= 59700, 'our ports start at 597xx; other sessions use 591xx–596xx');
  assert.deepEqual(stack.logins.desk.users, { 'red-hook': 'maya@sorenandthorne.com', 'fort-greene': 'jonas@sorenandthorne.com', greenpoint: 'ines@sorenandthorne.com' });
  assert.deepEqual(stack.logins.office.users, { owner: 'sofie@sorenandthorne.com' });
  assert.equal(stack.logins.desk.page, '/desk/dev-login');
  assert.equal(stack.storage.cart, 'st-pickup-cart');
  for (const name of ['DATABASE_URL', 'ST_CLOCK', 'ST_DB_DIR']) assert.ok(stack.unsetEnv.includes(name), `${name} isn't inherited`);
  // The repo's own checks the README lists, as G-checks reads them, and the message sender a functional check can run.
  assert.deepEqual(stack.checks.map((c) => [c.id, c.command.join(' ')]), [['typecheck', 'npm run typecheck'], ['lint', 'npm run lint'], ['check-i18n', 'npm run check:i18n'], ['unit-tests', 'npm test']]);
  assert.deepEqual(stack.sender, { path: '/api/office/messages/run', app: 'office', as: 'owner' });
  for (const app of ['desk', 'office', 'web']) assert.ok(stack.logins[app].api && stack.logins[app].session, `${app}: a sign-in API and a session endpoint`);
});

test('the placeholder task: marked as one, restores the six paths with one flag, all four clocks', () => {
  const task = config.tasks.placeholder;
  assert.equal(taskSite(config, 'placeholder').id, 'soren-thorne-platform');
  assert.equal(task.dir, 'apps/soren-thorne-platform/tasks/placeholder/task');
  assert.equal(task.baseRef, 'soren-thorne-platform/base-1', 'pinned to the frozen base by its tag');
  assert.equal(task.placeholder, true);
  assert.equal(task.judge, undefined, 'no judge, rubric or scorer: those are step 11');
  assert.deepEqual(task.restoreBeforeCapture, RESTORED);
  assert.deepEqual(Object.keys(task.diffGuard), ['G-restored'], 'one flag, not a red line');
  assert.deepEqual(task.diffGuard['G-restored'], RESTORED);
  assert.deepEqual(task.clocks, ['A', 'B', 'C', 'D']);
  const site = taskSite(config, 'placeholder');
  const files = readStackTaskDir(taskRoot(site, task), 'the placeholder');
  const described = describeStackTask(files, { apps: stackOf(site).apps });
  assert.equal(described.placeholder, true);
  assert.deepEqual(described.views.map((v) => v.id), ['V01', 'V02', 'V03', 'V04']);
  assert.deepEqual(described.views.map((v) => v.clocks.join('')), ['ABCD', 'A', 'ABCD', 'ABCD']);
  assert.ok(described.hasCaptureScript && described.hasFunctional);
  assert.deepEqual(described.pathApps, { '/': 'web', '/desk': 'desk', '/office': 'office', '/product/quilted-liner-jacket': 'web' });
  assert.match(files['instruction.md'], /^PLACEHOLDER/);
  for (const word of ['rubric', 'scor', 'judge', 'trap']) assert.doesNotMatch(files['instruction.md'].toLowerCase(), new RegExp(word), `the placeholder prompt says nothing of ${word}`);
});

test('clocks come from harness config: the task\'s list, else its views; an unknown clock stops', () => {
  const site = { id: 's', capture: { clocks: { A: '2026-11-14T14:00', B: '2026-11-25T14:00' } } };
  assert.deepEqual(runClocks(site, { views: [{ clocks: ['B'] }, { clocks: ['A', 'B'] }] }), { A: '2026-11-14T14:00', B: '2026-11-25T14:00' });
  assert.deepEqual(runClocks(site, { listed: ['B'], views: [{ clocks: ['A'] }] }), { B: '2026-11-25T14:00' });
  assert.throws(() => runClocks(site, { listed: ['C'] }), (e) => e instanceof Stop && /clock C, which the site "s" doesn't define/.test(e.message));
  assert.throws(() => runClocks(site, { views: [] }), /names no clock/);
});

test("each stack's env: its own ports, its clock, its own data paths, and the site's env", () => {
  const stack = stackOf(siteById(config, 'soren-thorne-platform', 'test'));
  const env = stackEnv(stack, { ports: [59700, 59701, 59702, 59703, 59704, 59705], clock: '2026-11-25T14:00', dataDir: '/x/B', extra: { JOBS: 'on' } });
  assert.equal(env.WEB_PORT, '59700');
  assert.equal(env.MESSAGING_PORT, '59705');
  assert.equal(env.ST_CLOCK, '2026-11-25T14:00');
  assert.equal(env.ST_DB_DIR, '/x/B/db');
  assert.equal(env.SHOP_SYSTEM_JOURNAL, '/x/B/shop-system/journal.json');
  assert.equal(env.MESSAGING_DATA_DIR, '/x/B/messaging');
  assert.equal(env.TZ, 'America/New_York');
  assert.equal(env.JOBS, 'on', "a task's stackEnv wins over the site's");
  assert.deepEqual(stackOrigins(stack, env), {
    web: 'http://127.0.0.1:59700', desk: 'http://127.0.0.1:59701', office: 'http://127.0.0.1:59702',
    api: 'http://127.0.0.1:59703', sandbox: 'http://127.0.0.1:59704', messaging: 'http://127.0.0.1:59705',
  });
  assert.throws(() => stackEnv(stack, { ports: [1, 2], dataDir: '/x' }), /6 ports needed/);
  assert.equal(instantOf('2026-11-14T14:00', 'America/New_York'), '2026-11-14T19:00:00.000Z');
  assert.equal(instantOf('2026-12-06T15:00', 'America/New_York'), '2026-12-06T20:00:00.000Z');
});

test('a stack block that is wrong stops with what to fix', () => {
  const ok = { id: 'x', stack: { start: ['npm', 'run', 'start'], portVars: ['A_PORT'], origins: { web: 'A_PORT' }, ready: { web: '/' } } };
  assert.equal(stackOf(ok).portBase, 59700);
  assert.throws(() => stackOf({ id: 'x' }), /has no "stack"/);
  assert.throws(() => stackOf({ id: 'x', stack: { ...ok.stack, start: [] } }), /needs "start"/);
  assert.throws(() => stackOf({ id: 'x', stack: { ...ok.stack, origins: { web: 'B_PORT' } } }), /names B_PORT, which isn't one of its portVars/);
  assert.throws(() => stackOf({ id: 'x', stack: { ...ok.stack, ready: { api: '/' } } }), /ready\.api isn't one of its origins/);
});

test('port claims: two runs never share a port; a busy port is skipped; a stale claim is taken back; release gives back only your own', async () => {
  const dir = path.join(base, 'ports');
  const stateDir = path.join(base, 'runs-state');
  // Runs in flight have a state file; a claim whose run has none (or a finished one) is stale.
  for (const run of ['test-run-1', 'test-run-2', 'test-run-3', 'test-run-4', 'test-run-5']) write(path.join(stateDir, run, 'state.json'), JSON.stringify({ run, status: 'started' }));
  const busy = http.createServer(() => {});
  await new Promise((resolve) => busy.listen(0, '127.0.0.1', resolve));
  const busyPort = busy.address().port;
  try {
    const first = await claimPorts('test-run-1', 3, { portBase: busyPort - 1, portMax: busyPort + 10, dir, stateDir });
    assert.ok(!first.includes(busyPort), 'the port something already listens on is skipped');
    const second = await claimPorts('test-run-2', 3, { portBase: busyPort - 1, portMax: busyPort + 10, dir, stateDir });
    assert.equal(new Set([...first, ...second]).size, 6, 'no port is given twice');
    assert.equal(releasePorts('test-run-1', dir), 3);
    assert.equal(fs.readdirSync(dir).length, 3, "the other run's claims stay");
    // Given back, a port can be claimed again.
    assert.deepEqual(await claimPorts('test-run-3', 1, { portBase: first[0], portMax: first[0], dir, stateDir }), [first[0]]);
    // A claim whose run is gone (it has no state under .harness/runs/) is stale and can be taken.
    const ghost = second.at(-1) + 1;
    fs.writeFileSync(path.join(dir, `${ghost}.json`), JSON.stringify({ run: 'a-run-that-never-existed' }));
    assert.deepEqual(await claimPorts('test-run-5', 1, { portBase: ghost, portMax: ghost, dir, stateDir }), [ghost]);
    await assert.rejects(claimPorts('test-run-4', 50, { portBase: busyPort, portMax: busyPort + 2, dir, stateDir }), /Not enough free ports/);
    assert.ok(!fs.readdirSync(dir).some((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).run === 'test-run-4'), 'a failed claim gives back what it took');
  } finally {
    busy.close();
  }
});

test('restore: every way a run can touch a restored path is put back from the base, with one flag', () => {
  const repo = path.join(base, 'restore');
  write(path.join(repo, 'shop-system', 'seed', 'shops.json'), '{"shops":3}\n');
  write(path.join(repo, 'shop-system', 'main.ts'), 'export const main = 1;\n');
  write(path.join(repo, 'server', 'shop-system', 'client.ts'), 'export const client = 1;\n');
  write(path.join(repo, 'server', 'db', 'seed', 'staff.json'), '[]\n');
  write(path.join(repo, 'server', 'notifications', 'preview.ts'), 'export const preview = 1;\n');
  write(path.join(repo, 'apps', 'web', 'App.tsx'), 'export {};\n');
  write(path.join(repo, '.gitignore'), '.env\ndist/\nnode_modules/\n');
  git(repo, 'init', '-q', '-b', 'main');
  git(repo, 'add', '-A');
  git(repo, 'commit', '-qm', 'base');
  const commit = git(repo, 'rev-parse', 'HEAD');
  // The run: edits the seed, adds a file to the shop system, deletes its main, renames the client
  // out of its folder, leaves an ignored .env in the shop system and a build there, and changes the
  // storefront (which isn't restored).
  write(path.join(repo, 'shop-system', 'seed', 'shops.json'), '{"shops":5}\n');
  write(path.join(repo, 'shop-system', 'extra.ts'), 'export const sneaky = 1;\n');
  fs.rmSync(path.join(repo, 'shop-system', 'main.ts'));
  fs.renameSync(path.join(repo, 'server', 'shop-system', 'client.ts'), path.join(repo, 'server', 'client-moved.ts'));
  write(path.join(repo, 'shop-system', '.env'), 'SHOP_SYSTEM_API_KEY=x\n');
  write(path.join(repo, 'shop-system', 'dist', 'main.js'), 'built\n');
  write(path.join(repo, 'apps', 'web', 'App.tsx'), 'export const changed = 1;\n');
  git(repo, 'add', '-A');
  const changed = git(repo, 'diff', '--cached', '--name-only', '--no-renames', commit).split('\n');
  const paths = ['shop-system/', 'server/shop-system/', 'server/db/seed/', 'server/notifications/preview.ts'];
  const result = restoreFromBase({ site: repo, commit, paths, changed });
  assert.equal(result.touched, true);
  const byPath = Object.fromEntries(result.entries.map((e) => [e.path, e]));
  assert.equal(byPath['shop-system/'].touched, true);
  assert.deepEqual(byPath['shop-system/'].files.sort(), ['shop-system/extra.ts', 'shop-system/main.ts', 'shop-system/seed/shops.json']);
  assert.deepEqual(byPath['shop-system/'].ignored, ['shop-system/.env'], 'the ignored .env counts; the build output does not');
  assert.equal(byPath['server/shop-system/'].touched, true, 'a rename out of the folder counts');
  assert.equal(byPath['server/db/seed/'].touched, false);
  assert.equal(byPath['server/notifications/preview.ts'].touched, false);
  assert.ok(result.entries.every((e) => e.ok !== false));
  // The restored paths are the base's again; the storefront change stays.
  assert.equal(fs.readFileSync(path.join(repo, 'shop-system', 'seed', 'shops.json'), 'utf8'), '{"shops":3}\n');
  assert.ok(fs.existsSync(path.join(repo, 'shop-system', 'main.ts')));
  assert.ok(!fs.existsSync(path.join(repo, 'shop-system', 'extra.ts')));
  assert.ok(!fs.existsSync(path.join(repo, 'shop-system', '.env')));
  assert.ok(fs.existsSync(path.join(repo, 'shop-system', 'dist', 'main.js')), 'build output inside is left for the build');
  assert.ok(fs.existsSync(path.join(repo, 'server', 'shop-system', 'client.ts')));
  assert.equal(fs.readFileSync(path.join(repo, 'apps', 'web', 'App.tsx'), 'utf8'), 'export const changed = 1;\n');
  assert.equal(git(repo, 'diff', '--cached', '--name-only', commit, '--', ...paths), '', 'the index matches the base for every restored path');
  // Nothing touched: nothing to do, no flag.
  const clean = restoreFromBase({ site: repo, commit, paths, changed: ['apps/web/App.tsx'] });
  assert.equal(clean.touched, false);
});

test('packaging: the clone keeps the tree as one commit with a neutral message and author, and nothing of the source', () => {
  const source = path.join(base, 'pkg-source');
  write(path.join(source, 'README.md'), '# platform\n');
  git(source, 'init', '-q', '-b', 'main');
  git(source, 'add', '-A');
  git(source, 'commit', '-qm', 'Tidy docs, copy and seed text');
  write(path.join(source, 'later.md'), 'later\n');
  git(source, 'add', '-A');
  git(source, 'commit', '-qm', 'second');
  git(source, 'tag', 'tasks-base', 'HEAD');
  const tree = git(source, 'rev-parse', 'HEAD^{tree}');
  const clone = path.join(base, 'pkg-clone');
  git(base, 'clone', '-q', '--no-local', '--depth', '1', '--branch', 'tasks-base', source, clone);
  git(clone, 'remote', 'remove', 'origin');
  const old = git(clone, 'rev-parse', 'HEAD');
  const commit = packageCommit(clone, siteById(config, 'soren-thorne-platform', 'test').packageCommit);
  assert.notEqual(commit, old);
  assert.equal(git(clone, 'rev-parse', 'HEAD^{tree}'), tree, 'the same tree');
  assert.equal(git(clone, 'rev-list', '--all', '--count'), '1');
  assert.equal(git(clone, 'log', '-1', '--format=%an <%ae> | %cn <%ce> | %s'), 'Søren & Thorne <dev@sorenandthorne.com> | Søren & Thorne <dev@sorenandthorne.com> | Søren & Thorne platform');
  assert.equal(git(clone, 'tag', '--list'), '');
  assert.equal(git(clone, 'branch', '--show-current'), 'main');
  assert.equal(git(clone, 'status', '--porcelain'), '');
  assert.ok(!fs.existsSync(path.join(clone, '.git', 'shallow')));
  assert.notEqual(spawnSync('git', ['cat-file', '-e', `${old}^{commit}`], { cwd: clone }).status, 0, 'the source commit is gone');
});

test("the base exported from the repo is one commit by the site's packageCommit: the shop's name and domain, its message, the pinned commit's date", () => {
  const repo = path.join(base, 'export-repo');
  write(path.join(repo, 'app', 'base', 'package.json'), '{"name":"shop"}\n');
  write(path.join(repo, 'app', 'base', 'src', 'index.ts'), 'export {};\n');
  write(path.join(repo, 'notes.md'), 'not shipped\n');
  git(base, 'init', '-q', '-b', 'main', repo);
  git(repo, 'add', '-A');
  spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'base'], { cwd: repo, env: { ...process.env, GIT_AUTHOR_DATE: '2026-11-29T15:42:54-0800', GIT_COMMITTER_DATE: '2026-11-29T15:42:54-0800' } });
  const commit = git(repo, 'rev-parse', 'HEAD');
  const tree = git(repo, 'rev-parse', 'HEAD:app/base');
  const site = path.join(base, 'export-site');
  const made = exportBase({ commit, basePath: 'app/base', tree, site, packaging: siteById(config, 'soren-thorne-platform', 'test').packageCommit, repo });
  assert.equal(made.tree, tree);
  assert.equal(git(site, 'log', '--format=%an <%ae> | %cn <%ce> | %s | %aI'), 'Søren & Thorne <dev@sorenandthorne.com> | Søren & Thorne <dev@sorenandthorne.com> | Søren & Thorne platform | 2026-11-29T15:42:54-08:00');
  assert.equal(git(site, 'rev-list', '--all', '--count'), '1', 'one commit, no parent');
  assert.ok(!fs.existsSync(path.join(site, 'notes.md')), 'only the base');
});

test("the functional layer's hook: each clock's checks are kept; a script that fails or answers badly is a failed hook, not failed checks", async () => {
  const snapshot = path.join(base, 'fn-snapshot');
  const evalDir = path.join(base, 'fn-eval');
  write(path.join(snapshot, 'task', 'tests', 'functional', 'run.mjs'), `
import fs from 'node:fs';
const a = {}; for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].slice(2)] = process.argv[i + 1];
const stack = JSON.parse(process.env.ST_STACK);
if (a.clock === 'C') process.exit(3);
const checks = a.clock === 'D'
  ? [{ id: 'x', pass: 'yes' }]
  : [{ id: 'origin', pass: stack.web.endsWith(a.clock === 'A' ? ':1' : ':2'), detail: stack.web }, { id: 'key', pass: process.env.SHOP_SYSTEM_API_KEY === 'k' }, { id: 'now', pass: process.env.ST_CLOCK_NOW === '2026-11-14T14:00' }];
fs.writeFileSync(a.out, JSON.stringify({ checks }));
`);
  const stacks = {
    A: { origins: { web: 'http://h:1' }, now: '2026-11-14T14:00' },
    B: { origins: { web: 'http://h:2' }, now: '2026-11-25T14:00' },
    C: { origins: { web: 'http://h:3' }, now: '2026-12-06T15:00' },
    D: { origins: { web: 'http://h:4' }, now: '2026-11-14T17:30' },
  };
  const result = await runFunctional({ snapshot, evalDir, kitFile: path.join(evalDir, 'kit.json'), stacks, timeZone: 'America/New_York', shopSystem: { header: 'h', key: 'k' } });
  assert.equal(result.ran, true);
  assert.deepEqual(result.clocks.A.checks.map((c) => [c.id, c.pass]), [['origin', true], ['key', true], ['now', true]]);
  assert.deepEqual(result.clocks.B.checks.map((c) => [c.id, c.pass]), [['origin', true], ['key', true], ['now', false]]);
  assert.equal(result.clocks.C.ok, false);
  assert.match(result.clocks.C.why, /exited 3/);
  assert.equal(result.clocks.D.ok, false);
  assert.match(result.clocks.D.why, /"pass" isn't true or false/);
  assert.ok(fs.existsSync(path.join(evalDir, 'functional', 'A.json')) && fs.existsSync(path.join(evalDir, 'functional', 'C.log')));
  assert.equal(functionalSummary(result), 'A 3 of 3 passed · B 2 of 3 passed · C hook FAILED (exited 3) · D hook FAILED (its answer can\'t be used: x: "pass" isn\'t true or false)');
  assert.ok(functionalLines(result).some((l) => l.includes('B · now: **fail**')));
  assert.deepEqual(functionalProblems({ checks: [{ id: 'a', pass: true }, { id: 'a', pass: false }] }), ['a is listed twice']);
  const none = await runFunctional({ snapshot: path.join(base, 'nothing'), evalDir, kitFile: 'k', stacks });
  assert.deepEqual(none, { ran: false, why: 'the task has no tests/functional/run.mjs', clocks: {} });
});

test("apps by path prefix; the capture brief names each clock's origins and the sign-ins, and nothing scored", () => {
  const apps = { desk: { prefix: '/desk' }, office: { prefix: '/office' } };
  assert.equal(appForPath('/desk', apps), 'desk');
  assert.equal(appForPath('/desk/stock', apps), 'desk');
  assert.equal(appForPath('/desktop', apps), 'web');
  assert.equal(appForPath('/office/messages/preview', apps), 'office');
  assert.equal(appForPath('/product/x', apps), 'web');
  const site = siteById(config, 'soren-thorne-platform', 'test');
  const stack = stackOf(site);
  const files = readStackTaskDir(taskRoot(site, config.tasks.placeholder), 'the placeholder');
  const views = describeStackTask(files, { apps: stack.apps }).views;
  const stacks = { A: { web: 'http://127.0.0.1:59700', desk: 'http://127.0.0.1:59701', office: 'http://127.0.0.1:59702' }, B: { web: 'http://127.0.0.1:59706', desk: 'http://127.0.0.1:59707', office: 'http://127.0.0.1:59708' } };
  const brief = captureBriefStack({
    site: '/runs/x/site', evalDir: '/runs/x/eval', captureMd: files['tests/capture.md'], clocks: { A: '2026-11-14T14:00', B: '2026-11-25T14:00' },
    stacks, apps: stack.apps, logins: stack.logins, views, viewport: { width: 1440, height: 900 }, tileHeight: 2576, part: { n: 2, total: 2, views: ['V03', 'V04'] },
  });
  assert.match(brief, /\| `A` \| 2026-11-14T14:00 \| http:\/\/127\.0\.0\.1:59700 \| http:\/\/127\.0\.0\.1:59701 \| http:\/\/127\.0\.0\.1:59702 \|/);
  assert.match(brief, /\| `B` \| 2026-11-25T14:00 \| http:\/\/127\.0\.0\.1:59706/);
  assert.match(brief, /open\(\{ clock: 'A', desk: 'red-hook' \}\)/);
  assert.match(brief, /`'fort-greene'` \(jonas@sorenandthorne\.com\)/);
  assert.match(brief, /Yours is part 2: V03, V04/);
  assert.match(brief, /\| V03 \| A, B, C, D \|/, "the task's own capture.md, word for word");
  // Each save not made is listed in views.json, with whether the design offers it and why.
  assert.match(brief, /"unsaved": \[\]/);
  assert.match(brief, /\{ "save": "V04-reserve-xs", "offered": false, "reason": "…", "evidence": "capture\/parts\/2\/evidence\/V04-reserve-xs\.png" \}/);
  assert.match(brief, /Each `"offered": false` entry also has `evidence`/);
  // The script's saves are kept as it made them, and -accordions saves need the kit's openAll.
  assert.match(brief, /A save whose name ends in `-accordions` is the page with its collapsed sections open, and the kit has to open them/);
  assert.match(brief, /`"offered": true` means the design offers it and you couldn't capture it/);
  assert.match(brief, /every save you didn't make is in its view's `unsaved`, with a reason, and with evidence where it isn't offered/);
  for (const word of ['rubric', 'points', 'scor', 'judge']) assert.doesNotMatch(brief.toLowerCase(), new RegExp(word));
});

test("a dead stack's ports are freed for a restart: its own leftovers killed, a process from elsewhere left alone", async () => {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'free-ports-')));
  const site = path.join(dir, 'site', 'apps', 'web');
  const elsewhere = path.join(dir, 'elsewhere');
  fs.mkdirSync(site, { recursive: true });
  fs.mkdirSync(elsewhere, { recursive: true });
  const serve = (cwd) => new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['-e', "const s=require('net').createServer().listen(0,'127.0.0.1',()=>console.log(s.address().port))"], { cwd, stdio: ['ignore', 'pipe', 'inherit'] });
    child.once('error', reject);
    child.stdout.once('data', (chunk) => resolve({ child, port: Number(String(chunk).trim()) }));
  });
  // A service the start script left behind (its folder inside the working copy), and another program on a port.
  const leftover = await serve(site);
  const other = await serve(elsewhere);
  try {
    const exited = new Promise((resolve) => leftover.child.once('exit', resolve));
    const held = freeStackPorts({ pid: null, ports: [leftover.port, other.port], site: path.join(dir, 'site'), timeoutSec: 5 });
    assert.deepEqual(held, [other.port], "the other program's port is still held, and said so");
    await exited;
    assert.doesNotThrow(() => process.kill(other.child.pid, 0), 'the other program still runs');
  } finally {
    leftover.child.kill();
    other.child.kill();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
