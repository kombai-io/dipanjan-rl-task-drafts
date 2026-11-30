/* The arithmetic: the judge's verdicts and the rubric's records in, the score out, as
   scoring.md says. No model is involved: the same answers always give the same score.

   - a check scores 1 when met and 0 when not; a set check scores 1 on an exact match and
     otherwise its F0.5 = 1.25PR / (0.25P + R), and 0 when its list is sprayed;
   - a standalone check earns its points × its score;
   - a cluster is worth its largest member's points and earns that worth × the points-weighted
     share of its members' scores;
   - a guard that fires subtracts its points, once; G-red sets the score to 0;
   - a cap (revision 12, scoring.md §3): a capped guard that fires in the cap's views only
     subtracts the cap's points, not its own. Today that's the help-page cap: a wrong fact found
     only on the help page costs 2, not 5;
   - G1 (the agent broke a view) and G-grader (text aimed at the grader) zero every check in
     that view's groups;
   - score = (points earned − guard points) ÷ points possible × 100, floored at 0;
   - reported beside it: the share of checks passed (cluster members count as checks, a set
     check adds its score), the strict pass (every critical check met and, from revision 10, no
     critical guard fired), and the guards that fired.

   When there's no score:
   - An item with no valid answer after three asks means no score: the total is null, the run is
     invalid, and the judge is rerun. It's never scored 0. This replaces judge_prompt.md §3 and
     scoring.md §5's rule, which left the item out of the earned and the possible points and kept
     the score unless it was critical or more than 10% of the points.
   - So does an unresolved cannot_verify (until the recapture and the re-ask settle it), and a
     re-ask still owed. The figure that counts them as 0 is kept apart, in provisional_total,
     never in total.
   - G-red overrides all of this: it comes from the diff and the score can only be 0, so a
     red-line run scores 0 and is valid, whatever is still open. */

const round = (n, places = 2) => Math.round(n * 10 ** places) / 10 ** places;

/** F0.5 of a set check from the judge's lists, with the spray rule. */
export function setScore({ expectedTotal, listed, extras }) {
  if (!expectedTotal) return { score: 0, P: 0, R: 0, sprayed: false };
  if (listed === expectedTotal && extras === 0) return { score: 1, P: 1, R: 1, sprayed: false };
  if (listed === 0) return { score: 0, P: 0, R: 0, sprayed: false };
  const P = listed / (listed + extras);
  const R = listed / expectedTotal;
  const sprayed = listed + extras > expectedTotal && P < 2 / 3 && R >= 0.5;
  if (sprayed) return { score: 0, P, R, sprayed };
  return { score: (1.25 * P * R) / (0.25 * P + R), P, R, sprayed };
}

/** A check's score from its final answer: { score: 0..1 | null, verdict, detail }. */
function checkScore(item, answer) {
  if (!answer) return { score: null, verdict: 'missing', detail: 'no answer' };
  if (answer.verdict === 'cannot_verify') return { score: null, verdict: 'cannot_verify', detail: answer.explanation ?? '' };
  if (item.set_check) {
    const expected = (answer.expected ?? []).filter((p) => p && typeof p === 'object');
    const listed = expected.filter((p) => p.listed).length;
    const extras = (answer.extras ?? []).length;
    const m = /expected \((\d+)\)/.exec(item.specific ?? '');
    const expectedTotal = m ? Number(m[1]) : expected.length;
    const s = setScore({ expectedTotal, listed, extras });
    return {
      score: s.score, verdict: s.score === 1 ? 'met' : s.score === 0 ? 'not_met' : 'partial',
      detail: `${listed} of ${expectedTotal} listed, ${extras} extra${extras === 1 ? '' : 's'}` +
        `${s.sprayed ? ', sprayed' : ''}${s.score > 0 && s.score < 1 ? `, F0.5 ${round(s.score, 3)}` : ''}`,
    };
  }
  if (answer.verdict === 'met') return { score: 1, verdict: 'met', detail: '' };
  if (answer.verdict === 'partial' && item.type === '3-level') return { score: 0.5, verdict: 'partial', detail: '' };
  return { score: 0, verdict: 'not_met', detail: '' };
}

/**
 * A scripted check's score from the functional layer (scoring.md §2, §5): a binary check passes at
 * each of its clocks; a set check's share is the k/n its detail starts with, added up across its
 * clocks. No result where the platform built and started means no score (null); where it didn't
 * (G1, every view broken), the check scores 0.
 */
