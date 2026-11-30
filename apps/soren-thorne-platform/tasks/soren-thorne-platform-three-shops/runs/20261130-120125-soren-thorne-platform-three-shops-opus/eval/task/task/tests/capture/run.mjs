#!/usr/bin/env node
// The scripted capture for this task: every view in ../capture.md that a script can reach the same
// way on any design, and a list of what's left for a capture agent.
//
//   node run.mjs --base-url <clock A's storefront> --kit <kit.json> --out <folder>   capture, then check
//   node run.mjs --out <folder> --check                                             check only (after an agent)
//   options: --views V07,V11  only these views · --jobs 6  pages at once · --fresh  delete the
//            selected views' earlier files first
//
// It drives the harness's capture kit (CAPTURE_KIT_MODULE, with CAPTURE_KIT or --kit naming its
// kit.json): every clock's stack and the sign-ins. Needs Node 22 and Playwright with Chromium.
// Writes <folder>/screens/*.png and <folder>/text/<view>.txt, and in <folder>/capture/script/:
//   result.json  every expected save: made, left for the agent (and why), or moot (page broken)
//   missing.md   the same, for people: the views and saves still missing
//   capture.md   the capture log for what the script did, one "## Vxx" section per view
//   views.json   capture log statuses for the views the script finished (nothing left)
//   check.json   (--check) what's still missing after the agent
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { EXPECTED, VIEW_IDS, JOBS, useKit } from './views.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
// capture.md as these scripts were written for it (r1). A different capture.md gets a warning.
const WRITTEN_FOR = '34132407ae4e9d6a';
let kitDone = async () => {};
const JOB_TIMEOUT_MS = 180_000;

// ------------------------------------------------------------------ arguments and task files

function parseArgs(argv) {
  const args = { jobs: 6 };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const value = () => {
      if (i + 1 >= argv.length) throw new Error(`${a} needs a value`);
      return argv[++i];
    };
    if (a === '--base-url') args.baseUrl = value();
    else if (a === '--out') args.out = value();
    else if (a === '--kit') args.kit = value();
    else if (a === '--views') args.views = value().split(',').map((v) => v.trim().toUpperCase()).filter(Boolean);
    else if (a === '--jobs') args.jobs = Math.max(1, Number(value()) || 1);
    else if (a === '--check') args.check = true;
    else if (a === '--fresh') args.fresh = true;
    else if (a === '--help' || a === '-h') args.help = true;
    else throw new Error(`unknown argument: ${a}`);
  }
  return args;
}

function taskFiles() {
  const captureMd = fs.readFileSync(path.join(HERE, '..', 'capture.md'), 'utf8');
  const views = {};
  for (const line of captureMd.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length >= 5 && /^V\d+$/.test(cells[1] ?? '')) views[cells[1]] = { clocks: cells[2] };
  }
  const sha = crypto.createHash('sha256').update(captureMd).digest('hex').slice(0, 16);
  return { views, sha };
}

// ------------------------------------------------------------------ text sections (the kit's format)

function readSections(file) {
  const sections = new Map();
  if (!fs.existsSync(file)) return sections;
  let key = null;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const match = /^===== (\S+) · .* =====$/.exec(line);
    if (match) {
      key = match[1];
      sections.set(key, [line]);
    } else if (key) {
      sections.get(key).push(line);
    }
  }
  return sections;
}

function writeSections(file, sections) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, [...sections.values()].map((lines) => lines.join('\n').trimEnd()).join('\n\n') + '\n');
}

// ------------------------------------------------------------------ what's on disk

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function disk(outDir) {
  const screensDir = path.join(outDir, 'screens');
  const screens = fs.existsSync(screensDir) ? fs.readdirSync(screensDir).filter((f) => f.endsWith('.png')) : [];
  const texts = new Map();
  const sectionsOf = (view) => {
    if (!texts.has(view)) texts.set(view, readSections(path.join(outDir, 'text', `${view}.txt`)));
    return texts.get(view);
  };
  return { screens, sectionsOf };
}

