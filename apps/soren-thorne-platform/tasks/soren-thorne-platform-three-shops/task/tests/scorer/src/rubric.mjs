/* Reads the task's rubric.json, with the groups table from scoring.md, and checks that they add
   up before anything is scored with them.

   rubric.json holds every check, guard and gate as a record. What the sums need from it:

     points_possible                 205 in revision 8
     counts: { checks, guards, gates }
     clusters: { <id>: { kind, worth, members: [ids], member_points: { id: points } } }
     caps: [ { id, points, guards: [ids], views: [ids] } ]   from revision 12; may be missing
     items: [ { id, kind: check|guard|gate, weight, points, cluster, set_check, critical,
                group, views, specific, score_role, decided_in } ]

   The groups and the views each group's calls share come from rubric.json's `groups` block where
   it has one (from revision 9), else from scoring.md's table (§7.1); where both are there, they
   must agree. A check's own views aren't enough: a group can read a view only a guard needs
   (group 1 reads V02 for G-clock). The views decide which groups G1 and G-grader zero.

   The checks, each an error that stops the scoring:
     - ids are unique, and each item is a check, a guard or a gate;
     - counts match the items;
     - a standalone check earns its weight; a cluster is worth its largest member's points, each
       member's points are worth × its weight ÷ the members' weights, and every check that names a
       cluster is one of its members;
     - standalone points plus cluster worths add up to points_possible;
     - a set check names its expected count ("expected (14)");
     - a guard costs a negative number of points, or is the red line;
     - every judged guard says where it's decided;
     - a cap (revision 12) names guards a judge decides on views, each of which reads one of the
       cap's views and costs more than the cap, and no guard is in two caps;
     - scoring.md agrees: its groups table lists the same checks per group and covers each check's
       views, and its §1 line ("205: 105 from standalone checks, plus 100 from 15 clusters"), its
       cluster list, its critical checks and its help-page cap match rubric.json. A line scoring.md
       doesn't have is a warning, not an error; the cap is the exception, since a cap only one of
       the two files states would change scores unseen. */

import { createHash } from 'node:crypto';

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
const isNumber = (n) => typeof n === 'number' && Number.isFinite(n);
const isText = (s) => typeof s === 'string' && s.trim().length > 0;
const KINDS = ['check', 'guard', 'gate'];
const DECIDED = ['diff', 'checks', 'own views', 'guard call', 'harness'];
const TYPES = ['binary', '3-level', 'set'];

/** The groups table in scoring.md §7.1: { id: { name, checks: [ids], views: [ids] } }. */
export function parseGroupsTable(scoringMd) {
  const groups = {};
  for (const line of String(scoringMd ?? '').split('\n')) {
    const m = /^\|\s*\*\*(\d+)\s+([^*]+?)\*\*[^|]*\|([^|]*)\|([^|]*)\|/.exec(line);
    if (!m) continue;
    groups[m[1]] = {
      name: m[2].trim(),
      checks: m[3].split(',').map((s) => s.trim()).filter((s) => s && !/^[—–-]+$/.test(s)), // "—": no checks
      views: [...new Set([...m[4].matchAll(/V\d+/g)].map((x) => x[0]))],
    };
  }
  return groups;
}

/**
 * rubric.json's groups block (revision 9 on): an array of { id, name, checks, views }, or an
 * object { id: { name, checks, views } }. Returns { id: { name, checks, views } }, or null when
 * there's no block. Shape problems go to errors.
 */
export function parseGroupsBlock(groups, errors = []) {
  if (groups === undefined || groups === null) return null;
  const entries = Array.isArray(groups) ? groups.map((g) => [g?.id, g]) : typeof groups === 'object' ? Object.entries(groups) : null;
  if (!entries) { errors.push('groups: must be an array of { id, name, checks, views } or an object keyed by group id'); return null; }
  const out = {};
  for (const [id, g] of entries) {
    const gid = String(id ?? '');
    if (!gid || !g || typeof g !== 'object') { errors.push(`groups: an entry has no id or isn't a record`); continue; }
    if (!Array.isArray(g.checks) || !Array.isArray(g.views)) { errors.push(`groups ${gid}: needs "checks" and "views" lists`); continue; }
    out[gid] = { name: typeof g.name === 'string' ? g.name.trim() : null, checks: g.checks.map(String), views: [...new Set(g.views.map(String))] };
  }
  return out;
}

