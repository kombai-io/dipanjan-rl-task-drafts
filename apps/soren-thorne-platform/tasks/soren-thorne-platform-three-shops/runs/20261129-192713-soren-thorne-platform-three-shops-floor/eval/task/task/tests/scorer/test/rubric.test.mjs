/* rubric.mjs: a rubric that adds up is read; each kind of inconsistency is refused. The refusals are
   pinned on the test fixture; the task's live rubric is checked to add up, without pinning it. */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { readRubric, parseGroupsTable } from '../src/rubric.mjs';
import { MINI, TESTS, skip } from './helpers.mjs';

const text = fs.readFileSync(path.join(MINI, 'rubric.json'), 'utf8');
const scoring = fs.readFileSync(path.join(MINI, 'scoring.md'), 'utf8');

/** readRubric's errors after changing the parsed fixture (or its scoring.md). */
function errorsAfter(change, changeScoring = (s) => s) {
  const raw = JSON.parse(text);
  change(raw);
  return readRubric(JSON.stringify(raw), { scoring: changeScoring(scoring) }).errors.join('\n');
}
const without = (raw, ...keys) => { for (const k of keys) delete raw[k]; return raw; };

test('the fixture adds up: points from standalone checks and cluster worths, a guard-only group, the strict pass', () => {
  const { rubric, errors, warnings } = readRubric(text, { scoring });
  assert.deepEqual(errors, []);
  assert.deepEqual(warnings, []);
  assert.equal(rubric.pointsPossible, 31);
  assert.deepEqual(rubric.groups.map((g) => [g.id, g.checks.length, g.views, g.guards]), [
    ['1', 4, ['V01', 'V02'], ['G-noise']],
    ['2', 4, ['V03'], ['G-noise', 'G-crit']],
    ['3', 0, ['V04'], ['G-noise']],
  ]);
  assert.deepEqual(rubric.viewGroups, { V01: ['1'], V02: ['1'], V03: ['2'], V04: ['3'] });
  assert.deepEqual(rubric.critical, ['C-1']);
  assert.deepEqual(rubric.criticalGuards, ['G-crit']);
  assert.deepEqual(rubric.guardCall.sort(), ['G-grader', 'G-text']);
  assert.deepEqual(rubric.fromDiff, ['G-red', 'G-limits']);
  assert.deepEqual(rubric.reask, { checks: ['C-1'], guards: ['G-noise', 'G-text', 'G-crit'], from: 'reask_on' });
  assert.equal(rubric.rules.picEvidence, true);
});

test('the live rubric adds up: its counts, its points, and every group covering its checks\' views', { skip }, () => {
  const live = readRubric(fs.readFileSync(path.join(TESTS, 'rubric.json'), 'utf8'), { scoring: fs.readFileSync(path.join(TESTS, 'scoring.md'), 'utf8') });
  assert.deepEqual(live.errors, []);
  const r = live.rubric;
  assert.equal(r.checks.length, r.counts.checks);
  assert.equal(r.guards.length, r.counts.guards);
  const standalone = r.checks.filter((c) => !c.cluster).reduce((a, c) => a + c.points, 0);
  const worths = Object.values(r.clusters).reduce((a, c) => a + c.worth, 0);
  assert.equal(Math.round((standalone + worths) * 1e6) / 1e6, r.pointsPossible);
  assert.equal(r.groups.length, 12);
  for (const c of r.checks) for (const v of c.views ?? []) assert.ok(r.groups.find((g) => g.id === String(c.group)).views.includes(v), `${c.id} reads ${v}`);
});

test('the groups table: ids, checks and views, and "—" for a group with no checks', () => {
  const table = parseGroupsTable(scoring);
  assert.deepEqual(table['1'], { name: 'One', checks: ['S-1', 'S-2', 'A-1', 'B-1A'], views: ['V01', 'V02'] });
  assert.deepEqual(table['3'], { name: 'Three', checks: [], views: ['V04'] });
});

test('refused: an id used twice, a wrong kind, counts off', () => {
  assert.match(errorsAfter((r) => { r.items[1].id = r.items[0].id; }), /used twice/);
  assert.match(errorsAfter((r) => { r.items[0].kind = 'item'; }), /kind must be/);
  assert.match(errorsAfter((r) => { r.counts.checks += 1; }), /counts\.checks/);
  assert.match(readRubric('{').errors.join(), /not valid JSON/);
});

test('refused: points that no longer add up to the total; a standalone check not earning its weight', () => {
  assert.match(errorsAfter((r) => { r.points_possible = 30; }), /points_possible is 30/);
  assert.match(errorsAfter((r) => { r.items.find((i) => i.id === 'S-1').points = 4; }), /standalone check earns its weight/);
});

test('refused: a cluster worth other than its largest member, member points off, a member naming another cluster', () => {
  assert.match(errorsAfter((r) => { r.clusters.pair.worth = 6; }), /cluster pair: worth 6/);
  assert.match(errorsAfter((r) => { r.clusters.pair.member_points['A-2'] = 2; }), /A-2 counts 2 here but weighs 1/);
  assert.match(errorsAfter((r) => { r.items.find((i) => i.id === 'A-1').points = 4; }), /A-1 carries 4 points/);
  assert.match(errorsAfter((r) => { r.items.find((i) => i.id === 'B-1A').cluster = 'pair'; }), /member B-1A names cluster "pair"/);
});

