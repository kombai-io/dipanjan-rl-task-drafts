// Scripted capture for a folder-format task: the task's own tests/capture/run.mjs, from the run's
// snapshot, run before any capture agent. It saves every view a script can reach the same way on any
// design, and lists the saves it left (steps that depend on what the design built, and any scripted
// step that failed). Capture agents then get only those. The script needs only Node and Playwright,
// so the same files capture outside this harness.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, readJson, tail } from '../util.mjs';

export const scriptOf = (snapshot) => path.join(snapshot, 'task', 'tests', 'capture', 'run.mjs');
const scriptDir = (evalDir) => path.join(evalDir, 'capture', 'script');

function runNode(args, { evalDir, timeoutSec, env = {} }) {
  return spawnSync(process.execPath, args, {
    cwd: evalDir,
    // The scripts find Playwright in the harness's own tools/node_modules.
    env: { ...process.env, PLAYWRIGHT_FROM: path.join(ROOT, 'tools'), ...env },
    encoding: 'utf8',
    timeout: timeoutSec * 1000,
    maxBuffer: 32 * 1024 * 1024,
  });
}

/**
 * Run the scripted capture into evalDir. Returns { ran: false } when the task has no script;
 * { ran: true, ok: true, seconds, result } with result = capture/script/result.json; and when the
 * script failed, { ran: true, ok: false, why, logTail }, with salvaged: true and a result when what
 * it saved before it stopped could be kept (salvageScripted): the agents then get only the saves
 * still missing. Only when even that fails do the agents capture every view.
 */
export function runScripted({ snapshot, baseUrl, evalDir, jobs = 6, timeoutSec = 300, extraArgs = [], env = {} }) {
  const script = scriptOf(snapshot);
  if (!fs.existsSync(script)) return { ran: false, why: 'the task has no tests/capture/run.mjs' };
  fs.mkdirSync(scriptDir(evalDir), { recursive: true });
  const started = Date.now();
  // A stack site's script also gets --kit: every clock's origins and the sign-ins (lib/stack.mjs).
  const out = runNode([script, '--base-url', baseUrl, '--out', evalDir, '--jobs', String(jobs), ...extraArgs], { evalDir, timeoutSec, env });
  const seconds = Math.round((Date.now() - started) / 100) / 10;
  const log = `${out.stdout ?? ''}${out.stderr ?? ''}${out.error ? `\n${out.error.message}` : ''}`;
  fs.writeFileSync(path.join(scriptDir(evalDir), 'run.log'), log);
  const result = readJson(path.join(scriptDir(evalDir), 'result.json'), null);
  if (out.status !== 0 || !result?.views) {
    const why = out.error?.code === 'ETIMEDOUT' ? `timed out after ${timeoutSec}s` : `exited ${out.status ?? out.signal}`;
    const salvaged = salvageScripted({ snapshot, evalDir, why, env });
    return { ran: true, ok: false, seconds, why, logTail: tail(log, 20), ...(salvaged ? { salvaged: true, result: salvaged } : {}) };
  }
  return { ran: true, ok: true, seconds, result };
}

/**
 * A script that stopped part way (a crash, a timeout) has still saved what it saved. Its --check
 * reads the disk and lists, view by view, the saves made and those missing, as result.json would:
 * that is written as capture/script/result.json (salvaged: { why }), with each missing save's
 * reason saying the script stopped, and a capture log and views.json for the views it finished
 * (their files; its own notes of what it did were lost with it). Returns the result, or null when
 * the check fails too.
 */