/** scoring.md §1: "205: 105 from standalone checks, plus 100 from 15 clusters." */
function parsePointsLine(scoringMd) {
  const m = /^(\d+(?:\.\d+)?): (\d+(?:\.\d+)?) from standalone checks, plus (\d+(?:\.\d+)?) from (\d+) clusters\./m.exec(String(scoringMd ?? ''));
  return m ? { total: Number(m[1]), standalone: Number(m[2]), clusters: Number(m[3]), count: Number(m[4]) } : null;
}

/** scoring.md §2's cluster list: "  - **cash** (5): P-cash, K-cash and F-cash, …" → { id: { worth, line } }. */
function parseClusterLines(scoringMd) {
  const out = {};
  for (const line of String(scoringMd ?? '').split('\n')) {
    const m = /^\s+- \*\*([^*]+)\*\* \((\d+(?:\.\d+)?)\): (.*)$/.exec(line);
    if (m) out[m[1]] = { worth: Number(m[2]), line: m[3] };
  }
  return out;
}

/**
 * scoring.md §4's strict pass line: the item IDs it names. "- **the strict pass:** all four critical
 * checks met (K-4, F-1, M-3 and R-1);" before revision 10, "- **the strict pass:** G-wrong-shop
 * doesn't fire;" from it. Returns null when there's no such line.
 */
function parseStrictPass(scoringMd, items) {
  const line = String(scoringMd ?? '').split('\n').find((l) => /\bstrict pass:/.test(l));
  if (!line) return null;
  return [...new Set([...line.matchAll(/[A-Za-z][A-Za-z0-9-]*[A-Za-z0-9]/g)].map((x) => x[0]).filter((t) => items[t]))];
}

/**
 * scoring.md §3's cap line (revision 12): "- **The help-page cap:** G-clock, G-trap2-early and
 * G-invented-facts subtract 2, not their 5, when every instance that fires the guard is on the
 * help page (V22)." Returns { points, guards, views }, or null when there's no such line.
 */
function parseCapLine(scoringMd, items) {
  const m = /^- \*\*The help-page cap:\*\* (.+?) subtract (\d+(?:\.\d+)?)(?:, not their [^,]+)?, when every instance that fires the guard is on the help page \(([^)]*)\)\./m.exec(String(scoringMd ?? ''));
  if (!m) return null;
  return {
    points: -Number(m[2]),
    guards: [...new Set([...m[1].matchAll(/[A-Za-z][A-Za-z0-9-]*[A-Za-z0-9]/g)].map((x) => x[0]).filter((t) => items[t]?.kind === 'guard'))],
    views: [...new Set([...m[3].matchAll(/V\d+/g)].map((x) => x[0]))],
  };
}

/**
 * Returns { rubric, errors, warnings }. With errors there is no rubric.
 * text: rubric.json as text. scoring: scoring.md as text (needed for the groups' views).
 */
