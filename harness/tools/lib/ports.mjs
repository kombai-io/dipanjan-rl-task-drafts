// Port clashes the task-runner met: a server it started found its port already taken (EADDRINUSE,
// Vite's "Port 5173 is already in use"), or its own check said a port was busy. Runs go side by side,
// every task-runner is pointed at the site README's dev ports, and a server outside the harness may
// hold them, so a clash can change what a run does. The run records it (RUN.md's header and its B8
// row, eval/run.json) and is never dropped for it. Read from the outputs of the task-runner's shell
// commands in its transcript (lib/transcripts.mjs), so it is a floor: a clash nothing printed is missed.
import { swapPath } from './util.mjs';

// A line that says a port is taken. Each names the port when it can.
const CLASH = [
  /\bEADDRINUSE\b/,
  /\baddress already in use\b/i,
  /\bport\s+:?(\d{2,5})\b[^\n]{0,40}?\b(?:is\s+)?(?:already\s+)?(?:in use|busy|taken|occupied)\b/i,
];
const PORT_IN_LINE = [/\bport\s+:?(\d{2,5})\b/i, /:(\d{2,5})\b(?!.*:\d{2,5}\b)/];
const SHOWN = 5;

/**
 * The clashes in a transcript's shell commands (readTranscript().shell: the ones that ran, each with
 * what it printed): { count, ports, calls: [{ command, line }] }, count 0 when there were none. Null
 * when there is no transcript, so "none" is never claimed blind.
 */
export function portClashes(shell, { site = null } = {}) {
  if (!Array.isArray(shell)) return null;
  const calls = [];
  const ports = new Set();
  for (const call of shell) {
    if (typeof call.output !== 'string') continue;
    const line = call.output.split('\n').find((l) => CLASH.some((re) => re.test(l)));
    if (!line) continue;
    for (const re of PORT_IN_LINE) {
      const found = re.exec(line);
      if (found && Number(found[1]) >= 1 && Number(found[1]) <= 65535) {
        ports.add(Number(found[1]));
        break;
      }
    }
    const command = String(call.command ?? '');
    calls.push({ command: (site ? swapPath(command, site, '<site>') : command).slice(0, 300), line: line.trim().slice(0, 300) });
  }
  return { count: calls.length, ports: [...ports].sort((a, b) => a - b), calls: calls.slice(0, SHOWN) };
}

const portsText = (clash) => (clash.ports.length ? ` (port${clash.ports.length === 1 ? '' : 's'} ${clash.ports.join(', ')})` : '');

/** The words for B8 and the header: null when there was no clash, or no transcript. */
export function portClashText(clash) {
  if (!clash?.count) return null;
  return `port clash: the task-runner met a port already in use${portsText(clash)} in ${clash.count} command${clash.count === 1 ? '' : 's'}`;
}

/** The `check` line for a run whose task-runner met a port clash; null otherwise. */
export function portClashProblem(clash) {
  if (!clash?.count) return null;
  return `the task-runner met a port already in use${portsText(clash)} in ${clash.count} command${clash.count === 1 ? '' : 's'}; recorded in RUN.md and its B8 row, and the run goes on`;
}