/** The files a save needs, for one base name: [{ save, files }] with files found ([] = missing). */
function savesOnDisk(base, item, { screens }) {
  const out = [];
  for (const save of item.saves) {
    if (save === 'full') {
      const tile = new RegExp(`^${escape(base)}-full(-\\d+)?\\.png$`);
      out.push({ save, files: screens.filter((f) => tile.test(f)).map((f) => `screens/${f}`) });
    } else out.push({ save, files: screens.includes(`${base}-${save}.png`) ? [`screens/${base}-${save}.png`] : [] });
  }
  if (item.focus) out.push({ save: 'focus', files: screens.includes(`${base}-focus.png`) ? [`screens/${base}-focus.png`] : [] });
  return out;
}

/**
 * Whether an expected save is on disk. Pattern items (V07-alpaca-m-<shop>) are done when any
 * matching state has all its saves; items with alternatives (V14 confirmation or drawer) when one has.
 */
function checkItem(item, state) {
  const bases = item.pattern
    ? [...new Set(state.screens.map((f) => f.replace(/-(open|full|s1|s2|focus)(-\d+)?\.png$/, '')).filter((b) => new RegExp(item.pattern).test(b)))]
    : [item.base, ...(item.alt ?? []).map((d) => `${item.view}-${d}`)];
  const sections = state.sectionsOf(item.view);
  const results = bases.map((base) => {
    if (item.kind === 'storage') return { base, missing: sections.has(base) ? [] : ['text'], files: sections.has(base) ? [`text/${item.view}.txt`] : [] };
    const saves = savesOnDisk(base, item, state);
    const missing = saves.filter((s) => !s.files.length).map((s) => s.save);
    if (item.text !== false && item.saves.length && !sections.has(base)) missing.push('text');
    return { base, missing, files: saves.flatMap((s) => s.files) };
  });
  const complete = results.filter((r) => !r.missing.length);
  if (complete.length) return { done: true, bases: complete.map((r) => r.base), missing: [], files: complete.flatMap((r) => r.files) };
  const partial = results.find((r) => r.files.length) ?? results[0];
  return { done: false, bases: [], missing: (partial ? partial.missing : item.saves) ?? [], files: partial?.files ?? [] };
}

// ------------------------------------------------------------------ running the jobs

async function pool(tasks, size) {
  const queue = [...tasks];
  const workers = Array.from({ length: Math.min(size, queue.length) }, async () => {
    while (queue.length) await queue.shift()();
  });
  await Promise.all(workers);
}

function newViewState() {
  return { logs: new Map(), saved: new Map(), missed: new Map(), broken: null, errors: [] };
}

/** Failures that leave the stacks changed for every view and agent after them: the run exits 3. */
const FATAL = [];

function contextFor(view, job, state) {
  const lines = [];
  state.logs.set(job, lines);
  return {
    fatal: (message) => {
      state.errors.push(`${job}: ${message}`);
      FATAL.push(`${view}: ${message}`);
    },
    log: (line, { first = false } = {}) => (first ? lines.unshift(line) : lines.push(line)),
    saved: (detail, files, used = detail) => state.saved.set(detail, { files, used }),
    miss: (detail, reason) => {
      if (!state.saved.has(detail)) state.missed.set(detail, reason);
    },
    broken: (note) => {
      state.broken ??= note;
    },
  };
}

