// Scripted capture for a folder-format task: the task's own tests/capture/run.mjs, from the run's
// snapshot, run before any capture agent. It saves every view a script can reach the same way on any
// design, and lists the saves it left (steps that depend on what the design built, and any scripted
// step that failed). Capture agents then get only those. The script needs only Node and Playwright,
// so the same files capture outside this harness.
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
 * { ran: true, ok: false, why } when it failed (the agents then capture everything, as before);
 * else { ran: true, ok: true, seconds, result } with result = capture/script/result.json.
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
    return { ran: true, ok: false, seconds, why, logTail: tail(log, 20) };
  }
  return { ran: true, ok: true, seconds, result };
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

/**
 * Put the capture logs together: eval/capture.md (views in task order) and eval/capture/views.json,
 * from the scripted capture's log (capture/script/) and the parts' logs (capture/parts/N/). A view
 * both worked on has the script's section, then the agent's lines under the same heading; the
 * agent's status wins. Only a part's own views are taken from its log. Returns the parts with no log.
 */
export function mergeCaptureLogs(evalDir, parts, views = parts.flatMap((p) => p.views)) {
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
    for (const v of part.views) if (vj[v]) statuses[v] = vj[v];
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
  if (!scripted.ok) return `FAILED (${scripted.why}); the capture agents capture every view`;
  const r = scripted.result;
  const left = leftViews(r);
  return `${r.counts.saved} saves in ${scripted.seconds}s; ${r.counts.complete} of ${r.counts.views} views complete; ` +
    `${r.counts.todo} saves left${left.length ? ` in ${left.join(', ')}` : ''}${r.captureMd?.matches === false ? '; capture.md has changed since the scripts were written' : ''}`;
}

/**
 * The -accordions saves that may have their sections closed: each one has to be taken with the
 * kit's openAll (capture/kit-log.jsonl), or made by the scripted capture, whose opener opens the
 * collapsed sections itself (capture/script/result.json lists its saves). Where the kit logged a
 * name, its last entry decides, so an agent's later save without openAll still counts as closed.
 */
export function unopenedAccordions(evalDir) {
  const logFile = path.join(evalDir, 'capture', 'kit-log.jsonl');
  const log = fs.existsSync(logFile)
    ? fs.readFileSync(logFile, 'utf8').split('\n').filter(Boolean).map((line) => { try { return JSON.parse(line); } catch { return null; } }).filter(Boolean)
    : [];
  const lastShot = new Map(log.map((entry) => [entry.name, entry]));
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
