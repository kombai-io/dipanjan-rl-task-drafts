#!/usr/bin/env node
/* Parity: rescore recorded harness runs with this scorer, each from its own saved answers and its
   own rubric snapshot, and compare with the score.json the harness wrote at the time.

     node dev/parity.mjs <runs folder> [run name …]      (default: every *-T1v3-* run)
     node dev/parity.mjs <runs folder> --python <calls.py> also check each call's answer against
                                                          the harness's Python validator

   Not part of scoring: a check for the move from the harness, kept for the record.
   Exit 1 if anything differs. */

import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { loadTests, readJudging, grade } from '../src/grade.mjs';
import { checkAnswer } from '../src/answer.mjs';

const argv = process.argv.slice(2);
const runsDir = argv[0];
const py = argv.includes('--python') ? argv[argv.indexOf('--python') + 1] : null;
const names = argv.slice(1).filter((a, i, all) => a !== '--python' && all[i - 1] !== '--python');
const runs = (names.length ? names : fs.readdirSync(runsDir).filter((n) => /-T1v3-/.test(n)).sort())
  .filter((n) => fs.existsSync(path.join(runsDir, n, 'eval', 'score.json')));

const sha = (file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
// Values, not key order: an object's keys are compared sorted. Key order is reported on its own.
const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
const sameOrder = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const FIELDS = ['total', 'valid', 'points', 'share_passed', 'checks_met', 'checks', 'strict_pass', 'critical', 'unjudged', 'unjudged_invalidates', 'pending', 'red_line', 'groups_zeroed', 'gates', 'clusters', 'reasks'];
const guardsOf = (s) => (s.guards_fired ?? []).map((g) => ({ id: g.id, points: g.points, how: g.how }));
const itemsOf = (s) => (s.items ?? []).map((i) => ({ id: i.id, verdict: i.verdict, score: i.score, points: i.points, max: i.max, detail: i.detail }));

let bad = 0;
const rows = [];
for (const run of runs) {
  const evalDir = path.join(runsDir, run, 'eval');
  const v3 = fs.existsSync(path.join(evalDir, 'v3.json')) ? readJson(path.join(evalDir, 'v3.json')) : {};
  const judgings = [{ label: run, dir: evalDir }];
  for (const name of fs.readdirSync(evalDir).filter((n) => /^rejudge-\d+$/.test(n)).sort()) judgings.push({ label: `${run} ${name}`, dir: path.join(evalDir, name), rejudge: true });
  for (const j of judgings) {
    const recorded = path.join(j.dir, 'score.json');
    if (!fs.existsSync(recorded)) { rows.push({ label: j.label, result: 'skipped: no score.json (this judging was never recorded)' }); continue; }
    const want = readJson(recorded);
    // points.left_out is points.unanswered now (the same number; nothing is left out any more).
    if (want.points && 'left_out' in want.points && !('unanswered' in want.points)) {
      const { left_out: unanswered, ...rest } = want.points;
      want.points = { ...rest, unanswered };
    }
    if (j.rejudge && readJson(path.join(j.dir, 'judge.json')).current) { rows.push({ label: j.label, result: 'skipped: judged with --current, whose task snapshot isn\'t kept' }); continue; }
    const snapshot = path.join(evalDir, 'task');
    const tests = path.join(snapshot, 'task', 'tests');
    const { rubric, schemas } = loadTests(tests);
    const calls = readJudging(path.join(j.dir, 'judging'));
    // The snapshot is the rubric the calls were judged against.
    const hashes = new Set(calls.map((c) => readJson(path.join(j.dir, 'judging', c.call, 'record.json')).hashes?.['rubric.json']));
    const snapOk = hashes.size === 1 && hashes.has(sha(path.join(tests, 'rubric.json')));
    const got = grade({ rubric, schemas, calls, diff: v3.diff ?? { fired: {} }, broken: v3.broken ?? {} }).score;
    // The one rule change that reaches a recorded run: an unresolved cannot_verify used to leave a
    // provisional total (valid false); now total is null and the figure is in provisional_total.
    // Reported as its own result, never folded into "same".
    const ruleChange = want.valid === false && (want.pending ?? []).length > 0 && got.total === null
      && got.provisional_total === want.total && same(got.pending, want.pending);
    const skip = ruleChange ? ['total', 'share_passed', 'checks_met', 'strict_pass'] : [];
    const diffs = FIELDS.filter((k) => !skip.includes(k) && !same(got[k], want[k])).map((k) => `${k}: ${JSON.stringify(want[k])} → ${JSON.stringify(got[k])}`);
    if (!same(guardsOf(got), guardsOf(want))) diffs.push(`guards: ${JSON.stringify(guardsOf(want))} → ${JSON.stringify(guardsOf(got))}`);
    const wi = itemsOf(want); const gi = itemsOf(got);
    const itemDiffs = wi.filter((w, n) => !same(w, gi[n])).map((w) => w.id);
    if (wi.length !== gi.length || itemDiffs.length) diffs.push(`items differ: ${itemDiffs.join(', ') || `${wi.length} vs ${gi.length}`}`);
    // Order only (explained in scorer_notes.md, not a difference in any value).
    const notes = [];
    const order = (want.calls ?? []).map((c) => c.call);
    const mineOrder = [...calls.filter((c) => !c.critical), ...calls.filter((c) => c.critical).sort((a, b) => rubric.critical.indexOf(a.items[0]) - rubric.critical.indexOf(b.items[0]))].map((c) => c.call);
    if (order.length && !sameOrder(order, mineOrder)) notes.push(`critical calls ordered ${order.filter((c) => c.startsWith('critical')).join(',')} then, ${mineOrder.filter((c) => c.startsWith('critical')).join(',')} now`);
    for (const k of ['critical', 'reasks']) if (same(got[k], want[k]) && !sameOrder(Object.keys(got[k] ?? {}), Object.keys(want[k] ?? {}))) notes.push(`${k} keys ordered ${Object.keys(want[k]).join(',')} then, ${Object.keys(got[k]).join(',')} now`);
    if (!snapOk) diffs.push(`rubric snapshot ${sha(path.join(tests, 'rubric.json')).slice(0, 12)} isn't the one the calls name (${[...hashes].map((h) => String(h).slice(0, 12)).join(', ')})`);

    // The answer checks, call by call, against the harness's Python validator.
    const pyDiffs = [];
    if (py) {
      for (const c of calls) {
        const folder = path.join(j.dir, 'judging', c.call);
        const out = spawnSync('python3', ['-I', py, 'validate', snapshot, path.join(folder, 'call.json'), path.join(folder, 'answer.json')], { encoding: 'utf8' });
        const theirs = JSON.parse(out.stdout.trim().split('\n').at(-1));
        const mine = checkAnswer({ rubric, schemas, call: c, text: c.text });
        if (theirs.valid !== mine.valid || !same(Object.keys(theirs.item_problems).sort(), Object.keys(mine.itemProblems).sort())) {
          pyDiffs.push(`${c.call}: python ${theirs.valid} ${JSON.stringify(theirs.item_problems)} vs ${mine.valid} ${JSON.stringify(mine.itemProblems)}`);
        }
      }
      diffs.push(...pyDiffs);
    }
    if (diffs.length) bad += 1;
    rows.push({
      label: j.label,
      result: diffs.length ? `DIFFERS\n    ${diffs.join('\n    ')}`
        : ruleChange ? `NEW RULE: cannot_verify on ${got.pending.join(', ')} now means no score (total null; it was a provisional ${want.total}%, now provisional_total ${got.provisional_total}%). Everything else is the same`
          : `same${notes.length ? ` (order only: ${notes.join('; ')})` : ''}`,
      total: got.total, earned: got.points.earned, guards: got.points.guards, possible: got.points.possible,
      share: got.share_passed, strict: got.strict_pass, fired: got.guards_fired.map((g) => g.id).join(' ') || '–',
      calls: calls.length, validated: py ? `${calls.length} calls match python` : '',
    });
  }
}
for (const r of rows) {
  console.log(`${r.label}: ${r.result}${r.total !== undefined ? `  | total ${r.total}% (${r.earned} ${r.guards} of ${r.possible}) · share ${r.share} · strict ${r.strict} · guards ${r.fired} · ${r.calls} calls${r.validated ? ` · ${r.validated}` : ''}` : ''}`);
}
console.log(`\n${rows.filter((r) => r.result.startsWith('same')).length} same, ${rows.filter((r) => r.result.startsWith('NEW RULE')).length} changed by the cannot_verify rule as intended, ${bad} differ, ${rows.filter((r) => r.result.startsWith('skipped')).length} skipped`);
process.exitCode = bad ? 1 : 0;