async function capture({ baseUrl, outDir, views, jobs, fresh, kit }) {
  if (kit) process.env.CAPTURE_KIT ??= path.resolve(kit);
  if (!process.env.CAPTURE_KIT_MODULE) throw Object.assign(new Error('CAPTURE_KIT_MODULE (the harness capture kit) is not set'), { exit: 2 });
  const harnessKit = await import(pathToFileURL(process.env.CAPTURE_KIT_MODULE).href);
  useKit(harnessKit);
  kitDone = harnessKit.done;
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/`);
    if (!response.ok && response.status >= 500) throw new Error(`the home page returned ${response.status}`);
  } catch (error) {
    throw Object.assign(new Error(`The site isn't reachable at ${baseUrl}: ${error.message}`), { exit: 2 });
  }
  if (fresh) {
    const screensDir = path.join(outDir, 'screens');
    for (const view of views) {
      if (fs.existsSync(screensDir)) for (const f of fs.readdirSync(screensDir)) if (f.startsWith(`${view}-`)) fs.rmSync(path.join(screensDir, f));
      fs.rmSync(path.join(outDir, 'text', `${view}.txt`), { force: true });
    }
  }
  const states = Object.fromEntries(views.map((v) => [v, newViewState()]));
  const jobList = [];
  for (const item of EXPECTED) {
    if (item.by !== 'script' || !views.includes(item.view)) continue;
    if (!jobList.some((j) => j.job === item.job)) jobList.push({ job: item.job, view: item.view, writes: !!item.writes });
  }
  const timings = {};
  // The jobs that write to the shop system (reserving a cart) run last, one at a time, after every
  // job that reads stock, so a reservation can't take a piece another view's cart still needs.
  const runJob = ({ job, view }) => async () => {
    const state = states[view];
    const ctx = contextFor(view, job, state);
    const started = Date.now();
    let timer;
    try {
      await Promise.race([
        JOBS[job](ctx),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`timed out after ${JOB_TIMEOUT_MS / 1000}s`)), JOB_TIMEOUT_MS); }),
      ]);
    } catch (error) {
      const message = String(error?.message ?? error).split('\n')[0].slice(0, 300);
      state.errors.push(`${job}: ${message}`);
      for (const item of EXPECTED) {
        if (item.job === job && !state.saved.has(item.detail)) ctx.miss(item.detail, `the script stopped: ${message}`);
      }
    } finally {
      clearTimeout(timer);
      timings[job] = Math.round((Date.now() - started) / 100) / 10;
      process.stdout.write(`  ${job.padEnd(12)} ${timings[job]}s${state.errors.some((e) => e.startsWith(`${job}:`)) ? '  (stopped: see result.json)' : ''}\n`);
    }
  };
  await pool(jobList.filter((j) => !j.writes).map(runJob), jobs);
  await pool(jobList.filter((j) => j.writes).map(runJob), 1);
  await kitDone();
  // Text sections in the order of the views' saves, whatever order the parallel jobs finished in.
  for (const view of views) {
    const file = path.join(outDir, 'text', `${view}.txt`);
    const sections = readSections(file);
    if (!sections.size) continue;
    const order = EXPECTED.filter((i) => i.view === view).flatMap((i) => [i.base, ...(i.alt ?? []).map((d) => `${view}-${d}`)]);
    const sorted = new Map([...sections].sort(([a], [b]) => (order.indexOf(a) + 1 || 999) - (order.indexOf(b) + 1 || 999)));
    writeSections(file, sorted);
  }
  return { states, timings };
}

// ------------------------------------------------------------------ reporting

function report({ views, known, states, outDir, mode, viewsJson, started = 0 }) {
  const state = disk(outDir);
  const result = {};
  for (const view of views) {
    const s = states?.[view];
    const entry = { clocks: known[view]?.clocks ?? '', status: null, saved: [], todo: [] };
    if (!VIEW_IDS.includes(view)) {
      entry.status = 'agent';
      entry.todo.push({ base: `${view}-*`, saves: [], by: 'agent', when: 'always', step: 'the whole view: these scripts were written for an earlier capture.md and don\'t know it' });
      result[view] = entry;
      continue;
    }
    if (s?.broken) {
      entry.status = 'page-broken';
      entry.note = s.broken;
      result[view] = entry;
      continue;
    }
    for (const item of EXPECTED.filter((i) => i.view === view)) {
      const found = checkItem(item, state);
      // Made by this run: the save its job recorded, or for a pattern item (listing-s-p<n>) any save
      // whose name fits the pattern.
      const savedHere = item.pattern
        ? [...(s?.saved.keys() ?? [])].some((d) => new RegExp(item.pattern).test(`${view}-${d}`))
        : !!s?.saved.has(item.detail);
      // Complete on disk but not recorded by its job: this run's own if every file was written after
      // the run started (a save made under another name), else an earlier capture's, left stale.
      const fresh = found.done && found.files.length > 0 && found.files.every((f) => {
        try {
          return fs.statSync(path.join(outDir, f)).mtimeMs >= started;
        } catch {
          return false;
        }
      });
      const madeHere = mode === 'capture' && item.by === 'script' && (savedHere || fresh);
      const stale = mode === 'capture' && item.by === 'script' && found.done && !madeHere;
      const done = found.done && (mode === 'check' || item.by === 'agent' || madeHere);
      if (done) {
        entry.saved.push({ base: found.bases.join(', '), files: found.files });
        continue;
      }
      const todo = { base: item.base, saves: [...item.saves, ...(item.focus ? ['focus'] : []), ...(item.kind === 'storage' ? ['text'] : [])], by: item.by, when: item.when, step: item.step ?? null };
      if (item.by === 'script') {
        todo.step ??= `the ${item.detail.replace(/-/g, ' ')} state, as capture.md's ${view} row describes`;
        todo.reason = s?.missed.get(item.detail)
          ?? (stale ? `files from an earlier capture are on disk (${found.files.slice(0, 3).join(', ')}); this run didn't remake them`
            : found.files.length ? `not all saves were made (missing: ${(found.missing ?? []).join(', ') || 'unknown'})` : 'not saved');
      }
      if (mode === 'check') {
        const logged = viewsJson?.[view];
        if (logged?.status === 'page-broken') todo.resolved = 'the capture log marks the view page-broken';
        else if (logged?.notOffered?.length) todo.resolved = item.when === 'if offered' ? 'not saved; the capture log lists steps the design doesn\'t offer' : 'not saved; check the capture log\'s steps not offered';
      }
      entry.todo.push(todo);
    }
    entry.status = !entry.todo.length ? 'complete' : entry.saved.length ? 'partial' : 'agent';
    result[view] = entry;
  }
  return result;
}

