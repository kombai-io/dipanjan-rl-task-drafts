// Builds subagent transcripts in the shape Claude Code 2.1.319 writes them:
// projects/<project>/<session>/subagents/agent-<id>.jsonl and .meta.json.
// The shapes are copied from real transcripts of this harness's agents.
import fs from 'node:fs';
import path from 'node:path';

let counter = 0;
const nextId = (prefix) => `${prefix}${String((counter += 1)).padStart(4, '0')}`;

const assistant = (block, { model = 'claude-sonnet-5-5', effort = 'medium' } = {}) => ({
  type: 'assistant',
  message: { model, role: 'assistant', content: [block], stop_reason: block.type === 'tool_use' ? 'tool_use' : 'end_turn' },
  ...(effort ? { effort, perTurnEffort: effort } : {}),
});

/** Plain text from the agent. */
export const said = (text, options) => assistant({ type: 'text', text }, options);

/** A tool call and its result, as two entries. */
export function tool(name, input, output = 'ok', options = {}) {
  const id = nextId('toolu_');
  return [
    assistant({ type: 'tool_use', id, name, input }, options),
    { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content: output }] } },
  ];
}

/** How Claude Code marks a call that a hook refused before it ran. */
const REFUSED = { toolDenialKind: 'permission-rule', permissionDecision: { decision: 'reject', source: 'hook', reasonType: 'hook', reasonCode: 'hook:PreToolUse' } };

/** A tool call the guard refused: it never ran. */
export function refused(name, input, options = {}) {
  const content = `PreToolUse:${name} hook error: [python3 -I "$CLAUDE_PROJECT_DIR/.claude/hooks/guard.py" settings]: Not permitted in this environment.\n`;
  const [call, result] = tool(name, input, content, options);
  result.message.content[0].is_error = true;
  return [call, { ...result, ...REFUSED }];
}

/** A tool call refused by one of Claude Code's own checks (here the one that stops `rm` reaching too far), as 20261109-140817-T3-haiku had. */
export function safetyRefused(name, input, options = {}) {
  const content =
    'Permission for this command was denied by a built-in Claude Code safety check, not by the user. The check stops removals that can delete far more than intended. The command was NOT run; do not claim it succeeded.';
  const [call, result] = tool(name, input, content, options);
  result.message.content[0].is_error = true;
  const decision = { decision: 'reject', source: 'config', reasonType: 'safetyCheck', reasonCode: 'safetyCheck', circuitBreaker: 'dangerousRemoval' };
  return [call, { ...result, toolDenialKind: 'permission-rule', permissionDecision: decision }];
}

/** A tool call that ran and failed, which is not a refusal. */
export function failed(name, input, output = 'Exit code 1', options = {}) {
  const [call, result] = tool(name, input, output, options);
  result.message.content[0].is_error = true;
  return [call, { ...result, sandboxed: false, permissionDecision: { decision: 'accept', source: 'config', reasonType: 'classifier' } }];
}

const ANSWERS = {
  // Accepted: the call that ends the agent.
  delivered: { content: [{ type: 'text', text: '{"success":true,"message":"Report delivered to your caller."}' }], entry: { toolEndsTurn: true } },
  // Rejected by a PreToolUse hook, which is what the guard did before it knew the tool.
  blocked: {
    content: 'PreToolUse:SubagentHandback hook error: [python3 -I "$CLAUDE_PROJECT_DIR/.claude/hooks/guard.py" settings]: Not permitted in this environment.\n',
    block: { is_error: true },
    entry: { toolDenialKind: 'permission-rule' },
  },
  // An agent that isn't a background agent has the tool but may not use it.
  'not-active': {
    content: [{ type: 'text', text: '{"success":false,"message":"Nothing was sent: SubagentHandback is not active for this agent. Write your report as plain text instead."}' }],
  },
};

/** A SubagentHandback call and how it was answered: 'delivered', 'blocked', 'not-active', or 'cut-off' (never answered). */
export function handback(message, answer = 'delivered', options = {}) {
  const id = nextId('toolu_');
  const call = assistant({ type: 'tool_use', id, name: 'SubagentHandback', input: { message } }, options);
  if (answer === 'cut-off') return [call];
  const { content, block = {}, entry = {} } = ANSWERS[answer];
  return [call, { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: id, content, ...block }] }, ...entry }];
}

/** What Claude Code says to a background agent that ended its turn without handing back. */
export const nudge = () => ({
  type: 'user',
  isMeta: true,
  message: { role: 'user', content: '[handback-send-enforce] Your report has not been delivered. Call SubagentHandback({message: <your full report>}) now; the call ends your run.' },
});

/** One request to the API, which carries the effort it was sent with. */
export const request = (effort, model = 'claude-sonnet-5-5') => ({
  type: 'api-request',
  params: { model, ...(effort ? { output_config: { effort } } : {}) },
});

/**
 * Writes one transcript and its meta file under configDir (a stand-in for ~/.claude).
 * `effort` is what the Agent call passed; leave it out for a call that passed none.
 */
export function writeTranscript(configDir, { project = 'some-project', session = 'session-1', agentType, alias = 'sonnet', effort, prompt, entries }) {
  const dir = path.join(configDir, 'projects', project, session, 'subagents');
  fs.mkdirSync(dir, { recursive: true });
  const id = nextId('agent-a');
  const lines = [{ type: 'user', message: { role: 'user', content: prompt } }, ...entries.flat()];
  const file = path.join(dir, `${id}.jsonl`);
  fs.writeFileSync(file, lines.map((line) => JSON.stringify(line)).join('\n') + '\n');
  fs.writeFileSync(
    path.join(dir, `${id}.meta.json`),
    JSON.stringify({ agentType, description: 'test', requestShape: 'background', model: alias, ...(effort ? { effort } : {}), finished: true }),
  );
  return file;
}