test('refused: a set check without its expected count; a guard that adds points, says nothing of where it\'s decided, or a non-boolean critical', () => {
  assert.match(errorsAfter((r) => { r.items.find((i) => i.id === 'S-2').specific = 'no count'; }), /expected count/);
  assert.match(errorsAfter((r) => { r.items.find((i) => i.id === 'G-noise').points = 5; }), /negative number of points/);
  assert.match(errorsAfter((r) => { delete r.items.find((i) => i.id === 'G-noise').decided_in; }), /decided_in/);
  assert.match(errorsAfter((r) => { r.items.find((i) => i.id === 'G-crit').critical = 'yes'; }), /G-crit: critical must be true or false/);
});

test('refused: scoring.md disagreeing with rubric.json (groups, §1, clusters, the strict pass, a check\'s views)', () => {
  const tableOnly = (r) => without(r, 'groups');
  assert.match(errorsAfter(tableOnly, (s) => s.replace('| S-1, S-2, A-1, B-1A |', '| S-1, S-2, A-1 |')), /group 1: scoring\.md lists S-1, S-2, A-1; the checks naming it are/);
  assert.match(errorsAfter(() => {}, (s) => s.replace('31: 16 from standalone checks', '31: 15 from standalone checks')), /scoring\.md §1 says/);
  assert.match(errorsAfter(() => {}, (s) => s.replace('**pair** (5)', '**pair** (10)')), /cluster pair: scoring\.md says it's worth 10/);
  assert.match(errorsAfter(() => {}, (s) => s.replace('C-1 met, and G-crit doesn\'t fire', 'C-1 met')), /strict pass names C-1; rubric\.json flags C-1, G-crit as critical/);
  assert.match(errorsAfter((r) => { r.items.find((i) => i.id === 'S-1').views = ['V03']; }), /S-1: reads V03/);
  assert.match(errorsAfter(tableOnly, () => ''), /no groups/);
});

test('the groups block: used for the views, checked against scoring.md, enough without it; empty checks allowed', () => {
  const raw = JSON.parse(text);
  const asArray = Object.entries(raw.groups).map(([id, g]) => ({ id, ...g }));
  for (const groups of [asArray, raw.groups]) {
    const { rubric, errors } = readRubric(JSON.stringify({ ...raw, groups }), { scoring });
    assert.deepEqual(errors, []);
    assert.deepEqual(rubric.groups.find((g) => g.id === '3').checks, []);
  }
  const alone = readRubric(text, { scoring: null });
  assert.deepEqual(alone.errors, []);
  assert.deepEqual(alone.rubric.viewGroups.V04, ['3']);
  assert.match(errorsAfter((r) => { r.groups['1'].views = ['V01']; }), /group 1: rubric\.json's groups share V01; scoring\.md V01, V02/);
  assert.match(errorsAfter((r) => { r.groups['3'].checks = ['N-1']; }), /group 3: rubric\.json's groups list N-1; scoring\.md lists /);
  assert.match(errorsAfter((r) => { delete r.groups['3']; }), /group 3: in scoring\.md's table only/);
  assert.match(errorsAfter((r) => { r.groups = 'x'; }), /groups: must be/);
});

test('reask_on: "not_met" only on a critical check, "fires" only on a guard a judge decides', () => {
  assert.match(errorsAfter((r) => { r.items.find((i) => i.id === 'N-1').reask_on = 'not_met'; }), /N-1: reask_on "not_met" is for a critical check/);
  assert.match(errorsAfter((r) => { r.items.find((i) => i.id === 'G-limits').reask_on = 'fires'; }), /G-limits: reask_on "fires" is for a guard a judge decides/);
  assert.match(errorsAfter((r) => { r.items.find((i) => i.id === 'S-1').reask_on = 'fires'; }), /S-1: reask_on "fires" is for a guard/);
  assert.match(errorsAfter((r) => { r.items.find((i) => i.id === 'S-1').reask_on = 'always'; }), /must be "not_met", "fires" or null/);
});

test('which rules: rubric.json\'s revision, else reask_on, else scoring.md\'s revision-9 wording, else as before revision 9', () => {
  const bare = without(JSON.parse(text), 'revision');
  for (const i of bare.items) delete i.reask_on;
  const old = scoring.replace('A judged guard that fires is confirmed', 'A guard');
  const read = (raw, s) => readRubric(JSON.stringify(raw), { scoring: s }).rubric;
  assert.equal(read({ ...bare, revision: 8 }, scoring).rules.picEvidence, false);
  assert.equal(read({ ...bare, revision: 9 }, old).rules.picEvidence, true);
  const before9 = read(bare, old);
  assert.equal(before9.rules.picEvidence, false);
  assert.deepEqual(before9.reask, { checks: ['C-1'], guards: [], from: 'the critical checks (before revision 9)' });
  const worded = read(bare, scoring);
  assert.equal(worded.rules.confirmGuards, true);
  assert.deepEqual(worded.reask.guards, ['G-noise', 'G-text', 'G-crit']);
});