function writeOutputs({ outDir, result, states, baseUrl, seconds, sha, timings, mode }) {
  const dir = path.join(outDir, 'capture', 'script');
  fs.mkdirSync(dir, { recursive: true });
  const views = Object.keys(result);
  const count = (pick) => views.reduce((n, v) => n + pick(result[v]), 0);
  const todoViews = views.filter((v) => result[v].todo.some((t) => !t.resolved));
  const summary = {
    mode, ranAt: new Date().toISOString(), baseUrl: baseUrl ?? null, seconds, captureMd: { sha, writtenFor: WRITTEN_FOR, matches: sha === WRITTEN_FOR },
    counts: { views: views.length, complete: views.filter((v) => result[v].status === 'complete').length, saved: count((e) => e.saved.length), todo: count((e) => e.todo.length) },
    agentViews: todoViews,
    views: result,
    ...(timings ? { timings } : {}),
    ...(states ? { errors: Object.fromEntries(views.filter((v) => states[v]?.errors.length).map((v) => [v, states[v].errors])) } : {}),
  };
  fs.writeFileSync(path.join(dir, mode === 'check' ? 'check.json' : 'result.json'), `${JSON.stringify(summary, null, 2)}\n`);

  const lines = [mode === 'check' ? '# Capture check: what\'s still missing' : '# Scripted capture: what\'s left', ''];
  lines.push(mode === 'check'
    ? `Checked ${summary.ranAt}. ${summary.counts.saved} expected saves are on disk; ${summary.counts.todo} aren't.`
    : `Ran ${summary.ranAt} against ${baseUrl}, in ${seconds}s. The script made ${summary.counts.saved} of the expected saves; ${summary.counts.todo} are left for the capture agent.`);
  if (!summary.captureMd.matches) lines.push('', `**capture.md has changed** since these scripts were written (sha ${sha}, written for ${WRITTEN_FOR}). Check views.mjs against it.`);
  lines.push('');
  const left = views.filter((v) => result[v].todo.length);
  if (!left.length) lines.push('Nothing is missing.');
  for (const v of left) {
    lines.push(`## ${v} (clock ${result[v].clocks})`, '');
    for (const t of result[v].todo) {
      const saves = t.saves.length ? ` (${t.saves.join(', ')})` : '';
      const when = t.when === 'if offered' ? ', if the design offers it' : '';
      lines.push(`- \`${t.base}\`${saves}${when}: ${t.step}${t.reason ? `. The script couldn't: ${t.reason}.` : ''}${t.resolved ? ` *(${t.resolved})*` : ''}`);
    }
    lines.push('');
  }
  const broken = views.filter((v) => result[v].status === 'page-broken');
  if (broken.length) lines.push('## Page broken', '', ...broken.map((v) => `- ${v}: ${result[v].note}`), '');
  if (mode === 'capture') lines.push('## Made by the script', '', ...views.filter((v) => result[v].saved.length).map((v) => `- ${v}: ${result[v].saved.map((s) => `\`${s.base}\``).join(', ')}`), '');
  fs.writeFileSync(path.join(dir, mode === 'check' ? 'check.md' : 'missing.md'), `${lines.join('\n').trimEnd()}\n`);

  if (mode !== 'capture') return summary;
  // The capture log, for the views the script did anything in.
  const log = ['# Capture log (scripted)', ''];
  const statuses = {};
  for (const v of views) {
    const s = states[v];
    if (!s) continue;
    const did = [...s.logs.values()].flat();
    const files = [...new Set(result[v].saved.flatMap((x) => x.files))];
    if (did.length || files.length) {
      log.push(`## ${v}`, '', '**What I did:**', '', ...did.map((l) => `- ${l}`), '');
      if (files.length) log.push(`**Files:** ${files.map((f) => `\`${f}\``).join(', ')}`, '');
    }
    if (result[v].status === 'complete') statuses[v] = { status: 'captured', notOffered: [] };
    if (result[v].status === 'page-broken') statuses[v] = { status: 'page-broken', notOffered: [], note: result[v].note };
  }
  fs.writeFileSync(path.join(dir, 'capture.md'), `${log.join('\n').trimEnd()}\n`);
  fs.writeFileSync(path.join(dir, 'views.json'), `${JSON.stringify(statuses, null, 2)}\n`);
  return summary;
}

// ------------------------------------------------------------------ main

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.out || (!args.check && !args.baseUrl)) {
    console.log('usage: node run.mjs --base-url <url> --kit <kit.json> --out <folder> [--views V07,V11] [--jobs 6] [--fresh]\n       node run.mjs --out <folder> --check');
    process.exit(args.help ? 0 : 2);
  }
  const outDir = path.resolve(args.out);
  const { views: known, sha } = taskFiles();
  const listed = Object.keys(known);
  const views = (args.views ?? listed).filter((v) => {
    if (listed.includes(v)) return true;
    console.warn(`skipping ${v}: capture.md doesn't list it`);
    return false;
  });
  if (sha !== WRITTEN_FOR) console.warn(`capture.md has changed since these scripts were written (sha ${sha}, written for ${WRITTEN_FOR}).`);
  for (const v of VIEW_IDS) if (!listed.includes(v)) console.warn(`${v} is in these scripts but no longer in capture.md: skipped.`);
  const started = Date.now();
  let states = null;
  let timings = null;
  if (!args.check) {
    console.log(`capturing ${views.length} views from ${args.baseUrl} into ${outDir} (${args.jobs} at once)`);
    ({ states, timings } = await capture({ baseUrl: args.baseUrl, outDir, views, jobs: args.jobs, fresh: args.fresh, kit: args.kit }));
  }
  const seconds = Math.round((Date.now() - started) / 100) / 10;
  let viewsJson = null;
  try {
    viewsJson = JSON.parse(fs.readFileSync(path.join(outDir, 'capture', 'views.json'), 'utf8'));
  } catch {
    // no merged capture log yet
  }
  const mode = args.check ? 'check' : 'capture';
  const result = report({ views, known, states, outDir, mode, viewsJson, started });
  const summary = writeOutputs({ outDir, result, states, baseUrl: args.baseUrl, seconds, sha, timings, mode });
  console.log(`${mode === 'check' ? 'checked' : 'done'} in ${seconds}s: ${summary.counts.saved} saves made, ${summary.counts.todo} ${mode === 'check' ? 'missing' : 'left for the agent'}; views complete ${summary.counts.complete} of ${summary.counts.views}`);
  if (summary.agentViews.length) console.log(`views with saves ${mode === 'check' ? 'missing' : 'left'}: ${summary.agentViews.join(', ')}`);
  console.log(`see ${path.join('capture', 'script', mode === 'check' ? 'check.md' : 'missing.md')}`);
  if (FATAL.length) {
    throw Object.assign(new Error(`CAPTURE FAILED: the script changed a stack and couldn't put it back, so later views and agents at that clock would read the wrong stock:\n${FATAL.map((f) => `  ${f}`).join('\n')}`), { exit: 3 });
  }
}

main().then(() => process.exit(0)).catch(async (error) => {
  await kitDone().catch(() => {});
  console.error(error?.message ?? error);
  process.exit(error?.exit ?? 1);
});
