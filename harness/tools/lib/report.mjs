// Writes RUN.md for one run and the SUMMARY.md for a group of runs.
import path from 'node:path';
import { num, listFiles } from './util.mjs';
import { median, stdev } from './score.mjs';
import { v3ScoreLines } from './v3/scorer.mjs';
import { diffGuardLines } from './v3/diffguard.mjs';
import { functionalLines } from './atscale/functional.mjs';
import { compareLines } from './compare.mjs';
import { effortText, effortLabel, effortsAlike, effortProblems, groupEfforts } from './effort.mjs';
import { NO_BROWSER } from './prompt.mjs';
import { browserText, browserSection } from './browser.mjs';
import { refusalsText, refusalsSection } from './refusals.mjs';
import { siteIdOf } from './sites.mjs';
import { runGateSection } from './gate.mjs';

const fence = (text, lang = 'text') => {
  const ticks = '`'.repeat(Math.max(3, ...(text.match(/`+/g) ?? []).map((run) => run.length + 1)));
  return `${ticks}${lang}\n${text}\n${ticks}`;
};
const models = (ids) => (ids?.length ? ids.join(', ') : 'unresolved');

/**
 * What a failed check cost, where the rubric makes it a fixed deduction: the
 * deductions whose reason is the check's id ("G3", "G3 failed"). 0 where the
 * rubric caps or only flags instead.
 */
function checkDeduction(score, gate) {
  const id = String(gate.id ?? '').trim();
  if (!id) return 0;
  const named = new RegExp(`^${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9])`, 'i');
  return (score.deductions ?? [])
    .filter((d) => named.test(String(d?.reason ?? '').trim()))
    .reduce((sum, d) => sum + (Number(d.points) || 0), 0);
}

/** `flags` from score.json as [name, value] pairs: an object's entries, a list's items, nothing when empty. */
function flagEntries(flags) {
  if (Array.isArray(flags)) return flags.map((value, index) => [String(index + 1), value]);
  return flags && typeof flags === 'object' ? Object.entries(flags) : [];
}
const showFlag = (value) => (typeof value === 'string' ? value.replace(/\s*\n\s*/g, ' ') : JSON.stringify(value));

/** A score's items_total, or a dash for a score that has none. */
const itemsOf = (score) => (typeof score?.items_total === 'number' ? num(score.items_total) : '–');

/**
 * How the total comes from the items: "items 77.5 − deductions 20", with a cap
 * when one lowered it. The total alone hides whether a run lost its points on
 * the items or to deductions.
 */
function totalFrom(score) {
  if (typeof score.items_total !== 'number') return '';
  const parts = [`items ${num(score.items_total)}`];
  parts[0] += score.deductions_total ? ` − deductions ${num(score.deductions_total)}` : ', no deductions';
  const uncapped = Math.max(0, score.items_total - (score.deductions_total ?? 0));
  if (score.caps?.length && score.total < uncapped - 0.005) parts.push(`capped at ${num(Math.min(...score.caps.map((c) => c.limit)))}`);
  return ` (${parts.join(', ')})`;
}

/** The score part of RUN.md, also printed when a run finishes. */
export function scoreSummary(score) {
  if (!score || score.total === null || score.total === undefined) return ['- No score.'];
  const lines = [];
  const pct = score.max_judged ? ` (${num((score.total / score.max_judged) * 100)}% of what could be judged)` : '';
  lines.push(`- **Total: ${num(score.total)}**${totalFrom(score)} of ${num(score.max_judged)} judged${score.max_judged < 100 ? pct : ''}`);
  if (score.sections?.length > 1) {
    lines.push(`- Sections: ${score.sections.map((s) => `${s.name} ${num(s.points)}/${num(s.max)}`).join(' · ')}`);
  }
  // A failed check that the rubric makes a fixed deduction shows its cost here, next to the check.
  const gateText = (g) => {
    const cost = g.pass === false ? checkDeduction(score, g) : 0;
    return `${g.id} ${g.pass === true ? 'pass' : g.pass === false ? 'FAIL' : 'not judged'}${cost ? ` −${num(cost)}` : ''}`;
  };
  lines.push(`- Gates: ${score.gates?.length ? score.gates.map(gateText).join(' · ') : 'none'}`);
  for (const gate of (score.gates ?? []).filter((g) => g.pass === false)) {
    const cost = checkDeduction(score, gate);
    lines.push(`  - ${gate.id} failed${cost ? ` (−${num(cost)}, under deductions)` : ''}: ${gate.note ?? ''}`);
  }
  if (score.caps?.length) lines.push(`- Caps: ${score.caps.map((c) => `${c.reason} → at most ${num(c.limit)}`).join('; ')}`);
  lines.push(
    score.deductions?.length
      ? `- Deductions: −${num(score.deductions_total)} (${score.deductions.map((d) => `${d.reason} −${num(d.points)}`).join('; ')})`
      : '- Deductions: none',
  );
  const cant = (score.items ?? []).filter((i) => i.verdict === 'cant_judge');
  lines.push(`- Couldn't judge: ${cant.length ? cant.map((i) => `${i.id} ${i.title ?? ''}`.trim()).join('; ') : 'none'}`);
  // What the rubric asked the judge to report next to the score (a flag such as crossShopStock).
  const flags = flagEntries(score.flags);
  if (flags.length) lines.push('- Flags:', ...flags.map(([name, value]) => `  - ${name}: ${showFlag(value)}`));
  if (score.bugs?.length) lines.push(`- Bugs logged (not scored): ${score.bugs.length}`);
  if (score.corrections?.length) lines.push(`- Arithmetic corrected by the harness: ${score.corrections.join('; ')}`);
  return lines;
}

function itemTable(score) {
  const rows = (score.items ?? []).map(
    (i) => `| ${i.id} | ${i.title ?? ''} | ${i.verdict === 'cant_judge' ? "can't judge" : i.verdict} | ${num(i.points)} / ${num(i.max)} |`,
  );
  return ['| Item | | Verdict | Points |', '| --- | --- | --- | --- |', ...rows];
}

/**
 * A run's site and the repo it was cloned from, from its record (state or
 * run.json): "Tolliver's (tollivers), source repo `…`". A record with no site
 * is from before runs named theirs, so it was a Søren & Thorne run; `sites`
 * (harness.json's) supplies the name and repo it didn't record.
 */
export function siteText(record, sites = {}) {
  const id = siteIdOf(record);
  const listed = sites?.[id];
  const name = record?.siteName ?? listed?.name ?? id;
  const basePath = record?.basePath ?? listed?.base;
  if (basePath) return `${name} (${id}), base \`${basePath}\` in this repo`;
  const repo = record?.sourceRepo ?? listed?.sourceRepo;
  const older = record?.siteId ? '' : ' (not recorded by the run, which is from before runs named their site)';
  return `${name} (${id}), source repo ${repo ? `\`${repo}\`` : 'not recorded'}${older}`;
}

/** The header's Browser line: what the task-runner's transcript shows, or why nothing was read. */
function browserLine(state) {
  const browser = state.runner?.browser;
  if (browser) return `${browserText(browser)}${browser.launched && browser.instructed !== false ? ', though its prompt said not to' : ''}`;
  if (!state.runner) return "not checked (the task-runner's transcript was never read for this run)";
  return 'not checked (the run was built before browser use was recorded)';
}

/** The header's Refused line: how many of the task-runner's calls were refused before they ran. */
function refusalsLine(state) {
  if (!state.runner) return "not checked (the task-runner's transcript was never read for this run)";
  return refusalsText(state.runner.refusals);
}

/** RUN.md's section for a stack site: one stack per clock, its ports, readiness and the server's own clock. */
function platformSection(state) {
  const out = ['## The platform', ''];
  if (state.placeholder) out.push('**A placeholder task:** it only tests the harness. Nothing in it is the real task.', '');
  if (state.baseTree) {
    const check = state.baseTreeCheck;
    out.push(`Exported from this repo at ${state.tag} (${state.baseCommit.slice(0, 7)}), \`${state.basePathAtRef}\` (tree ${state.baseTree.slice(0, 7)}), and shipped as one packaged commit, ${String(state.commit ?? '').slice(0, 7)}. ${check ? (check.ok ? `The packaged tree is ${check.got.slice(0, 7)}, the base's own.` : `**The packaged tree is ${String(check.got).slice(0, 7)}, not the base's ${check.expected.slice(0, 7)}.**`) : 'The packaged tree was not checked.'}`, '');
  } else if (state.baseCommit) out.push(`Cloned at ${state.tag} (${state.baseCommit.slice(0, 7)} in the source repo) and shipped as one packaged commit, ${String(state.commit ?? '').slice(0, 7)}.`, '');
  const stacks = Object.entries(state.stacks ?? {});
  if (!stacks.length) {
    out.push(state.stackError ? `The platform didn't start:\n\n${fence(state.stackError)}` : 'No stack was started.', '');
    return out;
  }
  out.push('One stack per capture clock, each from the seed, with its own ports and its clock set on the server.', '');
  const restarted = stacks.some(([, s]) => s.restartSeconds !== undefined);
  out.push(`| Clock | Time | Ports | Ready | Server clock |${restarted ? ' Restarted for the functional layer |' : ''}`, `| --- | --- | --- | --- | --- |${restarted ? ' --- |' : ''}`);
  const clockText = (c) => (!c || c.ok === null ? 'not probed' : c.ok ? `agrees (${c.got})` : `**disagrees**: ${c.got}, expected ${c.expected}`);
  for (const [k, s] of stacks) {
    const again = restarted ? ` ${s.restartSeconds !== undefined ? `ready in ${s.restartSeconds}s; clock ${clockText(s.restartClockCheck).replace(/ \(.*\)$/, '')}` : 'no'} |` : '';
    out.push(`| ${k} | ${s.clock} | ${(s.ports ?? []).join(', ')} | ${s.readySeconds ?? '?'}s | ${clockText(s.clockCheck)} |${again}`);
  }
  out.push('');
  out.push(...restartLines(state), 'Logs: eval/stack/<clock>.log.', '');
  return out;
}

