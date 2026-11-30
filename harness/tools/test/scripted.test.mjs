// Scripted capture: the task's own tests/capture/run.mjs runs before any capture agent; the agents
// get only the saves it leaves. These cover the harness side: which parts go out, the brief's list of
// what's left, and merging the logs. (The tests of Task 1 v3's own script stay with the archived
// harness: that task isn't in this repo.)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { leftParts, leftoverSection, mergeCaptureLogs, scriptedSummary, unopenedAccordions } from '../lib/v3/scripted.mjs';
import { captureBriefV3 } from '../lib/v3/briefs.mjs';


let base;
before(() => {
  base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'scripted-test-')));
});
after(() => fs.rmSync(base, { recursive: true, force: true }));

/** A result.json as the script writes it, for three views. */
const RESULT = {
  counts: { views: 3, complete: 1, saved: 3, todo: 3 },
  agentViews: ['V03', 'V07'],
  captureMd: { matches: true },
  views: {
    V03: { clocks: 'A', status: 'partial', saved: [{ base: 'V03-listing', files: [] }], todo: [{ base: 'V03-listing-expanded', saves: ['full'], by: 'agent', when: 'if offered', step: 'if the listing has a control that reveals more pieces, open it and save the page again' }] },
    V07: {
      clocks: 'A', status: 'partial', saved: [{ base: 'V07-polo-before', files: [] }],
      todo: [
        { base: 'V07-alpaca-m-<shop>', saves: ['open', 'full'], by: 'agent', when: 'if offered', step: 'on the alpaca page in M, save it with each shop chosen' },
        { base: 'V07-drawer', saves: ['open', 'full'], by: 'script', when: 'always', step: 'add the polo in XS and save the drawer', reason: 'after XS and "Add to pickup cart", the script saw no stored cart line' },
      ],
    },
    V17: { clocks: 'A', status: 'complete', saved: [{ base: 'V17-9mdx', files: [] }], todo: [] },
  },
};

test('scripted: only the parts with saves left go to agents, cut down to those views; empty parts are dropped', () => {
  const parts = [['V01', 'V02', 'V03'], ['V07', 'V08'], ['V11', 'V12'], ['V16', 'V17']];
  assert.deepEqual(leftParts(parts, ['V03', 'V07']), [{ n: 1, views: ['V03'] }, { n: 2, views: ['V07'] }]);
  assert.deepEqual(leftParts(parts, []), []);
  assert.match(scriptedSummary({ ran: true, ok: true, seconds: 31, result: RESULT }), /3 saves in 31s; 1 of 3 views complete; 3 saves left in V03, V07/);
  assert.match(scriptedSummary({ ran: true, ok: false, why: 'exited 1' }), /FAILED \(exited 1\); the capture agents capture every view/);
});