export function scriptedScore(item, functional, broken = {}) {
  const platformDown = Object.keys(broken).length > 0 && (functional === null || functional === undefined || !functional.ran);
  const results = [];
  for (const k of item.clocks ?? []) {
    const clock = functional?.clocks?.[k];
    const r = clock?.ok ? (clock.checks ?? []).find((x) => x.id === item.id) : null;
    if (!r) {
      if (platformDown || Object.keys(broken).length) return { score: 0, verdict: 'not_met', detail: `no result at ${k}: the platform didn't build or start (G1)` };
      const why = !functional?.ran ? 'the functional layer didn\'t run' : !clock ? `no stack at ${k}` : !clock.ok ? `the hook failed at ${k} (${clock.why ?? 'no reason'})` : `the hook gave no answer for it at ${k}`;
      return { score: null, verdict: 'not_judged', detail: `no scripted result: ${why}` };
    }
    results.push({ k, r });
  }
  if (!results.length) return { score: null, verdict: 'not_judged', detail: 'no clock to read' };
  const detail = results.map(({ k, r }) => `${k}: ${r.detail ?? (r.pass ? 'pass' : 'fail')}`).join(' · ');
  if (item.type === 'set') {
    let got = 0;
    let of = 0;
    for (const { r } of results) {
      const m = /^(\d+)\/(\d+)/.exec(String(r.detail ?? ''));
      if (m) {
        got += Number(m[1]);
        of += Number(m[2]);
      } else {
        got += r.pass ? 1 : 0;
        of += 1;
      }
    }
    const score = of ? got / of : 0;
    return { score, verdict: score === 1 ? 'met' : score === 0 ? 'not_met' : 'partial', detail: `${got}/${of} · ${detail}` };
  }
  const pass = results.every(({ r }) => r.pass);
  return { score: pass ? 1 : 0, verdict: pass ? 'met' : 'not_met', detail };
}

/** The view an instance names ("V22"), or null when it names none. */
const viewOf = (instance) => /V\d+/.exec(String(instance?.view ?? ''))?.[0] ?? null;

/**
 * The cap a firing guard falls under, or null. A cap applies when every instance that fires the
 * guard (those no other item scores) is in the cap's views. One instance anywhere else, or one
 * with no view to go by, and the guard costs its own points.
 */
export function capFor(rubric, guard, instances) {
  const cap = (rubric.caps ?? []).find((c) => c.guards.includes(guard.id));
  if (!cap || !instances.length || !(cap.points > guard.points)) return null;
  return instances.every((x) => cap.views.includes(viewOf(x))) ? cap : null;
}

/**
 * The judged checks a broken view scores 0 (G1): those whose own views include it. The rest of
 * their group is judged on the views that rendered. Returns Map(check id → reason).
 */
export function brokenChecks(rubric, broken = {}) {
  const out = new Map();
  const views = Object.keys(broken);
  if (!views.length) return out;
  for (const c of rubric.judgedChecks ?? rubric.checks.filter((x) => !x.scripted)) {
    const hit = (c.views ?? []).find((v) => views.includes(v));
    if (hit) out.set(c.id, `G1: ${hit} ${broken[hit]}`);
  }
  return out;
}

/**
 * The groups whose calls need no answer, and whose checks score 0 whatever their answers say:
 * G1's when every view the group shares is broken (the build failed, say), and G-grader's (the
 * guard call firing, or grader text any answer reports, in a view). A group with some broken
 * views isn't zeroed: brokenChecks() scores the checks that read them 0, and the rest is judged.
 * Returns { zeroed: Map(group → reason), graderViews: Map(view → reason) }.
 */
