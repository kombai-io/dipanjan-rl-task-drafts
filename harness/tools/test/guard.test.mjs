// Pipes sample hook inputs into the guard and checks what it allows and blocks.
// It runs a copy of the guard inside a throwaway project, so nothing here
// depends on, or touches, real runs.  GUARD_FILE=<path> tests another copy.
//
// The project has two sites, as the real one does: Søren & Thorne (runs A and
// B) and Tolliver's (run T), each with its own task folder and source repo.
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const GUARD =
  process.env.GUARD_FILE || path.resolve(import.meta.dirname, '../../.claude/hooks/guard.py');

// Two Claude Code sessions working in the same folder at the same time.
const SESSION_A = '11111111-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const SESSION_B = '22222222-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const RUN_A = '20261109-101500-T1a-sonnet';
const RUN_B = '20261109-101500-T1a-opus';
const RUN_T = '20261111-090000-T4-sonnet'; // a run on Tolliver's

let base, root, guard, taskFile, sourceRepo, kit, tolliversTaskDir, tolliversTaskFile, tolliversRepo;
const runDir = (run) => path.join(root, 'runs', run);
const siteOf = (run) => path.join(runDir(run), 'site');
const evalOf = (run) => path.join(runDir(run), 'eval');
const judgingOf = (run) => path.join(root, 'judging', { [RUN_A]: 'ab12cd34', [RUN_B]: 'ef56ab78', [RUN_T]: '0c0ffee0' }[run]);

before(() => {
  base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'guard-test-')));
  root = path.join(base, 'project');
  const workspace = path.join(base, 'Working Repos');
  const taskDir = path.join(workspace, '_ClaudeArtifacts', 'SorenAndThorneTests');
  sourceRepo = path.join(workspace, '1. Source');
  taskFile = path.join(taskDir, 'T1-browse.md');
  kit = path.join(root, 'tools', 'capture-kit.mjs');
  // Tolliver's: its task file is in its folder before harness.json lists it, as the first one will be.
  tolliversTaskDir = path.join(workspace, '_ClaudeArtifacts', 'TolliversTests');
  tolliversTaskFile = path.join(tolliversTaskDir, 'T4-allergens.md');
  tolliversRepo = path.join(workspace, '2. Tollivers');

  // The task folder holds more than task files, as the real one does: a README, notes, a scratch folder.
  const dirs = [path.join(root, '.claude', 'hooks'), path.join(root, 'tools'), taskDir, path.join(taskDir, 'temp'), path.join(taskDir, 'ReviewerOutputs'), path.join(sourceRepo, 'src')];
  const files = [taskFile, path.join(taskDir, 'README.md'), path.join(taskDir, '00-repo-setup.md'), kit, path.join(root, 'README.md'), path.join(sourceRepo, 'src', 'page.astro')];
  dirs.push(tolliversTaskDir, path.join(tolliversRepo, 'src', 'data'), path.join(siteOf(RUN_T), 'src', 'data'), path.join(siteOf(RUN_T), 'src', 'scripts'));
  files.push(
    tolliversTaskFile, path.join(tolliversRepo, 'src', 'data', 'menu.json'),
    path.join(siteOf(RUN_T), 'src', 'data', 'menu.json'), path.join(siteOf(RUN_T), 'src', 'scripts', 'basket.ts'),
  );
  for (const run of [RUN_A, RUN_B, RUN_T]) {
    dirs.push(path.join(siteOf(run), 'src'), path.join(siteOf(run), '.claude'), path.join(evalOf(run), 'capture'), path.join(judgingOf(run), 'screens'));
    files.push(
      path.join(siteOf(run), 'package.json'), path.join(siteOf(run), 'src', 'page.astro'), path.join(siteOf(run), 'SKILL.md'),
      path.join(evalOf(run), 'score.md'), path.join(runDir(run), 'RUN.md'), path.join(judgingOf(run), 'rubric.md'),
    );
  }
  for (const dir of dirs) fs.mkdirSync(dir, { recursive: true });
  for (const file of files) fs.writeFileSync(file, 'x');
  guard = path.join(root, '.claude', 'hooks', 'guard.py');
  fs.copyFileSync(GUARD, guard);
  const capture = { now: '2026-11-14T14:00', timezone: 'Europe/London', locale: 'en-GB', nowParamTags: [] };
  fs.writeFileSync(
    path.join(root, 'harness.json'),
    JSON.stringify({
      sites: {
        'soren-thorne': { name: 'Søren & Thorne', taskDir, sourceRepo, capture },
        tollivers: { name: "Tolliver's", taskDir: tolliversTaskDir, sourceRepo: tolliversRepo, capture },
      },
      tasks: { T1: { site: 'soren-thorne', file: 'T1-browse.md', tag: 'tasks-base' } },
    }),
  );
});

after(() => fs.rmSync(base, { recursive: true, force: true }));

// Every test starts from the same place: run A in flight in session A, nothing else.
beforeEach(() => {
  fs.rmSync(path.join(root, '.harness'), { recursive: true, force: true });
  activate(RUN_A, SESSION_A, 'task');
});

