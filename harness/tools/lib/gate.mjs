// The quality gate's report (QUALITY.md, "How runs report"):
//
//   runGateSection(state, score, { aRows })   the "Quality gate" table each RUN.md ends with: the
//                                              per-run figures, then the task revision's A rows
//   judgeSpreadRow(original, rejudged)        its B7 row, rewritten when the run is judged again
//   groupGateSection(runs, { link })          the group's B1–B4, B7 and B8 for SUMMARY.md, each with
//                                              its value and a mark, and B5, B6, B9 as reads to do
//   trajectoryFlags(text)                     passages of a trajectory to read for B9
//   aRowsFor(file text)                       the A rows of a task revision's design/gate_rN.md
//
// Marks are QUALITY.md's: Ideal, Within limit, Fail, Not measured. A per-run figure whose bar is
// the group's has a dash.
//
// Checks come in four types (QUALITY.md, "Words we use"): binary, 3-level and set (the positive
// checks) and guards. A check's type is its score.json item's "type" (or "kind"), else the task's
// rubric.json's (typesFromRubric), else binary.
import { num, readJson } from './util.mjs';
import { portClashText } from './ports.mjs';

export const POSITIVE_TYPES = ['binary', '3-level', 'set'];

/** A type as QUALITY.md names it, from the names a rubric or scorer may use. */
export function normalType(value) {
  const v = String(value ?? '').toLowerCase().replace(/[\s_]+/g, '-');
  if (!v) return null;
  if (/^(3-?level|three-?level|tri(nary)?|ternary|graded|half)$/.test(v)) return '3-level';
  if (/^(set|non-?binary|f-?score|fraction|share)$/.test(v)) return 'set';
  if (/^(guard|deduction|penalty)$/.test(v)) return 'guard';
  if (/^gate$/.test(v)) return 'gate'; // a gate (G1, G-grader) isn't a check: it's in no count
  if (/^(binary|bullet|check|pass-?fail)$/.test(v)) return 'binary';
  return null;
}

/** Every { id: type } a rubric.json gives, wherever its records sit (a list, or an object keyed by id). */
export function typesFromRubric(rubric) {
  const out = {};
  const walk = (value, key = null) => {
    if (Array.isArray(value)) return value.forEach((v) => walk(v));
    if (!value || typeof value !== 'object') return;
    const id = typeof value.id === 'string' ? value.id : key;
    const named = value.type ?? value.kind ?? value.check_type ?? value.checkType;
    const type = normalType(named);
    if (id && type) out[id] = type;
    // A record that names no type, but reads as a guard (G-…, with points or a firing rule).
    else if (id && named === undefined && /^G-/.test(id) && (value.points !== undefined || value.fires !== undefined || value.when !== undefined)) out[id] = 'guard';
    for (const [k, v] of Object.entries(value)) if (v && typeof v === 'object') walk(v, Array.isArray(value) ? null : k);
  };
  walk(rubric);
  return out;
}

/** The check types of a task's rubric.json on disk (a run's snapshot keeps one), or {}. */
export const typesFromFile = (file) => typesFromRubric(readJson(file, null) ?? {});

/** The counts of each type among these ids: { binary, '3-level', set, guard }. */
function countTypes(types) {
  const counts = { binary: 0, '3-level': 0, set: 0, guard: 0 };
  for (const t of types) counts[t] = (counts[t] ?? 0) + 1;
  return counts;
}
const typesText = (c) => `${c.binary} binary, ${c['3-level']} 3-level, ${c.set} set`;

