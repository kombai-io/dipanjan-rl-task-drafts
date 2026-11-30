// Effort: the settings, the comparison of what was asked for with what ran,
// and how RUN.md, SUMMARY.md and the re-judgments table record it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EFFORTS, configEfforts, effortProblem, effortProblems, effortText, effortLabel, effortsAlike, groupEfforts } from '../lib/effort.mjs';
import { runMd, summaryMd, rejudgmentsSection } from '../lib/report.mjs';

test('settings: defaults for the three agents, and a harness.json from before efforts', () => {
  assert.deepEqual(EFFORTS, ['low', 'medium', 'high', 'xhigh', 'max']);
  assert.deepEqual(configEfforts({ defaults: {} }), { task: 'medium', capture: 'medium', judge: 'xhigh' });
  assert.deepEqual(configEfforts({}), { task: 'medium', capture: 'medium', judge: 'xhigh' });
  assert.deepEqual(
    configEfforts({ defaults: { effort: 'high' }, captureEffort: 'low', judgeEffort: 'max' }),
    { task: 'high', capture: 'low', judge: 'max' },
  );
  assert.throws(() => configEfforts({ judgeEffort: 'ultra' }), /judgeEffort is "ultra"/);
  assert.throws(() => configEfforts({ captureEffort: 'Medium' }), /captureEffort is "Medium"/);
});

test('what was asked for against what ran', () => {
  const problem = (asked, dispatched, used) => effortProblem('the task-runner', { asked, dispatched, used });
  assert.equal(problem('medium', 'medium', ['medium']), null);
  assert.equal(problem('medium', null, ['medium']), null, 'ran as asked, however it got there');
  // The case this was built for: nothing was passed, so the agent inherited the session's effort.
  assert.equal(problem('medium', null, ['xhigh']), 'the task-runner ran at effort "xhigh", not "medium"; no effort was passed on its Agent call');
  assert.equal(problem('medium', 'high', ['high']), 'the task-runner ran at effort "high", not "medium"; it was dispatched with "high"');
  assert.equal(problem('xhigh', 'xhigh', ['high']), 'the task-runner ran at effort "high", not "xhigh"', 'passed correctly but not honoured');
  assert.equal(problem('medium', 'medium', ['medium', 'xhigh']), 'the task-runner ran at effort "medium" and "xhigh", not "medium"');
  // No transcript: only what the Agent call carried can be compared, and nothing is claimed beyond that.
  assert.equal(problem('medium', 'low', []), 'the task-runner was dispatched with effort "low", not "medium"');
  assert.equal(problem('medium', 'medium', []), null);
  assert.equal(problem('medium', null, undefined), null);
  // A run prepared before efforts were recorded asked for nothing, so there is nothing to differ from.
  assert.equal(problem(undefined, null, ['xhigh']), null);
  assert.equal(problem(null, null, ['xhigh']), null);

  assert.equal(effortText('medium', ['medium']), 'medium (transcript: medium)');
  assert.equal(effortText('medium', []), 'medium (transcript: not found)');
  assert.equal(effortText(undefined, ['xhigh']), 'not set by the harness (transcript: xhigh)');
  assert.equal(effortLabel('medium', ['xhigh']), 'xhigh', 'a table shows what ran');
  assert.equal(effortLabel('medium', []), 'medium (unconfirmed)');
  assert.equal(effortLabel(null, undefined), 'not recorded');
  assert.equal(effortsAlike(['medium', 'medium']), 'same');
  assert.equal(effortsAlike(['medium', 'xhigh']), 'different');
  assert.equal(effortsAlike(['medium', 'not recorded']), 'unknown', 'not known to match is not the same as known to differ');
  assert.equal(effortsAlike(['medium', 'medium (unconfirmed)']), 'unknown');
  assert.equal(effortsAlike(['not recorded', 'not recorded']), 'same');
  assert.equal(effortsAlike([]), 'same');

  assert.deepEqual(
    effortProblems({
      effort: 'medium', runner: { efforts: ['xhigh'], dispatchedEffort: null },
      captureEffort: 'medium', capture: { efforts: ['medium'], dispatchedEffort: 'medium' },
      judgeEffort: 'xhigh', judge: { efforts: ['high'], dispatchedEffort: 'high' },
    }),
    [
      'the task-runner ran at effort "xhigh", not "medium"; no effort was passed on its Agent call',
      'the judge ran at effort "high", not "xhigh"; it was dispatched with "high"',
    ],
  );
  assert.deepEqual(effortProblems({ runner: { efforts: ['xhigh'] }, judge: { efforts: ['xhigh'] } }), [], 'state from before efforts');
  assert.deepEqual(effortProblems({ effort: 'medium' }), [], 'a run whose agents never ran');
});