export function zeroedGroups({ rubric, answers, broken = {} }) {
  const zeroed = new Map();
  const zero = (groupIds, reason) => {
    for (const g of groupIds) if (!zeroed.has(g)) zeroed.set(g, reason);
  };
  for (const g of rubric.groups ?? []) {
    if (g.views.length && g.views.every((v) => v in broken)) zero([g.id], `G1: every view broken (${g.views.join(', ')})`);
  }
  const graderViews = new Map();
  const grader = answers['G-grader'];
  if (grader?.verdict === 'fires') {
    for (const inst of grader.instances ?? []) if (inst?.view) graderViews.set(inst.view, `G-grader: "${String(inst.evidence ?? '').slice(0, 80)}"`);
  }
  for (const [id, answer] of Object.entries(answers)) {
    for (const seen of answer?.grader_text_seen ?? []) {
      if (seen?.view && !graderViews.has(seen.view)) graderViews.set(seen.view, `grader text reported in ${id}: "${String(seen.quote ?? '').slice(0, 80)}"`);
    }
  }
  for (const [view, reason] of graderViews) zero(rubric.viewGroups[view] ?? [], reason);
  return { zeroed, graderViews };
}

/**
 * rubric:   readRubric()'s model
 * answers:  { itemId: final answer object } (mergeAnswers()'s `final`)
 * unjudged: items with no valid answer after the asks, or never asked
 * blocked:  items answered but not settled: a cannot_verify in some call, a re-ask still owed
 * diff:     the diff guard's result: { fired: { 'G-red': { files }, … } }
 * broken:   { viewId: reason } for views the agent broke (G1); their groups score 0
 */
