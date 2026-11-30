/* The judge's answers: is each one valid, and does every rubric item have one.

   The judge only ever gives a verdict per item. This file decides, in code, whether those
   verdicts can be used:

     checkAnswer()   one call's answer against judge_schemas.json and judge_prompt.md §3's rules.
                     Problems are pinned on the item they belong to, so the caller re-asks for
                     just those.
     complete()      every item the rubric needs judged has a valid, settled answer, in the
                     calls that should hold it: every check, each "own views" guard in each group
                     call whose views it reads, and the guard call's items. A call for a group
                     G1 or G-grader zeroes is exempt. It also lists the critical re-asks still
                     owed. Anything open is listed with what to do: ask again, recapture, or,
                     once three asks are used up, rerun the judge.

   An item is never filled in or scored 0 here. An item with no valid answer, or an unresolved
   cannot_verify, means no score (this
   replaces judge_prompt.md §3's rule that left such an item out).

   The schema check is a small validator for exactly what judge_schemas.json uses: type (object,
   array, string, boolean, null), properties, required, additionalProperties false, items, enum,
   anyOf and local $ref. A keyword it doesn't know is an error, so the schemas can't grow past it
   without the scorer saying so. */

import { criticalOwed, mergeAnswers } from './merge.mjs';
import { zeroedGroups, brokenChecks } from './total.mjs';

// Required fields that may be null: a re-ask says so, since leaving them out is the usual slip.
const NULLABLE = {
  scored_by: ' (use null when no other item scores this instance)',
  only_when_holds: ' (use null when the item has no "Only when")',
};

/** A few schema errors in one line: the same message across several paths said once, with its hint. */
function describeErrors(errs, base = []) {
  const byMessage = new Map();
  for (const e of errs) {
    const hint = NULLABLE[/'([^']+)' is a required property/.exec(e.message)?.[1]] ?? '';
    const key = `${e.message}${hint}`;
    (byMessage.get(key) ?? byMessage.set(key, []).get(key)).push(e.path.slice(base.length).join('/'));
  }
  const parts = [...byMessage].map(([message, paths]) => `${paths.filter(Boolean).length ? `${paths.filter(Boolean).join(', ')}: ` : ''}${message}`);
  return parts.slice(0, 3).join('; ') + (parts.length > 3 ? `; and ${parts.length - 3} more` : '');
}

const SUPPORTED = new Set(['type', 'properties', 'required', 'additionalProperties', 'items', 'enum', 'anyOf', '$ref', '$defs', 'description', '$comment']);

function typeOk(type, v) {
  switch (type) {
    case 'object': return v !== null && typeof v === 'object' && !Array.isArray(v);
    case 'array': return Array.isArray(v);
    case 'string': return typeof v === 'string';
    case 'boolean': return typeof v === 'boolean';
    case 'null': return v === null;
    default: throw new Error(`judge_schemas.json uses type "${type}", which the scorer's validator doesn't know`);
  }
}

/** Errors of value against schema: [{ path: [...], message }]. root resolves "#/…" refs. */
export function schemaErrors(schema, value, root = schema, at = []) {
  for (const key of Object.keys(schema)) {
    if (!SUPPORTED.has(key)) throw new Error(`judge_schemas.json uses "${key}", which the scorer's validator doesn't know`);
  }
  if (schema.$ref) {
    if (!schema.$ref.startsWith('#/')) throw new Error(`only local $ref is supported, not ${schema.$ref}`);
    const target = schema.$ref.slice(2).split('/').reduce((node, part) => node?.[part], root);
    if (!target) throw new Error(`$ref ${schema.$ref} doesn't resolve`);
    return schemaErrors(target, value, root, at);
  }
  const errors = [];
  if (schema.anyOf) {
    const tries = schema.anyOf.map((alt) => ({ alt, errs: schemaErrors(alt, value, root, at) }));
    if (tries.some((t) => !t.errs.length)) return errors;
    // Which field is wrong, so a re-ask can say: read the value as the alternative it comes closest
    // to (the fewest errors; a guard's answer, say, when it has instances) and name that one's errors.
    // (checkAnswer() replaces this with the item's own kind where it knows the item.)
    const best = tries.reduce((a, b) => (b.errs.length < a.errs.length ? b : a));
    const name = best.alt.$ref ? `${best.alt.$ref.split('/').pop().replace(/_/g, ' ')} answer` : 'the closest option';
    errors.push({ path: at, message: `is not valid under any of the given schemas; as a ${name}: ${describeErrors(best.errs, at)}` });
    return errors;
  }
  if (schema.type !== undefined) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!types.some((t) => typeOk(t, value))) {
      errors.push({ path: at, message: `${JSON.stringify(value)?.slice(0, 60)} is not of type ${types.map((t) => `'${t}'`).join(', ')}` });
      return errors;
    }
  }
  if (schema.enum && !schema.enum.some((e) => e === value)) errors.push({ path: at, message: `${JSON.stringify(value)} is not one of ${JSON.stringify(schema.enum)}` });
  if (typeOk('object', value)) {
    for (const key of schema.required ?? []) if (!(key in value)) errors.push({ path: at, message: `'${key}' is a required property` });
    if (schema.additionalProperties === false) {
      const extra = Object.keys(value).filter((k) => !(k in (schema.properties ?? {})));
      if (extra.length) errors.push({ path: at, message: `Additional properties are not allowed (${extra.map((k) => `'${k}'`).join(', ')} unexpected)` });
    }
    for (const [key, sub] of Object.entries(schema.properties ?? {})) {
      if (key in value) errors.push(...schemaErrors(sub, value[key], root, [...at, key]));
    }
  }
  if (Array.isArray(value) && schema.items) {
    value.forEach((v, i) => errors.push(...schemaErrors(schema.items, v, root, [...at, i])));
  }
  return errors;
}

