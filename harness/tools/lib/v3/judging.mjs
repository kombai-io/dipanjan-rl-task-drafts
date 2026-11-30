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
// Per-check mode is planned the same way (122 calls), but it needs the Messages API runner,
// which isn't built: stage refuses it.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, Stop, sh } from '../util.mjs';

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
