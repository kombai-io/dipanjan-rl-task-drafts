// Paths, config and small helpers shared by the pilot scripts.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
// The repo the harness lives in: its parent repo when the harness is a folder in one (the repo root
// holds the apps, their bases and tasks), or the harness's own folder when it is a repo of its own.
// Relative paths in harness.json are relative to it.
export const REPO = (() => {
  const top = spawnSync('git', ['rev-parse', '--show-toplevel'], { cwd: ROOT, encoding: 'utf8' });
  return top.status === 0 && top.stdout.trim() ? fs.realpathSync(top.stdout.trim()) : ROOT;
})();
/** A path from harness.json: absolute as it is, or relative to the repo. */
export const repoPath = (value) => (typeof value === 'string' ? path.resolve(REPO, value) : value);
/**
 * A path's spellings, longest first: as given, and on macOS its other one, since /tmp and /var are
 * links into /private. A tool that resolves the link writes /private/tmp/…, so a swap of the path
 * for a placeholder has to take that whole, or it leaves `/private<site>`.
 */
export function pathSpellings(p) {
  const out = new Set([p]);
  const linked = /^\/private(\/(?:tmp|var)(?:\/|$).*)$/.exec(p);
  if (linked) out.add(linked[1]);
  else if (/^\/(?:tmp|var)(?:\/|$)/.test(p)) out.add(`/private${p}`);
  return [...out].sort((a, b) => b.length - a.length);
}
/** A text with every spelling of a path swapped for a placeholder. */
export const swapPath = (text, p, to) => pathSpellings(p).reduce((out, form) => out.split(form).join(to), text);
// Run workspaces (each run's eval/, screenshots included, and RUN.md) live in the repo's ignored
// _runs/. A run's record, without screenshots, is copied to its task's runs/ folder and committed
// there (lib/publish.mjs): <app>/tasks/<task>/runs/<run>/ for a task in this repo, else the
// harness's own runs/.
export const RUNS = path.join(REPO, '_runs');
export const RECORDS_ELSEWHERE = path.join(ROOT, 'runs');

// The working copy the task-runner is given lives outside this repo, at a path that reads like any
// developer's checkout and says nothing about runs, tasks, models or this repo:
// <checkout root>/<random id>/<name> (the site's checkoutName, e.g. /tmp/code/3f9a2c1d/soren-thorne).
// Everything else of a run stays in _runs/<run>/. PILOT_CHECKOUT_ROOT moves the root (tests do).
export const CHECKOUTS = path.resolve(process.env.PILOT_CHECKOUT_ROOT || '/tmp/code');
const CHECKOUT_ID = /^[0-9a-f]{8}$/;

/** A new, empty checkout folder for one run: <root>/<random id>/, claimed with mkdir. Returns <root>/<id>/<name>. */
export function claimCheckout(name) {
  fs.mkdirSync(CHECKOUTS, { recursive: true });
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const id = crypto.randomBytes(4).toString('hex');
    if (/^\d+$/.test(id)) continue; // all digits could read as a date
    try {
      fs.mkdirSync(path.join(CHECKOUTS, id));
      return path.join(CHECKOUTS, id, name);
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
  }
  throw new Error(`Couldn't claim a checkout folder in ${CHECKOUTS}.`);
}

/** True when a path is a checkout this harness claimed: <checkout root>/<8 hex>/<name>. */
export const isCheckout = (site) => typeof site === 'string' && path.dirname(path.dirname(site)) === CHECKOUTS && CHECKOUT_ID.test(path.basename(path.dirname(site)));

/** Removes a run's checkout (its <id>/ folder), and only a checkout. Returns whether it did. */
export function removeCheckout(site) {
  if (!isCheckout(site) || process.env.PILOT_KEEP_CHECKOUTS === '1') return false;
  fs.rmSync(path.dirname(site), { recursive: true, force: true });
  return true;
}
export const JUDGING = path.join(ROOT, 'judging');
export const STATE = path.join(ROOT, '.harness');
export const ACTIVE = path.join(STATE, 'active');
export const HEARTBEATS = path.join(STATE, 'heartbeat');
export const KIT = path.join(ROOT, 'tools', 'capture-kit.mjs');

