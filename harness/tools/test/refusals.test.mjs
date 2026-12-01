// What a run records about the task-runner's refused calls (lib/refusals.mjs):
// who refused each one and why, the line in RUN.md's header, the check line,
// and the section that lists them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { refusalsOf, refusalsText, refusalsProblem, refusalsSection } from '../lib/refusals.mjs';

const SITE = '/work/runs/20261109-140443-T3-sonnet/site';
const GUARD = 'PreToolUse:Bash hook error: [python3 -I "$CLAUDE_PROJECT_DIR/.claude/hooks/guard.py" settings]: ';
const HOOK = { decision: 'reject', source: 'hook', reasonType: 'hook', reasonCode: 'hook:PreToolUse' };
const fence = (text) => `\`\`\`text\n${text}\n\`\`\``;

// The refusals in 20261109-140443-T3-sonnet and 20261109-140817-T3-haiku, as readTranscript() lists them.
const LIST = [
  { name: 'Bash', input: { command: `cd ${SITE} && cat CLAUDE.md README.md` }, text: `${GUARD}Not permitted in this environment.\n`, decision: HOOK },
  {
    name: 'Write', input: { file_path: '/tmp/claude-501/p/4566682e/scratchpad/pdp_edit.py', content: 'x' },
    text: `${GUARD.replace('Bash', 'Write')}Not permitted in this environment. Files you read or write have to be inside the repo: ${SITE}\n`, decision: HOOK,
  },
  {
    name: 'Bash', input: { command: `cd ${SITE} && cat > /tmp/edit.py <<'EOF'\nimport sys\nEOF\nrm -rf "$T"/*` },
    text:
      'Permission for this command was denied by a built-in Claude Code safety check, not by the user. The check stops removals that can delete far more than intended: ' +
      'a system, home or workspace directory, or a target it cannot resolve, such as a shell variable that, if unset or empty, turns this into `rm -rf /` or `rm -rf /*`. ' +
      'Only a person may approve such a removal, and no person did (the permission prompt timed out, or none was shown). The command was NOT run; do not claim it succeeded.',
    decision: { decision: 'reject', source: 'config', reasonType: 'safetyCheck', reasonCode: 'safetyCheck', circuitBreaker: 'dangerousRemoval' },
  },
  { name: 'Bash', input: { command: 'ls' }, text: 'PreToolUse:Bash hook error: [node lint-hook.mjs]: no\n', decision: HOOK },
  { name: 'Edit', input: { file_path: `${SITE}/src/a.astro` }, text: "The user doesn't want to proceed with this tool use.", decision: { decision: 'reject', source: 'user' } },
];

test('each refusal: the tool, the command or path, who refused it and what it was told', () => {
  const record = refusalsOf(LIST);
  assert.equal(record.count, 5);
  assert.equal(record.guard, 2);
  assert.equal(record.other, 3);
  assert.deepEqual(record.calls[0], { tool: 'Bash', command: `cd ${SITE} && cat CLAUDE.md README.md`, by: 'guard', reason: 'Not permitted in this environment.' });
  assert.deepEqual(record.calls[1], {
    tool: 'Write', path: '/tmp/claude-501/p/4566682e/scratchpad/pdp_edit.py', by: 'guard',
    reason: `Not permitted in this environment. Files you read or write have to be inside the repo: ${SITE}`,
  });
  assert.equal(record.calls[2].by, 'Claude Code');
  assert.equal(record.calls[2].detail, 'safetyCheck: dangerousRemoval');
  assert.match(record.calls[2].reason, /^Permission for this command was denied by a built-in Claude Code safety check/);
  assert.deepEqual([record.calls[3].by, record.calls[3].hook, record.calls[3].reason], ['hook', 'node lint-hook.mjs', 'no']);
  assert.deepEqual([record.calls[4].by, record.calls[4].path], ['user', `${SITE}/src/a.astro`]);
  // Any other tool: its whole input.
  assert.deepEqual(refusalsOf([{ name: 'SubagentHandback', input: { message: 'Done.' }, text: `${GUARD}x`, decision: HOOK }]).calls[0].input, { message: 'Done.' });
});

test('no transcript means nothing is claimed; none refused says so', () => {
  assert.equal(refusalsOf(null), null);
  assert.equal(refusalsOf(undefined), null);
  assert.deepEqual(refusalsOf([]), { count: 0, guard: 0, other: 0, calls: [] });
  assert.equal(refusalsText(refusalsOf([])), 'none');
  assert.equal(refusalsText(null), "not known (the task-runner's transcript wasn't found)");
  assert.equal(refusalsText(undefined), 'not recorded (the run was built before refused calls were recorded)');
  assert.equal(refusalsProblem(refusalsOf([])), null);
  assert.equal(refusalsProblem(null), null);
  assert.deepEqual(refusalsSection(refusalsOf([]), { site: SITE, fence }), []);
});

