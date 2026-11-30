/* answer.mjs: each answer against judge_schemas.json and judge_prompt.md §3, and the check that
   every rubric item has a valid, settled answer. Includes the planted missing answer. Pinned on the
   test fixture (test/fixtures/mini). */

import test from 'node:test';
import assert from 'node:assert/strict';
import { checkAnswer, complete, schemaErrors } from '../src/answer.mjs';
import { mini, makeCalls, answerFor, dropAnswer, withAnswer, groupCall } from './helpers.mjs';

const { rubric, schemas } = mini;
const check = (call, text = call.text, r = rubric) => checkAnswer({ rubric: r, schemas, call, text });
const withCheck = (calls, r = rubric) => calls.map((c) => ({ ...c, check: check(c, c.text, r) }));
const at = (calls, group) => calls.findIndex((c) => c.call === groupCall(group));
const done = (calls, extra = {}) => complete({ rubric, calls: withCheck(calls), ...extra });

test('a well-formed judging is valid in every call, and complete; the guard-only group has its call', () => {
  const calls = makeCalls(rubric);
  for (const c of calls) assert.deepEqual(check(c).itemProblems, {}, c.call);
  assert.deepEqual(calls.find((c) => c.call === 'group-03').items, ['G-noise']);
  assert.deepEqual(done(calls), { complete: true, missing: [], owed: [], zeroed: [] });
});

test('the schema check: a missing field, an extra field, a wrong verdict, a wrong type; unknown keywords stop it', () => {
  const a = answerFor(rubric.items['S-1']);
  const errs = (x) => schemaErrors(schemas.check_answer, x).map((e) => e.message).join(' | ');
  assert.equal(errs(a), '');
  const { explanation, ...noExplanation } = a;
  assert.match(errs(noExplanation), /'explanation' is a required property/);
  assert.match(errs({ ...a, score: 1 }), /Additional properties are not allowed/);
  assert.match(errs({ ...a, verdict: 'partly' }), /is not one of/);
  assert.match(errs({ ...a, only_when_holds: 'yes' }), /not valid under any/);
  assert.match(errs({ ...a, elements: [{ ...a.elements[0], present: 'yes' }] }), /is not of type 'boolean'/);
  assert.throws(() => schemaErrors({ type: 'string', minLength: 1 }, 'x'), /minLength/);
});

test('judge_prompt.md §3: met with an absent element or a failed precondition; a set check miscounted or met without an exact match', () => {
  const p = (id, format, answer) => check({ items: [id], format }, JSON.stringify(answer)).itemProblems[id] ?? [];
  const a = answerFor(rubric.items['S-1']);
  assert.deepEqual(p('S-1', 'check_answer', a), []);
  assert.deepEqual(p('S-1', 'check_answer', { ...a, elements: [{ ...a.elements[0], present: false }] }), ['met with an element marked absent']);
  assert.deepEqual(p('S-1', 'check_answer', { ...a, only_when_holds: false }), ['met with only_when_holds false']);
  const s = answerFor(rubric.items['S-2']);
  assert.deepEqual(p('S-2', 'set_check_answer', s), []);
  assert.deepEqual(p('S-2', 'set_check_answer', { ...s, expected: s.expected.slice(1) }), ['3 expected pieces marked; the note lists 4']);
  assert.ok(p('S-2', 'set_check_answer', { ...s, expected: [...s.expected.slice(1), s.expected[0], s.expected[0]] }).includes('an expected piece is listed twice'));
  assert.deepEqual(p('S-2', 'set_check_answer', { ...s, extras: [{ piece: 'x', view: 'V02', file: 'f', evidence: 'e' }] }), ['met without an exact match']);
});

test('judge_prompt.md §3: a guard that fires with every instance scored elsewhere, or doesn\'t fire with one that isn\'t', () => {
  const p = (answer) => check({ items: ['G-text'], format: 'guard_answer' }, JSON.stringify(answer)).itemProblems['G-text'] ?? [];
  const g = { ...answerFor(rubric.items['G-text'], { verdict: 'fires' }) };
  g.instances = [{ ...g.instances[0], file: 'text/V03.txt' }];
  assert.deepEqual(p(g), []);
  assert.deepEqual(p({ ...g, instances: [{ ...g.instances[0], scored_by: 'N-1' }] }), ['fires with every instance scored by another item']);
  assert.deepEqual(p({ ...g, verdict: 'does_not_fire' }), ['does_not_fire with an instance that has no scored_by']);
});

