// What the harness reads back from a subagent's transcript: the reply, taken
// from the right place, the model and effort the agent really ran at, and the
// tool calls it made.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readTranscript, findTranscript } from '../lib/transcripts.mjs';
import { repoLine, closing } from '../lib/prompt.mjs';
import { said, tool, refused, safetyRefused, failed, handback, nudge, request, writeTranscript } from './helpers/transcripts.mjs';

let configDir;
let savedConfigDir;
before(() => {
  configDir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'transcripts-test-')));
  savedConfigDir = process.env.CLAUDE_CONFIG_DIR;
  process.env.CLAUDE_CONFIG_DIR = configDir;
});
after(() => {
  if (savedConfigDir === undefined) delete process.env.CLAUDE_CONFIG_DIR;
  else process.env.CLAUDE_CONFIG_DIR = savedConfigDir;
  fs.rmSync(configDir, { recursive: true, force: true });
});

const read = (entries, options = {}) =>
  readTranscript(writeTranscript(configDir, { agentType: 'task-runner', prompt: 'Do the task.', entries, ...options }));

test('the reply is the report the agent handed back', () => {
  const t = read([said('Let me look at the repo.'), tool('Bash', { command: 'ls' }), handback('I built it.\n\nFiles: src/page.astro')]);
  assert.equal(t.prompt, 'Do the task.');
  assert.equal(t.reply, 'I built it.\n\nFiles: src/page.astro');
  assert.equal(t.replyFrom, 'handback');
  assert.deepEqual(t.handback, { attempts: 1, delivered: 1 });
  assert.equal(t.closingText, null, 'nothing is said after a hand-back, so the closing text alone would be no reply at all');
});

test('an agent that ends in plain text first, and is told to hand back: the hand-back is the reply', () => {
  const t = read([tool('Edit', { file_path: 'a' }), said('I built it. (first wording)'), nudge(), handback('I built it. (as sent)')]);
  assert.equal(t.reply, 'I built it. (as sent)');
  assert.equal(t.replyFrom, 'handback');
});

