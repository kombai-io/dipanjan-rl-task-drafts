// Several sessions at once: names are claimed atomically, and commits touch
// only the run's own folder and wait for each other. Each test starts real
// processes at the same moment, the way separate Claude Code sessions would.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const LIB = path.resolve(import.meta.dirname, '..', 'lib');
let base;

before(() => {
  base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'concurrency-test-')));
});
after(() => fs.rmSync(base, { recursive: true, force: true }));

/** Run a snippet in its own node process; resolves with what it printed as JSON. */
function child(code) {
  return new Promise((resolve, reject) => {
    const proc = spawn(process.execPath, ['--input-type=module', '-e', code], { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    proc.stdout.on('data', (chunk) => (out += chunk));
    proc.stderr.on('data', (chunk) => (err += chunk));
    proc.on('close', (code_) => (code_ === 0 ? resolve(JSON.parse(out)) : reject(new Error(err || `exit ${code_}`))));
  });
}

const claim = (dir, name, n) =>
  child(`
    import { claimRuns } from ${JSON.stringify(path.join(LIB, 'claim.mjs'))};
    const claimed = claimRuns({ runsDir: ${JSON.stringify(path.join(dir, 'runs'))}, groupsDir: ${JSON.stringify(path.join(dir, 'groups'))}, base: ${JSON.stringify(name)}, n: ${n} });
    console.log(JSON.stringify(claimed));
  `);

test('eight sessions asking for the same run name each get their own', async () => {
  const dir = path.join(base, 'single');
  const name = '20261109-101500-T1a-sonnet';
  const claims = await Promise.all(Array.from({ length: 8 }, () => claim(dir, name, 1)));
  const runs = claims.map((c) => c.runs[0]).sort();
  assert.equal(new Set(runs).size, 8, 'no name was handed out twice');
  assert.deepEqual(runs, [name, ...[2, 3, 4, 5, 6, 7, 8].map((k) => `${name}-${k}`)].sort(), 'taken names get -2, -3 …');
  assert.deepEqual(fs.readdirSync(path.join(dir, 'runs')).sort(), runs, 'and every run folder exists');
});

test('groups of runs claimed at the same moment never share a folder', async () => {
  const dir = path.join(base, 'groups');
  const name = '20261109-101500-T1b-opus';
  // Four groups of three and four single runs, all with the same base name.
  const claims = await Promise.all([
    ...Array.from({ length: 4 }, () => claim(dir, name, 3)),
    ...Array.from({ length: 4 }, () => claim(dir, name, 1)),
  ]);
  const runs = claims.flatMap((c) => c.runs);
  assert.equal(runs.length, 16);
  assert.equal(new Set(runs).size, 16, 'no run folder was handed out twice');
  assert.equal(new Set(claims.map((c) => c.group)).size, 8, 'and no group name');
  assert.deepEqual(fs.readdirSync(path.join(dir, 'runs')).sort(), [...runs].sort(), 'nothing half-claimed is left behind');
  for (const { group, runs: own } of claims) {
    assert.deepEqual(own, own.length === 1 ? [group] : [1, 2, 3].map((k) => `${group}-${k}`), `${group}: runs are named after their group`);
  }
});

test('a run folder that already exists (say, from history) is never reused', async () => {
  const dir = path.join(base, 'existing');
  const name = '20261109-101500-T2a-haiku';
  fs.mkdirSync(path.join(dir, 'runs', `${name}-2`), { recursive: true }); // run 2 of an old group, already on disk
  const group = await claim(dir, name, 2); // would need <name>-1 and <name>-2
  assert.deepEqual(group, { group: `${name}-2`, runs: [`${name}-2-1`, `${name}-2-2`] });
  assert.equal(fs.existsSync(path.join(dir, 'runs', `${name}-1`)), false, 'the folder it had to give back is gone');
  const single = await claim(dir, name, 1);
  assert.deepEqual(single, { group: name, runs: [name] });
});

const git = (repo, ...args) => {
  const result = spawnSync('git', args, { cwd: repo, encoding: 'utf8' });
  assert.equal(result.status, 0, `git ${args.join(' ')}: ${result.stderr}`);
  return result.stdout.trim();
};

function newRepo(name) {
  const repo = path.join(base, name);
  fs.mkdirSync(repo, { recursive: true });
  git(repo, 'init', '--quiet');
  git(repo, 'config', 'user.email', 'test@example.com');
  git(repo, 'config', 'user.name', 'Test');
  fs.writeFileSync(path.join(repo, '.gitignore'), 'runs/*/site/\n');
  git(repo, 'add', '-A');
  git(repo, 'commit', '--quiet', '-m', 'Harness');
  return repo;
}

function makeRun(repo, run) {
  fs.mkdirSync(path.join(repo, 'runs', run, 'eval', 'screens'), { recursive: true });
  fs.mkdirSync(path.join(repo, 'runs', run, 'site'), { recursive: true });
  fs.writeFileSync(path.join(repo, 'runs', run, 'RUN.md'), `# ${run}\n`);
  fs.writeFileSync(path.join(repo, 'runs', run, 'eval', 'score.json'), '{}\n');
  fs.writeFileSync(path.join(repo, 'runs', run, 'eval', 'screens', 'B1.png'), run.repeat(2000));
  fs.writeFileSync(path.join(repo, 'runs', run, 'site', 'index.html'), 'not committed');
}

const commitRun = (repo, run) =>
  child(`
    import { commitPaths } from ${JSON.stringify(path.join(LIB, 'commit.mjs'))};
    const started = Date.now();
    const sha = commitPaths(${JSON.stringify(repo)}, 'Run ${run}', [${JSON.stringify(path.join(repo, 'runs', run))}]);
    console.log(JSON.stringify({ sha, ms: Date.now() - started }));
  `);

test('eight sessions committing at the same moment: every run lands, each commit holds only its own folder', async () => {
  const repo = newRepo('commits');
  const runs = Array.from({ length: 8 }, (_, i) => `20261109-10150${i}-T1a-sonnet`);
  runs.forEach((run) => makeRun(repo, run));
  const results = await Promise.all(runs.map((run) => commitRun(repo, run)));

  assert.equal(new Set(results.map((r) => r.sha)).size, 8, 'eight separate commits');
  const subjects = git(repo, 'log', '--format=%s').split('\n');
  for (const run of runs) assert.ok(subjects.includes(`Run ${run}`), `"Run ${run}" is in the history`);
  for (const [index, run] of runs.entries()) {
    const files = git(repo, 'show', '--name-only', '--format=', results[index].sha).split('\n');
    assert.deepEqual(
      files.sort(),
      [`runs/${run}/RUN.md`, `runs/${run}/eval/score.json`, `runs/${run}/eval/screens/B1.png`].sort(),
      `${run}'s commit holds its own files, and not its site/`,
    );
  }
  assert.equal(git(repo, 'status', '--porcelain'), '', 'nothing left over');
});

test("a commit waits for another process's index.lock instead of failing", async () => {
  const repo = newRepo('locked');
  const run = '20261109-101500-T1a-sonnet';
  makeRun(repo, run);
  const lock = path.join(repo, '.git', 'index.lock');
  fs.writeFileSync(lock, '');
  setTimeout(() => fs.rmSync(lock), 1500); // the other git process finishes
  const result = await commitRun(repo, run);
  assert.ok(result.ms >= 1200, `it waited for the lock (${result.ms}ms)`);
  assert.equal(git(repo, 'log', '-1', '--format=%s'), `Run ${run}`);
});

test("a commit leaves what another session has staged alone", async () => {
  const repo = newRepo('staged');
  const mine = '20261109-101500-T1a-sonnet';
  const theirs = '20261109-101500-T1a-opus';
  makeRun(repo, mine);
  makeRun(repo, theirs);
  git(repo, 'add', '--', `runs/${theirs}`); // the other session is between its add and its commit
  const { sha } = await commitRun(repo, mine);
  const files = git(repo, 'show', '--name-only', '--format=', sha);
  assert.ok(!files.includes(theirs), "the other run isn't in this commit");
  assert.match(git(repo, 'status', '--porcelain'), new RegExp(`^A  runs/${theirs}/RUN\\.md`, 'm'), 'and is still staged for its own');
});