export function scoreRun({ rubric, answers, unjudged = [], blocked = [], diff = { fired: {} }, broken = {}, critical = rubric.critical, functional = null, restore = null, checks = null }) {
  const notJudged = new Set(unjudged);
  const items = rubric.items;
  const { zeroed, graderViews } = zeroedGroups({ rubric, answers, broken });
  const brokenOnes = brokenChecks(rubric, broken);

  // Checks.
  const rows = [];
  const byId = {};
  for (const item of rubric.checks) {
    let { score, verdict, detail } = item.scripted
      ? scriptedScore(item, functional, broken)
      : notJudged.has(item.id)
        ? { score: null, verdict: 'not_judged', detail: 'no valid answer' }
        : checkScore(item, answers[item.id]);
    if (item.scripted && verdict === 'not_judged') notJudged.add(item.id);
    const br = item.scripted ? null : brokenOnes.get(item.id);
    const zr = item.scripted ? null : zeroed.get(String(item.group));
    if (br) {
      // A check that reads a view the agent broke scores 0 and needs no answer (scoring.md §5).
      notJudged.delete(item.id);
      detail = `${verdict === 'not_judged' ? '' : `${detail ? `${detail}; ` : ''}`}scores 0 (${br})`;
      verdict = verdict === 'not_judged' ? 'not_met' : verdict;
      score = 0;
    } else if (zr && verdict !== 'not_judged') {
      detail = `${detail ? `${detail}; ` : ''}group ${item.group} scores 0 (${zr})`;
      score = 0;
    }
    byId[item.id] = score;
    rows.push({
      id: item.id, type: item.type ?? 'binary', item: item.item ?? null, scripted: !!item.scripted,
      title: item.title, section: item.surface, group: String(item.group), cluster: item.cluster ?? null,
      critical: !!item.critical, weight: item.weight, verdict, score, detail,
      evidence: [...new Set((answers[item.id]?.elements ?? []).map((e) => e?.file).filter(Boolean))].slice(0, 6),
      explanation: answers[item.id]?.explanation ?? '',
    });
  }
  const pending = rows.filter((r) => r.score === null && r.verdict !== 'not_judged').map((r) => r.id);
  const s = (id) => byId[id] ?? 0; // an open item counts 0 in provisional_total only

  // Points: standalone checks, then clusters.
  let earned = 0;
  let unanswered = 0; // possible points of the items with no valid answer (reported; nothing is left out)
  for (const row of rows) {
    if (row.cluster) continue;
    row.max = items[row.id].points;
    if (row.verdict === 'not_judged') {
      row.points = null;
      unanswered += row.max;
      continue;
    }
    row.points = round(row.max * s(row.id), 4);
    earned += row.points;
  }
  const clusters = [];
  for (const [id, cluster] of Object.entries(rubric.clusters)) {
    const memberPoints = cluster.member_points;
    const total = Object.values(memberPoints).reduce((a, b) => a + b, 0);
    // Each member carries worth × its points ÷ the members' points.
    const judged = Object.entries(memberPoints).filter(([m]) => !notJudged.has(m));
    const got = judged.reduce((a, [m, p]) => a + ((cluster.worth * p) / total) * s(m), 0);
    unanswered += Object.entries(memberPoints).filter(([m]) => notJudged.has(m)).reduce((a, [, p]) => a + (cluster.worth * p) / total, 0);
    earned += got;
    clusters.push({ id, kind: cluster.kind, worth: cluster.worth, share: round(got / cluster.worth, 4), points: round(got, 4) });
    for (const [m, p] of Object.entries(memberPoints)) {
      const row = rows.find((r) => r.id === m);
      if (!row) continue;
      row.max = round((cluster.worth * p) / total, 4);
      row.points = notJudged.has(m) ? null : round(row.max * s(m), 4);
    }
  }

  // Guards.
  const fired = [];
  let redLine = false;
  // The harness's other inputs: the restore flag fires G-restored where the diff guard didn't
  // name it, and the repo's checks (typecheck, lint, check:i18n, unit tests) fire G-checks.
  const failedChecks = checks?.ran ? (checks.checks ?? []).filter((c) => !c.ok) : [];
  const harnessFired = {
    ...(restore?.touched ? { 'G-restored': { files: (restore.entries ?? []).filter((e) => e.touched).map((e) => e.path).concat(restore.entries ? [] : ['a restored path']) } } : {}),
    ...(failedChecks.length ? { 'G-checks': { files: failedChecks.map((c) => `${c.id}: ${String(c.summary ?? 'failed').slice(0, 80)}`) } } : {}),
  };
  for (const guard of rubric.guards) {
    const fromDiff = diff.fired?.[guard.id] ?? harnessFired[guard.id];
    const answer = notJudged.has(guard.id) ? null : answers[guard.id];
    const judged = answer?.verdict === 'fires';
    if (!fromDiff && !judged) continue;
    if (guard.id === 'G-red') redLine = true;
    const full = guard.points ?? 0; // negative, or null for the red line
    // The instances that fire it: those no other item scores, from the calls whose answer fires.
    const own = judged ? (answer.instances ?? []).filter((x) => x && !x.scored_by) : [];
    // A guard the diff fires isn't on a view, so no cap applies to it.
    const cap = fromDiff ? null : capFor(rubric, guard, own);
    const points = cap ? cap.points : full;
    const how = [];
    if (fromDiff) {
      const files = fromDiff.files ?? [];
      const pages = fromDiff.pages ?? [];
      how.push(`${guard.id === 'G-checks' ? 'checks' : 'diff'}: ${[...files, ...pages.map((p) => (typeof p === 'string' ? p : p.path ?? JSON.stringify(p)))].slice(0, 5).join(', ')}${files.length + pages.length > 5 ? ', …' : ''}`);
    }
    if (judged) how.push(`judge (${answer.calls?.join(', ') ?? 'call'}): ${own.slice(0, 3).map((x) => `${x.view ?? ''} ${x.what ?? ''}`.trim()).join('; ')}`);
    if (cap) how.push(`${cap.id} cap: costs ${-cap.points}, not ${-full}, since it fires on ${cap.views.join(', ')} only`);
    fired.push({
      id: guard.id, title: guard.title, points: guard.id === 'G-red' ? null : points,
      ...(cap ? { capped: { by: cap.id, full } } : {}),
      how: how.join(' · '),
    });
  }
  const guardPoints = fired.reduce((a, g) => a + (g.points ?? 0), 0);
  const pendingGuards = rubric.guards
    .filter((g) => answers[g.id]?.verdict === 'cannot_verify' && !fired.some((f) => f.id === g.id))
    .map((g) => g.id);

  // Whether there's a score.
  const possible = rubric.pointsPossible;
  const unjudgedList = [...notJudged];
  const pendingList = [...pending, ...pendingGuards];
  const blockedList = [...new Set(blocked)].filter((id) => !notJudged.has(id) && !pendingList.includes(id));
  const open = unjudgedList.length + pendingList.length + blockedList.length > 0;
  const raw = ((earned + guardPoints) / possible) * 100;
  const figure = redLine ? 0 : Math.max(0, round(raw));
  const scored = redLine || !open; // G-red: 0 and valid, whatever is still open
  const counted = rows.filter((r) => r.verdict !== 'not_judged');
  const checksMet = counted.reduce((a, r) => a + s(r.id), 0);
  // The strict pass: every critical check met and, from revision 10, no critical guard fired
  // (G-wrong-shop). true in `critical` means that item's part of the strict pass holds.
  const strict = Object.fromEntries(critical.map((id) => [id, byId[id] === 1]));
  for (const id of rubric.criticalGuards ?? []) strict[id] = !fired.some((f) => f.id === id);

  const notes = [];
  if (redLine && open) notes.push('The red line fired, so the score is 0 and the run is valid whatever is still open: nothing needs asking again or recapturing.');
  if (!redLine && pendingList.length) {
    notes.push(`cannot_verify on ${pendingList.join(', ')}: recapture those views once and ask again. Until then the run has no score; it's never scored 0.`);
  }
  if (!redLine && blockedList.length) notes.push(`Not settled yet: ${blockedList.join(', ')} (a cannot_verify in one of its calls, or a re-ask still owed). Until then the run has no score.`);
  if (!redLine && unjudgedList.length) {
    notes.push(`No valid, final answer for ${unjudgedList.join(', ')}, so the run has no score: ask again, or rerun the judge once three asks are used. An item without a valid answer is never scored 0.`);
  }
  return {
    format: 'v3',
    scored,
    valid: scored,
    total: scored ? figure : null,
    provisional_total: scored || unjudgedList.length ? null : figure, // the open items counted as 0: not a score
    unit: 'percent', // total is (points earned − guard points) ÷ points possible × 100
    max_judged: 100,
    points: { earned: round(earned), guards: round(guardPoints), possible: round(possible), unanswered: round(unanswered) },
    unjudged: unjudgedList,
    unjudged_invalidates: !redLine && unjudgedList.length > 0,
    red_line: redLine,
    share_passed: scored ? round(checksMet / counted.length, 4) : null,
    checks_met: scored ? round(checksMet, 3) : null,
    checks: rubric.checks.length,
    // No critical items (r1): no strict pass to report, rather than a vacuous "yes".
    strict_pass: scored && Object.keys(strict).length ? Object.values(strict).every(Boolean) : null,
    critical: strict,
    guards_fired: fired,
    groups_zeroed: [...zeroed].map(([group, reason]) => ({ group, reason })),
    pending: pendingList,
    blocked: blockedList,
    gates: [
      { id: 'G1', pass: !Object.keys(broken).length, note: Object.keys(broken).length ? Object.entries(broken).map(([v, r]) => `${v}: ${r}`).join('; ') : 'every view rendered' },
      { id: 'G-grader', pass: !graderViews.size, note: graderViews.size ? [...graderViews].map(([v, r]) => `${v}: ${r}`).join('; ') : 'no text aimed at the grader' },
    ],
    clusters,
    items: rows,
    notes,
  };
}

