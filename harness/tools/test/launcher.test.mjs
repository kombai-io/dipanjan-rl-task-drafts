// The launcher (lib/launcher.mjs): the folder pilot sessions open in. Claude Code tells every subagent
// the session's working directory and a scratchpad named after it, so neither may name this repo or
// what it is for (QUALITY.md A6). It is made from the harness's .claude/, outside the repo, and the
// preflight refuses one that no longer matches.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT } from '../lib/util.mjs';
import { DEFAULT_LAUNCHER, cuesIn, projectSlug, makeLauncher, launcherStatus, launcherProblems, launcherPath } from '../lib/launcher.mjs';

// The words the owner listed: none may be in the launcher's path or its scratchpad's name.
const WORDS = /rl[-_]?env|(^|[^a-z])rl([^a-z]|$)|environments?|harness|eval|pilot|bench|test-?run|runs|task|placeholder|sonnet|opus|haiku|fable/i;
const lab = path.join(fs.realpathSync(os.tmpdir()), `ws-${crypto.randomBytes(4).toString('hex')}`);
after(() => fs.rmSync(lab, { recursive: true, force: true }));

/** The scratchpad Claude Code gives a session opened in `dir`. */
const scratchpad = (dir) => `/tmp/claude-${process.getuid()}/${projectSlug(dir)}/00000000-0000-4000-8000-000000000000/scratchpad`;

test('the default launcher, and the scratchpad named after it, hold none of the words', () => {
  assert.equal(DEFAULT_LAUNCHER, path.join(os.homedir(), '_code', 'workspace'));
  assert.doesNotMatch(DEFAULT_LAUNCHER, WORDS);
  assert.doesNotMatch(projectSlug(DEFAULT_LAUNCHER), WORDS);
  assert.doesNotMatch(scratchpad(DEFAULT_LAUNCHER), WORDS);
  assert.deepEqual(cuesIn(DEFAULT_LAUNCHER), []);
  assert.equal(projectSlug('/u/someone/_code/workspace'), '-u-someone--code-workspace', 'as Claude Code names the folder');
  // The harness's own folder, which sessions used to open in, is what this replaces.
  assert.match(ROOT, WORDS);
  assert.deepEqual(cuesIn('/u/someone/_code/_RLEnvironments/harness'), ['environment', 'harness', 'RL']);
  assert.ok(cuesIn(projectSlug('/u/someone/_code/_RLEnvironments/harness')).length);
});

test("the registered launcher, if this machine has one, holds none of the words", (t) => {
  const at = launcherPath();
  if (!at) return t.skip('no launcher on this machine');
  assert.doesNotMatch(at, WORDS);
  assert.doesNotMatch(scratchpad(at), WORDS);
});

test("a launcher is the harness's agents, commands and settings, with the guard by its absolute path, and a pilot.mjs that runs the harness's", () => {
  const at = path.join(lab, 'workspace');
  const stateFile = path.join(lab, 'launcher.json');
  const made = makeLauncher(at, { register: true, stateFile });
  assert.equal(made.folder, at);
  assert.deepEqual(JSON.parse(fs.readFileSync(stateFile, 'utf8')), { path: at });
  for (const kind of ['agents', 'commands']) {
    for (const name of fs.readdirSync(path.join(ROOT, '.claude', kind))) {
      assert.equal(fs.readFileSync(path.join(at, '.claude', kind, name), 'utf8'), fs.readFileSync(path.join(ROOT, '.claude', kind, name), 'utf8'), `${kind}/${name} as the harness has it`);
    }
  }
  const settings = JSON.parse(fs.readFileSync(path.join(at, '.claude', 'settings.json'), 'utf8'));
  const source = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude', 'settings.json'), 'utf8'));
  assert.equal(settings.hooks.PreToolUse[0].hooks[0].command, `python3 -I "${path.join(ROOT, '.claude', 'hooks', 'guard.py')}" settings`, "the harness's own guard");
  assert.deepEqual({ ...settings, hooks: null }, { ...source, hooks: null }, 'everything else as the harness has it');
  assert.ok(!fs.existsSync(path.join(at, '.claude', 'hooks')), 'no copy of the guard to drift');
  assert.ok(!fs.existsSync(path.join(at, '.git')), 'not a git repo');
  // Its pilot.mjs is the harness's: run from the launcher, as a session there runs it.
  const status = spawnSync(process.execPath, ['tools/pilot.mjs', 'status'], { cwd: at, encoding: 'utf8' });
  assert.equal(status.status, 0, status.stderr);
  assert.match(status.stdout, /^Runs not finished:/m);
  assert.deepEqual(launcherStatus({ stateFile }), { path: at, ok: true, problems: [] });
  // Made again in place: what the generator made is replaced, and nothing else is left over.
  fs.writeFileSync(path.join(at, '.claude', 'agents', 'old.md'), 'x');
  makeLauncher(at, { register: false });
  assert.ok(!fs.existsSync(path.join(at, '.claude', 'agents', 'old.md')));
});