export function salvageScripted({ snapshot, evalDir, why, env = {} }) {
  fs.rmSync(path.join(evalDir, 'capture', 'views.json'), { force: true });
  const check = checkScripted({ snapshot, evalDir, timeoutSec: 120, env });
  if (!check?.views) return null;
  const stoppedFor = (t) => {
    const partial = /^not all saves were made \((.*)\)$/.exec(t.reason ?? '');
    return partial ? `the script stopped (${why}) before making all of it (${partial[1]})` : `the script stopped (${why}) before making it`;
  };
  const views = {};
  for (const [v, e] of Object.entries(check.views)) {
    views[v] = { ...e, todo: (e.todo ?? []).map(({ resolved, ...t }) => (t.by === 'script' ? { ...t, reason: stoppedFor(t) } : t)) };
  }
  const left = Object.keys(views).filter((v) => views[v].todo.length);
  const result = { ...check, mode: 'salvaged', salvaged: { why }, agentViews: left, views };
  const dir = scriptDir(evalDir);
  fs.writeFileSync(path.join(dir, 'result.json'), `${JSON.stringify(result, null, 2)}\n`);
  const log = ['# Capture log (scripted)', ''];
  const statuses = {};
  for (const [v, e] of Object.entries(views)) {
    const files = [...new Set((e.saved ?? []).flatMap((x) => x.files ?? []))];
    if (files.length) log.push(`## ${v}`, '', `**Files:** ${files.map((f) => `\`${f}\``).join(', ')}`, '');
    if (!e.todo.length && e.status !== 'page-broken') statuses[v] = { status: 'captured', notOffered: [] };
  }
  fs.writeFileSync(path.join(dir, 'capture.md'), `${log.join('\n').trimEnd()}\n`);
  fs.writeFileSync(path.join(dir, 'views.json'), `${JSON.stringify(statuses, null, 2)}\n`);
  if (fs.existsSync(path.join(dir, 'check.md'))) fs.copyFileSync(path.join(dir, 'check.md'), path.join(dir, 'missing.md'));
  return result;
}

const SAVES_FILE = (evalDir) => path.join(scriptDir(evalDir), 'saves.json');
const sha1 = (data) => crypto.createHash('sha1').update(data).digest('hex');

/** The save a picture belongs to: its name without the piece number (V15-c1-full-01.png → V15-c1-full). */
export const saveKey = (file) => path.basename(file).replace(/\.png$/, '').replace(/-\d{2,}$/, '');

/**
 * The script's saves, kept as it made them. Once the script has run, every picture in screens/ is
 * its own (nothing else has written there yet): each is listed in capture/script/saves.json with
 * its size and hash, and copied into keepDir, outside the eval folder (a copy-on-write clone where
 * the disk allows). The kit won't save over one of these saves (capture-kit.mjs), and stage puts
 * back any a capture agent deleted or replaced (restoreScriptSaves). Returns how many were kept.
 */
export function keepScriptSaves(evalDir, keepDir) {
  const screens = path.join(evalDir, 'screens');
  fs.rmSync(keepDir, { recursive: true, force: true });
  fs.mkdirSync(keepDir, { recursive: true });
  const files = {};
  for (const name of fs.existsSync(screens) ? fs.readdirSync(screens).filter((f) => f.endsWith('.png')).sort() : []) {
    const file = path.join(screens, name);
    const data = fs.readFileSync(file);
    files[`screens/${name}`] = { size: data.length, sha1: sha1(data) };
    fs.copyFileSync(file, path.join(keepDir, name), fs.constants.COPYFILE_FICLONE);
  }
  fs.mkdirSync(scriptDir(evalDir), { recursive: true });
  fs.writeFileSync(SAVES_FILE(evalDir), `${JSON.stringify({ at: new Date().toISOString(), saves: [...new Set(Object.keys(files).map(saveKey))], files }, null, 2)}\n`);
  return Object.keys(files).length;
}

/**
 * Before the logs are merged: each of the script's pictures that is gone, or no longer the one it
 * made, is put back from keepDir, and pictures an agent made of the same save in its place (its
 * own pieces: V15-c1-full-01.png where the script saved V15-c1-full.png) are moved to
 * capture/displaced/. Returns { deleted, replaced, displaced, lost } (eval-relative paths; lost:
 * no copy to put back), or null when the script's saves weren't kept.
 */
export function restoreScriptSaves(evalDir, keepDir) {
  const manifest = readJson(SAVES_FILE(evalDir), null);
  if (!manifest?.files) return null;
  const out = { deleted: [], replaced: [], displaced: [], lost: [] };
  const putBack = new Set();
  for (const [rel, meta] of Object.entries(manifest.files)) {
    const file = path.join(evalDir, rel);
    let change = null;
    if (!fs.existsSync(file)) change = 'deleted';
    else {
      const data = fs.readFileSync(file);
      if (data.length !== meta.size || sha1(data) !== meta.sha1) change = 'replaced';
    }
    if (!change) continue;
    const kept = path.join(keepDir, path.basename(rel));
    if (!fs.existsSync(kept)) {
      out.lost.push(rel);
      continue;
    }
    fs.copyFileSync(kept, file);
    out[change].push(rel);
    putBack.add(saveKey(rel));
  }
  const screens = path.join(evalDir, 'screens');
  for (const name of fs.existsSync(screens) ? fs.readdirSync(screens).sort() : []) {
    const rel = `screens/${name}`;
    if (manifest.files[rel] || !putBack.has(saveKey(name))) continue;
    const to = path.join(evalDir, 'capture', 'displaced', name);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.renameSync(path.join(screens, name), to);
    out.displaced.push(rel);
  }
  return out;
}

/** After the agents: the script's --check over the merged capture. Returns check.json, or null. */
export function checkScripted({ snapshot, evalDir, timeoutSec = 60, env = {} }) {
  const script = scriptOf(snapshot);
  if (!fs.existsSync(script)) return null;
  const out = runNode([script, '--out', evalDir, '--check'], { evalDir, timeoutSec, env });
  if (out.status !== 0) return null;
  return readJson(path.join(scriptDir(evalDir), 'check.json'), null);
}

/** The views a capture agent still has saves to make in (in task order). */
export const leftViews = (result) => (result?.agentViews ?? []);

/** The parts to dispatch: harness.json's parts, each cut down to its views with saves left; empty parts dropped. */
export function leftParts(parts, left) {
  return parts.map((views, i) => ({ n: i + 1, views: views.filter((v) => left.includes(v)) })).filter((p) => p.views.length);
}

const savesText = (t) => (t.saves.length ? ` (${t.saves.join(', ')})` : '');

/** The brief's "what's left for you" for a part's views: what the script saved, and each save left with its step. */
export function leftoverSection(result, views) {
  const out = [];
  for (const v of views) {
    const entry = result.views[v];
    if (!entry) continue;
    out.push(`### ${v} (clock ${entry.clocks})`, '');
    out.push(entry.saved.length
      ? `Already saved by the script (don't redo these): ${entry.saved.map((s) => `\`${s.base}\``).join(', ')}.`
      : 'The script saved nothing in this view.');
    out.push('', 'For you:');
    for (const t of entry.todo) {
      const when = t.when === 'if offered' ? ', only if the design offers it' : '';
      const tried = t.reason ? ` (The script tried this and couldn't: ${t.reason}.)` : '';
      out.push(`- \`${t.base}\`${savesText(t)}${when}: ${t.step}.${tried}`);
    }
    out.push('');
  }
  return out.join('\n').trim();
}