test("scripted: the agent's brief lists what the script saved and each save left, with its step and why", () => {
  const section = leftoverSection(RESULT, ['V07']);
  assert.match(section, /### V07 \(clock A\)/);
  assert.match(section, /Already saved by the script \(don't redo these\): `V07-polo-before`\./);
  assert.match(section, /- `V07-alpaca-m-<shop>` \(open, full\), only if the design offers it: on the alpaca page in M/);
  assert.match(section, /- `V07-drawer` \(open, full\): add the polo in XS and save the drawer\. \(The script tried this and couldn't: after XS/);
  assert.doesNotMatch(section, /V03/);
  const views = ['V01', 'V03', 'V07', 'V17'].map((id) => ({ id }));
  const brief = captureBriefV3({
    baseUrl: 'http://127.0.0.1:1', site: '/site', evalDir: '/eval', captureMd: '# Capture\n\nviews', clocks: { A: '2026-11-14T14:00' }, views,
    viewport: { width: 1440, height: 900 }, tileHeight: 2576, part: { n: 2, total: 2, views: ['V07'] }, leftover: RESULT,
  });
  assert.match(brief, /A script has already captured most of the views/);
  assert.match(brief, /What's left is split into 2 parts/);
  assert.match(brief, /\*\*Yours is part 2: V07\.\*\*/);
  assert.match(brief, /## What's left for you\n\n### V07/);
  assert.match(brief, /your section for it covers only the steps you took/);
  // A single part for some views still says which views are the agent's.
  const one = captureBriefV3({
    baseUrl: 'http://127.0.0.1:1', site: '/site', evalDir: '/eval', captureMd: '# Capture\n\nviews', clocks: { A: '2026-11-14T14:00' }, views,
    viewport: { width: 1440, height: 900 }, tileHeight: 2576, part: { n: 1, total: 1, views: ['V03'] }, leftover: RESULT,
  });
  assert.match(one, /\*\*Yours is part 1: V03\.\*\*/);
  assert.doesNotMatch(one, /split into/);
  // Without a script, the brief is as before.
  const old = captureBriefV3({
    baseUrl: 'http://127.0.0.1:1', site: '/site', evalDir: '/eval', captureMd: '# Capture\n\nviews', clocks: { A: '2026-11-14T14:00' }, views,
    viewport: { width: 1440, height: 900 }, tileHeight: 2576, part: { n: 1, total: 4, views: ['V01'] },
  });
  assert.match(old, /The capture is split into 4 parts/);
  assert.doesNotMatch(old, /A script has already/);
});

test("scripted: the logs merge in task order; a view both worked on keeps the script's section, then the agent's lines; the agent's status wins", () => {
  const evalDir = path.join(base, 'merge', 'eval');
  const write = (rel, text) => {
    fs.mkdirSync(path.dirname(path.join(evalDir, rel)), { recursive: true });
    fs.writeFileSync(path.join(evalDir, rel), text);
  };
  write('capture/script/capture.md', '# Capture log (scripted)\n\n## V03\n\n**What I did:**\n\n- clicked Read more\n\n## V17\n\n**What I did:**\n\n- opened the lookup\n');
  write('capture/script/views.json', JSON.stringify({ V17: { status: 'captured', notOffered: [] } }));
  write('capture/parts/1/capture.md', '# Log\n\n## V03\n\n**What I did:** looked for a reveal control\n\n## V17\n\nnot mine\n');
  write('capture/parts/1/views.json', JSON.stringify({ V03: { status: 'captured', notOffered: ['-expanded: no reveal control'] } }));
  const parts = [{ n: 1, views: ['V03'], brief: path.join(evalDir, 'capture', 'parts', '1', 'BRIEF.md') }, { n: 2, views: ['V07'], brief: path.join(evalDir, 'capture', 'parts', '2', 'BRIEF.md') }];
  const incomplete = mergeCaptureLogs(evalDir, parts, ['V03', 'V07', 'V17']);
  assert.deepEqual(incomplete.map((p) => p.n), [2]);
  const md = fs.readFileSync(path.join(evalDir, 'capture.md'), 'utf8');
  assert.match(md, /## V03\n\n\*\*What I did:\*\*\n\n- clicked Read more\n\n\*\*What I did:\*\* looked for a reveal control\n\n## V17\n\n\*\*What I did:\*\*\n\n- opened the lookup/);
  assert.doesNotMatch(md, /not mine/);
  assert.equal((md.match(/^## V03/gm) ?? []).length, 1);
  const statuses = JSON.parse(fs.readFileSync(path.join(evalDir, 'capture', 'views.json'), 'utf8'));
  assert.deepEqual(Object.keys(statuses), ['V03', 'V17']);
  assert.deepEqual(statuses.V03.notOffered, ['-expanded: no reveal control']);
});

test('-accordions saves: opened by the kit (openAll) or by the scripted capture count; for a name the kit logged after the script, the last entry decides', () => {
  const evalDir = fs.mkdtempSync(path.join(os.tmpdir(), 'v3-acc-'));
  fs.mkdirSync(path.join(evalDir, 'screens'));
  fs.mkdirSync(path.join(evalDir, 'capture', 'script'), { recursive: true });
  for (const f of ['V07-polo-accordions-full-01.png', 'V07-polo-accordions-full-02.png', 'V07-alpaca-accordions-full.png', 'V05-jeans-accordions-full.png', 'V08-bag-accordions-full.png', 'V07-polo-before-open.png']) fs.writeFileSync(path.join(evalDir, 'screens', f), 'png');
  // The script made the polo's, the alpaca's and the bag's; an agent made the jeans' with openAll, and saved the bag again without it.
  fs.writeFileSync(path.join(evalDir, 'capture', 'script', 'result.json'), JSON.stringify({ views: {
    V07: { saved: [{ base: 'V07-polo-accordions', files: [] }, { base: 'V07-alpaca-accordions', files: [] }] },
    V08: { saved: [{ base: 'V08-bag-accordions', files: [] }] },
  } }));
  fs.writeFileSync(path.join(evalDir, 'capture', 'kit-log.jsonl'), [
    { name: 'V05-jeans-accordions', openAll: true },
    { name: 'V08-bag-accordions', openAll: false },
  ].map((e) => JSON.stringify(e)).join('\n'));
  assert.deepEqual(unopenedAccordions(evalDir), ['V08-bag-accordions']);
  // A script that shoots through the kit logs its own shots (openAll false: it opens the sections itself)
  // before it writes result.json; those count as the script's. An agent's later shot without openAll doesn't.
  const before = new Date(Date.now() - 60000).toISOString();
  const later = new Date(Date.now() + 60000).toISOString();
  fs.writeFileSync(path.join(evalDir, 'capture', 'kit-log.jsonl'), [
    { name: 'V07-polo-accordions', openAll: false, at: before },
    { name: 'V07-alpaca-accordions', openAll: false, at: before },
    { name: 'V05-jeans-accordions', openAll: true, at: later },
    { name: 'V08-bag-accordions', openAll: false, at: before },
    { name: 'V08-bag-accordions', openAll: false, at: later },
  ].map((e) => JSON.stringify(e)).join('\n'));
  assert.deepEqual(unopenedAccordions(evalDir), ['V08-bag-accordions'], "the script's own logged shots count; the agent's later one decides the bag");
  // With no scripted capture, the script's saves would count as closed.
  fs.rmSync(path.join(evalDir, 'capture', 'script'), { recursive: true });
  assert.deepEqual(unopenedAccordions(evalDir), ['V07-alpaca-accordions', 'V07-polo-accordions', 'V08-bag-accordions']);
  fs.rmSync(evalDir, { recursive: true, force: true });
});
