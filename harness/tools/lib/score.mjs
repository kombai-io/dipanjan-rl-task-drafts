// Checks a judge's score.json and makes its arithmetic exact.
//
// The judge's verdicts are the judgment. Everything derived from them (points,
// totals, max_judged, section totals) is arithmetic, and the harness owns
// that: it recomputes each number, and where the judge wrote something else it
// keeps the recomputed value and lists the difference under "corrections".
import { num } from './util.mjs';

const VERDICTS = ['full', 'half', 'zero', 'cant_judge'];
const FRACTION = { full: 1, half: 0.5, zero: 0, cant_judge: 0 };
const close = (a, b) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 0.005;
const round = (n) => Math.round(n * 100) / 100;

/**
 * Returns { score, problems, corrections, warnings }.
 * `problems` mean the file can't be used as it is and the judge has to fix it.
 * `evidenceFiles` is the set of files the judge could cite (relative paths).
 */
export function checkScore(raw, { task, variant, evidenceFiles = null } = {}) {
  const problems = [];
  const corrections = [];
  const warnings = [];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { score: null, problems: ['score.json is not a JSON object.'], corrections, warnings };
  }
  const score = structuredClone(raw);

  if (!Array.isArray(score.items) || !score.items.length) problems.push('"items" is missing or empty.');
  if (!Array.isArray(score.gates)) problems.push('"gates" is missing (use [] if the rubric has none).');
  if (!Array.isArray(score.deductions)) problems.push('"deductions" is missing (use [] when there are none).');
  if (problems.length) return { score: null, problems, corrections, warnings };

  if (task && score.task !== task) {
    corrections.push(`task: "${score.task}" → "${task}"`);
    score.task = task;
  }
  if (variant !== undefined && (score.variant ?? '') !== variant) {
    corrections.push(`variant: "${score.variant ?? ''}" → "${variant}"`);
    score.variant = variant;
  }

  const ids = new Set();
  for (const [index, item] of score.items.entries()) {
    const label = `items[${index}]${item?.id !== undefined ? ` (${item.id})` : ''}`;
    if (!item || typeof item !== 'object') {
      problems.push(`${label} is not an object.`);
      continue;
    }
    item.id = String(item.id ?? '');
    if (!item.id) problems.push(`${label} has no id.`);
    if (ids.has(item.id)) problems.push(`${label}: the id appears twice.`);
    ids.add(item.id);
    if (typeof item.max !== 'number' || !(item.max > 0)) problems.push(`${label} has no positive "max".`);
    if (!VERDICTS.includes(item.verdict)) {
      problems.push(`${label} has verdict "${item.verdict}"; it has to be one of ${VERDICTS.join(', ')}.`);
      continue;
    }
    if (typeof item.max !== 'number') continue;
    const points = round(item.max * FRACTION[item.verdict]);
    if (!close(item.points, points)) {
      corrections.push(`item ${item.id} points: ${item.points} → ${num(points)} (${item.verdict} of ${num(item.max)})`);
    }
    item.points = points;
    if (!Array.isArray(item.evidence)) item.evidence = item.evidence ? [String(item.evidence)] : [];
    if (item.verdict !== 'cant_judge' && !item.evidence.length) {
      warnings.push(`item ${item.id} cites no screenshot.`);
    }
    if (evidenceFiles) {
      for (const file of item.evidence) {
        if (!evidenceFiles.has(String(file).replace(/^\.\//, ''))) warnings.push(`item ${item.id} cites a file that doesn't exist: ${file}`);
      }
    }
  }

  for (const [index, gate] of score.gates.entries()) {
    if (!gate || typeof gate !== 'object' || !gate.id) problems.push(`gates[${index}] has no id.`);
    else if (typeof gate.pass !== 'boolean' && gate.pass !== null) problems.push(`gate ${gate.id}: "pass" has to be true, false or null.`);
  }
  for (const [index, deduction] of score.deductions.entries()) {
    if (!deduction || typeof deduction !== 'object' || typeof deduction.points !== 'number' || deduction.points < 0) {
      problems.push(`deductions[${index}] needs a non-negative "points".`);
    }
  }
  if (score.caps !== undefined && !Array.isArray(score.caps)) problems.push('"caps" has to be a list.');
  for (const [index, cap] of (Array.isArray(score.caps) ? score.caps : []).entries()) {
    if (!cap || typeof cap.limit !== 'number') problems.push(`caps[${index}] needs a numeric "limit".`);
  }
  if (problems.length) return { score: null, problems, corrections, warnings };
  score.caps ??= [];

  const fix = (key, value) => {
    if (!close(score[key], value)) corrections.push(`${key}: ${score[key]} → ${num(value)}`);
    score[key] = value;
  };

  const itemsTotal = round(score.items.reduce((sum, item) => sum + item.points, 0));
  const maxTotal = round(score.items.reduce((sum, item) => sum + item.max, 0));
  const maxJudged = round(score.items.filter((item) => item.verdict !== 'cant_judge').reduce((sum, item) => sum + item.max, 0));
  fix('items_total', itemsTotal);
  fix('max_judged', maxJudged);

  // The judge applies the rubric's own limit on deductions; it can't exceed their sum.
  const deductionSum = round(score.deductions.reduce((sum, d) => sum + d.points, 0));
  if (typeof score.deductions_total !== 'number' || score.deductions_total < 0 || score.deductions_total > deductionSum + 0.005) {
    corrections.push(`deductions_total: ${score.deductions_total} → ${num(deductionSum)}`);
    score.deductions_total = deductionSum;
  }

  let total = Math.max(0, round(itemsTotal - score.deductions_total));
  if (score.caps.length) total = Math.min(total, Math.min(...score.caps.map((cap) => cap.limit)));
  fix('total', round(total));

  // Section totals, from each item's "section".
  const sections = new Map();
  for (const item of score.items) {
    const name = item.section || 'Scored items';
    const entry = sections.get(name) ?? { name, points: 0, max: 0, max_judged: 0 };
    entry.points = round(entry.points + item.points);
    entry.max = round(entry.max + item.max);
    if (item.verdict !== 'cant_judge') entry.max_judged = round(entry.max_judged + item.max);
    sections.set(name, entry);
  }
  const computed = [...sections.values()];
  const given = Array.isArray(score.sections) ? score.sections : [];
  for (const section of computed) {
    const theirs = given.find((s) => s?.name === section.name);
    if (!theirs || !close(theirs.points, section.points)) {
      corrections.push(`section "${section.name}": ${theirs ? theirs.points : 'missing'} → ${num(section.points)} of ${num(section.max)}`);
    }
  }
  score.sections = computed;

  if (!close(maxTotal, 100)) warnings.push(`the items' max points add up to ${num(maxTotal)}, not 100. Check that every rubric item is there.`);
  if (corrections.length) score.corrections = corrections;
  else delete score.corrections;
  return { score, problems, corrections, warnings };
}

/** A gate that takes the run out of its group: G1 failing. */
export function g1Failed(score) {
  return (score?.gates ?? []).some((gate) => String(gate.id).toUpperCase() === 'G1' && gate.pass === false);
}

export function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** Sample standard deviation (n − 1). Null for fewer than two values. */
export function stdev(values) {
  if (values.length < 2) return null;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return Math.sqrt(values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (values.length - 1));
}