/** The script's capture log as { view: lines } and its statuses (views.json), or empty when it didn't run. */
export function scriptedLog(evalDir) {
  const sections = {};
  const md = path.join(scriptDir(evalDir), 'capture.md');
  if (fs.existsSync(md)) {
    let current = null;
    for (const line of fs.readFileSync(md, 'utf8').split('\n')) {
      const m = /^##\s+(V\d+)\b/.exec(line);
      if (m) current = m[1];
      if (current) (sections[current] ??= []).push(line);
    }
  }
  return { sections, statuses: readJson(path.join(scriptDir(evalDir), 'views.json'), {}) ?? {} };
}

const SAVE_NAME = /`(V\d+-[^`\s]+)`/g;
const NOT_SAVED = /(?:not saved|not taken|unsaved|didn't save|did not save)\s*:([^\n]*)/gi;

/**
 * The saves a capture agent says it didn't make in a view, each { save, offered, reason, from }.
 * From the view's views.json "unsaved" list (from: 'list'), which the brief asks for:
 *   { "save": "V10-add-polo-xs", "offered": false, "reason": "the add button stays disabled for XS" }
 * offered false: the design gives no way to take the step (a fact about the design); true: it does,
 * and the agent couldn't capture it (a failure); anything else is kept as null (not said). A log
 * without the list is read leniently: a notOffered entry "<save>: <reason>" (from: 'notOffered'),
 * and the saves named on a "Not saved:" line of the view's capture.md section, with the view's note
 * (or else its other notOffered entries) as their reason (from: 'prose'). The reason may be empty
 * here; settleView never takes a save with no reason as not offered, and takes one read this way
 * only once its part has been sent back for the list (proseAccepted).
 */
export function unsavedOf(view, entry, lines = []) {
  const name = (s) => {
    const base = String(s).trim().replace(/^`|`$/g, '').replace(/\.(png|txt)$/, '');
    return base.startsWith(`${view}-`) ? base : `${view}-${base}`;
  };
  if (Array.isArray(entry?.unsaved)) {
    // One entry may name several saves ("V15-c3-open and V15-c3-full"): each is its own.
    return entry.unsaved
      .filter((u) => u && typeof u === 'object' && String(u.save ?? '').trim())
      .flatMap((u) => String(u.save).split(/\s*(?:,|&|\+|\band\b)\s*/).filter(Boolean).map((one) => ({
        save: name(one), offered: typeof u.offered === 'boolean' ? u.offered : null, reason: String(u.reason ?? '').trim(),
        evidence: (Array.isArray(u.evidence) ? u.evidence : [u.evidence]).filter((e) => typeof e === 'string' && e.trim()).map((e) => e.trim()), from: 'list',
      })));
  }
  const out = [];
  const words = [];
  for (const text of Array.isArray(entry?.notOffered) ? entry.notOffered : []) {
    // "<save>: <reason>", where the save is one name (V10-alpaca-m-<shop>, alpaca-m-<shop>), not a step in words.
    const m = /^\s*`?((?:V\d+-)?[A-Za-z0-9<][A-Za-z0-9<>._-]*)`?\s*:\s*(\S.*)$/.exec(String(text));
    if (m && /-|</.test(m[1])) out.push({ save: name(m[1]), offered: false, reason: m[2].trim(), from: 'notOffered' });
    else if (String(text).trim()) words.push(String(text).trim());
  }
  const reason = String(entry?.note ?? '').trim() || words.join('; ');
  for (const [, rest] of lines.join('\n').matchAll(NOT_SAVED)) {
    for (const [, save] of rest.matchAll(SAVE_NAME)) {
      if (save.startsWith(`${view}-`) && !out.some((u) => u.save === save)) out.push({ save, offered: false, reason, from: 'prose' });
    }
  }
  return out;
}

const SAVE_SUFFIX = '(?:-(?:open|full|s\\d|text|focus\\d*)(?:-\\d+)?)?';
const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Whether a name an agent logged is this save: the save's own name (V10-add-bag), or with a
 * picture's suffix (V10-add-bag-open, V10-add-bag-full-01), and with a placeholder in the save's
 * name filled in (V10-alpaca-m-fort-greene for V10-alpaca-m-<shop>, V07-listing-s-p2 for
 * V07-listing-s-p<n>).
 */
export function namesSave(base, logged) {
  if (logged === base) return true;
  const body = base.split(/<[^>]+>/).map(escapeRe).join('[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*?');
  return new RegExp(`^${body}${SAVE_SUFFIX}$`).test(logged);
}

/**
 * A view's log entry, settled from the saves its agent says it didn't make (unsavedOf), and from
 * the saves the task's script still finds missing in it (missing: its --check's todo names, or
 * null when there's no script). A save blocks when the design offers it (offered true), when the
 * agent doesn't say (null), when it has no reason, or, listed as not offered in the unsaved list,
 * when it names no evidence (a screenshot or the page's text the agent saved of that state) or its
 * evidence isn't a file in evalDir (checked when evalDir is given). A save still missing that the
 * agent doesn't list (namesSave) blocks too: a save can't go unmade without a word. A save said to
 * be not offered only in the log's prose or notOffered, outside the unsaved list, blocks the first
 * time, so its part goes back once with a note asking for the list and evidence; once it has gone
 * back (proseAccepted, from the run's capture attempt), it is taken as before, with a reason, and
 * named in proseAccepted so the record flags it. "not-reached" counts as "captured" when nothing
 * blocks; "captured" becomes "not-reached" when something does. Each save not offered is added to
 * notOffered ("<save>: <reason>") for the judges, marked when it was read from prose. The status
 * as logged is kept in statusAsLogged when it changes, and what blocks in unsavedProblems.
 */
export function settleView(view, entry, lines = [], missing = null, { evalDir = null, proseAccepted = false } = {}) {
  if (!entry || typeof entry !== 'object' || entry.status === 'page-broken') return entry;
  const unsaved = unsavedOf(view, entry, lines);
  const unlisted = (missing ?? []).filter((base) => !base.endsWith('*') && !unsaved.some((u) => namesSave(base, u.save)));
  if (!unsaved.length && !unlisted.length) return entry;
  const absent = (file) => {
    if (!evalDir) return false;
    const full = path.resolve(evalDir, file);
    if (path.relative(evalDir, full).startsWith('..')) return true;
    try {
      return !fs.statSync(full).isFile() || fs.statSync(full).size === 0;
    } catch {
      return true;
    }
  };
  for (const u of unsaved) {
    if (u.offered !== false) continue;
    if (u.from !== 'list') {
      // Read from prose: sent back once for the list and evidence, then taken (with a reason) and flagged.
      if (!proseAccepted) u.problem = `not offered, but said only in ${u.from === 'prose' ? "your capture.md's prose" : "the view's notOffered"}, not in its \`unsaved\` list: list it there with \`"offered"\`, a reason and evidence (a screenshot or the page's text saved of that state)`;
      continue;
    }
    if (!u.evidence.length) u.problem = 'not offered, but no evidence: a screenshot or the page\'s text saved of that state';
    else if (u.evidence.some(absent)) u.problem = `not offered, but its evidence isn't in the eval folder: ${u.evidence.filter(absent).join(', ')}`;
  }
  const problems = unsaved.filter((u) => u.offered !== false || !u.reason || u.problem).map((u) => {
    if (u.offered === true) return `${u.save} (offered, not captured${u.reason ? `: ${u.reason}` : ''})`;
    if (u.offered === null) return `${u.save} (the log doesn't say whether the design offers it)`;
    if (u.problem && u.from !== 'list') return `${u.save} (${u.problem})`;
    if (!u.reason) return `${u.save} (no reason given)`;
    return `${u.save} (${u.problem})`;
  });
  problems.push(...unlisted.map((base) => `${base} (not saved, and not in the view's unsaved list under this name)`));
  let status = entry.status;
  if (status === 'not-reached' && !problems.length) status = 'captured';
  if (status === 'captured' && problems.length) status = 'not-reached';
  const notOffered = [...(Array.isArray(entry.notOffered) ? entry.notOffered : [])];
  const taken = unsaved.filter((x) => x.offered === false && x.reason && !x.problem);
  for (const u of taken) {
    const short = u.save.slice(view.length + 1);
    if (!notOffered.some((x) => String(x).includes(u.save) || String(x).startsWith(`${short}:`))) {
      notOffered.push(`${u.save}: ${u.reason}${u.from === 'prose' ? " (read from the capture log's prose)" : ''}`);
    }
  }
  const fromProse = taken.filter((u) => u.from !== 'list').map((u) => u.save);
  return {
    ...entry, status, notOffered, unsaved,
    ...(status !== entry.status ? { statusAsLogged: entry.status } : {}),
    ...(problems.length ? { unsavedProblems: problems } : {}),
    ...(fromProse.length ? { proseAccepted: fromProse } : {}),
  };
}

