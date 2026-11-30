// Settling a judging's answers (lib/v3/judging.mjs settleAnswers()): a group call whose answers are
// partly invalid keeps the valid ones and asks again only for the rest, alone, on the same group;
// an answer we can't use at all, and any single-item call, is asked again whole. The replay reads
// run 20261130-073001-…-opus's committed record: group 10's first answer, which failed on
// G-wrong-shop alone, and the run's own scorer.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { REPO } from '../lib/util.mjs';
import { settleAnswers, callDirs, pendingDir } from '../lib/v3/judging.mjs';
import { loadTaskScorer, v3ScoreLines } from '../lib/v3/scorer.mjs';

const RECORD = path.join(REPO, 'apps', 'soren-thorne-platform', 'tasks', 'soren-thorne-platform-three-shops', 'runs', '20261130-073001-soren-thorne-platform-three-shops-opus', 'eval');
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const GROUP_10 = readJson(path.join(RECORD, 'judging', 'group-10', 'call.json'));
const FIRST_TEXT = fs.readFileSync(path.join(RECORD, 'judging-attempts', 'group-10-1.json'), 'utf8');
const FIRST = JSON.parse(FIRST_TEXT).answers;
const FIRST_PROBLEMS = readJson(path.join(RECORD, 'judging-attempts', 'group-10-1.problems.json'));
// The answer G-wrong-shop got when it was asked again: valid, with scored_by on its instance.
const WRONG_SHOP_VALID = readJson(path.join(RECORD, 'judging', 'group-10', 'answer.json')).answers.find((a) => a.id === 'G-wrong-shop');
const byId = (answers) => Object.fromEntries(answers.map((a) => [a.id, a]));

let scorer;
let root;
before(async () => {
  scorer = await loadTaskScorer(path.join(RECORD, 'task'));
  root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'judging-settle-')));
});
after(() => fs.rmSync(root, { recursive: true, force: true }));

/** A staged call folder as stageV3Calls leaves it, with the judge's answer (text) in it, or none. */
function stagedCall(name, spec, text) {
  const dir = path.join(root, name, 'judging', spec.call);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'BRIEF.md'), `# Judge call ${spec.call}\n`);
  fs.writeFileSync(path.join(dir, 'call.json'), JSON.stringify(spec));
  if (text !== null) fs.writeFileSync(path.join(dir, 'answer.json'), text);
  return { ...spec, id: spec.call, dir, attempts: 1, answers: null };
}

const group10 = (name, text) => stagedCall(name, { call: 'group-10', group: '10', items: GROUP_10.items, mode: 'grouped', critical: false, format: 'grouped_answer' }, text);

/** A stand-in for stageV3Calls: each ask of items alone gets a folder with its call.json and a brief. */
function stager(name) {
  const staged = [];
  const stageAlone = (specs) => specs.map((spec) => {
    const s = { ...spec, id: `alone-${staged.length + 1}`, format: 'grouped_answer', views: GROUP_10.views, hashes: GROUP_10.hashes };
    s.dir = path.join(root, name, 'judging', s.id);
    fs.mkdirSync(s.dir, { recursive: true });
    fs.writeFileSync(path.join(s.dir, 'call.json'), JSON.stringify({ call: s.call, group: s.group, items: s.items, mode: s.mode, format: s.format, views: s.views, hashes: s.hashes }));
    fs.writeFileSync(path.join(s.dir, 'BRIEF.md'), `# Judge call ${s.call}\n`);
    staged.push(s);
    return s;
  });
  return { staged, stageAlone };
}

const settle = (name, calls, stageAlone) => settleAnswers({ calls, scorer, outDir: path.join(root, name, 'eval'), maxAsks: 3, stageAlone });
const attempts = (name) => path.join(root, name, 'eval', 'judging-attempts');
const answer = (dir, answers) => fs.writeFileSync(path.join(dir, 'answer.json'), JSON.stringify({ answers }));