const score = (total) => ({
  task: 'T1', variant: 'a', total, max_judged: 100, items_total: total, deductions_total: 0, deductions: [], caps: [],
  gates: [{ id: 'G1', pass: true }], sections: [{ name: 'Scored items', points: total, max: 100 }],
  items: [{ id: '1', title: 'Item', max: 100, verdict: total >= 100 ? 'full' : 'half', points: total, evidence: ['screens/X1.png'] }],
});
const state = (extra = {}) => ({
  run: '20261109-101500-T1a-opus', group: '20261109-101500-T1a-opus', n: 1, k: null, task: 'T1', variant: 'a', model: 'opus',
  promptHow: 'the prompt as written', status: 'scored', runDir: '/nonexistent/run', tag: 'tasks-base', commit: 'abc', taskFile: 'T1.md',
  taskFileMtime: 'now', createdAt: 'now', prompt: 'Do it.', captureModel: 'sonnet', judgeModel: 'opus',
  effort: 'medium', captureEffort: 'medium', judgeEffort: 'xhigh',
  runner: { models: ['claude-opus-5-5'], efforts: ['medium'], dispatchedEffort: 'medium', alias: 'opus', promptSent: 'Do it.', promptMatches: true, reply: 'Done.', replySource: "the task-runner's transcript: the report it handed back" },
  capture: { models: ['claude-sonnet-5-5'], efforts: ['medium'], dispatchedEffort: 'medium', screens: 2, texts: 1, statesWithFiles: ['X1'], statesMissing: [] },
  judge: { models: ['claude-opus-5-5'], efforts: ['xhigh'], dispatchedEffort: 'xhigh' },
  ...extra,
});