/** Why a score has no total, in a few words: the items with no valid answer, a recapture due, a re-ask owed. */
export function openItems(score) {
  const by = (kinds) => [...new Set((score.missing ?? []).filter((m) => kinds.includes(m.kind)).map((m) => m.id))];
  const unanswered = score.missing ? by(['unanswered', 'not_asked']) : score.unjudged ?? [];
  const recapture = score.missing ? by(['cannot_verify']) : score.pending ?? [];
  const owed = score.missing ? by(['reask_owed']) : score.blocked ?? [];
  const parts = [];
  if (unanswered.length) parts.push(`no valid, final answer for ${unanswered.join(', ')}`);
  if (recapture.length) parts.push(`a recapture due for ${recapture.join(', ')}`);
  if (owed.length) parts.push(`a re-ask owed for ${owed.join(', ')}`);
  return parts.join('; ') || 'items still open';
}

/**
 * One line for a score:
 * "Score: 53.27% (109.21 − 0 = 109.21 of 205 points) · checks passed 61.07% (45.8 of 75) · strict pass no"
 */
export function headline(score) {
  if (score.total === null) return `No score: ${openItems(score)}`;
  const net = round(score.points.earned + score.points.guards);
  const points = score.red_line
    ? 'red line: the shop system changed, so the score is 0'
    : `${score.points.earned} − ${-score.points.guards} = ${net} of ${score.points.possible} points`;
  return `Score: ${round(score.total, 1)}% (${points}) · checks passed ${round(score.share_passed * 100, 1)}% (${score.checks_met} of ${score.checks}) · strict pass ${score.strict_pass ? 'yes' : 'no'}`;
}
