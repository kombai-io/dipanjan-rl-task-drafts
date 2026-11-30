// The launcher: the folder a pilot session is opened in. Claude Code tells every subagent, the
// task-runner included, the session's working directory and its scratchpad (named after that
// directory), so neither may say what this is (QUALITY.md A6). The launcher lives outside this repo
// at a path that reads as ordinary work (by default ~/_code/workspace), is not a git repo, and holds
// only what a session needs: a copy of the harness's .claude/ (agents, commands, settings whose
// guard hook runs this repo's guard by its absolute path) and tools/pilot.mjs, which runs this
// repo's pilot.mjs. It is generated from harness/ (`node tools/launcher.mjs`), so the repo stays the
// source of truth, and the preflight refuses a launcher that no longer matches it.
//
// The repo records where the launcher is in .harness/launcher.json (local, ignored): the guard and
// pilot.mjs find it there, never by being opened in it.
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT, REPO, STATE, Stop, readJson, writeJson, git } from './util.mjs';

export const DEFAULT_LAUNCHER = path.join(os.homedir(), '_code', 'workspace');
export const LAUNCHER_FILE = path.join(STATE, 'launcher.json');
const MARKER = path.join('.claude', 'launcher.json');

/** Words a launcher's path, and so the scratchpad named after it, may not hold. */
const CUE_WORDS = ['environment', 'harness', 'eval', 'pilot', 'bench', 'test-run', 'testrun', 'runs', 'task', 'placeholder', 'sonnet', 'opus', 'haiku', 'fable', 'claude-code'];

/** The cue words in a path (case-insensitive), "RL" as a word or a name's start (RLEnvironments). */
export function cuesIn(text) {
  const lower = String(text).toLowerCase();
  const found = CUE_WORDS.filter((w) => lower.includes(w));
  if (/(^|[^a-z])rl([^a-z]|$)/i.test(String(text)) || /rl[-_]?env/i.test(String(text))) found.push('RL');
  return found;
}

/** The folder Claude Code names a project's transcripts and scratchpads after: the path with every other character a dash. */
export const projectSlug = (dir) => path.resolve(dir).replace(/[^A-Za-z0-9]/g, '-');

/** Where the repo's launcher is, from .harness/launcher.json, or null. */
export function launcherPath(stateFile = LAUNCHER_FILE) {
  const at = readJson(stateFile, null)?.path;
  return typeof at === 'string' && at ? at : null;
}

/** The harness files a launcher is made from, as { relative path: bytes }. */
function sources(harness) {
  const out = {};
  for (const kind of ['agents', 'commands']) {
    const dir = path.join(harness, '.claude', kind);
    for (const name of fs.existsSync(dir) ? fs.readdirSync(dir).filter((n) => n.endsWith('.md')).sort() : []) {
      out[`.claude/${kind}/${name}`] = fs.readFileSync(path.join(dir, name));
    }
  }
  const settings = path.join(harness, '.claude', 'settings.json');
  if (!fs.existsSync(settings)) throw new Stop(`${settings} is missing: the launcher's settings are made from it.`);
  out['.claude/settings.json'] = fs.readFileSync(settings);
  return out;
}

/** One hash over the sources and where they are, so a launcher made from another checkout is stale too. */
function sourceHash(harness) {
  const hash = crypto.createHash('sha256').update(path.resolve(harness));
  for (const [rel, bytes] of Object.entries(sources(harness))) hash.update(`\0${rel}\0`).update(bytes);
  return hash.digest('hex');
}

/** The launcher's settings: the harness's, with the guard hook pointed at the harness's own guard. */
function launcherSettings(harness, bytes) {
  const settings = JSON.parse(bytes.toString('utf8'));
  const guard = path.join(path.resolve(harness), '.claude', 'hooks', 'guard.py');
  for (const groups of Object.values(settings.hooks ?? {})) {
    for (const group of groups ?? []) {
      for (const hook of group.hooks ?? []) {
        if (typeof hook.command === 'string') hook.command = hook.command.replace('$CLAUDE_PROJECT_DIR/.claude/hooks/guard.py', guard);
      }
    }
  }
  return `${JSON.stringify(settings, null, 2)}\n`;
}

