// A site that runs as several services instead of one preview server: Søren & Thorne at scale (the
// V3 platform: storefront, Shop Desk, back office, API, the shop-system and messaging sandboxes).
// Its harness.json entry has a "stack" block, and everything here reads it:
//
//   install      the command that installs dependencies in a fresh clone (npm ci, offline)
//   build        the build (npm run build)
//   start        the command that serves the built platform (npm run start)
//   portVars     the env names the services read their ports from, in order
//   origins      what each port is, by app: { web: "WEB_PORT", desk: "DESK_PORT", … }
//   ready        what answers when an app is up: { web: "/", sandbox: { path: "/", status: [401] } }
//   env          set on every stack (TZ, the shop system's request limit, JOBS off, …)
//   unsetEnv     removed from the inherited environment (a DATABASE_URL would point the API elsewhere)
//   dataEnv      data paths, relative to the stack's own data folder, so stacks never share state
//   clockEnv     the env name the server reads its clock from (ST_CLOCK)
//   clockProbe   where the API says what time it thinks it is ({ app, path, field })
//   portBase, portMax, readyTimeoutSec, host
//
// A run starts one stack per capture clock, each with its own ports, its own data folder and its
// clock in clockEnv, so the clocks run side by side and every clock starts from the seed.
// Ports are claimed in .harness/ports/ (one file per port, created exclusively), so parallel runs
// in other sessions never get the same ones.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { STATE, Stop, sh, git, mustGit, tail, readJson } from './util.mjs';
import { portInUse } from './site.mjs';
import { exportTree } from './repo.mjs';

export const PORTS = path.join(STATE, 'ports');

const DEFAULTS = {
  install: ['npm', 'ci', '--offline', '--no-audit', '--no-fund'],
  build: ['npm', 'run', 'build'],
  env: {},
  unsetEnv: [],
  dataEnv: {},
  clockEnv: null,
  clockProbe: null,
  portBase: 59700,
  portMax: 59999,
  readyTimeoutSec: 90,
  stopTimeoutSec: 10,
  host: '127.0.0.1',
  apps: {},
};

export const hasStack = (site) => !!site && typeof site.stack === 'object' && site.stack !== null;

/** The site's stack block with defaults, checked for what a run needs. */
export function stackOf(site) {
  if (!hasStack(site)) throw new Stop(`harness.json: the site "${site?.id}" has no "stack".`);
  const stack = { ...DEFAULTS, ...site.stack };
  const where = `harness.json: the site "${site.id}"'s stack`;
  for (const key of ['install', 'build', 'start']) {
    if (!Array.isArray(stack[key]) || !stack[key].length) throw new Stop(`${where} needs "${key}" as a command list, e.g. ["npm", "run", "${key}"].`);
  }
  if (!Array.isArray(stack.portVars) || !stack.portVars.length) throw new Stop(`${where} needs "portVars": the env names its services read their ports from.`);
  if (!stack.origins || typeof stack.origins !== 'object') throw new Stop(`${where} needs "origins": which port is which app.`);
  for (const [app, name] of Object.entries(stack.origins)) {
    if (!stack.portVars.includes(name)) throw new Stop(`${where}: origins.${app} names ${name}, which isn't one of its portVars.`);
  }
  if (!stack.ready || typeof stack.ready !== 'object') throw new Stop(`${where} needs "ready": what answers when each app is up.`);
  for (const app of Object.keys(stack.ready)) {
    if (!stack.origins[app]) throw new Stop(`${where}: ready.${app} isn't one of its origins.`);
  }
  if (stack.portMax - stack.portBase + 1 < stack.portVars.length) throw new Stop(`${where}: portBase–portMax is too small for one stack.`);
  return stack;
}

/**
 * The clocks a run captures at, { letter: "YYYY-MM-DDTHH:mm" }: the task's own list (harness.json
 * "clocks"), else every clock its views name, each looked up in the site's capture.clocks. The
 * clocks live in harness config, never in the repo.
 */