test('every hand-back blocked: the reply is the first attempt, not the closing text about the failure', () => {
  // The shape of run 20261109-024042-T1a-opus, whose task-runner was blocked seven times.
  const t = read([
    tool('Edit', { file_path: 'a' }),
    handback('The full report, as first written.', 'blocked'),
    handback('The full report, with the paths taken out.', 'blocked'),
    said("I couldn't deliver this through SubagentHandback: the guard hook rejected the call."),
    nudge(),
    handback('A short report.', 'blocked'),
    said("The report still hasn't been delivered: this third SubagentHandback call was rejected by the guard hook."),
  ]);
  assert.equal(t.reply, 'The full report, as first written.');
  assert.equal(t.replyFrom, 'handback-undelivered');
  assert.deepEqual(t.handback, { attempts: 3, delivered: 0 });
  assert.match(t.closingText, /^The report still hasn't been delivered/, 'which is what used to be recorded');
});

test('a hand-back that got through after one that did not', () => {
  const t = read([handback('First try.', 'blocked'), handback('Second try.')]);
  assert.equal(t.reply, 'Second try.');
  assert.equal(t.replyFrom, 'handback');
  assert.deepEqual(t.handback, { attempts: 2, delivered: 1 });
});

test('an agent told to write plain text instead: its closing text is the reply', () => {
  const t = read([handback('The report.', 'not-active'), said('The report, as plain text.')]);
  assert.equal(t.reply, 'The report, as plain text.');
  assert.equal(t.replyFrom, 'text');
  assert.deepEqual(t.handback, { attempts: 1, delivered: 0 });
});

test('no hand-back tool at all: everything said after the last tool result', () => {
  const t = read([said('Working on it.'), tool('Bash', { command: 'npm run build' }), said('Part one.'), said('Part two.')]);
  assert.equal(t.reply, 'Part one.\n\nPart two.');
  assert.equal(t.replyFrom, 'text');
  assert.deepEqual(t.handback, { attempts: 0, delivered: 0 });
});

test('cut off, or nothing said', () => {
  const cutOff = read([tool('Edit', { file_path: 'a' }), handback('Sent as the agent was stopped.', 'cut-off')]);
  assert.equal(cutOff.reply, 'Sent as the agent was stopped.');
  assert.equal(cutOff.replyFrom, 'handback-undelivered', 'never confirmed, so not recorded as delivered');

  const silent = read([said('Starting.'), tool('Bash', { command: 'ls' })]);
  assert.equal(silent.reply, null);
  assert.equal(silent.replyFrom, null);

  // A call that isn't a report (no text message) is not an attempt.
  const [call, answer] = handback('x', 'blocked');
  call.message.content[0].input = { message: { text: 'x' } };
  const malformed = read([call, answer, said('Plain text after all.')]);
  assert.equal(malformed.reply, 'Plain text after all.');
  assert.deepEqual(malformed.handback, { attempts: 0, delivered: 0 });
});

test('model and effort: what the agent really ran at', () => {
  const opus = { model: 'claude-opus-5-5', effort: 'xhigh' };
  const t = read([request('xhigh'), said('One.', opus), request('xhigh'), ...handback('Two.', 'delivered', opus)]);
  assert.deepEqual(t.models, ['claude-opus-5-5']);
  assert.deepEqual(t.efforts, ['xhigh']);

  // Transcripts from before 2.1.311 have no api-request entries; the assistant entries are enough.
  assert.deepEqual(read([said('One.', { effort: 'low' }), handback('Two.', 'delivered', { effort: 'low' })]).efforts, ['low']);
  // And the requests alone are enough.
  assert.deepEqual(read([request('high'), said('One.', { effort: null })]).efforts, ['high']);

  // Anything that doesn't agree shows up, so it can be flagged.
  assert.deepEqual(read([request('high'), said('One.', { effort: 'medium' })]).efforts.sort(), ['high', 'medium']);
  assert.deepEqual(read([said('One.', { effort: 'medium' }), said('Two.', { effort: 'xhigh' })]).efforts, ['medium', 'xhigh']);

  // Entries Claude Code writes itself (model "<synthetic>") are not the agent.
  assert.deepEqual(read([said('API Error', { model: '<synthetic>', effort: 'max' })]).efforts, []);
  assert.deepEqual(read([said('One.', { effort: null }), request(null)]).efforts, []);
});

test('tool calls: kept in order, each with whether it was refused before it ran', () => {
  const t = read([
    said('Let me look.'),
    tool('Bash', { command: 'ls' }),
    refused('Bash', { command: 'ls ~/Library' }),
    failed('Bash', { command: 'npm run build' }, 'Exit code 1\nerror'),
    tool('Write', { file_path: 'a.txt', content: 'x' }),
    refused('Read', { file_path: '/elsewhere' }),
    handback('Done.', 'blocked'),
    handback('Done.'),
  ]);
  assert.deepEqual(t.tools, [
    { name: 'Bash', input: { command: 'ls' }, refused: false },
    { name: 'Bash', input: { command: 'ls ~/Library' }, refused: true },
    { name: 'Bash', input: { command: 'npm run build' }, refused: false }, // it ran and failed
    { name: 'Write', input: { file_path: 'a.txt', content: 'x' }, refused: false },
    { name: 'Read', input: { file_path: '/elsewhere' }, refused: true },
  ]);
  assert.equal(t.reply, 'Done.', 'the hand-back is the reply, not one of the tool calls');

  // A call still running when the agent was cut off was not refused.
  const [call] = tool('Bash', { command: 'sleep 600' });
  assert.deepEqual(read([call]).tools, [{ name: 'Bash', input: { command: 'sleep 600' }, refused: false }]);
  // A transcript from a Claude Code that marks a refusal only in the result's text.
  const [asked, answer] = refused('Bash', { command: 'ls /' });
  delete answer.toolDenialKind;
  delete answer.permissionDecision;
  assert.equal(read([asked, answer]).tools[0].refused, true);
});

test('refusals: every refused call, hand-backs included, with what it was told and who decided', () => {
  const t = read([
    tool('Bash', { command: 'ls' }),
    refused('Bash', { command: 'cat README.md' }),
    failed('Bash', { command: 'npm run build' }, 'Exit code 1\nerror'),
    safetyRefused('Bash', { command: 'rm -rf "$TMP"/*' }),
    refused('Write', { file_path: '/tmp/scratchpad/x.py', content: 'x' }),
    handback('Done.', 'blocked'),
    handback('Done.'),
  ]);
  assert.deepEqual(t.refusals.map(({ name, input }) => [name, input.command ?? input.file_path ?? input.message]), [
    ['Bash', 'cat README.md'],
    ['Bash', 'rm -rf "$TMP"/*'],
    ['Write', '/tmp/scratchpad/x.py'],
    ['SubagentHandback', 'Done.'],
  ], 'in order, and not the command that ran and failed, nor the hand-back that got through');
  assert.equal(t.refusals[0].text, 'PreToolUse:Bash hook error: [python3 -I "$CLAUDE_PROJECT_DIR/.claude/hooks/guard.py" settings]: Not permitted in this environment.\n');
  assert.deepEqual(t.refusals[0].decision, { decision: 'reject', source: 'hook', reasonType: 'hook', reasonCode: 'hook:PreToolUse' });
  assert.match(t.refusals[1].text, /^Permission for this command was denied by a built-in Claude Code safety check/);
  assert.equal(t.refusals[1].decision.reasonType, 'safetyCheck');
  assert.equal(t.refusals[3].decision, null, 'an entry with no permissionDecision');
  assert.deepEqual(read([tool('Bash', { command: 'ls' })]).refusals, []);
});

test('findTranscript: the right agent, the right run, and what its Agent call asked for', () => {
  const session = 'session-find';
  // A run's transcript is found by the sentence naming its site, whatever follows that sentence in the prompt.
  const mine = repoLine('/runs/A/site');
  assert.equal(mine, 'The repo is at /runs/A/site. Work only inside it.');
  writeTranscript(configDir, { session, agentType: 'task-runner', alias: 'opus', effort: 'high', prompt: `Task.\n\n${closing('/runs/A/site')}`, entries: [handback('Report A.', 'delivered', { model: 'claude-opus-5-5', effort: 'high' })] });
  writeTranscript(configDir, { session, agentType: 'task-runner', alias: 'haiku', prompt: 'Task.\n\nThe repo is at /runs/B/site. Work only inside it.', entries: [handback('Report B.')] });
  writeTranscript(configDir, { session, agentType: 'capture', alias: 'sonnet', effort: 'medium', prompt: `Read the brief. ${mine}`, entries: [handback('Captured.')] });

  const found = findTranscript({ agentType: 'task-runner', marker: mine, since: Date.now() - 60_000 });
  assert.equal(found.reply, 'Report A.');
  assert.equal(found.alias, 'opus');
  assert.equal(found.dispatchedEffort, 'high');
  assert.deepEqual(found.efforts, ['high']);
  assert.deepEqual(found.models, ['claude-opus-5-5']);

  const other = findTranscript({ agentType: 'task-runner', marker: '/runs/B/site', since: 0 });
  assert.equal(other.reply, 'Report B.');
  assert.equal(other.dispatchedEffort, null, 'an Agent call that passed no effort');

  assert.equal(findTranscript({ agentType: 'capture', marker: mine }).reply, 'Captured.');
  assert.equal(findTranscript({ agentType: 'judge', marker: mine }), null);
  assert.equal(findTranscript({ agentType: 'task-runner', marker: '/runs/C/site' }), null);
  assert.equal(findTranscript({ agentType: 'task-runner', marker: mine, since: Date.now() + 60_000 }), null, 'older than the run');
});
