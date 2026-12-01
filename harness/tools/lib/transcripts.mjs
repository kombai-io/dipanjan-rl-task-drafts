// Looks up what a subagent was actually sent, what it reported, and which model
// and effort it ran at, in the transcripts Claude Code keeps under
// ~/.claude/projects. This is how RUN.md records the exact prompt, the reply
// verbatim, the resolved model ID and the effort, without the dispatcher
// retyping any of it.
//
// Layout (Claude Code 2.1.x): projects/<project>/<session>/subagents/
//   agent-<id>.meta.json   { agentType, description, model (the alias), effort (when the Agent call passed one) }
//   agent-<id>.jsonl       one entry per line; the first user entry is the prompt
//
// The reply. A background subagent returns its final report by calling
// SubagentHandback({ message }). The call that is accepted ends the agent, so a
// transcript normally ends:
//
//   assistant  tool_use SubagentHandback { message: "<the report>" }
//   user       tool_result {"success":true,"message":"Report delivered to your caller."}   (toolEndsTurn: true)
//
// The report is that message; nothing the agent says in plain text comes after
// it. An agent that ends its turn in plain text first is told to call the tool
// ("[handback-send-enforce] …") and then does. So the reply is taken, in order:
//
//   1. from the hand-back that was delivered;
//   2. when hand-backs were tried and every one failed (a hook blocked them, or
//      the agent was cut off), from the first attempt. That is the report as the
//      agent meant it. Its later attempts and its closing text are reworked in
//      reaction to the failure and are mostly about the failure;
//   3. otherwise from the agent's closing text: everything it said after its
//      last tool result. This covers agents that have no hand-back tool, and
//      those told "SubagentHandback is not active … Write your report as plain
//      text instead".
//
// Tool calls. Every other call the agent made is kept too, in order, with
// whether it was refused before it ran (a hook or a permission rule said no:
// the result is an error and its entry carries `toolDenialKind`). A command
// that ran and failed is not refused. lib/browser.mjs reads these.
//
// Refusals. Every refused call, hand-backs included, is also listed on its own
// with what it was told and the entry's `permissionDecision` (who decided).
// lib/refusals.mjs reads these.
//
// Effort appears as `effort` on assistant entries, and from 2.1.311 also as
// `params.output_config.effort` on `api-request` entries (what was sent to the
// API). Both are collected; they have always agreed, and if they ever don't,
// both values show up and the run is flagged.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ROOT } from './util.mjs';
import { launcherPath } from './launcher.mjs';

const HANDBACK = 'SubagentHandback';

function projectsDir() {
  return path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects');
}

function subagentDirs() {
  const projects = projectsDir();
  // Pilot sessions open in the launcher (lib/launcher.mjs); before there was one, in the harness.
  const launcher = launcherPath();
  const own = [launcher, ROOT].filter(Boolean).map((dir) => path.resolve(dir).replace(/[^A-Za-z0-9]/g, '-'));
  let names;
  try {
    names = fs.readdirSync(projects);
  } catch {
    return [];
  }
  // This project's folders first; the rest only as a fallback.
  const rank = (name) => (own.includes(name) ? own.indexOf(name) : own.length);
  names.sort((a, b) => rank(a) - rank(b));
  const dirs = [];
  for (const name of names) {
    let sessions;
    try {
      sessions = fs.readdirSync(path.join(projects, name));
    } catch {
      continue;
    }
    for (const session of sessions) {
      const dir = path.join(projects, name, session, 'subagents');
      if (fs.existsSync(dir)) dirs.push(dir);
    }
  }
  return dirs;
}

function textOf(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content.filter((block) => block?.type === 'text').map((block) => block.text).join('\n\n');
}

/** A tool result's own verdict, when it is JSON with a "success" flag. */
function successOf(content) {
  try {
    const parsed = JSON.parse(textOf(content));
    return typeof parsed?.success === 'boolean' ? parsed.success : undefined;
  } catch {
    return undefined;
  }
}

/**
 * One transcript: the prompt, the reply and where it was taken from, the model
 * IDs and the efforts.
 *
 *   replyFrom  'handback'               the report the agent handed back
 *              'handback-undelivered'   its first hand-back attempt; none was delivered
 *              'text'                   its closing text
 *              null                     no reply
 *   handback   { attempts, delivered }  how many hand-back calls it made, and how many got through
 *   tools      [{ name, input, refused }]  its other tool calls, in order
 *   refusals   [{ name, input, text, decision }]  every call refused before it ran, hand-backs included, in order:
 *              what it was told, and the entry's permissionDecision (null when it has none)
 */
