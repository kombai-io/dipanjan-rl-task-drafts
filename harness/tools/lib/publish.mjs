// A run's record: what's committed. The run works in its workspace, _runs/<run>/ (eval/ with
// the screenshots, RUN.md), which is never committed. After each step that changes the record
// (record, drop, rejudge-record), publish() copies RUN.md and eval/ without screenshots into the
// task's runs/<run>/, rewrites every local path in the text files to a repo-relative path or a
// placeholder, runs the repo's public scan on the copy (tools/check-public: names, local paths,
// tokens), and commits that folder alone. A copy the scan blocks is left uncommitted, and publish
// stops and says so.
//
//   scrubText(text, { runDir })   the local paths and this machine's user name in a text, rewritten
//   localUsers()   this machine's user names, read at run time
//   publishRecord({ runDir, recordDir, message })   copy, scrub, scan, commit
//   slimTrajectory(transcriptFile)   a task-runner's transcript, as the trajectory a record keeps
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { REPO, ROOT, Stop, sh, listFiles, pathSpellings } from './util.mjs';
import { commitPaths } from './commit.mjs';

/** Screenshots and other pictures never go in a record (they stay in _runs/). */
export const LOCAL_ONLY = /(^|\/)screens\/|\.(png|jpe?g|webp|gif|avif|bmp|tiff?)$/i;

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// A path's forms: resolved, its real path while it's on disk, and macOS's other spelling of each
// (/tmp/… and /private/tmp/…), which still holds once the path is gone (a removed checkout).
const forms = (p) => {
  const out = new Set(pathSpellings(path.resolve(p)));
  try {
    for (const f of pathSpellings(fs.realpathSync(p))) out.add(f);
  } catch {
    // not on disk (any more)
  }
  return [...out];
};

/**
 * This machine's user names, read when they're needed: the login name, and the home folder's own
 * name when that differs. Read at run time and never stored, since this repo is public.
 */
export function localUsers() {
  const names = new Set();
  try {
    names.add(os.userInfo().username);
  } catch {
    // no account entry for this process (some containers)
  }
  names.add(path.basename(os.homedir()));
  return [...names].filter((name) => name && name !== 'user');
}

/**
 * The local paths in a text, rewritten: the run's checkout (its working copy) becomes `<checkout>`, the
 * run's workspace `_runs/<run>`, anything else in
 * the repo its repo-relative path, the home folder `~`, temporary and scratch folders `<tmp>`, and
 * any other user's home `~` where `/Users/…` or `/home/…` starts an absolute path (a repo's
 * `features/home/…` is left as it is). A path under /tmp or /var is matched in both its spellings,
 * with and without /private. Then this machine's user name becomes `user` wherever it stands as a
 * whole word (the owner column of `ls -l`) and inside a `-Users-<name>-` folder slug (Claude Code's
 * project folders). What's left can't name this machine's folders or its user. `users` replaces the
 * names read from this machine (the tests pass made-up ones).
 */