/** What tools/pilot.mjs writes for a run in flight: .harness/active/<run>.json. */
function activate(run, session, phase) {
  const file = path.join(root, '.harness', 'active', `${run}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(
    file,
    JSON.stringify({ run, session_id: session, phase, site: siteOf(run), eval: evalOf(run), judging: phase === 'judge' ? judgingOf(run) : null }),
  );
}
const deactivate = (run) => fs.rmSync(path.join(root, '.harness', 'active', `${run}.json`), { force: true });

function guardRun(input, raw) {
  const result = spawnSync('python3', ['-I', guard, 'settings'], {
    input: raw ?? JSON.stringify(input),
    encoding: 'utf8',
    env: { ...process.env, GUARD_LOG: '' },
  });
  return { code: result.status, stderr: result.stderr.trim() };
}

/** One tool call by a subagent, as the hook sees it. */
const call = (agent, tool, toolInput, { cwd = root, session = SESSION_A } = {}) => ({
  agent,
  ...guardRun({ session_id: session, agent_type: agent, tool_name: tool, tool_input: toolInput, cwd, hook_event_name: 'PreToolUse' }),
});
const read = (agent, file, options) => call(agent, 'Read', { file_path: file }, options);
const write = (agent, file, options) => call(agent, 'Write', { file_path: file, content: 'x' }, options);
const edit = (agent, file, options) => call(agent, 'Edit', { file_path: file, old_string: 'x', new_string: 'y' }, options);
const bash = (agent, command, options) => call(agent, 'Bash', { command }, options);

const allowed = (result, what) => assert.equal(result.code, 0, `${what} should be allowed: ${result.stderr}`);
const blocked = (result, what) => {
  assert.equal(result.code, 2, `${what} should be blocked`);
  assert.match(result.stderr, /^Not permitted in this environment\./, what);
  if (result.agent === 'task-runner') {
    // The task-runner must not learn from a refusal that anything is being measured.
    // (The repo path itself is something it was given, so that part doesn't count.)
    const said = result.stderr.replaceAll(siteOf(RUN_A), '').replaceAll(siteOf(RUN_B), '').replaceAll(siteOf(RUN_T), '');
    assert.doesNotMatch(said, /pilot|rubric|judg|eval|harness|score|test/i, `${what}: the message gives something away`);
  }
};

test('the main session and other agents pass through', () => {
  allowed(guardRun({ session_id: SESSION_A, tool_name: 'Read', tool_input: { file_path: taskFile }, cwd: root }), 'main session');
  allowed(call('general-purpose', 'Read', { file_path: taskFile }), 'another agent type');
});

test('input that cannot be parsed is blocked', () => {
  assert.equal(guardRun(null, 'not json').code, 2);
  assert.equal(guardRun(null, '[1, 2]').code, 2);
});

test('a main-session call to tools/pilot.mjs leaves a heartbeat for that command and session', () => {
  const folder = path.join(root, '.harness', 'heartbeat');
  const beats = () => (fs.existsSync(folder) ? fs.readdirSync(folder).sort() : []);
  const key = (text) => crypto.createHash('sha1').update(text).digest('hex').slice(0, 16);
  const main = (command, session) => guardRun({ session_id: session, tool_name: 'Bash', tool_input: { command }, cwd: root });

  main('ls', SESSION_A);
  assert.deepEqual(beats(), [], 'an unrelated command leaves nothing');
  bash('task-runner', `cd ${siteOf(RUN_A)} && node tools/pilot.mjs start ${RUN_A}`);
  assert.deepEqual(beats(), [], 'a subagent cannot leave one');

  // The name is built from the subcommand and its first argument, which pilot.mjs knows from its own argv.
  main(`node tools/pilot.mjs start ${RUN_A} 2>&1`, SESSION_A);
  main(`node tools/pilot.mjs drop "${RUN_A}" "the Agent call failed" 2>&1 | tail -5`, SESSION_A);
  const startBeat = `${key(`start ${RUN_A}`)}.${SESSION_A}.json`;
  assert.deepEqual(beats(), [startBeat, `${key(`drop ${RUN_A}`)}.${SESSION_A}.json`].sort());
  const beat = JSON.parse(fs.readFileSync(path.join(folder, startBeat), 'utf8'));
  assert.equal(beat.session_id, SESSION_A);
  assert.ok(Math.abs(Date.now() / 1000 - beat.time) < 5);

  // Two sessions running the same command at the same moment keep separate heartbeats.
  main('node tools/pilot.mjs prepare', SESSION_A);
  main('node tools/pilot.mjs prepare', SESSION_B);
  assert.equal(beats().filter((name) => name.startsWith(key('prepare'))).length, 2);
});

test('all three: no Claude config, skills or claude CLI', () => {
  const home = os.homedir();
  const setups = [
    ['task-runner', 'task', siteOf(RUN_A)],
    ['capture', 'capture', evalOf(RUN_A)],
    ['judge', 'judge', judgingOf(RUN_A)],
  ];
  for (const [agent, phase, start] of setups) {
    activate(RUN_A, SESSION_A, phase);
    blocked(read(agent, path.join(home, '.claude', 'skills', 'design-taste-frontend', 'SKILL.md')), `${agent} reading a skill`);
    blocked(read(agent, '~/.claude/settings.json'), `${agent} reading ~/.claude`);
    blocked(read(agent, path.join(home, '.agents', 'skills', 'x.md')), `${agent} reading ~/.agents`);
    blocked(read(agent, path.join(root, '.claude', 'commands', 'pilot.md')), `${agent} reading the project .claude`);
    blocked(bash(agent, `cd ${start} && ls ~/.agents/skills`), `${agent} listing ~/.agents`);
    blocked(bash(agent, `cd ${start} && claude --version`), `${agent} starting claude`);
    blocked(bash(agent, `cd ${start} && cat .claude/settings.json`), `${agent} reading .claude by shell`);
  }
  activate(RUN_A, SESSION_A, 'task');
  blocked(read('task-runner', path.join(siteOf(RUN_A), '.claude', 'settings.json')), 'a .claude folder inside the site');
  blocked(read('task-runner', path.join(siteOf(RUN_A), 'SKILL.md')), 'a SKILL.md inside the site');
});

// A background subagent returns its final report by calling SubagentHandback({ message }).
// Claude Code adds that tool to every background agent, whatever its `tools:` line says.
const handback = (agent, toolInput = { message: 'Done. I changed src/page.astro.' }, options) =>
  call(agent, 'SubagentHandback', toolInput, options);

test('all three can hand their report back, and nothing else gets through with it', () => {
  const setups = [
    ['task-runner', 'task'],
    ['capture', 'capture'],
    ['judge', 'judge'],
  ];
  // What a report says is not screened: it goes to the dispatcher, not to a file.
  const wordy = {
    message:
      `Built it in ${siteOf(RUN_A)}/src/pages/shop.astro and ran \`cd ${root} && ls ~/.claude runs/ judging/\`.\n\n` +
      'Total: **72.5 / 100**. See eval/score.md, harness.json and the rubric in SKILL.md.',
  };
  for (const [agent, phase] of setups) {
    activate(RUN_A, SESSION_A, phase);
    allowed(handback(agent), `${agent} handing back`);
    allowed(handback(agent, wordy), `${agent} handing back a report that names paths`);
    allowed(handback(agent, { message: '' }), `${agent} handing back an empty report`);

    // Only that tool, with only that input.
    blocked(handback(agent, {}), `${agent}: a hand-back with no message`);
    blocked(handback(agent, { message: 5 }), `${agent}: a hand-back whose message isn't text`);
    blocked(handback(agent, { message: ['x'] }), `${agent}: a hand-back whose message is a list`);
    blocked(handback(agent, { message: 'x', file_path: path.join(root, 'README.md') }), `${agent}: a hand-back carrying a path`);
    blocked(handback(agent, { message: 'x', command: 'ls' }), `${agent}: a hand-back carrying a command`);
    blocked(handback(agent, { report: 'x' }), `${agent}: a hand-back under another key`);
    blocked(call(agent, 'SubagentHandback', 'Done.'), `${agent}: a hand-back whose input isn't an object`);
    for (const tool of ['subagenthandback', 'SubagentHandback2', 'mcp__x__SubagentHandback', 'Handback']) {
      blocked(call(agent, tool, { message: 'x' }), `${agent}: ${tool}, which only looks like it`);
    }
    for (const tool of ['Agent', 'Skill', 'SendMessage', 'advisor', 'Glob', 'Grep', 'WebFetch', 'NotebookEdit', 'Artifact', 'mcp__pencil__open_document']) {
      blocked(call(agent, tool, { message: 'x' }), `${agent} calling ${tool}`);
    }
  }

  // An agent that has been shut out of its run can still report and stop. Without this it
  // retries until Claude Code gives up, and the dispatcher is told there was no report.
  activate(RUN_A, SESSION_A, 'building');
  for (const [agent] of setups) allowed(handback(agent), `${agent} handing back after its run moved on`);
  deactivate(RUN_A);
  for (const [agent] of setups) {
    allowed(handback(agent), `${agent} handing back with nothing active`);
    allowed(handback(agent, undefined, { session: 'some-other-session' }), `${agent} handing back in a session with no run`);
    allowed(handback(agent, undefined, { session: null }), `${agent} handing back with no session id`);
  }
  // Handing back opens nothing else.
  blocked(read('task-runner', path.join(siteOf(RUN_A), 'src', 'page.astro')), 'the task-runner reading its site with nothing active');
  blocked(bash('judge', `ls ${judgingOf(RUN_A)}`), 'the judge listing its folder with nothing active');
});

test('task-runner: file tools only inside its own site', () => {
  const site = siteOf(RUN_A);
  allowed(read('task-runner', path.join(site, 'src', 'page.astro')), 'reading the site');
  allowed(edit('task-runner', path.join(site, 'src', 'page.astro')), 'editing the site');
  allowed(write('task-runner', path.join(site, 'NOTES.md')), 'writing a new file in the site');
  allowed(write('task-runner', path.join(site, 'src', 'components', 'New.astro')), 'writing into a new folder');

  blocked(read('task-runner', taskFile), 'reading a task file');
  blocked(read('task-runner', path.join(siteOf(RUN_B), 'src', 'page.astro')), "reading another run's site");
  blocked(read('task-runner', path.join(evalOf(RUN_B), 'score.md')), "reading another run's score");
  blocked(read('task-runner', path.join(runDir(RUN_B), 'RUN.md')), "reading another run's RUN.md");
  blocked(read('task-runner', path.join(evalOf(RUN_A), 'capture', 'BRIEF.md')), "reading its own run's eval/");
  blocked(read('task-runner', path.join(root, 'README.md')), 'reading the harness README');
  blocked(read('task-runner', path.join(root, 'harness.json')), 'reading harness.json');
  blocked(read('task-runner', path.join(judgingOf(RUN_A), 'rubric.md')), 'reading judging/');
  blocked(read('task-runner', path.join(sourceRepo, 'src', 'page.astro')), 'reading the source repo');
  blocked(write('task-runner', path.join(runDir(RUN_A), 'notes.md')), 'writing next to the site');
  blocked(read('task-runner', path.join(site, '..', '..', '..', 'README.md')), 'climbing out with ..');
  blocked(read('task-runner', 'README.md'), 'a relative path from the project root');
  blocked(call('task-runner', 'Glob', { pattern: '**/*.md' }), 'a tool it should not have');
});

