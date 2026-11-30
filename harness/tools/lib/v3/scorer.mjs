// H4: the score of a folder-format task comes from the task's own scorer, not from the harness.
//
// The task ships it beside task/ (the redesign folder's scorer/: Node only, no packages). prepare
// snapshots it into the run with the task, so eval/task/scorer/ is the scorer the run was scored
// with, and a rejudge uses the same one. The harness does no arithmetic of its own: it hands the
// scorer the run's saved judge calls (eval/judging/), the diff guard's result and G1's broken
// views, and shows what comes back. The scorer also checks each answer (judge_schemas.json and
// judge_prompt.md §3) and that every rubric item has a valid answer.
//
//   snapshotScorer(from, into)          copy a task's scorer (without node_modules or dotfiles)
//   loadTaskScorer(snapshot, {scorer})  the scorer's modules, with the snapshot's rubric loaded
//   headline(score), v3ScoreLines(score) how RUN.md, score.md and the commands show a score
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Stop } from '../util.mjs';

const round = (n, places = 2) => Math.round(n * 10 ** places) / 10 ** places;

/** Does this snapshot (or folder) hold a scorer? */
export const hasScorer = (dir) => fs.existsSync(path.join(dir, 'src', 'grade.mjs'));

/** Copy the task's scorer folder into a snapshot, leaving out node_modules and dotfiles. */
export function snapshotScorer(from, into) {
  if (!hasScorer(from)) throw new Stop(`The task's scorer isn't there (no src/grade.mjs): ${from}`);
  fs.rmSync(into, { recursive: true, force: true });
  fs.cpSync(from, into, {
    recursive: true,
    filter: (src) => !path.relative(from, src).split(path.sep).some((part) => part === 'node_modules' || part.startsWith('.')),
  });
  return into;
}

/**
 * The scorer of a run: its modules, imported from the folder, with the snapshot's rubric, groups
 * and schemas loaded and checked. snapshot holds task/ (and normally scorer/); `scorer` names
 * another scorer folder, for a run prepared before scorers were snapshotted.
 */
export async function loadTaskScorer(snapshot, { scorer = path.join(snapshot, 'scorer'), tests = path.join(snapshot, 'task', 'tests') } = {}) {
  if (!hasScorer(scorer)) throw new Stop(`No scorer at ${scorer}. A run prepared before scorers were snapshotted is rescored with the task's current scorer (rejudge does this).`);
  const load = (rel) => import(pathToFileURL(path.join(scorer, 'src', rel)).href);
  const [grade, answer, merge, total] = await Promise.all(['grade.mjs', 'answer.mjs', 'merge.mjs', 'total.mjs'].map(load));
  let loaded;
  try {
    loaded = grade.loadTests(tests);
  } catch (error) {
    throw new Stop(`The task's scorer refused its rubric (${tests}):\n${error.message}`);
  }
  return { dir: scorer, ...loaded, ...grade, ...answer, ...merge, ...total };
}

/**
 * The headline, the same in RUN.md, score.md and the record output:
 * "Score: 52.3% (126.95 − 5 = 121.95 of 233 points) · checks passed 59.7% (46 of 77) · strict pass no"
 */
/** Why a v3 score has no total: the items with no valid answer, a recapture due, a re-ask owed. */
export function openItems(score) {
  const by = (kinds) => [...new Set((score.missing ?? []).filter((m) => kinds.includes(m.kind)).map((m) => m.id))];
  const unanswered = score.missing ? by(['unanswered', 'not_asked']) : score.unjudged ?? [];
  const recapture = score.missing ? by(['cannot_verify']) : score.pending ?? [];
  const owed = score.missing ? by(['reask_owed']) : score.blocked ?? [];
  const parts = [];
  if (unanswered.length) parts.push(`no valid, final answer for ${unanswered.join(', ')}`);
  if (recapture.length) parts.push(`a recapture due for ${recapture.join(', ')}`);
  if (owed.length) parts.push(`a re-ask owed for ${owed.join(', ')}`);
  return parts.join('; ') || 'items still open';
}

