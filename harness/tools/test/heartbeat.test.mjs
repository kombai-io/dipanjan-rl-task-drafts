// A pilot command reads only its own session's heartbeat. A scored run's `prepare <task> opus`,
// from a session in the launcher, was stopped because the floor's `prepare <task> floor`, from a
// session opened in harness/, had left a beat for the same words ("prepare <task>") a minute
// before, and every session's beat for them was read.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BEAT_FRESH, beatKey, beatsFor, ownBeat } from '../lib/heartbeat.mjs';

let dir;
before(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'heartbeat-test-'));
});
after(() => fs.rmSync(dir, { recursive: true, force: true }));

const KEY = beatKey('prepare', ['soren-thorne-platform-three-shops', 'opus', 'xhigh']);
const RUNS = { session_id: 'runs-session', project_dir: '/u/someone/repo/harness' };
const LAUNCHER = { session_id: 'launcher-session', project_dir: '/u/someone/workspace' };
const NOW = 1_796_027_660;

/** The hook's file for one session's beat, as guard.py names it. */
function beat(key, who, secondsAgo) {
  fs.writeFileSync(path.join(dir, `${key}.${who.session_id}.json`), JSON.stringify({ ...who, time: NOW - secondsAgo }));
}

function reset() {
  for (const name of fs.readdirSync(dir)) fs.rmSync(path.join(dir, name));
}

test('the key is the subcommand and its first argument, as the hook makes it', () => {
  assert.equal(KEY, beatKey('prepare', ['soren-thorne-platform-three-shops', 'floor']));
  assert.equal(KEY, '74ce469418ad8048');
  assert.notEqual(beatKey('start', ['run-a']), beatKey('start', ['run-b']));
});

test("two sessions' beats for the same words: each command takes its own session's", () => {
  reset();
  // The incident: the floor's prepare 75 seconds before the scored run's, from another folder.
  beat(KEY, RUNS, 78);
  beat(KEY, LAUNCHER, 3);
  assert.equal(beatsFor(dir, KEY, NOW).length, 2, 'both are recent');
  assert.deepEqual(ownBeat({ dir, key: KEY, sessionId: LAUNCHER.session_id, now: NOW }).beat.project_dir, LAUNCHER.project_dir);
  assert.deepEqual(ownBeat({ dir, key: KEY, sessionId: RUNS.session_id, now: NOW }).beat.project_dir, RUNS.project_dir);
  // At the same moment, too: the session's id decides.
  beat(KEY, RUNS, 2);
  assert.equal(ownBeat({ dir, key: KEY, sessionId: LAUNCHER.session_id, now: NOW }).beat.session_id, LAUNCHER.session_id);
  assert.equal(ownBeat({ dir, key: KEY, sessionId: RUNS.session_id, now: NOW }).beat.session_id, RUNS.session_id);
});

test("without the session's id, one session's beats read as before: its newest, under five minutes old", () => {
  reset();
  beat(KEY, RUNS, 200);
  assert.equal(ownBeat({ dir, key: KEY, sessionId: '', now: NOW }).beat.session_id, RUNS.session_id);
  // An id the hook didn't get (no beat under it) is read the same way.
  assert.equal(ownBeat({ dir, key: KEY, sessionId: 'another-id', now: NOW }).beat.session_id, RUNS.session_id);
});

test("without the session's id, several sessions' beats: the newest, only if it's fresh and no other session wrote one in that time", () => {
  reset();
  beat(KEY, RUNS, BEAT_FRESH + 15);
  beat(KEY, LAUNCHER, 3);
  assert.equal(ownBeat({ dir, key: KEY, sessionId: '', now: NOW }).beat.session_id, LAUNCHER.session_id, 'the other is older than the window');
  beat(KEY, RUNS, 20);
  const both = ownBeat({ dir, key: KEY, sessionId: '', now: NOW });
  assert.equal(both.beat, null);
  assert.equal(both.why, 'two');
  assert.deepEqual(both.sessions.sort(), [RUNS.session_id, LAUNCHER.session_id].sort());
  assert.equal(ownBeat({ dir, key: KEY, sessionId: 'another-id', now: NOW }).why, 'two');
  // Both older than the window: it can't tell either, until this command's own beat is fresh.
  reset();
  beat(KEY, RUNS, BEAT_FRESH + 30);
  beat(KEY, LAUNCHER, BEAT_FRESH + 5);
  assert.equal(ownBeat({ dir, key: KEY, sessionId: '', now: NOW }).why, 'two');
  assert.equal(ownBeat({ dir, key: KEY, sessionId: LAUNCHER.session_id, now: NOW }).beat.session_id, LAUNCHER.session_id, 'with its id, its own beat counts under five minutes');
});

test('no beat for this session, or only old or future ones: none', () => {
  reset();
  assert.equal(ownBeat({ dir, key: KEY, sessionId: LAUNCHER.session_id, now: NOW }).why, 'none');
  beat(KEY, LAUNCHER, 301);
  assert.equal(ownBeat({ dir, key: KEY, sessionId: LAUNCHER.session_id, now: NOW }).why, 'none');
  beat(KEY, LAUNCHER, -30);
  assert.equal(ownBeat({ dir, key: KEY, sessionId: LAUNCHER.session_id, now: NOW }).why, 'none');
  // Another command's beat is never this one's.
  beat(beatKey('prepare', ['another-task']), LAUNCHER, 1);
  assert.equal(ownBeat({ dir, key: KEY, sessionId: LAUNCHER.session_id, now: NOW }).why, 'none');
  assert.equal(ownBeat({ dir: path.join(dir, 'missing'), key: KEY, sessionId: LAUNCHER.session_id, now: NOW }).why, 'none');
});
