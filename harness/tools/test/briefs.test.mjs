// The capture and judge briefs of task-file tasks on each site. The instructions are the same
// everywhere; the examples in them are the run's site's. The two sites here are the archived
// harness's (Søren & Thorne's first site and Tolliver's), given inline: neither is in harness.json
// now, but their examples (lib/wording.mjs) still shape any task-file brief. (The character-for-
// character comparison with briefs from before sites stays with the archived harness.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadConfig } from '../lib/util.mjs';
import { captureBrief, judgeBrief, stateExamples } from '../lib/briefs.mjs';
import { captureSettings } from '../lib/sites.mjs';
import { wordsFor, NEUTRAL } from '../lib/wording.mjs';

const config = loadConfig();
// The two sites, as the archived harness.json had them (their capture settings are all a brief reads).
const SITES = {
  'soren-thorne': { id: 'soren-thorne', name: 'Søren & Thorne', capture: { now: '2026-11-14T14:00', timezone: 'America/New_York', locale: 'en-US', nowParamTags: ['tasks-base'] } },
  tollivers: { id: 'tollivers', name: "Tolliver's", capture: { now: '2026-11-14T14:00', timezone: 'Europe/London', locale: 'en-GB', nowParamTags: [] } },
};

/** Both briefs for a run of `task` on `site`, built the way `build` and `stage` build them. */
function briefsFor(site, i) {
  const capture = captureSettings(site, i.tag);
  const words = wordsFor(site.id);
  return {
    capture: captureBrief({
      task: i.task, variant: i.variant, variantIds: i.variantIds,
      baseUrl: i.baseUrl, site: i.site, evalDir: i.evalDir, excerpt: i.excerpt,
      clock: capture, nowParam: capture.nowParam, viewport: config.viewport, words,
    }),
    judge: judgeBrief({
      task: i.task, variant: i.variant, dir: i.judgingDir, hasCaptureNotes: i.hasCaptureNotes,
      examples: stateExamples(i.excerpt, words), words,
    }),
  };
}

// A Tolliver's state table, shaped like the Søren & Thorne ones. Its instructions say nothing about a clock.
const TOLLIVERS_EXCERPT = [
  '**Setup.** Run `npm run dev`. Check each state at 1440px wide, starting from an empty basket.',
  '',
  '| | State | What the data says |',
  '| --- | --- | --- |',
  '| M1 | `/menu`: the whole page | 24 dishes in four sections |',
  '| D1 | `/menu/grilled-chicken-roll`: before any option, then each option | two options |',
  '| K1 | D1, then "Add to order", then `/basket` | one line, £8 |',
  '| O1 | K1, then place the order | `/order` |',
].join('\n');

const tolliversInputs = {
  task: 'T4', variant: '', variantIds: [], tag: 'tasks-base', baseUrl: 'http://127.0.0.1:50000',
  site: '/project/runs/x/site', evalDir: '/project/runs/x/eval', excerpt: TOLLIVERS_EXCERPT,
  judgingDir: '/project/judging/ab12cd34', hasCaptureNotes: true,
};

// Søren & Thorne's examples, as they appear in its briefs. None of them may reach another site's.
const SOREN_EXAMPLES = [
  'cashmere', 'fort-greene', 'Fort Greene', 'buy-box', 'buy box', 'open cart', 'how the cart opens', 'picks a size',
  'every size', 'per size', 'chosen size', 'size L', 'size guide', 'chosen shop', 'shop name', 'second shop',
  'announcement bar', 'Add to bag', 'mention delivery', 'crossShopStock', 'Ready time', "name: 'S'", 'product page',
  'then switch', 'the listing',
];
const TOLLIVERS_EXAMPLES = ['grilled-chicken-roll', 'Add to order', 'tollivers-basket', 'tollivers-last-order', 'no-herb-mayo', 'basket', '£', 'menu'];
/** Which of these words the text has. */
const without = (text, words) => words.filter((word) => text.includes(word));
/** A brief without the task's own text (the capture brief quotes the state table), so only its examples are left. */
const examplesOf = (brief) => brief.replace(TOLLIVERS_EXCERPT, '');