/**
 * Put the capture logs together: eval/capture.md (views in task order) and eval/capture/views.json,
 * from the scripted capture's log (capture/script/) and the parts' logs (capture/parts/N/). A view
 * both worked on has the script's section, then the agent's lines under the same heading; the
 * agent's status wins. Only a part's own views are taken from its log. proseAccepted: the run's
 * parts have been sent back once, so a save read from prose is taken (settleView). Returns the parts
 * with no log.
 */
export function mergeCaptureLogs(evalDir, parts, views = parts.flatMap((p) => p.views), { missing = null, proseAccepted = false } = {}) {
  const { sections, statuses } = scriptedLog(evalDir);
  const incomplete = [];
  for (const part of parts) {
    const dir = path.dirname(part.brief);
    const md = path.join(dir, 'capture.md');
    const vj = readJson(path.join(dir, 'views.json'), null);
    if (!fs.existsSync(md) || !vj || typeof vj !== 'object') {
      incomplete.push(part);
      continue;
    }
    const mine = {};
    let current = null;
    for (const line of fs.readFileSync(md, 'utf8').split('\n')) {
      const m = /^##\s+(V\d+)\b/.exec(line);
      if (m) current = m[1];
      if (current && part.views.includes(current)) (mine[current] ??= []).push(line);
    }
    const trimEnd = (ls) => ls.slice(0, ls.length - [...ls].reverse().findIndex((l) => l.trim()));
    const trimStart = (ls) => ls.slice(Math.max(0, ls.findIndex((l) => l.trim())));
    for (const [v, lines] of Object.entries(mine)) {
      sections[v] = sections[v] ? [...trimEnd(sections[v]), '', ...trimStart(lines.slice(1))] : lines;
    }
    // Each view's entry settled from the saves its agent says it didn't make (settleView).
    for (const v of part.views) if (vj[v]) statuses[v] = settleView(v, vj[v], mine[v] ?? [], missing?.[v] ?? null, { evalDir, proseAccepted });
  }
  const body = views.filter((v) => sections[v]).map((v) => sections[v].join('\n').trim()).join('\n\n');
  fs.writeFileSync(path.join(evalDir, 'capture.md'), `# Capture log\n\n${body}\n`);
  fs.mkdirSync(path.join(evalDir, 'capture'), { recursive: true });
  fs.writeFileSync(path.join(evalDir, 'capture', 'views.json'), `${JSON.stringify(Object.fromEntries(views.filter((v) => statuses[v]).map((v) => [v, statuses[v]])), null, 2)}\n`);
  return incomplete;
}

