// The saves a capture agent didn't make: each part's views.json lists them ("unsaved"), each with
// whether the design offers the step and why. A view an agent marked not-reached counts as captured
// only when every save it didn't make is not offered and has a reason, and every save the task's
// script still finds missing is among them. A save said to be not offered only in a log's prose
// sends its part back once for the list and evidence; the second time it is taken, never without a
// stated reason, and flagged.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mergeCaptureLogs, namesSave, settleView, unsavedOf, writeRetryNote } from '../lib/v3/scripted.mjs';
import { captureBriefV3 } from '../lib/v3/briefs.mjs';

let base;
before(() => {
  base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'unsaved-test-')));
});
after(() => fs.rmSync(base, { recursive: true, force: true }));

const ADDS = ['V10-add-polo-xs', 'V10-add-polo-xs-lines', 'V10-add-bag'];
const disabled = (save) => ({ save, offered: false, reason: "the 'Add to pickup cart' button stays disabled", evidence: `capture/parts/2/evidence/${save}.png` });

test('unsaved list: a not-reached view whose saves are all not offered, with reasons, counts as captured', () => {
  const entry = { status: 'not-reached', unsaved: ADDS.map(disabled), notOffered: [], note: 'the adds could not be done' };
  const settled = settleView('V10', entry, [], ADDS);
  assert.equal(settled.status, 'captured');
  assert.equal(settled.statusAsLogged, 'not-reached');
  assert.equal(settled.unsavedProblems, undefined);
  assert.deepEqual(settled.notOffered, ADDS.map((s) => `${s}: the 'Add to pickup cart' button stays disabled`));
  assert.ok(settled.unsaved.every((u) => u.from === 'list' && u.offered === false));
});

test('unsaved list: names without the view id, or with an extension, are the same saves', () => {
  const entry = { status: 'not-reached', unsaved: [disabled('add-polo-xs'), disabled('V10-add-polo-xs-lines.png'), disabled('`V10-add-bag`')] };
  assert.deepEqual(unsavedOf('V10', entry).map((u) => u.save), ADDS);
  assert.equal(settleView('V10', entry, [], ADDS).status, 'captured');
});

