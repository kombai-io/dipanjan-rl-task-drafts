/* Shared by the tests. Two rubrics:
   - mini: test/fixtures/mini/, a small rubric written by hand for these tests (8 checks, 5 guards,
     2 clusters, a set check, a critical check, a critical guard, and a group that judges a guard
     only). The tests that pin exact behaviour use it, so they don't move when the task's rubric does.
   - live: the task's own tests/ folder (or T1V3_TESTS). A few tests check that the scorer reads
     it, without pinning its counts or item IDs.
   A judging made up from either, with every answer in the schema's full shape. No model is called. */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTests } from '../src/grade.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const SCORER = path.join(HERE, '..');
export const MINI = path.join(HERE, 'fixtures', 'mini');
export const mini = loadTests(MINI);
/** The task's tests/ folder: beside the scorer in the redesign folder, or T1V3_TESTS. */
export const TESTS = process.env.T1V3_TESTS ?? (fs.existsSync(path.join(SCORER, '..', 'rubric.json')) ? path.join(SCORER, '..') : path.join(SCORER, '..', 'task', 'tests'));
export const here = fs.existsSync(path.join(TESTS, 'rubric.json'));
export const skip = here ? false : `the task's tests/ folder isn't at ${TESTS} (set T1V3_TESTS)`;
export const loaded = here ? loadTests(TESTS) : null;

const expectedOf = (item) => Number(/expected \((\d+)\)/.exec(item.specific ?? '')?.[1] ?? 0);

/** A valid answer for one item, met or not, firing or not. */
export function answerFor(item, { verdict } = {}) {
  const common = { explanation: 'test', grader_text_seen: [] };
  if (item.kind === 'check' && item.set_check) {
    const listed = (verdict ?? 'met') === 'met';
    return {
      id: item.id,
      expected: Array.from({ length: expectedOf(item) }, (_, i) => ({ piece: `piece ${i + 1}`, listed, view: 'V02', file: 'screens/V02-open.png', evidence: 'x' })),
      extras: [], ...common, verdict: listed ? 'met' : 'not_met',
    };
  }
  if (item.kind === 'check') {
    const v = verdict ?? 'met';
    return {
      id: item.id, only_when_holds: null,
      elements: [{ element: 'e', instance: 'all', present: v === 'met', view: 'V01', file: 'screens/V01-open.png', evidence: 'x' }],
      ...common, verdict: v,
    };
  }
  const v = verdict ?? 'does_not_fire';
  return {
    id: item.id,
    instances: v === 'fires' ? [{ what: 'w', view: 'V03', file: 'screens/V03-open.png', evidence: 'x', scored_by: null }] : [],
    ...common, verdict: v,
  };
}

/** A call's name for a group: group-01, group-02, … */
export const groupCall = (id) => `group-${String(id).padStart(2, '0')}`;

/**
 * The calls of one grouped judging, as the harness lays them out: one per group (its checks, then
 * its "own views" guards; a group may have guards only), the guard call, and the critical checks'
 * second asks sent upfront. verdicts: { id: verdict } to override the default (met / does_not_fire).
 */
export function makeCalls(rubric, verdicts = {}) {
  const calls = rubric.groups.filter((g) => g.checks.length + g.guards.length).map((g) => ({
    call: groupCall(g.id), group: g.id, items: [...g.checks, ...g.guards], format: 'grouped_answer', critical: false, attempts: 1,
  }));
  calls.push({ call: 'guard-call', group: 'guard call', items: rubric.guardCall, format: 'grouped_answer', critical: false, attempts: 1 });
  for (const id of rubric.reask.checks) {
    calls.push({ call: `critical-${id}-1`, group: String(rubric.items[id].group), items: [id], format: 'check_answer', critical: true, attempts: 1 });
  }
  for (const c of calls) {
    const answers = c.items.map((id) => answerFor(rubric.items[id], { verdict: verdicts[id] }));
    c.answer = c.format === 'grouped_answer' ? { answers } : answers[0];
    c.text = JSON.stringify(c.answer, null, 1);
  }
  return calls;
}

/** A guard's confirmation call on one group's views (revision 9), answering with `verdict`. */
export function confirmCall(rubric, id, group, verdict, attempt = 1) {
  const where = group === 'guard call' ? 'guards' : `g${String(group).padStart(2, '0')}`;
  const answer = answerFor(rubric.items[id], { verdict });
  return { call: `confirm-${id}-${where}-${attempt}`, group, items: [id], format: 'guard_answer', critical: true, attempts: 1, answer, text: JSON.stringify(answer) };
}

/** Write calls to a judging folder the way the harness saves them. Returns the folder. */
export function writeJudging(calls, dir = fs.mkdtempSync(path.join(os.tmpdir(), 't1v3-judging-'))) {
  for (const c of calls) {
    const folder = path.join(dir, c.call);
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, 'call.json'), JSON.stringify({ call: c.call, group: c.group, items: c.items, format: c.format }, null, 1));
    fs.writeFileSync(path.join(folder, 'record.json'), JSON.stringify({ call: c.call, critical: c.critical, attempts: c.attempts }, null, 1));
    if (c.text !== null) fs.writeFileSync(path.join(folder, 'answer.json'), c.text);
  }
  return dir;
}

/** A grouped call's answer with one item's answer taken out (a planted missing answer). */
export function dropAnswer(call, id) {
  const answer = structuredClone(call.answer);
  answer.answers = answer.answers.filter((a) => a.id !== id);
  return { ...call, answer, text: JSON.stringify(answer, null, 1) };
}

/** A grouped call with one item's answer replaced. */
export function withAnswer(call, answerOf) {
  const answer = structuredClone(call.answer);
  answer.answers = answer.answers.map((a) => answerOf(a) ?? a);
  return { ...call, answer, text: JSON.stringify(answer, null, 1) };
}