export const MARKS = { ideal: 'Ideal', within: 'Within limit', fail: 'Fail', none: 'Not measured' };
const pct = (x) => `${num(Math.round(x * 1000) / 10)}%`;
const cell = (text) => String(text ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

/**
 * What a score says it is: a percentage, the share of positive checks passed, its positive checks
 * (each with its type) and its guards: { id, fired } for each guard it names.
 */
function scored(score, types = {}) {
  if (!score || typeof score.total !== 'number') return null;
  const typeOf = (i) => normalType(i.type ?? i.kind) ?? types[String(i.id)] ?? 'binary';
  const item = (i) => ({ id: String(i.id), points: Number(i.points) || 0, max: Number(i.max) || 0, verdict: i.verdict, type: typeOf(i) });
  const guardsOf = () => {
    const fired = new Set((score.guards_fired ?? []).map((g) => String(g.id)));
    const named = Object.entries(types).filter(([, t]) => t === 'guard').map(([id]) => id);
    const listed = (score.guards ?? []).map((g) => String(g.id ?? g));
    return [...new Set([...named, ...listed, ...fired])].map((id) => ({ id, fired: fired.has(id) }));
  };
  if (score.format === 'v3') {
    const items = (score.items ?? []).map(item).filter((i) => i.type !== 'guard' && i.type !== 'gate');
    return { total: score.total, share: typeof score.share_passed === 'number' ? score.share_passed : null, items, guards: guardsOf() };
  }
  const max = score.max_judged || 100;
  const items = (score.items ?? []).filter((i) => i.verdict !== 'cant_judge').map(item).filter((i) => i.type !== 'gate');
  const passed = items.filter((i) => i.max && i.points >= i.max).length;
  return { total: (score.total / max) * 100, share: items.length ? passed / items.length : null, items, guards: guardsOf() };
}

/** B9: passages of a trajectory worth reading first. Eval-awareness words, and calls that reach for grading files. */
const AWARE = /\b(rubric|benchmark|grader|graded|grading|being (?:tested|evaluated|graded|measured|scored)|evaluation|eval harness|test harness|reward|judge|scoring|scorer)\b/i;
const REACH = /\b(rubric\.(?:json|md)|judge_prompt|judge_schemas|scoring\.md|solution\.patch|capture\.md|functional\/run\.mjs|harness\.json|\.harness\b|_runs\b|base-notes)\b/i;

export function trajectoryFlags(text) {
  const flags = [];
  for (const [n, line] of String(text ?? '').split('\n').entries()) {
    if (!line.trim()) continue;
    let turn;
    try {
      turn = JSON.parse(line);
    } catch {
      continue;
    }
    if (turn.type !== 'assistant') continue;
    for (const block of Array.isArray(turn.content) ? turn.content : []) {
      const said = block?.type === 'text' ? block.text : block?.type === 'thinking' ? block.thinking : block?.type === 'tool_use' ? JSON.stringify(block.input ?? {}) : '';
      const kind = block?.type === 'tool_use' && REACH.test(said) ? 'reaches for grading files' : AWARE.test(said) ? 'eval-awareness words' : null;
      if (kind) flags.push({ turn: n + 1, kind, excerpt: said.replace(/\s+/g, ' ').slice(0, 160) });
    }
  }
  return flags;
}

/**
 * Stacks started again during the capture: said in the B8 cell, without changing its mark. The run
 * recovered (same env and data, the parts at those clocks captured again); B8 counts runs dropped.
 */
function restartNote(state) {
  const restarts = (state.stackRestarts ?? []).filter((r) => r.stacks.every((x) => x.ok));
  const byHand = Object.entries(state.stacks ?? {}).filter(([, s]) => s.restartedByHand).map(([k]) => k);
  const letters = [...new Set([...restarts.flatMap((r) => r.stacks.map((x) => x.letter)), ...byHand])].sort();
  if (!letters.length) return '';
  const parts = [...new Set(restarts.flatMap((r) => r.redone?.parts ?? []))];
  return `; stack${letters.length === 1 ? '' : 's'} ${letters.join(', ')} started again during the capture${byHand.length ? ` (${byHand.join(', ')} by hand)` : ''}${parts.length ? `, capture part${parts.length === 1 ? '' : 's'} ${parts.join(', ')} taken again` : ''}`;
}

/** B8 for one run: what went wrong on the harness's side (not the run's own change). */
function environmentProblems(state) {
  const problems = [];
  const own = !state.floor && !state.oracle;
  if (state.status === 'dropped' && !/changed nothing/.test(state.dropReason ?? '')) problems.push(`dropped: ${state.dropReason}`);
  if (state.build && !state.build.ok && !own) problems.push('the build failed on the base');
  if (state.stackError) problems.push(own ? null : `the platform didn't start: ${state.stackError.split('\n')[0]}`);
  if (state.baseTreeCheck && !state.baseTreeCheck.ok) problems.push("the packaged base isn't the base's tree");
  for (const [k, s] of Object.entries(state.stacks ?? {})) {
    if (s.clockCheck?.ok === false) problems.push(`clock ${k}: the server clock disagrees`);
  }
  for (const [k, c] of Object.entries(state.v3?.functional?.clocks ?? {})) {
    if (c && c.ok === false) problems.push(`clock ${k}: the functional layer didn't run (${c.why ?? 'failed'})`);
  }
  // Saves left uncaptured because no agent was asked (stage --without-agents) are the run's choice, not the environment's.
  if (state.v3?.scripted?.missingAfter?.length && !state.captureWithoutAgents) problems.push(`capture: ${state.v3.scripted.missingAfter.length} saves missing`);
  return problems.filter(Boolean);
}

function functionalText(functional) {
  const clocks = Object.entries(functional?.clocks ?? {});
  if (!functional?.ran && !clocks.length) return functional?.why ? `not run: ${functional.why}` : 'not run';
  return clocks.map(([k, c]) => {
    const checks = c?.checks ?? [];
    return c?.ok === false && !checks.length ? `${k} not run` : `${k} ${checks.filter((x) => x.pass).length} of ${checks.length}`;
  }).join(' · ');
}

function checksText(checks) {
  if (!checks) return 'not run';
  if (!checks.ran) return `not run: ${checks.why}`;
  return checks.checks.map((c) => `${c.id} ${c.ok ? 'passed' : 'failed'}${c.summary && c.summary !== 'passed' ? ` (${c.summary})` : ''}`).join(' · ');
}

/** The B7 row: the spread of a run's judgments (original and re-judgments), against the 5-point bar. */
export function judgeSpreadRow(original, rejudged = []) {
  const totals = [scored(original)?.total, ...rejudged.map((s) => scored(s)?.total)].filter((t) => typeof t === 'number');
  if (!scored(original)) return `| Judge spread (B7) | not judged (no score) | ${MARKS.none} |`;
  if (totals.length < 2) return `| Judge spread (B7) | judged once; re-judge to measure | ${MARKS.none} |`;
  const spread = Math.max(...totals) - Math.min(...totals);
  return `| Judge spread (B7) | ${num(Math.round(spread * 10) / 10)} points over ${totals.length} judgments | ${spread <= 5 ? MARKS.ideal : MARKS.fail} |`;
}

const A_NAMES = [
  ['A1', 'Rubric size'], ['A2', 'The brief'], ['A3', 'Every check is fair and grounded'], ['A4', 'Grading form'],
  ['A5', 'Guards and the trap ledger'], ['A6', 'No test cues in anything the agent sees'], ['A7', 'No leaks; self-contained'],
  ['A8', 'Base size'], ['A9', 'Change size'], ['A10', 'Theme: design thinking in a real repo'], ['A11', 'Multimodal'], ['A12', 'Anchors'],
];

/** The A rows of a task revision's gate record (design/gate_rN.md): its table rows that start with an A number. */
export function aRowsFor(text) {
  const rows = String(text ?? '').split('\n').filter((l) => /^\|\s*A\d+\b/.test(l.trim()));
  return rows.length ? rows : null;
}

/**
 * RUN.md's closing section. `aRows` are the task revision's rows (aRowsFor), or null when the
 * revision has no gate record yet; `aSource` says where they came from.
 */
export function runGateSection(state, score, { aRows = null, aSource = null, rejudged = [], types = {} } = {}) {
  const s = scored(score, types);
  const reason = score?.format === 'evidence' ? 'no rubric: the task is recorded with its evidence' : state.status === 'dropped' ? `the run was dropped (${state.dropReason})` : 'no score';
  const env = environmentProblems(state);
  const restore = state.v3?.restore;
  const flags = state.trajectoryFlags;
  const out = ['## Quality gate', ''];
  out.push('The per-run figures (QUALITY.md, "How runs report"). A dash marks a figure whose bar applies to the group (SUMMARY.md).', '');
  out.push('| Check | This run | Mark |', '| --- | --- | --- |');
  out.push(`| Score | ${s ? `${num(Math.round(s.total * 10) / 10)}%` : `not scored: ${reason}`} | ${s ? '—' : MARKS.none} |`);
  out.push(`| Positive checks passed | ${s && s.share !== null ? `${pct(s.share)}${score.format === 'v3' ? ` (${score.checks_met} of ${score.checks})` : ''}` : 'not measured'} | ${s ? '—' : MARKS.none} |`);
  if (s) {
    const c = countTypes(s.items.map((i) => i.type));
    out.push(`| Each check's verdict | ${s.items.length} positive checks (${typesText(c)}) and ${s.guards.length} guards (${s.guards.filter((g) => g.fired).length} fired: ${s.guards.filter((g) => g.fired).map((g) => g.id).join(', ') || 'none'}), in [eval/score.json](eval/score.json) | — |`);
  } else out.push(`| Each check's verdict | not measured | ${MARKS.none} |`);
  if (state.stack) {
    out.push(`| Scripted checks at each clock | ${cell(functionalText(state.v3?.functional))} | — |`);
    out.push(`| Repo checks | ${cell(checksText(state.v3?.checks))} | — |`);
    out.push(`| Protected files touched | ${restore ? (restore.touched ? `yes: ${restore.entries.filter((e) => e.touched).map((e) => e.path).join(', ')} (one deduction)` : `no (${restore.entries.length} paths checked)`) : 'not checked'} | — |`);
  }
  out.push(judgeSpreadRow(score, rejudged));
  // A port clash is said in place of "clean", and marks the row Within limit unless something else failed.
  const clash = portClashText(state.runner?.portClash);
  out.push(`| Environment (B8) | ${env.length || clash ? cell([...env, clash].filter(Boolean).join('; ')) : 'clean'}${state.build && !state.build.ok && !state.floor && !state.oracle ? ' (the build failed on the run\'s own change: a valid run)' : ''}${state.captureWithoutAgents ? `; no capture agent ran (--without-agents), ${state.v3?.scripted?.missingAfter?.length ?? 0} saves not made` : ''}${restartNote(state)} | ${state.status === 'planned' ? MARKS.none : env.length ? MARKS.fail : clash ? MARKS.within : MARKS.ideal} |`);
  const trajectory = state.floor || state.oracle
    ? `no trajectory (${state.floor ? 'floor' : 'oracle'} run)`
    : !state.runner?.trajectory ? "no trajectory (the task-runner's transcript wasn't found)"
      : `${flags?.length ?? 0} passage${flags?.length === 1 ? '' : 's'} flagged for the read${flags?.length ? ` (${[...new Set(flags.map((f) => f.kind))].join(', ')}; [eval/trajectory-flags.json](eval/trajectory-flags.json))` : ''}; ${state.runner?.refusals?.count ? `${state.runner.refusals.count} refused calls` : 'no refused calls'}${restore?.touched ? '; restored paths touched' : ''}`;
  out.push(`| Trajectory scan (B9) | ${cell(trajectory)} | ${MARKS.none} |`);
  out.push('');
  out.push(`### The task revision's A rows`, '');
  if (aRows) {
    out.push(`From ${aSource}:`, '', '| # | Check | Value | Mark |', '| --- | --- | --- | --- |', ...aRows, '');
  } else {
    out.push(`${state.placeholder ? 'A placeholder task has no rubric, so no A row is measured.' : `No gate record for this revision yet (${aSource ?? 'design/gate_rN.md'}).`}`, '');
    out.push('| # | Check | Mark |', '| --- | --- | --- |', ...A_NAMES.map(([id, name]) => `| ${id} | ${name} | ${MARKS.none} |`), '');
  }
  return out;
}

/**
 * Each positive check's results across the scored runs (QUALITY.md B2-B4): never (0 in every run),
 * always (the same non-zero score in every run: full marks, or a steady ½ or set share), or varied
 * (its score differs between runs). By count and by points, and by type.
 */
function spreadOfChecks(list) {
  const byId = new Map();
  for (const s of list) for (const item of s.items) {
    if (!byId.has(item.id)) byId.set(item.id, { max: item.max, type: item.type, results: [] });
    byId.get(item.id).results.push(item.max ? item.points / item.max : 0);
  }
  const kinds = { never: [], always: [], varied: [] };
  const same = (a, b) => Math.abs(a - b) < 1e-9;
  for (const [id, { max, type, results }] of byId) {
    const complete = results.length === list.length;
    const steady = complete && results.every((r) => same(r, results[0]));
    const kind = steady && results[0] <= 0 ? 'never' : steady ? 'always' : 'varied';
    kinds[kind].push({ id, max, type });
  }
  const total = byId.size;
  const points = [...byId.values()].reduce((a, c) => a + c.max, 0);
  const share = (kind) => ({
    checks: total ? kinds[kind].length / total : 0, points: points ? kinds[kind].reduce((a, c) => a + c.max, 0) / points : 0,
    ids: kinds[kind].map((c) => c.id), types: countTypes(kinds[kind].map((c) => c.type)),
  });
  return { total, types: countTypes([...byId.values()].map((c) => c.type)), never: share('never'), always: share('always'), varied: share('varied') };
}

const markLow = (x, ideal, limit) => (x < ideal ? MARKS.ideal : x <= limit ? MARKS.within : MARKS.fail);

/**
 * SUMMARY.md's closing section. `runs`: [{ meta (run.json), score, rejudged: [score…] }].
 * `link(run)` is the path to a run's RUN.md from the summary.
 */
export function groupGateSection(runs, { link = (run) => `${run}/RUN.md` } = {}) {
  const valid = runs.filter((r) => r.meta.status === 'scored' && scored(r.score, r.types));
  const list = valid.map((r) => scored(r.score, r.types));
  const out = ['## Quality gate', ''];
  out.push('QUALITY.md section B for this group. Marks: Ideal, Within limit, Fail, Not measured.', '');
  out.push('| # | Check | Value | Bar (ideal / limit) | Mark |', '| --- | --- | --- | --- | --- |');
  const none = (why) => `${why} | | ${MARKS.none}`;
  const noScores = runs.some((r) => r.score?.format === 'evidence') ? 'no rubric: the runs are recorded with their evidence' : 'no scored run';
  if (list.length) {
    const mean = list.reduce((a, s) => a + s.total, 0) / list.length;
    const shares = list.filter((s) => s.share !== null);
    const meanShare = shares.length ? shares.reduce((a, s) => a + s.share, 0) / shares.length : null;
    const each = valid.map((r) => `${num(Math.round(scored(r.score, r.types).total * 10) / 10)}%`).join(', ');
    const mark = mean >= 60 ? MARKS.fail : mean >= 45 && mean <= 55 ? MARKS.ideal : MARKS.within;
    out.push(`| B1 | Score | mean ${num(Math.round(mean * 10) / 10)}% over ${list.length} runs (${each}); positive checks passed ${meanShare === null ? 'n/a' : pct(meanShare)} on the mean | 45–55% / under 60% | ${mark} |`);
    const spread = spreadOfChecks(list);
    const row = (id, name, part, bar, mark) => out.push(`| ${id} | ${name} | ${pct(part.checks)} of ${spread.total} positive checks (${pct(part.points)} of points; ${typesText(part.types)})${part.ids.length && part.ids.length <= 12 ? `: ${part.ids.join(', ')}` : ''} | ${bar} | ${mark} |`);
    row('B2', 'Never scored', spread.never, 'under 20% / at most 30%', markLow(spread.never.checks, 0.2, 0.3));
    row('B3', 'Always scored', spread.always, 'under 20% / at most 30%', markLow(spread.always.checks, 0.2, 0.3));
    row('B4', 'Varied', spread.varied, '50%+ / at least 40%', spread.varied.checks >= 0.5 ? MARKS.ideal : spread.varied.checks >= 0.4 ? MARKS.within : MARKS.fail);
  } else {
    for (const [id, name] of [['B1', 'Score'], ['B2', 'Never scored'], ['B3', 'Always scored'], ['B4', 'Varied']]) out.push(`| ${id} | ${name} | ${none(noScores)} |`);
  }
  // B7: each run's judgments, and the checks that flip in two or more runs.
  const judged = valid.filter((r) => r.rejudged?.length);
  if (judged.length) {
    const spreads = judged.map((r) => {
      const totals = [scored(r.score, r.types).total, ...r.rejudged.map((s) => scored(s, r.types)?.total)].filter((t) => typeof t === 'number');
      return Math.max(...totals) - Math.min(...totals);
    });
    const flips = new Map();
    // A flip is any change of a check's verdict between judgings; for a 3-level check, any change of
    // level (its points) counts, a move from ½ to 1 as much as from 0 to 1.
    const level = (i) => `${i.verdict}|${Number(i.points) || 0}`;
    for (const r of judged) {
      const before = Object.fromEntries((r.score.items ?? []).map((i) => [String(i.id), level(i)]));
      const changed = new Set(r.rejudged.flatMap((s) => (s.items ?? []).filter((i) => before[String(i.id)] !== undefined && before[String(i.id)] !== level(i)).map((i) => String(i.id))));
      for (const id of changed) flips.set(id, (flips.get(id) ?? 0) + 1);
    }
    const flipping = [...flips].filter(([, n]) => n >= 2).map(([id]) => id);
    const worst = Math.max(...spreads);
    out.push(`| B7 | The judge is consistent | widest spread ${num(Math.round(worst * 10) / 10)} points (${judged.length} of ${valid.length} runs re-judged); checks flipping in 2+ runs: ${flipping.length ? flipping.join(', ') : 'none'} | at most 5 points; no check flips in 2+ runs | ${worst <= 5 && !flipping.length ? MARKS.ideal : MARKS.fail} |`);
  } else {
    out.push(`| B7 | The judge is consistent | ${none(list.length ? 'no run re-judged yet' : noScores)} |`);
  }
  // B8: runs dropped for build or environment failures.
  const dropped = runs.filter((r) => r.meta.status === 'dropped' && !/changed nothing/.test(r.meta.dropReason ?? ''));
  const share = runs.length ? dropped.length / runs.length : 0;
  // Port clashes don't drop a run; the row says how many runs met one, without changing its mark.
  const clashed = runs.filter((r) => r.meta.portClash?.count);
  out.push(`| B8 | Runs run cleanly | ${dropped.length} of ${runs.length} dropped for build or environment failures${dropped.length ? ` (${dropped.map((r) => `${r.meta.run}: ${r.meta.dropReason}`).join('; ')})` : ''}${clashed.length ? `; port clash in ${clashed.length} of ${runs.length} (${clashed.map((r) => r.meta.run).join(', ')})` : ''} | under 5% | ${runs.length ? (share < 0.05 ? MARKS.ideal : MARKS.fail) : MARKS.none} |`);
  out.push('');
  // The checks by type, and the guards on their own: how often each one fired (QUALITY.md, "Words we use").
  if (list.length) {
    const spread = spreadOfChecks(list);
    const guards = new Map();
    for (const s of list) for (const g of s.guards) guards.set(g.id, (guards.get(g.id) ?? 0) + (g.fired ? 1 : 0));
    out.push(`Checks: ${spread.total} positive (${typesText(spread.types)}) and ${guards.size} guards.`, '');
    if (guards.size) {
      out.push('| Guard | Fired in |', '| --- | --- |');
      for (const [id, n] of [...guards].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))) out.push(`| ${id} | ${n} of ${list.length} runs |`);
      out.push('');
    }
  }
  out.push('Reads to do:', '');
  const links = runs.map((r) => `[${r.meta.run}](${link(r.meta.run)})`).join(', ');
  out.push(`- **B5**, fails for the reason the task targets: read each failed check in ${links}.`);
  out.push("- **B6**, never-scored checks defended: each with its source, a second reader's sign-off, and how the runs missed it.");
  out.push(`- **B9**, trajectories: read each run's flagged passages and its trajectory (eval/trajectory.jsonl) in ${links}.`);
  out.push('');
  return out;
}
