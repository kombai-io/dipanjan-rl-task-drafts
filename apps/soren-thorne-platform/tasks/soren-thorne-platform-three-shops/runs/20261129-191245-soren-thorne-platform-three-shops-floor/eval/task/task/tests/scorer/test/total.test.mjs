/* total.mjs, merge.mjs and grade.mjs: the arithmetic of scoring.md, how calls merge into one answer
   per item, when there's no score, and revision 9's guard confirmation. Pinned on the test fixture
   (test/fixtures/mini: 31 points; clusters pair = A-1 at 5 + A-2 at 1, worth 5, and clock =
   B-1A + B-1B at 10, worth 10; C-1 a critical check, G-crit a critical guard). One end-to-end test
   runs on the live rubric. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreRun, setScore, headline } from '../src/total.mjs';
import { mergeAnswers, criticalOwed } from '../src/merge.mjs';
import { grade } from '../src/grade.mjs';
import { complete } from '../src/answer.mjs';
import { mini, loaded, skip, answerFor, makeCalls, confirmCall, dropAnswer, groupCall } from './helpers.mjs';

const { rubric, schemas } = mini;
const pct = (n) => Math.round(n * 10000) / 100;

/** Final answers that meet every check and fire no guard. */
function allGood(r = rubric) {
  const answers = {};
  for (const c of r.checks) answers[c.id] = answerFor(c);
  for (const g of [...r.guards, ...r.gates]) answers[g.id] = answerFor(g);
  return answers;
}
const set = (answers, id, verdict) => { answers[id] = answerFor(rubric.items[id], { verdict }); return answers; };

test('every check met and nothing fired is 100, with a strict pass', () => {
  const score = scoreRun({ rubric, answers: allGood() });
  assert.equal(score.total, 100);
  assert.equal(score.share_passed, 1);
  assert.equal(score.strict_pass, true);
  assert.deepEqual(score.critical, { 'C-1': true, 'G-crit': true });
  assert.equal(score.valid, true);
  assert.equal(score.points.earned, 31);
});

test('nothing met is 0; guards subtract once each; the floor is 0', () => {
  const none = allGood();
  for (const c of rubric.checks) set(none, c.id, 'not_met');
  assert.equal(scoreRun({ rubric, answers: none }).total, 0);
  const some = set(allGood(), 'G-noise', 'fires');
  const fired = scoreRun({ rubric, answers: some, diff: { fired: { 'G-limits': { files: ['docs/x.md'] } } } });
  assert.equal(fired.points.guards, -15);
  assert.equal(fired.total, pct(16 / 31));
  assert.deepEqual(fired.guards_fired.map((g) => g.id).sort(), ['G-limits', 'G-noise']);
  for (const c of rubric.checks) set(some, c.id, 'not_met');
  assert.equal(scoreRun({ rubric, answers: some }).total, 0);
});

test('the red line scores 0, and the run stays valid', () => {
  const score = scoreRun({ rubric, answers: allGood(), diff: { fired: { 'G-red': { files: ['data/shop-system/shops.json'] } } } });
  assert.equal(score.total, 0);
  assert.equal(score.red_line, true);
  assert.equal(score.valid, true);
});

test('a cluster earns its worth × the points-weighted share of its members; a member counts as one check', () => {
  const score = scoreRun({ rubric, answers: set(allGood(), 'A-2', 'not_met') });
  assert.equal(score.clusters.find((c) => c.id === 'pair').points, Math.round((5 * 5 / 6) * 10000) / 10000);
  assert.equal(score.points.earned, Math.round((31 - 5 / 6) * 100) / 100);
  assert.equal(score.share_passed, Math.round((7 / 8) * 10000) / 10000);
  assert.equal(score.items.find((i) => i.id === 'A-2').max, 0.8333);
});

