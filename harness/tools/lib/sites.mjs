// Every task belongs to a site, and harness.json's "sites" holds each one:
//
//   name         what RUN.md and the summary call it
//   base         the app's frozen base, a folder in this repo (apps/<app>/base): a task pins it to a
//                commit or tag ("baseRef"), and the run gets it exported from there as one commit.
//                Its tasks name their folders relative to the repo ("dir": "apps/<app>/tasks/<task>/task")
//   sourceRepo   (instead of base) a repo whose tags the site's tasks are cloned from
//   taskDir      (with sourceRepo) the folder its task files are in
//                (both absolute, or relative to the repo the harness lives in)
//   devPort      the port its README gives for the dev server (a run notes when it's taken)
//   capture      what the capture kit applies: the moment the browser clock is
//                frozen at (now), the time zone and locale it runs in, and the
//                tags whose site reads ?now= (nowParamTags)
//
// A task names its site ("site": "<id>"). Tags are looked up per site, so two
// sites can both have a tasks-base tag without one's settings reaching the other.
import path from 'node:path';
import { Stop, REPO, repoPath } from './util.mjs';

/** The site of a run recorded before harness.json had sites: they were all Søren & Thorne runs. */
export const FIRST_SITE = 'soren-thorne';

/** The id of the site a run belongs to, from its state or its run.json. */
export const siteIdOf = (record) => record?.siteId || FIRST_SITE;

const known = (config) => Object.keys(config.sites ?? {}).join(', ') || 'none';

/** A site from harness.json, with its id, checked for what a run needs. `who` says what asked for it. */
export function siteById(config, id, who) {
  const site = config.sites?.[id];
  if (!site || typeof site !== 'object') {
    throw new Stop(`${who} belongs to the site "${id}", which isn't under "sites" in harness.json (sites: ${known(config)}).`);
  }
  const keys = typeof site.base === 'string' ? ['name', 'capture'] : ['name', 'sourceRepo', 'taskDir', 'capture'];
  for (const key of keys) {
    if (site[key] === undefined) throw new Stop(`harness.json: the site "${id}" has no "${key}".`);
  }
  if (typeof site.capture?.now !== 'string') throw new Stop(`harness.json: the site "${id}" has no "capture.now".`);
  // Folders may be given relative to the repo the harness lives in.
  return { id, ...site, sourceRepo: repoPath(site.sourceRepo), taskDir: repoPath(site.taskDir) };
}

/** The site a task in harness.json belongs to. */
export function taskSite(config, taskId) {
  const task = config.tasks?.[taskId];
  if (!task) throw new Stop(`"${taskId}" isn't one of the tasks in harness.json.`);
  if (!task.site) throw new Stop(`harness.json: the task ${taskId} names no "site". Sites: ${known(config)}.`);
  return siteById(config, task.site, `The task ${taskId}`);
}

/** The site a run belongs to (its state or run.json), from harness.json. */
export const runSite = (config, record) => siteById(config, siteIdOf(record), `The run ${record.run}`);

/** What a run records about its site: its base folder in this repo, or the repo it was cloned from. */
export const siteFields = (site) => ({
  siteId: site.id, siteName: site.name, sourceRepo: site.base ? null : site.sourceRepo, ...(site.base ? { basePath: site.base } : {}),
});

/** A task's folder (the one holding instruction.md): relative to the site's taskDir, or to the repo. */
export const taskRoot = (site, taskConfig) => path.resolve(site.taskDir ?? REPO, taskConfig.dir);

/**
 * The folder a task's other files are named from (the judge-call builder, the scorer): the site's
 * taskDir, or, for a task in this repo, the task's own folder (the one holding task/).
 */
export const taskHome = (site, taskConfig) => site.taskDir ?? path.dirname(taskRoot(site, taskConfig));

/**
 * What the capture kit applies on this site, for a run cloned from `tag`:
 * the frozen moment, the time zone and locale, and whether the kit adds ?now=.
 */
export function captureSettings(site, tag) {
  const capture = site.capture;
  return {
    now: capture.now,
    timezone: capture.timezone ?? null,
    locale: capture.locale ?? 'en-US',
    // capture.nowParam: true means the site reads ?now= at every version.
    nowParam: capture.nowParam === true || (capture.nowParamTags ?? []).includes(tag),
  };
}
