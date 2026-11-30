// The scripted, functional layer's hook (plan.md §3): the task's own tests/functional/run.mjs,
// from the run's snapshot, run once per capture clock against that clock's live stack, after the
// capture. The task writes the real checks (the cart's lines carry the right shop, a reservation
// arrives in the shop system with the right lines, acting at one desk changes only that shop's
// lines, an alert arrives with its shops, the message preview's ready texts, page-level facts).
// The harness only runs them and keeps what they say.
//
// The script is called as
//
//   node run.mjs --kit <eval/capture/kit.json> --clock <letter> --out <eval/functional/<letter>.json>
//
// with the clock's stack in its environment:
//
//   ST_STACK                 JSON: { web, desk, office, api, sandbox, messaging } origins
//   ST_CLOCK_LETTER, ST_CLOCK_NOW, ST_CLOCK_TZ
//   SHOP_SYSTEM_API_HEADER, SHOP_SYSTEM_API_KEY   to read the shop system directly
//   CAPTURE_KIT, CAPTURE_KIT_MODULE, PLAYWRIGHT_FROM   to drive the apps in a browser with the kit
//   FUNCTIONAL_KIT_MODULE    signed-in API sessions for the desk, account and office, and running
//                            the platform's message sender once at the clock (tools/functional-kit.mjs)
//
// and writes { "checks": [{ "id": "…", "pass": true|false, "detail": "…" }] } to --out. Each id is
// the task's own (a rubric item, later). A script that exits non-zero or writes nothing usable is
// recorded as a failed hook for that clock, not as failed checks, and the run goes on.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { ROOT, KIT, readJson, tail } from '../util.mjs';

export const functionalScript = (snapshot) => path.join(snapshot, 'task', 'tests', 'functional', 'run.mjs');

/** Checks the script's answer: { checks: [{ id, pass, detail? }] }. Returns problems, [] when fine. */
export function functionalProblems(answer) {
  if (!answer || typeof answer !== 'object' || !Array.isArray(answer.checks)) return ['no "checks" list'];
  const problems = [];
  const seen = new Set();
  answer.checks.forEach((c, i) => {
    if (!c || typeof c.id !== 'string' || !c.id) problems.push(`check ${i + 1} has no id`);
    else if (seen.has(c.id)) problems.push(`${c.id} is listed twice`);
    else seen.add(c.id);
    if (typeof c?.pass !== 'boolean') problems.push(`${c?.id ?? `check ${i + 1}`}: "pass" isn't true or false`);
  });
  return problems;
}

function runOne({ script, kitFile, letter, outFile, env, timeoutSec }) {
  return new Promise((resolve) => {
    const started = Date.now();
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.rmSync(outFile, { force: true });
    const child = spawn(process.execPath, [script, '--kit', kitFile, '--clock', letter, '--out', outFile], {
      cwd: path.dirname(outFile), env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'],
    });
    let log = '';
    child.stdout.on('data', (d) => (log += d));
    child.stderr.on('data', (d) => (log += d));
    const timer = setTimeout(() => child.kill('SIGKILL'), timeoutSec * 1000);
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      resolve({ code, signal, log, seconds: Math.round((Date.now() - started) / 100) / 10 });
    });
  });
}

/**
 * Runs the hook at every clock, at the same time. `stacks`: { letter: { origins, now } }.
 * Returns { ran, why?, clocks: { letter: { ok, seconds, checks, problems, why?, logTail? } } }
 * and writes eval/functional/<letter>.json (the script's own) and <letter>.log.
 */
export async function runFunctional({ snapshot, evalDir, kitFile, stacks, timeZone, shopSystem = {}, timeoutSec = 300 }) {
  const script = functionalScript(snapshot);
  if (!fs.existsSync(script)) return { ran: false, why: 'the task has no tests/functional/run.mjs', clocks: {} };
  const dir = path.join(evalDir, 'functional');
  const entries = await Promise.all(Object.entries(stacks).map(async ([letter, { origins, now }]) => {
    const outFile = path.join(dir, `${letter}.json`);
    const env = {
      ST_STACK: JSON.stringify(origins), ST_CLOCK_LETTER: letter, ST_CLOCK_NOW: now, ST_CLOCK_TZ: timeZone ?? '',
      SHOP_SYSTEM_API_HEADER: shopSystem.header ?? '', SHOP_SYSTEM_API_KEY: shopSystem.key ?? '',
      CAPTURE_KIT: kitFile, CAPTURE_KIT_MODULE: KIT, PLAYWRIGHT_FROM: path.join(ROOT, 'tools'),
      FUNCTIONAL_KIT_MODULE: path.join(ROOT, 'tools', 'functional-kit.mjs'),
    };
    const out = await runOne({ script, kitFile, letter, outFile, env, timeoutSec });
    fs.writeFileSync(path.join(dir, `${letter}.log`), out.log);
    const answer = readJson(outFile, null);
    const problems = functionalProblems(answer);
    const ok = out.code === 0 && !problems.length;
    const why = out.code !== 0 ? (out.signal ? `killed (${out.signal}; over ${timeoutSec}s?)` : `exited ${out.code}`) : problems.length ? `its answer can't be used: ${problems.join('; ')}` : null;
    return [letter, {
      ok, seconds: out.seconds, why,
      checks: ok ? answer.checks.map((c) => ({ id: c.id, pass: c.pass, detail: c.detail ?? null })) : [],
      problems, logTail: ok ? null : tail(out.log, 20),
    }];
  }));
  return { ran: true, clocks: Object.fromEntries(entries) };
}

/** One line: "A 2 of 2 · B 2 of 2 …", or why it didn't run. */
export function functionalSummary(result) {
  if (!result) return 'not run';
  if (!result.ran) return `not run: ${result.why}`;
  return Object.entries(result.clocks).map(([letter, c]) => (c.ok
    ? `${letter} ${c.checks.filter((x) => x.pass).length} of ${c.checks.length} passed`
    : `${letter} hook FAILED (${c.why})`)).join(' · ');
}

/** RUN.md lines: each clock's checks. */
export function functionalLines(result) {
  if (!result) return ['- Functional layer: not run'];
  const out = [`- Functional layer (the task's \`tests/functional/run.mjs\`, per clock, on the live stack): ${functionalSummary(result)}`];
  for (const [letter, c] of Object.entries(result.clocks ?? {})) {
    if (!c.ok) continue;
    for (const check of c.checks) out.push(`  - ${letter} · ${check.id}: ${check.pass ? 'pass' : '**fail**'}${check.detail ? ` (${String(check.detail).replace(/\n/g, ' ').slice(0, 200)})` : ''}`);
  }
  return out;
}