/** Something to tell the user, as opposed to a bug. The CLI prints it and exits 1. */
export class Stop extends Error {}

export function loadConfig() {
  const file = path.join(ROOT, 'harness.json');
  let config;
  try {
    config = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Stop(`Can't read harness.json: ${error.message}`);
  }
  // Each site and task is checked when it is used (lib/sites.mjs), so a half-written
  // entry for one site doesn't stop runs on another.
  for (const key of ['sites', 'tasks', 'defaults', 'models', 'viewport']) {
    if (config[key] === undefined) throw new Stop(`harness.json has no "${key}".`);
  }
  return config;
}

export function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    if (fallback !== undefined) return fallback;
    throw error;
  }
}

export function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
}

export function writeText(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

/** Run a command and return { ok, code, out }. Never throws on a non-zero exit. */
export function sh(command, args, { cwd, timeoutSec = 120, env } = {}) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    timeout: timeoutSec * 1000,
    maxBuffer: 64 * 1024 * 1024,
    env: env ? { ...process.env, ...env } : process.env,
  });
  const out = `${result.stdout ?? ''}${result.stderr ?? ''}`;
  const timedOut = result.error?.code === 'ETIMEDOUT';
  return {
    ok: result.status === 0,
    code: result.status,
    out: timedOut ? `${out}\n(timed out after ${timeoutSec}s)` : result.error && !out ? String(result.error) : out,
    stdout: result.stdout ?? '',
    timedOut,
  };
}

export function git(cwd, ...args) {
  return sh('git', args, { cwd });
}

/** Like git(), but a failure is a bug worth stopping for. */
export function mustGit(cwd, ...args) {
  const result = git(cwd, ...args);
  if (!result.ok) throw new Error(`git ${args.join(' ')} failed in ${cwd}:\n${result.out.trim()}`);
  return result.stdout.trim();
}

const pad = (n) => String(n).padStart(2, '0');

/** 20261109-101500, local time. */
export function stamp(date = new Date()) {
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
    `-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}

/** 2026-11-09T10:15:00-0800, local time with its offset. */
export function localIso(date = new Date()) {
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  const abs = Math.abs(offset);
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}` +
    `${sign}${pad(Math.floor(abs / 60))}${pad(abs % 60)}`
  );
}

export function tail(text, lines = 30) {
  const all = text.trimEnd().split('\n');
  return all.slice(-lines).join('\n');
}

// ---- runs in flight -------------------------------------------------------
// One file per run, .harness/active/<run>.json, says which session the run
// belongs to and which of its folders an agent may use right now. The guard
// reads these. A run only ever writes and removes its own file, so sessions
// working here at the same time don't touch each other's.

const activeFile = (run) => path.join(ACTIVE, `${run}.json`);

/**
 * Write a run's active file. `exclusive` fails (returns false) if the run
 * already has one, which is how a second session is kept off the same run.
 * Otherwise the file is replaced in one step, so the guard never reads half of it.
 */
export function setActive(entry, { exclusive = false } = {}) {
  fs.mkdirSync(ACTIVE, { recursive: true });
  const text = JSON.stringify(entry, null, 2) + '\n';
  if (exclusive) {
    try {
      fs.writeFileSync(activeFile(entry.run), text, { flag: 'wx' });
      return true;
    } catch (error) {
      if (error.code === 'EEXIST') return false;
      throw error;
    }
  }
  const temp = `${activeFile(entry.run)}.${process.pid}.tmp`;
  fs.writeFileSync(temp, text);
  fs.renameSync(temp, activeFile(entry.run));
  return true;
}

export function getActive(run) {
  return readJson(activeFile(run), null);
}

export function clearActive(run) {
  fs.rmSync(activeFile(run), { force: true });
}

export function listActive() {
  let names;
  try {
    names = fs.readdirSync(ACTIVE).filter((name) => name.endsWith('.json'));
  } catch {
    return [];
  }
  return names.sort().map((name) => readJson(path.join(ACTIVE, name), null)).filter(Boolean);
}

/** Every file under dir, as paths relative to it, sorted. */
export function listFiles(dir, base = dir) {
  let out = [];
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(listFiles(full, base));
    else out.push(path.relative(base, full));
  }
  return out.sort();
}

export const num = (n) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100));