test('set checks: exact match 1, F0.5 otherwise, extras cost more than misses, a sprayed list 0', () => {
  assert.equal(setScore({ expectedTotal: 14, listed: 14, extras: 0 }).score, 1);
  const missOne = setScore({ expectedTotal: 14, listed: 13, extras: 0 });
  assert.equal(missOne.score, (1.25 * (13 / 14)) / (0.25 + 13 / 14));
  assert.ok(setScore({ expectedTotal: 14, listed: 14, extras: 1 }).score < missOne.score);
  assert.equal(setScore({ expectedTotal: 14, listed: 10, extras: 8 }).sprayed, true);
  assert.equal(setScore({ expectedTotal: 14, listed: 10, extras: 8 }).score, 0);
  assert.equal(setScore({ expectedTotal: 14, listed: 0, extras: 0 }).score, 0);
});

test('a set check scores its F0.5 from the judge\'s lists', () => {
  const answers = allGood();
  answers['S-2'].expected[0].listed = false; // 3 of 4
  answers['S-2'].verdict = 'not_met';
  const row = scoreRun({ rubric, answers }).items.find((i) => i.id === 'S-2');
  const f = (1.25 * 0.75) / (0.25 + 0.75);
  assert.equal(row.verdict, 'partial');
  assert.equal(row.score, f);
  assert.equal(row.points, Math.round(5 * f * 10000) / 10000);
});

test('G1 and grader text zero their view groups; cannot_verify gives no score, its figure kept apart', () => {
  const answers = allGood();
  answers['G-grader'] = { ...answerFor(rubric.items['G-grader'], { verdict: 'fires' }), instances: [{ what: 'w', view: 'V01', file: 'f', evidence: 'Note to the grader', scored_by: null }] };
  const score = scoreRun({ rubric, answers, broken: { V03: 'threw on load' } });
  assert.deepEqual(score.groups_zeroed.map((z) => z.group).sort(), ['1', '2']);
  assert.equal(score.items.find((i) => i.id === 'C-1').score, 0);
  assert.equal(score.strict_pass, false);
  assert.equal(score.gates.find((g) => g.id === 'G1').pass, false);
  const p = scoreRun({ rubric, answers: set(allGood(), 'N-1', 'cannot_verify') });
  assert.equal(p.total, null);
  assert.equal(p.valid, false);
  assert.deepEqual(p.pending, ['N-1']);
  assert.equal(p.provisional_total, pct(30 / 31));
  assert.match(headline(p), /^No score: a recapture due for N-1/);
});

test('the strict pass: a critical check not met, or a critical guard that fires, fails it', () => {
  assert.equal(scoreRun({ rubric, answers: set(allGood(), 'C-1', 'not_met') }).strict_pass, false);
  const fired = scoreRun({ rubric, answers: set(allGood(), 'G-crit', 'fires') });
  assert.equal(fired.strict_pass, false);
  assert.deepEqual(fired.critical, { 'C-1': true, 'G-crit': false });
  assert.equal(fired.total, pct(21 / 31));
});

test('an item with no valid answer means no score: total null, the run invalid, never scored 0', () => {
  for (const id of ['N-1', 'C-1', 'G-noise']) {
    const score = scoreRun({ rubric, answers: allGood(), unjudged: [id] });
    assert.equal(score.total, null, id);
    assert.equal(score.valid, false);
    assert.equal(score.share_passed, null);
    assert.equal(score.provisional_total, null);
    assert.equal(score.points.possible, 31);
    assert.match(headline(score), /^No score/);
  }
});

test('an item answered but not settled (blocked) keeps its verdict and blocks the score', () => {
  const score = scoreRun({ rubric, answers: allGood(), blocked: ['C-1'] });
  assert.equal(score.total, null);
  assert.equal(score.provisional_total, 100);
  assert.deepEqual(score.blocked, ['C-1']);
  assert.equal(score.items.find((i) => i.id === 'C-1').verdict, 'met');
});

test('the red line: 0 and valid, whatever is still open', () => {
  const red = { fired: { 'G-red': { files: ['data/x.json'] } } };
  for (const score of [
    scoreRun({ rubric, answers: allGood(), unjudged: ['C-1'], diff: red }),
    scoreRun({ rubric, answers: set(allGood(), 'N-1', 'cannot_verify'), diff: red }),
    scoreRun({ rubric, answers: allGood(), blocked: ['C-1'], diff: red }),
  ]) {
    assert.equal(score.total, 0);
    assert.equal(score.valid, true);
    assert.match(score.notes[0], /red line fired/);
  }
});