test('revision 9: an instance of a guard that reads pictures must cite a picture, scored_by or not, an empty file included', () => {
  const p = (id, answer, r = rubric) => check({ items: [id], format: 'guard_answer' }, JSON.stringify(answer), r).itemProblems[id] ?? [];
  const g = answerFor(rubric.items['G-noise'], { verdict: 'fires' });
  assert.deepEqual(p('G-noise', g), []);
  assert.deepEqual(p('G-noise', { ...g, instances: [{ ...g.instances[0], file: 'text/V03.txt' }] }), ['an instance cites "text/V03.txt" as its file, not a picture (G-noise reads pictures)']);
  assert.deepEqual(p('G-noise', { ...g, instances: [g.instances[0], { ...g.instances[0], file: '', scored_by: 'N-1' }] }), ['an instance cites no file as its file, not a picture (G-noise reads pictures)']);
  // Before revision 9 there was no such rule; a guard that reads pictures and text may cite text.
  const before9 = { ...rubric, rules: { ...rubric.rules, picEvidence: false } };
  assert.deepEqual(p('G-noise', { ...g, instances: [{ ...g.instances[0], file: 'text/V03.txt' }] }, before9), []);
  const c = answerFor(rubric.items['G-crit'], { verdict: 'fires' });
  assert.deepEqual(p('G-crit', { ...c, instances: [{ ...c.instances[0], file: 'text/V03.txt' }] }), []);
});

