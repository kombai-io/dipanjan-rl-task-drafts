// The guard hook's heartbeats: how tools/pilot.mjs knows the hook ran for the command it is
// running, in which session, and the folder that session was opened in. The hook (guard.py
// heartbeat) writes one file per command and session, .harness/heartbeat/<key>.<session>.json,
// { session_id, time, project_dir }, where the key is the first 16 hex digits of the sha1 of the
// subcommand and its first argument ("prepare soren-thorne-platform-three-shops").
//
// A command that names a run has a key of its own, but two sessions can run the same words a
// minute apart: a scored run's `prepare <task> opus` and its floor's `prepare <task> floor` share
// "prepare <task>". Reading every session's beat for the key stopped the scored run's prepare
// because the floor's session, opened elsewhere, had beaten a minute before. So a command reads
// only its own session's beat.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/** A beat older than this (seconds) is no command's. */
export const BEAT_MAX_AGE = 300;
/** Without its session's id, and with other sessions' beats for the same words, a command takes only a beat this new (seconds) as its own. */
export const BEAT_FRESH = 60;

/** The key of a command's beat: the subcommand and its first argument, as the hook reads them. */
export const beatKey = (command, args = []) => crypto.createHash('sha1').update([command, ...args].slice(0, 2).join(' ')).digest('hex').slice(0, 16);

/** The beats for a key from the last BEAT_MAX_AGE seconds, newest first. */
export function beatsFor(dir, key, now = Date.now() / 1000) {
  let names = [];
  try {
    names = fs.readdirSync(dir).filter((name) => name.startsWith(`${key}.`) && name.endsWith('.json'));
  } catch {
    // no heartbeat folder: the hook has never run here
  }
  const read = (name) => {
    try {
      return JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
    } catch {
      return null;
    }
  };
  return names
    .map(read)
    .filter((beat) => beat && typeof beat === 'object' && typeof beat.time === 'number' && now - beat.time < BEAT_MAX_AGE && now - beat.time > -5)
    .sort((a, b) => b.time - a.time);
}

/**
 * The beat the guard hook wrote for this very command: { beat }, or { beat: null, why } with why
 * 'none' (the hook didn't run for it) or 'two' (and sessions: the ones it can't choose between).
 *
 * Claude Code gives every Bash command its session's id (CLAUDE_CODE_SESSION_ID), the same id the
 * hook is given, so with it only that session's beat counts, however many others ran the same
 * words. Without it, or with no beat under it (an id that differs from the hook's), the beats are
 * read as before when one session left them all: its newest counts. When several sessions did,
 * the newest counts only if it is under BEAT_FRESH seconds old and no other session wrote one for
 * the same words in that time. The hook writes its beat just before the command runs, but a
 * permission prompt can come in between, so another session's newer beat could be the newest.
 */
export function ownBeat({ dir, key, sessionId = process.env.CLAUDE_CODE_SESSION_ID, now = Date.now() / 1000 }) {
  const beats = beatsFor(dir, key, now);
  if (!beats.length) return { beat: null, why: 'none' };
  if (sessionId) {
    const mine = beats.find((beat) => beat.session_id === sessionId);
    if (mine) return { beat: mine };
  }
  const sessionsOf = (list) => [...new Set(list.map((beat) => beat.session_id))];
  if (sessionsOf(beats).length === 1) return { beat: beats[0] };
  const fresh = beats.filter((beat) => now - beat.time < BEAT_FRESH);
  if (fresh.length && sessionsOf(fresh).length === 1) return { beat: fresh[0] };
  return { beat: null, why: 'two', sessions: sessionsOf(fresh.length ? fresh : beats) };
}