/** The parts of a brief that are instructions: its headings and the bold lead-ins of its bullets. */
const skeleton = (text) => ({
  lines: text.split('\n').length,
  headings: text.match(/^#+ .*$/gm),
  leads: text.match(/^\s*- \*\*[^*]+\*\*/gm),
});

test("a Tolliver's run's briefs: the same instructions, with Tolliver's examples", () => {
  const site = SITES.tollivers;
  const { capture, judge } = briefsFor(site, tolliversInputs);

  assert.ok(capture.includes(TOLLIVERS_EXCERPT), 'the capture brief quotes the state table');
  assert.deepEqual(without(examplesOf(capture), SOREN_EXAMPLES), [], 'no Søren & Thorne example in the capture brief');
  assert.deepEqual(without(judge, SOREN_EXAMPLES), [], 'nor in the judge brief');
  // Tolliver's own, from its examples rather than from the quoted table. (Prices are in the judge brief's bug.)
  assert.deepEqual(without(examplesOf(capture), TOLLIVERS_EXAMPLES).sort(), TOLLIVERS_EXAMPLES.filter((w) => w !== '£').sort());
  assert.match(capture, /await goto\(page, '\/menu\/grilled-chicken-roll'\);/);
  assert.match(capture, /with nothing carried over: an empty basket and no last order \(nothing in `tollivers-basket` or `tollivers-last-order`\)\./);
  assert.match(capture, /\(`D1-sourdough-roll\.png`, `D1-no-herb-mayo\.png` and so on\), as well as the page before any tick\./, 'the state that asks for each option');
  assert.match(capture, /\("the button reads 'Add to order'"\)/);
  assert.match(judge, /`\[2 ▾\]` is a select/);
  assert.match(judge, /a rubric that asks for `basketMatchesMenu` gets `"basketMatchesMenu": true`/);
  assert.match(judge, /"The basket total says £12\.40; its lines add up to £12\.90\."/);
  assert.match(judge, /\(`screens\/D1-no-herb-mayo-focus\.png`\)/);

  // Only the examples differ: the same sections, bullets and length as a Søren & Thorne run's briefs.
  const soren = briefsFor(SITES['soren-thorne'], tolliversInputs);
  assert.deepEqual(skeleton(capture), skeleton(soren.capture));
  assert.deepEqual(skeleton(judge), skeleton(soren.judge));
  const differing = (a, b) => a.split('\n').filter((line, n) => line !== b.split('\n')[n]).length;
  assert.ok(differing(capture, soren.capture) <= 20, `only the lines with examples differ (${differing(capture, soren.capture)})`);
  assert.ok(differing(judge, soren.judge) <= 8, `only the lines with examples differ (${differing(judge, soren.judge)})`);
});

test("the clock sentence is true on a site whose instructions don't mention a clock", () => {
  const site = SITES.tollivers;
  const { capture } = briefsFor(site, tolliversInputs);
  assert.doesNotMatch(TOLLIVERS_EXCERPT, /clock|time/i);
  const sentence = /Where it says to run `npm run dev`, use the site above instead\. (.*)\n/.exec(capture)[1];
  assert.equal(sentence, 'The kit freezes the browser clock at 2026-11-14T14:00, Europe/London time, in every page it opens.');
  assert.doesNotMatch(capture, /What it says about the clock|instructions ask for|\?now=/, 'nothing about instructions it may not have, or a ?now= it has no use for');
});

test('a site with no examples of its own gets neutral ones, from neither site', () => {
  const site = { id: 'a-third-site', capture: { now: '2026-11-14T14:00', timezone: 'Europe/Paris', nowParamTags: [] } };
  const { capture, judge } = briefsFor(site, tolliversInputs);
  assert.equal(wordsFor(site.id), NEUTRAL);
  const examples = examplesOf(capture) + judge;
  assert.deepEqual(without(examples, SOREN_EXAMPLES), []);
  assert.deepEqual(without(examples, ['grilled-chicken-roll', 'Add to order', 'tollivers', 'herb mayo', 'basket', '£']), []);
  assert.match(capture, /The kit freezes the browser clock at 2026-11-14T14:00, Europe\/Paris time, in every page it opens\./);
  assert.deepEqual(skeleton(capture), skeleton(briefsFor(SITES['soren-thorne'], tolliversInputs).capture));
});

test('a Søren & Thorne tag without ?now= keeps the sentence it always had', () => {
  const { capture } = briefsFor(SITES['soren-thorne'], { ...tolliversInputs, tag: 'eval-base' });
  assert.match(capture, / This version of the site has no `\?now=` support\. The kit freezes the browser clock instead, which is what the instructions ask for\.\n/);
  const withNow = briefsFor(SITES['soren-thorne'], tolliversInputs).capture;
  assert.match(withNow, /What it says about the clock is already done for you: the kit's `goto\(\)` adds `\?now=` to every URL/);
});
