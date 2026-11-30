// The task-runner's calls that were refused before they ran, read from its
// transcript: by the guard (.claude/hooks/guard.py), by another hook, by one of
// Claude Code's own checks, or by a person. A refused call never ran, so the
// task-runner did its work without it; every run records each one, with the
// command or path and the reason it was given.
//
// In the transcript a refusal is a tool result marked as an error, on an entry
// that carries `toolDenialKind` and a `permissionDecision` saying who decided:
//
//   source "hook"     a PreToolUse hook; the result reads
//                     "PreToolUse:Bash hook error: [<hook command>]: <its message>"
//   source "user"     a person said no
//   anything else     Claude Code itself, e.g. reasonType "safetyCheck" for the
//                     check that stops `rm` reaching too far
//
// lib/transcripts.mjs collects them (readTranscript().refusals); this file
// turns them into the run's record and the lines RUN.md shows.
import { swapPath } from './util.mjs';

const HOOK = /^PreToolUse:\S+ hook error: \[([\s\S]*?)\]: ([\s\S]*)$/;
const SHOWN = 20; // refusals listed in RUN.md; run.json has all of them

/** Who refused one call, and what it was told. */
function decide({ text, decision }) {
  const message = String(text ?? '').trim();
  const hook = HOOK.exec(message);
  if (hook) {
    const guard = /guard\.py/.test(hook[1]);
    return { by: guard ? 'guard' : 'hook', ...(guard ? {} : { hook: hook[1] }), reason: hook[2].trim() };
  }
  if (decision?.source === 'user') return { by: 'user', reason: message };
  const detail = [decision?.reasonType, decision?.circuitBreaker].filter(Boolean).join(': ');
  return { by: 'Claude Code', ...(detail ? { detail } : {}), reason: message };
}

/** What was refused, under the name that fits it: the command, the path, or the whole input. */
function target(name, input) {
  if (name === 'Bash' && typeof input?.command === 'string') return { command: input.command };
  for (const key of ['file_path', 'notebook_path', 'path']) {
    if (typeof input?.[key] === 'string') return { path: input[key] };
  }
  return { input: input ?? null };
}

/**
 * The run's record of refused calls, from readTranscript().refusals. Null when
 * there is no transcript to read, so "none refused" is never claimed blind.
 *
 *   { count, guard, other, calls: [{ tool, command | path | input, by, reason, hook?, detail? }] }
 */
export function refusalsOf(list) {
  if (!Array.isArray(list)) return null;
  const calls = list.map(({ name, input, text, decision }) => ({ tool: name, ...target(name, input), ...decide({ text, decision }) }));
  const guard = calls.filter((call) => call.by === 'guard').length;
  return { count: calls.length, guard, other: calls.length - guard, calls };
}

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** "2 by the guard, 1 by Claude Code": who refused, most first. */
function byWhom(refusals) {
  const label = { guard: 'the guard', hook: 'another hook', 'Claude Code': 'Claude Code', user: 'a person' };
  const counts = new Map();
  for (const call of refusals.calls) counts.set(call.by, (counts.get(call.by) ?? 0) + 1);
  const parts = [...counts].sort((a, b) => b[1] - a[1]).map(([by, n]) => `${n} by ${label[by] ?? by}`);
  if (parts.length === 1) return `all by ${label[refusals.calls[0].by] ?? refusals.calls[0].by}`;
  return parts.join(', ');
}

/**
 * One line for RUN.md's header and the build step. `refusals` is refusalsOf():
 * null when the transcript wasn't found, undefined for a run built before
 * refused calls were recorded.
 */
export function refusalsText(refusals) {
  if (refusals === undefined) return 'not recorded (the run was built before refused calls were recorded)';
  if (refusals === null) return "not known (the task-runner's transcript wasn't found)";
  if (!refusals.count) return 'none';
  return `**${plural(refusals.count, 'call')}**, ${byWhom(refusals)}`;
}

/** The `check` line for a run whose task-runner had calls refused; null otherwise. */
export function refusalsProblem(refusals) {
  if (!refusals?.count) return null;
  return `${plural(refusals.count, 'of the task-runner\'s calls was', 'of the task-runner\'s calls were')} refused before running (${byWhom(refusals)}); RUN.md lists them`;
}

/** A command or path on one line, short enough to scan, with the site's path as <site>. */
function oneLine(text, site, width = 200) {
  let out = String(text ?? '');
  if (site) out = swapPath(out, site, '<site>');
  out = out.replace(/\s*\n\s*/g, ' ⏎ ').replace(/[ \t]+/g, ' ').trim();
  return out.length > width ? `${out.slice(0, width)} …` : out;
}

/** A reason as given, or its first sentence when it runs long: Claude Code's own are a paragraph. */
function shortReason(reason, site) {
  const text = oneLine(reason, site, 2000);
  if (text.length <= 240) return text;
  const cut = /^(.{20,240}?[.!?])(?:\s|$)/.exec(text);
  return cut ? `${cut[1]} …` : `${text.slice(0, 240)} …`;
}

/** RUN.md's "Refused calls" section, as lines. Empty when nothing was refused. */
export function refusalsSection(refusals, { site = null, fence }) {
  if (!refusals?.count) return [];
  const label = { guard: 'by the guard', hook: 'by another hook', 'Claude Code': 'by Claude Code', user: 'by a person' };
  const out = ['## Refused calls', ''];
  out.push(`${plural(refusals.count, 'of the task-runner\'s calls was', 'of the task-runner\'s calls were')} refused before running (${byWhom(refusals)}). A refused call never ran, so the task-runner did without it. In the order they happened:`, '');
  const rows = refusals.calls.slice(0, SHOWN).map((call, index) => {
    const what = call.command ?? call.path ?? JSON.stringify(call.input);
    const who = label[call.by] ?? `by ${call.by}`;
    return `${index + 1}. ${call.tool}, ${who}${call.detail ? ` (${call.detail})` : ''}: ${shortReason(call.reason, site)}\n   ${oneLine(what, site)}`;
  });
  out.push(fence(rows.join('\n')), '');
  if (refusals.count > SHOWN) out.push(`And ${refusals.count - SHOWN} more.`, '');
  out.push('Every refused call, with the full command or path and the reason given, is in [eval/run.json](eval/run.json) under `refusals`.', '');
  return out;
}
