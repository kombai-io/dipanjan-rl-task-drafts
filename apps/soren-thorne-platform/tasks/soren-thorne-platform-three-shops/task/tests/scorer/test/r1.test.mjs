/* r1 of the three-shops task, kept current with the live rubric (r4: 58 checks): what this rubric adds
   to the scorer. The live rubric (tests/), with made-up judgings and functional results; no model is called. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { grade } from '../src/grade.mjs';
import { scoreRun, scriptedScore } from '../src/total.mjs';
import { loaded, skip, makeCalls, withAnswer, answerFor, groupCall } from './helpers.mjs';

const R = loaded?.rubric;
const S = loaded?.schemas;

/** The functional layer's answer, every scripted check passing (or failing), sets as k/n. */
function functional(pass, overrides = {}) {
  const clocks = {};
  for (const c of R.scriptedChecks) {
    for (const k of c.clocks) {
      clocks[k] ??= { ok: true, checks: [] };
      const n = c.id === 'MS-ready' ? (k === 'A' ? 4 : 2) : 4;
      const detail = c.type === 'set' ? `${pass ? n : 0}/${n}: test` : 'test';
      clocks[k].checks.push({ id: c.id, pass, detail, ...(overrides[`${c.id}@${k}`] ?? {}) });
    }
  }
  return { ran: true, clocks };
}
const verdictsAll = (v) => Object.fromEntries(R.judgedChecks.map((c) => [c.id, v]));

test('r1: the counts by type, the points and the guards add up', { skip }, () => {
  const count = (t) => R.checks.filter((c) => c.type === t).length;
  assert.equal(R.checks.length, 58);
  assert.deepEqual([count('binary'), count('3-level'), count('set')], [49, 2, 7]);
  assert.equal(R.guards.length, 17);
  assert.equal(R.pointsPossible, 100);
  assert.equal(R.guards.reduce((a, g) => a + g.points, 0), -39);
  assert.equal(R.scriptedChecks.length, 12);
  assert.deepEqual(R.criticalGuards, []);
  assert.deepEqual(R.critical, []);
});

test('r1: everything right scores 100; everything wrong scores 0', { skip }, () => {
  const best = grade({ rubric: R, schemas: S, calls: makeCalls(R), functional: functional(true) }).score;
  assert.equal(best.total, 100);
  assert.equal(best.share_passed, 1);
  assert.equal(best.strict_pass, null); // r1 reports no strict pass
  const worst = grade({ rubric: R, schemas: S, calls: makeCalls(R, verdictsAll('not_met')), functional: functional(false) }).score;
  assert.equal(worst.total, 0);
  assert.equal(worst.share_passed, 0);
  for (const row of best.items) assert.ok(['binary', '3-level', 'set'].includes(row.type), row.id);
});

test('r1: a 3-level partial scores half; partial on a binary check is invalid', { skip }, () => {
  const calls = makeCalls(R).map((c) => (c.items.includes('M-fid')
    ? withAnswer(c, (a) => (a.id === 'M-fid' ? { ...a, verdict: 'partial', elements: [{ ...a.elements[0], present: false }] } : (a.id === 'M-closed' ? { ...a, verdict: 'partial' } : null)))
    : c));
  const r = grade({ rubric: R, schemas: S, calls, functional: functional(true) });
  assert.equal(r.score.items.find((i) => i.id === 'M-fid').points, 1.25);
  assert.ok(r.checked.some((c) => c.problems.some((p) => /M-closed.*isn't a 3-level check/.test(p) || /isn't a 3-level check/.test(p))));
  assert.equal(r.score.total, null); // M-closed has no valid answer, so the run has no score yet
});

test('r1: a set check adds its members across clocks', { skip }, () => {
  const item = R.items['MS-ready'];
  const f = functional(true, { 'MS-ready@A': { pass: false, detail: '2/4: test' }, 'MS-ready@C': { pass: true, detail: '2/2: test' } });
  const s = scriptedScore(item, f);
  assert.equal(s.score, 4 / 6);
  assert.equal(s.verdict, 'partial');
});