export function scrubText(text, { runDir = null, checkout = null, users = localUsers() } = {}) {
  const pairs = [];
  if (checkout) for (const f of forms(checkout)) pairs.push([f, '<checkout>']);
  if (runDir) for (const f of forms(runDir)) pairs.push([f, path.relative(REPO, path.resolve(runDir)) || '.']);
  for (const f of forms(REPO)) pairs.push([`${f}/`, ''], [f, '.']);
  for (const f of forms(os.homedir())) pairs.push([f, '~']);
  pairs.sort((a, b) => b[0].length - a[0].length);
  let out = text;
  for (const [from, to] of pairs) out = out.replace(new RegExp(`${escape(from)}(?![\\w-])`, 'g'), to);
  out = out
    // A record written before its writer knew the /private spelling (RUN.md's refused calls) can
    // read `/private<site>`; publish copies RUN.md as it is, so the placeholder is made whole here.
    .replace(/\/private(?=<(?:site|checkout)>)/g, '')
    .replace(/(?:\/private)?\/(?:tmp|var\/folders)\/[^\s"'`<>)\]\\]*/g, '<tmp>')
    .replace(/\/private\/var\/[^\s"'`<>)\]\\]*/g, '<tmp>')
    .replace(/(?<![\w.~-])\/(?:Users|home)\/[^/\s"'`<>\\]+/g, '~');
  for (const name of [...users].sort((a, b) => b.length - a.length)) {
    if (!name) continue;
    const n = escape(name);
    out = out
      .replace(new RegExp(`-(Users|home)-${n}(?!\\w)`, 'g'), '-$1-user')
      .replace(new RegExp(`(?<![\\w-])${n}(?![\\w-])`, 'g'), 'user');
  }
  return out;
}

const isText = (buffer) => !buffer.subarray(0, 8000).includes(0);

/** The public scan of this repo, if it has one: tools/check-public at the repo root. */
const scanTool = () => {
  const file = path.join(REPO, 'tools', 'check-public');
  return fs.existsSync(file) && REPO !== ROOT ? file : null;
};

/**
 * Copy the workspace's RUN.md and eval/ (no screenshots, no site/) into recordDir, scrubbed,
 * scan the copy, and commit it. Returns { sha, files, scanned }. Stops, leaving the copy
 * uncommitted, when the scan finds something.
 */
export function publishRecord({ runDir, recordDir, message, also = [], checkout = null }) {
  fs.rmSync(recordDir, { recursive: true, force: true });
  const sources = [['RUN.md', path.join(runDir, 'RUN.md')], ...listFiles(path.join(runDir, 'eval')).map((rel) => [`eval/${rel}`, path.join(runDir, 'eval', rel)])];
  let files = 0;
  for (const [rel, from] of sources) {
    if (!fs.existsSync(from) || LOCAL_ONLY.test(rel)) continue;
    const to = path.join(recordDir, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    const bytes = fs.readFileSync(from);
    if (isText(bytes)) fs.writeFileSync(to, scrubText(bytes.toString('utf8'), { runDir, checkout }));
    else fs.copyFileSync(from, to);
    files += 1;
  }
  const tool = scanTool();
  if (tool) {
    const scan = sh(tool, [recordDir, ...also], { cwd: REPO, timeoutSec: 300 });
    if (!scan.ok) {
      throw new Stop(
        `PUBLISH BLOCKED  The public scan found lines in ${path.relative(REPO, recordDir)} that this public repo can't hold, so the record was not committed:\n` +
          `${scan.out.trim().split('\n').slice(0, 20).join('\n')}\n` +
          'Tell the user. Once the cause is fixed (a name or path the scrub missed), publish again:  node tools/pilot.mjs publish <run>',
      );
    }
  }
  const sha = commitPaths(REPO, message, [recordDir, ...also].filter((p) => fs.existsSync(p)));
  return { sha: sha ?? 'nothing new', files, scanned: !!tool };
}

/**
 * A task-runner's transcript, as the trajectory a record keeps: its user and assistant turns in
 * order (the prompt, every message, tool call and tool result), each with its time and, for a
 * refused call, who refused it. Left out: Claude Code's session context (environment, git status,
 * memory and instruction files, the system prompt, API request copies) and the thinking blocks'
 * signatures. Returns JSONL text; local paths are scrubbed when the record is published.
 */
export function slimTrajectory(file) {
  const out = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    if (entry.type !== 'user' && entry.type !== 'assistant') continue;
    const message = entry.message ?? {};
    const content = Array.isArray(message.content)
      ? message.content.map((block) => {
        if (block?.type === 'thinking') return { type: 'thinking', thinking: block.thinking ?? '' };
        if (block?.type === 'redacted_thinking') return { type: 'redacted_thinking' };
        return block;
      })
      : message.content;
    const kept = { type: entry.type, timestamp: entry.timestamp ?? null, role: message.role ?? entry.type };
    if (message.model) kept.model = message.model;
    kept.content = content;
    if (entry.toolDenialKind) kept.toolDenialKind = entry.toolDenialKind;
    if (entry.permissionDecision) kept.permissionDecision = entry.permissionDecision;
    out.push(JSON.stringify(kept));
  }
  return out.length ? `${out.join('\n')}\n` : '';
}
