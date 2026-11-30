// The page compare: for a guard that a file diff can't decide, because the page shares its files
// with pages the agent may change (the shop pages share apps/web/src/features/public/Visit.tsx),
// the harness renders the page on the run's stacks and compares its text with the base's.
//
// harness.json, on the task:
//
//   "pageCompare": {
//     "G-limits": { "paths": ["/shops/red-hook", "/shops/fort-greene", "/shops/greenpoint"],
//                   "clocks": ["A", "C"], "selector": "main#main" }
//   }
//
// Each listed page is rendered with the capture kit (render-text.mjs: the clock frozen, ?now= on the
// URL, as the capture sees it) and the visible text of `selector` (default "main", so the shared
// header and footer don't count) is compared, whitespace collapsed, with the base's at the same
// clock. Any page that reads differently, or no longer renders, fires the guard: it is added to the
// diff guard's result (diff.fired["G-limits"].pages), so the task's scorer decides it as it decides
// the guard's files.
//
// The base's text is kept once per base tree and compare settings (.harness/baselines/<key>/): a
// floor run's own render seeds it (the floor is the base), and a run that finds none renders a fresh
// copy of the base first (pilot.mjs makeBaseline).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, STATE, KIT, readJson, writeJson, Stop } from './util.mjs';

export const RENDERER = path.join(ROOT, 'tools', 'render-text.mjs');
export const BASELINES = path.join(STATE, 'baselines');
const VERSION = 1; // bump when the render or the text it keeps changes, so old baselines aren't used

