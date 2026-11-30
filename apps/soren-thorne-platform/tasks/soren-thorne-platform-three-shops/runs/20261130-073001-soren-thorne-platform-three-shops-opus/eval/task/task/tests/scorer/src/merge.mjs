/* From the judge calls to one answer per item, including a firing guard's confirmation.

   - A check's answer comes from its group call (or its own call, in per-check mode).
   - The critical tier (judge_prompt.md §4): a not_met on a critical check is asked once more in a
     fresh call, and a third call decides when the two disagree. The majority wins. A second ask
     sent with the first wave, for speed, counts only where the group call said not_met.
   - A guard's confirmation (revision 9): where a judged guard fires in a call, it's asked once
     more in a fresh call on the same views (the same group, or the guard call), and a third call
     decides when the two disagree. That call's answer is the majority: the guard counts there only
     if the decision fires. Re-asks are calls marked critical, told apart by item and group.
   - A guard several calls decide fires when any of them fires it (after confirmation), with every
     firing call's instances. */

/**
 * Merge the settled calls into one final answer per item.
 * calls: [{ call, group, items, answers: [answer objects], critical? }]
 * Returns { final, reasks, unjudged }. reasks: { checkId: [verdicts], 'guardId@group': [verdicts] }.
 */
export function mergeAnswers(calls) {
  const final = {};
  const critical = {};
  const reasks = {};
  // First, the guards' re-asks ('guard@group' -> [{ answer, call }]), so each call can be confirmed in turn.
  const confirms = {};
  for (const call of calls.filter((c) => c.critical)) {
    for (const answer of call.answers ?? []) {
      if (answer && typeof answer === 'object' && answer.id && Array.isArray(answer.instances)) (confirms[`${answer.id}@${call.group}`] ??= []).push({ answer, call: call.call });
    }
  }
  // Then every call in order, as before.
  for (const call of calls) {
    for (const first of call.answers ?? []) {
      if (!first || typeof first !== 'object' || !first.id) continue;
      const isGuard = Array.isArray(first.instances);
      if (call.critical) {
        if (!isGuard) (critical[first.id] ??= []).push(first);
        continue;
      }
      if (!isGuard) {
        final[first.id] = { ...first, calls: [call.call] };
        continue;
      }
      // A guard's answer in this call: the call's own, or the confirmed decision where it fired.
      let answer = first;
      let names = [call.call];
      const extra = first.verdict === 'fires' ? confirms[`${first.id}@${call.group}`] ?? [] : [];
      if (extra.length) {
        const all = [first, ...extra.map((e) => e.answer)];
        const fires = all.filter((a) => a.verdict === 'fires').length;
        // The majority; two that disagree leave it to a third call (owed), and the first stands meanwhile.
        answer = fires * 2 >= all.length ? first : all.find((a) => a.verdict !== 'fires');
        names = [call.call, ...extra.map((e) => e.call)];
        reasks[`${first.id}@${call.group}`] = all.map((a) => a.verdict);
      }
      const instances = answer.verdict === 'fires' || !extra.length ? answer.instances : [];
      const prev = final[answer.id];
      if (!prev) {
        final[answer.id] = { ...answer, calls: names, instances: [...instances] };
        continue;
      }
      const verdicts = [prev.verdict, answer.verdict];
      prev.verdict = verdicts.includes('fires') ? 'fires' : verdicts.includes('cannot_verify') ? 'cannot_verify' : 'does_not_fire';
      prev.instances.push(...instances);
      prev.calls.push(...names);
      prev.explanation = [prev.explanation, `${call.call}: ${answer.explanation}`].filter(Boolean).join(' | ');
      prev.grader_text_seen = [...(prev.grader_text_seen ?? []), ...(answer.grader_text_seen ?? [])];
    }
  }
  for (const [id, extra] of Object.entries(critical)) {
    // A second ask sent upfront counts only where the group call said not_met (or gave no valid answer).
    if (final[id] && final[id].verdict !== 'not_met') {
      final[id].upfront = extra.map((a) => a.verdict);
      continue;
    }
    const all = [final[id], ...extra].filter(Boolean);
    const met = all.filter((a) => a.verdict === 'met').length;
    const notMet = all.filter((a) => a.verdict === 'not_met').length;
    const winner = met > notMet ? all.find((a) => a.verdict === 'met') : all.find((a) => a.verdict === 'not_met') ?? all[0];
    reasks[id] = all.map((a) => a.verdict);
    final[id] = { ...winner, calls: [...new Set(all.flatMap((a) => a.calls ?? []))], reasked: all.map((a) => a.verdict) };
  }
  // Items no call settled after three asks. A guard any other call decided is judged.
  const unjudged = [...new Set(calls.filter((c) => !c.critical).flatMap((c) => c.unjudged ?? []))].filter((id) => !final[id]);
  return { final, reasks, unjudged };
}

/**
 * The re-asks still owed, given the settled calls. Returns [{ item, group, attempt, guard }].
 * - critical: the rubric's critical checks (K-4, F-1, M-3 and R-1 since revision 4). A not_met
 *   from the group call gets a second call; when the second disagrees, a third.
 * - guards: the guards to confirm (revision 9: every judged guard; before it, none). In each call
 *   where one fires, a second call on that call's group; when the second disagrees, a third.
 */
export function criticalOwed(calls, groupOf, critical, guards = []) {
  const owed = [];
  for (const id of critical) {
    const first = calls.find((c) => !c.critical && c.items.includes(id))?.answers?.find((a) => a?.id === id);
    if (!first || first.verdict !== 'not_met') continue;
    const extra = calls.filter((c) => c.critical && c.items[0] === id);
    const pending = extra.filter((c) => !c.answers);
    if (pending.length) continue; // asked, not yet answered
    const verdicts = [first.verdict, ...extra.map((c) => c.answers?.[0]?.verdict)];
    if (extra.length === 0) owed.push({ item: id, group: groupOf(id), attempt: 1, guard: false });
    else if (extra.length === 1 && verdicts[1] !== verdicts[0]) owed.push({ item: id, group: groupOf(id), attempt: 2, guard: false });
  }
  if (!guards.length) return owed;
  for (const call of calls.filter((c) => !c.critical)) {
    for (const first of call.answers ?? []) {
      if (!guards.includes(first?.id) || first.verdict !== 'fires') continue;
      const group = String(call.group);
      const extra = calls.filter((c) => c.critical && c.items[0] === first.id && String(c.group) === group);
      if (extra.some((c) => !c.answers)) continue; // asked, not yet answered
      const second = extra[0]?.answers?.[0]?.verdict;
      if (extra.length === 0) owed.push({ item: first.id, group, attempt: 1, guard: true });
      else if (extra.length === 1 && second !== 'fires') owed.push({ item: first.id, group, attempt: 2, guard: true });
    }
  }
  return owed;
}