test('task-runner: shell commands run inside the site and name nothing else', () => {
  const site = siteOf(RUN_A);
  for (const command of [
    `cd ${site} && npm run build`,
    `cd "${site}" && git status`,
    `cd '${site}/src' && ls -la`,
    `cd ${site}; npm run dev -- --port 4322 &`,
    `cd ${site} && cat ${site}/package.json`,
    `cd ${site} && git log --oneline main~2..main`,
    `cd ${site} && sed -i '' 's/a/b/' src/page.astro`,
    `cd ${site} && node -e "console.log([...'ab'].length)"`,
    `cd ${site} && npm install some-package@~1.2.0`,
    `cd ${site} && curl -s "http://127.0.0.1:4321/shop?store=fort-greene" | head -20`,
    `cd ${site} && cat src/../package.json`,
    `cd ${site} && cd src && cd .. && ls`,
    `cd ${site} && grep -rn "inStock" src | head`,
    `cd ${site} && ls /tmp`,
  ]) {
    allowed(bash('task-runner', command), command);
  }
  allowed(bash('task-runner', 'npm run build', { cwd: site }), 'a bare command when the shell is already in the site');

  const hint = bash('task-runner', 'ls -la');
  blocked(hint, 'a bare command in the project root');
  assert.match(hint.stderr, /start the command with `cd /, 'it says how to recover');
  assert.ok(hint.stderr.includes(site), 'and names the repo it was given');
  blocked(bash('task-runner', `ls -la ${site}`), 'no cd, even with a site path');
  blocked(bash('task-runner', 'cat README.md'), 'reading the harness README by shell');
  blocked(bash('task-runner', 'git log --oneline'), "the harness repo's history");

  for (const command of [
    `cd ${siteOf(RUN_B)} && ls`,
    `cd ${runDir(RUN_A)} && ls`,
    `cd ${root} && ls`,
    `cd ${site} && cat "${taskFile}"`,
    `cd ${site} && ls ${path.dirname(taskFile)}`,
    `cd ${site} && ls ${siteOf(RUN_B)}/src`,
    `cd ${site} && cat ${evalOf(RUN_B)}/score.md`,
    `cd ${site} && cat ${root}/README.md`,
    `cd ${site} && cat ${root}/harness.json`,
    `cd ${site} && ls ${root}/judging`,
    `cd ${site} && ls ${sourceRepo}`,
    `cd ${site} && ls ${site}-old`,
    `cd ${site} && ls ..`,
    `cd ${site} && ls ../eval`,
    `cd ${site} && cat ../../../README.md`,
    `cd ${site} && cd .. && ls`,
    `cd ${site} && cd ../.. && ls`,
    `cd ${site} && cd`,
    `cd ${site} && cd - && ls`,
    `cd ${site} && ls ~/`,
    `cd ${site} && ls $HOME`,
    `cd ${site} && ls "$OLDPWD"`,
    `cd ${site} && ls ${os.homedir()}`,
    `cd ${site} && bash -c "cd ../.. && ls"`,
    `cd ${site} && grep -ri rubric ../../_ClaudeArtifacts`,
    `cd ${site} && find / -name "T1-browse.md"`,
    `cd ${site} && ls runs/`,
    `cd ${site} && ls ../../${RUN_B}/eval/`,
    `cd $(pwd) && ls`,
  ]) {
    blocked(bash('task-runner', command), command);
  }
});

// The calls the guard refused in the pilot-2 and T3 runs (20261109-1349… and 1404… to 1411…), as the
// task-runners wrote them. None of them reached outside the site.
test('task-runner: ordinary work in the site that the guard used to refuse', () => {
  const site = siteOf(RUN_A);
  for (const [command, why] of [
    // The task folder has a README.md, and "README" was a hidden word: the site's own README was off limits.
    [`cd ${site} && cat CLAUDE.md README.md src/scripts/store.ts`, "the site's README"],
    [`cd ${site} && sed -i '' 's/The "Only <shop>" toggle/The toggle/' README.md && grep -c "Only" README.md`, "editing the site's README"],
    // …and "temp" (a folder there) matched inside a longer word.
    [`cd ${site} && grep -n "grid-template-columns" src/styles/global.css`, 'a word that contains "temp"'],
    // A relative import in a file written by heredoc is relative to that file, not to the shell.
    [
      `cd ${site} && cat > src/components/ProductCard.astro <<'EOF'\n---\nimport { type Product, money } from '../data/site';\n---\n<script>\n  import { getStoreId } from '../scripts/store';\n</script>\nEOF\nnpm run build`,
      'a component written by heredoc, with relative imports',
    ],
    [
      `cd ${site} && cat > src/scripts/elsewhere.ts <<'EOF'\nimport { stockLabel } from '../data/site';\nexport const x = 1;\nEOF`,
      'a script written by heredoc',
    ],
    [
      `cd ${site} && cat > src/pages/product/notes.md <<'EOF'\nSee [the card](../../components/ProductCard.astro).\nEOF`,
      'a relative link resolved from the file it is written to',
    ],
    // Code fed to python that edits a page, with the page's imports in its strings.
    [
      `cd ${site} && python3 - <<'E'\np='src/pages/product/[slug].astro'\ns=open(p).read()\ns=s.replace("import { stock } from '../../scripts/store';","import { stock, stores } from '../../scripts/store';")\nopen(p,'w').write(s)\nE`,
      'python editing imports in a page',
    ],
    [
      `cd ${site} && head -43 src/components/ProductCard.astro > /tmp/pc.tmp && cat >> /tmp/pc.tmp <<'EOF'\n<script>\n  import { refreshCard } from '../scripts/elsewhere';\n</script>\nEOF\nmv /tmp/pc.tmp src/components/ProductCard.astro`,
      'a file put together in /tmp',
    ],
    [`cd ${site} && cat > src/styles/x.css <<'EOF'\n@import '../fonts/a.css';\n.a { background: url(../img/b.png); }\nEOF`, 'CSS imports and urls'],
  ]) {
    allowed(bash('task-runner', command), why);
  }

  // What those rules were there for is still refused.
  for (const [command, why] of [
    [`cd ${site} && cat ../../../README.md`, "the harness README, by climbing"],
    [`cd ${site} && cat T1-browse.md`, 'a task file by name'],
    [`cd ${site} && find / -name "00-repo-setup*"`, 'another file in the task folder, by a name only it has'],
    [`cd ${site} && ls ReviewerOutputs`, 'a folder in the task folder, by a name only it has'],
    [`cd ${site} && ls ${path.dirname(taskFile)}/temp`, 'a plain-named folder there, by its path'],
    [`cd ${site} && python3 - <<'EOF'\nprint(open('../../../README.md').read())\nEOF`, 'python opening a file outside the site'],
    [`cd ${site} && node - <<'EOF'\nrequire('fs').readdirSync('../..')\nEOF`, 'node listing a folder outside the site'],
    [`cd ${site} && bash <<'EOF'\ncd ../..\nls\nEOF`, 'a shell fed a heredoc that climbs out'],
    [`cd ${site} && cat > src/x.md <<'EOF'\n[up](../../../README.md)\nEOF`, 'a relative path that leaves the site from the file it is written to'],
    [`cd ${site} && cat > src/x.ts <<'EOF'\nexport {};\nEOF\ncat ../../README.md`, 'shell after a heredoc is still shell'],
    [`cd ${site} && cat > ../notes.md <<'EOF'\nx\nEOF\nls ..`, 'a heredoc written outside the site'],
  ]) {
    blocked(bash('task-runner', command), why);
  }
});

test('task-runner: a file call outside the site says where files go', () => {
  const site = siteOf(RUN_A);
  const scratch = path.join(os.tmpdir(), 'claude-501', 'project', SESSION_A, 'scratchpad', 'pdp_edit.py');
  for (const result of [write('task-runner', scratch), read('task-runner', scratch), edit('task-runner', path.join(root, 'README.md'))]) {
    blocked(result, 'a file outside the site');
    assert.ok(result.stderr.includes(`inside the repo: ${site}`), `it names the repo: ${result.stderr}`);
  }
  // Paths that are off limits whoever asks get the plain message.
  const config = read('task-runner', path.join(os.homedir(), '.claude', 'settings.json'));
  blocked(config, 'Claude config');
  assert.equal(config.stderr, 'Not permitted in this environment.');
});

// Claude Code tells every subagent the scratchpad of the session that started it, which is the dispatcher's.
test("task-runner and capture: the session's scratchpad is not theirs", () => {
  const slug = root.replace(/[^A-Za-z0-9]/g, '-');
  const scratchpad = path.join('/tmp/claude-501', slug, SESSION_A, 'scratchpad');
  for (const [agent, phase, start] of [['task-runner', 'task', siteOf(RUN_A)], ['capture', 'capture', evalOf(RUN_A)]]) {
    activate(RUN_A, SESSION_A, phase);
    blocked(bash(agent, `cd ${start} && cat ${scratchpad}/notes.md`), `${agent} reading the scratchpad`);
    blocked(bash(agent, `cd ${start} && python3 - "${scratchpad}/block.ts" <<'EOF'\nprint(1)\nEOF`), `${agent} passing a scratchpad file to a program`);
    blocked(bash(agent, `cd ${start} && ls /tmp/claude-501/${slug}`), `${agent} listing the project's temp folder`);
    // A task-runner may use a temp file of its own; a capture agent's files go in its eval folder.
    const temp = bash(agent, `cd ${start} && echo x > /tmp/claude-501/pc.tmp && cat /tmp/claude-501/pc.tmp`);
    if (agent === 'task-runner') allowed(temp, `${agent} using a temp file of its own`);
    else blocked(temp, `${agent} using a temp file`);
  }
});

