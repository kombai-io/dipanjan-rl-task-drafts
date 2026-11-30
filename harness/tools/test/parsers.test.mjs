// The task-file parser, the argument parser and the score arithmetic; a task
// with no variants from the parser to the briefs; and how a failed check's
// fixed deduction is shown next to the check.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadConfig, Stop } from '../lib/util.mjs';
import { parseTaskFile, applyVariant, statesFor } from '../lib/taskfile.mjs';
import { parseArgs, resolveVariant } from '../lib/args.mjs';
import { checkScore, g1Failed, median, stdev } from '../lib/score.mjs';
import { captureBrief, judgeBrief, rubricFile, stateExamples } from '../lib/briefs.mjs';
import { scoreSummary, summaryMd } from '../lib/report.mjs';
import { taskSite, captureSettings, taskRoot, taskHome } from '../lib/sites.mjs';
import { isDirTask, readTaskDir, describeTask } from '../lib/v3/task.mjs';
import { hasStack, runClocks } from '../lib/stack.mjs';
import { readStackTaskDir, describeStackTask } from '../lib/atscale/task.mjs';

const config = loadConfig();
// Søren & Thorne's capture settings, as a T1 run on the archived harness's first site got them.
const clock = captureSettings({ capture: { now: '2026-11-14T14:00', timezone: 'America/New_York', locale: 'en-US', nowParamTags: ['tasks-base'] } }, 'tasks-base');

const SAMPLE = `# T9 · Sample

- **Snapshot:** \`tasks-base\` (run setup first)

## Prompt

\`\`\`text
PROBLEM CONTEXT

Three shops.

ADDITIONAL INFORMATION

- Stock is in stock.json.
- We can't move pieces between shops. You collect from the shop that has it.
- Still pickup only.
\`\`\`

### Variants

- **T9a:** the prompt as written.
- **T9b:** replace *"We can't move pieces between shops. You collect from the shop that has it."* with *"We can send a piece for free."* This affects item 2.
- **T9c:** add this fact: *"Greenpoint has no fitting room."* This adds a cap.
- **T9d:** do something this parser has never seen.

## Rubric

**Judge the design.** Not the code.

**Setup.** Run \`npm run dev\`. Check each state at 1440px wide.

Second setup paragraph.

| | State | What the data says |
| --- | --- | --- |
| X1 | \`/shop?store=fort-greene\` | 8 pieces |
| X2 | X1, then choose size L | some |
| X3 | *T9b only:* X1 on Monday | later |

*T9b:* a note under the table.

**Must-pass checks.**

- **G1:** it renders.

**Scored items, 100 points.**

1. **First (60).** Secret scoring detail.
`;

test('task file: prompt, variants, rubric, capture excerpt', () => {
  const parsed = parseTaskFile(SAMPLE, 'sample');
  assert.equal(parsed.prompt.split('\n')[0], 'PROBLEM CONTEXT');
  assert.equal(parsed.prompt.split('\n').at(-1), '- Still pickup only.');
  assert.deepEqual(Object.keys(parsed.variants), ['a', 'b', 'c', 'd']);
  assert.equal(parsed.snapshotTag, 'tasks-base');
  assert.ok(parsed.rubric.startsWith('## Rubric'));
  assert.ok(parsed.rubric.includes('Secret scoring detail'));

  // The capture agent gets Setup and the table, and nothing about scoring.
  assert.ok(parsed.captureExcerpt.startsWith('**Setup.**'));
  assert.ok(parsed.captureExcerpt.includes('Second setup paragraph.'));
  assert.ok(parsed.captureExcerpt.includes('| X2 |'));
  assert.ok(parsed.captureExcerpt.endsWith('a note under the table.'));
  assert.doesNotMatch(parsed.captureExcerpt, /Must-pass|Scored items|Secret|Judge the design/);

  assert.deepEqual(statesFor(parsed.states, 'a'), ['X1', 'X2']);
  assert.deepEqual(statesFor(parsed.states, 'b'), ['X1', 'X2', 'X3']);
});

