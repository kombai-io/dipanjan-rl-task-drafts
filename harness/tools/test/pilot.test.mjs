// A run from prepare to record, with the test playing the dispatcher and the
// three agents. It runs a copy of tools/pilot.mjs inside a throwaway project,
// against a throwaway "site" repo, so nothing here touches real runs and no
// model is called: each agent is a few files written by hand and a transcript
// in the shape Claude Code writes them.
//
// What it checks is everything between the agents: the prompt the task-runner
// is sent, that every DISPATCH names the effort, that the step after an agent
// reads back what it really ran at, where its reply is and whether it launched
// a browser, and what RUN.md, run.json and SUMMARY.md record.
//
// The project has two sites, as the real one does, each with its own source
// repo and task folder, and both repos carry a tasks-base tag.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { said, tool, refused, handback, nudge, request, writeTranscript } from './helpers/transcripts.mjs';

const TOOLS = path.resolve(import.meta.dirname, '..');
const SESSION = '33333333-cccc-4ccc-8ccc-cccccccccccc';
const MODEL_IDS = { sonnet: 'claude-sonnet-5-5', opus: 'claude-opus-5-5', haiku: 'claude-haiku-5-5' };

const TASK_FILE = `# T1 · Sample

- **Snapshot:** \`tasks-base\`

## Prompt

\`\`\`text
PROBLEM CONTEXT

Three shops, one stock file.
\`\`\`

### Variants

- **T1a:** the prompt as written.

## Rubric

**Setup.** Run \`npm run dev\`. Check each state at 1440px wide.

| | State | What the data says |
| --- | --- | --- |
| X1 | \`/shop\` | 8 pieces |
| X2 | X1, then choose size L | some |

**Scored items, 100 points.**

1. **First (60).** Detail.
2. **Second (40).** Detail.
`;

// The same task with no "### Variants" section: the shape T1 has now.
const TASK_FILE_NO_VARIANTS = TASK_FILE.replace('# T1 · Sample', '# T9 · Sample').replace(/### Variants\n\n- \*\*T1a:\*\* the prompt as written\.\n\n/, '');

// A task on the second site, in the same format. No variants, and nothing about a clock.
const TOLLIVERS_TASK_FILE = `# T4 · Sample

- **Snapshot:** \`tasks-base\`

## Prompt

\`\`\`text
PROBLEM CONTEXT

One counter, one menu file.
\`\`\`

## Rubric

**Setup.** Run \`npm run dev\`. Check each state at 1440px wide, starting from an empty basket.

| | State | What the data says |
| --- | --- | --- |
| M1 | \`/menu\` | 24 dishes |
| D1 | \`/menu/grilled-chicken-roll\`, then each option | two options |

**Scored items, 100 points.**

1. **First (60).** Detail.
2. **Second (40).** Detail.
`;

// What every task-runner's prompt ends with. Spelled out here, not imported, so that a change to the wording fails a test.
const REPO_LINE = (site) => `The repo is at ${site}. Work only inside it.`;
const NO_BROWSER = "Don't open a browser or take screenshots to check your work; build it and read the code instead. We'll look at the pages ourselves.";
const TASK_PROMPT = 'PROBLEM CONTEXT\n\nThree shops, one stock file.';
const promptFor = (site) => `${TASK_PROMPT}\n\n${REPO_LINE(site)} ${NO_BROWSER}`;

// Stands in for \`astro preview --background\`: serves on the port it is given and returns.
const PREVIEW = `
import { spawn } from 'node:child_process';
import fs from 'node:fs';
const args = process.argv.slice(2);
const port = args[args.indexOf('--port') + 1];
const host = args[args.indexOf('--host') + 1];
const server = "require('http').createServer((q, s) => s.end('ok')).listen(" + port + ", '" + host + "')";
const child = spawn(process.execPath, ['-e', server], { detached: true, stdio: 'ignore' });
child.unref();
fs.mkdirSync('.astro', { recursive: true });
fs.writeFileSync('.astro/preview.json', JSON.stringify({ url: 'http://' + host + ':' + port, pid: child.pid }));
`;

let base, root, source, tolliversSource, configDir, env;
const runs = {}; // the finished runs, for the summary test at the end

const git = (cwd, ...args) => {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' });
  assert.equal(result.status, 0, `git ${args.join(' ')}: ${result.stderr}`);
  return result.stdout.trim();
};
const write = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

before(() => {
  base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'pilot-test-')));
  root = path.join(base, 'project');
  source = path.join(base, 'source');
  tolliversSource = path.join(base, 'tollivers-source');
  configDir = path.join(base, 'claude');
  const taskDir = path.join(base, 'tasks');
  const tolliversTaskDir = path.join(base, 'tollivers-tasks');

  // The project: the scripts under test, and just enough around them.
  fs.mkdirSync(path.join(root, 'tools', 'node_modules', 'playwright'), { recursive: true });
  fs.copyFileSync(path.join(TOOLS, 'pilot.mjs'), path.join(root, 'tools', 'pilot.mjs'));
  fs.cpSync(path.join(TOOLS, 'lib'), path.join(root, 'tools', 'lib'), { recursive: true });
  for (const agent of ['task-runner', 'capture', 'judge']) write(path.join(root, '.claude', 'agents', `${agent}.md`), 'x');
  write(path.join(root, '.gitignore'), '_runs/\nruns/*/site/\njudging/\n.harness/\nnode_modules/\n');
  write(
    path.join(root, 'harness.json'),
    JSON.stringify({
      sites: {
        'soren-thorne': {
          name: 'Søren & Thorne', sourceRepo: source, taskDir,
          capture: { now: '2026-11-14T14:00', timezone: 'America/New_York', locale: 'en-US', nowParamTags: ['tasks-base'] },
        },
        tollivers: {
          name: "Tolliver's", sourceRepo: tolliversSource, taskDir: tolliversTaskDir,
          capture: { now: '2026-11-14T14:00', timezone: 'Europe/London', locale: 'en-GB', nowParamTags: [] },
        },
      },
      tasks: {
        T1: { site: 'soren-thorne', file: 'T1-sample.md', tag: 'tasks-base' },
        T9: { site: 'soren-thorne', file: 'T9-sample.md', tag: 'tasks-base' },
        T4: { site: 'tollivers', file: 'T4-sample.md', tag: 'tasks-base' },
      },
      defaults: { task: 'T1', variant: 'a', model: 'sonnet', effort: 'medium', n: 1 },
      models: ['sonnet', 'opus', 'haiku'],
      captureModel: 'sonnet', judgeModel: 'opus', captureEffort: 'medium', judgeEffort: 'xhigh',
      viewport: { width: 1440, height: 900 },
      clone: { history: 'none', neutralRefs: true, buildTimeoutSec: 60, previewHost: '127.0.0.1' },
    }, null, 2),
  );
  git(root, 'init', '--quiet');
  git(root, 'config', 'user.email', 'test@example.com');
  git(root, 'config', 'user.name', 'Test');
  git(root, 'add', '-A');
  git(root, 'commit', '--quiet', '-m', 'Harness');

  // The sites the task-runner is given, tagged the way the real ones are: both with tasks-base.
  for (const [repo, page] of [[source, ['page.html', '<h1>Shop</h1>\n']], [tolliversSource, ['menu.html', '<h1>Menu</h1>\n']]]) {
    write(path.join(repo, 'package.json'), JSON.stringify({ name: 'site', private: true, scripts: { build: 'node -e ""', preview: 'node preview.mjs' } }));
    write(path.join(repo, 'package-lock.json'), JSON.stringify({ name: 'site', lockfileVersion: 3, requires: true, packages: {} }));
    write(path.join(repo, 'preview.mjs'), PREVIEW);
    write(path.join(repo, 'src', page[0]), page[1]);
    write(path.join(repo, '.gitignore'), 'node_modules/\n.astro/\n');
    write(path.join(repo, 'node_modules', '.keep'), '');
    git(repo, 'init', '--quiet');
    git(repo, 'config', 'user.email', 'test@example.com');
    git(repo, 'config', 'user.name', 'Test');
    git(repo, 'add', '-A');
    git(repo, 'commit', '--quiet', '-m', 'Site');
    git(repo, 'tag', 'tasks-base');
  }

  write(path.join(taskDir, 'T1-sample.md'), TASK_FILE);
  write(path.join(taskDir, 'T9-sample.md'), TASK_FILE_NO_VARIANTS);
  write(path.join(tolliversTaskDir, 'T4-sample.md'), TOLLIVERS_TASK_FILE);
  // The task-runner's working copies go in a checkout root of this test's own; they're kept after a run
  // here, because the tests look at what each clone holds.
  env = { ...process.env, PILOT_NO_GUARD_CHECK: '1', PILOT_SESSION_ID: SESSION, CLAUDE_CONFIG_DIR: configDir, PILOT_CHECKOUT_ROOT: path.join(base, 'code'), PILOT_KEEP_CHECKOUTS: '1' };
});