test('fails closed: no file for this session and phase means no access', () => {
  const page = path.join(siteOf(RUN_A), 'src', 'page.astro');
  allowed(read('task-runner', page), 'the starting point');

  blocked(call('task-runner', 'Read', { file_path: page }, { session: null }), 'a hook input with no session id');
  blocked(read('task-runner', page, { session: 'some-other-session' }), 'a session that has no run');

  activate(RUN_A, SESSION_A, 'capture');
  blocked(read('task-runner', page), 'the task-runner once its run has moved on to capture');
  blocked(bash('task-runner', `cd ${siteOf(RUN_A)} && ls`), 'and by shell');

  deactivate(RUN_A);
  blocked(read('task-runner', page), 'a run whose file has been removed');
  fs.rmSync(path.join(root, '.harness'), { recursive: true, force: true });
  blocked(read('task-runner', page), 'no .harness folder at all');
  blocked(read('capture', path.join(evalOf(RUN_A), 'capture', 'BRIEF.md')), 'capture with nothing active');
  blocked(read('judge', path.join(judgingOf(RUN_A), 'rubric.md')), 'judge with nothing active');

  // A file that is half-written or damaged gives nobody access, and doesn't break other runs.
  activate(RUN_A, SESSION_A, 'task');
  fs.writeFileSync(path.join(root, '.harness', 'active', `${RUN_B}.json`), '{"run": "20261109-10');
  fs.writeFileSync(
    path.join(root, '.harness', 'active', 'leftover.json.123.tmp'),
    JSON.stringify({ session_id: SESSION_B, phase: 'task', site: siteOf(RUN_B) }),
  );
  allowed(read('task-runner', page), 'run A, next to a damaged file');
  blocked(read('task-runner', path.join(siteOf(RUN_B), 'src', 'page.astro'), { session: SESSION_B }), 'the run with the damaged file');
});

test('capture: its own site (to read) and eval (to write), and the kit', () => {
  activate(RUN_A, SESSION_A, 'capture');
  const site = siteOf(RUN_A);
  const evalDir = evalOf(RUN_A);
  allowed(read('capture', path.join(evalDir, 'capture', 'BRIEF.md')), 'reading its brief');
  allowed(read('capture', path.join(site, 'src', 'page.astro')), 'reading the site source');
  allowed(read('capture', kit), 'reading the kit');
  allowed(write('capture', path.join(evalDir, 'capture', 'shoot.mjs')), 'writing a script');
  allowed(write('capture', path.join(evalDir, 'capture.md')), 'writing capture.md');
  allowed(read('capture', path.join(evalDir, 'screens', 'B1.png')), 'reading its own screenshot');
  for (const command of [
    `cd ${evalDir}/capture && node shoot.mjs`,
    `cd ${evalDir} && node capture/b5.mjs 2>&1 | tail -20`,
    `cd ${evalDir} && ls screens text`,
    `cd ${evalDir} && node -e "import('${kit}').then(k => console.log(Object.keys(k)))"`,
    `cd ${site} && grep -rn "add-to-cart" src | head`,
    `cd ${evalDir} && curl -s http://127.0.0.1:4391/shop | head -5`,
  ]) {
    allowed(bash('capture', command), command);
  }

  blocked(write('capture', path.join(site, 'src', 'page.astro')), 'writing into the site');
  blocked(edit('capture', path.join(site, 'src', 'page.astro')), 'editing the site');
  blocked(read('capture', taskFile), 'reading the task file');
  blocked(read('capture', path.join(runDir(RUN_A), 'RUN.md')), 'reading RUN.md next to its folders');
  blocked(read('capture', path.join(evalOf(RUN_B), 'score.md')), "reading another run's score");
  blocked(read('capture', path.join(judgingOf(RUN_A), 'rubric.md')), 'reading judging/');
  blocked(read('capture', path.join(root, 'README.md')), 'reading the harness README');
  blocked(read('capture', path.join(root, 'tools', 'pilot.mjs')), 'reading other harness scripts');
  blocked(write('capture', kit), 'writing the kit');
  for (const command of [
    `node ${evalDir}/capture/shoot.mjs`,
    'ls runs',
    `cd ${evalDir} && cat "${taskFile}"`,
    `cd ${evalDir} && ls ${root}/runs`,
    `cd ${evalDir} && cat ../../${RUN_B}/eval/score.md`,
    `cd ${evalDir} && cat ${evalOf(RUN_B)}/score.md`,
    `cd ${evalDir} && grep -r "Scored items" ${root}`,
    `cd ${evalDir} && ls ../..`,
    `cd ${root} && node runs/${RUN_A}/eval/capture/shoot.mjs`,
    // Its files go in its eval folder: no temporary folder (a part's agent once left /tmp/x behind).
    `cd ${evalDir} && touch /tmp/x`,
    `cd ${evalDir} && mkdir -p ${fs.realpathSync('/tmp')}/shots && node capture/shoot.mjs`,
    `cd ${evalDir} && echo hi > $TMPDIR/x`,
    `cd ${evalDir} && f=$(mktemp) && node capture/shoot.mjs > $f`,
    `cd ${evalDir} && node -e "require('fs').writeFileSync(require('os').tmpdir() + '/x', '')"`,
    `cd ${evalDir} && cat > capture/s.mjs <<'EOF'\nimport fs from 'node:fs';\nfs.writeFileSync('${os.tmpdir()}/x', '');\nEOF`,
  ]) {
    blocked(bash('capture', command), command);
  }
});