test('task file: variants are applied exactly, or not at all', () => {
  const { prompt, variants } = parseTaskFile(SAMPLE, 'sample');
  assert.equal(applyVariant(prompt, variants.a).prompt, prompt);

  const b = applyVariant(prompt, variants.b).prompt;
  assert.ok(b.includes('- We can send a piece for free.'));
  assert.ok(!b.includes("We can't move pieces"));
  assert.equal(b.split('\n').length, prompt.split('\n').length);

  const c = applyVariant(prompt, variants.c).prompt.split('\n');
  assert.equal(c.at(-1), '- Greenpoint has no fitting room.');
  assert.equal(c.length, prompt.split('\n').length + 1);

  assert.throws(() => applyVariant(prompt, variants.d), Stop);
  assert.throws(() => applyVariant(prompt.replace("can't move", 'cannot move'), variants.b), /appears 0 times/);
  assert.throws(() => applyVariant('No list here.', variants.c), Stop);
  assert.throws(() => parseTaskFile('# nothing', 'empty'), Stop);
});

// Every task in harness.json, through the parser and the variant check, so a task file that
// breaks the parser (or a harness.json entry that names a missing file or site) is caught before a run.
test('the real task files still have the shape the harness expects', (t) => {
  assert.ok(Object.keys(config.tasks).length, 'harness.json lists tasks');
  for (const [id, task] of Object.entries(config.tasks)) {
    const site = taskSite(config, id);
    // A site whose tasks live in this repo (a "base" site) has no taskDir: each task's folder is its "dir".
    const home = isDirTask(task) ? taskHome(site, task) : site.taskDir;
    if (!home || !fs.existsSync(home)) {
      t.diagnostic(`${id}: ${site.name}'s task folder isn't on this machine: ${home}`);
      continue;
    }
    if (isDirTask(task) && hasStack(site)) {
      // A task on a stack site: its folder reads, its views name clocks the site defines, and its
      // capture script and functional layer are there.
      const described = describeStackTask(readStackTaskDir(taskRoot(site, task), id), { apps: site.stack.apps });
      assert.ok(described.views.length >= 1, `${id}: views`);
      assert.ok(Object.keys(runClocks(site, { listed: task.clocks ?? null, views: described.views })).length >= 1, `${id}: clocks`);
      if (!task.judge) continue;
      // A judged one: its rubric fits its capture as stage reads it for judging (a judged floor
      // stopped here once, on the scripted checks), and its judge-call builder is there.
      const judged = describeTask(readTaskDir(taskRoot(site, task), id));
      assert.equal(judged.checks.length + judged.scripted.length, judged.counts.checks, `${id}: checks, judged and scripted, as rubric.json counts them`);
      if (judged.counts.judged !== undefined) assert.equal(judged.checks.length, judged.counts.judged, `${id}: judged checks`);
      assert.equal(judged.groups.length, Object.keys(judged.rubric.groups ?? {}).length, `${id}: the judging groups rubric.json lists`);
      for (const rel of [task.judge.builder, ...(task.judge.helpers ?? [])]) assert.ok(fs.existsSync(path.join(home, rel)), `${id}: ${rel}`);
      continue;
    }
    if (isDirTask(task)) {
      // A folder-format task: the folder reads, its rubric fits its capture, and its judge-call builder is there.
      const described = describeTask(readTaskDir(path.join(site.taskDir, task.dir), id));
      assert.ok(described.checks.length > 0 && described.checks.length === described.counts.checks, `${id}: checks, as rubric.json counts them`);
      assert.ok(described.views.length >= 3, `${id}: views`);
      assert.equal(described.groups.length, 12, `${id}: twelve judging groups`);
      for (const rel of [task.judge?.builder ?? 'build/build_judge_calls.py', ...(task.judge?.helpers ?? [])]) {
        assert.ok(fs.existsSync(path.join(site.taskDir, rel)), `${id}: ${rel}`);
      }
      continue;
    }
    const file = path.join(site.taskDir, task.file);
    assert.ok(fs.existsSync(file), `${id}: the task file is where harness.json says: ${file}`);
    const parsed = parseTaskFile(fs.readFileSync(file, 'utf8'), task.file);
    assert.ok(parsed.prompt.length > 200, `${id}: prompt`);
    assert.equal(parsed.snapshotTag, task.tag, `${id}: the snapshot in the task file matches harness.json`);
    assert.ok(parsed.states.length >= 3, `${id}: states`);
    assert.doesNotMatch(parsed.captureExcerpt, /Scored items|Must-pass|Deductions|Flags, not caps|Report under/, `${id}: capture excerpt`);
    // The default variant resolves (none for a task without variants) and leaves states to capture.
    const variant = resolveVariant(id, undefined, parsed.variants, config);
    assert.ok(statesFor(parsed.states, variant).length >= 3, `${id}${variant}: states`);
    for (const each of Object.values(parsed.variants)) {
      assert.ok(applyVariant(parsed.prompt, each).prompt.length > 200, `${each.id} applies`);
    }
  }
});

