// H3-lite: grouped judging for a folder-format task, through Claude Code judge agents.
//
// The calls are the task's own (build/build_judge_calls.py, imported by tools/v3/calls.py from
// the run's snapshot): in grouped mode, one call per group of the twelve, each item answered in
// its own JSON block, plus one guard call with the four text guards. Each call is a folder that
// one `check-judge` agent reads and answers in answer.json.
//
// What's done with the answers is the task's scorer's (lib/v3/scorer.mjs loads it from the run's
// snapshot): it checks each answer against judge_schemas.json and judge_prompt.md §3, says which
// critical re-asks are owed (a not_met on K-4, F-1, M-3 or R-1 is asked again in a fresh per-check
// call, and a third call decides when the two disagree), merges the calls and scores. The harness
// asks again where it says to, up to three asks in all; an item still without a valid answer
// after that means the run has no score and the judge is rerun.
// When only some of a group call's answers are invalid, we keep the valid ones and ask again for
// the rest alone, on the same views and facts (settleAnswers()), so one bad answer doesn't re-roll
// the others.
// Per-check mode is planned the same way (122 calls), but it needs the Messages API runner,
// which isn't built: stage refuses it.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, Stop, sh, writeJson } from '../util.mjs';

const CALLS_PY = path.join(ROOT, 'tools', 'v3', 'calls.py');

function py(args, { timeoutSec = 300 } = {}) {
  const result = sh('python3', ['-I', CALLS_PY, ...args], { timeoutSec });
  const stop = /^STOP (.*)$/m.exec(result.out);
  if (stop) throw new Stop(stop[1]);
  if (!result.ok) throw new Error(`tools/v3/calls.py ${args[0]} failed:\n${result.out.trim().slice(-3000)}`);
  const lines = result.stdout.trim().split('\n');
  return JSON.parse(lines.at(-1));
}

export const planCalls = (snapshot, mode) => py(['plan', snapshot, mode]);

/** Write each call's folder. `calls` carry their `dir`. Returns the calls' metadata (format, views, hashes, counts). */
export function stageCalls({ snapshot, evalDir, calls, baseline = null, scrub = [], jobFile }) {
  fs.mkdirSync(path.dirname(jobFile), { recursive: true });
  fs.writeFileSync(jobFile, JSON.stringify({ calls, baseline, scrub }, null, 1));
  return py(['stage', snapshot, evalDir, jobFile]);
}

/**
 * A per-check call for one item, asked again: a critical check's re-ask (critical-<id>-<n>), or from
 * revision 9 a firing guard's confirmation on the views of the call it fired in
 * (confirm-<id>-g<NN>-<n>, or confirm-<id>-guards-<n> for the guard call). Both are marked critical,
 * which is how the task's scorer tells a re-ask from a first call.
 */
export function criticalCall(item, group, attempt, guard = false) {
  if (!guard) return { call: `critical-${item}-${attempt}`, group, items: [item], mode: 'per-check', critical: true };
  const where = group === 'guard call' ? 'guards' : `g${String(group).padStart(2, '0')}`;
  return { call: `confirm-${item}-${where}-${attempt}`, group, items: [item], mode: 'per-check', critical: true };
}

// The section of a call's BRIEF.md that says what was wrong with the last answer, between markers
// so each re-ask replaces it.
const REASK_START = '<!-- reask: written by the harness when the last answer was invalid -->';
const REASK_END = '<!-- /reask -->';

/**
 * Before an invalid answer is asked again, tell the judge what was wrong with it: a section at the
 * top of the call folder's BRIEF.md listing the task scorer's problems for that call (each pinned
 * on its item), replaced on every re-ask so it holds only the latest. Without it, the judge got the
 * same brief again and answered blind (a re-screen rejudge lost three asks to one missing field).
 */