/** One line for the build's output and RUN.md. */
export function scriptedSummary(scripted) {
  if (!scripted?.ran) return `not run: ${scripted?.why ?? 'no script'}`;
  if (!scripted.ok && !scripted.salvaged) return `FAILED (${scripted.why}); the capture agents capture every view`;
  const r = scripted.result;
  const left = leftViews(r);
  return `${scripted.salvaged ? `FAILED (${scripted.why}) after ${scripted.seconds}s; kept what it saved: ${r.counts.saved} saves` : `${r.counts.saved} saves in ${scripted.seconds}s`}; ${r.counts.complete} of ${r.counts.views} views complete; ` +
    `${r.counts.todo} saves left${left.length ? ` in ${left.join(', ')}` : ''}${r.captureMd?.matches === false ? '; capture.md has changed since the scripts were written' : ''}`;
}

/** The kit's log (capture/kit-log.jsonl): the last shot of each name, { name, saves, openAll, opened, url, at }. */
export function lastKitShots(evalDir) {
  const logFile = path.join(evalDir, 'capture', 'kit-log.jsonl');
  const log = fs.existsSync(logFile)
    ? fs.readFileSync(logFile, 'utf8').split('\n').filter(Boolean).map((line) => { try { return JSON.parse(line); } catch { return null; } }).filter(Boolean)
    : [];
  return new Map(log.map((entry) => [entry.name, entry]));
}

