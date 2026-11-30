// A task kept as a folder (Harbor's layout) instead of one task file:
//
//   <task dir>/instruction.md        the prompt, sent as it is
//   <task dir>/tests/rubric.json     every check, guard and gate as a record (the scorer reads it)
//   <task dir>/tests/rubric.md       the same items as written, with the reference tables
//   <task dir>/tests/capture.md      the views to capture and how (the capture agent's brief)
//   <task dir>/tests/scoring.md      how items add up, and the judge-call groups
//
// harness.json names it with "dir" instead of "file":
//   "T1v3": { "site": "soren-thorne-v3", "dir": "task", "tag": "release-2026-11-20",
//             "judge": { "prompt": "judge_prompt.md", "schema": "judge_schema.json" } }
// "dir" and the judge files are relative to the site's taskDir. A judge prompt that
// isn't there yet means the harness's interim prompt (tools/v3/), and the run says so.
//
// Everything here works on a snapshot, so a run is staged, scored and rejudged
// against the files it started with.
import fs from 'node:fs';
import path from 'node:path';
import { Stop, listFiles } from '../util.mjs';

export const isDirTask = (taskConfig) => !!taskConfig && typeof taskConfig.dir === 'string';

const REQUIRED = ['instruction.md', 'tests/rubric.json', 'tests/rubric.md', 'tests/capture.md', 'tests/scoring.md'];

/** Every file in the task folder, as { relative path: text }. Stops when a required one is missing. */
export function readTaskDir(dir, name = 'the task folder', required = REQUIRED) {
  if (!fs.existsSync(dir)) throw new Stop(`${name} isn't where harness.json says: ${dir}`);
  for (const rel of required) {
    if (!fs.existsSync(path.join(dir, rel))) throw new Stop(`${name} has no ${rel} (${dir}).`);
  }
  const files = {};
  for (const rel of listFiles(dir)) {
    if (path.basename(rel).startsWith('.')) continue;
    files[rel] = fs.readFileSync(path.join(dir, rel), 'utf8');
  }
  return files;
}

/** Write a snapshot (from readTaskDir) into a folder. */
export function writeSnapshot(files, dir) {
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  }
}

export const readSnapshot = (dir) => readTaskDir(dir, 'The run\'s copy of its task');

/** The judge prompt and schema a task names, or null where the file isn't there yet. */
export function readJudgeFiles(taskDirRoot, judgeConfig = {}) {
  const read = (rel) => {
    if (!rel) return null;
    const file = path.join(taskDirRoot, rel);
    return fs.existsSync(file) ? { path: file, text: fs.readFileSync(file, 'utf8') } : null;
  };
  return { prompt: read(judgeConfig.prompt), schema: read(judgeConfig.schema) };
}

// ------------------------------------------------------------ parsing

/** The views table in capture.md: [{ id, clocks: ['A'], steps, saved }]. */
export function parseViews(captureMd) {
  const views = [];
  for (const line of captureMd.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length < 5 || !/^V\d+$/.test(cells[1] ?? '')) continue;
    const clocks = cells[2].split(/[,\s]+/).map((c) => c.trim().toUpperCase()).filter((c) => /^[A-Z]$/.test(c));
    views.push({ id: cells[1], clocks, steps: cells[3], saved: cells[4] });
  }
  if (!views.length) throw new Stop('capture.md has no views table (rows like "| V01 | A | … | … |").');
  return views;
}

