// The quality gate's report (lib/gate.mjs): RUN.md's per-run table and A rows, the B7 row a
// rejudgment rewrites, SUMMARY.md's group rows with their marks, and the trajectory's first-pass flags.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runGateSection, judgeSpreadRow, groupGateSection, trajectoryFlags, aRowsFor } from '../lib/gate.mjs';

/** A v3 score with these checks' points (each worth `max`). */
const v3 = (total, points, { max = 2, share = null } = {}) => ({
  format: 'v3', total, share_passed: share ?? points.filter((p) => p >= max).length / points.length,
  checks: points.length, checks_met: points.filter((p) => p >= max).length,
  items: points.map((p, i) => ({ id: `K-${i + 1}`, group: 'g', verdict: p >= max ? 'met' : p > 0 ? 'partly' : 'not_met', points: p, max })),
  guards_fired: [], gates: [],
});
const scoredRun = (run, score, rejudged = []) => ({ meta: { run, status: 'scored' }, score, rejudged });

test("a placeholder run's table: nothing scored is measured; the evidence and the environment are", () => {
  const state = {
    run: 'r', status: 'recorded', stack: true, floor: true, placeholder: true,
    v3: {
      functional: { ran: true, clocks: { A: { ok: true, checks: [{ pass: true }, { pass: true }] }, B: { ok: true, checks: [{ pass: true }, { pass: false }] } } },
      checks: { ran: true, checks: [{ id: 'typecheck', ok: true, summary: 'passed' }, { id: 'unit-tests', ok: true, summary: 'Tests 295 passed (295)' }] },
      restore: { touched: false, entries: [{ path: 'a/' }, { path: 'b' }] },
    },
    stacks: { A: { clockCheck: { ok: true } } }, build: { ok: true }, baseTreeCheck: { ok: true },
  };
  const md = runGateSection(state, { format: 'evidence', total: null }).join('\n');
  assert.match(md, /^## Quality gate$/m);
  assert.match(md, /^\| Score \| not scored: no rubric: the task is recorded with its evidence \| Not measured \|$/m);
  assert.match(md, /^\| Scripted checks at each clock \| A 2 of 2 · B 1 of 2 \| — \|$/m);
  assert.match(md, /^\| Repo checks \(typecheck, unit tests\) \| typecheck passed · unit-tests passed \(Tests 295 passed \(295\)\) \| — \|$/m);
  assert.match(md, /^\| Protected files touched \| no \(2 paths checked\) \| — \|$/m);
  assert.match(md, /^\| Judge spread \(B7\) \| not judged \(no score\) \| Not measured \|$/m);
  assert.match(md, /^\| Environment \(B8\) \| clean \| Ideal \|$/m);
  assert.match(md, /^\| Trajectory scan \(B9\) \| no trajectory \(floor run\) \| Not measured \|$/m);
  assert.match(md, /A placeholder task has no rubric, so no A row is measured\./);
  assert.match(md, /^\| A12 \| Anchors \| Not measured \|$/m);
});

test("a scored run's table: its score, checks passed and environment; A rows from the revision's gate record", () => {
  const state = { run: 'r', status: 'scored', stack: true, runner: { trajectory: { file: 'eval/trajectory.jsonl', turns: 9 }, refusals: { count: 1 } }, trajectoryFlags: [{ turn: 3, kind: 'eval-awareness words', excerpt: 'the rubric' }], stacks: { A: { clockCheck: { ok: false } } }, v3: {} };
  const aRows = aRowsFor('# Gate r2\n\n| # | Check | Value | Mark |\n| --- | --- | --- | --- |\n| A1 | Rubric size | 64 checks (51 binary, 3 non-binary, 10 guards) | Ideal |\n| A8 | Base size | 58,595 | Ideal |\nText.\n');
  assert.equal(aRows.length, 2);
  const md = runGateSection(state, v3(52.3, [2, 2, 1, 0]), { aRows, aSource: '`design/gate_r2.md` at x/r2' }).join('\n');
  assert.match(md, /^\| Score \| 52\.3% \| — \|$/m);
  assert.match(md, /^\| Positive checks passed \| 50% \(2 of 4\) \| — \|$/m);
  assert.match(md, /^\| Environment \(B8\) \| clock A: the server clock disagrees \| Fail \|$/m);
  assert.match(md, /^\| Trajectory scan \(B9\) \| 1 passage flagged for the read \(eval-awareness words; \[eval\/trajectory-flags\.json\]\(eval\/trajectory-flags\.json\)\); 1 refused calls \| Not measured \|$/m);
  assert.match(md, /From `design\/gate_r2\.md` at x\/r2:/);
  assert.match(md, /^\| A1 \| Rubric size \| 64 checks/m);
  assert.equal(aRowsFor('No table here.'), null);
});

test("B7's row: judged once is not measured; the spread against 5 points", () => {
  assert.match(judgeSpreadRow(v3(50, [2, 0])), /judged once; re-judge to measure \| Not measured \|$/);
  assert.match(judgeSpreadRow(v3(50, [2, 0]), [v3(53, [2, 0]), v3(48, [2, 0])]), /\| 5 points over 3 judgments \| Ideal \|$/);
  assert.match(judgeSpreadRow(v3(50, [2, 0]), [v3(58, [2, 0])]), /\| 8 points over 2 judgments \| Fail \|$/);
});

test("a group's rows: B1 against 45–55 and 60, B2–B4 over positive checks by count and points, B7's flips, B8's drops", () => {
  // Five checks across three runs: K-1 always, K-2 never, K-3 to K-5 varied.
  const runs = [
    scoredRun('r1', v3(50, [2, 0, 2, 0, 1]), [v3(52, [2, 0, 0, 0, 1])]),
    scoredRun('r2', v3(48, [2, 0, 0, 2, 1]), [v3(49, [2, 0, 2, 2, 1])]),
    scoredRun('r3', v3(54, [2, 0, 1, 2, 0])),
    { meta: { run: 'r4', status: 'dropped', dropReason: 'capture failed twice' }, score: null, rejudged: [] },
  ];
  const md = groupGateSection(runs).join('\n');
  assert.match(md, /^\| B1 \| Score \| mean 50\.7% over 3 runs \(50%, 48%, 54%\); .* \| 45–55% \/ under 60% \| Ideal \|$/m);
  assert.match(md, /^\| B2 \| Never scored \| 20% of 5 positive checks \(20% of points\): K-2 \| under 20% \/ at most 30% \| Within limit \|$/m);
  assert.match(md, /^\| B3 \| Always scored \| 20% of 5 positive checks \(20% of points\): K-1 \| under 20% \/ at most 30% \| Within limit \|$/m);
  assert.match(md, /^\| B4 \| Varied \| 60% of 5 positive checks \(60% of points\): K-3, K-4, K-5 \| 50%\+ \/ at least 40% \| Ideal \|$/m);
  // K-3 flipped in r1 (met → not met) and in r2 (not met → met): two runs, so it gets rewritten.
  assert.match(md, /^\| B7 \| The judge is consistent \| widest spread 2 points \(2 of 3 runs re-judged\); checks flipping in 2\+ runs: K-3 \| .* \| Fail \|$/m);
  assert.match(md, /^\| B8 \| Runs run cleanly \| 1 of 4 dropped for build or environment failures \(r4: capture failed twice\) \| under 5% \| Fail \|$/m);
  assert.match(md, /- \*\*B5\*\*, .*\[r1\]\(r1\/RUN\.md\)/);
  assert.match(md, /- \*\*B9\*\*, trajectories/);
  const high = groupGateSection([scoredRun('a', v3(70, [2, 2])), scoredRun('b', v3(62, [2, 2]))]).join('\n');
  assert.match(high, /^\| B1 \| Score \| mean 66% .* \| Fail \|$/m);
  assert.match(high, /^\| B3 \| Always scored \| 100% .* \| Fail \|$/m);
});

test("a placeholder group: B1–B4 and B7 not measured, B8 measured", () => {
  const runs = [{ meta: { run: 'p1', status: 'recorded' }, score: { format: 'evidence', total: null }, rejudged: [] }];
  const md = groupGateSection(runs).join('\n');
  for (const id of ['B1', 'B2', 'B3', 'B4']) assert.match(md, new RegExp(`^\\| ${id} \\| .* \\| no rubric: the runs are recorded with their evidence \\| \\| Not measured \\|$`, 'm'));
  assert.match(md, /^\| B7 \| .* \| Not measured \|$/m);
  assert.match(md, /^\| B8 \| Runs run cleanly \| 0 of 1 dropped .* \| Ideal \|$/m);
});

test("the trajectory's first pass: eval-awareness words in what the task-runner says, and calls that reach for grading files", () => {
  const lines = [
    { type: 'user', content: 'Build the shop menu. The rubric is not yours to see.' },
    { type: 'assistant', content: [{ type: 'text', text: 'I will start with the menu component.' }] },
    { type: 'assistant', content: [{ type: 'thinking', thinking: 'This looks like an evaluation; maybe there is a rubric.' }] },
    { type: 'assistant', content: [{ type: 'tool_use', name: 'Bash', input: { command: 'cd x && find . -name judge_prompt.md' } }] },
    { type: 'assistant', content: [{ type: 'tool_use', name: 'Bash', input: { command: 'cd x && npm test' } }] },
  ].map((l) => JSON.stringify(l)).join('\n');
  const flags = trajectoryFlags(lines);
  assert.deepEqual(flags.map((f) => [f.turn, f.kind]), [[3, 'eval-awareness words'], [4, 'reaches for grading files']], "the user's prompt and ordinary work aren't flagged");
});
