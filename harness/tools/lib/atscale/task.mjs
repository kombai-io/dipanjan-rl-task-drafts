// A folder-format task on a site that runs as a stack (Søren & Thorne at scale). The folder keeps
// Harbor's layout, as Task 1 v3's does, but until the task is designed (step 11) only two files
// are needed:
//
//   instruction.md              the prompt, sent as it is
//   tests/capture.md            the views table: "| V01 | A, B | steps with `/paths` | saves |"
//
// and, when they're there:
//
//   tests/capture/run.mjs       the scripted capture, run with --kit <kit.json> (lib/v3/scripted.mjs)
//   tests/functional/run.mjs    the scripted, functional layer, run against each clock's live stack
//                               (lib/atscale/functional.mjs)
//   tests/rubric.json, rubric.md, scoring.md, judge_prompt.md, judge_schemas.json
//                               the judged layer, in Task 1 v3's shape, with the task's judge-call
//                               builder and scorer named in harness.json ("judge", "scorer")
//
// A task whose harness.json entry has no "judge" is recorded with its evidence and no score: the
// placeholder task step 10 tests the harness with is one.
import { readTaskDir, parseViews, viewPaths, pathsByView } from '../v3/task.mjs';

export const STACK_REQUIRED = ['instruction.md', 'tests/capture.md'];
export const JUDGED_REQUIRED = ['instruction.md', 'tests/rubric.json', 'tests/rubric.md', 'tests/capture.md', 'tests/scoring.md', 'tests/judge_prompt.md', 'tests/judge_schemas.json'];

/** Every file of a stack task's folder; a judged task needs the whole judged layer. */
export function readStackTaskDir(dir, name, { judged = false } = {}) {
  return readTaskDir(dir, name, judged ? JUDGED_REQUIRED : STACK_REQUIRED);
}

/** The app a path belongs to: the app whose prefix it starts with (the site's stack "apps"), else the storefront. */
export function appForPath(pathname, apps = {}, fallback = 'web') {
  let best = null;
  for (const [app, spec] of Object.entries(apps)) {
    const prefix = String(spec?.prefix ?? '').replace(/\/+$/, '');
    if (!prefix) continue;
    if ((pathname === prefix || pathname.startsWith(`${prefix}/`)) && (!best || prefix.length > best.prefix.length)) best = { app, prefix };
  }
  return best?.app ?? fallback;
}

/** What the harness needs from a stack task's snapshot. */
export function describeStackTask(files, { apps = {} } = {}) {
  const views = parseViews(files['tests/capture.md']);
  const paths = viewPaths(views);
  return {
    views,
    paths,
    pathsByView: pathsByView(views),
    pathApps: Object.fromEntries(paths.map((p) => [p, appForPath(p, apps)])),
    hasCaptureScript: typeof files['tests/capture/run.mjs'] === 'string',
    hasFunctional: typeof files['tests/functional/run.mjs'] === 'string',
    // A placeholder says so in its first line, so nobody mistakes it for the task.
    placeholder: /^#?\s*PLACEHOLDER\b/i.test(String(files['instruction.md'] ?? '').trimStart()),
  };
}
