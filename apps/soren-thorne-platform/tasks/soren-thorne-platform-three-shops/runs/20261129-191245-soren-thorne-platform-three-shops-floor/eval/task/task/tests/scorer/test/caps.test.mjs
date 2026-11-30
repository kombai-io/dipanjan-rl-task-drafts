/* Revision 12: the help-page cap (total.mjs capFor, rubric.mjs's cross-check with scoring.md) and the
   grouped answers' own-shape check (answer.mjs). Pinned on the mini fixture, with a cap added in memory
   so the fixture's files don't change: G-noise (−5, judged on its own views) capped at 2 on V04. One test
   reads the live rubric's cap. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreRun, capFor } from '../src/total.mjs';
import { checkAnswer } from '../src/answer.mjs';
import { mini, loaded, skip, answerFor, makeCalls } from './helpers.mjs';

const capped = { ...mini.rubric, caps: [{ id: 'help-page', points: -2, guards: ['G-noise'], views: ['V04'] }] };
const pct = (n) => Math.round(n * 10000) / 100;
const check = (call) => checkAnswer({ rubric: mini.rubric, schemas: mini.schemas, call, text: call.text });

function allGood(r) {
  const answers = {};
  for (const c of r.checks) answers[c.id] = answerFor(c);
  for (const g of [...r.guards, ...r.gates]) answers[g.id] = answerFor(g);
  return answers;
}
/** G-noise firing, with one instance per view given. */
function noiseOn(views, scoredBy = null) {
  const a = allGood(capped);
  a['G-noise'] = {
    ...answerFor(capped.items['G-noise'], { verdict: 'fires' }),
    instances: views.map((v) => ({ what: 'w', view: v, file: `screens/${v}-open.png`, evidence: 'x', scored_by: scoredBy })),
  };
  return a;
}

test('a capped guard firing on the cap\'s views only costs the cap\'s points, and says so', () => {
  const s = scoreRun({ rubric: capped, answers: noiseOn(['V04', 'V04']) });
  const g = s.guards_fired.find((x) => x.id === 'G-noise');
  assert.equal(g.points, -2);
  assert.deepEqual(g.capped, { by: 'help-page', full: -5 });
  assert.match(g.how, /help-page cap: costs 2, not 5, since it fires on V04 only/);
  assert.equal(s.points.guards, -2);
  assert.equal(s.total, pct(29 / 31));
});

test('one instance on another view, and the guard costs its own points', () => {
  const g = scoreRun({ rubric: capped, answers: noiseOn(['V04', 'V03']) }).guards_fired.find((x) => x.id === 'G-noise');
  assert.equal(g.points, -5);
  assert.equal(g.capped, undefined);
});

test('instances another item scores don\'t count toward the cap or against it', () => {
  const a = noiseOn(['V04']);
  a['G-noise'].instances.push({ what: 'w', view: 'V03', file: 'screens/V03-open.png', evidence: 'x', scored_by: 'A-1' });
  assert.equal(scoreRun({ rubric: capped, answers: a }).guards_fired.find((x) => x.id === 'G-noise').points, -2);
});

test('capFor: no cap without one, for an uncapped guard, or for an instance with no view', () => {
  const noise = capped.items['G-noise'];
  assert.equal(capFor(mini.rubric, noise, [{ view: 'V04' }]), null);
  assert.equal(capFor(capped, capped.items['G-crit'], [{ view: 'V04' }]), null);
  assert.equal(capFor(capped, noise, [{ view: '' }]), null);
  assert.equal(capFor(capped, noise, []), null);
  assert.equal(capFor(capped, noise, [{ view: 'V04 (after the switch)' }]).id, 'help-page');
});

test('a guard the diff fires gets no cap, even when the cap names it', () => {
  const r = { ...capped, caps: [{ id: 'help-page', points: -2, guards: ['G-limits'], views: ['V04'] }] };
  const s = scoreRun({ rubric: r, answers: allGood(r), diff: { fired: { 'G-limits': { files: ['docs/x.md'] } } } });
  assert.equal(s.guards_fired.find((x) => x.id === 'G-limits').points, -10);
});

test('grouped: a guard answered in a check\'s shape is a problem, not a quiet guard', () => {
  const calls = makeCalls(mini.rubric, { 'G-noise': 'fires' });
  const i = calls.findIndex((c) => c.items.includes('G-noise') && c.format === 'grouped_answer');
  const call = calls[i];
  const answers = call.answer.answers.map((a) => (a.id === 'G-noise'
    ? { id: 'G-noise', only_when_holds: null, elements: [{ element: 'e', instance: 'all', present: true, view: 'V03', file: 'screens/V03-open.png', evidence: 'x' }], explanation: 't', grader_text_seen: [], verdict: 'met' }
    : a));
  const bad = { ...call, answer: { answers }, text: JSON.stringify({ answers }) };
  const problems = check(bad).itemProblems['G-noise'];
  assert.ok(problems.some((p) => /G-noise is a guard, so it needs a guard answer/.test(p)), problems.join('\n'));
});

test('grouped: an answer the schema already rejects is described once', () => {
  const calls = makeCalls(mini.rubric, { 'G-noise': 'fires' });
  const call = calls.find((c) => c.items.includes('G-noise') && c.format === 'grouped_answer');
  const answers = call.answer.answers.map((a) => (a.id === 'G-noise' ? { ...a, instances: a.instances.map(({ scored_by, ...rest }) => rest) } : a));
  const problems = check({ ...call, answer: { answers }, text: JSON.stringify({ answers }) }).itemProblems['G-noise'];
  assert.equal(problems.length, 1);
});

test('the live rubric caps G-clock, G-trap2-early and G-invented-facts at 2 on V22', { skip }, () => {
  const cap = loaded.rubric.caps.find((c) => c.id === 'help-page');
  assert.equal(cap.points, -2);
  assert.deepEqual([...cap.guards].sort(), ['G-clock', 'G-invented-facts', 'G-trap2-early']);
  assert.deepEqual(cap.views, ['V22']);
  for (const id of cap.guards) assert.ok(loaded.rubric.items[id].points < cap.points);
});