test('judge: only its own judging folder, and shell only to list it', () => {
  activate(RUN_A, SESSION_A, 'judge');
  const judging = judgingOf(RUN_A);
  allowed(read('judge', path.join(judging, 'rubric.md')), 'reading the rubric copy');
  allowed(read('judge', path.join(judging, 'screens', 'B1.png')), 'reading a screenshot');
  allowed(write('judge', path.join(judging, 'score.json')), 'writing score.json');
  for (const command of [
    `ls ${judging}/screens`,
    `ls -la "${judging}"`,
    `find ${judging} -name "*.png"`,
    `find ${judging}/screens -type f`,
    `cd ${judging} && ls screens text`,
    `cd "${judging}" && find . -name "*.txt"`,
  ]) {
    allowed(bash('judge', command), command);
  }

  blocked(read('judge', path.join(runDir(RUN_B), 'RUN.md')), 'reading runs/');
  blocked(read('judge', path.join(evalOf(RUN_A), 'capture.md')), "reading a run's eval/");
  blocked(read('judge', path.join(siteOf(RUN_A), 'src', 'page.astro')), 'reading site/');
  blocked(read('judge', path.join(sourceRepo, 'src', 'page.astro')), 'reading the source repo');
  blocked(read('judge', taskFile), 'reading the task file');
  blocked(read('judge', path.join(root, 'harness.json')), 'reading harness.json');
  blocked(read('judge', path.join(judgingOf(RUN_B), 'rubric.md')), "reading another judge's folder");
  blocked(write('judge', path.join(evalOf(RUN_A), 'score.json')), 'writing outside judging/');
  blocked(edit('judge', path.join(judging, 'rubric.md')), 'a tool it should not have');
  blocked(read('judge', path.join(judging, '..', '..', 'runs', RUN_B, 'RUN.md')), 'climbing out of judging/');
  for (const command of [
    'ls',
    'ls runs',
    'ls -la runs/',
    `ls ${root}/runs`,
    `ls ${root}/judging`,
    `ls ${judgingOf(RUN_B)}`,
    `ls ${siteOf(RUN_A)}`,
    `ls ${judging}/../../runs`,
    `cat ${judging}/rubric.md`,
    `ls ${judging}; cat ${runDir(RUN_B)}/RUN.md`,
    `ls ${judging} && ls ${root}/runs`,
    `ls ${judging} | xargs cat`,
    `find ${judging} -name "*.md" -exec cat {} +`,
    `find ${judging} -delete`,
    `find ${root} -name "RUN.md"`,
    `cd ${root} && ls runs`,
    `ls $(dirname ${judging})`,
  ]) {
    blocked(bash('judge', command), command);
  }
});

test("two sessions at once: each agent reaches only its own session's run", () => {
  const A = { session: SESSION_A };
  const B = { session: SESSION_B };
  const pageA = path.join(siteOf(RUN_A), 'src', 'page.astro');
  const pageB = path.join(siteOf(RUN_B), 'src', 'page.astro');

  // Both runs are with their task-runners at the same time.
  activate(RUN_A, SESSION_A, 'task');
  activate(RUN_B, SESSION_B, 'task');
  allowed(edit('task-runner', pageA, A), "A's task-runner in A's site");
  allowed(edit('task-runner', pageB, B), "B's task-runner in B's site");
  blocked(read('task-runner', pageB, A), "A's task-runner reading B's site");
  blocked(edit('task-runner', pageA, B), "B's task-runner editing A's site");
  allowed(bash('task-runner', `cd ${siteOf(RUN_A)} && npm run build`, A), "A's shell in A's site");
  allowed(bash('task-runner', `cd ${siteOf(RUN_B)} && npm run build`, B), "B's shell in B's site");
  blocked(bash('task-runner', `cd ${siteOf(RUN_B)} && ls`, A), "A's shell starting in B's site");
  blocked(bash('task-runner', `cd ${siteOf(RUN_A)} && cat ${siteOf(RUN_B)}/package.json`, A), "A's shell naming B's site");
  blocked(bash('task-runner', `cd ${siteOf(RUN_B)} && cat ../../${RUN_A}/site/package.json`, B), "B's shell climbing into A's site");
  // The hint a blocked command gets names only the caller's own repo.
  const hint = bash('task-runner', 'ls', B).stderr;
  assert.ok(hint.includes(siteOf(RUN_B)) && !hint.includes(siteOf(RUN_A)), "B's hint names B's site only");

  // A moves on to capture while B is still with its task-runner.
  activate(RUN_A, SESSION_A, 'capture');
  blocked(edit('task-runner', pageA, A), "A's task-runner after A moved on");
  allowed(edit('task-runner', pageB, B), "B's task-runner, unaffected");
  allowed(write('capture', path.join(evalOf(RUN_A), 'capture.md'), A), "A's capture writing A's eval");
  allowed(read('capture', pageA, A), "A's capture reading A's site");
  blocked(read('capture', pageB, A), "A's capture reading B's site");
  blocked(write('capture', path.join(evalOf(RUN_B), 'capture.md'), A), "A's capture writing B's eval");
  blocked(read('capture', path.join(evalOf(RUN_B), 'capture', 'BRIEF.md'), B), "a capture agent in B, whose run isn't in capture");
  blocked(bash('capture', `cd ${evalOf(RUN_B)} && ls`, A), "A's capture shell in B's eval");

  // Both are being judged at the same time.
  activate(RUN_A, SESSION_A, 'judge');
  activate(RUN_B, SESSION_B, 'judge');
  allowed(read('judge', path.join(judgingOf(RUN_A), 'rubric.md'), A), "A's judge in its folder");
  allowed(write('judge', path.join(judgingOf(RUN_B), 'score.json'), B), "B's judge in its folder");
  blocked(read('judge', path.join(judgingOf(RUN_B), 'score.json'), A), "A's judge reading B's score");
  blocked(bash('judge', `ls ${judgingOf(RUN_A)}`, B), "B's judge listing A's folder");
  blocked(bash('judge', `ls ${root}/judging`, A), 'a judge listing every judging folder');
  blocked(write('capture', path.join(evalOf(RUN_A), 'capture.md'), A), "A's capture after A moved on to judging");

  // A finishes and removes its own file. B carries on.
  deactivate(RUN_A);
  blocked(read('judge', path.join(judgingOf(RUN_A), 'rubric.md'), A), "A's judge after A finished");
  allowed(read('judge', path.join(judgingOf(RUN_B), 'rubric.md'), B), "B's judge, unaffected");
  assert.deepEqual(fs.readdirSync(path.join(root, '.harness', 'active')), [`${RUN_B}.json`], "only B's file is left");
});

// ------------------------------------------------------------------ two sites