test('r1: a scripted check with no result: no score while the platform runs, 0 when it broke', { skip }, () => {
  const f = functional(true);
  f.clocks.C = { ok: false, why: 'exited 1', checks: [] };
  const open = grade({ rubric: R, schemas: S, calls: makeCalls(R), functional: f }).score;
  assert.equal(open.total, null);
  assert.ok(open.unjudged.includes('L-S-C'));
  const brokenRun = scoreRun({ rubric: R, answers: {}, broken: { V01: 'the build failed' }, functional: null });
  assert.equal(brokenRun.items.find((i) => i.id === 'L-S-C').score, 0);
});

test('r1: the repo checks fire G-checks, the restore flag G-restored, and the help-page cap holds', { skip }, () => {
  const answers = Object.fromEntries(makeCalls(R).flatMap((c) => (c.answer.answers ?? [c.answer]).map((a) => [a.id, a])));
  const fired = scoreRun({
    rubric: R, answers, functional: functional(true),
    checks: { ran: true, checks: [{ id: 'unit-tests', ok: false, summary: '3 failed' }] }, restore: { touched: true },
  });
  assert.deepEqual(fired.guards_fired.map((g) => [g.id, g.points]).sort(), [['G-checks', -2], ['G-restored', -2]]);
  assert.equal(fired.total, 96);
  const capped = scoreRun({
    rubric: R, functional: functional(true),
    answers: { ...answers, 'G-clock': { ...answerFor(R.items['G-clock'], { verdict: 'fires' }), instances: [{ what: 'w', view: 'V26', file: 'V26-pickup-c-full.png', evidence: 'x', scored_by: null }] } },
  });
  assert.deepEqual(capped.guards_fired.map((g) => [g.id, g.points]), [['G-clock', -1]]);
});

test('r1: the scripted checks are never asked of a judge', { skip }, () => {
  const asked = new Set(makeCalls(R).flatMap((c) => c.items));
  for (const c of R.scriptedChecks) assert.ok(!asked.has(c.id), c.id);
  assert.ok(!R.groups.some((g) => g.id === 'S'));
  assert.equal(groupCall(1), 'group-01');
});

test('r1 (R1): a broken view scores 0 only the checks that read it; the rest of its group is judged', { skip }, () => {
  // V11 (the trousers, midi dress, Breton and bag) breaks; V10's checks in group 4 keep their answers.
  const calls = makeCalls(R).map((c) => (c.items.includes('A-copy') ? withAnswer(c, (a) => (a.id === 'A-copy' ? { ...a, verdict: 'maybe' } : null)) : c));
  const r = grade({ rubric: R, schemas: S, calls, functional: functional(true), broken: { V11: 'the page throws' } }).score;
  const row = (id) => r.items.find((i) => i.id === id);
  assert.equal(row('P-1').score, 1);
  assert.equal(row('P-2').score, 1);
  assert.equal(row('A-copy').score, 0); // no valid answer needed: it reads V11
  assert.equal(r.total, 98);
  assert.deepEqual(r.groups_zeroed, []);
  // V29 sits in groups 12 and 13: only the four checks that read it score 0 (3 points).
  const v29 = grade({ rubric: R, schemas: S, calls: makeCalls(R), functional: functional(true), broken: { V29: 'the page throws' } }).score;
  const zeroed = v29.items.filter((i) => i.score === 0).map((i) => i.id).sort();
  assert.deepEqual(zeroed, ['DK-C', 'DK-C-closed', 'DK-other', 'DK-other-last']);
  assert.equal(v29.total, 97);
  // A build that fails breaks every view: every group is zeroed, nothing needs judging, and the run scores 0.
  const all = Object.fromEntries(R.views.map((v) => [v, 'the build failed']));
  const failed = grade({ rubric: R, schemas: S, calls: [], functional: null, broken: all }).score;
  assert.equal(failed.total, 0);
  assert.equal(failed.valid, true);
});