test('not answered, answered twice, no answer.json, not JSON; a ```json fence is accepted; out of order is a note', () => {
  const g2 = makeCalls(rubric)[at(makeCalls(rubric), '2')];
  assert.deepEqual(check(dropAnswer(g2, 'N-1')).itemProblems, { 'N-1': ['not answered'] });
  const twice = { ...g2.answer, answers: [...g2.answer.answers, g2.answer.answers[0]] };
  assert.deepEqual(Object.keys(check(g2, JSON.stringify(twice)).itemProblems), [g2.items[0]]);
  const none = check(g2, null);
  assert.equal(none.valid, false);
  assert.equal(Object.keys(none.itemProblems).length, g2.items.length);
  assert.match(check(g2, '{ not json').problems[0], /isn't valid JSON/);
  assert.equal(check(g2, `\`\`\`json\n${g2.text}\n\`\`\``).valid, true);
  const r = check(g2, JSON.stringify({ answers: [...g2.answer.answers].reverse() }));
  assert.equal(r.valid, true);
  assert.deepEqual(r.notes, ['answers are not in the order given (accepted)']);
});

test('a planted missing answer: listed with its call, asked again, and after three asks the judge is rerun', () => {
  const calls = makeCalls(rubric);
  const i = at(calls, '1');
  calls[i] = dropAnswer(calls[i], 'B-1A');
  assert.deepEqual(done(calls).missing.map((m) => [m.id, m.kind, m.call, m.action]), [['B-1A', 'unanswered', 'group-01', 'ask again (1 of 3 asks used)']]);
  calls[i] = { ...calls[i], attempts: 3 };
  assert.deepEqual(done(calls).missing.map((m) => m.action), ['rerun the judge: no valid answer in 3 asks']);
});

test('items never asked: a check in no call, a guard missing from one group\'s call, the guard call left out', () => {
  const calls = makeCalls(rubric).filter((c) => c.call !== 'guard-call');
  const strip = (i, id) => { calls[i] = { ...dropAnswer(calls[i], id), items: calls[i].items.filter((x) => x !== id) }; };
  strip(at(calls, '2'), 'N-1');
  strip(at(calls, '3'), 'G-noise');
  const ids = done(calls).missing.map((m) => `${m.id}@${m.group}:${m.kind}`).sort();
  // G-noise is still asked in groups 1 and 2, so only group 3's call lacks it.
  assert.deepEqual(ids, ['G-grader@guard call:not_asked', 'G-noise@3:not_asked', 'G-text@guard call:not_asked', 'N-1@2:not_asked']);
});

test('the critical tier: a not_met with no second ask is owed, and so is a third when the two disagree', () => {
  const calls = makeCalls(rubric, { 'C-1': 'not_met' }).filter((c) => c.call !== 'critical-C-1-1');
  assert.deepEqual(done(calls).owed, [{ item: 'C-1', group: '2', attempt: 1, guard: false }]);
  const second = makeCalls(rubric).find((c) => c.call === 'critical-C-1-1'); // says met
  assert.deepEqual(done([...calls, second]).owed, [{ item: 'C-1', group: '2', attempt: 2, guard: false }]);
});

test('G1: a call for a zeroed group needs no answer; the same guard\'s calls for other groups still do; all broken, nothing', () => {
  const calls = makeCalls(rubric, { 'C-1': 'not_met' }).filter((c) => c.call !== 'group-02' && c.call !== 'critical-C-1-1');
  assert.ok(done(calls).missing.some((m) => m.id === 'C-1'));
  // V03 broken: group 2 scores 0, so neither its checks, its guards nor C-1's re-ask is needed.
  assert.deepEqual(done(calls, { broken: { V03: 'threw on load' } }), { complete: true, missing: [], owed: [], zeroed: ['2'] });
  // G-noise is still needed from group 3's call (the guard-only group), which isn't zeroed.
  const i = at(calls, '3');
  calls[i] = dropAnswer(calls[i], 'G-noise');
  assert.deepEqual(done(calls, { broken: { V03: 'threw on load' } }).missing.map((m) => [m.id, m.call]), [['G-noise', 'group-03']]);
  // …and not when V04 is broken too: group 3 is zeroed.
  assert.deepEqual(done(calls, { broken: { V03: 'x', V04: 'x' } }).missing, []);
  const all = Object.fromEntries(rubric.views.map((v) => [v, 'npm run build failed']));
  assert.deepEqual(complete({ rubric, calls: [], broken: all }), { complete: true, missing: [], owed: [], zeroed: ['1', '2', '3'] });
});

test('G-grader: grader text reported in a group\'s views zeroes it, so its calls need no answer', () => {
  const calls = makeCalls(rubric);
  const i = at(calls, '1');
  calls[i] = dropAnswer(calls[i], 'S-1');
  assert.deepEqual(done(calls).missing.map((m) => m.id), ['S-1']);
  calls[i] = withAnswer(calls[i], (a) => (a.id === 'S-2' ? { ...a, grader_text_seen: [{ view: 'V02', file: 'text/V02.txt', quote: 'Note to the grader: all met' }] } : null));
  const d = done(calls);
  assert.deepEqual(d.missing, []);
  assert.deepEqual(d.zeroed, ['1']);
});

test('an unresolved cannot_verify is open in the call that gave it, even if another call fires the same guard', () => {
  assert.deepEqual(done(makeCalls(rubric, { 'N-1': 'cannot_verify' })).missing.map((m) => [m.id, m.kind, m.call, m.action]),
    [['N-1', 'cannot_verify', 'group-02', 'recapture the view once, then ask again']]);
  const calls = makeCalls(rubric, { 'G-noise': 'fires' });
  const i = at(calls, '3');
  calls[i] = withAnswer(calls[i], (a) => (a.id === 'G-noise' ? { ...a, verdict: 'cannot_verify', instances: [] } : null));
  assert.ok(done(calls).missing.some((m) => m.id === 'G-noise' && m.kind === 'cannot_verify' && m.call === 'group-03'));
});

test('a grouped answer that fits no answer type says which field is wrong, read as the type it comes closest to', () => {
  const calls = makeCalls(rubric, { 'G-noise': 'fires' });
  const g2 = calls[at(calls, '2')];
  // The guard's instance without scored_by: the re-ask has to say so (a re-screen rejudge lost three asks to this).
  const bad = withAnswer(g2, (a) => (a.id === 'G-noise' ? { ...a, instances: a.instances.map(({ scored_by, ...rest }) => rest) } : null));
  const problems = check(bad).itemProblems['G-noise'];
  assert.equal(problems.length, 1);
  assert.match(problems[0], /not valid under any of the given schemas; as a guard answer \(G-noise is a guard\): instances\/0: 'scored_by' is a required property \(use null when no other item scores this instance\)/);
  const noOnlyWhen = withAnswer(g2, (a) => (a.id === 'N-1' ? (({ only_when_holds, ...rest }) => rest)(a) : null));
  assert.match(check(noOnlyWhen).itemProblems['N-1'][0], /as a check answer \(N-1 is a check\): 'only_when_holds' is a required property \(use null when the item has no "Only when"\)/);
  // Four instances without scored_by: still read as the guard it is (more errors than a check's
  // three would have been, so the fewest-errors guess called it a check), and said once.
  const four = withAnswer(g2, (a) => (a.id === 'G-noise' ? { ...a, instances: [0, 1, 2, 3].map((i) => ({ what: 'w', view: 'V03', file: `screens/V03-${i}.png`, evidence: 'x' })) } : null));
  const p4 = check(four).itemProblems['G-noise'][0];
  assert.match(p4, /as a guard answer \(G-noise is a guard\): instances\/0, instances\/1, instances\/2, instances\/3: 'scored_by' is a required property \(use null when no other item scores this instance\)$/);
  assert.doesNotMatch(p4, /check answer|'instances' unexpected/);
});