export function writeReaskNote(dir, { problems, ask, maxAsks }) {
  const file = path.join(dir, 'BRIEF.md');
  const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const start = text.indexOf(REASK_START);
  const end = text.indexOf(REASK_END);
  const base = start >= 0 && end > start ? text.slice(0, start) + text.slice(end + REASK_END.length).replace(/^\n+/, '') : text;
  const schema = problems.some((p) => /schema:/.test(p));
  const section = [
    REASK_START,
    '## Your last answer.json was invalid',
    '',
    `This is ask ${ask} of ${maxAsks}. These are the problems found in your last answer:`,
    '',
    ...problems.map((p) => `- ${p}`),
    '',
    ...(schema ? ['Every answer needs every field its schema in schema.json requires. Where a field may be null, write null; don\'t leave it out (a guard instance\'s `scored_by`, a check\'s `only_when_holds`).', ''] : []),
    'Fix these, then write answer.json again, answering every item in full, not only the ones listed. Everything else in this brief stands.',
    REASK_END,
    '',
    '',
  ].join('\n');
  fs.writeFileSync(file, section + base);
}

// ------------------------------------------------ settling the answers, and asking again

const answerFile = (dir) => path.join(dir, 'answer.json');
const readIf = (file) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null);

/** The judging folders a call holds now: its own, and the folder of an ask of some of its items alone, if one is out. */
export const callDirs = (call) => [call.dir, call.alone?.dir].filter(Boolean);

/** The folder a call waits on: the ask of some of its items alone while one is out, else its own. */
export const pendingDir = (call) => call.alone?.dir ?? call.dir;

/**
 * Keep one ask in <outDir>/judging-attempts/: its answer as <call>-<ask>.json (moved out of the
 * folder, so the next ask starts clean), its problems as <call>-<ask>.problems.json, and for an ask
 * of some items alone, what it asked as <call>-<ask>.call.json.
 */
function keepAttempt(outDir, name, ask, { dir, problems, call = false }) {
  const base = path.join(outDir, 'judging-attempts', `${name}-${ask}`);
  fs.mkdirSync(path.dirname(base), { recursive: true });
  if (fs.existsSync(answerFile(dir))) fs.renameSync(answerFile(dir), `${base}.json`);
  if (problems.length) writeJson(`${base}.problems.json`, problems);
  if (call && fs.existsSync(path.join(dir, 'call.json'))) fs.copyFileSync(path.join(dir, 'call.json'), `${base}.call.json`);
}

/**
 * Check every call that has no settled answer yet with the task's scorer, and say which to ask again.
 *
 * - A valid answer settles the call.
 * - Some answers valid and others not (a group call): we keep the valid ones and ask again only for
 *   the invalid items, in a grouped call of their own on the same group, so the same views, page
 *   text, capture log and facts. When every item has a valid answer, the call's answer.json is the
 *   merge: each item's valid answer, in the call's order.
 * - An answer we can't use at all (no file, not JSON, or every item invalid), and any single-item
 *   call (a critical re-ask, a guard's confirmation): the whole call is asked again, as before.
 * - Up to maxAsks asks in all, counted per call. After that, an item still invalid has no answer,
 *   and the scorer gives the run no score.
 *
 * Every ask's answer is kept in <outDir>/judging-attempts/ (keepAttempt()), and call.asks says what
 * each ask held. stageAlone(specs) stages the asks of items alone ({ call, group, items, mode }) and
 * returns them with their id, dir and format. Returns { again }: what to dispatch, each with its
 * id, dir and problems (an ask of items alone also has alone: true, its items and how many were kept).
 */
