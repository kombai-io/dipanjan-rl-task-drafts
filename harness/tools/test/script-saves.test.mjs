// The scripted capture's saves: kept when the script crashes part way (only what's missing goes to
// the agents), kept as the script made them (put back when an agent deletes or replaces one), and,
// when a capture part goes out again, a note at the top of its brief naming what came back wrong.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runScripted, keepScriptSaves, restoreScriptSaves, saveKey, writeRetryNote, writeRestartNote, leftParts, leftViews, leftoverSection, scriptedSummary } from '../lib/v3/scripted.mjs';

let base;
before(() => {
  base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'script-saves-test-')));
});
after(() => fs.rmSync(base, { recursive: true, force: true }));

// A task's capture script that saves V01 and V02's first save, then crashes before writing result.json;
// its --check reads the disk, as a real one does.
const SCRIPT = `
import fs from 'node:fs';
import path from 'node:path';
const args = process.argv.slice(2);
const out = args[args.indexOf('--out') + 1];
const has = (f) => fs.existsSync(path.join(out, 'screens', f));
if (args.includes('--check')) {
  const item = (base, saves, by = 'script') => ({ base, saves, by, when: 'always', step: 'the ' + base + ' state', ...(by === 'script' ? { reason: 'not saved' } : {}) });
  const view = (expected) => {
    const saved = expected.filter(([b, s]) => has(b + '-' + s + '.png')).map(([b, s]) => ({ base: b, files: ['screens/' + b + '-' + s + '.png'] }));
    const todo = expected.filter(([b, s]) => !has(b + '-' + s + '.png')).map(([b, s, by]) => item(b, [s], by));
    return { clocks: 'A', status: todo.length ? (saved.length ? 'partial' : 'agent') : 'complete', saved, todo };
  };
  const views = { V01: view([['V01-header', 'open']]), V02: view([['V02-menu', 'open'], ['V02-after', 'full'], ['V02-store', 'open', 'agent']]) };
  fs.mkdirSync(path.join(out, 'capture', 'script'), { recursive: true });
  fs.writeFileSync(path.join(out, 'capture', 'script', 'check.json'), JSON.stringify({ mode: 'check', counts: { views: 2, complete: 1, saved: 2, todo: 2 }, agentViews: [], captureMd: { matches: true }, views }));
  fs.writeFileSync(path.join(out, 'capture', 'script', 'check.md'), '# Capture check\\n');
  process.exit(0);
}
fs.mkdirSync(path.join(out, 'screens'), { recursive: true });
fs.writeFileSync(path.join(out, 'screens', 'V01-header-open.png'), 'script header');
fs.writeFileSync(path.join(out, 'screens', 'V02-menu-open.png'), 'script menu');
console.log('saved screens/V02-menu-open.png');
throw new TypeError("Cannot read properties of undefined (reading 'join')");
`;