test('unsaved list: a save the design offers, one with no flag, or one with no reason keeps the view not-reached', () => {
  const offered = settleView('V10', { status: 'not-reached', unsaved: [disabled(ADDS[0]), { save: ADDS[1], offered: true, reason: 'the drawer closed before the shot' }] }, [], null);
  assert.equal(offered.status, 'not-reached');
  assert.deepEqual(offered.unsavedProblems, ['V10-add-polo-xs-lines (offered, not captured: the drawer closed before the shot)']);
  assert.deepEqual(offered.notOffered, [`${ADDS[0]}: the 'Add to pickup cart' button stays disabled`], 'the save not offered still reaches the judges');

  const unflagged = settleView('V10', { status: 'not-reached', unsaved: [{ save: ADDS[0], reason: 'disabled' }] });
  assert.equal(unflagged.status, 'not-reached');
  assert.match(unflagged.unsavedProblems[0], /doesn't say whether the design offers it/);

  const unexplained = settleView('V10', { status: 'not-reached', unsaved: [{ save: ADDS[0], offered: false, reason: '  ', evidence: 'x.png' }] });
  assert.equal(unexplained.status, 'not-reached');
  assert.deepEqual(unexplained.unsavedProblems, ['V10-add-polo-xs (no reason given)']);
  assert.deepEqual(unexplained.notOffered, [], 'never counted as not offered without a reason');
});

test("unsaved list: a captured view with a save it couldn't take becomes not-reached", () => {
  const settled = settleView('V05', { status: 'captured', unsaved: [{ save: 'V05-jeans-s', offered: true, reason: 'the click timed out' }], notOffered: [] });
  assert.equal(settled.status, 'not-reached');
  assert.equal(settled.statusAsLogged, 'captured');
});

test("unsaved list: a save the script still finds missing, and the agent doesn't list, keeps the view not-reached", () => {
  const settled = settleView('V10', { status: 'not-reached', unsaved: [disabled(ADDS[0])] }, [], ADDS);
  assert.equal(settled.status, 'not-reached');
  assert.deepEqual(settled.unsavedProblems, ["V10-add-polo-xs-lines (not saved, and not in the view's unsaved list under this name)", "V10-add-bag (not saved, and not in the view's unsaved list under this name)"]);
  // A whole view the script didn't know ("V10-*") can't be checked save by save.
  assert.equal(settleView('V10', { status: 'not-reached', unsaved: [disabled(ADDS[0])] }, [], ['V10-*']).status, 'captured');
});

test('unsaved list: a view with nothing unsaved, or a broken page, is left as logged', () => {
  const captured = { status: 'captured', unsaved: [], notOffered: [] };
  assert.equal(settleView('V01', captured), captured);
  const failed = { status: 'not-reached', unsaved: [], note: 'the menu never opened' };
  assert.equal(settleView('V01', failed), failed);
  const broken = { status: 'page-broken', unsaved: [disabled('V01-menu')], note: '500' };
  assert.equal(settleView('V01', broken), broken);
});

test('unsaved list: a save not offered needs evidence, a file the agent saved in the eval folder', () => {
  const evalDir = path.join(base, 'evidence', 'eval');
  fs.mkdirSync(path.join(evalDir, 'capture', 'parts', '2', 'evidence'), { recursive: true });
  fs.writeFileSync(path.join(evalDir, 'capture', 'parts', '2', 'evidence', 'V10-add-bag.png'), 'png');
  const there = settleView('V10', { status: 'not-reached', unsaved: [disabled('V10-add-bag')] }, [], ['V10-add-bag'], { evalDir });
  assert.equal(there.status, 'captured');
  assert.deepEqual(there.unsaved[0].evidence, ['capture/parts/2/evidence/V10-add-bag.png']);

  const none = settleView('V10', { status: 'not-reached', unsaved: [{ ...disabled('V10-add-bag'), evidence: undefined }] }, [], ['V10-add-bag'], { evalDir });
  assert.equal(none.status, 'not-reached');
  assert.deepEqual(none.unsavedProblems, ["V10-add-bag (not offered, but no evidence: a screenshot or the page's text saved of that state)"]);
  assert.deepEqual(none.notOffered, [], 'never counted as not offered without evidence');

  const gone = settleView('V10', { status: 'not-reached', unsaved: [disabled('V10-add-polo-xs')] }, [], ['V10-add-polo-xs'], { evalDir });
  assert.deepEqual(gone.unsavedProblems, ["V10-add-polo-xs (not offered, but its evidence isn't in the eval folder: capture/parts/2/evidence/V10-add-polo-xs.png)"]);
  const outside = settleView('V10', { status: 'not-reached', unsaved: [{ ...disabled('V10-add-bag'), evidence: '../../elsewhere.png' }] }, [], null, { evalDir });
  assert.equal(outside.status, 'not-reached', 'evidence outside the eval folder does not count');
});

test('every save the script still finds missing has to be listed, even in a view logged captured', () => {
  const silent = settleView('V07', { status: 'captured', unsaved: [], notOffered: [] }, [], ['V07-jeans-s']);
  assert.equal(silent.status, 'not-reached');
  assert.deepEqual(silent.unsavedProblems, ["V07-jeans-s (not saved, and not in the view's unsaved list under this name)"]);
  // Listed under a picture's name, or with a placeholder filled in, it is the same save; one entry may name two.
  const listed = settleView('V07', { status: 'captured', unsaved: [
    { save: 'V07-jeans-s-open and V07-jeans-s-full', offered: false, reason: 'no S on the jeans page', evidence: 'e.png' },
    { save: 'V07-listing-s-p2', offered: false, reason: 'one page of results', evidence: 'e.png' },
  ] }, [], ['V07-jeans-s', 'V07-listing-s-p<n>']);
  assert.equal(listed.status, 'captured');
  assert.deepEqual(listed.unsaved.map((u) => u.save), ['V07-jeans-s-open', 'V07-jeans-s-full', 'V07-listing-s-p2']);
  assert.equal(namesSave('V10-add-bag', 'V10-add-bag-full-01'), true);
  assert.equal(namesSave('V10-alpaca-m-<shop>', 'V10-alpaca-m-fort-greene'), true);
  assert.equal(namesSave('V10-add-polo-xs', 'V10-add-polo-xs-lines'), false, 'a save of its own, not a picture of this one');
  assert.equal(namesSave('V01-store', 'V01-storage-st-store'), false);
});

// The dropped run's part 2, as its agent wrote it before the list existed.
const V10_LOG = {
  status: 'not-reached',
  notOffered: ['alpaca-m-<shop>: the product page shows only the current shop (Fort Greene) and has no shop choice of its own'],
  note: "The four adds could not be done. On each page the 'Add to pickup cart' button is disabled once the stock check has finished.",
};
const V10_MD = [
  '## V10', '', '**What I did:** opened each product page in a fresh browser and chose the size.', '',
  '**Files:** none saved for this part. Not saved: `V10-alpaca-m-<shop>`, `V10-add-polo-xs`, `V10-add-polo-xs-lines`, `V10-add-bag`.',
];
const V10_LEFT = ['V10-alpaca-m-<shop>', 'V10-add-polo-xs', 'V10-add-polo-xs-lines', 'V10-add-bag'];

test("prose: a notOffered '<save>: <reason>' and a 'Not saved:' line with the view's note read as not offered", () => {
  const unsaved = unsavedOf('V10', V10_LOG, V10_MD);
  assert.deepEqual(unsaved.map((u) => [u.save, u.from]), [['V10-alpaca-m-<shop>', 'notOffered'], ['V10-add-polo-xs', 'prose'], ['V10-add-polo-xs-lines', 'prose'], ['V10-add-bag', 'prose']]);
  // Once the part has been sent back for the list (proseAccepted), they are taken, and named.
  const settled = settleView('V10', V10_LOG, V10_MD, V10_LEFT, { proseAccepted: true });
  assert.equal(settled.status, 'captured');
  assert.equal(settled.unsavedProblems, undefined);
  assert.equal(settled.notOffered.length, 4, 'the alpaca entry is not repeated');
  assert.match(settled.notOffered[1], /^V10-add-polo-xs: The four adds could not be done\. .* \(read from the capture log's prose\)$/);
  assert.deepEqual(settled.proseAccepted, V10_LEFT);
});

test('prose, the first time: each save said to be not offered only in prose blocks, asking for the unsaved list and evidence', () => {
  const first = settleView('V10', V10_LOG, V10_MD, V10_LEFT);
  assert.equal(first.status, 'not-reached');
  assert.equal(first.statusAsLogged, undefined, 'logged not-reached, and still not-reached');
  assert.deepEqual(first.unsavedProblems.map((p) => p.split(' ')[0]), V10_LEFT);
  assert.match(first.unsavedProblems[0], /^V10-alpaca-m-<shop> \(not offered, but said only in the view's notOffered, not in its `unsaved` list: .*evidence \(a screenshot or the page's text saved of that state\)\)$/);
  assert.match(first.unsavedProblems[1], /^V10-add-polo-xs \(not offered, but said only in your capture\.md's prose, not in its `unsaved` list: /);
  assert.deepEqual(first.notOffered, V10_LOG.notOffered, 'nothing is added for the judges while it blocks');
  assert.equal(first.proseAccepted, undefined);
  // A view logged captured with only prose for its missing saves blocks too.
  const captured = settleView('V10', { ...V10_LOG, status: 'captured' }, V10_MD, V10_LEFT);
  assert.equal(captured.status, 'not-reached');
  assert.equal(captured.statusAsLogged, 'captured');
  // The part's retry note says so, save by save (stage reads each problem as "<save> (<why>)").
  const brief = path.join(base, 'prose-retry', 'BRIEF.md');
  fs.mkdirSync(path.dirname(brief), { recursive: true });
  fs.writeFileSync(brief, '# Capture part 2\n');
  const issues = first.unsavedProblems.map((w) => {
    const [, save, why] = /^(\S+) \((.*)\)$/.exec(w);
    return `\`${save}\`: ${why}.`;
  });
  writeRetryNote(brief, { attempt: 2, issues });
  const note = fs.readFileSync(brief, 'utf8');
  assert.match(note, /- `V10-add-bag`: not offered, but said only in your capture\.md's prose, not in its `unsaved` list: list it there with `"offered"`, a reason and evidence \(a screenshot or the page's text saved of that state\)\./);
  assert.match(note, /# Capture part 2/);
});

test('prose: a save in the unsaved list is held to the list rule whatever the attempt; only prose is let through after the retry', () => {
  const listed = { status: 'captured', unsaved: [{ save: 'V10-add-bag', offered: false, reason: 'disabled' }], notOffered: [] };
  assert.match(settleView('V10', listed, [], ['V10-add-bag'], { proseAccepted: true }).unsavedProblems[0], /no evidence/);
});

test('prose: a save named with no reason anywhere never counts as not offered', () => {
  const first = settleView('V10', { status: 'not-reached', notOffered: [] }, V10_MD, V10_LEFT);
  assert.equal(first.status, 'not-reached');
  assert.ok(first.unsavedProblems.slice(1).every((p) => /said only in your capture\.md's prose/.test(p)));
  const settled = settleView('V10', { status: 'not-reached', notOffered: [] }, V10_MD, V10_LEFT, { proseAccepted: true });
  assert.equal(settled.status, 'not-reached');
  assert.equal(settled.unsavedProblems.length, 4);
  assert.ok(settled.unsavedProblems.every((p) => /no reason given/.test(p)));
  assert.deepEqual(settled.notOffered, []);
  // A step in words is a reason for the saves the prose names; it isn't a save of its own.
  const words = unsavedOf('V03', { status: 'captured', notOffered: ['-expanded: no reveal control', 'choose S on the jeans page: the page offers no S'] }, ['Not saved: `V03-listing-expanded`.']);
  assert.deepEqual(words, [{ save: 'V03-listing-expanded', offered: false, reason: '-expanded: no reveal control; choose S on the jeans page: the page offers no S', from: 'prose' }]);
});

test('prose: a structured list, when there is one, is all that is read', () => {
  const entry = { ...V10_LOG, unsaved: [disabled('V10-add-bag')] };
  assert.deepEqual(unsavedOf('V10', entry, V10_MD).map((u) => u.save), ['V10-add-bag']);
});

test("merge: the part's not-reached V10 is captured in eval/capture/views.json when the script's missing saves are all listed", () => {
  const evalDir = path.join(base, 'merge', 'eval');
  const write = (rel, text) => {
    fs.mkdirSync(path.dirname(path.join(evalDir, rel)), { recursive: true });
    fs.writeFileSync(path.join(evalDir, rel), text);
  };
  write('capture/parts/2/capture.md', `# Log\n\n${V10_MD.join('\n')}\n`);
  write('capture/parts/2/views.json', JSON.stringify({ V10: V10_LOG }));
  const parts = [{ n: 2, views: ['V10'], brief: path.join(evalDir, 'capture', 'parts', '2', 'BRIEF.md') }];
  const read = () => JSON.parse(fs.readFileSync(path.join(evalDir, 'capture', 'views.json'), 'utf8'));
  // The first stage: the log's prose isn't the list, so V10 goes back once.
  assert.deepEqual(mergeCaptureLogs(evalDir, parts, ['V10'], { missing: { V10: V10_LEFT } }), []);
  assert.equal(read().V10.status, 'not-reached');
  assert.equal(read().V10.unsavedProblems.length, 4);
  // After the retry, the same log is taken, and its saves named for the record.
  assert.deepEqual(mergeCaptureLogs(evalDir, parts, ['V10'], { missing: { V10: V10_LEFT }, proseAccepted: true }), []);
  const statuses = read();
  assert.equal(statuses.V10.status, 'captured');
  assert.equal(statuses.V10.statusAsLogged, 'not-reached');
  assert.deepEqual(statuses.V10.proseAccepted, V10_LEFT);
  // One more save left by the script, which the log doesn't name: not reached.
  mergeCaptureLogs(evalDir, parts, ['V10'], { missing: { V10: [...V10_LEFT, 'V10-add-jeans-s'] }, proseAccepted: true });
  const again = JSON.parse(fs.readFileSync(path.join(evalDir, 'capture', 'views.json'), 'utf8'));
  assert.equal(again.V10.status, 'not-reached');
  assert.deepEqual(again.V10.unsavedProblems, ["V10-add-jeans-s (not saved, and not in the view's unsaved list under this name)"]);
});

test('the v3 brief asks for the unsaved list, with the flag and a reason', () => {
  const brief = captureBriefV3({
    site: '/runs/x/site', evalDir: '/runs/x/eval', captureMd: '| View | Clock |\n|---|---|\n| V01 | A |\n', baseUrl: 'http://127.0.0.1:4000',
    clocks: { A: '2026-11-14T14:00' }, views: [{ id: 'V01' }], viewport: { width: 1440, height: 900 }, tileHeight: 2576, part: { n: 1, total: 1, views: ['V01'] },
  });
  assert.match(brief, /"unsaved": \[\{ "save": "V05-jeans-s", "offered": false, "reason": /);
  assert.match(brief, /`"offered": false` means the design gives no way to take the step/);
  assert.match(brief, /Those saves go in `unsaved` with `"offered": true`/);
});