const RETRY_START = '<!-- retry: written by the harness when this part came back incomplete -->';
const RETRY_END = '<!-- /retry -->';

/**
 * Before a capture part is dispatched again, say at the top of its BRIEF.md exactly what came back
 * wrong: each issue the harness found in the part's views (a save and why), and the script's saves
 * it put back after they were deleted or replaced. Replaced on every retry, so it holds only the
 * latest. Without it the agent got the same brief again, kept its own files, and the retry failed
 * the same way.
 */
export function writeRetryNote(briefFile, { attempt, issues = [], noLog = false, putBack = [] }) {
  const text = fs.existsSync(briefFile) ? fs.readFileSync(briefFile, 'utf8') : '';
  const start = text.indexOf(RETRY_START);
  const end = text.indexOf(RETRY_END);
  const base = start >= 0 && end > start ? text.slice(0, start) + text.slice(end + RETRY_END.length).replace(/^\n+/, '') : text;
  const lines = [
    RETRY_START,
    '## Your last capture came back incomplete',
    '',
    `This is attempt ${attempt}. The harness checked your part and found:`,
    '',
    ...(noLog ? ['- Your part left no `capture.md` or no valid `views.json` in your log folder.'] : []),
    ...issues.map((i) => `- ${i}`),
    ...(putBack.length ? [`- The capture script's pictures ${putBack.map((f) => `\`${f}\``).join(', ')} were deleted or replaced. The harness has put them back, and moved any picture made in their place to \`capture/displaced/\`. Don't delete, redo or save over a script's picture.`] : []),
    '',
    'Fix each of these: take again the saves named (running your script again overwrites your own pictures), and update your capture.md and views.json to match. Leave everything else as it is. Everything else in this brief stands.',
    RETRY_END,
    '',
  ];
  fs.writeFileSync(briefFile, `${lines.join('\n')}${base}`);
}