test('a script that crashes part way: its saves are kept, and the agents get only what is missing', () => {
  const snapshot = path.join(base, 'crash', 'snapshot');
  const evalDir = path.join(base, 'crash', 'eval');
  fs.mkdirSync(path.join(snapshot, 'task', 'tests', 'capture'), { recursive: true });
  fs.mkdirSync(evalDir, { recursive: true });
  fs.writeFileSync(path.join(snapshot, 'task', 'tests', 'capture', 'run.mjs'), SCRIPT);
  const scripted = runScripted({ snapshot, baseUrl: 'http://127.0.0.1:1', evalDir });
  assert.equal(scripted.ok, false);
  assert.equal(scripted.why, 'exited 1');
  assert.equal(scripted.salvaged, true);
  assert.deepEqual(leftViews(scripted.result), ['V02']);
  assert.deepEqual(leftParts([['V01', 'V02']], leftViews(scripted.result)), [{ n: 1, views: ['V02'] }]);
  const todo = scripted.result.views.V02.todo;
  assert.deepEqual(todo.map((t) => [t.base, t.reason ?? null]), [['V02-after', 'the script stopped (exited 1) before making it'], ['V02-store', null]]);
  // The agent's brief lists the script's save as made, and what's left.
  const brief = leftoverSection(scripted.result, ['V02']);
  assert.match(brief, /Already saved by the script \(don't redo these\): `V02-menu`/);
  assert.match(brief, /`V02-after` \(full\): the V02-after state\. \(The script tried this and couldn't: the script stopped \(exited 1\) before making it\.\)/);
  // A result, a log and statuses for the views it finished, as the script would have written.
  const result = JSON.parse(fs.readFileSync(path.join(evalDir, 'capture', 'script', 'result.json'), 'utf8'));
  assert.deepEqual(result.salvaged, { why: 'exited 1' });
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(evalDir, 'capture', 'script', 'views.json'), 'utf8')), { V01: { status: 'captured', notOffered: [] } });
  assert.match(fs.readFileSync(path.join(evalDir, 'capture', 'script', 'capture.md'), 'utf8'), /## V01\n\n\*\*Files:\*\* `screens\/V01-header-open\.png`/);
  assert.match(scriptedSummary(scripted), /^FAILED \(exited 1\) after [\d.]+s; kept what it saved: 2 saves; 1 of 2 views complete; 2 saves left in V02/);
});

test('a script whose check fails too: the agents capture every view, as before', () => {
  const snapshot = path.join(base, 'dead', 'snapshot');
  const evalDir = path.join(base, 'dead', 'eval');
  fs.mkdirSync(path.join(snapshot, 'task', 'tests', 'capture'), { recursive: true });
  fs.mkdirSync(evalDir, { recursive: true });
  fs.writeFileSync(path.join(snapshot, 'task', 'tests', 'capture', 'run.mjs'), 'process.exit(3);\n');
  const scripted = runScripted({ snapshot, baseUrl: 'http://127.0.0.1:1', evalDir });
  assert.equal(scripted.ok, false);
  assert.equal(scripted.salvaged, undefined);
  assert.equal(scripted.result, undefined);
  assert.equal(scriptedSummary(scripted), 'FAILED (exited 3); the capture agents capture every view');
});

test("the script's saves: an agent's deletion or replacement is put back, and its own pictures of them moved aside", () => {
  const evalDir = path.join(base, 'keep', 'eval');
  const keepDir = path.join(base, 'keep', 'state', 'script-saves');
  const screens = path.join(evalDir, 'screens');
  fs.mkdirSync(screens, { recursive: true });
  for (const [f, text] of [['V15-c1-full.png', 'script c1'], ['V15-c1-open.png', 'script c1 open'], ['V08-listing-s-p2-full-01.png', 'p2 one'], ['V08-listing-s-p2-full-02.png', 'p2 two'], ['V30-stock-open.png', 'script stock']]) fs.writeFileSync(path.join(screens, f), text);
  assert.equal(keepScriptSaves(evalDir, keepDir), 5);
  const manifest = JSON.parse(fs.readFileSync(path.join(evalDir, 'capture', 'script', 'saves.json'), 'utf8'));
  assert.deepEqual(manifest.saves.sort(), ['V08-listing-s-p2-full', 'V15-c1-full', 'V15-c1-open', 'V30-stock-open']);
  assert.equal(saveKey('V15-c1-full-01.png'), 'V15-c1-full');

  // The agents: part 3 deleted V15-c1-full.png and saved it again in two pieces; part 1 deleted V08's page 2;
  // part 5 saved over V30's; and an agent added a save of its own.
  fs.rmSync(path.join(screens, 'V15-c1-full.png'));
  fs.writeFileSync(path.join(screens, 'V15-c1-full-01.png'), 'agent c1 a');
  fs.writeFileSync(path.join(screens, 'V15-c1-full-02.png'), 'agent c1 b');
  fs.rmSync(path.join(screens, 'V08-listing-s-p2-full-01.png'));
  fs.rmSync(path.join(screens, 'V08-listing-s-p2-full-02.png'));
  fs.writeFileSync(path.join(screens, 'V30-stock-open.png'), 'agent stock');
  fs.writeFileSync(path.join(screens, 'V15-c3-switched-open.png'), 'agent c3');

  const found = restoreScriptSaves(evalDir, keepDir);
  assert.deepEqual(found.deleted.sort(), ['screens/V08-listing-s-p2-full-01.png', 'screens/V08-listing-s-p2-full-02.png', 'screens/V15-c1-full.png']);
  assert.deepEqual(found.replaced, ['screens/V30-stock-open.png']);
  assert.deepEqual(found.displaced, ['screens/V15-c1-full-01.png', 'screens/V15-c1-full-02.png']);
  assert.deepEqual(found.lost, []);
  assert.equal(fs.readFileSync(path.join(screens, 'V15-c1-full.png'), 'utf8'), 'script c1');
  assert.equal(fs.readFileSync(path.join(screens, 'V30-stock-open.png'), 'utf8'), 'script stock');
  assert.equal(fs.readFileSync(path.join(evalDir, 'capture', 'displaced', 'V15-c1-full-01.png'), 'utf8'), 'agent c1 a');
  assert.ok(fs.existsSync(path.join(screens, 'V15-c3-switched-open.png')), "the agent's own save stays");
  assert.deepEqual(restoreScriptSaves(evalDir, keepDir), { deleted: [], replaced: [], displaced: [], lost: [] }, 'nothing to do the second time');
  assert.equal(restoreScriptSaves(path.join(base, 'nothing-kept'), keepDir), null);
});

test('a retry note: at the top of the brief, naming each save and why, replaced on the next retry', () => {
  const brief = path.join(base, 'retry', 'BRIEF.md');
  fs.mkdirSync(path.dirname(brief), { recursive: true });
  fs.writeFileSync(brief, '# Capture brief\n\nThe views.\n');
  writeRetryNote(brief, { attempt: 2, issues: ["`V10-polo-accordions`: saved without the kit's openAll."], putBack: ['V15-c1-full.png'] });
  writeRetryNote(brief, { attempt: 3, issues: ['`V11-jeans-accordions`: saved without the kit\'s openAll.'], noLog: true });
  const text = fs.readFileSync(brief, 'utf8');
  assert.equal((text.match(/## Your last capture came back incomplete/g) ?? []).length, 1);
  assert.match(text, /^<!-- retry: [^\n]*-->\n## Your last capture came back incomplete\n\nThis is attempt 3\./);
  assert.match(text, /- Your part left no `capture\.md` or no valid `views\.json`/);
  assert.match(text, /- `V11-jeans-accordions`: saved without the kit's openAll\./);
  assert.doesNotMatch(text, /V10-polo-accordions|V15-c1-full/, 'only the latest');
  assert.match(text, /<!-- \/retry -->\n\n?# Capture brief\n\nThe views\.\n$/);
});

test('a part sent out again after its platform was started again: one note at the top, naming the clocks and views, beside any retry note', () => {
  const brief = path.join(base, 'restart', 'BRIEF.md');
  fs.mkdirSync(path.dirname(brief), { recursive: true });
  fs.writeFileSync(brief, '# Capture brief\n\nThe views.\n');
  writeRestartNote(brief, { clocks: ['A'], views: ['V02'] });
  writeRetryNote(brief, { attempt: 2, issues: ['`V02-a`: not saved.'] });
  writeRestartNote(brief, { clocks: ['A', 'D'], views: ['V02', 'V07'] });
  const text = fs.readFileSync(brief, 'utf8');
  assert.equal((text.match(/## The platform was started again/g) ?? []).length, 1, 'a second note replaces the first');
  assert.match(text, /^<!-- restart: [^\n]*-->\n## The platform was started again\n\nThe platform at clocks A, D stopped during your last capture/);
  assert.match(text, /Take again every save of yours at clocks A, D \(V02, V07\)/);
  assert.match(text, /## Your last capture came back incomplete/, 'the retry note stays');
  assert.match(text, /<!-- \/retry -->\n\n?# Capture brief\n\nThe views\.\n$/, 'the brief itself is untouched');
});
