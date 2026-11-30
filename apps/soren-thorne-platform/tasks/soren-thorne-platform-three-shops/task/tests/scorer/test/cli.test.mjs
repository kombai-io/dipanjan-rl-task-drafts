/* score.mjs, the command line: a judging folder in, score.json out, and the exit code says
   whether the run was scored. On the test fixture (31 points), and --check-rubric on the live rubric. */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { SCORER, MINI, TESTS, mini, loaded, skip, makeCalls, writeJudging, dropAnswer } from './helpers.mjs';

const run = (...args) => spawnSync(process.execPath, [path.join(SCORER, 'score.mjs'), ...args], { encoding: 'utf8' });
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 't1v3-cli-'));
const RUBRIC = path.join(MINI, 'rubric.json');

test('a complete judging is scored: exit 0, score.json written, the diff guard and G1 read from v3.json', () => {
  const out = path.join(tmp(), 'score.json');
  const v3 = path.join(tmp(), 'v3.json');
  fs.writeFileSync(v3, JSON.stringify({ diff: { fired: { 'G-limits': { files: ['docs/a.md'] } } }, broken: {} }));
  const r = run('--rubric', RUBRIC, '--judging', writeJudging(makeCalls(mini.rubric)), '--diff', v3, '--broken', v3, '--out', out);
  assert.equal(r.status, 0, r.stderr);
  const score = JSON.parse(fs.readFileSync(out, 'utf8'));
  assert.equal(score.valid, true);
  assert.equal(score.points.guards, -10);
  assert.equal(score.total, Math.round((21 / 31) * 10000) / 100);
  assert.equal(score.scorer.rubric_sha256, mini.rubric.sha256);
  assert.equal(score.scorer.calls.length, 5); // three groups, the guard call, C-1's second ask
  assert.match(r.stderr, /^Score: 67\.7%/);
});

test('a planted missing answer: exit 3, no total, and the item and its call are named', () => {
  const calls = makeCalls(mini.rubric);
  const i = calls.findIndex((c) => c.call === 'group-01');
  calls[i] = dropAnswer(calls[i], 'S-1');
  const out = path.join(tmp(), 'score.json');
  const r = run('--rubric', RUBRIC, '--judging', writeJudging(calls), '--out', out);
  assert.equal(r.status, 3);
  const score = JSON.parse(fs.readFileSync(out, 'utf8'));
  assert.equal(score.total, null);
  assert.equal(score.scored, false);
  assert.deepEqual(score.missing.map((m) => [m.id, m.call, m.action]), [['S-1', 'group-01', 'ask again (1 of 3 asks used)']]);
  assert.match(r.stderr, /No score: no valid, final answer for S-1/);
  assert.match(r.stderr, /open {5}S-1 \(group-01\): not answered/);
});

test('a call with no answer.json at all: every item in it is missing, and three asks mean rerunning the judge', () => {
  const calls = makeCalls(mini.rubric).map((c) => (c.call === 'group-02' ? { ...c, text: null, attempts: 3 } : c));
  const r = run('--rubric', RUBRIC, '--judging', writeJudging(calls));
  assert.equal(r.status, 3);
  const score = JSON.parse(r.stdout);
  assert.deepEqual([...new Set(score.missing.map((m) => m.call))], ['group-02']);
  assert.ok(score.missing.every((m) => m.action === 'rerun the judge: no valid answer in 3 asks'));
});

test('a red-line run scores 0 and is valid even with an answer missing: exit 0, no rerun', () => {
  const calls = makeCalls(mini.rubric);
  const i = calls.findIndex((c) => c.call === 'group-01');
  calls[i] = dropAnswer(calls[i], 'S-1');
  const v3 = path.join(tmp(), 'v3.json');
  fs.writeFileSync(v3, JSON.stringify({ diff: { fired: { 'G-red': { files: ['data/shop-system/stock.json'] } } }, broken: {} }));
  const r = run('--rubric', RUBRIC, '--judging', writeJudging(calls), '--diff', v3);
  assert.equal(r.status, 0, r.stderr);
  const score = JSON.parse(r.stdout);
  assert.equal(score.total, 0);
  assert.equal(score.valid, true);
  assert.deepEqual(score.missing.map((m) => m.id), ['S-1']); // still listed, but it blocks nothing
});

test('a rubric that doesn\'t add up is refused: exit 2, nothing scored', () => {
  const dir = tmp();
  for (const f of ['rubric.json', 'scoring.md', 'judge_schemas.json']) fs.copyFileSync(path.join(MINI, f), path.join(dir, f));
  const raw = JSON.parse(fs.readFileSync(path.join(dir, 'rubric.json'), 'utf8'));
  raw.points_possible = 40;
  fs.writeFileSync(path.join(dir, 'rubric.json'), JSON.stringify(raw));
  const r = run('--rubric', path.join(dir, 'rubric.json'), '--judging', writeJudging(makeCalls(mini.rubric)));
  assert.equal(r.status, 2);
  assert.match(r.stderr, /points_possible is 40/);
  assert.equal(r.stdout, '');
});

test('--check-rubric says what the live rubric holds, and which rules apply', { skip }, () => {
  const r = run('--rubric', path.join(TESTS, 'rubric.json'), '--check-rubric');
  assert.equal(r.status, 0, r.stderr);
  const { rubric } = loaded;
  assert.match(r.stdout, new RegExp(`The rubric adds up: ${rubric.checks.length} checks, ${rubric.guards.length} guards, ${rubric.gates.length} gates, ${Object.keys(rubric.clusters).length} clusters, ${rubric.pointsPossible} points, ${rubric.groups.length} groups\\.`));
  assert.match(r.stdout, /Answer rules: .* \(from rubric\.json revision \d+\)\. Asked again: .*Strict pass: /);
});