export function runClocks(site, { listed = null, views = [] } = {}) {
  const known = site.capture?.clocks ?? {};
  const wanted = listed ?? [...new Set(views.flatMap((v) => v.clocks))].sort();
  if (!wanted.length) throw new Stop('The task names no clock: list them in harness.json ("clocks") or in capture.md\'s views table.');
  const unknown = wanted.filter((c) => typeof known[c] !== 'string');
  if (unknown.length) {
    throw new Stop(`The task captures at clock${unknown.length === 1 ? '' : 's'} ${unknown.join(', ')}, which the site "${site.id}" doesn't define (capture.clocks: ${Object.keys(known).join(', ') || 'none'}).`);
  }
  return Object.fromEntries(wanted.map((c) => [c, known[c]]));
}

// ------------------------------------------------------------------- ports

const claimFile = (port, dir = PORTS) => path.join(dir, `${port}.json`);

/** A claim is stale when the run that made it is no longer in flight (finished, dropped or gone). */
function staleClaim(file, stateDir) {
  const owner = readJson(file, null)?.run;
  if (!owner) return true;
  const state = readJson(path.join(stateDir, owner, 'state.json'), null);
  return !state || ['scored', 'dropped', 'recorded'].includes(state.status);
}

function claimPort(port, run, label, dir, stateDir) {
  const file = claimFile(port, dir);
  const body = `${JSON.stringify({ run, label, at: new Date().toISOString() })}\n`;
  try {
    fs.writeFileSync(file, body, { flag: 'wx' });
    return true;
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
  if (!staleClaim(file, stateDir)) return false;
  fs.rmSync(file, { force: true });
  try {
    fs.writeFileSync(file, body, { flag: 'wx' });
    return true;
  } catch (error) {
    if (error.code === 'EEXIST') return false;
    throw error;
  }
}

/**
 * Claims `count` free ports for a run, from portBase up: each one claimed in .harness/ports/ and
 * checked to have nothing listening on it. Stops when the range runs out (and gives back what it took).
 */
export async function claimPorts(run, count, { portBase, portMax, label = '', dir = PORTS, stateDir = path.join(STATE, 'runs') }) {
  fs.mkdirSync(dir, { recursive: true });
  const got = [];
  for (let port = portBase; port <= portMax && got.length < count; port += 1) {
    if (!claimPort(port, run, label, dir, stateDir)) continue;
    if (await portInUse(port)) {
      // Something outside the harness holds it: give the claim back and go on.
      fs.rmSync(claimFile(port, dir), { force: true });
      continue;
    }
    got.push(port);
  }
  if (got.length < count) {
    for (const port of got) fs.rmSync(claimFile(port, dir), { force: true });
    throw new Stop(`Not enough free ports between ${portBase} and ${portMax} for ${count} more (found ${got.length}). Clean up finished runs (node tools/pilot.mjs cleanup --all) or widen portBase–portMax in harness.json.`);
  }
  return got;
}

/** Gives back every port a run claimed. */
export function releasePorts(run, dir = PORTS) {
  let names = [];
  try {
    names = fs.readdirSync(dir).filter((n) => n.endsWith('.json'));
  } catch {
    return 0;
  }
  let n = 0;
  for (const name of names) {
    const file = path.join(dir, name);
    if (readJson(file, null)?.run === run) {
      fs.rmSync(file, { force: true });
      n += 1;
    }
  }
  return n;
}

// --------------------------------------------------------------- the stack

/** The env one stack runs with: the site's env, its ports, its clock and its own data paths. */
export function stackEnv(stack, { ports, clock = null, dataDir, extra = {} }) {
  if (ports.length !== stack.portVars.length) throw new Error(`stackEnv: ${stack.portVars.length} ports needed, got ${ports.length}`);
  const env = { ...stack.env, ...extra };
  stack.portVars.forEach((name, i) => { env[name] = String(ports[i]); });
  if (stack.clockEnv && clock) env[stack.clockEnv] = clock;
  for (const [name, rel] of Object.entries(stack.dataEnv ?? {})) env[name] = path.join(dataDir, rel);
  return env;
}

/** Each app's origin for a stack's env: { web: "http://127.0.0.1:59700", … }. */
export function stackOrigins(stack, env) {
  return Object.fromEntries(Object.entries(stack.origins).map(([app, name]) => [app, `http://${stack.host}:${env[name]}`]));
}

/** The process env a stack is started with: ours, without unsetEnv, plus the stack's. */
function processEnv(stack, env) {
  const out = { ...process.env };
  for (const name of stack.unsetEnv ?? []) delete out[name];
  // npm's own variables from an outer npm run would point the services' npm at the wrong place.
  for (const name of Object.keys(out)) if (/^npm_/i.test(name)) delete out[name];
  return { ...out, ...env };
}

/** Starts a stack in its own process group, logging to logFile. Returns the group leader's pid. */
export function startStack({ site, stack, env, logFile }) {
  fs.mkdirSync(path.dirname(logFile), { recursive: true });
  const fd = fs.openSync(logFile, 'a');
  const child = spawn(stack.start[0], stack.start.slice(1), {
    cwd: site, env: processEnv(stack, env), detached: true, stdio: ['ignore', fd, fd],
  });
  child.unref();
  fs.closeSync(fd);
  if (!child.pid) throw new Error(`couldn't start ${stack.start.join(' ')} in ${site}`);
  return child.pid;
}

/** Whether a process is there (signal 0); one of another user's counts. */
export const processAlive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === 'EPERM';
  }
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const readySpec = (spec) => (typeof spec === 'string' ? { path: spec, status: null } : { path: spec.path ?? '/', status: spec.status ?? null });