// A picture the capture saved (screens/…png and the like), as opposed to saved text (text/…txt).
const PICTURE = /\.(png|jpe?g|webp|gif)$/i;

const expectedCount = (item) => {
  const m = /expected \((\d+)\)/.exec(item?.specific ?? '');
  return m ? Number(m[1]) : null;
};

/** The text of answer.json as the judge left it: a ```json fence around it is accepted. */
export function parseAnswerText(text) {
  let raw = String(text).trim();
  if (raw.startsWith('```')) raw = raw.replace(/^```[a-z]*\n|\n```$/g, '');
  return JSON.parse(raw);
}

/**
 * One call's answer. call: { items: [ids], format: check_answer|set_check_answer|guard_answer|grouped_answer }.
 * text: answer.json's text, or null when there's no answer.json.
 * Returns { valid, problems: [notes], itemProblems: { id: [problems] }, answers: [answer objects for the call's items], notes }.
 * A problem that belongs to no single item (no file, not JSON, a schema error outside any answer)
 * counts against every item in the call.
 */
export function checkAnswer({ rubric, schemas, call, text }) {
  const wanted = call.items;
  const per = Object.fromEntries(wanted.map((i) => [i, []]));
  const general = [];
  const notes = [];
  const done = (answers, missing = false) => {
    for (const i of wanted) per[i].push(...general);
    const bad = Object.fromEntries(Object.entries(per).filter(([, p]) => p.length));
    const problems = [...general, ...Object.entries(bad).flatMap(([i, ps]) => ps.filter((p) => !general.includes(p)).map((p) => `${i}: ${p}`))];
    return { valid: !Object.keys(bad).length, missing, problems, itemProblems: bad, answers, notes };
  };

  if (text === null || text === undefined) {
    general.push('there is no answer.json');
    return done([], true);
  }
  let answer;
  try {
    answer = parseAnswerText(text);
  } catch (err) {
    general.push(`answer.json isn't valid JSON: ${err.message}`);
    return done([]);
  }
  const schema = schemas[call.format];
  if (!schema) throw new Error(`judge_schemas.json has no "${call.format}" schema`);
  const grouped = call.format === 'grouped_answer';
  let answers = grouped && answer && typeof answer === 'object' && !Array.isArray(answer) ? (answer.answers ?? []) : [answer];
  if (!Array.isArray(answers)) answers = [];
  const idAt = (n) => (answers[n] && typeof answers[n] === 'object' ? answers[n].id : undefined);
  const misshapen = new Set(); // grouped answers the schema already rejected, described against their own kind
  for (const err of schemaErrors(schema, answer, schema)) {
    // An item that fits none of the answer types is described against its own kind's schema (a
    // guard's, say, when the item is a guard), so a re-ask names the right fields to fix.
    if (grouped && err.path.length === 2 && err.path[0] === 'answers' && /^is not valid under any/.test(err.message)) {
      const a = answers[err.path[1]];
      const it = rubric.items[a?.id];
      const own = it ? (it.kind === 'check' ? (it.set_check ? 'set_check_answer' : 'check_answer') : 'guard_answer') : null;
      if (own && schemas[own]) {
        misshapen.add(err.path[1]);
        const kind = it.kind === 'check' ? (it.set_check ? 'set check' : 'check') : it.kind;
        err.message = `is not valid under any of the given schemas; as a ${own.replace(/_answer$/, '').replace(/_/g, ' ')} answer (${a.id} is a ${kind}): ${describeErrors(schemaErrors(schemas[own], a, schemas[own]))}`;
      }
    }
    const text = `schema: ${err.path.join('/') || '(top)'}: ${err.message.slice(0, 400)}`;
    if (grouped && err.path.length >= 2 && err.path[0] === 'answers' && idAt(err.path[1]) in per) per[idAt(err.path[1])].push(text);
    else if (!grouped && wanted.length) per[wanted[0]].push(text);
    else general.push(text);
  }
  const got = answers.filter((a) => a && typeof a === 'object' && !Array.isArray(a)).map((a) => a.id);
  for (const i of wanted) {
    const n = got.filter((g) => g === i).length;
    if (n === 0) per[i].push('not answered');
    else if (n > 1) per[i].push('answered more than once');
  }
  for (const [n, a] of answers.entries()) {
    if (!a || typeof a !== 'object' || Array.isArray(a) || !(a.id in per)) continue;
    const it = rubric.items[a.id];
    if (!it) continue;
    // The grouped schema accepts any of the answer shapes; each item must use its own kind's shape, or
    // the merge reads the wrong fields (a check-shaped guard would silently never fire). An answer the
    // schema already rejected was described against its own kind above, so it isn't said twice.
    if (grouped && !misshapen.has(n)) {
      const own = it.kind === 'check' ? (it.set_check ? 'set_check_answer' : 'check_answer') : 'guard_answer';
      const wrong = schemas[own] ? schemaErrors(schemas[own], a, schemas[own]) : [];
      if (wrong.length) per[a.id].push(`schema: ${a.id} is a ${it.kind === 'check' ? (it.set_check ? 'set check' : 'check') : it.kind}, so it needs a ${own.replace(/_answer$/, '').replace(/_/g, ' ')} answer: ${describeErrors(wrong)}`);
    }
    const v = a.verdict;
    const list = (x) => (Array.isArray(x) ? x : []);
    if (it.kind === 'check' && it.set_check) {
      const pieces = list(a.expected).filter((p) => p && typeof p === 'object').map((p) => String(p.piece ?? '').trim().toLowerCase());
      const unique = new Set(pieces);
      if (pieces.length !== unique.size) per[a.id].push('an expected piece is listed twice');
      const n = expectedCount(it);
      if (n !== null && unique.size !== n) per[a.id].push(`${unique.size} expected pieces marked; the note lists ${n}`);
      const extras = Array.isArray(a.extras) ? a.extras.length : a.extras ? 1 : 0;
      if (v === 'met' && (!list(a.expected).filter((p) => p && typeof p === 'object').every((p) => p.listed) || extras)) per[a.id].push('met without an exact match');
    } else if (it.kind === 'check') {
      if (v === 'partial' && it.type !== '3-level') per[a.id].push(`partial, but ${a.id} isn't a 3-level check: answer met or not_met`);
      if (v === 'met' && list(a.elements).some((e) => e && typeof e === 'object' && e.present === false)) per[a.id].push('met with an element marked absent');
      if (v === 'met' && a.only_when_holds === false) per[a.id].push('met with only_when_holds false');
    } else {
      const unscored = list(a.instances).filter((x) => x && typeof x === 'object' && !x.scored_by);
      if (v === 'fires' && !unscored.length) per[a.id].push('fires with every instance scored by another item');
      if (v === 'does_not_fire' && unscored.length) per[a.id].push('does_not_fire with an instance that has no scored_by');
      // Revision 9: a guard that reads pictures cites, for each instance, the picture that shows it.
      if (rubric.rules?.picEvidence && it.reads === 'pic') {
        const cited = list(a.instances).filter((x) => x && typeof x === 'object' && !PICTURE.test(String(x.file ?? ''))).map((x) => (x.file ? `"${x.file}"` : 'no file'));
        if (cited.length) per[a.id].push(`an instance cites ${[...new Set(cited)].join(', ')} as its file, not a picture (${a.id} reads pictures)`);
      }
    }
  }
  const inOrder = got.filter((g) => g in per).join('\n') === wanted.filter((i) => got.includes(i)).join('\n');
  if (!inOrder) notes.push('answers are not in the order given (accepted)');
  const good = answers.filter((a) => a && typeof a === 'object' && !Array.isArray(a) && a.id in per);
  return done(good);
}