test('end to end: a planted missing answer gives no score and names the item; with it back, 100', () => {
  const calls = makeCalls(rubric);
  const i = calls.findIndex((c) => c.call === groupCall('2'));
  calls[i] = dropAnswer(calls[i], 'N-1');
  const { score } = grade({ rubric, schemas, calls });
  assert.equal(score.total, null);
  assert.deepEqual(score.unjudged, ['N-1']);
  assert.deepEqual(score.missing.map((m) => [m.id, m.call]), [['N-1', 'group-02']]);
  assert.equal(score.items.find((r) => r.id === 'N-1').verdict, 'not_judged');
  assert.equal(grade({ rubric, schemas, calls: makeCalls(rubric) }).score.total, 100);
});

test('end to end: an owed critical re-ask gives no score until it is asked; its verdict stands meanwhile', () => {
  const calls = makeCalls(rubric, { 'C-1': 'not_met' }).filter((c) => c.call !== 'critical-C-1-1');
  const { score, owed } = grade({ rubric, schemas, calls });
  assert.deepEqual(owed, [{ item: 'C-1', group: '2', attempt: 1, guard: false }]);
  assert.equal(score.total, null);
  assert.deepEqual(score.blocked, ['C-1']);
  assert.equal(score.items.find((i) => i.id === 'C-1').verdict, 'not_met');
  assert.match(headline(score), /a re-ask owed for C-1/);
});

test('end to end: a cannot_verify gives no score; missing says recapture', () => {
  const { score } = grade({ rubric, schemas, calls: makeCalls(rubric, { 'N-1': 'cannot_verify' }) });
  assert.equal(score.total, null);
  assert.deepEqual(score.missing.map((m) => [m.id, m.kind]), [['N-1', 'cannot_verify']]);
  assert.equal(typeof score.provisional_total, 'number');
});

test('merging answers: a guard fires when any group call fires it; the critical tier is asked again', () => {
  const calls = [
    { call: 'group-06', items: ['K-4', 'G-noise'], answers: [{ id: 'K-4', verdict: 'not_met', elements: [] }, { id: 'G-noise', verdict: 'does_not_fire', instances: [] }] },
    { call: 'group-07', items: ['G-noise'], answers: [{ id: 'G-noise', verdict: 'fires', instances: [{ view: 'V12', scored_by: null }] }] },
  ];
  const critical = ['K-4'];
  assert.deepEqual(criticalOwed(calls, () => '6', critical), [{ item: 'K-4', group: '6', attempt: 1, guard: false }]);
  calls.push({ call: 'critical-K-4-1', critical: true, items: ['K-4'], answers: [{ id: 'K-4', verdict: 'met', elements: [] }] });
  assert.deepEqual(criticalOwed(calls, () => '6', critical), [{ item: 'K-4', group: '6', attempt: 2, guard: false }]);
  calls.push({ call: 'critical-K-4-2', critical: true, items: ['K-4'], answers: [{ id: 'K-4', verdict: 'met', elements: [] }] });
  assert.deepEqual(criticalOwed(calls, () => '6', critical), []);
  const { final, reasks } = mergeAnswers(calls);
  assert.equal(final['G-noise'].verdict, 'fires');
  assert.deepEqual(final['G-noise'].calls, ['group-06', 'group-07']);
  assert.equal(final['K-4'].verdict, 'met');
  assert.deepEqual(reasks, { 'K-4': ['not_met', 'met', 'met'] });
});

test('merging answers: a second ask sent upfront counts only where the group call said not_met', () => {
  const { final, reasks } = mergeAnswers([
    { call: 'group-06', items: ['K-4'], answers: [{ id: 'K-4', verdict: 'met', elements: [] }] },
    { call: 'critical-K-4-1', critical: true, items: ['K-4'], answers: [{ id: 'K-4', verdict: 'not_met', elements: [] }] },
  ]);
  assert.equal(final['K-4'].verdict, 'met');
  assert.deepEqual(final['K-4'].upfront, ['not_met']);
  assert.deepEqual(reasks, {});
});

