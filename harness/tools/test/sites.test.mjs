// The sites in harness.json: each task belongs to one, its folders are repo-relative, and each
// site's capture settings are its own, even where two sites' repos share a tag name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { loadConfig, Stop, REPO } from '../lib/util.mjs';
import { FIRST_SITE, siteIdOf, siteById, taskSite, runSite, siteFields, captureSettings, taskRoot, taskHome } from '../lib/sites.mjs';
import { WORDS, NEUTRAL, wordsFor } from '../lib/wording.mjs';

const config = loadConfig();

// The archived harness's two task-file sites, inline: their tag rules are what's tested here.
const OLD = {
  ...config,
  sites: {
    ...config.sites,
    'soren-thorne': { name: 'Søren & Thorne', sourceRepo: '/x/1', taskDir: '/x/t1', capture: { now: '2026-11-14T14:00', timezone: 'America/New_York', locale: 'en-US', nowParamTags: ['tasks-base'] } },
    tollivers: { name: "Tolliver's", sourceRepo: '/x/2', taskDir: '/x/t2', capture: { now: '2026-11-14T14:00', timezone: 'Europe/London', locale: 'en-GB', nowParamTags: [] } },
  },
  tasks: { ...config.tasks, T1: { site: 'soren-thorne', file: 'T1-browse.md', tag: 'tasks-base' } },
};