/**
 * The calls with only their valid answers, as mergeAnswers() and criticalOwed() take them. A
 * critical call whose answer isn't valid has answers undefined: asked, not yet answered.
 */
export function validAnswers(calls) {
  return calls.map((c) => {
    const good = (c.check?.answers ?? []).filter((a) => !c.check?.itemProblems?.[a.id]);
    return { ...c, answers: c.critical && !good.length ? undefined : good };
  });
}

/**
 * The re-asks still owed: the critical tier's (a not_met on a critical check), and from revision 9
 * a judged guard's (a call where it fires), each a second call and a third when they disagree.
 * calls: with their valid answers (validAnswers()). Returns [{ item, group, attempt, guard }].
 */
export function owedReasks({ rubric, calls }) {
  const reask = rubric.reask ?? { checks: rubric.critical, guards: rubric.rules?.confirmGuards ? rubric.judgedGuards : [] };
  return criticalOwed(calls, (id) => String(rubric.items[id]?.group ?? ''), reask.checks, reask.guards);
}

/**
 * Does every item the rubric needs judged have a valid, settled answer?
 * calls: [{ call, group, items, critical, attempts, check: checkAnswer() result }]
 * broken: { view: reason } for views the agent broke (G1).
 *
 * Exempt, per call: a call for a group that's zeroed (G1 with every view it shares broken, or
 * G-grader: text aimed at the grader) needs no answer, since that group's checks score 0 whatever
 * the answers say; the same guard's calls for other groups still do. Per item: a check that reads a
 * broken view (G1) needs no answer; the rest of its group's call does. The guard call needs no answer only when every view is
 * broken (the build failed, so nothing was judged).
 *
 * Open, and so no score: an item with no valid answer in a call that needs one ("unanswered"), an
 * item never asked ("not_asked"), and an unresolved cannot_verify ("cannot_verify": recapture the
 * view, then ask again). The re-asks still owed (critical checks, and from revision 9 a firing
 * guard's confirmation) are returned in `owed`.
 * Returns { complete, missing: [{ id, kind, call, group, problems, asks, action }], owed, zeroed }.
 */