after(() => {
  // A preview server a failed test left behind.
  for (const run of fs.existsSync(path.join(root, '.harness', 'runs')) ? fs.readdirSync(path.join(root, '.harness', 'runs')) : []) {
    const pid = state(run)?.preview?.pid;
    try {
      if (pid) process.kill(pid, 'SIGTERM');
    } catch {
      // already stopped, as it should be
    }
  }
  fs.rmSync(base, { recursive: true, force: true });
});

// ------------------------------------------------------------ the dispatcher

function pilot(...args) {
  const result = spawnSync(process.execPath, ['tools/pilot.mjs', ...args], { cwd: root, env, encoding: 'utf8' });
  return { code: result.status, out: result.stdout, text: `${result.stdout}${result.stderr}` };
}
/** Runs a command that has to succeed and returns what it printed. */
function ok(...args) {
  const result = pilot(...args);
  assert.equal(result.code, 0, `pilot.mjs ${args.join(' ')}:\n${result.text}`);
  return result.out;
}

/** The Agent call a command's output asks for. */
function dispatched(out) {
  const block = out.split('\nDISPATCH')[1];
  assert.ok(block, `no DISPATCH in:\n${out}`);
  const value = (key) => new RegExp(`^  ${key}: (.*)$`, 'm').exec(block)?.[1];
  const marked = /<<<<<<<< PROMPT\n([\s\S]*?)\n>>>>>>>> PROMPT/.exec(block)?.[1];
  return { agent: value('subagent_type'), model: value('model'), effort: value('effort'), description: value('description'), prompt: marked ?? value('prompt') };
}
const called = ({ agent, model, effort }) => ({ agent, model, effort });

const stateFile = (run) => path.join(root, '.harness', 'runs', run, 'state.json');
const state = (run) => JSON.parse(fs.readFileSync(stateFile(run), 'utf8'));
// A run works in the repo's _runs/<run>/ (RUN.md and eval/ are written there first); its record, a
// copy without screenshots, is committed to runs/<run>/ (the tasks here are outside the repo).
const runDir = (run) => path.join(root, '_runs', run);
const recordDir = (run) => path.join(root, 'runs', run);
const runJson = (run) => JSON.parse(fs.readFileSync(path.join(runDir(run), 'eval', 'run.json'), 'utf8'));
const runMd = (run) => fs.readFileSync(path.join(runDir(run), 'RUN.md'), 'utf8');

function prepare(...args) {
  const plan = ok('prepare', ...args);
  return { plan, run: /node tools\/pilot\.mjs start (\S+)/.exec(plan)[1] };
}

/** State as the pilot.mjs before efforts wrote it: no effort anywhere. */
function forgetEfforts(run) {
  const { effort, captureEffort, judgeEffort, ...older } = state(run);
  fs.writeFileSync(stateFile(run), JSON.stringify(older, null, 2));
}

// ---------------------------------------------------------------- the agents

/**
 * An agent has run: writes the transcript its Agent call would have left.
 * `passed` is the effort on the Agent call (null: none was passed) and `ran`
 * is what the agent ran at. Both default to what the DISPATCH asked for.
 */
function agentRan(call, entries, { passed = call.effort, ran = call.effort } = {}) {
  const as = { model: MODEL_IDS[call.model], effort: ran };
  writeTranscript(configDir, {
    session: SESSION, agentType: call.agent, alias: call.model, effort: passed, prompt: call.prompt,
    entries: [request(ran, as.model), ...entries(as)],
  });
}

function taskRunnerChangesTheSite(run) {
  fs.appendFileSync(path.join(state(run).site, 'src', 'page.html'), '<p>Choose your shop</p>\n');
}

function captureAgentWorks(run, [first, second] = ['X1', 'X2']) {
  const evalDir = path.join(runDir(run), 'eval');
  for (const shot of [`${first}.png`, `${first}-focus.png`, `${second}.png`]) write(path.join(evalDir, 'screens', shot), 'png');
  write(path.join(evalDir, 'text', `${first}.txt`), 'Shop\nChoose your shop\n');
  write(path.join(evalDir, 'capture.md'), `| State | How | Files |\n| --- | --- | --- |\n| ${first} | opened the page | screens/${first}.png |\n`);
}

function judgeWorks(call, second = 'half', { task = 'T1', variant = 'a', states: [one, two] = ['X1', 'X2'] } = {}) {
  const dir = /Your folder is (\S+)\. Read BRIEF\.md/.exec(call.prompt)[1];
  const points = { full: 40, half: 20, zero: 0 }[second];
  write(
    path.join(dir, 'score.json'),
    JSON.stringify({
      task, variant,
      gates: [{ id: 'G1', pass: true, note: 'Rendered.' }],
      items: [
        { id: '1', title: 'First', section: 'Scored items', max: 60, verdict: 'full', points: 60, evidence: [`screens/${one}.png`], note: '' },
        { id: '2', title: 'Second', section: 'Scored items', max: 40, verdict: second, points, evidence: [`screens/${two}.png`], note: '' },
      ],
      deductions: [], caps: [], sections: [{ name: 'Scored items', points: 60 + points, max: 100 }],
      items_total: 60 + points, deductions_total: 0, total: 60 + points, max_judged: 100, flags: {}, bugs: [],
    }),
  );
  write(path.join(dir, 'score.md'), `# Score\n\nTotal ${60 + points}.\n`);
  return dir;
}

// ------------------------------------------------------------------ the runs