/**
 * Waits until every app in the stack's "ready" answers as it should. Returns the seconds taken.
 * Throws with the end of the log when the stack exits first or the time runs out.
 */
export async function waitReady({ stack, origins, pid, logFile, timeoutSec = stack.readyTimeoutSec }) {
  const started = Date.now();
  const pending = new Map(Object.entries(stack.ready).map(([app, spec]) => [app, readySpec(spec)]));
  const last = {};
  while (pending.size && Date.now() - started < timeoutSec * 1000) {
    if (pid && !processAlive(pid)) {
      throw new Error(`the stack exited before it was ready (waiting for ${[...pending.keys()].join(', ')}):\n${logTail(logFile)}`);
    }
    await Promise.all([...pending].map(async ([app, spec]) => {
      try {
        const response = await fetch(new URL(spec.path, origins[app]), { redirect: 'manual', signal: AbortSignal.timeout(2500) });
        last[app] = response.status;
        const good = spec.status ? spec.status.includes(response.status) : response.status >= 200 && response.status < 400;
        if (good) pending.delete(app);
      } catch (error) {
        last[app] = error.cause?.code ?? error.name;
      }
    }));
    if (pending.size) await sleep(250);
  }
  if (pending.size) {
    throw new Error(`not ready after ${timeoutSec}s: ${[...pending.keys()].map((a) => `${a} (${last[a] ?? 'no answer'})`).join(', ')}\n${logTail(logFile)}`);
  }
  return Math.round((Date.now() - started) / 100) / 10;
}

const logTail = (file) => {
  try {
    return tail(fs.readFileSync(file, 'utf8'), 25);
  } catch {
    return '(no log)';
  }
};