/** The site paths the views open, without their query strings: /, /shop, /product/<slug>, … */
export function viewPaths(views) {
  const paths = new Set();
  for (const view of views) {
    for (const match of view.steps.matchAll(/`(\/[^`\s]*)`/g)) {
      const p = match[1].split('?')[0];
      if (p && !p.includes('<')) paths.add(p);
    }
  }
  return [...paths].sort();
}

/** The paths each view opens. */
export function pathsByView(views) {
  return Object.fromEntries(views.map((v) => [v.id, viewPaths([v])]));
}

/** Group names from scoring.md's groups table ("| **1 Selector** (2) | …"), by group id. */
export function groupNames(scoringMd) {
  const names = {};
  for (const match of scoringMd.matchAll(/^\|\s*\*\*(\d+)\s+([^*]+?)\*\*/gm)) names[match[1]] = match[2].trim();
  return names;
}

/**
 * The views each group's calls share, from scoring.md's groups table ("Views its calls share"), by
 * group id. The builder reads the same table; a view only a guard reads (V02, for G-clock) is there.
 */
export function groupViews(scoringMd) {
  const views = {};
  for (const line of scoringMd.split('\n')) {
    const m = /^\|\s*\*\*(\d+)\s+[^*]+\*\*[^|]*\|[^|]*\|([^|]*)\|/.exec(line);
    if (m) views[m[1]] = [...new Set([...m[2].matchAll(/V\d+/g)].map((x) => x[0]))];
  }
  return views;
}

/** The text of one H2 section of rubric.md, from its heading to the next H2. */
export function h2Section(markdown, startsWith) {
  const lines = markdown.split('\n');
  const start = lines.findIndex((l) => l.startsWith(`## ${startsWith}`));
  if (start < 0) return '';
  let end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  if (end < 0) end = lines.length;
  return lines.slice(start + 1, end).join('\n').trim();
}

/**
 * rubric.md's intro to each surface (the text between the surface's check table
 * and its first item note: fact tables such as the carts' collection windows),
 * keyed by the surface's name as rubric.json gives it.
 */
export function surfaceIntros(rubricMd, surfaceNames) {
  const intros = {};
  const lines = rubricMd.split('\n');
  for (const name of surfaceNames) {
    const at = lines.findIndex((l) => /^### \d+\.\d+ /.test(l) && l.replace(/^### \d+\.\d+ /, '').trim() === name);
    if (at < 0) continue;
    let i = at + 1;
    while (i < lines.length && !lines[i].trim()) i += 1;
    while (i < lines.length && lines[i].trim().startsWith('|')) i += 1; // the surface's check table
    const body = [];
    for (; i < lines.length && !/^#{2,4} /.test(lines[i]); i += 1) body.push(lines[i]);
    const text = body.join('\n').trim();
    if (text) intros[name] = text;
  }
  return intros;
}

/**
 * The reference the judge needs from rubric.md §1, without the authors' tags:
 * the clocks, the shops, holds, and the terms the notes use.
 */
export function referenceText(rubricMd) {
  const ref = h2Section(rubricMd, '1. Reference');
  const out = [];
  let keep = true;
  for (const line of ref.split('\n')) {
    if (/^\*\*Tags in the tables:\*\*/.test(line) || /^\*\*Failure families:\*\*/.test(line)) keep = false;
    else if (/^\*\*Terms the notes use:\*\*/.test(line) || /^\*\*(Clocks|The three shops)/.test(line)) keep = true;
    if (keep) out.push(line);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

// ------------------------------------------------------------ the task as a whole

/**
 * Everything the harness needs from a snapshot: the rubric records, views,
 * clocks, groups (with their checks, views and the guards their calls report),
 * the guard call, and the diff-decided items.
 */
export function describeTask(files) {
  let rubric;
  try {
    rubric = JSON.parse(files['tests/rubric.json']);
  } catch (error) {
    throw new Stop(`tests/rubric.json isn't valid JSON: ${error.message}`);
  }
  if (!Array.isArray(rubric.items) || !rubric.items.length) throw new Stop('tests/rubric.json has no items.');
  const views = parseViews(files['tests/capture.md']);
  const viewIds = new Set(views.map((v) => v.id));
  const clocks = Object.fromEntries(Object.entries(rubric.clocks ?? {}).map(([k, v]) => [k, v.now]));
  // A scripted check (scripted: true, read from the functional layer: group "S" in the three-shops
  // rubric) is decided by the task's scorer from the functional results, not by a judge, so it
  // belongs to no judging group. It stays in items; checks are the judged ones.
  const isScripted = (i) => i.scripted === true || i.reads === 'functional';
  const checks = rubric.items.filter((i) => i.kind === 'check' && !isScripted(i));
  const scripted = rubric.items.filter((i) => i.kind === 'check' && isScripted(i));
  const guards = rubric.items.filter((i) => i.kind === 'guard');
  const gates = rubric.items.filter((i) => i.kind === 'gate');
  const names = groupNames(files['tests/scoring.md']);
  const tableViews = groupViews(files['tests/scoring.md']);

  const problems = [];
  const groups = {};
  // From revision 9, rubric.json lists the groups itself (name, checks, views); from revision 10 a
  // group can have no checks, its calls judging guards only (groups 10-12). Every listed group is a
  // group, whether or not a check names it.
  const block = rubric.groups && typeof rubric.groups === 'object'
    ? (Array.isArray(rubric.groups) ? Object.fromEntries(rubric.groups.map((g) => [String(g.id), g])) : rubric.groups)
    : null;
  for (const [id, g] of Object.entries(block ?? {})) {
    groups[id] = { id, name: g?.name ?? names[id] ?? `Group ${id}`, checks: [], views: new Set(g?.views ?? []) };
    for (const v of g?.views ?? []) if (!viewIds.has(v)) problems.push(`group ${id} shares ${v}, which capture.md doesn't list`);
  }
  for (const check of checks) {
    const id = String(check.group ?? '');
    if (!id) problems.push(`${check.id} has no group`);
    for (const v of check.views ?? []) if (!viewIds.has(v)) problems.push(`${check.id} reads ${v}, which capture.md doesn't list`);
    if (block && !block[id]) problems.push(`${check.id} names group ${id}, which rubric.json's groups don't list`);
    groups[id] ??= { id, name: names[id] ?? `Group ${id}`, checks: [], views: new Set() };
    groups[id].checks.push(check.id);
    for (const v of check.views ?? []) groups[id].views.add(v);
  }
  const ordered = Object.values(groups).sort((a, b) => Number(a.id) - Number(b.id) || a.id.localeCompare(b.id));
  for (const group of ordered) {
    for (const v of tableViews[group.id] ?? []) group.views.add(v);
    group.views = [...group.views].sort();
    // A guard decided in "own views" is reported by every group call whose views it reads.
    group.guards = guards
      .filter((g) => (g.decided_in ?? []).includes('own views') && (g.views ?? []).some((v) => group.views.includes(v)))
      .map((g) => g.id);
  }
  const guardCall = {
    id: 'guards',
    name: 'Guard call',
    items: [...guards, ...gates].filter((g) => (g.decided_in ?? []).includes('guard call')).map((g) => g.id),
    views: views.map((v) => v.id),
  };
  const fromDiff = guards.filter((g) => (g.decided_in ?? []).includes('diff')).map((g) => g.id);
  if (problems.length) throw new Stop(`The task's rubric doesn't fit its capture:\n${problems.map((p) => `  - ${p}`).join('\n')}`);

  return {
    title: rubric.task, pointsPossible: rubric.points_possible, counts: rubric.counts,
    rubric, items: Object.fromEntries(rubric.items.map((i) => [i.id, i])),
    checks, scripted, guards, gates, clusters: rubric.clusters ?? {},
    views, clocks, groups: ordered, guardCall, fromDiff,
    viewGroups: Object.fromEntries(views.map((v) => [v.id, ordered.filter((g) => g.views.includes(v.id)).map((g) => g.id)])),
    paths: viewPaths(views), pathsByView: pathsByView(views),
    reference: referenceText(files['tests/rubric.md']),
    intros: surfaceIntros(files['tests/rubric.md'], Object.keys(rubric.surfaces ?? {})),
  };
}
