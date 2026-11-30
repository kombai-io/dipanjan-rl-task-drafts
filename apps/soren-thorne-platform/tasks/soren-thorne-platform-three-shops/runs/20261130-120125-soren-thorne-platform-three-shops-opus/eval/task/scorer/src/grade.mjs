/* One scoring of a judged run: read the saved calls, check every answer, check that every item
   has one, merge them into one answer per item, then do the sums. No model is called here; the
   judging happened before, and this only reads what it left.

   A run's judging, as saved (the harness's eval/judging/, or any folder laid out the same way):

     <judging>/<call>/call.json     { call, group, items: [ids], format, critical?, attempts? }
     <judging>/<call>/answer.json   the judge's answer, as it left it (missing if it gave none)
     <judging>/<call>/record.json   optional; its `critical` and `attempts` win over call.json's

   A call named critical-<id>-<n> (a critical check's re-ask) or confirm-<id>-<group>-<n> (a guard's
   confirmation, revision 9) is a re-ask even when nothing says so. A re-ask's group is the group
   whose views it reads ("guard call" for the guard call). */

import fs from 'node:fs';
import path from 'node:path';
import { readRubric } from './rubric.mjs';
import { checkAnswer, complete, validAnswers } from './answer.mjs';
import { mergeAnswers } from './merge.mjs';
import { scoreRun } from './total.mjs';

export class RubricError extends Error {
  constructor(errors) {
    super(`the rubric doesn't add up:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
    this.errors = errors;
  }
}

/** rubric.json, scoring.md and judge_schemas.json from a task's tests/ folder. Throws RubricError. */
export function loadTests(testsDir, { rubricPath, scoringPath, schemasPath } = {}) {
  const rubricFile = rubricPath ?? path.join(testsDir, 'rubric.json');
  const scoringFile = scoringPath ?? path.join(path.dirname(rubricFile), 'scoring.md');
  const schemasFile = schemasPath ?? path.join(path.dirname(rubricFile), 'judge_schemas.json');
  for (const f of [rubricFile, schemasFile]) if (!fs.existsSync(f)) throw new Error(`missing: ${f}`);
  // scoring.md is cross-checked where it's there; with a groups block in rubric.json it isn't needed.
  const scoring = fs.existsSync(scoringFile) ? fs.readFileSync(scoringFile, 'utf8') : null;
  if (scoringPath && scoring === null) throw new Error(`missing: ${scoringFile}`);
  const { rubric, errors, warnings } = readRubric(fs.readFileSync(rubricFile, 'utf8'), { scoring });
  if (errors.length) throw new RubricError(errors);
  const schemas = JSON.parse(fs.readFileSync(schemasFile, 'utf8'));
  return { rubric, schemas, warnings, files: { rubric: rubricFile, scoring: scoringFile, schemas: schemasFile } };
}

const readJsonIf = (file) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null);

/** The calls saved in a judging folder, non-critical first, each in name order. */
export function readJudging(dir) {
  if (!fs.existsSync(dir)) throw new Error(`no judging folder: ${dir}`);
  const calls = [];
  for (const name of fs.readdirSync(dir).sort()) {
    const folder = path.join(dir, name);
    if (!fs.statSync(folder).isDirectory()) continue;
    const call = readJsonIf(path.join(folder, 'call.json'));
    if (!call) continue;
    const record = readJsonIf(path.join(folder, 'record.json')) ?? {};
    const answerFile = path.join(folder, 'answer.json');
    calls.push({
      call: call.call ?? name,
      group: String(call.group ?? record.group ?? ''),
      items: call.items ?? record.items ?? [],
      format: call.format ?? record.format,
      critical: record.critical ?? call.critical ?? /^(critical|confirm)-/.test(call.call ?? name),
      attempts: record.attempts ?? call.attempts ?? 1,
      text: fs.existsSync(answerFile) ? fs.readFileSync(answerFile, 'utf8') : null,
    });
  }
  return [...calls.filter((c) => !c.critical), ...calls.filter((c) => c.critical)];
}

/**
 * calls: [{ call, group, items, format, critical, attempts, text }]
 * diff: { fired: {…} } from the diff guard. broken: { view: reason } (G1). functional: the functional
 * layer's results ({ ran, clocks: { A: { ok, checks } } }); restore: { touched }; checks: the repo's
 * checks ({ ran, checks: [{ id, ok, summary }] }).
 * Returns { score, missing, owed, reasks, final, checked: [{ call, valid, problems, notes }] }.
 * With anything missing or owed, score.total is null and score.valid is false.
 */
export function grade({ rubric, schemas, calls, diff = { fired: {} }, broken = {}, maxAsks = 3, functional = null, restore = null, checks = null }) {
  // Re-asks: the critical checks' in the rubric's order, as the harness sends them, then guards'.
  const rank = (c) => (rubric.critical.includes(c.items[0]) ? rubric.critical.indexOf(c.items[0]) : rubric.critical.length);
  const ordered = [...calls.filter((c) => !c.critical), ...calls.filter((c) => c.critical).sort((a, b) => rank(a) - rank(b) || a.call.localeCompare(b.call))];
  const checked = ordered.map((c) => ({ ...c, check: checkAnswer({ rubric, schemas, call: c, text: c.text }) }));
  const { missing, owed } = complete({ rubric, calls: checked, broken, maxAsks });
  const { final, reasks } = mergeAnswers(validAnswers(checked));
  const incomplete = [
    ...missing,
    ...owed.map((o) => (o.guard
      ? { id: o.item, kind: 'reask_owed', call: null, group: o.group, problems: [`${o.item} fired in ${o.group === 'guard call' ? 'the guard call' : `group ${o.group}`}; its ${o.attempt === 1 ? 'confirmation' : 'deciding third call'} isn't asked yet`], asks: o.attempt, action: `ask ${o.item} again on ${o.group === 'guard call' ? 'the guard call' : `group ${o.group}`}'s views (call ${o.attempt + 1})` }
      : { id: o.item, kind: 'reask_owed', call: null, group: o.group, problems: [`critical re-ask ${o.attempt} not asked yet`], asks: o.attempt, action: `ask the critical re-ask (call ${o.attempt + 1} for ${o.item})` })),
  ];
  const ids = (kinds) => [...new Set(incomplete.filter((m) => kinds.includes(m.kind)).map((m) => m.id))];
  // No valid answer (or never asked): the item isn't judged. Answered but not settled (a
  // cannot_verify, a re-ask owed): its verdict stands in the rows, and it still blocks the score.
  const score = scoreRun({ rubric, answers: final, unjudged: ids(['unanswered', 'not_asked']), blocked: ids(['cannot_verify', 'reask_owed']), diff, broken, functional, restore, checks });
  score.reasks = reasks;
  score.missing = incomplete;
  return {
    score, missing, owed, reasks, final,
    checked: checked.map((c) => ({ call: c.call, valid: c.check.valid, problems: c.check.problems, notes: c.check.notes })),
  };
}