// Task ids as the archived harness had them (T1 and T2 on its first site): only their form matters here.
const argsConfig = {
  ...config,
  tasks: { T1: { site: 'soren-thorne', file: 'T1-browse.md', tag: 'tasks-base' }, T2: { site: 'soren-thorne', file: 'T2-cart.md', tag: 'tasks-base' } },
  defaults: { ...config.defaults, task: 'T1' },
};

test('arguments are recognised by form, in any order', () => {
  const config = argsConfig;
  const d = config.defaults;
  const effort = d.effort ?? 'medium';
  assert.deepEqual(parseArgs([], config), { task: d.task, variant: undefined, model: d.model, effort, n: d.n });
  assert.deepEqual(parseArgs(['T1', 'b', 'opus', '6'], config), { task: 'T1', variant: 'b', model: 'opus', effort, n: 6 });
  assert.deepEqual(parseArgs(['6', 'OPUS', 'b', 't1'], config), { task: 'T1', variant: 'b', model: 'opus', effort, n: 6 });
  assert.deepEqual(parseArgs(['T1b', 'haiku,'], config), { task: 'T1', variant: 'b', model: 'haiku', effort, n: d.n });
  assert.deepEqual(parseArgs(['t2', 'fable'], config), { task: 'T2', variant: undefined, model: 'fable', effort, n: d.n });
  // Retired tasks are refused like any other id harness.json doesn't list.
  assert.throws(() => parseArgs(['T3'], config), /"T3" isn't one of the tasks\. Tasks: T1, T2/);
  assert.throws(() => parseArgs(['Tn'], config), /Didn't recognise "Tn"/);

  // An effort is one more word recognised by its form. It is the task-runner's.
  assert.deepEqual(parseArgs(['T1', 'b', 'opus', 'high', '6'], config), { task: 'T1', variant: 'b', model: 'opus', effort: 'high', n: 6 });
  assert.deepEqual(parseArgs(['3', 'XHIGH,', 'haiku', 't2'], config), { task: 'T2', variant: undefined, model: 'haiku', effort: 'xhigh', n: 3 });
  for (const level of ['low', 'medium', 'high', 'xhigh', 'max']) assert.equal(parseArgs([level], config).effort, level);
  assert.equal(parseArgs(['high', 'HIGH'], config).effort, 'high', 'the same effort twice is not a conflict');
  assert.throws(() => parseArgs(['high', 'low'], config), /Two different efforts given/);
  assert.throws(() => parseArgs(['ultra'], config), /Didn't recognise "ultra"[\s\S]*efforts low, medium, high, xhigh, max/);
  assert.throws(() => parseArgs(['very-high'], config), /Didn't recognise/);
  // The default is harness.json's, and "medium" for a harness.json written before efforts existed.
  const { effort: _none, ...olderDefaults } = d;
  assert.equal(parseArgs([], { ...config, defaults: olderDefaults }).effort, 'medium');
  assert.equal(parseArgs([], { ...config, defaults: { ...d, effort: 'low' } }).effort, 'low');
  assert.throws(() => parseArgs([], { ...config, defaults: { ...d, effort: 'extreme' } }), /defaults\.effort is "extreme"/);

  assert.throws(() => parseArgs(['gpt-5'], config), /isn't a model this harness runs/);
  assert.throws(() => parseArgs(['sonnet-4.5'], config), /isn't a model this harness runs/);
  assert.throws(() => parseArgs(['claude-3-opus'], config), /isn't a model this harness runs/);
  assert.throws(() => parseArgs(['T7'], config), /isn't one of the tasks/);
  assert.throws(() => parseArgs(['opus', 'sonnet'], config), /Two different models/);
  assert.throws(() => parseArgs(['0'], config), /between 1 and/);
  assert.throws(() => parseArgs(['quickly'], config), /Didn't recognise/);
});

test('variants are checked against the task file', () => {
  const variants = { a: {}, b: {} };
  assert.equal(resolveVariant('T1', undefined, variants, config), 'a');
  assert.equal(resolveVariant('T1', 'b', variants, config), 'b');
  assert.throws(() => resolveVariant('T1', 'z', variants, config), /no variant "z"/);
  assert.equal(resolveVariant('T9', undefined, {}, config), '');
  assert.throws(() => resolveVariant('T9', 'a', {}, config), /has no variants/);
});

// The sample with no "### Variants" section and nothing marked for a variant: the shape T1 has now.
const NO_VARIANTS = SAMPLE.replace(/### Variants[\s\S]*?(?=## Rubric)/, '')
  .replace(/^\| X3 .*\n/m, '')
  .replace(/^\*T9b:\* .*\n/m, '');

test('a task with no variants: the parser, the variant, the run name and all three briefs', () => {
  assert.doesNotMatch(NO_VARIANTS, /Variants|T9b/);
  const parsed = parseTaskFile(NO_VARIANTS, 'sample');
  assert.deepEqual(parsed.variants, {});
  assert.equal(parsed.prompt, parseTaskFile(SAMPLE, 'sample').prompt, 'the prompt is read the same way');

  // No letter is asked for and none applies; a letter is refused rather than guessed at.
  const variant = resolveVariant('T9', undefined, parsed.variants, config);
  assert.equal(variant, '');
  assert.throws(() => resolveVariant('T9', 'a', parsed.variants, config), /T9 has no variants, so "a" doesn't apply\. Leave the variant out\./);
  assert.deepEqual(statesFor(parsed.states, variant), ['X1', 'X2']);
  assert.equal(`T9${variant}`, 'T9', 'what the run folder (<stamp>-T9-<model>) and the headings are named with');

  const capture = captureBrief({
    task: 'T9', variant, variantIds: Object.values(parsed.variants).map((v) => v.id),
    baseUrl: 'http://127.0.0.1:4321', site: '/runs/x/site', evalDir: '/runs/x/eval', excerpt: parsed.captureExcerpt,
    clock, nowParam: true, viewport: config.viewport,
  });
  assert.match(capture, /instructions for task T9\. This task has no variants\. Where it says/);
  assert.doesNotMatch(capture, /variant \*\*|don't apply to it/);

  // capture.md describes; the reviewer judges.
  assert.match(capture, /Reviewing it is their job: you record what is there, and you never say what you think of it\./);
  assert.match(capture, /^## capture\.md: what you did and what is on screen, nothing else$/m);
  assert.match(capture, /^\| State \| What I did \| Files \| On screen \|$/m);
  assert.match(capture, /^- whether something works, is clear, good, confusing, consistent or well designed/m);
  assert.match(capture, /^- what the page lacks, leaves out or doesn't say/m);
  assert.match(capture, /^- words that hold the page up against what it ought to be: "still", "only"/m);
  assert.match(capture, /say which step you couldn't take and what you saw instead/);
  assert.doesNotMatch(capture, /finding/, 'an unreachable state is reported, not called a finding');

  const rubric = rubricFile({ task: 'T9', variant, variantText: '', rubric: parsed.rubric });
  assert.ok(rubric.startsWith('# Rubric for T9\n\nThis task has no variants.\n\n## Rubric'), rubric.slice(0, 80));
  assert.doesNotMatch(rubric, /variant \*\*|marked for another variant/);

  const judge = judgeBrief({ task: 'T9', variant, dir: '/judging/abc', hasCaptureNotes: true });
  assert.match(judge, /^You are scoring one design for task T9\. /m);
  assert.match(judge, /^- `rubric\.md`: the rubric \(this task has no variants\)\.$/m);
  assert.match(judge, /"variant": ""/);
  assert.doesNotMatch(judge, /variant in play/);

  // With a variant, the same three name it.
  const withVariant = judgeBrief({ task: 'T9', variant: 'b', dir: '/judging/abc', hasCaptureNotes: true });
  assert.match(withVariant, /for task T9b\. /);
  assert.match(withVariant, /with the variant in play named at the top/);
  assert.ok(rubricFile({ task: 'T9', variant: 'b', variantText: 'x', rubric: parsed.rubric }).startsWith('# Rubric for T9, variant T9b\n'));
});

const item = (id, max, verdict, points, section) => ({ id, title: `Item ${id}`, section, max, verdict, points, evidence: ['screens/A1.png'], note: '' });
const baseScore = () => ({
  task: 'T1', variant: 'a',
  gates: [{ id: 'G1', pass: true, note: '' }],
  items: [item('1', 40, 'full', 40, 'One'), item('2a', 30, 'half', 15, 'One'), item('2b', 15, 'zero', 0, 'Two'), item('3', 15, 'cant_judge', 0, 'Two')],
  deductions: [{ reason: 'Shipping language', points: 5, evidence: ['screens/A1.png'] }],
  caps: [],
  sections: [{ name: 'One', points: 55, max: 70 }, { name: 'Two', points: 0, max: 30 }],
  items_total: 55, deductions_total: 5, total: 50, max_judged: 85, flags: {}, bugs: [],
});

test('score: a correct file passes untouched', () => {
  const { score, problems, corrections, warnings } = checkScore(baseScore(), { task: 'T1', variant: 'a', evidenceFiles: new Set(['screens/A1.png']) });
  assert.deepEqual(problems, []);
  assert.deepEqual(corrections, []);
  assert.deepEqual(warnings, []);
  assert.equal(score.total, 50);
  assert.equal(score.max_judged, 85);
  assert.equal(score.corrections, undefined);
});

test('score: arithmetic is recomputed from the verdicts', () => {
  const raw = baseScore();
  raw.items[1].points = 20; // half of 30 is 15
  raw.items_total = 60;
  raw.total = 99;
  raw.max_judged = 100;
  const { score, corrections } = checkScore(raw, { task: 'T1', variant: 'a' });
  assert.equal(score.items[1].points, 15);
  assert.equal(score.items_total, 55);
  assert.equal(score.total, 50);
  assert.equal(score.max_judged, 85);
  assert.ok(corrections.length >= 4);
  assert.deepEqual(score.corrections, corrections);
});

test('score: caps, the deduction limit and the floor at zero', () => {
  const capped = baseScore();
  capped.caps = [{ reason: 'G3 failed', limit: 50 }, { reason: 'G2 failed', limit: 25 }];
  assert.equal(checkScore(capped).score.total, 25, 'the lowest cap applies');

  const limited = baseScore();
  limited.deductions = Array.from({ length: 6 }, () => ({ reason: 'x', points: 5, evidence: [] }));
  limited.deductions_total = 20; // the rubric's own limit, applied by the judge
  limited.total = 35;
  assert.deepEqual(checkScore(limited).corrections, []);
  limited.deductions_total = 45; // more than the deductions add up to
  assert.equal(checkScore(limited).score.deductions_total, 30);

  const low = baseScore();
  low.items = [item('1', 100, 'zero', 0)];
  assert.equal(checkScore(low).score.total, 0);
});

test('score: the items total is shown next to the total, in RUN.md and in the group summary', () => {
  const lines = (raw) => scoreSummary(checkScore(raw).score);
  // Items 55, a 5-point deduction, 85 of 100 could be judged.
  assert.equal(lines(baseScore())[0], '- **Total: 50** (items 55 − deductions 5) of 85 judged (58.82% of what could be judged)');
  const none = { ...baseScore(), deductions: [], deductions_total: 0, total: 55 };
  assert.equal(lines(none)[0], '- **Total: 55** (items 55, no deductions) of 85 judged (64.71% of what could be judged)');
  const capped = { ...baseScore(), caps: [{ reason: 'G2 failed', limit: 25 }] };
  assert.equal(lines(capped)[0], '- **Total: 25** (items 55 − deductions 5, capped at 25) of 85 judged (29.41% of what could be judged)');
  const loose = { ...baseScore(), caps: [{ reason: 'G2 failed', limit: 90 }] };
  assert.equal(lines(loose)[0], '- **Total: 50** (items 55 − deductions 5) of 85 judged (58.82% of what could be judged)', 'a cap above the total changed nothing');
  const all = { ...baseScore(), items: [item('1', 100, 'full', 100, 'One')], items_total: 100, total: 95, max_judged: 100 };
  assert.equal(lines(all)[0], '- **Total: 95** (items 100 − deductions 5) of 100 judged');

  // The group: an Items column next to Total, and the median before deductions under the median total.
  const meta = (run) => ({ ...META, run, k: Number(run.slice(1)) });
  const second = checkScore({ ...baseScore(), deductions: [{ reason: 'G3', points: 20, evidence: [] }], deductions_total: 20, total: 35 }).score;
  const md = summaryMd('g', [{ meta: meta('r1'), score: checkScore(baseScore()).score }, { meta: meta('r2'), score: second }]);
  assert.match(md, /^\| Run \| Effort \| Total \| Items \| Judged \| Gates failed \| Deductions \| Couldn't judge \|$/m);
  assert.match(md, /^\| \[r1\]\(r1\/RUN\.md\) \| medium \| 50 \| 55 \| 85 \| – \| −5 \| 3 \|$/m);
  assert.match(md, /^\| \[r2\]\(r2\/RUN\.md\) \| medium \| 35 \| 55 \| 85 \| – \| −20 \| 3 \|$/m);
  assert.match(md, /^- Median: \*\*42\.5\*\*\n- Median items total, before deductions: 55$/m);
  const dropped = summaryMd('g', [{ meta: meta('r1'), score: checkScore(baseScore()).score }, { meta: { ...meta('r2'), status: 'dropped' }, score: null }]);
  assert.match(dropped, /^\| \[r2\]\(r2\/RUN\.md\) \| medium \| dropped \| \| \| \| \| \|$/m, 'a dropped run keeps the table square');
});

test("the briefs' examples use the task's own state ids", () => {
  // A table shaped like T1's since rubric v2.
  const excerpt = [
    '**Setup.** Run `npm run dev`.', '', '| | View |', '| --- | --- |',
    '| S1 | `/shop?store=fort-greene`, then open the shop selector |',
    '| L1 | `/shop?store=fort-greene`: the whole page |',
    '| P1 | `/product/cashmere-polo-jumper?store=fort-greene`: before a size, then each size |',
    '| P7 | From L2 (L chosen), open the alpaca from its card |',
  ].join('\n');
  assert.deepEqual(stateExamples(excerpt), { ids: ['S1', 'L1', 'P1', 'P7'], first: 'S1', sized: 'P1', other: 'L1', last: 'P7' });
  const capture = captureBrief({
    task: 'T1', variant: '', variantIds: [], baseUrl: 'http://127.0.0.1:4321', site: '/runs/x/site', evalDir: '/runs/x/eval',
    excerpt, clock, nowParam: true, viewport: config.viewport,
  });
  assert.match(capture, /`<state>` is the id from the table: S1, L1, P1, P7\./);
  assert.match(capture, /\(`P1-xs\.png`, `P1-s\.png` and so on\)/);
  assert.match(capture, /\(`screens\/P1-s\.png`\)/);
  assert.match(capture, /\(`P1-accordions\.png`\)/);
  assert.match(capture, /\("S1, then…", "From S1…"\)/);
  assert.match(capture, /await shoot\(page, 'P1', 's', \{ focus: '\.buy-box' \}\); +\/\/ screens\/P1-s\.png/);
  assert.doesNotMatch(capture, /\bB\d+\b|\bC3\b/, 'no ids from another table');

  const judge = judgeBrief({ task: 'T1', variant: '', dir: '/judging/abc', hasCaptureNotes: true, examples: stateExamples(excerpt) });
  assert.match(judge, /\(`P1\.png`\)/);
  assert.match(judge, /"evidence": \["screens\/S1-focus\.png"\]/);
  assert.doesNotMatch(judge, /\bB\d+\b/);
  // Called without a table, as the previous pilot.mjs does: the ids it always had.
  assert.match(judgeBrief({ task: 'T1', variant: '', dir: '/judging/abc', hasCaptureNotes: true }), /\(`B5\.png`\)/);
});

// A scored run's facts, as run.json holds them, for the group summary.
const META = {
  run: 'r1', group: 'g', k: null, n: 1, task: 'T1', variant: 'a', model: 'sonnet', runnerModels: ['claude-sonnet-5-5'],
  effort: 'medium', runnerEfforts: ['medium'], captureEffort: 'medium', captureEfforts: ['medium'], judgeEffort: 'xhigh', judgeEfforts: ['xhigh'],
  tag: 'tasks-base', commit: 'abc', taskFile: 'T1.md', taskFileMtime: 'now', status: 'scored', dropReason: null,
};

test("score: the rubric's flags pass through untouched and are shown next to the score", () => {
  // T3 asks for two: crossShopStock (a boolean) and reading (one line).
  const raw = baseScore();
  raw.flags = { crossShopStock: true, reading: "Took the change to be a shop switcher;\n  never showed other shops' stock." };
  const { score, problems, corrections } = checkScore(raw, { task: 'T1', variant: 'a' });
  assert.deepEqual(problems, []);
  assert.deepEqual(corrections, []);
  assert.deepEqual(score.flags, raw.flags, 'passed through as written');

  const lines = scoreSummary(score);
  const at = lines.indexOf('- Flags:');
  assert.ok(at > 0, lines.join('\n'));
  assert.deepEqual(lines.slice(at + 1, at + 3), ['  - crossShopStock: true', "  - reading: Took the change to be a shop switcher; never showed other shops' stock."]);
  assert.ok(lines.indexOf("- Couldn't judge: 3 Item 3") < at, 'after the verdict lines');
  assert.ok(!scoreSummary(checkScore(baseScore()).score).includes('- Flags:'), 'nothing for an empty {}');
  assert.ok(!scoreSummary(checkScore({ ...baseScore(), flags: undefined }).score).includes('- Flags:'), 'or none at all');

  // The group summary lists them per run, and only when some run has them.
  const plain = checkScore(baseScore()).score;
  const md = summaryMd('g', [{ meta: META, score }, { meta: { ...META, run: 'r2' }, score: plain }]);
  assert.match(md, /^## Flags\n\nWhat the rubric asked the judge to report next to the score\.\n\n- \[r1\]\(r1\/RUN\.md\)\n  - crossShopStock: true\n  - reading: Took the change to be a shop switcher; never showed other shops' stock\.\n\n## Per item$/m);
  assert.doesNotMatch(md, /\[r2\]\(r2\/RUN\.md\)\n  -/);
  assert.doesNotMatch(summaryMd('g', [{ meta: META, score: plain }]), /## Flags/);
});

test('score: a failed check as a fixed deduction needs no special arithmetic, and is shown next to the check', () => {
  // The rubric says "G3 (−20)". The judge records the check under gates and its cost under deductions,
  // with the check's id as the reason; the fixed deduction stays outside the limit on the small ones.
  const raw = baseScore();
  raw.gates = [{ id: 'G1', pass: true, note: '' }, { id: 'G3', pass: false, note: 'The Breton buy box changed.' }];
  raw.deductions = [
    ...Array.from({ length: 5 }, () => ({ reason: 'Shipping language', points: 5, evidence: ['screens/A1.png'] })),
    { reason: 'G3', points: 20, evidence: ['screens/A1.png'] },
  ];
  raw.deductions_total = 40; // 25 of small deductions, limited to 20, plus 20 in full
  raw.total = 15;
  const { score, problems, corrections } = checkScore(raw, { task: 'T1', variant: 'a' });
  assert.deepEqual(problems, []);
  assert.deepEqual(corrections, [], 'the sum is taken as the judge applied it: nothing to recompute');
  assert.equal(score.total, 15);
  assert.deepEqual(score.caps, [], 'no cap is involved');
  assert.equal(g1Failed(score), false, 'only G1 drops the run');

  const lines = scoreSummary(score);
  assert.ok(lines.includes('- Gates: G1 pass · G3 FAIL −20'), lines.join('\n'));
  assert.ok(lines.includes('  - G3 failed (−20, under deductions): The Breton buy box changed.'), lines.join('\n'));
  assert.ok(lines.some((line) => line.startsWith('- Deductions: −40 (') && line.includes('G3 −20')), lines.join('\n'));
  assert.ok(!lines.some((line) => line.startsWith('- Caps:')));
  // The judge may write the reason longer; the check is still found by its id, and only that check.
  score.deductions.at(-1).reason = 'G3 failed (−20)';
  assert.ok(scoreSummary(score).includes('- Gates: G1 pass · G3 FAIL −20'));
  score.deductions.at(-1).reason = 'G30';
  assert.ok(scoreSummary(score).includes('- Gates: G1 pass · G3 FAIL'));

  // The group table shows it the same way.
  score.deductions.at(-1).reason = 'G3';
  assert.match(summaryMd('g', [{ meta: META, score }]), /^\| \[r1\]\(r1\/RUN\.md\) \| medium \| 15 \| 55 \| 85 \| G3 \(−20\) \| −40 \| 3 \|$/m);

  // A failed check with no deduction of its own (a rubric that caps, or only flags) reads as before.
  const plain = baseScore();
  plain.gates = [{ id: 'G2', pass: false, note: 'n' }];
  const before = scoreSummary(checkScore(plain).score);
  assert.ok(before.includes('- Gates: G2 FAIL'), before.join('\n'));
  assert.ok(before.includes('  - G2 failed: n'));

  // And the judge is told where each form goes.
  const brief = judgeBrief({ task: 'T1', variant: 'a', dir: '/judging/abc', hasCaptureNotes: false });
  assert.match(brief, /\*\*A fixed deduction\*\* \("G3 \(−20\)"\): record the check under `gates` with `pass` false, and add one entry under `deductions` with the check's id as its `reason` \("G3"\) and those points\. It doesn't count toward the rubric's limit on the small deductions/);
  assert.match(brief, /\*\*A cap\*\*, in a rubric that still has them: add it to `caps` with its limit/);
  assert.match(brief, /"caps": \[\],/);
});

test('score: unusable files are reported, not repaired', () => {
  assert.ok(checkScore(null).problems.length);
  assert.ok(checkScore({ items: [] }).problems.length);
  const bad = baseScore();
  bad.items[0].verdict = 'mostly';
  assert.match(checkScore(bad).problems.join(' '), /verdict "mostly"/);
  const duplicate = baseScore();
  duplicate.items[1].id = '1';
  assert.match(checkScore(duplicate).problems.join(' '), /appears twice/);
});

test('score: warnings for evidence and missing items; G1; statistics', () => {
  const raw = baseScore();
  raw.items[0].evidence = [];
  raw.items[1].evidence = ['screens/missing.png'];
  raw.items.pop();
  raw.max_judged = 85;
  const { warnings } = checkScore(raw, { evidenceFiles: new Set(['screens/A1.png']) });
  assert.match(warnings.join(' | '), /item 1 cites no screenshot/);
  assert.match(warnings.join(' | '), /doesn't exist: screens\/missing\.png/);
  assert.match(warnings.join(' | '), /add up to 85, not 100/);

  assert.equal(g1Failed(baseScore()), false);
  assert.equal(g1Failed({ gates: [{ id: 'G1', pass: false }] }), true);
  assert.equal(median([40, 10, 30]), 30);
  assert.equal(median([40, 10, 30, 20]), 25);
  assert.equal(stdev([5]), null);
  assert.ok(Math.abs(stdev([25, 30]) - 3.5355) < 0.001);
});