test('RUN.md records the effort of all three agents', () => {
  const md = runMd(state(), { score: score(50) });
  assert.match(md, /^- Model: opus → claude-opus-5-5\n- Effort: medium \(transcript: medium\)$/m);
  assert.match(md, /^- Capture: sonnet → claude-sonnet-5-5, effort medium \(transcript: medium\) · Judge: opus → claude-opus-5-5, effort xhigh \(transcript: xhigh\)$/m);
  assert.doesNotMatch(md, /Effort is not what was asked for/);
  assert.match(md, /_Source: the task-runner's transcript: the report it handed back\._/);
});

test('RUN.md says so when an agent ran at another effort', () => {
  const md = runMd(state({ runner: { ...state().runner, efforts: ['xhigh'], dispatchedEffort: null } }), { score: score(50) });
  assert.match(md, /^- Effort: medium \(transcript: xhigh\)$/m);
  assert.match(
    md,
    /^\*\*Effort is not what was asked for: the task-runner ran at effort "xhigh", not "medium"; no effort was passed on its Agent call\.\*\* Compare this run only with runs that ran at the same effort\.$/m,
  );
  // It comes before the prompt, where it is seen.
  assert.ok(md.indexOf('Effort is not what was asked for') < md.indexOf('## Prompt sent'));
});

test('RUN.md for a run started before efforts were recorded: not set, and what the transcript shows', () => {
  const { effort, captureEffort, judgeEffort, ...older } = state();
  older.runner = { models: ['claude-opus-5-5'], alias: 'opus', efforts: ['xhigh'], reply: 'Done.', replySource: "the task-runner's transcript" };
  older.capture = { ...older.capture, efforts: ['medium'] };
  const md = runMd(older, { score: score(50) });
  assert.match(md, /^- Effort: not set by the harness \(transcript: xhigh\)$/m);
  assert.match(md, /effort not set by the harness \(transcript: medium\) · Judge/);
  assert.doesNotMatch(md, /Effort is not what was asked for/);

  // State exactly as the previous pilot.mjs left it: no efforts anywhere. It still renders.
  older.runner = { models: ['claude-opus-5-5'], alias: 'opus', reply: 'Done.', replySource: "the task-runner's transcript" };
  older.capture = { models: ['claude-sonnet-5-5'], screens: 2, texts: 1, statesWithFiles: ['X1'], statesMissing: [] };
  older.judge = { models: ['claude-opus-5-5'] };
  assert.match(runMd(older, { score: score(50) }), /^- Effort: not set by the harness \(transcript: not found\)$/m);
});

const run = (k, total, meta = {}, status = 'scored') => ({
  meta: {
    run: `G-${k}`, group: 'G', k, n: 4, task: 'T1', variant: 'a', model: 'opus', runnerModels: ['claude-opus-5-5'], status,
    taskFile: 'T1.md', taskFileMtime: 'now', commit: 'abc', tag: 'tasks-base',
    effort: 'medium', runnerEfforts: ['medium'], captureEffort: 'medium', captureEfforts: ['medium'], judgeEffort: 'xhigh', judgeEfforts: ['xhigh'],
    ...meta,
  },
  score: status === 'scored' ? score(total) : { total: null, items: [] },
});
const scoredOf = (runs) => runs.filter((r) => r.meta.status === 'scored');

test('SUMMARY.md: one effort across the group is stated once', () => {
  const runs = [run(1, 50), run(2, 100), run(3, 50)];
  const md = summaryMd('G', runs);
  assert.match(md, /^- Effort: task-runner medium · capture medium · judge xhigh$/m);
  assert.doesNotMatch(md, /not all alike in effort/);
  assert.doesNotMatch(md, /Median by task-runner effort/);
  assert.match(md, /^\| Run \| Effort \| Total \|/m);
  assert.match(md, /^\| \[G-1\]\(G-1\/RUN\.md\) \| medium \| 50 \|/m);
  assert.deepEqual(groupEfforts(runs, scoredOf(runs)).problems, []);
});

test('SUMMARY.md never mixes efforts silently', () => {
  // Run 3's dispatcher passed no effort, so its task-runner inherited xhigh.
  const runs = [run(1, 50), run(2, 100), run(3, 100, { runnerEfforts: ['xhigh'] }), run(4, 50)];
  const md = summaryMd('G', runs);
  assert.match(md, /^- Effort: task-runner medium ×3, xhigh ×1 · capture medium · judge xhigh$/m);
  assert.match(
    md,
    /^\*\*The scored runs are not all alike in effort: the task-runner did not run at the same effort in every scored run \(medium, xhigh\)\.\*\* The figures below mix them\./m,
  );
  assert.ok(md.indexOf('not all alike in effort') < md.indexOf('- Median:'), 'the warning comes before the figures');
  assert.match(md, /^- Median by task-runner effort: medium 50 \(3 runs\) · xhigh 100 \(1 run\)$/m);
  assert.match(md, /^\| \[G-3\]\(G-3\/RUN\.md\) \| xhigh \(asked medium\) \| 100 \|/m);
  assert.equal(groupEfforts(runs, scoredOf(runs)).problems.length, 1);

  // The judge's effort matters as much: its scores are what is being averaged.
  const judged = [run(1, 50), run(2, 50, { judgeEfforts: ['high'] })];
  assert.match(summaryMd('G', judged), /the judge did not run at the same effort in every scored run \(xhigh, high\)/);
  assert.match(summaryMd('G', judged), /judge xhigh ×1, high ×1$/m);

  // A run with no effort recorded next to one with: not known to be alike, so flagged, in words that claim no more than that.
  const half = [run(1, 50), run(2, 50, { effort: undefined, runnerEfforts: undefined })];
  assert.match(summaryMd('G', half), /not all alike in effort: the task-runner's effort is not known for every scored run \(medium, not recorded\)/);
  assert.doesNotMatch(summaryMd('G', half), /did not run at the same effort/);

  // A dropped run's effort is shown, but it isn't in the figures, so it can't mix them.
  const dropped = [run(1, 50), run(2, 50), run(3, 0, { runnerEfforts: ['xhigh'], captureEfforts: [], judgeEfforts: [] }, 'dropped')];
  const droppedMd = summaryMd('G', dropped);
  assert.doesNotMatch(droppedMd, /not all alike in effort/);
  assert.match(droppedMd, /^- Effort: task-runner medium ×2, xhigh ×1 · capture medium · judge xhigh$/m);
  assert.match(droppedMd, /^\| \[G-3\]\(G-3\/RUN\.md\) \| xhigh \(asked medium\) \| dropped \|/m);
});

test('SUMMARY.md for runs from before efforts were recorded', () => {
  const bare = { effort: undefined, runnerEfforts: undefined, captureEffort: undefined, captureEfforts: undefined, judgeEffort: undefined, judgeEfforts: undefined };
  const md = summaryMd('G', [run(1, 50, bare), run(2, 100, bare)]);
  assert.match(md, /^- Effort: task-runner not recorded · capture not recorded · judge not recorded$/m);
  assert.doesNotMatch(md, /not all alike in effort/);
  assert.match(md, /^\| \[G-1\]\(G-1\/RUN\.md\) \| not recorded \| 50 \|/m);
});

test('Re-judgments: each judgment with the effort it was made at', () => {
  const original = score(50);
  const at = (effort) => ({ judgeEffort: 'xhigh', judgeEfforts: [effort] });
  const same = rejudgmentsSection(original, [{ name: 'rejudge-1', score: score(100), judge: at('xhigh') }], { originalJudge: at('xhigh') });
  assert.match(same, /^\| Judgment \| Total \| Items \| Judged \| Δ total \| Judge effort \| Items that changed \|$/m);
  assert.match(same, /^\| original \(\[score\.md\]\(eval\/score\.md\)\) \| 50 \| 50 \| 100 \| \| xhigh \| \|$/m);
  assert.match(same, /^\| rejudge-1 .* \| \+50 \| xhigh \| 1: half → full \|$/m);
  assert.doesNotMatch(same, /not all made at the same effort/);

  const mixed = rejudgmentsSection(original, [{ name: 'rejudge-1', score: score(100), judge: at('medium') }], { originalJudge: at('xhigh') });
  assert.match(mixed, /\*\*These judgments were not all made at the same effort\*\*/);

  // An original from before efforts were recorded, and the two-argument call the previous pilot.mjs makes.
  const older = rejudgmentsSection(original, [{ name: 'rejudge-1', score: score(50), judge: at('xhigh') }], { originalJudge: { judgeModels: ['claude-opus-5-5'] } });
  assert.match(older, /\| \| not recorded \| \|$/m);
  assert.match(older, /^The judge's effort was not recorded for every judgment here/m, 'said, without claiming they differ');
  assert.doesNotMatch(older, /were not all made at the same effort/);
  assert.match(rejudgmentsSection(original, [{ name: 'rejudge-1', score: score(50) }]), /\| rejudge-1 .* \| 0 \| not recorded \| none \|$/m);
});