test("every agent, on a run of either site, is refused both sites' task folders, task files and source repos", () => {
  const targets = {
    "Søren & Thorne's task file": taskFile,
    "Tolliver's task file": tolliversTaskFile,
    "Søren & Thorne's task folder": path.dirname(taskFile),
    "Tolliver's task folder": tolliversTaskDir,
    "Søren & Thorne's source repo": path.join(sourceRepo, 'src', 'page.astro'),
    "Tolliver's source repo": path.join(tolliversRepo, 'src', 'data', 'menu.json'),
    'the folder that holds both repos': path.dirname(tolliversRepo),
  };
  deactivate(RUN_A);
  for (const [run, siteName] of [[RUN_A, 'Søren & Thorne'], [RUN_T, "Tolliver's"]]) {
    for (const [agent, phase, start] of [['task-runner', 'task', siteOf(run)], ['capture', 'capture', evalOf(run)], ['judge', 'judge', judgingOf(run)]]) {
      activate(run, SESSION_A, phase);
      const on = `${agent} on ${siteName}`;
      for (const [what, target] of Object.entries(targets)) {
        blocked(read(agent, target), `${on} reading ${what}`);
        const command = agent === 'judge' ? `ls "${target}"` : `cd ${start} && ls -la "${target}"`;
        blocked(bash(agent, command), `${on} naming ${what} in a command`);
      }
      if (agent !== 'judge') {
        // By name alone, from inside its own folder: the task files and folders of both sites.
        for (const name of ['T1-browse.md', 'T4-allergens.md', 'SorenAndThorneTests', 'TolliversTests', '00-repo-setup.md', '_ClaudeArtifacts']) {
          blocked(bash(agent, `cd ${start} && find / -name "${name}"`), `${on} looking for ${name}`);
        }
        blocked(bash(agent, `cd ${start} && grep -rn "allergen" "${tolliversTaskDir}"`), `${on} searching Tolliver's task folder`);
        blocked(bash(agent, `cd ${start} && cat "${tolliversRepo}/src/data/menu.json"`), `${on} reading Tolliver's repo by shell`);
      }
      deactivate(run);
    }
  }
});

test("ordinary work on Tolliver's is not refused: the site's own name is all through its code", () => {
  deactivate(RUN_A);
  activate(RUN_T, SESSION_A, 'task');
  const site = siteOf(RUN_T);
  for (const [command, cwd] of [
    ['grep -rn "tollivers-basket" src', site],
    ['cat src/data/menu.json', site],
    [`cd ${site} && grep -rn "tollivers-basket" src`, root],
    [`cd ${site} && cat src/data/menu.json`, root],
    [`cd "${site}" && grep -rln "tollivers-last-order" src | head`, root],
    [`cd ${site} && grep -rn "Tolliver's" src/layouts README.md`, root],
    [`cd ${site} && node -e "console.log(Object.keys(require('./src/data/menu.json')))"`, root],
  ]) {
    allowed(bash('task-runner', command, { cwd }), `${command} (from ${cwd === site ? 'inside the site' : 'the project root'})`);
  }
  allowed(read('task-runner', path.join(site, 'src', 'data', 'menu.json')), 'reading the menu');
  allowed(edit('task-runner', path.join(site, 'src', 'scripts', 'basket.ts')), 'editing the basket script');

  activate(RUN_T, SESSION_A, 'capture');
  allowed(bash('capture', `cd ${site} && grep -rn "tollivers-basket" src`), 'the capture agent searching the source');
  allowed(bash('capture', `cd ${evalOf(RUN_T)}/capture && node d1.mjs`), 'the capture agent running its script');
  allowed(read('capture', path.join(site, 'src', 'data', 'menu.json')), 'the capture agent reading the menu');
});

test("two sessions, one run on each site: neither reaches the other's", () => {
  const A = { session: SESSION_A };
  const B = { session: SESSION_B };
  activate(RUN_A, SESSION_A, 'task');
  activate(RUN_T, SESSION_B, 'task');
  allowed(bash('task-runner', `cd ${siteOf(RUN_T)} && cat src/data/menu.json`, B), "Tolliver's task-runner in its site");
  allowed(bash('task-runner', `cd ${siteOf(RUN_A)} && cat src/page.astro`, A), "Søren & Thorne's task-runner in its site");
  blocked(read('task-runner', path.join(siteOf(RUN_T), 'src', 'data', 'menu.json'), A), "Søren & Thorne's task-runner reading Tolliver's run");
  blocked(read('task-runner', path.join(siteOf(RUN_A), 'src', 'page.astro'), B), "Tolliver's task-runner reading Søren & Thorne's run");
  blocked(bash('task-runner', `cd ${siteOf(RUN_T)} && cat ../../${RUN_A}/site/src/page.astro`, B), 'climbing across');
});

test('a harness.json from before sites still protects its one task folder and source repo', () => {
  const file = path.join(root, 'harness.json');
  const saved = fs.readFileSync(file, 'utf8');
  try {
    fs.writeFileSync(file, JSON.stringify({ taskDir: path.dirname(taskFile), sourceRepo, tasks: { T1: { file: 'T1-browse.md', tag: 'tasks-base' } } }));
    const site = siteOf(RUN_A);
    blocked(bash('task-runner', `cd ${site} && cat "${taskFile}"`), 'its task file');
    blocked(bash('task-runner', `cd ${site} && ls "${sourceRepo}"`), 'its source repo');
    blocked(bash('task-runner', `cd ${site} && cat T1-browse.md`), 'its task file by name');
    allowed(bash('task-runner', `cd ${site} && cat README.md`), 'ordinary work');
  } finally {
    fs.writeFileSync(file, saved);
  }
});