const RESTART_START = '<!-- restart: written by the harness when the platform was started again -->';
const RESTART_END = '<!-- /restart -->';

/**
 * A note at the top of a part's BRIEF.md when the platform at some of its clocks stopped during the
 * capture and was started again (pilot.mjs restart, or stage): what the part saved at those clocks
 * may show the platform down, so it takes those saves again. A second note replaces the first; a
 * retry note (writeRetryNote) is kept, and keeps this one.
 */
export function writeRestartNote(briefFile, { clocks, views }) {
  const text = fs.existsSync(briefFile) ? fs.readFileSync(briefFile, 'utf8') : '';
  const start = text.indexOf(RESTART_START);
  const end = text.indexOf(RESTART_END);
  const base = start >= 0 && end > start ? text.slice(0, start) + text.slice(end + RESTART_END.length).replace(/^\n+/, '') : text;
  const at = clocks.length === 1 ? `clock ${clocks[0]}` : `clocks ${clocks.join(', ')}`;
  const lines = [
    RESTART_START,
    '## The platform was started again',
    '',
    `The platform at ${at} stopped during your last capture and has been started again, with the same data and on the same addresses. What you saved at ${at} may show it down or half loaded.`,
    '',
    `Take again every save of yours at ${at} (${views.join(', ')}): running your script again overwrites your own pictures. Update your capture.md and views.json to match. Leave your saves at other clocks as they are, and don't redo or save over a script's picture. Everything else in this brief stands.`,
    RESTART_END,
    '',
  ];
  fs.writeFileSync(briefFile, `${lines.join('\n')}${base}`);
}

/**
 * The -accordions saves that may have their sections closed: each one has to be taken with the
 * kit's openAll (capture/kit-log.jsonl), or made by the scripted capture, whose opener opens the
 * collapsed sections itself (capture/script/result.json lists its saves). Where the kit logged a
 * name, its last entry decides, so an agent's later save without openAll still counts as closed.
 */
export function unopenedAccordions(evalDir) {
  const lastShot = lastKitShots(evalDir);
  const scripted = new Set();
  const resultFile = path.join(evalDir, 'capture', 'script', 'result.json');
  const result = readJson(resultFile, null);
  for (const view of Object.values(result?.views ?? {})) for (const save of view?.saved ?? []) if (save?.base) scripted.add(save.base);
  // A script that shoots through the kit logs its own shots too, before it writes result.json: those
  // are the script's, opened by its own opener. A shot logged after that (or with no time, as older
  // logs have) is an agent's, which needs the kit's openAll.
  const scriptEnd = result && fs.existsSync(resultFile) ? fs.statSync(resultFile).mtimeMs : -Infinity;
  const byAgent = (entry) => !entry.at || Date.parse(entry.at) > scriptEnd;
  const screens = path.join(evalDir, 'screens');
  const files = fs.existsSync(screens) ? fs.readdirSync(screens) : [];
  const names = [...new Set(files.filter((f) => /-accordions-/.test(f)).map((f) => f.replace(/-(open|full|s1|s2)(-\d+)?\.png$/, '')))];
  return names.filter((n) => {
    const last = lastShot.get(n);
    if (last && byAgent(last)) return !last.openAll;
    if (scripted.has(n)) return false;
    return last ? !last.openAll : true;
  }).sort();
}