export function readTranscript(file) {
  const entries = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try {
      entries.push(JSON.parse(line));
    } catch {
      // a line still being written
    }
  }
  const first = entries.find((m) => m.type === 'user');
  const prompt = first ? textOf(first.message?.content) : '';
  const models = new Set();
  const efforts = new Set();
  const attempts = []; // every hand-back call, in order
  const calls = []; // every other tool call, in order
  const uses = []; // every tool call, hand-backs included, in order
  const results = new Map(); // tool_use id → how the call was answered
  let closing = [];
  for (const entry of entries) {
    if (entry.type === 'user') {
      closing = []; // a tool result or a nudge: whatever was said before it wasn't the last word
      const content = entry.message?.content;
      for (const block of Array.isArray(content) ? content : []) {
        if (block?.type !== 'tool_result') continue;
        const refused =
          block.is_error === true &&
          (Boolean(entry.toolDenialKind) || entry.permissionDecision?.decision === 'reject' || /^PreToolUse:\S+ hook error/.test(textOf(block.content)));
        results.set(block.tool_use_id, {
          error: block.is_error === true,
          refused,
          endsTurn: entry.toolEndsTurn === true,
          success: successOf(block.content),
          // What the call printed, for the reads of its output (lib/ports.mjs), capped.
          output: textOf(block.content).slice(0, 50000),
          ...(refused ? { text: textOf(block.content), decision: entry.permissionDecision ?? null } : {}),
        });
      }
    } else if (entry.type === 'assistant') {
      const model = entry.message?.model;
      if (typeof model === 'string' && model.startsWith('claude-')) {
        models.add(model);
        if (typeof entry.effort === 'string' && entry.effort) efforts.add(entry.effort);
      }
      const content = entry.message?.content;
      for (const block of Array.isArray(content) ? content : []) {
        if (block?.type !== 'tool_use') continue;
        uses.push({ id: block.id, name: block.name, input: block.input });
        if (block.name !== HANDBACK) calls.push({ id: block.id, name: block.name, input: block.input });
        else if (typeof block.input?.message === 'string') attempts.push({ id: block.id, message: block.input.message });
      }
      const text = textOf(content);
      if (text) closing.push(text);
    } else if (entry.type === 'api-request') {
      const effort = entry.params?.output_config?.effort;
      if (typeof effort === 'string' && effort) efforts.add(effort);
    }
  }

  const delivered = attempts.filter((attempt) => {
    const result = results.get(attempt.id);
    return Boolean(result) && !result.error && result.success !== false && (result.success === true || result.endsTurn);
  });
  // Blocked or failed, or never answered at all. Not the ones answered "write plain text instead".
  const failed = attempts.filter((attempt) => !results.has(attempt.id) || results.get(attempt.id).error);
  const closingText = closing.join('\n\n') || null;
  let reply = closingText;
  let replyFrom = closingText ? 'text' : null;
  if (delivered.length) {
    reply = delivered.at(-1).message;
    replyFrom = 'handback';
  } else if (failed.length) {
    reply = failed[0].message;
    replyFrom = 'handback-undelivered';
  }
  return {
    prompt,
    models: [...models],
    efforts: [...efforts],
    reply: reply || null,
    replyFrom: reply ? replyFrom : null,
    handback: { attempts: attempts.length, delivered: delivered.length },
    tools: calls.map(({ id, name, input }) => ({ name, input, refused: results.get(id)?.refused === true })),
    // Every shell command that ran, with what it printed (capped), for the reads of its output (lib/ports.mjs).
    shell: calls
      .filter(({ id, name }) => name === 'Bash' && results.has(id) && !results.get(id).refused)
      .map(({ id, input }) => ({ command: typeof input?.command === 'string' ? input.command : '', output: results.get(id).output })),
    refusals: uses
      .filter(({ id }) => results.get(id)?.refused === true)
      .map(({ id, name, input }) => ({ name, input, text: results.get(id).text, decision: results.get(id).decision })),
    closingText,
  };
}

/**
 * The newest transcript of the given agent type whose prompt contains `marker`
 * and which started at or after `since` (ms). Returns null when there is none.
 * `alias` and `dispatchedEffort` are what the Agent call asked for.
 */
export function findTranscript({ agentType, marker, since = 0 }) {
  let best = null;
  for (const dir of subagentDirs()) {
    let files;
    try {
      files = fs.readdirSync(dir).filter((f) => f.endsWith('.meta.json'));
    } catch {
      continue;
    }
    for (const metaName of files) {
      const metaFile = path.join(dir, metaName);
      const transcriptFile = metaFile.replace(/\.meta\.json$/, '.jsonl');
      let stat;
      try {
        stat = fs.statSync(transcriptFile);
      } catch {
        continue;
      }
      if (stat.mtimeMs < since - 2000) continue;
      let meta;
      try {
        meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
      } catch {
        continue;
      }
      if (meta.agentType !== agentType) continue;
      const transcript = readTranscript(transcriptFile);
      if (!transcript.prompt.includes(marker)) continue;
      if (!best || stat.mtimeMs > best.mtimeMs) {
        best = {
          ...transcript,
          alias: meta.model ?? null,
          dispatchedEffort: typeof meta.effort === 'string' && meta.effort ? meta.effort : null,
          file: transcriptFile,
          mtimeMs: stat.mtimeMs,
        };
      }
    }
    if (best) break; // found in this project's own folder
  }
  return best;
}