/** The instant a wall-clock time in a time zone stands for, as an ISO string ("2026-11-14T14:00" → "…T19:00:00.000Z"). */
export function instantOf(local, timeZone) {
  const [date, time = '00:00'] = local.split('T');
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute, second = 0] = time.split(':').map(Number);
  const wall = Date.UTC(year, month - 1, day, hour, minute, second);
  if (!timeZone) return new Date(year, month - 1, day, hour, minute, second).toISOString();
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
  });
  const offsetAt = (ms) => {
    const p = Object.fromEntries(format.formatToParts(new Date(ms)).map((part) => [part.type, Number(part.value)]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ms;
  };
  let ms = wall - offsetAt(wall);
  ms = wall - offsetAt(ms);
  return new Date(ms).toISOString();
}

/**
 * Asks the stack's API what time it is, with no clock in the request, so only the server's own
 * clock (clockEnv) answers. { expected, got, ok }; ok null when the site gives no clockProbe.
 */
export async function probeClock({ stack, origins, clock, timeZone }) {
  const probe = stack.clockProbe;
  if (!probe) return { expected: null, got: null, ok: null };
  const expected = instantOf(clock, timeZone);
  try {
    const response = await fetch(new URL(probe.path, origins[probe.app]), { signal: AbortSignal.timeout(5000) });
    const body = await response.json();
    const got = body?.[probe.field ?? 'now'] ?? null;
    return { expected, got, ok: got !== null && new Date(got).toISOString() === expected };
  } catch (error) {
    return { expected, got: `error: ${error.message}`, ok: false };
  }
}

/** The pids listening on a TCP port (lsof), or []. */
function listeners(port) {
  const out = sh('lsof', ['-t', `-iTCP:${port}`, '-sTCP:LISTEN'], { timeoutSec: 20 });
  return out.stdout.split('\n').map((s) => Number(s.trim())).filter((n) => n > 0 && n !== process.pid);
}

/**
 * Stops a stack: SIGTERM to its process group (the start script passes it on to each service),
 * then, for whatever still listens on the stack's own ports after stopTimeoutSec, SIGKILL.
 * Synchronous, so it can run from cleanup. Returns what it had to do.
 */
export function stopStack({ pid, ports = [], stopTimeoutSec = 10 }) {
  const done = { signalled: false, killed: [] };
  if (pid) {
    try {
      process.kill(-pid, 'SIGTERM');
      done.signalled = true;
    } catch {
      // the group is already gone
    }
  }
  const deadline = Date.now() + stopTimeoutSec * 1000;
  let open = ports.filter((p) => listeners(p).length);
  while (open.length && Date.now() < deadline) {
    sleepSync(250);
    open = open.filter((p) => listeners(p).length);
  }
  for (const port of open) {
    for (const holder of listeners(port)) {
      try {
        process.kill(holder, 'SIGKILL');
        done.killed.push(holder);
      } catch {
        // gone in between
      }
    }
  }
  if (pid) {
    try {
      process.kill(-pid, 'SIGKILL');
    } catch {
      // already gone, as it should be
    }
  }
  return done;
}

/** A process's working folder, resolved (lsof), or null when it can't be read. */
export function cwdOf(pid) {
  const out = sh('lsof', ['-a', '-p', String(pid), '-d', 'cwd', '-Fn'], { timeoutSec: 20 });
  const line = out.stdout.split('\n').find((l) => l.startsWith('n'));
  return line ? line.slice(1) : null;
}

/**
 * Frees a dead stack's ports, so it can start again on the same ones: its process group is killed, then
 * whatever still listens on its ports from inside the run's working copy (a service its start script left
 * behind) is killed too. A process from anywhere else is left alone. Returns the ports still held.
 */
export function freeStackPorts({ pid, ports = [], site, timeoutSec = 10 }) {
  if (pid) {
    try {
      process.kill(-pid, 'SIGKILL');
    } catch {
      // already gone, as a dead stack's group is
    }
  }
  let real = null;
  try {
    real = fs.realpathSync(site);
  } catch {
    // no working copy: nothing on the ports can be the stack's
  }
  const own = (holder) => {
    const cwd = real ? cwdOf(holder) : null;
    return !!cwd && (cwd === real || cwd.startsWith(real + path.sep));
  };
  const deadline = Date.now() + timeoutSec * 1000;
  let held = ports.filter((p) => listeners(p).length);
  for (const port of held) {
    for (const holder of listeners(port)) {
      if (!own(holder)) continue;
      try {
        process.kill(holder, 'SIGKILL');
      } catch {
        // gone in between
      }
    }
  }
  while (held.length && Date.now() < deadline) {
    held = held.filter((p) => listeners(p).length);
    if (held.length) sleepSync(250);
  }
  return held;
}

// ------------------------------------------------------- clone and install

/**
 * Turns the clone's one commit into a packaged one: the same tree, a neutral message and author,
 * the base commit's own date, and no parent, as Task 1's Dockerfile packages its base (git init,
 * one commit). Nothing of the source repo's history, messages or names is left in the clone.
 * Returns the new commit.
 */
export function packageCommit(site, { message, name, email }) {
  const tree = mustGit(site, 'rev-parse', 'HEAD^{tree}');
  const old = mustGit(site, 'rev-parse', 'HEAD');
  const when = mustGit(site, 'log', '-1', '--format=%aI');
  const made = sh('git', ['commit-tree', tree, '-m', message], {
    cwd: site,
    env: {
      GIT_AUTHOR_NAME: name, GIT_AUTHOR_EMAIL: email, GIT_AUTHOR_DATE: when,
      GIT_COMMITTER_NAME: name, GIT_COMMITTER_EMAIL: email, GIT_COMMITTER_DATE: when,
    },
  });
  if (!made.ok) throw new Error(`git commit-tree failed in ${site}:\n${made.out.trim()}`);
  const commit = made.stdout.trim();
  mustGit(site, 'checkout', '--quiet', '-B', 'main', commit);
  for (const branch of mustGit(site, 'for-each-ref', '--format=%(refname:short)', 'refs/heads').split('\n').filter(Boolean)) {
    if (branch !== 'main') mustGit(site, 'branch', '-D', branch);
  }
  for (const tag of mustGit(site, 'tag', '--list').split('\n').filter(Boolean)) mustGit(site, 'tag', '--delete', tag);
  // The depth-1 clone's boundary names the old commit; the packaged one has no parent, so it goes.
  fs.rmSync(path.join(site, '.git', 'shallow'), { force: true });
  git(site, 'reflog', 'expire', '--expire=now', '--all');
  git(site, 'gc', '--quiet', '--prune=now');
  if (git(site, 'cat-file', '-e', `${old}^{commit}`).ok) throw new Error(`the source commit ${old} is still in ${site} after packaging`);
  return commit;
}

/**
 * A site whose base is a folder in this repo: the run's site/ is that folder exported at the commit
 * the task pins (git archive, so only committed files), and packaged as one commit with a neutral
 * message and author and the pinned commit's date, with no parent and no history. The packaged
 * commit's tree has to be the base's own tree id (`tree`): the same files, modes and links.
 * Returns the packaged commit.
 */
export function exportBase({ commit, basePath, tree, site, packaging, repo }) {
  if (fs.existsSync(site)) throw new Stop(`${site} already exists. Remove it, or prepare a new run.`);
  exportTree(commit, basePath, site, repo);
  const { message, name, email } = packaging ?? {};
  if (!message || !name || !email) throw new Stop('harness.json: a site with a "base" needs "packageCommit" ({ message, name, email }) for the one commit the run starts from.');
  const when = mustGit(repo, 'log', '-1', '--format=%aI', commit);
  const env = {
    GIT_AUTHOR_NAME: name, GIT_AUTHOR_EMAIL: email, GIT_AUTHOR_DATE: when,
    GIT_COMMITTER_NAME: name, GIT_COMMITTER_EMAIL: email, GIT_COMMITTER_DATE: when,
  };
  const run = (...args) => {
    // No hooks, no signing, no line-ending or ignore rules from anyone's git config: the tree goes in as it is.
    const result = sh('git', ['-c', 'core.hooksPath=/dev/null', '-c', 'commit.gpgSign=false', '-c', 'core.autocrlf=false', '-c', 'core.excludesFile=/dev/null', ...args], { cwd: site, env, timeoutSec: 300 });
    if (!result.ok) throw new Error(`git ${args.join(' ')} failed in ${site}:\n${result.out.trim()}`);
    return result.stdout.trim();
  };
  run('init', '--quiet', '-b', 'main');
  run('add', '--all', '--force');
  const madeTree = run('write-tree');
  if (tree && madeTree !== tree) throw new Error(`the exported base's tree is ${madeTree}, not ${tree} as at ${commit.slice(0, 7)}:${basePath}`);
  const packaged = run('commit-tree', madeTree, '-m', message);
  run('update-ref', 'refs/heads/main', packaged);
  return { commit: packaged, tree: madeTree };
}

const ANSI = /\u001b\[[0-9;]*[A-Za-z]/g;

/**
 * What a check's output says in one line: a test runner's totals (vitest's "Tests  295 passed (295)",
 * "Test Files  73 passed (73)"), the TypeScript errors it found, or its last line.
 */
export function checkSummary(output, ok) {
  const text = String(output ?? '').replace(ANSI, '');
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const files = lines.find((l) => /^Test Files\s+/.test(l));
  const tests = lines.find((l) => /^Tests\s+\d/.test(l));
  if (tests || files) return [files, tests].filter(Boolean).map((l) => l.replace(/\s+/g, ' ')).join('; ');
  const tsErrors = lines.filter((l) => /error TS\d+:/.test(l));
  if (tsErrors.length) return `${tsErrors.length} TypeScript error${tsErrors.length === 1 ? '' : 's'}, the first: ${tsErrors[0].slice(0, 200)}`;
  return ok ? 'passed' : (lines.at(-1) ?? 'no output').slice(0, 200);
}

/**
 * The repo's own checks on the run's result (the site after the build, with the restored paths put
 * back): each command in the stack's "checks" ({ id, command }), one after another, in the clone,
 * with the inherited environment cleaned as for a stack. Each one's output goes to
 * <evalDir>/checks/<id>.log. Returns { ran, checks: [{ id, command, ok, code, seconds, summary }] }.
 */
export function runChecks({ site, stack, evalDir, timeoutSec = 900, extra = [] }) {
  // The site's checks, then any the task adds (harness.json "checks" on the task), each id once.
  const list = [...(Array.isArray(stack.checks) ? stack.checks : []), ...(Array.isArray(extra) ? extra : [])]
    .filter((check, i, all) => all.findIndex((c) => c.id === check.id) === i);
  if (!list.length) return { ran: false, why: 'the site lists no checks ("stack.checks")', checks: [], passed: null, failed: [] };
  const checks = [];
  for (const check of list) {
    const started = Date.now();
    const result = spawnSync(check.command[0], check.command.slice(1), {
      cwd: site, encoding: 'utf8', timeout: (check.timeoutSec ?? timeoutSec) * 1000, maxBuffer: 256 * 1024 * 1024,
      env: { ...processEnv(stack, {}), CI: '1', FORCE_COLOR: '0', npm_config_update_notifier: 'false' },
    });
    const out = `${result.stdout ?? ''}${result.stderr ?? ''}${result.error?.code === 'ETIMEDOUT' ? `\n(timed out after ${check.timeoutSec ?? timeoutSec}s)` : ''}`;
    fs.mkdirSync(path.join(evalDir, 'checks'), { recursive: true });
    fs.writeFileSync(path.join(evalDir, 'checks', `${check.id}.log`), out);
    const ok = result.status === 0;
    checks.push({ id: check.id, command: check.command.join(' '), ok, code: result.status, seconds: Math.round((Date.now() - started) / 100) / 10, summary: checkSummary(out, ok) });
  }
  // What a guard on the repo's checks reads (G-checks): whether they all passed, and which didn't.
  return { ran: true, checks, passed: checks.every((c) => c.ok), failed: checks.filter((c) => !c.ok).map((c) => c.id) };
}

/** One line for the commands and RUN.md: "typecheck passed (31s) · unit-tests passed: Tests 295 passed (295) (74s)". */
export function checksText(result) {
  if (!result) return 'not run';
  if (!result.ran) return `not run: ${result.why}`;
  return result.checks.map((c) => `${c.id} ${c.ok ? 'passed' : '**failed**'}${c.summary && c.summary !== 'passed' ? `: ${c.summary}` : ''} (${c.seconds}s)`).join(' · ');
}

/** Runs the stack's install command in the clone (npm ci, offline from the cache). */
export function installStack({ site, stack }) {
  const started = Date.now();
  const result = sh(stack.install[0], stack.install.slice(1), { cwd: site, timeoutSec: 600, env: { npm_config_update_notifier: 'false' } });
  if (!result.ok) throw new Error(`${stack.install.join(' ')} failed in ${site}:\n${tail(result.out)}`);
  return `${stack.install.join(' ')} (${Math.round((Date.now() - started) / 100) / 10}s)`;
}

/** Runs the stack's build command. { ok, seconds, log } like buildSite(). */
export function buildStack({ site, stack, timeoutSec }) {
  const started = Date.now();
  const result = sh(stack.build[0], stack.build.slice(1), { cwd: site, timeoutSec, env: { npm_config_update_notifier: 'false' } });
  return { ok: result.ok, seconds: Math.round((Date.now() - started) / 100) / 10, log: result.out };
}

// ------------------------------------------------------------------ restore

const covers = (entry, file) => (entry.endsWith('/') ? file.startsWith(entry) : file === entry);
// Inside a restored folder, these are build output and installs, not the agent's files.
const BUILT = /(^|\/)(node_modules|dist)(\/|$)/;

/**
 * Puts paths back from the base commit before the capture build: a folder (ending in "/") as a
 * whole, a file on its own, whatever the run did (edited, added, deleted or renamed files, and
 * git-ignored files it left there, such as an .env). `changed` is every path the run's patch
 * touches, both sides of renames. Returns { touched, entries }: touched is one flag for the whole
 * list, the deduction the task's scorer decides on; entries say what was found and put back.
 */
export function restoreFromBase({ site, commit, paths, changed }) {
  const entries = [];
  for (const rel of paths) {
    const files = changed.filter((f) => covers(rel, f));
    const ignoredOut = git(site, 'ls-files', '--others', '--ignored', '--exclude-standard', '--directory', '--', rel);
    const ignored = ignoredOut.ok ? ignoredOut.stdout.split('\n').filter((f) => f && !BUILT.test(f.slice(rel.endsWith('/') ? rel.length : 0))) : [];
    const inBase = git(site, 'cat-file', '-e', `${commit}:${rel.replace(/\/$/, '')}`).ok;
    if (!files.length && !ignored.length) {
      entries.push({ path: rel, touched: false, inBase });
      continue;
    }
    let ok = true;
    let note = 'put back from the base';
    if (inBase) {
      const back = git(site, 'restore', `--source=${commit}`, '--staged', '--worktree', '--', rel);
      ok = back.ok;
      if (!ok) note = back.out.trim().slice(0, 300);
    } else {
      // Not in the base at all: whatever the run added there goes.
      const removed = git(site, 'rm', '-r', '-q', '--cached', '--ignore-unmatch', '--', rel);
      fs.rmSync(path.join(site, rel), { recursive: true, force: true });
      ok = removed.ok;
      note = ok ? 'not in the base: removed' : removed.out.trim().slice(0, 300);
    }
    for (const f of ignored) fs.rmSync(path.join(site, f), { recursive: true, force: true });
    entries.push({ path: rel, touched: true, inBase, files, ignored, ok, note });
  }
  return { touched: entries.some((e) => e.touched), entries };
}
