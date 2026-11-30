// Reasoning effort: the levels, the defaults for the three agents, and how a
// run's record words what was asked for against what actually ran.
//
// Effort is handled the way the model is. pilot.mjs prints it in every
// DISPATCH, the dispatcher passes it on the Agent call, and afterwards the
// agent's transcript says what it really ran at. Three values per agent:
//
//   asked       what the run was prepared with (state.effort, captureEffort, judgeEffort)
//   dispatched  what the Agent call carried (the transcript's meta.json), or null
//   used        every effort the transcript shows the agent running at
//
// A run prepared before efforts were recorded has no `asked`. Nothing is
// compared for it; its record says the effort wasn't set and shows what ran.
import { Stop, num } from './util.mjs';
import { median } from './score.mjs';

export const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];

const FALLBACK = { task: 'medium', capture: 'medium', judge: 'xhigh' };
const CONFIG_KEYS = { task: 'defaults.effort', capture: 'captureEffort', judge: 'judgeEffort' };

/** harness.json's efforts: the task-runner's default, the capture agent's and the judge's. */
export function configEfforts(config) {
  const efforts = {
    task: config.defaults?.effort ?? FALLBACK.task,
    capture: config.captureEffort ?? FALLBACK.capture,
    judge: config.judgeEffort ?? FALLBACK.judge,
  };
  for (const [key, value] of Object.entries(efforts)) {
    if (!EFFORTS.includes(value)) {
      throw new Stop(`harness.json: ${CONFIG_KEYS[key]} is "${value}". It has to be one of ${EFFORTS.join(', ')}.`);
    }
  }
  return efforts;
}

/** For RUN.md: "medium (transcript: medium)". */
export function effortText(asked, used) {
  return `${asked ?? 'not set by the harness'} (transcript: ${used?.length ? used.join(', ') : 'not found'})`;
}

/** For a table: what the agent ran at, or failing that what was asked for. */
export function effortLabel(asked, used) {
  if (used?.length) return used.join(' + ');
  return asked ? `${asked} (unconfirmed)` : 'not recorded';
}

/**
 * Whether a set of those labels is all one effort: 'same', 'different' (known
 * to differ) or 'unknown' (some weren't recorded, so they can't be said to match).
 */
export function effortsAlike(labels) {
  const all = new Set(labels);
  if (all.size <= 1) return 'same';
  const known = [...all].filter((label) => label !== 'not recorded' && !label.endsWith('(unconfirmed)'));
  return known.length > 1 ? 'different' : 'unknown';
}

/** Why an agent's effort isn't what was asked for; null when it is, or when nothing was asked for. */
export function effortProblem(who, { asked, dispatched = null, used = [] }) {
  if (!asked) return null;
  const sent = dispatched ?? null;
  const ran = used ?? [];
  if (ran.length) {
    if (ran.length === 1 && ran[0] === asked) return null;
    const how = sent === asked ? '' : sent ? `; it was dispatched with "${sent}"` : '; no effort was passed on its Agent call';
    return `${who} ran at effort ${ran.map((e) => `"${e}"`).join(' and ')}, not "${asked}"${how}`;
  }
  if (sent && sent !== asked) return `${who} was dispatched with effort "${sent}", not "${asked}"`;
  return null;
}

/** Every effort problem in a run, from its state: for the `check` lines and RUN.md. */
export function effortProblems(state) {
  const of = (agent) => ({ dispatched: agent?.dispatchedEffort, used: agent?.efforts });
  return [
    effortProblem('the task-runner', { asked: state.effort, ...of(state.runner) }),
    effortProblem('the capture agent', { asked: state.captureEffort, ...of(state.capture) }),
    effortProblem('the judge', { asked: state.judgeEffort, ...of(state.judge) }),
  ].filter(Boolean);
}

const ROLES = [
  { key: 'runner', who: 'the task-runner', asked: 'effort', used: 'runnerEfforts' },
  { key: 'capture', who: 'the capture agent', asked: 'captureEffort', used: 'captureEfforts' },
  { key: 'judge', who: 'the judge', asked: 'judgeEffort', used: 'judgeEfforts' },
];

/**
 * What a group of runs ran at, per agent, from each run's eval/run.json.
 * A group's statistics only mean something when its runs ran alike, so
 * `problems` lists every agent whose effort differs between the scored runs.
 *
 * `runs` is [{ meta, score }]; `scored` is the subset that counts in the totals.
 */
export function groupEfforts(runs, scored) {
  const out = { problems: [] };
  for (const role of ROLES) {
    // A run that never got as far as this agent says nothing about it.
    const reached = (r) => role.key === 'runner' || r.meta[role.used]?.length || scored.includes(r);
    const labelOf = (r) => effortLabel(r.meta[role.asked], r.meta[role.used]);
    const counts = new Map();
    for (const r of runs.filter(reached)) counts.set(labelOf(r), (counts.get(labelOf(r)) ?? 0) + 1);
    const scoredLabels = [...new Set(scored.map(labelOf))];
    const alike = effortsAlike(scoredLabels);
    const text = [...counts].map(([label, count]) => (counts.size > 1 ? `${label} ×${count}` : label)).join(', ') || 'not recorded';
    out[role.key] = { labels: [...counts.keys()], mixed: alike !== 'same', text, labelOf };
    if (alike === 'different') {
      out.problems.push(`${role.who} did not run at the same effort in every scored run (${scoredLabels.join(', ')})`);
    } else if (alike === 'unknown') {
      out.problems.push(`${role.who}'s effort is not known for every scored run (${scoredLabels.join(', ')})`);
    }
  }
  // The task-runner's totals, split by what it ran at.
  const byEffort = new Map();
  for (const r of scored) {
    const label = out.runner.labelOf(r);
    byEffort.set(label, [...(byEffort.get(label) ?? []), r.score.total]);
  }
  out.byRunnerEffort = [...byEffort].map(([label, totals]) => ({ label, n: totals.length, median: num(median(totals)) }));
  return out;
}
