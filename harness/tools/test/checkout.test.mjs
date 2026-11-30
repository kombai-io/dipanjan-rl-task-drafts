// The task-runner's working copy (util.mjs): outside the repo, at <checkout root>/<random id>/<name>,
// a path that names no run, task, model or repo (gate A6); and removed, when a run ends, only if it
// is one of these.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const UTIL = path.resolve(import.meta.dirname, '..', 'lib', 'util.mjs');
const CUES = /rlenvironments|_runs|run|task|placeholder|sonnet|opus|haiku|fable|harness|eval|pilot|bench|\d{8}-\d{6}/i;

/** Runs a snippet against util.mjs with this checkout root (or the default, with none). */
function withRoot(root, code) {
  const env = { ...process.env };
  delete env.PILOT_CHECKOUT_ROOT;
  delete env.PILOT_KEEP_CHECKOUTS;
  if (root) env.PILOT_CHECKOUT_ROOT = root;
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `const u = await import(${JSON.stringify(UTIL)});\n${code}`], { encoding: 'utf8', env });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout.trim().split('\n').at(-1));
}

test('the default checkout root names nothing of the harness, and is outside the repo and the home folder', () => {
  const { root, repo } = withRoot(null, 'console.log(JSON.stringify({ root: u.CHECKOUTS, repo: u.REPO }))');
  assert.equal(root, '/tmp/code');
  assert.doesNotMatch(root, CUES);
  assert.ok(!root.startsWith(repo) && !root.startsWith(os.homedir()));
});

test('a checkout is <root>/<8 hex>/<name>, a new folder each time; only such a folder is ever removed', () => {
  const root = path.join(fs.realpathSync(os.tmpdir()), `co-${crypto.randomBytes(4).toString('hex')}`);
  try {
    const got = withRoot(root, `
      const a = u.claimCheckout('soren-thorne'), b = u.claimCheckout('soren-thorne');
      const fs = await import('node:fs'), path = await import('node:path');
      fs.mkdirSync(a, { recursive: true }); fs.writeFileSync(path.join(a, 'x'), 'x');
      const stray = path.join(u.CHECKOUTS, 'notes', 'soren-thorne'); fs.mkdirSync(stray, { recursive: true });
      console.log(JSON.stringify({ a, b, isA: u.isCheckout(a), isStray: u.isCheckout(stray), isTmp: u.isCheckout('/tmp/x/y'),
        removedStray: u.removeCheckout(stray), strayThere: fs.existsSync(stray), removedNull: u.removeCheckout(null),
        removedA: u.removeCheckout(a), aThere: fs.existsSync(path.dirname(a)), bThere: fs.existsSync(path.dirname(b)) }));`);
    assert.match(got.a, new RegExp(`^${root}/[0-9a-f]{8}/soren-thorne$`));
    assert.notEqual(path.dirname(got.a), path.dirname(got.b), 'each run its own folder');
    assert.doesNotMatch(path.relative(root, got.a), CUES);
    assert.deepEqual([got.isA, got.isStray, got.isTmp], [true, false, false]);
    assert.deepEqual([got.removedStray, got.strayThere, got.removedNull], [false, true, false], 'anything else is left alone');
    assert.deepEqual([got.removedA, got.aThere, got.bThere], [true, false, true], 'a run removes its own checkout, not another');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