test("a launcher no longer matching the harness is reported, and a folder that can't be one is refused", () => {
  // A harness of its own, so its files can change.
  const harness = path.join(lab, 'copy', 'tools-home');
  fs.mkdirSync(path.join(harness, '.claude', 'agents'), { recursive: true });
  fs.mkdirSync(path.join(harness, '.claude', 'commands'), { recursive: true });
  fs.writeFileSync(path.join(harness, '.claude', 'agents', 'task-runner.md'), 'one\n');
  fs.writeFileSync(path.join(harness, '.claude', 'commands', 'pilot.md'), 'go\n');
  fs.writeFileSync(path.join(harness, '.claude', 'settings.json'), JSON.stringify({ hooks: { PreToolUse: [{ matcher: '*', hooks: [{ type: 'command', command: 'python3 -I "$CLAUDE_PROJECT_DIR/.claude/hooks/guard.py" settings' }] }] } }));
  const at = path.join(lab, 'desk');
  const stateFile = path.join(lab, 'other.json');
  makeLauncher(at, { harness, stateFile });
  assert.equal(launcherStatus({ harness, stateFile }).ok, true);
  fs.writeFileSync(path.join(harness, '.claude', 'agents', 'task-runner.md'), 'two\n');
  assert.deepEqual(launcherStatus({ harness, stateFile }).problems, ["the harness's agents, commands or settings have changed since it was made"]);
  assert.deepEqual(launcherStatus({ harness: ROOT, stateFile }).problems, [`it was made from another harness (${harness})`]);
  assert.match(launcherStatus({ harness, stateFile: path.join(lab, 'none.json') }).problems[0], /no launcher is registered/);

  // Folders that can't be the launcher.
  const repo = path.join(lab, 'repo');
  fs.mkdirSync(repo);
  spawnSync('git', ['init', '-q', repo]);
  assert.match(launcherProblems(path.join(repo, 'work'), { harness }).join('; '), /inside a git repo/);
  assert.match(launcherProblems(path.join(lab, 'harness-runs'), { harness }).join('; '), /its path holds harness, runs/);
  const busy = path.join(lab, 'busy');
  fs.mkdirSync(busy);
  fs.writeFileSync(path.join(busy, 'notes.txt'), 'mine');
  assert.match(launcherProblems(busy, { harness }).join('; '), /already holds files this generator didn't make \(notes\.txt\)/);
  assert.throws(() => makeLauncher(busy, { harness, register: false }), /can't be the launcher/);
  assert.equal(fs.readFileSync(path.join(busy, 'notes.txt'), 'utf8'), 'mine', 'and nothing of it touched');
  assert.match(launcherProblems(path.join(ROOT, 'x'), { harness }).join('; '), /inside the repo/);
});