/** The page's file name, as render-text.mjs writes it. */
export const pageSlug = (p) => String(p).replace(/^\/+/, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'home';

/** Whitespace collapsed: what's compared. */
export const normalText = (text) => String(text ?? '').replace(/\s+/g, ' ').trim();

/**
 * The task's page compares, checked: [{ guard, paths, clocks, selector }]. Clocks default to all of
 * the run's; a clock the run doesn't capture at stops the plan.
 */
export function compareSpecs(pageCompare, runClocks) {
  if (!pageCompare) return [];
  if (typeof pageCompare !== 'object' || Array.isArray(pageCompare)) throw new Stop('harness.json: "pageCompare" is { guard: { paths, clocks?, selector? } }.');
  const letters = Object.keys(runClocks ?? {});
  return Object.entries(pageCompare).map(([guard, spec]) => {
    if (!/^G/.test(guard)) throw new Stop(`harness.json: pageCompare's "${guard}" isn't a guard (a guard's id starts with G).`);
    const paths = Array.isArray(spec?.paths) ? spec.paths.filter((p) => typeof p === 'string' && p.startsWith('/')) : [];
    if (!paths.length) throw new Stop(`harness.json: pageCompare's ${guard} lists no paths (each starting with /).`);
    const clocks = Array.isArray(spec.clocks) && spec.clocks.length ? spec.clocks : letters;
    const unknown = clocks.filter((c) => !letters.includes(c));
    if (unknown.length) throw new Stop(`harness.json: pageCompare's ${guard} reads clock ${unknown.join(', ')}, which the run doesn't capture at (${letters.join(', ')}).`);
    return { guard, paths, clocks, selector: spec.selector || 'main' };
  });
}

/** The baseline's key: the base's tree, what is rendered and how the platform runs. */
export function baselineKey({ baseTree, specs, stack }) {
  const what = { v: VERSION, baseTree, specs, stack: { install: stack.install, build: stack.build, start: stack.start, env: stack.env } };
  return crypto.createHash('sha256').update(JSON.stringify(what)).digest('hex').slice(0, 16);
}

/** Renders one spec's pages with this kit.json into outDir (render-text.mjs). Returns its result.json. */
export function renderPages({ kitFile, spec, outDir, timeoutSec = 300 }) {
  fs.rmSync(outDir, { recursive: true, force: true });
  const run = spawnSync(process.execPath, [RENDERER, '--out', outDir, '--selector', spec.selector, ...spec.clocks.flatMap((c) => ['--clock', c]), '--', ...spec.paths], {
    encoding: 'utf8', timeout: timeoutSec * 1000, env: { ...process.env, CAPTURE_KIT: kitFile, CAPTURE_KIT_MODULE: KIT },
  });
  const result = readJson(path.join(outDir, 'result.json'), null);
  if (!result) return { pages: spec.clocks.flatMap((clock) => spec.paths.map((p) => ({ clock, path: p, ok: false, error: `the renderer didn't finish (exit ${run.status}): ${String(run.stderr || run.error?.message || '').trim().split('\n').slice(-1)[0] ?? ''}` }))) };
  return result;
}

const textAt = (dir, clock, p) => {
  try {
    return fs.readFileSync(path.join(dir, clock, `${pageSlug(p)}.txt`), 'utf8');
  } catch {
    return null;
  }
};

/** Where the two texts first part, with a little of each side. */
function excerpt(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  const from = Math.max(0, i - 40);
  return { at: i, run: a.slice(from, i + 80), base: b.slice(from, i + 80) };
}

/**
 * Compares one spec's run renders (runDir) with the base's (baseDir). Returns
 * { guard, selector, pages: [{ path, clock, same, note?, excerpt? }], changed: ['<path> at <clock>'] }.
 * A page the base didn't render isn't compared (note says so); one the run didn't render is changed.
 */
export function comparePages({ spec, runDir, baseDir, runResult }) {
  const pages = [];
  for (const clock of spec.clocks) {
    for (const p of spec.paths) {
      const base = textAt(baseDir, clock, p);
      const run = textAt(runDir, clock, p);
      if (base === null) {
        pages.push({ path: p, clock, same: null, note: "the base's render of this page is missing, so it isn't compared" });
        continue;
      }
      if (run === null) {
        const error = runResult?.pages?.find((x) => x.clock === clock && x.path === p)?.error;
        pages.push({ path: p, clock, same: false, note: `it didn't render${error ? `: ${error}` : ''}` });
        continue;
      }
      const a = normalText(run);
      const b = normalText(base);
      pages.push(a === b ? { path: p, clock, same: true } : { path: p, clock, same: false, excerpt: excerpt(a, b) });
    }
  }
  return { guard: spec.guard, selector: spec.selector, pages, changed: pages.filter((x) => x.same === false).map((x) => `${x.path} at ${x.clock}`) };
}

/** A baseline folder: texts/<guard>/<clock>/<slug>.txt and baseline.json, or null when it isn't complete. */
export function readBaseline(key) {
  const dir = path.join(BASELINES, key);
  const meta = readJson(path.join(dir, 'baseline.json'), null);
  return meta ? { dir, ...meta } : null;
}

/** Writes a baseline from renders already made: { guard: folder with <clock>/<slug>.txt }. */
export function writeBaseline(key, renders, meta) {
  const dir = path.join(BASELINES, key);
  for (const [guard, from] of Object.entries(renders)) {
    fs.rmSync(path.join(dir, 'texts', guard), { recursive: true, force: true });
    fs.mkdirSync(path.join(dir, 'texts'), { recursive: true });
    fs.cpSync(from, path.join(dir, 'texts', guard), { recursive: true, filter: (src) => !src.endsWith('result.json') });
  }
  writeJson(path.join(dir, 'baseline.json'), { key, ...meta, at: new Date().toISOString() });
  return readBaseline(key);
}

/** RUN.md lines for the page compares. */
export function compareLines(compare) {
  if (!compare) return [];
  if (compare.why) return [`- Page compare: not measured (${compare.why})`];
  const out = [];
  for (const c of compare.guards ?? []) {
    const total = c.pages.length;
    const measured = c.pages.filter((p) => p.same !== null).length;
    out.push(`- Page compare for ${c.guard} (the text of \`${c.selector}\` against the base's, ${compare.baseline?.from ?? 'a baseline'}): ${c.changed.length ? `**${c.changed.length} of ${total} read differently**: ${c.changed.join(', ')}` : `${measured} of ${total} pages read as the base's`}`);
    for (const p of c.pages.filter((x) => x.same === false).slice(0, 6)) {
      out.push(`  - ${p.path} at ${p.clock}: ${p.note ?? `the run reads "…${p.excerpt.run.replace(/\|/g, '\\|')}…"; the base "…${p.excerpt.base.replace(/\|/g, '\\|')}…"`}`);
    }
    for (const p of c.pages.filter((x) => x.same === null).slice(0, 3)) out.push(`  - ${p.path} at ${p.clock}: ${p.note}`);
  }
  return out;
}