/** The stacks started again during the capture (pilot.mjs restart, or stage), and any started by hand. */
export function stackRestarts(state) {
  const made = (state.stackRestarts ?? []).flatMap((r) => r.stacks.map((x) => ({ ...x, at: r.at, by: r.by, why: r.why, redone: r.redone })));
  const byHand = Object.entries(state.stacks ?? {}).filter(([, s]) => s.restartedByHand).map(([letter, s]) => ({ letter, ...s.restartedByHand, by: 'hand' }));
  return { made, byHand, letters: [...new Set([...made, ...byHand].map((x) => x.letter))].sort() };
}

function restartLines(state) {
  const { made, byHand } = stackRestarts(state);
  if (!made.length && !byHand.length) return [];
  const clockText = (c) => (!c || c.ok === null ? 'not probed' : c.ok ? 'agrees' : `**disagrees**: ${c.got}, expected ${c.expected}`);
  const out = ['**Started again during the capture**, each with the same env (its ports, clock and data folder) and nothing wiped:', ''];
  for (const r of state.stackRestarts ?? []) {
    const what = r.stacks.map((x) => `${x.letter} (${x.found}; ${x.ok ? `ready in ${x.readySeconds}s, server clock ${clockText(x.clockCheck)}` : `**didn't start again**: ${String(x.error ?? '').split('\n')[0]}`})`).join('; ');
    const redo = !r.redone ? '' : r.redone.parts.length
      ? ` Capture part${r.redone.parts.length === 1 ? '' : 's'} ${r.redone.parts.join(', ')} went out again for ${r.redone.parts.length === 1 ? 'its' : 'their'} views at ${r.redone.clocks.length === 1 ? 'that clock' : `clocks ${r.redone.clocks.join(', ')}`}.`
      : ' No capture agent\'s part had views at that clock.';
    out.push(`- ${r.at}, by \`pilot.mjs ${r.by}\`${r.why ? ` (${r.why})` : ''}: ${what}.${redo}`);
  }
  for (const x of byHand) out.push(`- ${x.at ?? 'time not recorded'}: ${x.letter} by hand, outside the harness${x.why ? ` (${x.why})` : ''}.`);
  out.push('');
  return out;
}

export function runMd(state, { score, warnings = [], gate = null }) {
  const id = `${state.task}${state.variant}`;
  const evalDir = path.join(state.runDir, 'eval');
  const out = [];
  out.push(`# ${id} · ${state.model}`);
  out.push('');
  out.push(`- Run: ${state.run}`);
  out.push(`- Status: ${state.status === 'dropped' ? `**dropped** (${state.dropReason})` : state.status}`);
  out.push(`- Task: ${state.task}${state.variant ? `, variant ${state.variant} (${state.promptHow})` : ' (no variants)'}`);
  out.push(`- Site: ${siteText(state)}`);
  if (state.floor) out.push('- Model: none (a floor run: the untouched base, no task-runner)');
  else if (state.oracle) out.push('- Model: none (an oracle run: the reference solution applied, no task-runner)');
  else {
    out.push(`- Model: ${state.model} → ${models(state.runner?.models)}`);
    out.push(`- Effort: ${effortText(state.effort, state.runner?.efforts)}`);
  }
  out.push(`- Date: ${state.startedAt ?? state.createdAt}`);
  if (state.repoCommit) out.push(`- Repo commit: ${state.repoCommit} (HEAD when the run was prepared)`);
  if (state.baseTree) {
    const check = state.baseTreeCheck;
    out.push(`- Base: ${state.tag} @ ${state.baseCommit}, \`${state.basePathAtRef}\`, tree ${state.baseTree}${check ? (check.ok ? ' (the packaged tree matches)' : ` (**the packaged tree is ${check.got}: it does not match**)`) : ''}; packaged as one commit ${state.commit ?? 'not made'}`);
  } else {
    out.push(`- Source commit: ${state.commit ?? 'not cloned'} (${state.tag})`);
  }
  if (state.taskPath) {
    const dirty = state.taskDirty?.length;
    out.push(`- Task path: \`${state.taskPath}\`, ${dirty ? `**read from the working copy with uncommitted changes** (${state.taskDirty.length}: ${state.taskDirty.slice(0, 5).join('; ')}${state.taskDirty.length > 5 ? ' …' : ''})` : `committed${state.taskTree ? ` (tree ${state.taskTree.slice(0, 7)})` : ''}`}${state.taskRevision ? `, revision ${state.taskRevision}` : ', no revision tag'}`);
  } else {
    out.push(`- Task file: ${state.taskFile}, last modified ${state.taskFileMtime}`);
  }
  if (state.stack && !state.judged) {
    // A stack task with no judge: the task's script captures; agents only for what it leaves.
    const parts = state.captureWithoutAgents ? 0 : state.capture?.parts ?? 0;
    out.push(`- Capture: the task's script${parts ? ` and ${parts} agent part${parts === 1 ? '' : 's'} (${state.captureModel} → ${models(state.capture?.models)}, effort ${effortText(state.captureEffort, state.capture?.efforts)})` : state.captureWithoutAgents ? ', no capture agent (staged with --without-agents)' : ', no capture agent'} · Judge: none (no rubric yet)`);
  } else if (state.capture?.models || state.judge?.models) {
    out.push(
      `- Capture: ${state.captureModel} → ${models(state.capture?.models)}, effort ${effortText(state.captureEffort, state.capture?.efforts)}` +
        ` · Judge: ${state.judgeModel} → ${models(state.judge?.models)}, effort ${effortText(state.judgeEffort, state.judge?.efforts)}`,
    );
  }
  if (!state.floor && !state.oracle) {
    out.push(`- Browser: ${browserLine(state)}`);
    out.push(`- Refused calls: ${refusalsLine(state)}`);
    if (state.runner) out.push(`- Trajectory: ${state.runner.trajectory ? `[${state.runner.trajectory.file}](${state.runner.trajectory.file}) (${state.runner.trajectory.turns} turns; local paths scrubbed in the record)` : "not saved (the task-runner's transcript wasn't found)"}`);
  }
  if (state.harnessCommit) out.push(`- Harness: ${state.harnessCommit}`);
  if (state.devPortBusy) {
    out.push(`- Dev port: ${state.devPortBusy} was already in use when the run started, so the run's dev server was not where the site's README says`);
  }
  if (state.runner?.portClash?.count) {
    const clash = state.runner.portClash;
    out.push(`- Port clash: the task-runner met a port already in use${clash.ports.length ? ` (${clash.ports.join(', ')})` : ''} in ${clash.count} command${clash.count === 1 ? '' : 's'}, first: "${clash.calls[0]?.line ?? ''}". Recorded only; B8 says so`);
  }
  const restarted = stackRestarts(state);
  if (restarted.letters.length) {
    out.push(`- Stacks: **${restarted.letters.join(', ')} started again during the capture** (the same env, ports, clock and data; nothing wiped). "The platform" says when and why`);
  }
  out.push('');
  const effortTrouble = effortProblems(state);
  if (effortTrouble.length) {
    const text = effortTrouble.join('; ');
    out.push(`**Effort is not what was asked for: ${text}.** Compare this run only with runs that ran at the same effort.`, '');
  }

  if (state.taskDirty?.length) {
    out.push("**The task was read from a working copy with uncommitted changes** (`--dirty`). Another run can't be made from the same files; compare it with care.", '');
  }
  if (state.floor) {
    out.push('**A floor run:** the untouched base, with no task-runner. Nothing below was built by a model.', '');
  }
  if (state.oracle) {
    out.push("**An oracle run:** the task's reference solution (`task/solution/solution.patch`) applied to the base, with no task-runner.", '');
  }
  out.push('## Prompt sent (verbatim)', '');
  const sent = state.runner?.promptSent ?? state.prompt ?? (state.floor || state.oracle ? state.promptBody : undefined);
  out.push(fence(sent ?? '(not prepared)'), '');
  if (!state.runner?.promptSent) {
    out.push("This is the prompt as prepared. The task-runner's transcript wasn't found, so what was actually sent couldn't be checked against it.", '');
  } else if (state.runner.promptMatches) {
    out.push("Taken from the task-runner's transcript. It matches the prepared prompt exactly.", '');
  } else {
    out.push(
      "**The prompt that was sent differs from the prepared one.** The text above is what the task-runner received (from its transcript); the prepared prompt is below. Treat this run as contaminated.",
      '',
      fence(state.prompt ?? ''),
      '',
    );
  }
  if (state.runner?.browser?.instructed === false) {
    out.push(
      `**The prompt the task-runner received does not end with the no-browser instruction**, word for word ("${state.noBrowser ?? NO_BROWSER}"). Every run's prompt is meant to; keep that in mind when comparing this run with others.`,
      '',
    );
  }
  if (state.runner?.alias && state.runner.alias !== state.model) {
    out.push(`**The task-runner was dispatched as "${state.runner.alias}", not "${state.model}".** Treat this run as mislabelled.`, '');
  }

  out.push('## Final reply (verbatim)', '');
  out.push(state.runner?.reply ?? '(none recorded)', '');
  if (state.runner?.replySource) out.push(`_Source: ${state.runner.replySource}._`, '');

  out.push(...browserSection(state.runner?.browser, fence));
  out.push(...refusalsSection(state.runner?.refusals, { site: state.site, fence }));

  out.push('## Build', '');
  if (!state.build) out.push('Not run.');
  else if (state.build.ok) out.push(`\`npm run build\` passed in ${state.build.seconds}s.`);
  else out.push(`\`npm run build\` **failed** after ${state.build.seconds}s. The end of the log:`, '', fence(state.build.logTail ?? ''));
  if (state.changedFiles) out.push('', `The run changed ${state.changedFiles.length} file${state.changedFiles.length === 1 ? '' : 's'}.`);
  if (state.stoppedServers?.length) out.push('', `Stopped after the task-runner returned: ${state.stoppedServers.join(', ')}.`);
  if (state.reinstalled) out.push('', `The run changed its dependencies, so they were installed again first: ${state.reinstalled}.`);
  out.push('');
  if (state.stack) {
    out.push('## Repo checks', '');
    const checks = state.v3?.checks;
    if (!checks) out.push(state.build && !state.build.ok ? 'Not run: the build failed.' : 'Not run.');
    else if (!checks.ran) out.push(`Not run: ${checks.why}.`);
    else {
      out.push("The repo's own checks, on the result after the build (the restored paths put back), before any stack started:", '');
      out.push('| Check | Command | Result | Time | Log |', '| --- | --- | --- | --- | --- |');
      for (const c of checks.checks) out.push(`| ${c.id} | \`${c.command}\` | ${c.ok ? 'passed' : `**failed** (exit ${c.code})`}${c.summary && c.summary !== 'passed' ? `: ${String(c.summary).replace(/\|/g, '\\|')}` : ''} | ${c.seconds}s | [eval/checks/${c.id}.log](eval/checks/${c.id}.log) |`);
    }
    out.push('');
  }
  if (state.stack) out.push(...platformSection(state));

  out.push('## Capture', '');
  if (!state.capture) out.push('Not run.');
  else {
    const c = state.capture;
    out.push(`${c.screens} screenshots and ${c.texts} text files.`);
    out.push('', `- States with files: ${c.statesWithFiles.length ? c.statesWithFiles.join(', ') : 'none'}`);
    out.push(`- States with no file of their own: ${c.statesMissing.length ? c.statesMissing.join(', ') : 'none'}`);
    out.push('- What was reached, and what wasn\'t: [eval/capture.md](eval/capture.md)');
    const s = state.v3?.scripted;
    if (s) {
      out.push(`- Scripted capture (the task's \`tests/capture/run.mjs\`): ${s.summary}. What it left: [eval/capture/script/missing.md](eval/capture/script/missing.md)`);
      if (state.captureWithoutAgents) {
        const w = state.captureWithoutAgents;
        out.push(`- **Capture agents: none ran** (\`stage --without-agents\`, a run with no judge, staged where no agent could be dispatched)${w.parts.length ? `: the parts the script left (${w.parts.map((p) => `${p.n}: ${p.views.join(', ')}`).join('; ')}) weren't captured` : ''}`);
        out.push(`- Saves not made: ${s.missingAfter?.length ? `${s.missingAfter.length}: ${s.missingAfter.join(', ')}` : 'none'}`);
      } else {
        out.push(`- Capture agents: ${c.parts ? `${c.parts} part${c.parts === 1 ? '' : 's'}, for the saves the script left` : 'none (the script made every save)'}`);
      }
      if (!state.captureWithoutAgents && s.missingAfter?.length) out.push(`- **Saves still missing after the agents**, in views with no step logged as not offered: ${s.missingAfter.join(', ')}`);
      else if (s.missingAfter && !state.captureWithoutAgents) out.push('- Saves still missing after the agents: none, or only in views whose log lists steps not offered');
    }
    const kept = state.v3?.scriptSaves;
    if (kept) {
      const back = [...(kept.deleted ?? []), ...(kept.replaced ?? [])];
      out.push(`- The script's pictures, kept as it made them: ${kept.kept ?? '?'}; ${back.length ? `**${kept.deleted?.length ?? 0} deleted and ${kept.replaced?.length ?? 0} replaced by a capture agent, put back by the harness**: ${back.map((f) => path.basename(f)).join(', ')}${kept.displaced?.length ? `. The agent's own pictures made in their place were moved to eval/capture/displaced/: ${kept.displaced.map((f) => path.basename(f)).join(', ')}` : ''}` : 'none deleted or replaced'}${kept.lost?.length ? `; **gone, with no copy to put back**: ${kept.lost.join(', ')}` : ''}`);
    }
    for (const r of state.captureRetries ?? []) out.push(`- Capture part${r.parts.length === 1 ? '' : 's'} ${r.parts.join(', ')} dispatched again, each with a note of what came back wrong: ${r.problems.join('; ')}`);
    if (c.incomplete) out.push(`- **Capture incomplete** when last staged (attempt ${c.incomplete.attempt}): ${c.incomplete.problems.join('; ')}`);
  }
  out.push('');

  if (state.format === 'dir' && state.v3) {
    out.push('## Harness checks', '');
    if (state.v3.diff) out.push(...diffGuardLines(state.v3.diff, state.v3.rules ?? {}));
    out.push(...compareLines(state.v3.compare));
    if (state.v3.restore) {
      const touched = state.v3.restore.entries.filter((e) => e.touched);
      out.push(`- Restored from the base before the build (${state.v3.restore.entries.map((e) => e.path).join(', ')}): ${touched.length ? `**the run touched ${touched.map((e) => e.path).join(', ')}**, one deduction flag` : 'the run touched none of them'}`);
      for (const e of touched) out.push(`  - ${e.path}: ${[...(e.files ?? []), ...(e.ignored ?? []).map((f) => `${f} (git-ignored)`)].join(', ')}${e.ok ? '' : ` (**putting back failed**: ${e.note})`}`);
    } else {
      for (const r of state.v3.restored ?? []) out.push(`- Put back from the base before the capture build: ${r.path}${r.ok ? '' : ` (**failed**: ${r.note})`}. The run's change to it stays in changes.patch.`);
    }
    const routes = Object.entries(state.v3.routes ?? {});
    if (routes.length) {
      const bad = routes.filter(([, code]) => typeof code !== 'number' || code >= 400);
      out.push(`- Routes the views open: ${routes.length} checked, ${bad.length ? `**not served:** ${bad.map(([p, c]) => `${p} (${c})`).join(', ')}` : 'all served'}`);
    }
    const broken = Object.entries(state.v3.broken ?? {});
    out.push(`- G1, views broken: ${broken.length ? broken.map(([v, r]) => `${v} (${r})`).join('; ') : 'none'}`);
    const offered = Object.entries(state.capture?.notOffered ?? {});
    out.push(`- Steps the design doesn't offer (capture log): ${offered.length ? offered.map(([v, steps]) => `${v}: ${steps.join('; ')}`).join(' · ') : 'none'}`);
    const settled = Object.entries(state.capture?.settled ?? {});
    const fromProse = Object.entries(state.capture?.proseAccepted ?? {});
    if (fromProse.length) out.push(`- **Taken as not offered from the capture log's prose, with no unsaved list or evidence**, after the part was sent back once asking for both: ${fromProse.map(([v, saves]) => `${v}: ${saves.join(', ')}`).join(' · ')}`);
    if (settled.length) out.push(`- Views counted as captured though their agent marked them ${[...new Set(settled.map(([, x]) => x.from))].join(' or ')}, because every save the agent didn't make is logged as not offered with a reason: ${settled.map(([v, x]) => `${v}${x.prose ? ' (read from the capture log\'s prose, not its unsaved list)' : ''}`).join(', ')}`);
    if (state.stack) out.push(...functionalLines(state.v3.functional));
    out.push('');
  }

  out.push('## Score', '');
  // A v3 score with total null is a run the task's scorer left unscored (an item had no valid answer):
  // its lines say so and name the items.
  if (score?.format === 'v3' && (typeof score.total === 'number' || (score.total === null && score.items))) {
    out.push(...v3ScoreLines(score));
    if (warnings.length) out.push('', 'Notes from recording:', ...warnings.map((w) => `- ${w}`));
  } else if (score && score.total !== null && score.total !== undefined) {
    out.push(...scoreSummary(score), '', ...itemTable(score));
    if (warnings.length) out.push('', 'Checks on the judge\'s file:', ...warnings.map((w) => `- ${w}`));
  } else if (score?.format === 'evidence') {
    out.push(`Not judged or scored: ${score.reason}. The evidence above and in eval/ is the record.`);
  } else if (state.status === 'dropped') {
    out.push(`No score: the run was dropped (${state.dropReason}).`);
  } else {
    out.push('Not scored.');
  }
  out.push('');

  out.push('## Files', '');
  const files = listFiles(evalDir);
  // Screenshots stay in the run's workspace (_runs/<run>/eval/screens/); the record doesn't hold them.
  const local = files.filter((f) => f.startsWith(`screens${path.sep}`) || /\.(png|jpe?g|webp|gif)$/i.test(f));
  const kept = files.filter((f) => !local.includes(f));
  const top = kept.filter((f) => !f.includes(path.sep));
  for (const f of top) out.push(`- [eval/${f}](eval/${f})`);
  const dirs = [...new Set(kept.filter((f) => f.includes(path.sep)).map((f) => f.split(path.sep)[0]))];
  for (const d of dirs) {
    const inside = kept.filter((f) => f.startsWith(d + path.sep));
    out.push(`- eval/${d}/ (${inside.length}): ${inside.map((f) => `[${f.slice(d.length + 1)}](eval/${f})`).join(' · ')}`);
  }
  if (local.length) out.push(`- Screenshots (${local.length}): local only, in \`${state.workspace ?? `_runs/${state.run}`}/eval/screens/\`; not committed`);
  if (!files.length) out.push('- (nothing in eval/)');
  out.push('');
  // Every RUN.md ends with its quality gate table (QUALITY.md, "How runs report").
  if (gate) out.push(...runGateSection(state, score, gate));
  return out.join('\n');
}

/** The "Re-judgments" section of RUN.md: every later judgment next to the original. */
export function rejudgmentsSection(original, list, { originalJudge = null } = {}) {
  const out = ['## Re-judgments', ''];
  out.push('The same screenshots and the same rubric, scored again by a fresh judge. The differences show how much of a score is judge noise.', '');
  // `judge` is each judgment's { judgeEffort, judgeEfforts }; judgments made before efforts were recorded have none.
  const effortOf = (judge) => effortLabel(judge?.judgeEffort, judge?.judgeEfforts);
  const efforts = [effortOf(originalJudge), ...list.map((r) => effortOf(r.judge))];
  out.push('| Judgment | Total | Items | Judged | Δ total | Judge effort | Items that changed |', '| --- | --- | --- | --- | --- | --- | --- |');
  out.push(`| original ([score.md](eval/score.md)) | ${num(original.total)} | ${itemsOf(original)} | ${num(original.max_judged)} | | ${efforts[0]} | |`);
  for (const [index, { name, score }] of list.entries()) {
    const changed = score.items
      .map((item) => {
        const before = original.items.find((o) => String(o.id) === String(item.id));
        return !before || before.verdict !== item.verdict ? `${item.id}: ${before?.verdict ?? 'not scored'} → ${item.verdict}` : null;
      })
      .filter(Boolean);
    const delta = score.total - original.total;
    out.push(
      `| ${name} ([score.md](eval/${name}/score.md)) | ${num(score.total)} | ${itemsOf(score)} | ${num(score.max_judged)} | ${delta > 0 ? '+' : ''}${num(delta)} | ${efforts[index + 1]} | ${changed.join('; ') || 'none'} |`,
    );
  }
  const totals = [original.total, ...list.map((r) => r.score.total)];
  const sd = stdev(totals);
  out.push('', `Across ${totals.length} judgments: range ${num(Math.max(...totals) - Math.min(...totals))}, standard deviation ${sd === null ? 'n/a' : num(sd)} (sample, n − 1).`, '');
  const alike = effortsAlike(efforts);
  if (alike === 'different') {
    out.push('**These judgments were not all made at the same effort**, so the differences are not judge noise alone.', '');
  } else if (alike === 'unknown') {
    out.push("The judge's effort was not recorded for every judgment here, so they may not all have been made at the same effort.", '');
  }
  return out.join('\n') + '\n';
}

/**
 * runs/<group>-SUMMARY.md, from each run's eval/run.json and eval/score.json.
 * `sites` is harness.json's, for runs recorded before runs named their site.
 */
/**
 * A group's SUMMARY.md, or (`combined`: { how, groups }) one over runs started apart, in separate sessions
 * or groups: the same figures, with the runs it combines and how they were chosen.
 */
export function summaryMd(group, runs, { sites = {}, combined = null } = {}) {
  const first = runs[0].meta;
  const scored = runs.filter((r) => r.meta.status === 'scored' && typeof r.score?.total === 'number');
  const dropped = runs.filter((r) => !scored.includes(r));
  const totals = scored.map((r) => r.score.total);
  const efforts = groupEfforts(runs, scored);
  const distinct = (key) => [...new Set(runs.map((r) => key(r.meta)).filter(Boolean))];
  const out = [];
  out.push(`# ${first.task}${first.variant ?? ''} · ${first.model} · ${runs.length} runs`);
  out.push('');
  if (combined) {
    out.push(`- Summary: ${group}, combining ${runs.length} runs started apart (${combined.groups.length} group${combined.groups.length === 1 ? '' : 's'}): ${combined.how}`);
    out.push(`- Runs: ${runs.map((r) => r.meta.run).join(', ')}`);
  } else {
    out.push(`- Group: ${group}`);
  }
  out.push(`- Site: ${[...new Set(runs.map((r) => siteText(r.meta, sites)))].join('; ')}`);
  if (first.taskPath) {
    out.push(`- Task: \`${first.taskPath}\`, revision ${distinct((m) => m.taskRevision).join(', ') || 'none'}, tree ${distinct((m) => m.taskTree && m.taskTree.slice(0, 7)).join(', ') || 'not recorded'}`);
    out.push(`- Base: ${first.tag}${first.baseCommit ? ` (${first.baseCommit.slice(0, 7)}${first.baseTree ? `, tree ${first.baseTree.slice(0, 7)}` : ''})` : ''}; repo commit${distinct((m) => m.repoCommit).length === 1 ? '' : 's'} at prepare ${distinct((m) => m.repoCommit && m.repoCommit.slice(0, 7)).join(', ') || 'not recorded'}`);
  } else {
    out.push(`- Task file: ${first.taskFile}, last modified ${first.taskFileMtime}`);
    out.push(`- Source commit: ${first.commit} (${first.tag})`);
  }
  out.push(`- Model: ${first.model} → ${[...new Set(runs.flatMap((r) => r.meta.runnerModels ?? []))].join(', ') || 'unresolved'}`);
  out.push(`- Effort: task-runner ${efforts.runner.text} · capture ${efforts.capture.text} · judge ${efforts.judge.text}`);
  out.push('');

  out.push('## Totals', '');
  if (efforts.problems.length) {
    out.push(
      `**The scored runs are not all alike in effort: ${efforts.problems.join('; ')}.** The figures below mix them. The table gives each run's effort.`,
      '',
    );
  }
  if (totals.length) {
    const sd = stdev(totals);
    out.push(`- Median: **${num(median(totals))}**`);
    // Before deductions, so a group that lost its points to deductions can be told from one that lost them on the items.
    const items = scored.map((r) => r.score.items_total).filter((v) => typeof v === 'number');
    if (items.length) out.push(`- Median items total, before deductions: ${num(median(items))}`);
    out.push(`- Spread: ${num(Math.max(...totals) - Math.min(...totals))} (max − min: ${num(Math.min(...totals))} to ${num(Math.max(...totals))})`);
    out.push(`- Standard deviation: ${sd === null ? 'n/a (one run)' : num(sd)}${sd === null ? '' : ' (sample, n − 1)'}`);
    out.push(`- Mean: ${num(totals.reduce((a, b) => a + b, 0) / totals.length)}`);
    out.push(`- Runs scored: ${scored.length} of ${runs.length}`);
    if (efforts.runner.mixed) {
      out.push(`- Median by task-runner effort: ${efforts.byRunnerEffort.map((e) => `${e.label} ${e.median} (${e.n} run${e.n === 1 ? '' : 's'})`).join(' · ')}`);
    }
  } else {
    out.push('No run was scored.');
  }
  out.push('');
  const v3 = runs.some((r) => r.score?.format === 'v3');
  if (v3) {
    // A folder-format task's score: the share of positive checks passed, the guards that fired, items unanswered.
    out.push('| Run | Effort | Total | Positive checks passed | Guards fired | Gates failed | Unanswered | Judgings |', '| --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const r of runs) {
      const link = `[${r.meta.run}](${r.meta.run}/RUN.md)`;
      const ran = efforts.runner.labelOf(r);
      const effort = r.meta.effort && r.meta.runnerEfforts?.length && ran !== r.meta.effort ? `${ran} (asked ${r.meta.effort})` : ran;
      const s = r.score;
      if (!scored.includes(r)) {
        out.push(`| ${link} | ${effort} | ${r.meta.status === 'scored' ? 'no score yet' : 'dropped'} | | | | ${(s?.unjudged ?? []).join(', ')} | |`);
        continue;
      }
      const share = typeof s.share_passed === 'number' ? `${Math.round(s.share_passed * 1000) / 10}% (${s.checks_met} of ${s.checks})` : '–';
      const guards = (s.guards_fired ?? []).map((g) => `${g.id} (${num(g.points)})`).join(', ') || 'none';
      const gates = (s.gates ?? []).filter((g) => g.pass === false).map((g) => g.id).join(', ') || '–';
      const judgings = [num(s.total), ...r.rejudged.map((x) => (typeof x?.total === 'number' ? num(x.total) : 'no score'))].join(' · ');
      out.push(`| ${link} | ${effort} | ${num(s.total)} | ${share} | ${guards} | ${gates} | ${(s.unjudged ?? []).join(', ') || '–'} | ${judgings} |`);
    }
    out.push('', 'Judgings: the first judgment, then each rejudgment, in order. The total is the first.', '');
  } else {
  out.push('| Run | Effort | Total | Items | Judged | Gates failed | Deductions | Couldn\'t judge |', '| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const r of runs) {
    const link = `[${r.meta.run}](${r.meta.run}/RUN.md)`;
    // What the task-runner ran at, and what was asked for when that differs.
    const ran = efforts.runner.labelOf(r);
    const effort = r.meta.effort && r.meta.runnerEfforts?.length && ran !== r.meta.effort ? `${ran} (asked ${r.meta.effort})` : ran;
    if (!scored.includes(r)) {
      out.push(`| ${link} | ${effort} | dropped | | | | | |`);
      continue;
    }
    const s = r.score;
    const failed =
      (s.gates ?? [])
        .filter((g) => g.pass === false)
        .map((g) => (checkDeduction(s, g) ? `${g.id} (−${num(checkDeduction(s, g))})` : g.id))
        .join(', ') || '–';
    const cant = (s.items ?? []).filter((i) => i.verdict === 'cant_judge').map((i) => i.id).join(', ') || '–';
    out.push(`| ${link} | ${effort} | ${num(s.total)} | ${itemsOf(s)} | ${num(s.max_judged)} | ${failed} | ${s.deductions_total ? `−${num(s.deductions_total)}` : '–'} | ${cant} |`);
  }
  out.push('');
  }

  out.push('## Dropped runs', '');
  if (dropped.length) for (const r of dropped) out.push(`- ${r.meta.run}: ${r.meta.status === 'scored' ? `no score yet (${(r.score?.unjudged ?? []).length} items without a valid answer); rejudge it` : r.meta.dropReason ?? r.meta.status}`);
  else out.push('None.');
  out.push('');

  // Only for a rubric that asks for flags, and only the runs whose judge reported some.
  const flagged = scored.filter((r) => flagEntries(r.score.flags).length);
  if (flagged.length) {
    out.push('## Flags', '', 'What the rubric asked the judge to report next to the score.', '');
    for (const r of flagged) {
      out.push(`- [${r.meta.run}](${r.meta.run}/RUN.md)`);
      for (const [name, value] of flagEntries(r.score.flags)) out.push(`  - ${name}: ${showFlag(value)}`);
    }
    out.push('');
  }

  if (scored.length) {
    // Items in the order of the first scored run; later runs may add ids.
    const items = [];
    for (const r of scored) {
      for (const item of r.score.items) {
        if (!items.some((i) => i.id === item.id)) items.push({ id: item.id, title: item.title ?? '', max: item.max });
      }
    }
    // Each run's column: its number in the group, or, for runs from several groups, its place here.
    const numbered = combined || scored.some((r) => !r.meta.k) || new Set(scored.map((r) => r.meta.group)).size > 1;
    const short = scored.map((r, i) => (numbered ? `#${i + 1}` : `#${r.meta.k}`));
    out.push('## Per item', '');
    if (numbered) out.push(`Columns: ${scored.map((r, i) => `#${i + 1} ${r.meta.run}`).join(' · ')}.`, '');
    out.push("Points per run. `cj` means the judge couldn't judge the item from the screenshots.", '');
    // A v3 score says met / not met (and a level for a 3-level check), so it is counted by points.
    const tally = v3 ? 'Full / part / none' : 'Full / half / zero';
    out.push(`| Item | | Max | ${short.join(' | ')} | Mean | ${tally} |`);
    out.push(`| --- | --- | --- | ${short.map(() => '---').join(' | ')} | --- | --- |`);
    const cantJudge = (c) => c && (c.verdict === 'cant_judge' || c.verdict === 'cannot_verify');
    for (const item of items) {
      const cells = scored.map((r) => r.score.items.find((i) => i.id === item.id));
      const judged = cells.filter((c) => c && !cantJudge(c));
      const mean = judged.length ? num(judged.reduce((sum, c) => sum + c.points, 0) / judged.length) : '–';
      const count = (v) => cells.filter((c) => c?.verdict === v).length;
      const byPoints = () => {
        const full = judged.filter((c) => c.points >= c.max && c.max > 0).length;
        const none = judged.filter((c) => !(c.points > 0)).length;
        return `${full} / ${judged.length - full - none} / ${none}`;
      };
      out.push(
        `| ${item.id} | ${item.title} | ${num(item.max)} | ${cells.map((c) => (!c ? '' : cantJudge(c) ? 'cj' : num(c.points))).join(' | ')} | ${mean} | ${v3 ? byPoints() : `${count('full')} / ${count('half')} / ${count('zero')}`} |`,
      );
    }
    out.push('');
    const sections = [...new Set(scored.flatMap((r) => (r.score.sections ?? []).map((s) => s.name)))];
    if (sections.length > 1) {
      out.push('## Per section', '');
      out.push(`| Section | Max | ${short.join(' | ')} | Median |`, `| --- | --- | ${short.map(() => '---').join(' | ')} | --- |`);
      for (const name of sections) {
        const cells = scored.map((r) => r.score.sections.find((s) => s.name === name));
        const points = cells.filter(Boolean).map((c) => c.points);
        out.push(`| ${name} | ${num(cells.find(Boolean).max)} | ${cells.map((c) => (c ? num(c.points) : '')).join(' | ')} | ${num(median(points))} |`);
      }
      out.push('');
    }
  }
  return out.join('\n');
}