test("replay of group 10: AC-res keeps its first verdict, only G-wrong-shop is asked again, and the call's answer is the merge", () => {
  const call = group10('replay', FIRST_TEXT);
  const { staged, stageAlone } = stager('replay');

  // The first answer: every item valid but G-wrong-shop, for the same problems the record shows.
  const first = settle('replay', [call], stageAlone);
  assert.equal(first.again.length, 1);
  const out = first.again[0];
  assert.deepEqual({ call: out.call, alone: out.alone, items: out.items, kept: out.kept }, { call: 'group-10', alone: true, items: ['G-wrong-shop'], kept: 8 });
  assert.deepEqual(out.problems, FIRST_PROBLEMS);
  assert.equal(staged.length, 1);
  assert.deepEqual({ call: staged[0].call, group: staged[0].group, items: staged[0].items, mode: staged[0].mode }, { call: 'group-10-alone-2', group: '10', items: ['G-wrong-shop'], mode: 'grouped' });
  assert.equal(out.dir, staged[0].dir);
  assert.equal(pendingDir(call), staged[0].dir);
  assert.deepEqual(callDirs(call), [call.dir, staged[0].dir]);
  assert.equal(call.answers, null, 'the call waits for G-wrong-shop');
  assert.equal(call.attempts, 2);
  assert.deepEqual(Object.keys(call.kept), GROUP_10.items.filter((id) => id !== 'G-wrong-shop'));
  assert.equal(call.kept['AC-res'].answer.verdict, 'not_met');
  assert.equal(call.kept['AC-res'].ask, 1);
  assert.deepEqual(call.asks, [{ ask: 1, items: GROUP_10.items, alone: false, problems: FIRST_PROBLEMS }]);
  // The first answer is kept as it was, with its problems; the group's own brief is untouched.
  assert.equal(fs.readFileSync(path.join(attempts('replay'), 'group-10-1.json'), 'utf8'), FIRST_TEXT);
  assert.deepEqual(readJson(path.join(attempts('replay'), 'group-10-1.problems.json')), FIRST_PROBLEMS);
  assert.equal(fs.readFileSync(path.join(call.dir, 'BRIEF.md'), 'utf8'), '# Judge call group-10\n');
  // The alone call's brief says what was wrong, and only with G-wrong-shop.
  const brief = fs.readFileSync(path.join(staged[0].dir, 'BRIEF.md'), 'utf8');
  assert.match(brief, /This is ask 2 of 3\./);
  assert.ok(brief.includes(`- ${FIRST_PROBLEMS[0]}`));
  assert.doesNotMatch(brief, /AC-res/);
  assert.ok(brief.endsWith('# Judge call group-10-alone-2\n'));

  // G-wrong-shop comes back valid: merged into the call's answer.json, in the call's order.
  answer(staged[0].dir, [WRONG_SHOP_VALID]);
  const second = settle('replay', [call], stageAlone);
  assert.deepEqual(second.again, []);
  assert.equal(staged.length, 1, 'nothing more staged');
  assert.equal(call.alone, null);
  assert.ok(!fs.existsSync(staged[0].dir), "the alone call's folder is removed once settled");
  assert.deepEqual(call.answers.map((a) => a.id), GROUP_10.items);
  const settled = byId(call.answers);
  assert.equal(settled['AC-res'].verdict, 'not_met', 'AC-res keeps its first verdict');
  for (const a of FIRST.filter((x) => x.id !== 'G-wrong-shop')) assert.deepEqual(settled[a.id], a, `${a.id} is the first answer's`);
  assert.deepEqual(settled['G-wrong-shop'], WRONG_SHOP_VALID);
  assert.deepEqual(call.problems, []);
  assert.equal(call.unjudged, undefined);
  assert.equal(call.merged, true);
  assert.deepEqual(call.reaskedAlone, ['G-wrong-shop']);
  assert.equal(call.attempts, 2);
  assert.deepEqual(call.asks[1], { ask: 2, items: ['G-wrong-shop'], alone: true, problems: [] });
  // The merged answer.json is what the scorer reads from eval/judging/: valid for every item.
  const merged = fs.readFileSync(path.join(call.dir, 'answer.json'), 'utf8');
  const check = scorer.checkAnswer({ rubric: scorer.rubric, schemas: scorer.schemas, call: GROUP_10, text: merged });
  assert.equal(check.valid, true, check.problems.join('; '));
  assert.equal(byId(check.answers)['AC-res'].verdict, 'not_met');
  // Every ask is kept: the second as its own answer and what it asked.
  assert.deepEqual(readJson(path.join(attempts('replay'), 'group-10-2.json')), { answers: [WRONG_SHOP_VALID] });
  assert.deepEqual(readJson(path.join(attempts('replay'), 'group-10-2.call.json')).items, ['G-wrong-shop']);
  assert.ok(!fs.existsSync(path.join(attempts('replay'), 'group-10-2.problems.json')));
});