const WRAPPER = (pilot) => `#!/usr/bin/env node
// Made by the harness's tools/launcher.mjs: runs its pilot.mjs with these arguments. Don't edit;
// make the launcher again instead.
import { spawnSync } from 'node:child_process';
const result = spawnSync(process.execPath, [${JSON.stringify(pilot)}, ...process.argv.slice(2)], { stdio: 'inherit' });
process.exit(result.status ?? 1);
`;

/**
 * Why a folder can't be a launcher: inside this repo or the harness, inside any git repo, holding a
 * cue word, or (when it exists) holding things this generator didn't make.
 */
export function launcherProblems(folder, { harness = ROOT } = {}) {
  const at = path.resolve(folder);
  const problems = [];
  const repoRoot = path.resolve(REPO);
  if (at === repoRoot || at.startsWith(repoRoot + path.sep) || at.startsWith(path.resolve(harness) + path.sep)) problems.push('it is inside the repo');
  const cues = cuesIn(at);
  if (cues.length) problems.push(`its path holds ${cues.join(', ')}`);
  let probe = at;
  while (!fs.existsSync(probe) && path.dirname(probe) !== probe) probe = path.dirname(probe);
  if (git(probe, 'rev-parse', '--show-toplevel').ok) problems.push(`it is inside a git repo (${git(probe, 'rev-parse', '--show-toplevel').stdout.trim()}), so every agent would be told about that repo`);
  if (fs.existsSync(at)) {
    const ours = fs.existsSync(path.join(at, MARKER));
    const entries = fs.readdirSync(at).filter((n) => n !== '.DS_Store');
    if (!ours && entries.length) problems.push(`it already holds files this generator didn't make (${entries.slice(0, 5).join(', ')})`);
    for (const name of ['CLAUDE.md', 'CLAUDE.local.md', 'AGENTS.md']) if (fs.existsSync(path.join(at, name))) problems.push(`it holds a ${name}`);
  }
  return problems;
}

/**
 * Makes (or makes again) the launcher at `folder` from `harness`, and, with `register`, records it in
 * the harness's .harness/launcher.json. Returns { folder, files }.
 */
export function makeLauncher(folder, { harness = ROOT, register = true, stateFile = LAUNCHER_FILE } = {}) {
  const at = path.resolve(folder);
  const problems = launcherProblems(at, { harness });
  if (problems.length) throw new Stop(`${at} can't be the launcher: ${problems.join('; ')}.`);
  const files = sources(harness);
  // Only what an earlier run of this generator made is replaced.
  fs.rmSync(path.join(at, '.claude'), { recursive: true, force: true });
  fs.rmSync(path.join(at, 'tools'), { recursive: true, force: true });
  const written = [];
  for (const [rel, bytes] of Object.entries(files)) {
    const to = path.join(at, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, rel === '.claude/settings.json' ? launcherSettings(harness, bytes) : bytes);
    written.push(rel);
  }
  const wrapper = path.join(at, 'tools', 'pilot.mjs');
  fs.mkdirSync(path.dirname(wrapper), { recursive: true });
  fs.writeFileSync(wrapper, WRAPPER(path.join(path.resolve(harness), 'tools', 'pilot.mjs')));
  fs.chmodSync(wrapper, 0o755);
  written.push('tools/pilot.mjs');
  writeJson(path.join(at, MARKER), { harness: path.resolve(harness), hash: sourceHash(harness), made: new Date().toISOString() });
  if (register) writeJson(stateFile, { path: at });
  return { folder: at, files: written };
}

/**
 * The registered launcher's state: { path, ok, problems }. ok is false when it is missing, made
 * from another checkout, or older than the harness's .claude/.
 */
export function launcherStatus({ harness = ROOT, stateFile = LAUNCHER_FILE } = {}) {
  const at = launcherPath(stateFile);
  if (!at) return { path: null, ok: false, problems: ['no launcher is registered (node tools/launcher.mjs makes one)'] };
  const problems = [];
  const marker = readJson(path.join(at, MARKER), null);
  if (!marker) problems.push(`${at} has no launcher in it`);
  else if (marker.harness !== path.resolve(harness)) problems.push(`it was made from another harness (${marker.harness})`);
  else if (marker.hash !== sourceHash(harness)) problems.push("the harness's agents, commands or settings have changed since it was made");
  return { path: at, ok: !problems.length, problems };
}