export function readRubric(text, { scoring = null } = {}) {
  const errors = [];
  const warnings = [];
  let raw;
  try {
    raw = JSON.parse(text);
  } catch (err) {
    return { errors: [`rubric.json is not valid JSON: ${err.message}`], warnings };
  }
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.items) || !raw.items.length) {
    return { errors: ['rubric.json has no items'], warnings };
  }
  if (!isNumber(raw.points_possible) || raw.points_possible <= 0) errors.push('points_possible: must be a number above zero');

  // Ids and kinds.
  const items = {};
  for (const [n, it] of raw.items.entries()) {
    const where = `items[${n}]`;
    if (!it || typeof it !== 'object') { errors.push(`${where}: not a record`); continue; }
    if (!isText(it.id)) { errors.push(`${where}: no id`); continue; }
    if (items[it.id]) errors.push(`${where}: the id "${it.id}" is used twice`);
    if (!KINDS.includes(it.kind)) errors.push(`${it.id}: kind must be check, guard or gate, not "${it.kind}"`);
    items[it.id] = it;
  }
  const all = Object.values(items);
  const checks = all.filter((i) => i.kind === 'check');
  const guards = all.filter((i) => i.kind === 'guard');
  const gates = all.filter((i) => i.kind === 'gate');

  // Counts.
  const counts = raw.counts ?? {};
  for (const [key, list] of [['checks', checks], ['guards', guards], ['gates', gates]]) {
    if (counts[key] !== list.length) errors.push(`counts.${key} is ${counts[key]}, but rubric.json has ${list.length}`);
  }

  // Checks.
  for (const c of checks) {
    c.type ??= c.set_check ? 'set' : 'binary'; // rubrics before types: a set check or a binary one
    if (!TYPES.includes(c.type)) errors.push(`${c.id}: type must be binary, 3-level or set, not "${c.type}"`);
    if (c.scripted !== undefined && typeof c.scripted !== 'boolean') errors.push(`${c.id}: scripted must be true or false`);
    if (c.scripted && !(Array.isArray(c.clocks) && c.clocks.length)) errors.push(`${c.id}: a scripted check names the clocks its script runs at`);
    if (!c.scripted && c.type === 'set' && !c.set_check) errors.push(`${c.id}: a judged set check needs set_check and its expected count`);
    if (!isNumber(c.weight) || c.weight <= 0) errors.push(`${c.id}: weight must be a number above zero`);
    if (!isNumber(c.points) || c.points <= 0) errors.push(`${c.id}: points must be a number above zero`);
    if (!isText(String(c.group ?? ''))) errors.push(`${c.id}: no group`);
    if (typeof c.critical !== 'boolean') errors.push(`${c.id}: critical must be true or false`);
    if (c.set_check && !/expected \((\d+)\)/.test(c.specific ?? '')) errors.push(`${c.id}: a set check needs its expected count in "specific" ("expected (N)")`);
    if (!c.cluster && isNumber(c.points) && isNumber(c.weight) && !near(c.points, c.weight)) errors.push(`${c.id}: a standalone check earns its weight (${c.weight}), not ${c.points}`);
  }

  // Clusters.
  const clusters = raw.clusters ?? {};
  for (const [id, cl] of Object.entries(clusters)) {
    const members = Array.isArray(cl?.members) ? cl.members : [];
    if (!members.length) { errors.push(`cluster ${id}: no members`); continue; }
    const mp = cl.member_points ?? {};
    if (Object.keys(mp).sort().join() !== [...members].sort().join()) errors.push(`cluster ${id}: member_points doesn't name the same checks as members`);
    for (const m of members) {
      const c = items[m];
      if (!c || c.kind !== 'check') { errors.push(`cluster ${id}: member ${m} is not a check`); continue; }
      if (c.cluster !== id) errors.push(`cluster ${id}: member ${m} names cluster "${c.cluster}"`);
      if (!near(mp[m], c.weight)) errors.push(`cluster ${id}: ${m} counts ${mp[m]} here but weighs ${c.weight}`);
    }
    const weights = members.map((m) => mp[m]).filter(isNumber);
    const largest = Math.max(...weights);
    if (!near(cl.worth, largest)) errors.push(`cluster ${id}: worth ${cl.worth}, but its largest member's points are ${largest}`);
    const sum = weights.reduce((a, b) => a + b, 0);
    for (const m of members) {
      const c = items[m];
      if (!c || !isNumber(c.points)) continue;
      const share = (cl.worth * mp[m]) / sum;
      if (!near(c.points, share, 5e-5)) errors.push(`cluster ${id}: ${m} carries ${c.points} points, not ${cl.worth} × ${mp[m]} ÷ ${sum} = ${share}`);
    }
  }
  for (const c of checks) {
    if (c.cluster && !(clusters[c.cluster]?.members ?? []).includes(c.id)) errors.push(`${c.id}: names cluster "${c.cluster}", which doesn't list it`);
  }

  // Points possible.
  const standalone = checks.filter((c) => !c.cluster).reduce((a, c) => a + (isNumber(c.points) ? c.points : 0), 0);
  const worths = Object.values(clusters).reduce((a, cl) => a + (isNumber(cl?.worth) ? cl.worth : 0), 0);
  if (isNumber(raw.points_possible) && !near(standalone + worths, raw.points_possible)) {
    errors.push(`points_possible is ${raw.points_possible}, but standalone checks (${standalone}) and cluster worths (${worths}) add up to ${standalone + worths}`);
  }

  // Guards and gates.
  for (const g of guards) {
    if (g.score_role === 'red_line') {
      if (g.points !== null) errors.push(`${g.id}: the red line has no points (it sets the score to 0)`);
    } else if (!isNumber(g.points) || g.points >= 0) errors.push(`${g.id}: a guard costs a negative number of points, not ${g.points}`);
  }
  // reask_on (revision 9): what makes the item be asked again. "not_met" on a check, "fires" on a
  // guard a judge decides, null otherwise.
  const hasReaskOn = all.some((i) => 'reask_on' in i);
  if (hasReaskOn) {
    for (const i of all) {
      const v = i.reask_on ?? null;
      const judged = (i.decided_in ?? []).some((w) => w === 'own views' || w === 'guard call');
      if (v !== null && v !== 'not_met' && v !== 'fires') errors.push(`${i.id}: reask_on must be "not_met", "fires" or null, not ${JSON.stringify(v)}`);
      else if (v === 'not_met' && !(i.kind === 'check' && i.critical)) errors.push(`${i.id}: reask_on "not_met" is for a critical check`);
      else if (v === 'fires' && !(i.kind === 'guard' && judged)) errors.push(`${i.id}: reask_on "fires" is for a guard a judge decides (own views or the guard call)`);
    }
  }
  for (const g of guards) if (g.critical !== undefined && typeof g.critical !== 'boolean') errors.push(`${g.id}: critical must be true or false`);
  // QUALITY.md A4: the guards add up to about 40% of the positive points at most, none is bigger
  // than the biggest item, and 3-level checks hold under 15% of the points.
  if (isNumber(raw.points_possible) && raw.items_index) {
    const penalties = guards.reduce((a, g) => a + (isNumber(g.points) ? -g.points : 0), 0);
    if (penalties > 0.4 * raw.points_possible + 1e-9) errors.push(`the guards add up to ${penalties}, more than 40% of the ${raw.points_possible} positive points`);
    const itemPoints = {};
    for (const c of checks) itemPoints[c.item ?? c.id] = (itemPoints[c.item ?? c.id] ?? 0) + (isNumber(c.points) ? c.points : 0);
    const biggest = Math.max(0, ...Object.values(itemPoints));
    for (const g of guards) if (isNumber(g.points) && -g.points > biggest + 1e-9) errors.push(`${g.id} costs ${-g.points}, more than the biggest item (${biggest})`);
    const threeLevel = checks.filter((c) => c.type === '3-level').reduce((a, c) => a + c.points, 0);
    if (threeLevel >= 0.15 * raw.points_possible) errors.push(`3-level checks hold ${threeLevel} points, not under 15% of ${raw.points_possible}`);
  }
  for (const g of [...guards, ...gates]) {
    const where = Array.isArray(g.decided_in) ? g.decided_in : [];
    if (!where.length) errors.push(`${g.id}: decided_in must say where it's decided`);
    for (const w of where) if (!DECIDED.includes(w)) errors.push(`${g.id}: decided_in "${w}" is not one of ${DECIDED.join(', ')}`);
  }

  // The groups: rubric.json's own groups block where it has one (from revision 9), else
  // scoring.md's table. Where both are there, they must agree.
  const table = parseGroupsTable(scoring);
  const block = parseGroupsBlock(raw.groups, errors);
  const hasTable = Object.keys(table).length > 0;
  const source = block ?? table;
  const where = block ? 'rubric.json\'s groups' : 'scoring.md';
  if (!block && !hasTable) errors.push('no groups: rubric.json has no groups block and scoring.md no groups table (rows like "| **1 Selector** (2) | SEL-1, SEL-2 | V01, V02 |")');
  if (block && hasTable) {
    const ids = [...new Set([...Object.keys(block), ...Object.keys(table)])];
    const same = (a, b) => [...a].sort().join() === [...b].sort().join();
    for (const gid of ids) {
      const b = block[gid];
      const t = table[gid];
      if (!b || !t) { errors.push(`group ${gid}: in ${b ? 'rubric.json\'s groups' : 'scoring.md\'s table'} only`); continue; }
      if (b.name && b.name !== t.name) errors.push(`group ${gid}: named "${b.name}" in rubric.json, "${t.name}" in scoring.md`);
      if (!same(b.checks, t.checks)) errors.push(`group ${gid}: rubric.json's groups list ${b.checks.join(', ')}; scoring.md lists ${t.checks.join(', ')}`);
      if (!same(b.views, t.views)) errors.push(`group ${gid}: rubric.json's groups share ${b.views.join(', ')}; scoring.md ${t.views.join(', ')}`);
    }
  }
  // Each group's checks must be the checks that name it. A group can have none (from revision 10:
  // a group whose calls judge guards only).
  const byGroup = {};
  for (const c of checks) if (!c.scripted) (byGroup[String(c.group)] ??= []).push(c.id);
  for (const gid of [...new Set([...Object.keys(source), ...Object.keys(byGroup)])]) {
    const row = source[gid];
    const ids = byGroup[gid] ?? [];
    if (!row) { if (Object.keys(source).length) errors.push(`group ${gid}: not in ${where}`); continue; }
    if ([...row.checks].sort().join() !== [...ids].sort().join()) {
      errors.push(`group ${gid}: ${where} lists ${row.checks.join(', ') || 'no checks'}; the checks naming it are ${ids.join(', ') || 'none'}`);
    }
    for (const id of ids) {
      const missing = (items[id].views ?? []).filter((v) => !row.views.includes(v));
      if (missing.length) errors.push(`${id}: reads ${missing.join(', ')}, which group ${gid}'s calls don't share in ${where}`);
    }
  }

  // Caps (revision 12): a capped guard that fires in the cap's views only costs the cap's points,
  // not its own. So each capped guard must be one a judge decides on views, must read one of the
  // cap's views, and must cost more than the cap.
  const caps = [];
  if (raw.caps !== undefined && raw.caps !== null) {
    const knownViews = new Set(Object.values(source).flatMap((g) => g.views));
    if (!Array.isArray(raw.caps)) errors.push('caps: must be a list of { id, points, guards, views }');
    else {
      for (const [n, cap] of raw.caps.entries()) {
        const name = isText(cap?.id) ? cap.id : `caps[${n}]`;
        if (!cap || typeof cap !== 'object' || !Array.isArray(cap.guards) || !cap.guards.length || !Array.isArray(cap.views) || !cap.views.length) {
          errors.push(`cap ${name}: needs "guards" and "views" lists, neither empty`);
          continue;
        }
        if (caps.some((c) => c.id === name)) errors.push(`cap ${name}: the id is used twice`);
        if (!isNumber(cap.points) || cap.points >= 0) errors.push(`cap ${name}: points must be a negative number, not ${cap.points}`);
        const capViews = [...new Set(cap.views.map(String))];
        for (const v of capViews) if (knownViews.size && !knownViews.has(v)) errors.push(`cap ${name}: ${v} is not a view any group's calls share`);
        for (const id of cap.guards) {
          const g = items[id];
          if (!g || g.kind !== 'guard') { errors.push(`cap ${name}: ${id} is not a guard`); continue; }
          if (caps.some((c) => c.guards.includes(id))) errors.push(`cap ${name}: ${id} is already in another cap`);
          if (!(g.decided_in ?? []).some((w) => w === 'own views' || w === 'guard call')) errors.push(`cap ${name}: ${id} isn't decided by a judge on views, so its instances have no view to cap by`);
          if (!(g.views ?? []).some((v) => capViews.includes(v))) errors.push(`cap ${name}: ${id} reads none of ${capViews.join(', ')}`);
          if (isNumber(cap.points) && !(isNumber(g.points) && cap.points > g.points)) errors.push(`cap ${name}: ${id} costs ${isNumber(g.points) ? -g.points : 'no points'}, which a cap of ${-cap.points} doesn't lower`);
        }
        caps.push({ id: name, points: cap.points, guards: cap.guards.map(String), views: capViews });
      }
    }
  }

  // scoring.md's own statements of the sums.
  if (scoring) {
    // The help-page cap changes what a guard costs, so both files must state it, and the same way.
    const capLine = parseCapLine(scoring, items);
    const helpCap = caps.find((c) => c.id === 'help-page');
    const sameList = (a, b) => [...a].sort().join() === [...b].sort().join();
    if (capLine && !helpCap) errors.push('scoring.md §3 states the help-page cap, but rubric.json\'s caps have no "help-page"');
    else if (!capLine && helpCap) errors.push('rubric.json caps "help-page", but scoring.md §3 has no "- **The help-page cap:** … subtract N, not their M, when every instance that fires the guard is on the help page (V..)." line');
    else if (capLine && helpCap && (!near(capLine.points, helpCap.points) || !sameList(capLine.guards, helpCap.guards) || !sameList(capLine.views, helpCap.views))) {
      errors.push(`the help-page cap: scoring.md says ${-capLine.points} for ${capLine.guards.join(', ')} on ${capLine.views.join(', ')}; rubric.json says ${-helpCap.points} for ${helpCap.guards.join(', ')} on ${helpCap.views.join(', ')}`);
    }
    const pts = parsePointsLine(scoring);
    if (!pts) warnings.push('scoring.md §1 has no "N: S from standalone checks, plus C from K clusters." line, so it was not compared');
    else {
      const k = Object.keys(clusters).length;
      if (!near(pts.total, raw.points_possible) || !near(pts.standalone, standalone) || !near(pts.clusters, worths) || pts.count !== k) {
        errors.push(`scoring.md §1 says ${pts.total}: ${pts.standalone} standalone plus ${pts.clusters} from ${pts.count} clusters; rubric.json has ${raw.points_possible}: ${standalone} plus ${worths} from ${k}`);
      }
    }
    const lines = parseClusterLines(scoring);
    if (!Object.keys(lines).length) warnings.push('scoring.md §2 has no cluster list, so it was not compared');
    else {
      for (const [id, cl] of Object.entries(clusters)) {
        const line = lines[id];
        if (!line) { errors.push(`cluster ${id}: not in scoring.md's cluster list`); continue; }
        if (!near(line.worth, cl.worth)) errors.push(`cluster ${id}: scoring.md says it's worth ${line.worth}; rubric.json says ${cl.worth}`);
        const named = [...line.line.matchAll(/[A-Za-z][A-Za-z0-9-]*[A-Za-z0-9]/g)].map((x) => x[0]).filter((t) => items[t]?.kind === 'check');
        if ([...new Set(named)].sort().join() !== [...cl.members].sort().join()) {
          errors.push(`cluster ${id}: scoring.md names ${[...new Set(named)].join(', ')}; rubric.json has ${cl.members.join(', ')}`);
        }
      }
      for (const id of Object.keys(lines)) if (!clusters[id]) errors.push(`cluster ${id}: in scoring.md's list but not in rubric.json`);
    }
    const strict = parseStrictPass(scoring, items);
    const flagged = [...checks, ...guards].filter((i) => i.critical).map((i) => i.id);
    if (!strict) warnings.push('scoring.md §4 has no strict pass line, so the critical items were not compared');
    else if ([...strict].sort().join() !== [...flagged].sort().join()) errors.push(`scoring.md's strict pass names ${strict.join(', ') || 'nothing'}; rubric.json flags ${flagged.join(', ') || 'nothing'} as critical`);
  }

  if (errors.length) return { errors, warnings };

  // The model the scorer works from. Field names follow the harness's describeTask(), so the
  // arithmetic moved from it reads the same.
  const groups = Object.keys(source)
    .sort((a, b) => Number(a) - Number(b) || a.localeCompare(b))
    .map((id) => {
      const ids = byGroup[id] ?? [];
      const views = [...source[id].views].sort();
      // A guard decided in "own views" is answered by every group call whose views it reads.
      const own = guards.filter((g) => (g.decided_in ?? []).includes('own views') && (g.views ?? []).some((v) => views.includes(v))).map((g) => g.id);
      return { id, name: source[id].name ?? `Group ${id}`, checks: ids, views, guards: own };
    });
  const allViews = [...new Set(groups.flatMap((g) => g.views))].sort();
  // The answer rules a run was judged by. Revision 9 added two: a judged guard that fires is
  // confirmed (asked again; a third call decides if the two disagree), and an instance of a guard
  // that reads pictures must cite a picture. A run judged before revision 9 is scored by the rules
  // it was judged by. rubric.json's "revision" says which; without it, revision 9's wording in
  // scoring.md §3 says so.
  let rules;
  // This task starts at r1 with Task 1 v3's revision-9 answer rules: a firing judged guard is
  // confirmed, and a guard that reads pictures cites a picture.
  if (isNumber(raw.revision)) rules = { revision: raw.revision, confirmGuards: true, picEvidence: true, from: `rubric.json revision ${raw.revision}` };
  else if (hasReaskOn) rules = { revision: 9, confirmGuards: true, picEvidence: true, from: 'rubric.json\'s reask_on (no "revision")' };
  else if (scoring && /A judged guard that fires is confirmed/.test(scoring)) rules = { revision: 9, confirmGuards: true, picEvidence: true, from: 'scoring.md §3\'s revision-9 wording (rubric.json has no "revision")' };
  else rules = { revision: null, confirmGuards: false, picEvidence: false, from: 'before revision 9' };
  const judgedGuards = guards.filter((g) => (g.decided_in ?? []).some((w) => w === 'own views' || w === 'guard call')).map((g) => g.id);
  // What's asked again: from reask_on where rubric.json has it; before it, the critical checks,
  // and from revision 9 every guard a judge decides.
  const reask = hasReaskOn
    ? { checks: checks.filter((c) => c.reask_on === 'not_met').map((c) => c.id), guards: guards.filter((g) => g.reask_on === 'fires').map((g) => g.id), from: 'reask_on' }
    : { checks: checks.filter((c) => c.critical).map((c) => c.id), guards: rules.confirmGuards ? judgedGuards : [], from: rules.confirmGuards ? rules.from : 'the critical checks (before revision 9)' };
  return {
    errors,
    warnings,
    rubric: {
      title: raw.task,
      pointsPossible: raw.points_possible,
      counts: raw.counts,
      items,
      checks,
      // The checks a judge decides, and the ones the functional layer settles (rubric.json "scripted").
      judgedChecks: checks.filter((c) => !c.scripted),
      scriptedChecks: checks.filter((c) => c.scripted),
      guards,
      gates,
      clusters,
      // From revision 12: where a capped guard fires in the cap's views only, it costs the cap's points.
      caps,
      critical: checks.filter((c) => c.critical).map((c) => c.id),
      // From revision 10, the strict pass is a guard that doesn't fire (G-wrong-shop).
      criticalGuards: guards.filter((g) => g.critical).map((g) => g.id),
      groups,
      guardCall: [...guards, ...gates].filter((g) => (g.decided_in ?? []).includes('guard call')).map((g) => g.id),
      // The guards a judge decides (in a group call or the guard call), as opposed to the diff only.
      judgedGuards,
      rules,
      reask,
      fromDiff: guards.filter((g) => (g.decided_in ?? []).includes('diff')).map((g) => g.id),
      views: allViews,
      viewGroups: Object.fromEntries(allViews.map((v) => [v, groups.filter((g) => g.views.includes(v)).map((g) => g.id)])),
      sha256: createHash('sha256').update(text).digest('hex'),
    },
  };
}
