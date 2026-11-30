// Every task belongs to a site, and harness.json's "sites" holds each one:
//
//   name         what RUN.md and the summary call it
//   sourceRepo   the repo whose tags the site's tasks are cloned from
//   taskDir      the folder its task files are in
//                (both absolute, or relative to the repo the harness lives in)
//   devPort      the port its README gives for the dev server (a run notes when it's taken)
//   capture      what the capture kit applies: the moment the browser clock is
//                frozen at (now), the time zone and locale it runs in, and the
//                tags whose site reads ?now= (nowParamTags)
//
// A task names its site ("site": "<id>"). Tags are looked up per site, so two
// sites can both have a tasks-base tag without one's settings reaching the other.
import { Stop, repoPath } from './util.mjs';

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
  for (const key of ['name', 'sourceRepo', 'taskDir', 'capture']) {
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

/** What a run records about its site. */
export const siteFields = (site) => ({ siteId: site.id, siteName: site.name, sourceRepo: site.sourceRepo });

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
    nowParam: (capture.nowParamTags ?? []).includes(tag),
  };
}