export function headline(score) {
  if (score.total === null || score.total === undefined) return `No score: ${openItems(score)}`;
  const net = round(score.points.earned + score.points.guards);
  const points = score.red_line
    ? 'red line: the shop system changed, so the score is 0'
    : `${score.points.earned} − ${-score.points.guards} = ${net} of ${score.points.possible} points`;
  return `Score: ${round(score.total, 1)}% (${points}) · checks passed ${round(score.share_passed * 100, 1)}% (${score.checks_met} of ${score.checks}) · strict pass ${score.strict_pass ? 'yes' : 'no'}`;
}

/** The lines RUN.md shows for a v3 score, scored or not. */
export function v3ScoreLines(score) {
  const out = [];
  const unscored = score.total === null || score.total === undefined;
  out.push(`- **${headline(score)}**${unscored ? ' (the run has no score yet: the open items are below)' : score.valid ? '' : ' (provisional: the run doesn\'t count yet; see the notes)'}`);
  if (unscored) for (const m of score.missing ?? []) out.push(`  - ${m.id}${m.call ? ` (${m.call})` : ''}: ${(m.problems ?? []).slice(0, 2).join('; ')} → ${m.action}`);
  if (typeof score.provisional_total === 'number') out.push(`- Provisional, not a score: ${score.provisional_total}% (the open items counted as 0)`);
  // The strict pass: each critical check met and (from revision 10) each critical guard not fired.
  const checkIds = new Set((score.items ?? []).map((i) => i.id));
  const strictParts = Object.entries(score.critical ?? {}).map(([id, ok]) => `${id} ${checkIds.has(id) ? (ok ? 'met' : 'not met') : (ok ? "doesn't fire" : 'fires')}`);
  out.push(`- Strict pass: ${score.strict_pass === null || score.strict_pass === undefined ? 'no score' : score.strict_pass ? 'yes' : 'no'}${strictParts.length ? ` (${strictParts.join(', ')})` : ''}`);
  out.push(`- Guards fired: ${score.guards_fired.length ? score.guards_fired.map((g) => `${g.id} ${g.points === null ? '(red line)' : g.points}`).join(', ') : 'none'}`);
  for (const g of score.guards_fired) out.push(`  - ${g.id}: ${g.how}`);
  out.push(`- Gates: ${score.gates.map((g) => `${g.id} ${g.pass ? 'pass' : `**fail** (${g.note})`}`).join(' · ')}`);
  if (score.groups_zeroed.length) out.push(`- Groups scored 0: ${score.groups_zeroed.map((z) => `${z.group} (${z.reason})`).join('; ')}`);
  // The checks asked again alone, with the rest of their call's answers kept (lib/v3/judging.mjs settleAnswers()).
  const alone = (score.calls ?? []).filter((c) => c.alone?.length).map((c) => `${c.alone.join(', ')} (${c.call})`);
  if (score.mode) out.push(`- Judging: ${score.mode} mode, ${score.calls?.length ?? '?'} calls${score.judge ? `, ${score.judge}` : ''}${alone.length ? `; re-asked alone, with the rest of the call's answers kept: ${alone.join('; ')}` : ''}`);
  if (score.scorer?.dir) out.push(`- Scored by the task's scorer: ${score.scorer.dir}`);
  for (const note of score.notes ?? []) out.push(`- ${note}`);
  out.push('', '| Item | Group | Verdict | Points | Note |', '| --- | --- | --- | --- | --- |');
  for (const r of score.items) {
    out.push(`| ${r.id} | ${r.group} | ${r.verdict} | ${r.points ?? '–'} / ${r.max ?? '–'} | ${String(r.detail || r.explanation || '').replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, 160)} |`);
  }
  return out;
}