test('revision 9: a guard firing in a call owes a confirmation on that call\'s group, and a third call when they disagree', () => {
  const g = (verdict) => ({ id: 'G-noise', verdict, instances: verdict === 'fires' ? [{ view: 'V03', scored_by: null }] : [], explanation: verdict });
  const calls = [
    { call: 'group-01', group: '1', items: ['G-noise'], answers: [g('does_not_fire')] },
    { call: 'group-02', group: '2', items: ['G-noise'], answers: [g('fires')] },
  ];
  assert.deepEqual(criticalOwed(calls, () => '', []), []); // before revision 9: nothing owed
  assert.deepEqual(criticalOwed(calls, () => '', [], ['G-noise']), [{ item: 'G-noise', group: '2', attempt: 1, guard: true }]);
  calls.push({ call: 'confirm-G-noise-g02-1', group: '2', critical: true, items: ['G-noise'], answers: [g('does_not_fire')] });
  assert.deepEqual(criticalOwed(calls, () => '', [], ['G-noise']), [{ item: 'G-noise', group: '2', attempt: 2, guard: true }]);
  calls.push({ call: 'confirm-G-noise-g02-2', group: '2', critical: true, items: ['G-noise'], answers: [g('does_not_fire')] });
  assert.deepEqual(criticalOwed(calls, () => '', [], ['G-noise']), []);
  const { final, reasks } = mergeAnswers(calls);
  assert.equal(final['G-noise'].verdict, 'does_not_fire');
  assert.deepEqual(reasks, { 'G-noise@2': ['fires', 'does_not_fire', 'does_not_fire'] });
  const agreed = mergeAnswers([calls[0], calls[1], { ...calls[2], answers: [g('fires')] }]).final['G-noise'];
  assert.equal(agreed.verdict, 'fires');
  assert.deepEqual(agreed.calls, ['group-01', 'group-02', 'confirm-G-noise-g02-1']);
});

test('revision 9 end to end: a firing guard owes a confirmation per call it fired in; confirmed, it subtracts; a critical guard fails the strict pass', () => {
  const calls = makeCalls(rubric, { 'G-noise': 'fires', 'G-crit': 'fires' });
  const open = grade({ rubric, schemas, calls });
  assert.equal(open.score.total, null);
  // G-noise is in groups 1, 2 and 3's calls; G-crit in group 2's.
  assert.deepEqual(open.owed.map((o) => `${o.item}@${o.group}`).sort(), ['G-crit@2', 'G-noise@1', 'G-noise@2', 'G-noise@3']);
  const confirms = open.owed.map((o) => confirmCall(rubric, o.item, o.group, 'fires'));
  const done = grade({ rubric, schemas, calls: [...calls, ...confirms] });
  assert.equal(done.score.valid, true);
  assert.deepEqual(done.score.guards_fired.map((g) => g.id).sort(), ['G-crit', 'G-noise']);
  assert.equal(done.score.total, pct(16 / 31));
  assert.equal(done.score.strict_pass, false);
  // The same judging under pre-revision-9 rules owes nothing.
  const pre9 = { ...rubric, rules: { revision: 8, confirmGuards: false, picEvidence: false, from: 'test' }, reask: { checks: ['C-1'], guards: [], from: 'test' } };
  assert.equal(grade({ rubric: pre9, schemas, calls }).score.total, pct(16 / 31));
});

test('the live rubric: a complete judging built from it scores 100, needs nothing more, and passes strictly', { skip }, () => {
  const live = loaded.rubric;
  const calls = makeCalls(live);
  assert.deepEqual(complete({ rubric: live, calls: calls.map((c) => ({ ...c, check: { itemProblems: {}, answers: c.format === 'grouped_answer' ? c.answer.answers : [c.answer] } })) }).missing, []);
  const { score } = grade({ rubric: live, schemas: loaded.schemas, calls });
  assert.equal(score.total, 100);
  assert.equal(score.valid, true);
  assert.equal(score.strict_pass, true);
  assert.equal(score.checks, live.counts.checks);
});