test("RUN.md's header line, the check line and the section", () => {
  const two = refusalsOf(LIST.slice(0, 2));
  assert.equal(refusalsText(two), '**2 calls**, all by the guard');
  assert.equal(refusalsProblem(two), "2 of the task-runner's calls were refused before running (all by the guard); RUN.md lists them");
  const one = refusalsOf(LIST.slice(2, 3));
  assert.equal(refusalsText(one), '**1 call**, all by Claude Code');
  assert.equal(refusalsProblem(one), "1 of the task-runner's calls was refused before running (all by Claude Code); RUN.md lists them");
  const all = refusalsOf(LIST);
  assert.equal(refusalsText(all), '**5 calls**, 2 by the guard, 1 by Claude Code, 1 by another hook, 1 by a person');

  const section = refusalsSection(refusalsOf(LIST.slice(0, 3)), { site: SITE, fence }).join('\n');
  assert.match(section, /^## Refused calls$/m);
  assert.match(section, /^3 of the task-runner's calls were refused before running \(2 by the guard, 1 by Claude Code\)\./m);
  assert.match(section, /^1\. Bash, by the guard: Not permitted in this environment\.\n {3}cd <site> && cat CLAUDE\.md README\.md$/m);
  assert.match(section, /^2\. Write, by the guard: Not permitted in this environment\. Files you read or write have to be inside the repo: <site>\n {3}\/tmp\/claude-501\/p\/4566682e\/scratchpad\/pdp_edit\.py$/m);
  // Claude Code's own reasons are a paragraph: the section gives the first sentence, run.json the rest.
  assert.match(section, /^3\. Bash, by Claude Code \(safetyCheck: dangerousRemoval\): Permission for this command was denied by a built-in Claude Code safety check, not by the user\. …\n {3}cd <site> && cat > \/tmp\/edit\.py <<'EOF' ⏎ import sys ⏎ EOF ⏎ rm -rf "\$T"\/\*$/m);
  assert.match(section, /in \[eval\/run\.json\]\(eval\/run\.json\) under `refusals`/);
});

test('a long list is cut in RUN.md, never in run.json', () => {
  const many = Array.from({ length: 25 }, (_, i) => ({ ...LIST[0], input: { command: `cd ${SITE} && cat README.md # ${i}` } }));
  const record = refusalsOf(many);
  assert.equal(record.calls.length, 25);
  const section = refusalsSection(record, { site: SITE, fence }).join('\n');
  assert.match(section, /^20\. Bash/m);
  assert.doesNotMatch(section, /^21\. /m);
  assert.match(section, /^And 5 more\.$/m);
});

test("the site's /private spelling, as the guard writes it on macOS, is shown whole as <site>", () => {
  const site = '/tmp/code/3f9a2c1d/soren-thorne';
  const linked = `/private${site}`;
  const record = refusalsOf([
    { name: 'Bash', input: { command: `cd ${linked} && ls` }, text: `${GUARD}Not permitted in this environment. Shell commands have to run inside the repo: start the command with \`cd ${linked}\`.\n`, decision: HOOK },
    { name: 'Write', input: { file_path: `${site}/a.ts`, content: 'x' }, text: `${GUARD.replace('Bash', 'Write')}Not permitted in this environment. Files you read or write have to be inside the repo: ${linked}\n`, decision: HOOK },
  ]);
  const section = refusalsSection(record, { site, fence }).join('\n');
  assert.match(section, /^1\. Bash, by the guard: Not permitted in this environment\. Shell commands have to run inside the repo: start the command with `cd <site>`\.\n {3}cd <site> && ls$/m);
  assert.match(section, /^2\. Write, by the guard: Not permitted in this environment\. Files you read or write have to be inside the repo: <site>\n {3}<site>\/a\.ts$/m);
  assert.ok(!section.includes('/private'), 'no /private left in front of <site>');
});

test("a command refused for stopping processes by name is the guard's, with its message as the reason", () => {
  const reason = "Not permitted in this environment. Stop only the servers you started: by their pid (`kill <pid>`), or by the port you started them on. Processes can't be stopped by name or pattern here.";
  const command = `cd ${SITE} && pkill -f "scripts/dev.mjs start"`;
  const record = refusalsOf([{ name: 'Bash', input: { command }, text: `${GUARD}${reason}\n`, decision: HOOK }]);
  assert.deepEqual(record, { count: 1, guard: 1, other: 0, calls: [{ tool: 'Bash', command, by: 'guard', reason }] });
  assert.equal(refusalsText(record), '**1 call**, all by the guard');
  assert.match(refusalsSection(record, { site: SITE, fence }).join('\n'), /Bash, by the guard: Not permitted in this environment\. Stop only the servers you started/);
});