export function settleAnswers({ calls, scorer, outDir, maxAsks, stageAlone }) {
  const again = [];
  const alone = [];
  const check = (call, text) => scorer.checkAnswer({ rubric: scorer.rubric, schemas: scorer.schemas, call, text });
  const good = (result) => result.answers.filter((a) => !result.itemProblems[a.id]);
  const keep = (call, ask, answers) => {
    call.kept ??= {};
    for (const a of answers) call.kept[a.id] = { ask, answer: a };
  };

  /** Write the call's answer.json as the merge of what it kept (and the latest answer of any item still invalid), and settle it. */
  const merge = (call, latest = []) => {
    const last = Object.fromEntries(latest.map((a) => [a.id, a]));
    const answers = call.items.map((id) => call.kept?.[id]?.answer ?? last[id]).filter(Boolean);
    fs.writeFileSync(answerFile(call.dir), `${JSON.stringify({ answers }, null, 1)}\n`);
    const result = check(call, readIf(answerFile(call.dir)));
    call.problems = result.problems;
    call.answers = good(result);
    if (!result.valid) call.unjudged = Object.keys(result.itemProblems);
    call.merged = true;
  };

  for (const call of calls) {
    if (call.answers) continue;

    // An ask of some items alone came back: keep what's valid now, and merge once nothing is left.
    if (call.alone) {
      const out = call.alone;
      const result = check({ items: out.items, format: out.format ?? 'grouped_answer' }, readIf(answerFile(out.dir)));
      keepAttempt(outDir, call.call, out.ask, { dir: out.dir, problems: result.problems, call: true });
      call.asks.push({ ask: out.ask, items: out.items, alone: true, problems: result.problems });
      (call.aloneDirs ??= []).push(out.dir);
      fs.rmSync(out.dir, { recursive: true, force: true });
      call.alone = null;
      keep(call, out.ask, good(result));
      const still = out.items.filter((id) => result.itemProblems[id]);
      if (still.length && call.attempts < maxAsks) {
        call.attempts += 1;
        alone.push({ call, items: still, problems: result.problems });
        continue;
      }
      merge(call, result.answers.filter((a) => still.includes(a.id)));
      continue;
    }

    const result = check(call, readIf(answerFile(call.dir)));
    call.problems = result.problems;
    if (result.valid) {
      call.answers = result.answers;
      continue;
    }
    // Asked up to three times in all (judge_prompt.md §3). After that, an item whose answer is still
    // invalid has none: every item must have a valid answer, so the run gets no score and the
    // judge is rerun (the owner, 2026-11-22). The scorer finds these again in the saved answers.
    if (call.attempts >= maxAsks) {
      call.answers = good(result);
      call.unjudged = Object.keys(result.itemProblems);
      continue;
    }
    const ask = call.attempts;
    keepAttempt(outDir, call.call, ask, { dir: call.dir, problems: result.problems });
    (call.asks ??= []).push({ ask, items: [...call.items], alone: false, problems: result.problems });
    call.attempts += 1;
    const valid = good(result);
    const invalid = call.items.filter((id) => result.itemProblems[id]);
    if (!call.critical && call.items.length > 1 && valid.length && invalid.length < call.items.length) {
      keep(call, ask, valid);
      alone.push({ call, items: invalid, problems: result.problems });
      continue;
    }
    // The judge is told what was wrong (in the call folder's BRIEF.md), so it doesn't answer blind.
    writeReaskNote(call.dir, { problems: result.problems, ask: call.attempts, maxAsks });
    again.push(call);
  }

  if (alone.length) {
    const staged = stageAlone(alone.map(({ call, items }) => ({ call: `${call.call}-alone-${call.attempts}`, group: call.group, items, mode: 'grouped' })));
    alone.forEach(({ call, items, problems }, n) => {
      const s = staged[n];
      call.alone = { call: s.call, id: s.id, dir: s.dir, items, format: s.format, views: s.views, hashes: s.hashes, counts: s.counts, ask: call.attempts };
      call.reaskedAlone = [...new Set([...(call.reaskedAlone ?? []), ...items])];
      // The problems are all on these items: an answer the scorer could pin on no item counts against every one.
      writeReaskNote(s.dir, { problems, ask: call.attempts, maxAsks });
      again.push({ call: call.call, id: s.id, dir: s.dir, items, alone: true, kept: Object.keys(call.kept ?? {}).length, problems });
    });
  }
  return { again };
}