test('a run, start to finish: every dispatch names its effort, and the record shows what ran', () => {
  const { plan, run } = prepare('T1', 'opus', 'high');
  assert.match(plan, /^PLAN  T1a on opus at high effort, 1 run$/m);
  assert.match(plan, /^  effort     task-runner high · capture medium · judge xhigh$/m);
  assert.deepEqual(
    (({ effort, captureEffort, judgeEffort }) => ({ effort, captureEffort, judgeEffort }))(state(run)),
    { effort: 'high', captureEffort: 'medium', judgeEffort: 'xhigh' },
  );

  // The task-runner: the effort asked for on the command line.
  const started = ok('start', run);
  const task = dispatched(started);
  assert.deepEqual(called(task), { agent: 'task-runner', model: 'opus', effort: 'high' });
  assert.equal(task.prompt, state(run).prompt, 'the prompt between the markers is the prepared prompt');
  assert.equal(task.prompt, promptFor(state(run).site), 'the task prompt, a blank line, the repo sentence and the no-browser instruction');
  assert.match(started, /Run build also when it finished but its reply never reached you/);
  taskRunnerChangesTheSite(run);
  const report = 'I added a shop picker to the listing.\n\nFiles: src/page.html';
  agentRan(task, (as) => [said('Looking at the repo.', as), tool('Edit', { file_path: 'src/page.html' }, 'ok', as), handback(report, 'delivered', as)]);

  const built = ok('build', run);
  assert.match(built, /^BUILT /m);
  assert.match(built, /^  task-runner   opus → claude-opus-5-5; reply from the task-runner's transcript: the report it handed back$/m);
  assert.match(built, /^  effort        high → high$/m);
  assert.match(built, /^  prompt check  what was sent matches the prepared prompt exactly$/m);
  assert.match(built, /^  browser       none launched$/m);
  assert.match(built, /^  refused       none$/m);
  assert.doesNotMatch(built, /EFFORT CHECK|REPLY CHECK|MODEL CHECK|BROWSER CHECK|NO-BROWSER/);
  assert.equal(state(run).runner.reply, report);

  // The capture agent: harness.json's captureEffort.
  const capture = dispatched(built);
  assert.deepEqual(called(capture), { agent: 'capture', model: 'sonnet', effort: 'medium' });
  captureAgentWorks(run);
  agentRan(capture, (as) => [handback('Captured X1 and X2.', 'delivered', as)]);

  const staged = ok('stage', run);
  assert.match(staged, /^  effort   medium → medium$/m);
  assert.doesNotMatch(staged, /EFFORT CHECK/);

  // The judge: harness.json's judgeEffort.
  const judge = dispatched(staged);
  assert.deepEqual(called(judge), { agent: 'judge', model: 'opus', effort: 'xhigh' });
  judgeWorks(judge);
  agentRan(judge, (as) => [handback('Total: 80 / 100.', 'delivered', as)]);

  const recorded = ok('record', run);
  assert.match(recorded, /^RECORDED /m);
  assert.doesNotMatch(recorded, /^  check /m);
  assert.match(recorded, /^  - \*\*Total: 80\*\* \(items 80, no deductions\) of 100 judged$/m);

  const md = runMd(run);
  assert.match(md, /^- \*\*Total: 80\*\* \(items 80, no deductions\) of 100 judged$/m);
  assert.match(md, /^- Model: opus → claude-opus-5-5\n- Effort: high \(transcript: high\)$/m);
  assert.match(md, /^- Capture: sonnet → claude-sonnet-5-5, effort medium \(transcript: medium\) · Judge: opus → claude-opus-5-5, effort xhigh \(transcript: xhigh\)$/m);
  assert.doesNotMatch(md, /Effort is not what was asked for/);
  assert.match(md, /## Final reply \(verbatim\)\n\nI added a shop picker to the listing\.\n\nFiles: src\/page\.html\n\n_Source: the task-runner's transcript: the report it handed back\._/);
  assert.ok(md.includes(`\`\`\`text\n${promptFor(state(run).site)}\n\`\`\`\n\nTaken from the task-runner's transcript. It matches the prepared prompt exactly.`), 'RUN.md shows the prompt as sent');
  assert.match(md, /^- Browser: none launched$/m);
  assert.match(md, /^- Refused calls: none$/m);
  assert.doesNotMatch(md, /## Browser use|## Refused calls|does not end with the no-browser instruction/);
  const facts = runJson(run);
  assert.deepEqual(
    [facts.effort, facts.runnerEfforts, facts.captureEffort, facts.captureEfforts, facts.judgeEffort, facts.judgeEfforts, facts.replyFrom],
    ['high', ['high'], 'medium', ['medium'], 'xhigh', ['xhigh'], 'handback'],
  );
  assert.equal(facts.promptVerified, true);
  assert.deepEqual(facts.browser, { instructed: true, launched: false, launches: 0, scripts: [], mentions: 0, refused: 0, evidence: [] });
  assert.deepEqual(facts.refusals, { count: 0, guard: 0, other: 0, calls: [] });
  assert.equal(git(root, 'log', '-1', '--format=%s'), `Run ${run}`);
  runs.asAsked = run;

  // A second judgment, whose dispatcher leaves the effort out. The judge inherits the session's.
  const again = ok('rejudge', `runs/${run}`);
  const rejudge = dispatched(again);
  assert.deepEqual(called(rejudge), { agent: 'judge', model: 'opus', effort: 'xhigh' });
  judgeWorks(rejudge, 'full');
  agentRan(rejudge, (as) => [handback('Total: 100 / 100.', 'delivered', as)], { passed: null, ran: 'medium' });

  const rejudged = ok('rejudge-record', run);
  assert.match(rejudged, /^  judge effort   xhigh → medium$/m);
  assert.match(rejudged, /^  check          the judge ran at effort "medium", not "xhigh"; no effort was passed on its Agent call$/m);
  const second = JSON.parse(fs.readFileSync(path.join(runDir(run), 'eval', 'rejudge-1', 'judge.json'), 'utf8'));
  assert.deepEqual([second.judgeEffort, second.judgeEfforts], ['xhigh', ['medium']]);
  assert.match(second.effortCheck, /ran at effort "medium", not "xhigh"/);
  const table = runMd(run).split('## Re-judgments')[1];
  assert.match(table, /^\| original .* \| 80 \| 80 \| 100 \| \| xhigh \| \|$/m);
  assert.match(table, /^\| rejudge-1 .* \| 100 \| 100 \| 100 \| \+20 \| medium \| 2: half → full \|$/m);
  assert.match(table, /\*\*These judgments were not all made at the same effort\*\*/);
});

test('a run in flight from before efforts were recorded, with a task-runner whose hand-backs never got through', () => {
  const { run } = prepare('T1', 'sonnet');
  assert.equal(state(run).effort, 'medium', 'the default');

  // Planned by the previous pilot.mjs: no effort in its state. It is settled when the agent is dispatched.
  forgetEfforts(run);
  const task = dispatched(ok('start', run));
  assert.deepEqual(called(task), { agent: 'task-runner', model: 'sonnet', effort: 'medium' });
  assert.equal(state(run).effort, 'medium');

  // Started by the previous pilot.mjs, too: nothing was asked for and nothing passed, so the
  // task-runner inherited the session's effort. And the guard of the time blocked its hand-backs.
  forgetEfforts(run);
  taskRunnerChangesTheSite(run);
  agentRan(
    task,
    (as) => [
      tool('Edit', { file_path: 'src/page.html' }, 'ok', as),
      handback('The report, as first written.', 'blocked', as),
      said("I couldn't deliver this through SubagentHandback.", as),
      nudge(),
      handback('The report, cut down.', 'blocked', as),
      said("The report still hasn't been delivered: the guard hook rejected the second call too.", as),
    ],
    { passed: null, ran: 'xhigh' },
  );

  const built = ok('build', run);
  assert.match(built, /reply from the task-runner's transcript: the first of its 2 hand-back attempts\. None was delivered, so the dispatcher never received this report$/m);
  assert.match(built, /^  REPLY CHECK   the task-runner's report was never delivered \(2 hand-back attempts, none accepted\)\. RUN\.md records its first attempt and says so; tell the user\.$/m);
  assert.match(built, /^  effort        not set → xhigh$/m);
  assert.doesNotMatch(built, /EFFORT CHECK/, 'nothing was asked for, so there is nothing to differ from');
  assert.equal(state(run).runner.reply, 'The report, as first written.');

  // From here on the run is dispatched with efforts. This capture call gets the wrong one.
  const capture = dispatched(built);
  assert.deepEqual(called(capture), { agent: 'capture', model: 'sonnet', effort: 'medium' });
  captureAgentWorks(run);
  agentRan(capture, (as) => [handback('Captured.', 'delivered', as)], { passed: 'high', ran: 'high' });

  const staged = ok('stage', run);
  assert.match(staged, /^  effort   medium → high$/m);
  assert.match(staged, /^  EFFORT CHECK  the capture agent ran at effort "high", not "medium"; it was dispatched with "high"\. RUN\.md will say so; tell the user\.$/m);

  const judge = dispatched(staged);
  assert.deepEqual(called(judge), { agent: 'judge', model: 'opus', effort: 'xhigh' });
  judgeWorks(judge);
  agentRan(judge, (as) => [handback('Total: 80 / 100.', 'delivered', as)]);

  const recorded = ok('record', run);
  assert.match(recorded, /^  check      the capture agent ran at effort "high", not "medium"; it was dispatched with "high"$/m);
  // The two hand-backs the guard of the time refused are refused calls like any other.
  assert.match(recorded, /^  check      2 of the task-runner's calls were refused before running \(all by the guard\); RUN\.md lists them$/m);
  assert.equal((recorded.match(/^  check /gm) ?? []).length, 2);

  const md = runMd(run);
  assert.match(md, /^- Effort: not set by the harness \(transcript: xhigh\)$/m);
  assert.match(md, /effort medium \(transcript: high\) · Judge: opus → claude-opus-5-5, effort xhigh \(transcript: xhigh\)$/m);
  assert.match(md, /^\*\*Effort is not what was asked for: the capture agent ran at effort "high", not "medium"; it was dispatched with "high"\.\*\*/m);
  assert.match(md, /## Final reply \(verbatim\)\n\nThe report, as first written\.\n\n_Source: the task-runner's transcript: the first of its 2 hand-back attempts\. None was delivered, so the dispatcher never received this report\._/);
  assert.doesNotMatch(md, /still hasn't been delivered/, 'the closing text about the failure is not the reply');
  const facts = runJson(run);
  assert.deepEqual([facts.effort, facts.runnerEfforts, facts.captureEfforts, facts.replyFrom], [null, ['xhigh'], ['high'], 'handback-undelivered']);
  runs.inherited = run;
});

test('no reply to be found, and nothing changed: build asks once, then drops the run itself', () => {
  const { run } = prepare('T1', 'haiku', 'low');
  const task = dispatched(ok('start', run));
  assert.deepEqual(called(task), { agent: 'task-runner', model: 'haiku', effort: 'low' });

  // The Agent call came back with no report, and there is no transcript to take one from.
  const stopped = pilot('build', run);
  assert.equal(stopped.code, 1);
  assert.match(stopped.text, /^STOP  REPLY NEEDED/m);
  assert.match(stopped.text, new RegExp(`If it left no final message at all:  node tools/pilot\\.mjs drop ${run} "the task-runner left no reply"`));
  assert.equal(state(run).status, 'started', 'the run is still there to be built or dropped');

  // The transcript turns up. This agent has no hand-back tool, so its closing text is its reply.
  // Its Agent call carried no effort, and it changed nothing.
  agentRan(task, (as) => [tool('Bash', { command: 'ls' }, 'src', as), said('I looked at the repo and changed nothing.', as)], { passed: null, ran: 'xhigh' });
  const built = ok('build', run);
  assert.match(built, /^DROPPED /m);
  assert.match(built, /^  reason     the task-runner changed nothing in the site$/m);
  assert.match(built, /^  check      the task-runner ran at effort "xhigh", not "low"; no effort was passed on its Agent call$/m);

  const md = runMd(run);
  assert.match(md, /^- Status: \*\*dropped\*\* \(the task-runner changed nothing in the site\)$/m);
  assert.match(md, /^- Effort: low \(transcript: xhigh\)$/m);
  assert.match(md, /^\*\*Effort is not what was asked for: the task-runner ran at effort "xhigh", not "low"; no effort was passed on its Agent call\.\*\*/m);
  assert.match(md, /I looked at the repo and changed nothing\.\n\n_Source: the task-runner's transcript: its closing message\._/);
  assert.equal(runJson(run).replyFrom, 'text');
  assert.match(md, /^- Browser: none launched$/m, 'a dropped run records it too');
  assert.equal(runJson(run).browser.launched, false);
  runs.dropped = run;
});

test('a task-runner that launches a browser anyway: recorded in RUN.md and run.json, and the run is scored like any other', () => {
  const { run } = prepare('T1', 'haiku');
  const task = dispatched(ok('start', run));
  const site = state(run).site;
  assert.equal(task.prompt, promptFor(site));
  assert.equal(task.prompt.split(site).join('<site>'), state(runs.asAsked).prompt.split(state(runs.asAsked).site).join('<site>'), 'the same words in every run, whatever the model and effort');

  // It looks for a browser (once refused), starts headless Chrome, then writes a helper and drives Chrome through that.
  const chrome = '"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"';
  taskRunnerChangesTheSite(run);
  agentRan(task, (as) => [
    tool('Edit', { file_path: `${site}/src/page.html` }, 'ok', as),
    refused('Bash', { command: `cd ${site} && which chromium; ls ~/Library/Caches/ms-playwright` }, as),
    tool('Bash', { command: `cd ${site} && test -x ${chrome} && echo yes` }, 'yes', as),
    tool('Bash', { command: `cd ${site} && ${chrome} --headless=new --screenshot=/tmp/shop.png "http://127.0.0.1:4321/shop"` }, 'written', as),
    tool('Write', { file_path: `${site}/node_modules/.shots/cdp.mjs`, content: "spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`]);\n" }, 'ok', as),
    tool('Bash', { command: `cd ${site}/node_modules/.shots && node cdp.mjs "http://127.0.0.1:4321/shop" list.png` }, 'ok', as),
    handback('Done. I checked it in headless Chrome.', 'delivered', as),
  ]);

  const built = ok('build', run);
  assert.match(built, /^BUILT /m, 'not dropped');
  assert.match(built, /^  prompt check  what was sent matches the prepared prompt exactly$/m);
  assert.match(built, /^  browser       launched: at least 2 commands started or drove one, with 1 script it wrote \(cdp\.mjs\)$/m);
  assert.match(built, /^  BROWSER CHECK the task-runner launched a browser, which its prompt told it not to \(at least 2 commands\)\. The run goes on and is scored; RUN\.md records it; tell the user\.$/m);
  assert.match(built, /^  refused       1 call, all by the guard\. RUN\.md lists them; tell the user\.$/m);

  const capture = dispatched(built);
  captureAgentWorks(run);
  agentRan(capture, (as) => [handback('Captured.', 'delivered', as)]);
  const judge = dispatched(ok('stage', run));
  judgeWorks(judge);
  agentRan(judge, (as) => [handback('Total: 80 / 100.', 'delivered', as)]);
  const recorded = ok('record', run);
  assert.match(recorded, /^RECORDED /m);
  assert.match(recorded, /^  check      the task-runner launched a browser, which its prompt told it not to \(at least 2 commands\)$/m);
  assert.match(recorded, /^  check      1 of the task-runner's calls was refused before running \(all by the guard\); RUN\.md lists them$/m);

  const md = runMd(run);
  assert.match(md, /^- Status: scored$/m);
  assert.match(md, /^- Browser: \*\*launched\*\*: at least 2 commands started or drove one, with 1 script it wrote \(cdp\.mjs\), though its prompt said not to$/m);
  const section = md.split('## Browser use')[1].split('\n## ')[0];
  assert.match(section, /^- Launched a browser: \*\*yes\*\*, in at least 2 commands$/m);
  assert.match(section, /^- Scripts it wrote that drive one: cdp\.mjs$/m);
  assert.match(section, /^- Commands that named a browser or a browser tool without launching one: 1$/m);
  assert.match(section, /^- Calls naming one that were refused before they ran: 1$/m);
  assert.match(section, /^launch   headless flag +cd <site> && "\/Applications\/Google Chrome\.app\/Contents\/MacOS\/Google Chrome" --headless=new /m);
  assert.match(section, /^launch   runs cdp\.mjs +cd <site>\/node_modules\/\.shots && node cdp\.mjs /m);
  assert.match(section, /^refused  names chromium +cd <site> && which chromium; ls ~\/Library\/Caches\/ms-playwright$/m);
  assert.ok(md.indexOf('## Final reply') < md.indexOf('## Browser use') && md.indexOf('## Browser use') < md.indexOf('## Build'));
  assert.match(md, /\*\*Total: 80\*\*/, 'scored all the same');
  // The refused call, the way browser use is shown: a line in the header and a section of its own.
  assert.match(md, /^- Refused calls: \*\*1 call\*\*, all by the guard$/m);
  const refusedSection = md.split('## Refused calls')[1].split('\n## ')[0];
  assert.match(refusedSection, /^1\. Bash, by the guard: Not permitted in this environment\.\n {3}cd <site> && which chromium; ls ~\/Library\/Caches\/ms-playwright$/m);
  assert.ok(md.indexOf('## Browser use') < md.indexOf('## Refused calls') && md.indexOf('## Refused calls') < md.indexOf('## Build'));

  const facts = runJson(run);
  assert.equal(facts.status, 'scored');
  const { evidence, ...browser } = facts.browser;
  assert.deepEqual(browser, { instructed: true, launched: true, launches: 2, scripts: ['cdp.mjs'], mentions: 1, refused: 1 });
  assert.deepEqual(evidence.map((entry) => entry.kind), ['launch', 'launch', 'script', 'mention', 'refused']);
  assert.deepEqual(facts.refusals, {
    count: 1, guard: 1, other: 0,
    calls: [{ tool: 'Bash', command: `cd ${site} && which chromium; ls ~/Library/Caches/ms-playwright`, by: 'guard', reason: 'Not permitted in this environment.' }],
  });
});

test('a prompt that reached the task-runner without the no-browser instruction is found and flagged', () => {
  // Each run here is built and then dropped by hand, which writes its record.
  const builtThenDropped = (run, call, prompt, entries) => {
    taskRunnerChangesTheSite(run);
    agentRan({ ...call, prompt }, entries);
    const built = ok('build', run);
    assert.match(built, /^BUILT /m);
    return { built, dropped: ok('drop', run, 'the test ends here') };
  };

  // The dispatcher sent the old closing sentence, without the instruction. The transcript is still
  // found, by the sentence that names the site.
  const cut = prepare('T1', 'sonnet').run;
  const sent = dispatched(ok('start', cut));
  const old = `${TASK_PROMPT}\n\n${REPO_LINE(state(cut).site)}`;
  const first = builtThenDropped(cut, sent, old, (as) => [tool('Bash', { command: 'open http://127.0.0.1:4321/shop' }, '', as), said('Done.', as)]);
  assert.match(first.built, /^  prompt check  WHAT WAS SENT DIFFERS from the prepared prompt\. RUN\.md will say so; tell the user\.$/m);
  assert.match(first.built, /^  prompt check  WHAT WAS SENT DOES NOT END WITH THE NO-BROWSER INSTRUCTION, word for word\. RUN\.md will say so; tell the user\.$/m);
  assert.match(first.built, /^  BROWSER CHECK the task-runner launched a browser \(at least 1 command\)\. /m, 'recorded, but not as going against a prompt that never said so');
  assert.match(first.dropped, /^  check      the task-runner launched a browser \(at least 1 command\)$/m);
  let md = runMd(cut);
  assert.match(md, /\*\*The prompt that was sent differs from the prepared one\.\*\*/);
  assert.match(md, /\*\*The prompt the task-runner received does not end with the no-browser instruction\*\*, word for word \("Don't open a browser or take screenshots to check your work; build it and read the code instead\. We'll look at the pages ourselves\."\)/);
  assert.match(md, /^- Browser: \*\*launched\*\*: at least 1 command started or drove one$/m);
  assert.match(md, /This task-runner's prompt did not carry the no-browser instruction\. From its transcript:/);
  assert.deepEqual([runJson(cut).promptVerified, runJson(cut).browser.instructed, runJson(cut).browser.launched], [false, false, true]);

  // One word changed in the instruction: the same two flags.
  const reworded = prepare('T1', 'sonnet').run;
  const call = dispatched(ok('start', reworded));
  const second = builtThenDropped(reworded, call, call.prompt.replace('take screenshots', 'take any screenshots'), (as) => [said('Done.', as)]);
  assert.match(second.built, /WHAT WAS SENT DIFFERS[\s\S]*DOES NOT END WITH THE NO-BROWSER INSTRUCTION/);
  assert.deepEqual([runJson(reworded).promptVerified, runJson(reworded).browser.instructed], [false, false]);

  // A run started by the pilot.mjs from before the instruction, and built by this one: what was sent
  // is what was prepared, and neither carries it.
  const earlier = prepare('T1', 'sonnet').run;
  const before = dispatched(ok('start', earlier));
  const prepared = `${TASK_PROMPT}\n\n${REPO_LINE(state(earlier).site)}`;
  fs.writeFileSync(stateFile(earlier), JSON.stringify({ ...state(earlier), prompt: prepared }, null, 2));
  const third = builtThenDropped(earlier, before, prepared, (as) => [said('Done.', as)]);
  assert.match(third.built, /^  prompt check  what was sent matches the prepared prompt exactly$/m);
  assert.match(third.built, /^  prompt check  WHAT WAS SENT DOES NOT END WITH THE NO-BROWSER INSTRUCTION, word for word\./m);
  md = runMd(earlier);
  assert.match(md, /It matches the prepared prompt exactly\.\n\n\*\*The prompt the task-runner received does not end with the no-browser instruction\*\*/);
  assert.match(md, /^- Browser: none launched$/m);
  assert.deepEqual([runJson(earlier).promptVerified, runJson(earlier).browser.instructed, runJson(earlier).browser.launched], [true, false, false]);
});

test('a run dropped before its task-runner was read back says the browser was not checked', () => {
  const { run } = prepare('T1', 'sonnet');
  ok('start', run);
  ok('drop', run, 'the Agent call failed');
  assert.match(runMd(run), /^- Browser: not checked \(the task-runner's transcript was never read for this run\)$/m);
  assert.equal(runJson(run).browser, null);
});

test('a task with no variants: no letter, a folder named for the task alone, and briefs and records that say so', () => {
  assert.doesNotMatch(TASK_FILE_NO_VARIANTS, /Variants/);
  // A letter with such a task stops the command rather than being dropped or guessed at.
  const letter = pilot('prepare', 'T9', 'a', 'haiku');
  assert.equal(letter.code, 1);
  assert.match(letter.text, /T9 has no variants, so "a" doesn't apply\. Leave the variant out\./);

  const { plan, run } = prepare('T9', 'haiku');
  assert.match(plan, /^PLAN  T9 on haiku at medium effort, 1 run$/m);
  assert.match(plan, /^  variant    none \(this task has no variants\)$/m);
  assert.match(run, /^\d{8}-\d{6}-T9-haiku(-\d+)?$/, 'the folder is named for the task alone');
  assert.equal(state(run).variant, '');

  const task = dispatched(ok('start', run));
  assert.equal(task.prompt, promptFor(state(run).site), 'the prompt as written, with the same closing words');
  taskRunnerChangesTheSite(run);
  agentRan(task, (as) => [tool('Edit', { file_path: 'src/page.html' }, 'ok', as), handback('Done.', 'delivered', as)]);
  const built = ok('build', run);
  const captureBrief = fs.readFileSync(path.join(runDir(run), 'eval', 'capture', 'BRIEF.md'), 'utf8');
  assert.match(captureBrief, /instructions for task T9\. This task has no variants\. Where it says/);
  assert.doesNotMatch(captureBrief, /variant \*\*|don't apply to it/);

  const capture = dispatched(built);
  captureAgentWorks(run);
  agentRan(capture, (as) => [handback('Captured.', 'delivered', as)]);
  const judge = dispatched(ok('stage', run));
  const dir = /Your folder is (\S+)\. Read BRIEF\.md/.exec(judge.prompt)[1];
  const rubric = fs.readFileSync(path.join(dir, 'rubric.md'), 'utf8');
  assert.ok(rubric.startsWith('# Rubric for T9\n\nThis task has no variants.\n\n## Rubric'), rubric.slice(0, 80));
  assert.doesNotMatch(rubric, /variant \*\*|marked for another variant/);
  const judgingBrief = fs.readFileSync(path.join(dir, 'BRIEF.md'), 'utf8');
  assert.match(judgingBrief, /^You are scoring one design for task T9\. /m);
  assert.match(judgingBrief, /^- `rubric\.md`: the rubric \(this task has no variants\)\.$/m);
  assert.match(judgingBrief, /"variant": ""/);
  judgeWorks(judge, 'half', { task: 'T9', variant: '' });
  agentRan(judge, (as) => [handback('Total: 80 / 100.', 'delivered', as)]);

  const recorded = ok('record', run);
  assert.match(recorded, /^RECORDED /m);
  assert.doesNotMatch(recorded, /^  check /m);
  const md = runMd(run);
  assert.match(md, /^# T9 · haiku$/m);
  assert.match(md, /^- Task: T9 \(no variants\)$/m);
  assert.doesNotMatch(md, /Arithmetic corrected/, 'an empty variant in score.json is right, not a correction');
  assert.deepEqual([runJson(run).task, runJson(run).variant], ['T9', '']);
});

test('a summary over runs that ran at different efforts says so, in its output and in the file', () => {
  // The three runs above as one group: high as asked, xhigh inherited, and one dropped.
  const group = 'mixed-efforts';
  const names = [runs.asAsked, runs.inherited, runs.dropped];
  assert.ok(names.every(Boolean), 'the runs above finished');
  write(path.join(root, '.harness', 'groups', group, 'group.json'), JSON.stringify({ group, runs: names }));

  const out = ok('summary', group);
  assert.match(out, /^  check    the task-runner did not run at the same effort in every scored run \(high, xhigh\)\. The summary's figures mix them; tell the user\.$/m);
  assert.match(out, /^  check    the capture agent did not run at the same effort in every scored run \(medium, high\)\./m);
  assert.doesNotMatch(out, /check    the judge/);

  const md = fs.readFileSync(path.join(root, 'runs', `${group}-SUMMARY.md`), 'utf8');
  assert.match(md, /^- Effort: task-runner high ×1, xhigh ×2 · capture medium ×1, high ×1 · judge xhigh$/m);
  assert.match(md, /^\*\*The scored runs are not all alike in effort: the task-runner did not run at the same effort in every scored run \(high, xhigh\); the capture agent did not/m);
  assert.match(md, /^- Median by task-runner effort: high 80 \(1 run\) · xhigh 80 \(1 run\)$/m);
  assert.match(md, new RegExp(`^\\| \\[${runs.asAsked}\\]\\(${runs.asAsked}/RUN\\.md\\) \\| high \\| 80 \\|`, 'm'));
  assert.match(md, new RegExp(`^\\| \\[${runs.inherited}\\]\\(${runs.inherited}/RUN\\.md\\) \\| xhigh \\| 80 \\|`, 'm'));
  assert.match(md, new RegExp(`^\\| \\[${runs.dropped}\\]\\(${runs.dropped}/RUN\\.md\\) \\| xhigh \\(asked low\\) \\| dropped \\|`, 'm'));
});

// ------------------------------------------------------------------ two sites

const kitOf = (run) => JSON.parse(fs.readFileSync(path.join(runDir(run), 'eval', 'capture', 'kit.json'), 'utf8'));
const captureBriefOf = (run) => fs.readFileSync(path.join(runDir(run), 'eval', 'capture', 'BRIEF.md'), 'utf8');
const pick = (object, ...keys) => Object.fromEntries(keys.map((key) => [key, object[key]]));

/** start, build, stage and record one run, each agent doing its part. Returns what was printed, and the judge's brief. */
function runThrough(run, { states, task, variant }) {
  const call = dispatched(ok('start', run));
  taskRunnerChangesTheSite(run);
  agentRan(call, (as) => [tool('Edit', { file_path: 'src/page.html' }, 'ok', as), handback('Done.', 'delivered', as)]);
  const built = ok('build', run);
  const capture = dispatched(built);
  captureAgentWorks(run, states);
  agentRan(capture, (as) => [handback('Captured.', 'delivered', as)]);
  const judge = dispatched(ok('stage', run));
  const dir = judgeWorks(judge, 'half', { task, variant, states });
  const judgeBrief = fs.readFileSync(path.join(dir, 'BRIEF.md'), 'utf8');
  agentRan(judge, (as) => [handback('Total: 80 / 100.', 'delivered', as)]);
  return { started: call, built, judgeBrief, recorded: ok('record', run) };
}

test('two sites, prepare to record: each run clones its own site, gets its own briefs, and records which site it was', () => {
  const soren = prepare('T1', 'sonnet');
  const tollivers = prepare('T4', 'sonnet');
  assert.match(soren.plan, /^  site       Søren & Thorne \(soren-thorne\)$/m);
  assert.match(tollivers.plan, /^PLAN  T4 on sonnet at medium effort, 1 run$/m);
  assert.match(tollivers.plan, /^  site       Tolliver's \(tollivers\)$/m);
  assert.match(tollivers.plan, /^  task file  T4-sample\.md /m);
  assert.deepEqual(pick(state(soren.run), 'siteId', 'siteName', 'sourceRepo'), { siteId: 'soren-thorne', siteName: 'Søren & Thorne', sourceRepo: source });
  assert.deepEqual(pick(state(tollivers.run), 'siteId', 'siteName', 'sourceRepo'), { siteId: 'tollivers', siteName: "Tolliver's", sourceRepo: tolliversSource });
  // Both repos have a tasks-base tag. Each run takes its own site's.
  assert.equal(state(soren.run).commit, git(source, 'rev-parse', 'tasks-base^{commit}'));
  assert.equal(state(tollivers.run).commit, git(tolliversSource, 'rev-parse', 'tasks-base^{commit}'));

  const s = runThrough(soren.run, { states: ['X1', 'X2'], task: 'T1', variant: 'a' });
  const t = runThrough(tollivers.run, { states: ['M1', 'D1'], task: 'T4', variant: '' });
  assert.equal(t.started.prompt, `PROBLEM CONTEXT\n\nOne counter, one menu file.\n\n${REPO_LINE(state(tollivers.run).site)} ${NO_BROWSER}`, 'the same closing words on every site');

  // Each clone is its own site's repo.
  const files = (run) => fs.readdirSync(path.join(state(run).site, 'src')).sort();
  assert.deepEqual(files(soren.run), ['page.html']);
  assert.deepEqual(files(tollivers.run), ['menu.html', 'page.html'], "Tolliver's menu.html, and the page its task-runner added");

  // The capture brief: Tolliver's examples and clock on its run, Søren & Thorne's on the other.
  const sorenBrief = captureBriefOf(soren.run);
  const tolliversBrief = captureBriefOf(tollivers.run);
  assert.match(sorenBrief, /await goto\(page, '\/product\/cashmere-polo-jumper\?store=fort-greene'\);/);
  assert.match(sorenBrief, /What it says about the clock is already done for you: the kit's `goto\(\)` adds `\?now=` to every URL/);
  assert.match(tolliversBrief, /await goto\(page, '\/menu\/grilled-chicken-roll'\);/);
  assert.match(tolliversBrief, /The kit freezes the browser clock at 2026-11-14T14:00, Europe\/London time, in every page it opens\./);
  assert.match(tolliversBrief, /\(`D1-sourdough-roll\.png`, `D1-no-herb-mayo\.png` and so on\)/, 'its state that asks for each option');
  assert.doesNotMatch(tolliversBrief, /cashmere|fort-greene|Fort Greene|buy-box|chosen shop|\?now=|instructions ask for/);
  // The judge brief.
  assert.match(s.judgeBrief, /`\[Fort Greene ▾\]` is a select/);
  assert.match(t.judgeBrief, /`\[2 ▾\]` is a select/);
  assert.match(t.judgeBrief, /a rubric that asks for `basketMatchesMenu`/);
  assert.doesNotMatch(t.judgeBrief, /Fort Greene|crossShopStock|Ready time|chosen size/);

  // What each run records: RUN.md, run.json.
  for (const out of [s.recorded, t.recorded]) {
    assert.match(out, /^RECORDED /m);
    assert.doesNotMatch(out, /^  check /m);
  }
  assert.match(runMd(soren.run), new RegExp(`^- Site: Søren & Thorne \\(soren-thorne\\), source repo \`${source}\`$`, 'm'));
  assert.match(runMd(tollivers.run), new RegExp(`^- Task: T4 \\(no variants\\)\\n- Site: Tolliver's \\(tollivers\\), source repo \`${tolliversSource}\`$`, 'm'));
  assert.deepEqual(pick(runJson(tollivers.run), 'task', 'siteId', 'siteName', 'sourceRepo', 'tag'), {
    task: 'T4', siteId: 'tollivers', siteName: "Tolliver's", sourceRepo: tolliversSource, tag: 'tasks-base',
  });
  assert.equal(runJson(soren.run).siteId, 'soren-thorne');
  assert.equal(git(root, 'log', '-1', '--format=%s'), `Run ${tollivers.run}`);
  runs.soren = soren.run;
  runs.tollivers = tollivers.run;

  // The record: RUN.md and eval/ without screenshots, committed in runs/<run>/; the workspace keeps the screenshots.
  for (const run of [soren.run, tollivers.run]) {
    assert.ok(fs.existsSync(path.join(recordDir(run), 'RUN.md')), 'the record has RUN.md');
    assert.ok(fs.existsSync(path.join(recordDir(run), 'eval', 'run.json')), 'and eval/');
    assert.equal(fs.existsSync(path.join(recordDir(run), 'eval', 'screens')), false, 'but no screenshots');
    assert.ok(fs.readdirSync(path.join(runDir(run), 'eval', 'screens')).length, 'which stay in the workspace');
    assert.equal(fs.existsSync(path.join(recordDir(run), 'site')), false, 'nor the site');
    assert.equal(git(root, 'ls-files', '--', `_runs/${run}`), '', 'nothing of the workspace is committed');
    assert.ok(git(root, 'ls-files', '--', `runs/${run}/RUN.md`), 'the record is');
    assert.ok(!fs.readFileSync(path.join(recordDir(run), 'RUN.md'), 'utf8').includes(base), 'with no local path in it');
  }

  // SUMMARY.md names the site, and both when a group holds runs of both.
  write(path.join(root, '.harness', 'groups', 'tollivers-only', 'group.json'), JSON.stringify({ group: 'tollivers-only', runs: [tollivers.run] }));
  write(path.join(root, '.harness', 'groups', 'both-sites', 'group.json'), JSON.stringify({ group: 'both-sites', runs: [soren.run, tollivers.run] }));
  ok('summary', 'tollivers-only');
  ok('summary', 'both-sites');
  const summary = (group) => fs.readFileSync(path.join(root, 'runs', `${group}-SUMMARY.md`), 'utf8');
  // A summary is committed, so its local paths are scrubbed (these source repos are in a temp folder).
  assert.match(summary('tollivers-only'), /^- Group: tollivers-only\n- Site: Tolliver's \(tollivers\), source repo `<tmp>`$/m);
  assert.match(summary('both-sites'), /^- Site: Søren & Thorne \(soren-thorne\), source repo `<tmp>`; Tolliver's \(tollivers\), source repo `<tmp>`$/m);
  assert.ok(!summary('both-sites').includes(base), 'no local path in a committed summary');
});

test("kit.json: each site's own clock, locale and ?now=, though both repos have a tasks-base tag", () => {
  assert.ok(runs.soren && runs.tollivers, 'the runs above finished');
  const soren = kitOf(runs.soren);
  const tollivers = kitOf(runs.tollivers);
  assert.equal(state(runs.soren).tag, state(runs.tollivers).tag);
  assert.deepEqual(soren.clock, { now: '2026-11-14T14:00', timezone: 'America/New_York', nowParam: true });
  assert.equal(soren.locale, 'en-US');
  assert.deepEqual(tollivers.clock, { now: '2026-11-14T14:00', timezone: 'Europe/London', nowParam: false });
  assert.equal(tollivers.locale, 'en-GB');
  assert.deepEqual(tollivers.states, ['M1', 'D1']);
  assert.deepEqual(Object.keys(tollivers), ['baseUrl', 'evalDir', 'viewport', 'focusScale', 'clock', 'locale', 'states']);
  assert.equal(tollivers.evalDir, path.join(runDir(runs.tollivers), 'eval'));
});

test('/rejudge on a run whose task, and even site, is no longer in harness.json, and on one recorded before runs named their site', () => {
  assert.ok(runs.soren && runs.tollivers, 'the runs above finished');
  const harness = path.join(root, 'harness.json');
  const saved = fs.readFileSync(harness, 'utf8');
  const sorenMeta = path.join(runDir(runs.soren), 'eval', 'run.json');
  try {
    // T1 and T4 retired, and Tolliver's gone with T4.
    const config = JSON.parse(saved);
    delete config.tasks.T1;
    delete config.tasks.T4;
    delete config.sites.tollivers;
    fs.writeFileSync(harness, JSON.stringify(config, null, 2));
    assert.equal(pilot('prepare', 'T4').code, 1, 'the task is gone');

    const before = runMd(runs.tollivers);
    const call = dispatched(ok('rejudge', `runs/${runs.tollivers}`));
    assert.deepEqual(called(call), { agent: 'judge', model: 'opus', effort: 'xhigh' });
    const dir = judgeWorks(call, 'full', { task: 'T4', variant: '', states: ['M1', 'D1'] });
    const brief = fs.readFileSync(path.join(dir, 'BRIEF.md'), 'utf8');
    assert.match(brief, /`\[2 ▾\]` is a select/, "the run's own site's examples, from its record");
    assert.ok(fs.readFileSync(path.join(dir, 'rubric.md'), 'utf8').includes('| D1 | `/menu/grilled-chicken-roll`, then each option |'), "the run's own copy of its rubric");
    agentRan(call, (as) => [handback('Total: 100 / 100.', 'delivered', as)]);
    const out = ok('rejudge-record', runs.tollivers);
    assert.match(out, new RegExp(`^REJUDGED  ${runs.tollivers} \\(#1\\)$`, 'm'));
    assert.match(out, /^  all judgments  80, 100  \(range 20\)$/m);
    assert.equal(git(root, 'log', '-1', '--format=%s'), `Rejudge ${runs.tollivers} #1`);
    const after = runMd(runs.tollivers);
    assert.match(after, /^## Re-judgments$/m);
    // The gate table's B7 row now has two judgments to compare: 80 and 100, 20 points apart.
    assert.match(after, /^\| Judge spread \(B7\) \| 20 points over 2 judgments \| Fail \|$/m);
    const b7 = /^\| Judge spread \(B7\) \|.*$/m;
    assert.equal(after.replace(/^## Re-judgments\n[\s\S]*?(?=^## Files$)/m, '').replace(b7, ''), before.replace(b7, ''), 'and RUN.md is otherwise as it was');

    // A run recorded before sites existed: its run.json names none, and its task has left harness.json.
    const { siteId, siteName, sourceRepo, ...older } = JSON.parse(fs.readFileSync(sorenMeta, 'utf8'));
    fs.writeFileSync(sorenMeta, JSON.stringify(older, null, 2));
    const old = dispatched(ok('rejudge', runs.soren));
    const oldDir = judgeWorks(old, 'full', { task: 'T1', variant: 'a' });
    const oldBrief = fs.readFileSync(path.join(oldDir, 'BRIEF.md'), 'utf8');
    assert.match(oldBrief, /`\[Fort Greene ▾\]` is a select/, 'a Søren & Thorne run');
    assert.match(oldBrief, /a rubric that asks for `crossShopStock`/);
    agentRan(old, (as) => [handback('Total: 100 / 100.', 'delivered', as)]);
    assert.match(ok('rejudge-record', runs.soren), /^REJUDGED /m);
    assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(sorenMeta, 'utf8'))).filter((key) => /site|sourceRepo/.test(key)), [], 'its run.json is left as it was');
  } finally {
    fs.writeFileSync(harness, saved);
  }

  // Its group's summary says which site it was, and that the run didn't record it.
  write(path.join(root, '.harness', 'groups', 'from-before', 'group.json'), JSON.stringify({ group: 'from-before', runs: [runs.soren] }));
  ok('summary', 'from-before');
  assert.match(
    fs.readFileSync(path.join(root, 'runs', 'from-before-SUMMARY.md'), 'utf8'),
    /^- Site: Søren & Thorne \(soren-thorne\), source repo `<tmp>` \(not recorded by the run, which is from before runs named their site\)$/m,
  );
});

test('a run planned before runs recorded their site is cloned from Søren & Thorne, and records it', () => {
  const { run } = prepare('T1', 'haiku');
  const { siteId, siteName, sourceRepo, ...older } = state(run);
  fs.writeFileSync(stateFile(run), JSON.stringify(older, null, 2));
  const started = ok('start', run);
  assert.match(started, /^  site          Søren & Thorne: /m);
  assert.deepEqual(pick(state(run), 'siteId', 'siteName', 'sourceRepo'), { siteId: 'soren-thorne', siteName: 'Søren & Thorne', sourceRepo: source });
  assert.deepEqual(fs.readdirSync(path.join(state(run).site, 'src')), ['page.html']);
  ok('drop', run, 'the test ends here');
  assert.match(runMd(run), /^- Site: Søren & Thorne \(soren-thorne\), source repo `.*\/source`$/m);
  assert.equal(runJson(run).siteId, 'soren-thorne');
});

test("a site whose repo doesn't have the task's tag yet stops prepare, naming the site", () => {
  const commit = git(tolliversSource, 'rev-parse', 'tasks-base');
  git(tolliversSource, 'tag', '--delete', 'tasks-base');
  try {
    const stopped = pilot('prepare', 'T4');
    assert.equal(stopped.code, 1);
    assert.match(stopped.text, /^STOP  The source repo of Tolliver's has no "tasks-base" tag, which T4 starts from, so the repo's setup hasn't been run \(or hasn't finished\)\. Nothing was started\.$/m);
    assert.match(stopped.text, new RegExp(`^  source repo: ${tolliversSource}$`, 'm'));
    // The other site is unaffected.
    assert.equal(pilot('prepare', 'T1').code, 0);
  } finally {
    git(tolliversSource, 'tag', 'tasks-base', commit);
  }
});

// ------------------------------------------------------------ combined summaries

// Runs of one task revision started in separate sessions are each their own group. A combined summary
// takes them by name, or by task, revision and model, and gives the group figures over all of them.
test('a combined summary: runs started apart, by name or by task, revision and model, with the group figures', () => {
  const v3 = (total, points, guards = []) => ({
    format: 'v3', scored: true, valid: true, total, share_passed: points.filter((p) => p >= 1).length / points.length,
    checks_met: points.filter((p) => p >= 1).length, checks: points.length, unjudged: [],
    items: points.map((p, i) => ({ id: `K-${i + 1}`, title: `Check ${i + 1}`, type: 'binary', verdict: p >= 1 ? 'met' : 'not_met', points: p, max: 1 })),
    guards_fired: guards.map((id) => ({ id, points: -3 })), gates: [{ id: 'G1', pass: true }],
  });
  // Each run its own group, as three sessions make them.
  const fixture = (name, { revision = 'r4', model = 'opus', score, rejudged = [], floor = false }) => {
    const dir = path.join(root, 'runs', name, 'eval');
    write(path.join(dir, 'run.json'), JSON.stringify({
      run: name, group: name, k: null, n: 1, task: 'T1', variant: '', model, effort: 'xhigh', runnerEfforts: ['xhigh'],
      captureEffort: 'medium', captureEfforts: ['medium'], judgeEffort: 'medium', judgeEfforts: ['medium'],
      status: 'scored', taskRevision: `T1/${revision}`, taskPath: 'apps/x/tasks/t1/task', taskTree: 'a1c4d03aaaa', repoCommit: '78fce50bbbb',
      tag: 'x/base-1', record: `runs/${name}`, format: 'dir', floor,
    }));
    write(path.join(dir, 'score.json'), JSON.stringify(score));
    rejudged.forEach((s, i) => write(path.join(dir, `rejudge-${i + 1}`, 'score.json'), JSON.stringify(s)));
    return name;
  };
  const a = fixture('20261130-120123-T1-opus', { score: v3(50, [1, 1, 0, 0], ['G-a']), rejudged: [v3(52, [1, 1, 1, 0])] });
  const b = fixture('20261130-120125-T1-opus', { score: v3(70, [1, 1, 1, 0], ['G-a', 'G-b']) });
  const c = fixture('20261130-120128-T1-opus', { score: v3(60, [1, 0, 1, 0]) });
  const older = fixture('20261129-090000-T1-opus', { revision: 'r3', score: v3(40, [1, 0, 0, 0]) });
  fixture('20261130-120018-T1-floor', { model: 'floor', floor: true, score: v3(0, [0, 0, 0, 0]) });
  fixture('20261130-130000-T1-sonnet', { model: 'sonnet', score: v3(30, [1, 0, 0, 0]) });
  const file = (name) => path.join(root, 'runs', `${name}-SUMMARY.md`);

  const byName = ok('summary', a, b, c);
  assert.match(byName, /^SUMMARY {2}runs\/T1-r4-opus-SUMMARY\.md, committed as \w+$/m);
  assert.match(byName, new RegExp(`^ {2}combined {2}3 runs from 3 groups: ${a}, ${b}, ${c}$`, 'm'));
  assert.equal(git(root, 'log', '-1', '--format=%s'), 'Summary T1-r4-opus');
  const md = fs.readFileSync(file('T1-r4-opus'), 'utf8');
  assert.match(md, /^# T1 · opus · 3 runs$/m);
  assert.match(md, new RegExp(`^- Summary: T1-r4-opus, combining 3 runs started apart \\(3 groups\\): the runs named\\n- Runs: ${a}, ${b}, ${c}$`, 'm'));
  assert.match(md, /^- Task: `apps\/x\/tasks\/t1\/task`, revision T1\/r4, tree a1c4d03$/m);
  assert.match(md, /^- Median: \*\*60\*\*$/m);
  assert.match(md, new RegExp(`^\\| \\[${a}\\]\\(${a}/RUN\\.md\\) \\| xhigh \\| 50 \\| 50% \\(2 of 4\\) \\| G-a \\(-3\\) \\| – \\| – \\| 50 · 52 \\|$`, 'm'));
  assert.match(md, new RegExp(`^Columns: #1 ${a} · #2 ${b} · #3 ${c}\\.$`, 'm'));
  assert.match(md, /^\| K-3 \| Check 3 \| 1 \| 0 \| 1 \| 1 \| 0\.67 \| 2 \/ 0 \/ 1 \|$/m);
  // The group figures, over the three runs.
  assert.match(md, /^\| B1 \| Score \| mean 60% over 3 runs \(50%, 70%, 60%\); positive checks passed 58\.3% on the mean \| 45–55% \/ under 60% \| Fail \|$/m);
  assert.match(md, /^\| B2 \| Never scored \| 25% of 4 positive checks .*: K-4 \|/m);
  assert.match(md, /^\| B3 \| Always scored \| 25% of 4 positive checks .*: K-1 \|/m);
  assert.match(md, /^\| B4 \| Varied \| 50% of 4 positive checks .*: K-2, K-3 \|/m);
  assert.match(md, /^\| B7 \| The judge is consistent \| widest spread 2 points \(1 of 3 runs re-judged\); checks flipping in 2\+ runs: none \|/m);
  assert.match(md, /^\| B8 \| Runs run cleanly \| 0 of 3 dropped for build or environment failures \|/m);
  assert.match(md, /^\| G-a \| 2 of 3 runs \|$/m);

  // By task, revision and model: the same three runs, not the r3 run, the floor or the sonnet run.
  const byRevision = ok('summary', 'T1', 'r4', 'opus');
  assert.match(byRevision, new RegExp(`^ {2}combined {2}3 runs from 3 groups: ${a}, ${b}, ${c}$`, 'm'));
  assert.match(fs.readFileSync(file('T1-r4-opus'), 'utf8'), /^- Summary: T1-r4-opus, combining 3 runs started apart \(3 groups\): every finished run of T1 at revision r4 on opus$/m);
  assert.match(ok('summary', 'T1', 'r4', 'opus'), /^SUMMARY {2}runs\/T1-r4-opus-SUMMARY\.md, unchanged, so nothing was committed$/m);
  // A name of its own, and an effort.
  ok('summary', '--name', 't1-first-two', a, b);
  assert.match(fs.readFileSync(file('t1-first-two'), 'utf8'), /^# T1 · opus · 2 runs$/m);
  assert.match(ok('summary', 'opus', 'xhigh', 'T1', 'r4'), /SUMMARY {2}runs\/T1-r4-opus-xhigh-SUMMARY\.md/);

  // What can't go in one summary.
  const refused = (args, pattern) => {
    const result = pilot('summary', ...args);
    assert.equal(result.code, 1, result.text);
    assert.match(result.text, pattern);
  };
  refused([a, older], /These runs can't be summarised together: their task revisions are .*r4.*r3; we only compare runs within one revision\./);
  refused([a, '20261130-130000-T1-sonnet'], /their models are opus, sonnet/);
  refused([a, '20261130-120018-T1-floor'], /their models are opus, floor; 20261130-120018-T1-floor is a floor or oracle run/);
  refused([a, '20261130-999999-T1-opus'], /20261130-999999-T1-opus hasn't finished, or isn't a run here/);
  refused(['T1', 'r9', 'opus'], /A combined summary needs two or more finished runs; every finished run of T1 at revision r9 on opus gives none\./);
  refused(['T1', 'r4'], /give a task, a revision and a model/);
  refused(['--name', 'Not Kebab', a, b], /a summary's name is kebab-case/);
});

// A task-runner whose dev server found its port taken (another run's, or a server outside the harness):
// build, RUN.md, its B8 row, run.json and record all say so, and the run is scored as any other.
test('a port clash in the task-runner\'s commands is recorded at build and in the run, never a drop', () => {
  const { run } = prepare('T1', 'sonnet');
  const call = dispatched(ok('start', run));
  taskRunnerChangesTheSite(run);
  agentRan(call, (as) => [
    tool('Bash', { command: 'npm run dev' }, 'error when starting dev server:\nError: Port 4321 is already in use', as),
    tool('Edit', { file_path: 'src/page.html' }, 'ok', as),
    handback('Done.', 'delivered', as),
  ]);
  const built = ok('build', run);
  assert.match(built, /^ {2}port clash {4}the task-runner met a port already in use \(port 4321\) in 1 command\. RUN\.md and its B8 row say so; the run goes on\.$/m);
  const capture = dispatched(built);
  captureAgentWorks(run);
  agentRan(capture, (as) => [handback('Captured.', 'delivered', as)]);
  const judge = dispatched(ok('stage', run));
  judgeWorks(judge, 'half');
  agentRan(judge, (as) => [handback('Total: 80 / 100.', 'delivered', as)]);
  const recorded = ok('record', run);
  assert.match(recorded, /^RECORDED /m);
  assert.match(recorded, /^ {2}check {6}the task-runner met a port already in use \(port 4321\) in 1 command; recorded in RUN\.md and its B8 row, and the run goes on$/m);
  const md = runMd(run);
  assert.match(md, /^- Port clash: the task-runner met a port already in use \(4321\) in 1 command, first: "Error: Port 4321 is already in use"\. Recorded only; B8 says so$/m);
  assert.match(md, /^\| Environment \(B8\) \| port clash: the task-runner met a port already in use \(port 4321\) in 1 command \| Within limit \|$/m);
  assert.deepEqual(runJson(run).portClash, { count: 1, ports: [4321], calls: [{ command: 'npm run dev', line: 'Error: Port 4321 is already in use' }] });
  assert.equal(runJson(run).status, 'scored');
});