test('harness.json holds only sites and tasks in this repo, by repo-relative path', () => {
  assert.deepEqual(Object.keys(config.sites), ['soren-thorne-platform']);
  assert.equal(config.sites['soren-thorne-platform'].base, 'apps/soren-thorne-platform/base');
  for (const site of Object.values(config.sites)) {
    for (const key of ['sourceRepo', 'taskDir', 'base']) {
      if (site[key] !== undefined) assert.ok(!path.isAbsolute(site[key]), `${key} is relative to the repo: ${site[key]}`);
    }
  }
  for (const [id, task] of Object.entries(config.tasks)) {
    if (task.dir !== undefined) assert.ok(!path.isAbsolute(task.dir), `${id}: dir is relative`);
  }
  assert.ok(!/\/(Users|home|private)\//.test(JSON.stringify(config)), 'no local path anywhere in harness.json');
  // The shared settings that used to sit next to the one site are under "clone" now.
  assert.equal(config.site, undefined);
  assert.equal(config.clock, undefined);
  assert.deepEqual(Object.keys(config.clone).sort(), ['buildTimeoutSec', 'history', 'neutralRefs', 'previewHost']);
});

test("a site's folders are read relative to the repo the harness lives in; absolute ones stay as they are", () => {
  const site = siteById({ sites: { s: { name: 'S', sourceRepo: 'app/base', taskDir: '/abs/tasks', capture: { now: '2026-01-01T09:00' } } } }, 's', 'test');
  assert.equal(site.sourceRepo, path.join(REPO, 'app', 'base'));
  assert.equal(site.taskDir, '/abs/tasks');
});

test("a site with a base in this repo needs no source repo or task folder; its tasks' folders are repo-relative", () => {
  const site = siteById(config, 'soren-thorne-platform', 'test');
  assert.equal(site.sourceRepo, undefined);
  assert.equal(site.taskDir, undefined);
  const task = config.tasks.placeholder;
  assert.equal(taskRoot(site, task), path.join(REPO, 'apps', 'soren-thorne-platform', 'tasks', 'placeholder', 'task'));
  assert.equal(taskHome(site, task), path.join(REPO, 'apps', 'soren-thorne-platform', 'tasks', 'placeholder'), 'the folder that holds task/, design/ and runs/');
  assert.deepEqual(siteFields(site), { siteId: 'soren-thorne-platform', siteName: 'Søren & Thorne platform', sourceRepo: null, basePath: 'apps/soren-thorne-platform/base' });
  assert.equal(captureSettings(site, 'soren-thorne-platform/base-1').nowParam, true, 'capture.nowParam: ?now= at every version');
  // A site with neither a base nor a source repo stops.
  assert.throws(() => siteById({ sites: { s: { name: 'S', capture: { now: '2026-01-01T09:00' } } } }, 's', 'test'), /has no "sourceRepo"/);
});

test('every task names its site', () => {
  for (const [id, task] of Object.entries(config.tasks)) {
    assert.ok(Object.hasOwn(config.sites, task.site), `${id} names a site that exists: ${task.site}`);
    for (const key of ['site', task.dir ? 'dir' : 'file']) assert.equal(typeof task[key], 'string', `${id}: a task entry gives its ${key}`);
  }
});

test('a tag name two sites share reads ?now= only on the site that lists it', () => {
  const soren = captureSettings(siteById(OLD, 'soren-thorne', 'test'), 'tasks-base');
  const tollivers = captureSettings(siteById(OLD, 'tollivers', 'test'), 'tasks-base');
  assert.deepEqual(soren, { now: '2026-11-14T14:00', timezone: 'America/New_York', locale: 'en-US', nowParam: true });
  assert.deepEqual(tollivers, { now: '2026-11-14T14:00', timezone: 'Europe/London', locale: 'en-GB', nowParam: false });
  // Another Søren & Thorne tag (eval-base was one) gets no ?now= either.
  assert.equal(captureSettings(siteById(OLD, 'soren-thorne', 'test'), 'eval-base').nowParam, false);
  // A site that leaves the locale or time zone out.
  assert.deepEqual(captureSettings({ capture: { now: '2026-01-01T09:00' } }, 'x'), { now: '2026-01-01T09:00', timezone: null, locale: 'en-US', nowParam: false });
});

test('a run recorded before sites existed is a Søren & Thorne run', () => {
  assert.equal(FIRST_SITE, 'soren-thorne');
  assert.equal(siteIdOf({ run: 'old' }), 'soren-thorne');
  assert.equal(siteIdOf({ run: 'old', siteId: null }), 'soren-thorne', 'run.json writes null when nothing was recorded');
  assert.equal(siteIdOf({ run: 'new', siteId: 'tollivers' }), 'tollivers');
  assert.equal(runSite(OLD, { run: 'old' }).id, 'soren-thorne');
  assert.deepEqual(siteFields(runSite(OLD, { siteId: 'tollivers' })), {
    siteId: 'tollivers', siteName: "Tolliver's", sourceRepo: OLD.sites.tollivers.sourceRepo,
  });
});

test('a task or site entry that is wrong stops with what to fix', () => {
  const broken = {
    ...OLD,
    tasks: { ...OLD.tasks, T8: { file: 'T8.md', tag: 'tasks-base' }, T9: { site: 'nowhere', file: 'T9.md', tag: 'tasks-base' } },
    sites: { ...OLD.sites, half: { name: 'Half', sourceRepo: '/x' } },
  };
  assert.throws(() => taskSite(broken, 'T8'), (e) => e instanceof Stop && /the task T8 names no "site"\. Sites: soren-thorne-platform, soren-thorne, tollivers, half/.test(e.message));
  assert.throws(() => taskSite(broken, 'T9'), /The task T9 belongs to the site "nowhere", which isn't under "sites"/);
  assert.throws(() => siteById(broken, 'half', 'test'), /the site "half" has no "taskDir"/);
  assert.throws(() => taskSite(broken, 'T7'), /"T7" isn't one of the tasks/);
  // The others are untouched by it.
  assert.equal(taskSite(broken, 'T1').id, 'soren-thorne');
});

test("each site's brief examples are its own; a site with none gets neutral ones", () => {
  assert.deepEqual(Object.keys(WORDS).sort(), ['soren-thorne', 'tollivers']);
  assert.equal(wordsFor('soren-thorne'), WORDS['soren-thorne']);
  assert.equal(wordsFor('tollivers'), WORDS.tollivers);
  assert.equal(wordsFor('a-third-site'), NEUTRAL);
  assert.equal(wordsFor('toString'), NEUTRAL, 'not something every object has');
  // Every site has every slot the briefs fill.
  const slots = Object.keys(WORDS['soren-thorne']).sort();
  assert.deepEqual(Object.keys(WORDS.tollivers).sort(), slots);
  assert.deepEqual(Object.keys(NEUTRAL).sort(), slots);
});