test('an answer we can\'t use at all asks the whole group again, as before: not JSON, no answer.json, or every item invalid', () => {
  for (const [name, text, problem] of [
    ['not-json', '{"answers": [', /answer\.json isn't valid JSON/],
    ['no-file', null, /there is no answer\.json/],
    ['all-invalid', JSON.stringify({ answers: FIRST.map(({ grader_text_seen, ...rest }) => rest) }), /'grader_text_seen' is a required property/],
  ]) {
    const call = group10(name, text);
    const { staged, stageAlone } = stager(name);
    const { again } = settle(name, [call], stageAlone);
    assert.deepEqual(again, [call], name);
    assert.equal(staged.length, 0, `${name}: nothing asked alone`);
    assert.equal(call.attempts, 2);
    assert.equal(call.kept, undefined);
    assert.equal(pendingDir(call), call.dir);
    assert.ok(call.problems.some((p) => problem.test(p)), `${name}: ${call.problems.join('; ')}`);
    assert.match(fs.readFileSync(path.join(call.dir, 'BRIEF.md'), 'utf8'), /This is ask 2 of 3\.[\s\S]*# Judge call group-10\n$/);
    assert.ok(!fs.existsSync(path.join(call.dir, 'answer.json')), 'the next ask starts clean');
    assert.equal(fs.existsSync(path.join(attempts(name), 'group-10-1.json')), text !== null);
    assert.ok(fs.existsSync(path.join(attempts(name), 'group-10-1.problems.json')));
  }
});

test('an ask alone that fails again is asked alone again (never the whole group), until the asks run out', () => {
  const call = group10('again', FIRST_TEXT);
  const { staged, stageAlone } = stager('again');
  settle('again', [call], stageAlone);
  // Ask 2 (G-wrong-shop alone) comes back unparseable: ask 3 is G-wrong-shop alone again.
  fs.writeFileSync(path.join(staged[0].dir, 'answer.json'), 'not json');
  const second = settle('again', [call], stageAlone);
  assert.equal(second.again.length, 1);
  assert.deepEqual({ alone: second.again[0].alone, items: second.again[0].items, kept: second.again[0].kept }, { alone: true, items: ['G-wrong-shop'], kept: 8 });
  assert.equal(staged.length, 2);
  assert.equal(staged[1].call, 'group-10-alone-3');
  assert.equal(call.attempts, 3);
  assert.match(fs.readFileSync(path.join(staged[1].dir, 'BRIEF.md'), 'utf8'), /This is ask 3 of 3\.[\s\S]*isn't valid JSON/);
  assert.equal(fs.readFileSync(path.join(attempts('again'), 'group-10-2.json'), 'utf8'), 'not json');
  assert.ok(fs.existsSync(path.join(attempts('again'), 'group-10-2.problems.json')));
  assert.ok(fs.existsSync(path.join(attempts('again'), 'group-10-2.call.json')));
  // Ask 3 is invalid again: the asks are used up. The call keeps its 8 valid answers and the latest
  // invalid one, so the scorer finds G-wrong-shop without an answer and gives no score.
  answer(staged[1].dir, [FIRST.find((a) => a.id === 'G-wrong-shop')]);
  const third = settle('again', [call], stageAlone);
  assert.deepEqual(third.again, []);
  assert.equal(staged.length, 2);
  assert.deepEqual(call.answers.map((a) => a.id), GROUP_10.items.filter((id) => id !== 'G-wrong-shop'));
  assert.equal(byId(call.answers)['AC-res'].verdict, 'not_met');
  assert.deepEqual(call.unjudged, ['G-wrong-shop']);
  assert.ok(call.problems.every((p) => p.startsWith('G-wrong-shop: ')), call.problems.join('; '));
  const merged = readJson(path.join(call.dir, 'answer.json')).answers;
  assert.deepEqual(merged.map((a) => a.id), GROUP_10.items);
  assert.deepEqual(call.asks.map((a) => [a.ask, a.alone, a.items.length]), [[1, false, 9], [2, true, 1], [3, true, 1]]);
  assert.ok(fs.existsSync(path.join(attempts('again'), 'group-10-3.json')));
});

test('two items invalid: both go alone together, and each keeps its valid answer as it comes', () => {
  const broken = FIRST.map((a) => (a.id === 'AC-res' ? (({ grader_text_seen, ...rest }) => rest)(a) : a));
  const call = group10('two', JSON.stringify({ answers: broken }));
  const { staged, stageAlone } = stager('two');
  const first = settle('two', [call], stageAlone);
  assert.deepEqual(first.again.map((a) => [a.items, a.kept]), [[['AC-res', 'G-wrong-shop'], 7]], 'in the call\'s order');
  // G-wrong-shop comes back valid and AC-res doesn't: AC-res alone goes once more.
  answer(staged[0].dir, [broken.find((a) => a.id === 'AC-res'), WRONG_SHOP_VALID]);
  const second = settle('two', [call], stageAlone);
  assert.deepEqual(second.again.map((a) => [a.items, a.kept]), [[['AC-res'], 8]]);
  assert.equal(call.kept['G-wrong-shop'].ask, 2);
  answer(staged[1].dir, [FIRST.find((a) => a.id === 'AC-res')]);
  const third = settle('two', [call], stageAlone);
  assert.deepEqual(third.again, []);
  assert.deepEqual(call.answers.map((a) => a.id), GROUP_10.items);
  assert.deepEqual(call.reaskedAlone, ['AC-res', 'G-wrong-shop']);
  assert.equal(scorer.checkAnswer({ rubric: scorer.rubric, schemas: scorer.schemas, call: GROUP_10, text: fs.readFileSync(path.join(call.dir, 'answer.json'), 'utf8') }).valid, true);
});

test("a single-item call (a guard's confirmation, a critical re-ask) is asked again whole, as before; other calls' answers stand", () => {
  const confirm = stagedCall('confirm', { call: 'confirm-G-wrong-shop-g10-1', group: '10', items: ['G-wrong-shop'], mode: 'per-check', critical: true, format: 'guard_answer' }, JSON.stringify(FIRST.find((a) => a.id === 'G-wrong-shop')));
  const settledCall = group10('confirm', JSON.stringify({ answers: FIRST.map((a) => (a.id === 'G-wrong-shop' ? WRONG_SHOP_VALID : a)) }));
  const { staged, stageAlone } = stager('confirm');
  const { again } = settle('confirm', [settledCall, confirm], stageAlone);
  assert.deepEqual(again, [confirm]);
  assert.equal(staged.length, 0);
  assert.equal(confirm.attempts, 2);
  assert.match(fs.readFileSync(path.join(confirm.dir, 'BRIEF.md'), 'utf8'), /This is ask 2 of 3\./);
  assert.equal(settledCall.answers.length, 9, 'a valid group call settles on its first ask');
  assert.equal(settledCall.attempts, 1);
  assert.equal(settledCall.asks, undefined);
});

test("RUN.md's judging line names the checks re-asked alone, and their calls", () => {
  const score = {
    total: 50, points: { earned: 10, guards: 0, possible: 20 }, share_passed: 0.5, checks_met: 1, checks: 2, strict_pass: false, valid: true,
    critical: {}, guards_fired: [], gates: [], groups_zeroed: [], items: [], mode: 'grouped', judge: 'opus → claude-opus-5-5, effort medium → medium',
    calls: [{ call: 'group-10', items: 9, attempts: 2, alone: ['G-wrong-shop'] }, { call: 'group-11', items: 4, attempts: 1 }],
  };
  const line = (s) => v3ScoreLines(s).find((l) => l.startsWith('- Judging:'));
  assert.equal(line(score), "- Judging: grouped mode, 2 calls, opus → claude-opus-5-5, effort medium → medium; re-asked alone, with the rest of the call's answers kept: G-wrong-shop (group-10)");
  score.calls[1].alone = ['K-3', 'K-cash'];
  assert.match(line(score), /kept: G-wrong-shop \(group-10\); K-3, K-cash \(group-11\)$/);
  score.calls.forEach((c) => delete c.alone);
  assert.equal(line(score), '- Judging: grouped mode, 2 calls, opus → claude-opus-5-5, effort medium → medium');
});