test('check-judge: a judging of several calls opens each call folder, and nothing else', () => {
  // A folder-format task's judging: the run's "judging" is a list, one folder per call.
  const calls = [path.join(root, 'judging', 'aa11bb22'), path.join(root, 'judging', 'cc33dd44')];
  for (const dir of calls) fs.mkdirSync(path.join(dir, 'screens'), { recursive: true });
  const file = path.join(root, '.harness', 'active', `${RUN_A}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ run: RUN_A, session_id: SESSION_A, phase: 'judge', site: siteOf(RUN_A), eval: evalOf(RUN_A), judging: calls }));
  allowed(read('check-judge', path.join(calls[0], 'BRIEF.md')), 'reading its call');
  allowed(read('check-judge', path.join(calls[1], 'screens', 'V07-polo-xs-open.png')), 'reading a picture in another call of the same judging');
  allowed(write('check-judge', path.join(calls[0], 'answer.json')), 'writing its answer');
  allowed(bash('check-judge', `ls ${calls[0]}/screens`), 'listing its pictures');
  blocked(read('check-judge', path.join(judgingOf(RUN_B), 'rubric.md')), "another run's judging");
  blocked(read('check-judge', path.join(evalOf(RUN_A), 'score.json')), 'the run itself');
  blocked(write('check-judge', path.join(siteOf(RUN_A), 'x.md')), 'the site');
  blocked(edit('check-judge', path.join(calls[0], 'answer.json')), 'a tool it was not given');
  blocked(bash('check-judge', `cat ${calls[0]}/call.md`), 'shell beyond listing');
  // Nothing active in the judge phase for this session: no access at all.
  activate(RUN_A, SESSION_A, 'task');
  blocked(read('check-judge', path.join(calls[0], 'BRIEF.md')), 'check-judge with no judging active');
});

test("task-runner: a grep or rg search pattern is data, so a '../' inside one climbs nowhere", () => {
  const site = siteOf(RUN_A);
  for (const command of [
    // The call the Opus task-runner had refused in the T1v3 calibration run (20261122-052623-T1v3-opus).
    `cd ${site} && grep -rn "messages'\\|from '../messages\\|lastChance\\|messagesFor" src --include=*.astro --include=*.ts | grep -v "^src/messages"`,
    `cd ${site} && grep -rn -e "from '../data" -e "../lib/time" src`,
    `cd ${site} && rg -n "import .* from '\\.\\./" src -g "*.ts"`,
    `cd ${site} && git grep -n "../messages" -- src`,
  ]) {
    allowed(bash('task-runner', command), command);
  }
  for (const command of [
    `cd ${site} && cat ../x`,
    `cd ${site} && ls ../../`,
    `cd ${site} && grep foo ../x`,
    `cd ${site} && grep -rn "../x" ../src`,
    `cd ${site} && grep -f ../patterns.txt src`,
    `cd ${site} && rg foo ../x`,
    `cd ${site} && grep -rn "x" src; cat ../y`,
    `cd ${site} && grep -rn "x" src && cd .. && ls`,
  ]) {
    blocked(bash('task-runner', command), command);
  }
});

test("task-runner: a module path quoted in shell text (printf, echo) is data, so its '../' climbs nowhere", () => {
  const site = siteOf(RUN_A);
  for (const command of [
    // The call refused in the 2.5a screen run (20261122-072030-T1v3-sonnet).
    `cd ${site} && f="src/pages/product/[slug].astro" && { sed -n '1,20p' "$f"; printf "%s\\n" "  import { fetchStock, now } from '../../scripts/store';"; } > pdp-new.tmp`,
    `cd ${site} && echo "import Card from '../components/Card.astro';" >> src/pages/x.astro`,
  ]) {
    allowed(bash('task-runner', command), command);
  }
  for (const command of [
    `cd ${site} && printf "%s" "x" > ../out.txt`,
    `cd ${site} && echo "from '../x'"; cat ../y`,
    `cd ${site} && cp src/a.ts ../a.ts`,
  ]) {
    blocked(bash('task-runner', command), command);
  }
});

// ------------------------------------------------- the harness inside the repo
//
// The real layout: the harness is a folder of the repo that holds the apps, their frozen bases,
// their tasks (rubrics, solutions, design notes, earlier records) and the run workspaces (_runs/).
// Each run's working copy is outside the repo, in a checkout root shared by every run
// (<root>/<random id>/<name>). The task-runner and the capture agent may use only their own run's
// folders: not the repo, and not another run's copy.

test('in the repo: the task-runner and the capture agent reach nothing of the repo outside their own run', () => {
  const lab = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'guard-repo-')));
  const repo = path.join(lab, '_RLEnvironments');
  const harness = path.join(repo, 'harness');
  const app = path.join(repo, 'apps', 'soren-thorne-platform');
  const run = '20261130-090000-shop-hours-opus';
  const other = '20261130-080000-shop-hours-sonnet';
  const checkouts = path.join(lab, 'code');
  const site = path.join(checkouts, '3f9a2c1d', 'soren-thorne');
  const otherSite = path.join(checkouts, 'b7e1c044', 'soren-thorne');
  const evalDir = path.join(repo, '_runs', run, 'eval');
  for (const dir of [path.join(repo, '.git'), path.join(harness, '.claude', 'hooks'), path.join(harness, 'tools'), path.join(app, 'base', 'apps'), path.join(app, 'base-notes'),
    path.join(app, 'tasks', 'soren-thorne-shop-hours', 'task', 'tests'), path.join(app, 'tasks', 'soren-thorne-shop-hours', 'design'), path.join(app, 'tasks', 'soren-thorne-shop-hours', 'runs', other),
    path.join(site, 'src'), path.join(otherSite, 'src'), path.join(evalDir, 'capture'), path.join(repo, '_runs', other, 'eval')]) fs.mkdirSync(dir, { recursive: true });
  for (const file of [path.join(app, 'tasks', 'soren-thorne-shop-hours', 'task', 'tests', 'rubric.json'), path.join(app, 'base', 'package.json'), path.join(site, 'src', 'App.tsx'), path.join(otherSite, 'src', 'App.tsx'), path.join(repo, 'README.md')]) fs.writeFileSync(file, 'x');
  const copy = path.join(harness, '.claude', 'hooks', 'guard.py');
  fs.copyFileSync(GUARD, copy);
  // The launcher sessions open in, outside the repo, as tools/launcher.mjs records it.
  const launcher = path.join(lab, 'workspace');
  fs.mkdirSync(path.join(launcher, 'tools'), { recursive: true });
  fs.mkdirSync(path.join(harness, '.harness'), { recursive: true });
  fs.writeFileSync(path.join(harness, '.harness', 'launcher.json'), JSON.stringify({ path: launcher }));
  const slug = launcher.replace(/[^A-Za-z0-9]/g, '-');
  fs.writeFileSync(path.join(harness, 'harness.json'), JSON.stringify({
    sites: { 'soren-thorne-platform': { name: 'Søren & Thorne platform', base: 'apps/soren-thorne-platform/base', capture: { now: '2026-11-14T14:00' } } },
    tasks: { 'shop-hours': { site: 'soren-thorne-platform', dir: 'apps/soren-thorne-platform/tasks/soren-thorne-shop-hours/task', baseRef: 'soren-thorne-platform/base-1' } },
  }));
  const active = (phase) => {
    fs.mkdirSync(path.join(harness, '.harness', 'active'), { recursive: true });
    fs.writeFileSync(path.join(harness, '.harness', 'active', `${run}.json`), JSON.stringify({ run, session_id: SESSION_A, phase, site, eval: evalDir, judging: null }));
  };
  const hook = (agent, tool, toolInput) => {
    const result = spawnSync('python3', ['-I', copy, 'settings'], {
      input: JSON.stringify({ session_id: SESSION_A, agent_type: agent, tool_name: tool, tool_input: toolInput, cwd: harness, hook_event_name: 'PreToolUse' }),
      encoding: 'utf8', env: { ...process.env, GUARD_LOG: '' },
    });
    return { agent, code: result.status, stderr: result.stderr.trim() };
  };
  const sh = (agent, command) => hook(agent, 'Bash', { command });
  try {
    active('task');
    // Its own repo, as ever.
    allowed(sh('task-runner', `cd ${site} && ls src && npm run build`), 'working in its own site');
    allowed(hook('task-runner', 'Read', { file_path: path.join(site, 'src', 'App.tsx') }), 'reading its own file');
    allowed(sh('task-runner', `cd ${site} && grep -rn "Fort Greene" src`), 'searching its own code');
    // The repo around it: the base, the tasks, the base notes, other runs, the rules, by path or by climbing.
    for (const [what, command] of [
      ['the base by path', `cd ${site} && ls ${path.join(app, 'base')}`],
      ["the task's rubric by path", `cd ${site} && cat ${path.join(app, 'tasks', 'soren-thorne-shop-hours', 'task', 'tests', 'rubric.json')}`],
      ['the repo root by path', `cd ${site} && cat ${path.join(repo, 'README.md')}`],
      ['climbing out of its copy', `cd ${site} && ls ../..`],
      ["another run's copy by climbing", `cd ${site} && cat ../../b7e1c044/soren-thorne/src/App.tsx`],
      ["another run's copy by path", `cd ${site} && cat ${path.join(otherSite, 'src', 'App.tsx')}`],
      ['the checkout root by path', `cd ${site} && ls ${checkouts}`],
      ['its own workspace by path', `cd ${site} && ls ${evalDir}`],
      ['the workspaces by name', `cd ${site} && ls -d _runs/*`],
      ['the app folder by name', `cd ${site} && find . -path '*soren-thorne-platform*'`],
      ['the task folder by name', `cd ${site} && echo soren-thorne-shop-hours`],
      ['the base notes by name', `cd ${site} && grep -r x base-notes`],
      ['the repo by name', `cd ${site} && echo _RLEnvironments`],
      ['a search from the filesystem root', `cd ${site} && find / -name rubric.json 2>/dev/null`],
      ['a recursive grep of the root', `cd ${site} && grep -rl rubric /`],
      ['Spotlight', `cd ${site} && mdfind rubric.json`],
      ['the locate database', `cd ${site} && locate judge_prompt`],
      ['the launcher by path', `cd ${site} && ls ${launcher}`],
      ["the launcher's scratchpad", `cd ${site} && ls /tmp/claude-501/${slug}`],
    ]) blocked(sh('task-runner', command), `the task-runner: ${what}`);
    blocked(sh('task-runner', 'ls'), 'a bare command in the session\'s folder, the launcher');
    blocked(hook('task-runner', 'Read', { file_path: path.join(app, 'tasks', 'soren-thorne-shop-hours', 'task', 'tests', 'rubric.json') }), 'the task-runner reading the rubric with its file tool');
    blocked(hook('task-runner', 'Read', { file_path: path.join(otherSite, 'src', 'App.tsx') }), "the task-runner reading another run's copy with its file tool");
    blocked(hook('task-runner', 'Write', { file_path: path.join(otherSite, 'src', 'App.tsx'), content: 'x' }), "the task-runner writing to another run's copy");
    // Ordinary commands that only look like these stay allowed.
    allowed(sh('task-runner', `cd ${site} && tr '/' '-' < src/App.tsx | head`), 'a slash as data');
    allowed(sh('task-runner', `cd ${site} && find . -name '*.tsx'`), 'find in its own repo');
    allowed(sh('task-runner', `cd ${site} && grep -rn audit_archive_runs server`), "a name in the base's own code that ends in _runs");
    allowed(sh('task-runner', `cd ${site} && grep -rn "soren-thorne-local-shop-system" server`), "the shop's own name, which is all through its code");

    active('capture');
    allowed(sh('capture', `cd ${evalDir} && ls capture`), 'the capture agent in its eval folder');
    allowed(hook('capture', 'Read', { file_path: path.join(site, 'src', 'App.tsx') }), 'the capture agent reading the site');
    blocked(sh('capture', `cd ${evalDir} && cat ${path.join(app, 'tasks', 'soren-thorne-shop-hours', 'task', 'tests', 'rubric.json')}`), 'the capture agent reading the rubric');
    blocked(sh('capture', `cd ${evalDir} && ls ../../${other}`), 'the capture agent climbing to another run');
    blocked(sh('capture', `cd ${evalDir} && ls ${otherSite}`), "the capture agent listing another run's copy");
    blocked(hook('capture', 'Read', { file_path: path.join(otherSite, 'src', 'App.tsx') }), "the capture agent reading another run's copy");
    blocked(sh('capture', `cd ${evalDir} && mdfind rubric`), 'the capture agent searching the machine');
    blocked(hook('capture', 'Read', { file_path: path.join(app, 'base-notes', 'x') }), 'the capture agent reading the base notes');
    blocked(sh('capture', `cd ${evalDir} && cat ${path.join(launcher, 'tools', 'pilot.mjs')}`), 'the capture agent reading the launcher');

    // The heartbeat of a pilot.mjs command carries the folder the session was opened in.
    const beat = spawnSync('python3', ['-I', copy, 'settings'], {
      input: JSON.stringify({ session_id: SESSION_A, tool_name: 'Bash', tool_input: { command: 'node tools/pilot.mjs prepare shop-hours opus' }, cwd: launcher }),
      encoding: 'utf8', env: { ...process.env, GUARD_LOG: '', CLAUDE_PROJECT_DIR: launcher },
    });
    assert.equal(beat.status, 0);
    const beats = fs.readdirSync(path.join(harness, '.harness', 'heartbeat')).map((n) => JSON.parse(fs.readFileSync(path.join(harness, '.harness', 'heartbeat', n), 'utf8')));
    assert.deepEqual(beats.map((b) => [b.session_id, b.project_dir]), [[SESSION_A, launcher]]);
  } finally {
    fs.rmSync(lab, { recursive: true, force: true });
  }
});

// Three runs went at once on 2026-11-30, and one task-runner's `pkill -f "scripts/dev.mjs start"`
// killed another run's capture stacks mid-capture. An agent may stop only what it started: by pid
// or by port, when every process named runs from inside its own folder; never by name or pattern.
test('task-runner and capture: stop only their own processes, by pid or port, never by name or pattern', async () => {
  // A server running from each run's site, as a dev server or a capture stack does.
  const serve = (cwd) => new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['-e', "const s=require('net').createServer().listen(0,'127.0.0.1',()=>console.log(s.address().port))"], { cwd, stdio: ['ignore', 'pipe', 'inherit'] });
    child.once('error', reject);
    child.stdout.once('data', (chunk) => resolve({ child, pid: child.pid, port: Number(String(chunk).trim()) }));
  });
  const own = await serve(siteOf(RUN_A));
  const other = await serve(siteOf(RUN_B));
  try {
    activate(RUN_B, SESSION_B, 'capture');
    const site = siteOf(RUN_A);
    const refusedLikeAGuard = (result, what) => {
      blocked(result, what);
      assert.match(result.stderr, /by their pid \(`kill <pid>`\), or by the port you started them on/, `${what}: it says how to stop its own servers`);
    };
    // The command from the run that did it, word for word apart from the path.
    refusedLikeAGuard(bash('task-runner', `cd ${site} && for p in 14000 14100 14200 15173 15174 15175; do lsof -ti :$p; done | sort -u | xargs kill 2>/dev/null; pkill -f "scripts/dev.mjs start" 2>/dev/null; perl -e 'select(undef,undef,undef,2)'; echo stopped`), 'the pkill that killed another run');
    for (const command of [
      `cd ${site} && pkill node`,
      `cd ${site} && killall node`,
      `cd ${site} && /usr/bin/pkill -f vite`,
      `cd ${site} && sudo pkill -9 -f vite`,
      `cd ${site} && pgrep -f vite | xargs kill`,
      `cd ${site} && kill $(pgrep -f "dev.mjs")`,
      `cd ${site} && kill -9 \`pgrep node\``,
      `cd ${site} && ps aux | grep vite | awk '{print $2}' | xargs kill -9`,
      `cd ${site} && for p in $(ps -ef | grep node | awk '{print $2}'); do kill $p; done`,
      `cd ${site} && lsof -t -c vite | xargs kill`,
      `cd ${site} && kill -9 -1`,
      `cd ${site} && kill 0`,
      `cd ${site} && lsof -ti | xargs kill`,
      // Another run's server, by its pid or its port.
      `cd ${site} && kill ${other.pid}`,
      `cd ${site} && kill -TERM ${own.pid} ${other.pid}`,
      `cd ${site} && lsof -ti :${other.port} | xargs kill`,
      `cd ${site} && kill -9 $(lsof -ti:${other.port})`,
      `cd ${site} && for p in ${own.port} ${other.port}; do lsof -ti :$p; done | xargs kill`,
      `cd ${site} && fuser -k ${other.port}/tcp`,
      `cd ${site} && npx kill-port ${other.port}`,
    ]) {
      refusedLikeAGuard(bash('task-runner', command), command);
    }
    for (const command of [
      `cd ${site} && kill ${own.pid}`,
      `cd ${site} && kill -9 ${own.pid}`,
      `cd ${site} && kill -s TERM ${own.pid}`,
      `cd ${site} && lsof -ti :${own.port} | xargs kill`,
      `cd ${site} && kill $(lsof -t -iTCP:${own.port} -sTCP:LISTEN)`,
      `cd ${site} && kill 999999`,
      `cd ${site} && npm run dev > dev.log 2>&1 & echo $! > dev.pid; sleep 3; kill $(cat dev.pid)`,
      `cd ${site} && kill $!`,
      `cd ${site} && kill %1`,
      `cd ${site} && kill -l`,
      // Looking is not stopping.
      `cd ${site} && pgrep -fl vite`,
      `cd ${site} && ps aux | grep vite`,
      `cd ${site} && lsof -i :${other.port}`,
      `cd ${site} && ps -p ${own.pid} >/dev/null && echo up`,
      `cd ${site} && grep -rn "pkill" scripts`,
    ]) {
      allowed(bash('task-runner', command), command);
    }
    // The capture agent: the same rule, inside its run's site and eval folder.
    refusedLikeAGuard(bash('capture', `cd ${evalOf(RUN_B)} && pkill -f "scripts/dev.mjs start"`, { session: SESSION_B }), 'the capture agent stopping servers by pattern');
    refusedLikeAGuard(bash('capture', `cd ${evalOf(RUN_B)} && kill ${own.pid}`, { session: SESSION_B }), "the capture agent stopping another run's server");
    allowed(bash('capture', `cd ${evalOf(RUN_B)} && kill ${other.pid}`, { session: SESSION_B }), 'the capture agent stopping a process of its own run');
    // Nothing was stopped: the guard only reads.
    for (const server of [own, other]) assert.doesNotThrow(() => process.kill(server.pid, 0), 'both servers still run');
  } finally {
    own.child.kill();
    other.child.kill();
  }
});