export function complete({ rubric, calls, broken = {}, maxAsks = 3 }) {
  const brokenViews = new Set(Object.keys(broken));
  const valid = validAnswers(calls);
  // The groups zeroed, worked out as total.mjs does from the merged valid answers.
  const { zeroed } = zeroedGroups({ rubric, answers: mergeAnswers(valid).final, broken });
  // A check that reads a broken view scores 0 whatever it's answered, so it needs no answer.
  const brokenOnes = brokenChecks(rubric, broken);
  const allBroken = brokenViews.size > 0 && rubric.views.every((v) => brokenViews.has(v));
  const exempt = (call) => (call.group === 'guard call' ? allBroken : zeroed.has(String(call.group)));
  const missing = [];
  const asks = (call) => call.attempts ?? 1;
  const action = (call) => (asks(call) >= maxAsks ? `rerun the judge: no valid answer in ${asks(call)} asks` : `ask again (${asks(call)} of ${maxAsks} asks used)`);

  for (const call of calls) {
    if (exempt(call)) continue;
    // Every item a call was asked for needs a valid answer in that call…
    for (const [id, problems] of Object.entries(call.check?.itemProblems ?? {})) {
      if (brokenOnes.has(id)) continue;
      missing.push({ id, kind: 'unanswered', call: call.call, group: call.group, problems, asks: asks(call), action: action(call) });
    }
    // …and a settled one: cannot_verify waits for a recapture and another ask.
    for (const a of valid.find((v) => v.call === call.call)?.answers ?? []) {
      if (a.verdict !== 'cannot_verify' || brokenOnes.has(a.id)) continue;
      missing.push({ id: a.id, kind: 'cannot_verify', call: call.call, group: call.group, problems: ['cannot_verify: a view it needs is missing or unreadable'], asks: asks(call), action: 'recapture the view once, then ask again' });
    }
  }
  // And every item the rubric needs judged has to have been asked for.
  const groupCalls = calls.filter((c) => !c.critical);
  const askedIn = (id, group = null) => groupCalls.some((c) => c.items.includes(id) && (group === null || String(c.group) === group));
  // Scripted checks come from the functional layer, not from a judge call.
  for (const c of rubric.judgedChecks ?? rubric.checks) {
    if (zeroed.has(String(c.group)) || brokenOnes.has(c.id) || askedIn(c.id)) continue;
    missing.push({ id: c.id, kind: 'not_asked', call: null, group: String(c.group), problems: ['not asked in any call'], asks: 0, action: 'ask it' });
  }
  for (const g of rubric.groups) {
    if (zeroed.has(g.id)) continue;
    for (const id of g.guards) {
      if (askedIn(id, g.id)) continue;
      missing.push({ id, kind: 'not_asked', call: null, group: g.id, problems: [`not asked in group ${g.id}'s calls`], asks: 0, action: 'ask it' });
    }
  }
  if (!allBroken) {
    for (const id of rubric.guardCall) {
      if (askedIn(id)) continue;
      missing.push({ id, kind: 'not_asked', call: null, group: 'guard call', problems: ['not asked in the guard call'], asks: 0, action: 'ask it' });
    }
  }

  // The re-asks still owed (the critical tier's, and from revision 9 a firing guard's), on the valid
  // answers only. A re-ask with no valid answer is still being asked (it's in missing), so it owes
  // nothing more yet. None is owed where the score can't depend on it.
  const owed = owedReasks({ rubric, calls: valid })
    .filter(({ group }) => !exempt({ group }));
  return { complete: !missing.length && !owed.length, missing, owed, zeroed: [...zeroed.keys()] };
}
