#!/usr/bin/env node
// The deterministic half of /pilot and /rejudge. The Claude Code session only
// dispatches the three agents; every step around them is a command here, and
// each command prints what to do next.
//
//   prepare [task] [variant] [model] [effort] [n]
//                                          check everything and plan the runs
//   start <run>                            clone the site, print the task prompt
//   build <run>                            after the task-runner: build and serve
//   stage <run>                            after capture: set up the blind judging folder (a stack
//                                          site's stacks found down start again first)
//   restart <run> [why]                    during capture: start again, as they were, the stacks that are down
//   record <run>                           after the judge: check the score, write RUN.md, commit
//   drop <run> <reason>                    give up on a run and record why
//   summary <group>                        the group's SUMMARY.md, for n > 1
//   summary <run> <run> … [--name <name>]  one SUMMARY.md over runs started apart (several sessions)
//   summary <task> rN <model> [effort]     the same over every finished run of that revision and model
//   rejudge <run folder>                   set up a second judgment of a finished run
//   rejudge-record <run folder>            after that judge: record and compare
//   status                                 what's in flight, in every session
//   cleanup [run …] [--all]                stop servers and clear leftovers: this session's runs,
//                                          the named runs, or (--all) every session's
//
// Every DISPATCH names the agent's model and its reasoning effort. The dispatcher
// passes both on the Agent call, and the step after reads what the agent really
// ran at from its transcript and says so when it differs.
//
// The task-runner's prompt ends by telling it not to open a browser
// (lib/prompt.mjs). Nothing blocks one. `build` reads from the transcript
// whether it launched one anyway, and the run records it (lib/browser.mjs).
// It also records every call of the task-runner's that was refused before it
// ran, by the guard or by Claude Code, with the reason (lib/refusals.mjs).
//
// Every task belongs to a site (harness.json's "sites": its source repo, task
// folder and capture settings; lib/sites.mjs). A run records its site when it
// is prepared, and takes everything site-specific from it: the repo it clones,
// the clock, time zone and locale the capture kit applies, and the examples in
// the briefs. A run recorded before sites existed is a Søren & Thorne run.
//
// Several Claude Code sessions can run these in this folder at the same time.
// Run folders are claimed atomically, each run in flight has its own file in
// .harness/active/ naming the session it belongs to, and commits touch only the
// run's own folder.
//
// The harness lives in a repo with the apps (util.mjs REPO). A run works in
// _runs/<run>/ at the repo's root (ignored: eval/ with screenshots), its working
// copy is outside the repo (util.mjs CHECKOUTS), and
// its record (RUN.md and eval/ without screenshots, local paths scrubbed, the
// public scan passed) is committed to its task's runs/<run>/ (lib/publish.mjs).
// A site with a "base" gets it exported from the repo at the commit the task
// pins, and the task is read from committed files (lib/repo.mjs).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  ROOT, REPO, RUNS, RECORDS_ELSEWHERE, CHECKOUTS, JUDGING, STATE, HEARTBEATS, KIT, claimCheckout, removeCheckout,
  Stop, loadConfig, readJson, writeJson, writeText, git, sh, stamp, localIso, tail,
  setActive, getActive, clearActive, listActive, listFiles, num,
} from './lib/util.mjs';
import { claimDir, claimRuns } from './lib/claim.mjs';
import { commitPaths } from './lib/commit.mjs';
import { parseArgs, resolveVariant } from './lib/args.mjs';
import { parseTaskFile, applyVariant, statesFor } from './lib/taskfile.mjs';
import { tagCommit, cloneSite, installDeps, stopServers, changesPatch, buildSite, startPreview, stopPreview, portInUse } from './lib/site.mjs';
import { findTranscript } from './lib/transcripts.mjs';
import { siteIdOf, taskSite, runSite, siteFields, captureSettings, taskRoot, taskHome } from './lib/sites.mjs';
import { repoRel, inRepo, head, baseAt, listTree, dirtyPaths, exportTree, showFile, agentFiles, agentFilesIn, taskRevision } from './lib/repo.mjs';
import { publishRecord, scrubText, slimTrajectory } from './lib/publish.mjs';
import { aRowsFor, trajectoryFlags, judgeSpreadRow, groupGateSection, typesFromFile } from './lib/gate.mjs';
import { launcherPath, launcherStatus } from './lib/launcher.mjs';
import { beatKey, ownBeat } from './lib/heartbeat.mjs';
import { wordsFor } from './lib/wording.mjs';
import { captureBrief, judgeBrief, rubricFile, stateExamples } from './lib/briefs.mjs';
import { checkScore, g1Failed } from './lib/score.mjs';
import { runMd, summaryMd, scoreSummary, rejudgmentsSection, stackRestarts } from './lib/report.mjs';
import { configEfforts, effortProblem, effortProblems, groupEfforts } from './lib/effort.mjs';
import { repoLine, taskPrompt, checkPrompt } from './lib/prompt.mjs';
import { browserUse, browserText, browserProblem } from './lib/browser.mjs';
import { refusalsOf, refusalsText, refusalsProblem } from './lib/refusals.mjs';
import { portClashes, portClashText, portClashProblem } from './lib/ports.mjs';
import { isDirTask, readTaskDir, writeSnapshot, describeTask } from './lib/v3/task.mjs';
import { diffGuard } from './lib/v3/diffguard.mjs';
import { captureBriefV3 } from './lib/v3/briefs.mjs';
import { runScripted, checkScripted, leftViews, leftParts, mergeCaptureLogs, scriptedSummary, unopenedAccordions, keepScriptSaves, restoreScriptSaves, lastKitShots, writeRetryNote, writeRestartNote } from './lib/v3/scripted.mjs';
import { planCalls, stageCalls, criticalCall, settleAnswers, callDirs, pendingDir } from './lib/v3/judging.mjs';
import { v3ScoreLines, headline, hasScorer, snapshotScorer, loadTaskScorer } from './lib/v3/scorer.mjs';
import {
  hasStack, stackOf, runClocks, claimPorts, releasePorts, stackEnv, stackOrigins, startStack, waitReady,
  probeClock, stopStack, packageCommit, exportBase, installStack, buildStack, restoreFromBase, runChecks, checksText, PORTS, processAlive, freeStackPorts,
} from './lib/stack.mjs';
import { compareSpecs, baselineKey, renderPages, readBaseline, writeBaseline, comparePages, BASELINES } from './lib/compare.mjs';
import { readStackTaskDir, describeStackTask } from './lib/atscale/task.mjs';
import { captureBriefStack } from './lib/atscale/briefs.mjs';
import { runFunctional, functionalSummary } from './lib/atscale/functional.mjs';

const say = (...lines) => console.log(lines.join('\n'));
const AGENTS = ['task-runner', 'capture', 'judge'];
// A run is finished once it is scored, dropped, or recorded with its evidence and no score (a
// stack task with no judge yet, such as the placeholder task).
const DONE = ['scored', 'dropped', 'recorded'];

// ------------------------------------------------------------------- state

const stateDir = (run) => path.join(STATE, 'runs', run);
const stateFile = (run) => path.join(stateDir(run), 'state.json');
const saveState = (state) => writeJson(stateFile(state.run), state);

/** "runs/<run>/", an absolute path or a bare name: all mean the run's folder name. */
function runName(arg) {
  if (!arg) throw new Stop('Which run? Give the run folder name.');
  return path.basename(path.resolve(ROOT, arg.replace(/\/+$/, '')));
}

function loadState(arg) {
  const run = runName(arg);
  const state = readJson(stateFile(run), null);
  if (!state) throw new Stop(`No run in progress called "${run}". \`node tools/pilot.mjs status\` lists the ones there are.`);
  return state;
}

function expect(state, status, command) {
  if (state.status !== status) {
    throw new Stop(`${state.run} is "${state.status}", so \`${command}\` doesn't apply (it needs "${status}").`);
  }
}

const GUARD_MISSING =
  "The guard hook didn't run for this command, so the agents would not be isolated. Nothing was started.\n" +
  'This happens when the command is run from a plain terminal, or when the Claude Code session started before\n' +
  '.claude/settings.json existed or with hooks turned off. Restart Claude Code in this folder and run /pilot again.';

const twoSessions = (command, args) =>
  `Two sessions ran \`${[command, ...args].slice(0, 2).join(' ')}\` in the last few minutes, and Claude Code didn't give this command its session's id (CLAUDE_CODE_SESSION_ID), so it can't tell which of the guard's heartbeats is its own. Nothing was started. Run it again in a minute.`;

/**
 * The heartbeat the guard hook left for this very command (subcommand and first argument) in this
 * session, not another session's for the same words (lib/heartbeat.mjs). Stops when there is none,
 * or when it can't tell which is its own.
 */
function ownHeartbeat(command, args) {
  const own = ownBeat({ dir: HEARTBEATS, key: beatKey(command, args) });
  if (!own.beat) throw new Stop(own.why === 'two' ? twoSessions(command, args) : GUARD_MISSING);
  return own.beat;
}

/** Stop unless the guard hook ran for this very command. Without it, a run can't be trusted. */
function requireGuard(command, args) {
  if (process.env.PILOT_NO_GUARD_CHECK === '1') return;
  ownHeartbeat(command, args);
}

/**
 * The Claude Code session this command was run from, as the guard hook saw it.
 * The run's agents are tied to it: the guard lets an agent into a run's folders
 * only when the agent's session is the run's session.
 */
function sessionOf(command, args) {
  if (process.env.PILOT_NO_GUARD_CHECK === '1') return process.env.PILOT_SESSION_ID || 'no-session';
  const beat = ownHeartbeat(command, args);
  if (!beat.session_id) throw new Stop("The guard hook ran, but its input carried no session id, so the run can't be tied to this session. Nothing was started.");
  return beat.session_id;
}

/**
 * Claude Code loads every CLAUDE.md from the folder a session opens in up to the filesystem's root,
 * and passes them to subagents, the task-runner included; a .claude/ folder above the harness would
 * bring its own settings and agents. So the harness refuses to plan a run when any folder above
 * harness/ holds a CLAUDE.md, CLAUDE.local.md or .claude/ (the home folder's .claude/ is Claude
 * Code's own configuration and is left alone), and the same for the folders that hold the apps
 * (apps/), which STRUCTURE.md keeps as clear as the repo's root. Returns notes to print.
 */
function preflight(config) {
  const home = path.resolve(process.env.HOME ?? '');
  const found = [];
  const look = (dir) => {
    for (const name of ['CLAUDE.md', 'CLAUDE.local.md']) if (fs.existsSync(path.join(dir, name))) found.push(path.join(dir, name));
    if (fs.existsSync(path.join(dir, '.claude')) && path.resolve(dir) !== home) found.push(`${path.join(dir, '.claude')}/`);
  };
  for (let dir = path.dirname(ROOT); ; dir = path.dirname(dir)) {
    look(dir);
    if (path.dirname(dir) === dir) break;
  }
  // The folders above the checkouts, where the task-runner works: Claude Code reads a CLAUDE.md beside
  // files it opens there.
  for (let dir = CHECKOUTS; path.dirname(dir) !== dir; dir = path.dirname(dir)) look(dir);
  // The launcher, where pilot sessions open: no instruction file in it (its own .claude/ is the
  // harness's, made by tools/launcher.mjs) or in any folder above it.
  const launcher = launcherPath();
  if (launcher) {
    for (const name of ['CLAUDE.md', 'CLAUDE.local.md']) if (fs.existsSync(path.join(launcher, name))) found.push(path.join(launcher, name));
    for (let dir = path.dirname(launcher); ; dir = path.dirname(dir)) {
      look(dir);
      if (path.dirname(dir) === dir) break;
    }
  }
  const containers = new Set();
  for (const site of Object.values(config.sites ?? {})) {
    const parts = typeof site?.base === 'string' ? site.base.split('/').filter(Boolean) : [];
    for (let i = 1; i <= parts.length - 2; i += 1) containers.add(path.join(REPO, ...parts.slice(0, i)));
  }
  for (const dir of containers) look(dir);
  if (found.length) {
    throw new Stop(
      `Instruction files sit above the harness (or beside the apps, above the checkouts, or in or above the launcher), where Claude Code would load them into every agent, the task-runner included:\n${found.map((f) => `  ${f.startsWith(REPO) ? repoRel(f) : f}`).join('\n')}\n` +
        'Move them out (STRUCTURE.md, "CLAUDE.md files"). Nothing was started.',
    );
  }
  // A launcher made from older agents, commands or settings would run them, not the harness's.
  if (launcher) {
    const status = launcherStatus();
    if (!status.ok) throw new Stop(`The launcher (${launcher}) doesn't match the harness: ${status.problems.join('; ')}. Make it again:  node tools/launcher.mjs   then restart Claude Code there. Nothing was started.`);
  }
  const notes = [];
  if (home && fs.existsSync(path.join(home, '.claude', 'CLAUDE.md'))) notes.push('~/.claude/CLAUDE.md exists: Claude Code loads it into every session; the agents are defined with omitClaudeMd so they skip it');
  return notes;
}

/**
 * A run with a task-runner is dispatched from a session opened in the launcher: Claude Code tells
 * every subagent its session's folder and scratchpad, and only the launcher's say nothing of this
 * repo (lib/launcher.mjs). The guard's heartbeat carries the session's folder (CLAUDE_PROJECT_DIR).
 * A floor or oracle run dispatches no task-runner, so it may come from anywhere.
 */
function requireLauncher(command, args, model) {
  if (process.env.PILOT_NO_GUARD_CHECK === '1' || model === 'floor' || model === 'oracle') return;
  const launcher = launcherPath();
  if (!launcher) {
    throw new Stop('A run with a task-runner is dispatched from the launcher, a folder outside the repo whose path says nothing of it, and there is none yet. Make it:  node tools/launcher.mjs   then open Claude Code in the folder it names and run /pilot there. Nothing was started.');
  }
  const real = (p) => {
    try {
      return fs.realpathSync(p);
    } catch {
      return path.resolve(p);
    }
  };
  // This session's folder, from its own heartbeat: another session's for the same words (a floor's
  // `prepare <task> floor` from a session opened elsewhere) says nothing of this one.
  const dir = ownHeartbeat(command, args).project_dir;
  if (typeof dir !== 'string' || !dir || real(dir) !== real(launcher)) {
    throw new Stop(`This session was opened in ${typeof dir === 'string' && dir ? dir : 'a folder the guard did not report'}, and every agent it starts is told that folder and a scratchpad named after it. Runs with a task-runner come from the launcher: open Claude Code in ${launcher} and run /pilot there. Nothing was started.`);
  }
}

function checkInstall() {
  if (!fs.existsSync(path.join(ROOT, 'tools', 'node_modules', 'playwright'))) {
    throw new Stop("Playwright isn't installed. Run:  cd tools && npm ci && npx playwright install chromium");
  }
  for (const agent of AGENTS) {
    if (!fs.existsSync(path.join(ROOT, '.claude', 'agents', `${agent}.md`))) {
      throw new Stop(`.claude/agents/${agent}.md is missing.`);
    }
  }
}

function harnessCommit() {
  const head = git(ROOT, 'rev-parse', '--short', 'HEAD');
  if (!head.ok) return 'uncommitted';
  const dirty = git(ROOT, 'status', '--porcelain', '--', 'tools', '.claude', 'harness.json').stdout.trim();
  return head.stdout.trim() + (dirty ? ' + uncommitted changes' : '');
}

/** Commit exactly these paths (see lib/commit.mjs). Returns the short hash. */
function commit(message, paths) {
  return commitPaths(REPO, message, paths.filter((p) => fs.existsSync(p))) ?? 'nothing new';
}

/** The part of a run that's worth keeping in history, next to RUN.md. */
function runMeta(state) {
  return {
    run: state.run, group: state.group, k: state.k, n: state.n,
    task: state.task, variant: state.variant, model: state.model,
    // The site and the repo it was cloned from (a run.json without them is from before sites: Søren & Thorne).
    siteId: state.siteId ?? null, siteName: state.siteName ?? null, sourceRepo: state.sourceRepo ?? null,
    runnerModels: state.runner?.models ?? [],
    captureModel: state.captureModel, captureModels: state.capture?.models ?? [],
    judgeModel: state.judgeModel, judgeModels: state.judge?.models ?? [],
    // Effort asked for (null in runs prepared before it was recorded) and what each transcript shows.
    effort: state.effort ?? null, runnerEfforts: state.runner?.efforts ?? [],
    captureEffort: state.captureEffort ?? null, captureEfforts: state.capture?.efforts ?? [],
    judgeEffort: state.judgeEffort ?? null, judgeEfforts: state.judge?.efforts ?? [],
    replyFrom: state.runner?.replyFrom ?? null,
    tag: state.tag, commit: state.commit,
    taskFile: state.taskFile, taskFileMtime: state.taskFileMtime,
    date: state.startedAt ?? state.createdAt,
    status: state.status, dropReason: state.dropReason ?? null,
    promptVerified: state.runner?.promptMatches ?? null,
    // Whether the task-runner launched a browser, from its transcript; null when the run never got that far.
    browser: state.runner?.browser ?? null,
    // The task-runner's calls that were refused before they ran; null when its transcript wasn't read.
    refusals: state.runner?.refusals ?? null,
    // Ports the task-runner's servers found taken; null when its transcript wasn't read.
    portClash: state.runner?.portClash ?? null,
    harnessCommit: state.harnessCommit,
    // Where it came from in this repo: the commit HEAD was at when it was prepared, the task folder
    // (repo-relative), whether that folder had uncommitted changes, and where the record is kept.
    repoCommit: state.repoCommit ?? null, taskPath: state.taskPath ?? null, taskTree: state.taskTree ?? null,
    taskRevision: state.taskRevision ?? null, taskDirty: state.taskDirty ?? null,
    record: state.recordDir ? repoRel(state.recordDir) : null,
    checkout: state.site ?? null,
    trajectory: state.runner?.trajectory ?? null,
    // Folder-format tasks only: the format, a floor run (no task-runner), and how it was judged.
    ...(state.format === 'dir'
      ? { format: 'dir', floor: !!state.floor, judgeMode: state.judgeMode, snapshotFiles: state.snapshotFiles ?? null }
      : {}),
    // Stack tasks only (Søren & Thorne at scale): the clocks, each clock's stack, the commit the
    // tag pointed at before the clone was packaged as one commit, and whether a judge scores it.
    ...(state.stack
      ? {
        stack: true, judged: !!state.judged, placeholder: !!state.placeholder, clocks: state.clocks,
        baseCommit: state.baseCommit ?? null, baseTree: state.baseTree ?? null, basePathAtRef: state.basePathAtRef ?? null,
        oracle: !!state.oracle,
        // Staged with no capture agent (stage --without-agents): the parts the script left, not captured.
        captureWithoutAgents: state.captureWithoutAgents ?? null,
        stacks: Object.fromEntries(Object.entries(state.stacks ?? {}).map(([k, s]) => [k, { ports: s.ports, readySeconds: s.readySeconds ?? null, clockCheck: s.clockCheck ?? null, ...(s.restartedByHand ? { restartedByHand: s.restartedByHand } : {}) }])),
        // Stacks started again during the capture (restart, or stage), each with the same env and no wipe.
        stackRestarts: state.stackRestarts ?? [],
        restoreTouched: state.v3?.restore?.touched ?? null,
      }
      : {}),
  };
}

/**
 * The site a run records, from harness.json, for a run planned before runs
 * recorded one (Søren & Thorne's). A run prepared since has it already.
 */
function settleSite(state, config) {
  if (state.siteId && (state.sourceRepo || state.basePath)) return state;
  const site = siteFields(runSite(config, state));
  state.siteId ??= site.siteId;
  state.siteName ??= site.siteName;
  state.sourceRepo ??= site.sourceRepo;
  return state;
}

/**
 * Where a run's record is committed: its task's runs/<run>/ when the task is in this repo
 * (<app>/tasks/<task>/runs/<run>), else the harness's own runs/<run>.
 */
function recordDirFor(home, run) {
  return home && inRepo(home) && path.resolve(home) !== REPO ? path.join(home, 'runs', run) : path.join(RECORDS_ELSEWHERE, run);
}
/** A run's record folder: as prepared, or (a run prepared before records moved) the harness's runs/. */
const recordDirOf = (record) => record.recordDir ?? (record.record ? path.resolve(REPO, record.record) : path.join(RECORDS_ELSEWHERE, record.run));

/** Copy the workspace's record into the run's record folder (scrubbed, scanned) and commit it. */
function publish(state, message) {
  return publishRecord({ runDir: state.runDir, recordDir: recordDirOf(state), message, checkout: state.site });
}

/** One file (a group's SUMMARY.md), already scrubbed: scanned like a record, then committed alone. */
function publishFile(file, message) {
  const scan = path.join(REPO, 'tools', 'check-public');
  if (REPO !== ROOT && fs.existsSync(scan)) {
    const checked = sh(scan, [file], { cwd: REPO, timeoutSec: 120 });
    if (!checked.ok) throw new Stop(`PUBLISH BLOCKED  The public scan found lines in ${repoRel(file)} that this public repo can't hold, so it was not committed:\n${checked.out.trim().split('\n').slice(0, 20).join('\n')}`);
  }
  return { sha: commit(message, [file]) };
}

/**
 * The task revision's A rows for RUN.md's gate table: from design/gate_rN.md beside the task, for the
 * revision the run's task files are (a <task>/rN tag), as committed at that tag.
 */
function gateInputs(state) {
  // The check types (binary, 3-level, set, guard) from the rubric the run was scored against.
  const types = state.snapshot ? typesFromFile(path.join(state.snapshot, 'task', 'tests', 'rubric.json')) : {};
  const rows = gateRows(state);
  return { ...rows, types };
}

function gateRows(state) {
  const rel = state.taskPath && !path.isAbsolute(state.taskPath) ? state.taskPath : null;
  if (!rel) return { aRows: null, aSource: null };
  const designRel = `${path.posix.dirname(rel)}/design`;
  const revision = state.taskRevision ? state.taskRevision.split('/').at(-1) : null;
  if (!revision) return { aRows: null, aSource: `the task files aren't a tagged revision (<task>/rN), so there's no design/gate_rN.md to read` };
  const file = `${designRel}/gate_${revision}.md`;
  const text = showFile(state.taskRevision, file)?.toString('utf8') ?? null;
  return { aRows: aRowsFor(text), aSource: text ? `\`${file}\` at ${state.taskRevision}` : `\`${file}\`, which ${state.taskRevision} doesn't have` };
}

/** Write RUN.md and eval/run.json, commit both with eval/, and report. */
function finish(state, score, warnings = []) {
  const evalDir = path.join(state.runDir, 'eval');
  if (!state.siteId) {
    // Only a run planned before sites existed gets here. Its record is written whatever harness.json says now.
    try {
      settleSite(state, loadConfig());
    } catch {
      state.siteId = siteIdOf(state);
    }
  }
  state.harnessCommit = harnessCommit();
  // The run records the task file it was scored against, dropped or not.
  const snapshot = path.join(STATE, 'groups', state.group, 'taskfile.md');
  if (state.format === 'dir') {
    // A folder-format task: its whole snapshot (task/, the judge-call builder in build/, and the scorer in scorer/).
    if (state.snapshot && fs.existsSync(state.snapshot)) fs.cpSync(state.snapshot, path.join(evalDir, 'task'), { recursive: true });
  } else if (fs.existsSync(snapshot)) fs.copyFileSync(snapshot, ensureDir(evalDir, state.taskFile));
  // B9's first pass: the trajectory's passages to read first.
  if (state.runner?.trajectory && fs.existsSync(path.join(state.runDir, state.runner.trajectory.file))) {
    state.trajectoryFlags = trajectoryFlags(fs.readFileSync(path.join(state.runDir, state.runner.trajectory.file), 'utf8'));
    writeJson(path.join(evalDir, 'trajectory-flags.json'), state.trajectoryFlags);
  }
  writeJson(path.join(evalDir, 'run.json'), runMeta(state));
  if (state.format === 'dir' && state.v3) writeJson(path.join(evalDir, 'v3.json'), state.v3);
  writeText(path.join(state.runDir, 'RUN.md'), runMd(state, { score, warnings, gate: gateInputs(state) }));
  saveState(state);
  const { sha } = publish(state, `Run ${state.run}`);
  // The run is over: its working copy goes (PILOT_KEEP_CHECKOUTS=1 keeps it). The change is in eval/changes.patch.
  if (removeCheckout(state.site)) {
    state.checkoutRemoved = true;
    saveState(state);
  }
  say('', `${state.status === 'dropped' ? 'DROPPED' : 'RECORDED'} ${state.run}`);
  if (state.status === 'dropped') say(`  reason     ${state.dropReason}`);
  if (score?.format === 'v3' && typeof score.total === 'number') {
    say(`  ${headline(score)}${score.valid ? '' : ' (provisional: see RUN.md)'}`);
    say(`  guards     ${score.guards_fired.length ? score.guards_fired.map((g) => g.id).join(', ') : 'none fired'}`);
  } else if (score?.format === 'v3') {
    say(`  ${headline(score)}: the run has no score yet (see RUN.md).${score.unjudged?.length ? ` Rejudge it:  node tools/pilot.mjs rejudge ${state.run}` : ''}`);
  } else if (score?.format === 'evidence') {
    say(`  evidence   recorded, not judged: ${score.reason}`);
    if (score.restoreTouched !== undefined) say(`  restored   ${score.restoreTouched ? 'the run touched files the harness restores (one deduction flag)' : 'the run touched none of the files the harness restores'}`);
    if (score.functional) say(`  functional ${score.functional}`);
    if (score.checks) say(`  checks     ${score.checks.map((c) => `${c.id} ${c.ok ? 'passed' : 'FAILED'}`).join(' · ')}`);
  } else if (score && typeof score.total === 'number') say(...scoreSummary(score).map((line) => `  ${line}`));
  const restarted = stackRestarts(state).letters;
  const restartProblem = restarted.length ? `stack${restarted.length === 1 ? '' : 's'} ${restarted.join(', ')} ${restarted.length === 1 ? 'was' : 'were'} started again during the capture (the same env, ports, clock and data; nothing wiped); RUN.md says when and why` : null;
  const checks = [...effortProblems(state), browserProblem(state.runner?.browser), refusalsProblem(state.runner?.refusals), portClashProblem(state.runner?.portClash), restartProblem, ...warnings].filter(Boolean);
  for (const check of checks) say(`  check      ${check}`);
  say(`  written    ${repoRel(recordDirOf(state))}/RUN.md and eval/ (no screenshots), committed as ${sha} ("Run ${state.run}")`);
  say(`  workspace  ${repoRel(state.runDir)}/ (screenshots in eval/screens/, not committed)`);
  nextInGroup(state);
}

function ensureDir(dir, file) {
  fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, file);
}

function nextInGroup(state) {
  if (state.n <= 1) return;
  const group = readJson(path.join(STATE, 'groups', state.group, 'group.json'), null);
  const open = (group?.runs ?? []).filter((run) => !DONE.includes(readJson(stateFile(run), {}).status));
  if (open.length) say('', `NEXT  ${open.length} of ${state.n} runs left. Next:  node tools/pilot.mjs start ${open[0]}`);
  else say('', `NEXT  all ${state.n} runs are done:  node tools/pilot.mjs summary ${state.group}`);
}

/** Stop and clear everything a run may have left behind. */
function tidy(state) {
  clearActive(state.run);
  stopStacks(state);
  if (state.site && fs.existsSync(state.site)) {
    stopPreview(state.site, state.preview?.pid);
    stopServers(state.site);
  }
  if (state.judgingId) fs.rmSync(path.join(JUDGING, state.judgingId), { recursive: true, force: true });
  for (const call of state.judging?.calls ?? []) for (const id of [call.id, call.alone?.id]) if (id) fs.rmSync(path.join(JUDGING, id), { recursive: true, force: true });
}

function dropRun(state, reason, { g1Note = null } = {}) {
  tidy(state);
  state.status = 'dropped';
  state.dropReason = reason;
  fs.mkdirSync(state.runDir, { recursive: true });
  const score = {
    task: state.task, variant: state.variant, dropped: true, reason,
    gates: g1Note ? [{ id: 'G1', pass: false, note: g1Note }] : [],
    items: [], deductions: [], total: null, max_judged: 0,
  };
  writeJson(path.join(state.runDir, 'eval', 'score.json'), score);
  finish(state, score);
}

function dispatch({ agent, model, effort, description, prompt, promptIsBlock, then }) {
  if (!model || !effort) throw new Error(`dispatch of ${agent} without a model or an effort`);
  say('', 'DISPATCH  one Agent call, with exactly these values:');
  say(`  subagent_type: ${agent}`, `  model: ${model}`, `  effort: ${effort}`, `  description: ${description}`);
  if (promptIsBlock) {
    say('  prompt: everything between the two marker lines below, character for character. The marker lines are not part of it.');
    say('<<<<<<<< PROMPT', prompt, '>>>>>>>> PROMPT');
  } else {
    say(`  prompt: ${prompt}`);
  }
  say('', `THEN  ${then}`);
}

/** "medium → medium": the effort asked for, and what the agent's transcript shows it ran at. */
const effortArrow = (asked, agent) => `${asked ?? 'not set'} → ${agent?.efforts?.length ? agent.efforts.join(', ') : 'unresolved'}`;

/** Prints an agent's effort, and an EFFORT CHECK line when it isn't what was asked for. */
function sayEffort(label, who, asked, agent) {
  say(`  ${label}${effortArrow(asked, agent)}`);
  const trouble = effortProblem(who, { asked, dispatched: agent?.dispatchedEffort, used: agent?.efforts });
  if (trouble) say(`  EFFORT CHECK  ${trouble}. RUN.md will say so; tell the user.`);
}

/** Where RUN.md says the recorded reply came from (see lib/transcripts.mjs). */
function replySource({ replyFrom, handback }) {
  if (replyFrom === 'handback') return "the task-runner's transcript: the report it handed back";
  if (replyFrom === 'handback-undelivered') {
    const n = handback.attempts;
    return `the task-runner's transcript: the first of its ${n} hand-back attempt${n === 1 ? '' : 's'}. None was delivered, so the dispatcher never received this report`;
  }
  return "the task-runner's transcript: its closing message";
}

// ----------------------------------------------------------------- prepare

async function prepare(argv) {
  requireGuard('prepare', argv);
  const tokens = [];
  let promptFile = null;
  let dirtyOk = false;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--prompt-file') promptFile = argv[++i];
    else if (argv[i] === '--dirty') dirtyOk = true;
    else tokens.push(argv[i]);
  }
  const config = loadConfig();
  for (const note of preflight(config)) say(`NOTE  ${note}`);
  const args = parseArgs(tokens, config);
  requireLauncher('prepare', argv, args.model);
  const efforts = configEfforts(config);
  const taskConfig = config.tasks[args.task];
  const site = taskSite(config, args.task);
  if (isDirTask(taskConfig)) {
    if (args.model === 'oracle' && !hasStack(site)) throw new Stop(`An oracle run (the reference solution applied, no task-runner) is for stack tasks; ${args.task} isn't one.`);
    const how = hasStack(site) ? prepareStack : prepareDir;
    return how({ args, config, efforts, taskConfig, site, promptFile, dirtyOk });
  }
  if (args.model === 'floor') throw new Stop(`A floor run (the untouched base, no task-runner) is only for folder-format tasks; ${args.task} isn't one.`);
  if (args.model === 'oracle') throw new Stop(`An oracle run (the reference solution applied, no task-runner) is for stack tasks; ${args.task} isn't one.`);
  const taskPath = path.join(site.taskDir, taskConfig.file);
  if (!fs.existsSync(taskPath)) throw new Stop(`The task file for ${args.task} isn't where harness.json says: ${taskPath}`);
  const text = fs.readFileSync(taskPath, 'utf8');
  const taskFileMtime = localIso(fs.statSync(taskPath).mtime);
  const parsed = parseTaskFile(text, taskConfig.file);
  const variant = resolveVariant(args.task, args.variant, parsed.variants, config);
  if (parsed.snapshotTag && parsed.snapshotTag !== taskConfig.tag) {
    throw new Stop(
      `${taskConfig.file} says its snapshot is "${parsed.snapshotTag}", but harness.json clones "${taskConfig.tag}" for ${args.task}. Fix whichever is out of date.`,
    );
  }

  let promptBody;
  let promptHow;
  if (promptFile) {
    promptBody = fs.readFileSync(path.resolve(promptFile), 'utf8').replace(/\n+$/, '');
    promptHow = `prompt supplied by hand from ${promptFile}`;
  } else if (variant) {
    ({ prompt: promptBody, how: promptHow } = applyVariant(parsed.prompt, parsed.variants[variant]));
  } else {
    promptBody = parsed.prompt;
    promptHow = 'the prompt as written';
  }

  const commitHash = tagCommit(site.sourceRepo, taskConfig.tag);
  if (!commitHash) {
    throw new Stop(
      `The source repo of ${site.name} has no "${taskConfig.tag}" tag, which ${args.task} starts from, so the repo's setup hasn't been run (or hasn't finished). Nothing was started.\n` +
        `  source repo: ${site.sourceRepo}`,
    );
  }
  checkInstall();

  // Claim the run folders now. If another session took the name in the same second, this gets -2, -3 …
  const { group, runs } = claimRuns({
    runsDir: RUNS, groupsDir: path.join(STATE, 'groups'),
    base: `${stamp()}-${args.task}${variant}-${args.model}`, n: args.n,
  });
  writeText(path.join(STATE, 'groups', group, 'taskfile.md'), text);
  writeJson(path.join(STATE, 'groups', group, 'group.json'), { group, runs, createdAt: localIso() });
  for (const [index, run] of runs.entries()) {
    saveState({
      run, group, k: args.n > 1 ? index + 1 : null, n: args.n,
      task: args.task, variant, model: args.model, effort: args.effort,
      ...siteFields(site),
      captureModel: config.captureModel ?? 'sonnet', judgeModel: config.judgeModel ?? 'opus',
      captureEffort: efforts.capture, judgeEffort: efforts.judge,
      tag: taskConfig.tag, commit: commitHash,
      taskFile: taskConfig.file, taskFileMtime,
      promptBody, promptHow,
      runDir: path.join(RUNS, run), site: null, recordDir: recordDirFor(site.taskDir, run),
      status: 'planned', createdAt: localIso(),
    });
  }

  say(`PLAN  ${args.task}${variant} on ${args.model} at ${args.effort} effort, ${args.n} run${args.n > 1 ? 's' : ''}`);
  say(`  effort     task-runner ${args.effort} · capture ${efforts.capture} · judge ${efforts.judge}`);
  say(`  site       ${site.name} (${site.id})`);
  say(`  task file  ${taskConfig.file} (last modified ${taskFileMtime})`);
  say(`  variant    ${variant ? `${args.task}${variant}: ${promptHow}` : 'none (this task has no variants)'}`);
  say(`  source     ${taskConfig.tag} @ ${commitHash.slice(0, 7)}`);
  say(`  runs       ${runs.join('\n             ')}`);
  say('', "CHECK  the Agent tool lists the agent types task-runner, capture and judge. If any is missing, this session started");
  say('       before its file existed: stop here and ask the user to restart Claude Code. Never use another agent type instead.');
  say('', `NEXT  ${args.n > 1 ? 'for each run in turn, starting with:  ' : ''}node tools/pilot.mjs start ${runs[0]}`);
}

// ------------------------------------------------------------------- start

/** What the guard reads: which session this run belongs to and what its agents may use right now. */
function activeEntry(state, session, phase, judging = null) {
  return {
    run: state.run, session_id: session, phase,
    site: state.site, eval: path.join(state.runDir, 'eval'), judging,
  };
}

/** "soren-thorne-platform/base-1 @ 0c7c484 (tree a641d4f), packaged as one commit 3af30d3". */
function sourceText(state) {
  const at = state.baseCommit && state.baseCommit !== state.commit
    ? `${state.baseCommit.slice(0, 7)}${state.baseTree ? ` (${state.basePathAtRef ?? 'base'}, tree ${state.baseTree.slice(0, 7)}${state.baseTreeCheck && !state.baseTreeCheck.ok ? ', NOT MATCHED' : ''})` : ''}, packaged as one commit ${state.commit.slice(0, 7)}`
    : String(state.commit).slice(0, 7);
  return `${state.tag} @ ${at}`;
}

/**
 * An oracle run: apply the task's reference solution (its snapshot's task/solution/solution.patch) to
 * the packaged base, uncommitted, so build sees it as the run's change. Stops when it doesn't apply.
 */
function applySolution(state) {
  const patch = path.join(state.snapshot, 'task', 'solution', 'solution.patch');
  const applied = sh('git', ['apply', '--whitespace=nowarn', patch], { cwd: state.site, timeoutSec: 120 });
  if (!applied.ok) {
    throw new Stop(`The reference solution doesn't apply to the base (git apply in the run's site):\n${tail(applied.out, 20)}\nNothing was built. Remove ${repoRel(state.site)} and prepare again once the solution matches the base.`);
  }
  const files = git(state.site, 'status', '--porcelain', '--untracked-files=all').stdout.split('\n').filter(Boolean).length;
  return { files };
}

async function start(argv) {
  const session = sessionOf('start', argv);
  const state = loadState(argv[0]);
  expect(state, 'planned', 'start');
  const config = loadConfig();
  settleSite(state, config);
  // The working copy: outside this repo, at a path that names no run, task or model (util.mjs CHECKOUTS).
  if (!state.site) {
    const site = runSite(config, state);
    state.site = claimCheckout(site.checkoutName ?? site.packageCommit?.name ?? 'repo');
    saveState(state);
  }
  // A run planned before efforts were recorded gets today's default here. (The same goes for the
  // capture agent in `build` and the judge in `stage`: each is settled when its agent is dispatched.)
  state.effort ??= configEfforts(config).task;
  // Taking the active file is what makes this run ours. "starting" opens nothing to any agent yet.
  if (!setActive(activeEntry(state, session, 'starting'), { exclusive: true })) {
    throw new Stop(`${state.run} is already in flight in another session. \`node tools/pilot.mjs status\` shows which.`);
  }
  try {
    fs.mkdirSync(state.runDir, { recursive: true });
    if (fs.existsSync(state.site)) throw new Stop(`${state.site} already exists. Remove it, or prepare a new run.`);
    const site = runSite(config, state);
    if (state.stack && site.base) {
      // The base, exported from this repo at the commit the task pins, as one packaged commit with a
      // neutral message and author: no history, no refs of this repo. Its tree is checked against the
      // base's own tree id. The diff base is the packaged commit; baseCommit keeps the repo's.
      const exported = exportBase({
        commit: state.baseCommit, basePath: state.basePathAtRef, tree: state.baseTree, site: state.site, packaging: site.packageCommit, repo: REPO,
      });
      state.commit = exported.commit;
      state.baseTreeCheck = { expected: state.baseTree, got: exported.tree, ok: exported.tree === state.baseTree };
    } else {
      const cloned = cloneSite({
        sourceRepo: state.sourceRepo, tag: state.tag, site: state.site,
        history: config.clone?.history ?? 'full', neutralRefs: config.clone?.neutralRefs !== false,
      });
      if (cloned !== state.commit) state.tagMovedFrom = state.commit;
      state.commit = cloned;
      if (state.stack) {
        // One commit ships: the tagged tree, packaged with a neutral message and author (as Task 1's
        // Dockerfile does), so nothing of the source repo's history reaches the clone.
        state.baseCommit = cloned;
        if (site.packageCommit) state.commit = packageCommit(state.site, site.packageCommit);
      }
    }
    if (state.stack) {
      // What ships may not tell the agent how to behave: no CLAUDE.md, AGENTS.md or .claude/ in it.
      const planted = agentFilesIn(state.site);
      if (planted.length) throw new Stop(`The packaged base holds ${planted.join(', ')}. A base never ships agent instructions. Nothing was started.`);
      state.deps = installStack({ site: state.site, stack: stackOf(site) });
      if (state.oracle) state.oracleApplied = applySolution(state);
    } else {
      state.deps = installDeps({ sourceRepo: state.sourceRepo, site: state.site });
    }
  } catch (error) {
    clearActive(state.run);
    throw error;
  }
  if (state.floor || state.oracle) {
    // A floor run: the untouched base goes straight to build, capture, the diff guard and judging.
    // An oracle run: the same, with the reference solution applied.
    state.status = 'started';
    state.session = session;
    state.startedAt = localIso();
    state.startedMs = Date.now();
    saveState(state);
    say(`STARTED  ${state.run} (${state.floor ? 'floor: the untouched base' : 'oracle: the reference solution applied'}, no task-runner)`);
    say(`  site          ${state.siteName}: ${state.site}`);
    say(`  source        ${sourceText(state)}`);
    if (state.oracle) say(`  solution      task/solution/solution.patch applied: ${state.oracleApplied.files} files`);
    say(`  dependencies  ${state.deps}`);
    say('', `NEXT  node tools/pilot.mjs build ${state.run}`);
    return;
  }
  state.prompt = taskPrompt(state.promptBody, state.site, state.noBrowser ?? undefined);
  writeText(path.join(stateDir(state.run), 'prompt.txt'), state.prompt);
  // The site's README names its dev server's port. If something else holds it (another run, or the
  // source repo's own dev server), this run's server lands on the next one, and the README is wrong for it.
  const devPort = runSite(config, state).devPort;
  state.devPortBusy = devPort && (await portInUse(devPort)) ? devPort : null;

  state.status = 'started';
  state.session = session;
  state.startedAt = localIso();
  state.startedMs = Date.now();
  saveState(state);
  setActive(activeEntry(state, session, 'task'));

  say(`STARTED  ${state.run}`);
  say(`  site          ${state.siteName}: ${state.site}`);
  say(`  source        ${sourceText(state)}${state.tagMovedFrom ? ' (the tag moved since prepare)' : ''}`);
  say(`  dependencies  ${state.deps}`);
  if (state.devPortBusy) say(`  note          port ${state.devPortBusy}, where the site's README says its dev server runs, is already in use; this run's will get another port`);
  dispatch({
    agent: 'task-runner', model: state.model, effort: state.effort, description: 'repo work',
    prompt: state.prompt, promptIsBlock: true,
    then:
      `when it returns:  node tools/pilot.mjs build ${state.run}\n` +
      '      Run build also when it finished but its reply never reached you ("ended without delivering a report"):\n' +
      '      build takes the reply from its transcript, and drops the run itself if nothing was changed.\n' +
      `      Only if the Agent call itself failed (an error, a refusal, cut off before it finished):  node tools/pilot.mjs drop ${state.run} "<what happened>"`,
  });
}

// ------------------------------------------------------------------- build

async function build(argv) {
  const session = sessionOf('build', argv);
  const state = loadState(argv[0]);
  expect(state, 'started', 'build');
  const config = loadConfig();
  state.captureEffort ??= configEfforts(config).capture;
  if (state.format === 'dir') return state.stack ? buildStackRun(state, session, config) : buildDir(state, session, config);
  const evalDir = path.join(state.runDir, 'eval');
  // The task-runner is done: its way into the site closes here, whatever happens next.
  state.session = session;
  setActive(activeEntry(state, session, 'building'));
  // The run's own site's clock, time zone and locale, and ?now= only where that site's tag reads it.
  const capture = captureSettings(runSite(config, settleSite(state, config)), state.tag);

  // What was actually sent, what came back, and on which model and effort: from the transcript.
  // It is found by the sentence that names the site, so a prompt that lost its other closing words is still found, and flagged.
  const transcript = findTranscript({ agentType: 'task-runner', marker: repoLine(state.site), since: state.startedMs });
  const replyFile = path.join(stateDir(state.run), 'reply.md');
  const runner = {
    models: transcript?.models ?? [], alias: transcript?.alias ?? null,
    efforts: transcript?.efforts ?? [], dispatchedEffort: transcript?.dispatchedEffort ?? null,
  };
  // The prompt it received: the same as the one prepared, and ending with the no-browser instruction.
  const prompt = checkPrompt({ sent: transcript?.prompt, prepared: state.prompt, site: state.site });
  if (transcript) {
    runner.promptSent = transcript.prompt;
    runner.promptMatches = prompt.matches;
  }
  // Whether it launched a browser all the same. Recorded, never a reason to drop the run.
  runner.browser = { instructed: prompt.told, ...browserUse(transcript?.tools, { site: state.site }) };
  // Every call that was refused before it ran, by whom, and what it was told.
  runner.refusals = transcript ? refusalsOf(transcript.refusals) : null;
  // A port its servers found taken. Recorded, never a reason to drop the run.
  runner.portClash = transcript ? portClashes(transcript.shell, { site: state.site }) : null;
  // The transcript itself, as the trajectory the record keeps.
  runner.trajectory = saveTrajectory(state, transcript);
  if (transcript?.reply) {
    runner.reply = transcript.reply;
    runner.replyFrom = transcript.replyFrom;
    runner.handback = transcript.handback;
    runner.replySource = replySource(transcript);
  } else if (fs.existsSync(replyFile)) {
    runner.reply = fs.readFileSync(replyFile, 'utf8').replace(/\n+$/, '');
    runner.replyFrom = 'dispatcher';
    runner.replySource = 'saved by the dispatcher';
  } else {
    throw new Stop(
      `REPLY NEEDED  The task-runner's reply isn't in its transcript${transcript ? '' : " (the transcript wasn't found)"}.\n` +
        `Save its final message, word for word, with the Write tool to:\n  ${replyFile}\n` +
        `then run again:  node tools/pilot.mjs build ${state.run}\n` +
        `If it left no final message at all:  node tools/pilot.mjs drop ${state.run} "the task-runner left no reply"`,
    );
  }
  state.runner = runner;
  state.taskEndedAt = localIso();

  state.stoppedServers = stopServers(state.site);
  const changes = changesPatch(state.site, state.commit);
  writeText(path.join(evalDir, 'changes.patch'), changes.patch);
  state.changedFiles = changes.files;
  saveState(state);
  if (!changes.files.length) return dropRun(state, 'the task-runner changed nothing in the site');

  const built = buildSite(state.site, config.clone?.buildTimeoutSec ?? 300);
  writeText(path.join(evalDir, 'build.log'), built.log);
  state.build = { ok: built.ok, seconds: built.seconds, logTail: built.ok ? null : tail(built.log, 40) };
  if (!built.ok) return dropRun(state, 'the build failed (G1)', { g1Note: 'npm run build failed, so nothing could be served or captured.' });

  state.preview = await startPreview(state.site, config.clone?.previewHost ?? '127.0.0.1');
  const parsed = parseTaskFile(fs.readFileSync(path.join(STATE, 'groups', state.group, 'taskfile.md'), 'utf8'), state.taskFile);
  state.states = statesFor(parsed.states, state.variant);
  writeJson(path.join(evalDir, 'capture', 'kit.json'), {
    baseUrl: state.preview.url, evalDir, viewport: config.viewport, focusScale: config.focusScale ?? 2,
    clock: { now: capture.now, timezone: capture.timezone, nowParam: capture.nowParam },
    locale: capture.locale,
    states: state.states,
  });
  writeText(
    path.join(evalDir, 'capture', 'BRIEF.md'),
    captureBrief({
      task: state.task, variant: state.variant, variantIds: Object.values(parsed.variants).map((v) => v.id),
      baseUrl: state.preview.url, site: state.site, evalDir, excerpt: parsed.captureExcerpt,
      clock: capture, nowParam: capture.nowParam, viewport: config.viewport, words: wordsFor(siteIdOf(state)),
    }),
  );
  state.status = 'built';
  state.builtMs = Date.now();
  saveState(state);
  setActive(activeEntry(state, session, 'capture'));

  say(`BUILT  ${state.run}`);
  say(`  task-runner   ${state.model} → ${runner.models.join(', ') || 'unresolved'}; reply from ${runner.replySource}`);
  if (runner.replyFrom === 'handback-undelivered') {
    say(`  REPLY CHECK   the task-runner's report was never delivered (${runner.handback.attempts} hand-back attempts, none accepted). RUN.md records its first attempt and says so; tell the user.`);
  }
  sayEffort('effort        ', 'the task-runner', state.effort, runner);
  if (transcript) say(`  prompt check  ${runner.promptMatches ? 'what was sent matches the prepared prompt exactly' : 'WHAT WAS SENT DIFFERS from the prepared prompt. RUN.md will say so; tell the user.'}`);
  if (runner.browser.instructed === false) {
    say("  prompt check  WHAT WAS SENT DOES NOT END WITH THE NO-BROWSER INSTRUCTION, word for word. RUN.md will say so; tell the user.");
  }
  say(`  browser       ${browserText(runner.browser).replaceAll('**', '')}`);
  if (runner.browser.launched) say(`  BROWSER CHECK ${browserProblem(runner.browser)}. The run goes on and is scored; RUN.md records it; tell the user.`);
  say(`  refused       ${refusalsText(runner.refusals).replaceAll('**', '')}${runner.refusals?.count ? '. RUN.md lists them; tell the user.' : ''}`);
  if (runner.portClash?.count) say(`  port clash    ${portClashText(runner.portClash).replace(/^port clash: /, '')}. RUN.md and its B8 row say so; the run goes on.`);
  if (runner.alias && runner.alias !== state.model) say(`  MODEL CHECK   dispatched as "${runner.alias}", not "${state.model}". RUN.md will say so; tell the user.`);
  say(`  changed       ${changes.files.length} files`);
  say(`  build         passed in ${built.seconds}s; serving at ${state.preview.url}`);
  dispatch({
    agent: 'capture', model: state.captureModel, effort: state.captureEffort, description: 'capture states',
    prompt: `Read ${path.join(evalDir, 'capture', 'BRIEF.md')} and follow it.`,
    then: `when it returns:  node tools/pilot.mjs stage ${state.run}`,
  });
}

// ------------------------------------------------------------------- stage

const scrub = (text, state) =>
  (state.site ? text.split(state.site).join('<site>') : text)
    .split(state.runDir).join('<run>').split(ROOT).join('<project>').split(state.run).join('<run>').split(state.group).join('<run>');

/**
 * Copy what the judge may see into judging/<random id>/. Nothing in it names the run or the model.
 * The brief's examples are the run's site's: from its record, so a run whose task or site has
 * since left harness.json is staged the same way.
 */
function stageJudging({ state, evalDir, taskText }) {
  const parsed = parseTaskFile(taskText, state.taskFile);
  const words = wordsFor(siteIdOf(state));
  fs.mkdirSync(JUDGING, { recursive: true });
  let id;
  do id = crypto.randomBytes(4).toString('hex');
  while (!claimDir(path.join(JUDGING, id)));
  const dir = path.join(JUDGING, id);
  for (const file of listFiles(path.join(evalDir, 'screens')).filter((f) => f.endsWith('.png'))) {
    fs.mkdirSync(path.dirname(path.join(dir, 'screens', file)), { recursive: true });
    fs.copyFileSync(path.join(evalDir, 'screens', file), path.join(dir, 'screens', file));
  }
  for (const file of listFiles(path.join(evalDir, 'text'))) {
    writeText(path.join(dir, 'text', file), scrub(fs.readFileSync(path.join(evalDir, 'text', file), 'utf8'), state));
  }
  const captureMd = path.join(evalDir, 'capture.md');
  const hasCaptureNotes = fs.existsSync(captureMd);
  if (hasCaptureNotes) writeText(path.join(dir, 'capture.md'), scrub(fs.readFileSync(captureMd, 'utf8'), state));
  writeText(
    path.join(dir, 'rubric.md'),
    rubricFile({ task: state.task, variant: state.variant, variantText: parsed.variants[state.variant]?.text ?? '', rubric: parsed.rubric }),
  );
  writeText(
    path.join(dir, 'BRIEF.md'),
    judgeBrief({ task: state.task, variant: state.variant, dir, hasCaptureNotes, examples: stateExamples(parsed.captureExcerpt, words), words }),
  );
  return { id, dir };
}

function captureCounts(evalDir, states) {
  const screens = listFiles(path.join(evalDir, 'screens')).filter((f) => f.endsWith('.png'));
  const texts = listFiles(path.join(evalDir, 'text'));
  const has = (id) => screens.some((f) => f === `${id}.png` || f.startsWith(`${id}-`));
  return {
    screens: screens.length, texts: texts.length,
    statesWithFiles: states.filter(has), statesMissing: states.filter((id) => !has(id)),
  };
}

async function stage(argv) {
  const session = sessionOf('stage', argv);
  const state = loadState(argv[0]);
  expect(state, 'built', 'stage');
  state.judgeEffort ??= configEfforts(loadConfig()).judge;
  if (state.format === 'dir') return state.stack ? stageStackRun(state, session, argv.slice(1)) : stageDir(state, session);
  const evalDir = path.join(state.runDir, 'eval');
  const counts = captureCounts(evalDir, state.states ?? []);
  if (!counts.screens || !fs.existsSync(path.join(evalDir, 'capture.md'))) {
    throw new Stop(
      `CAPTURE INCOMPLETE  ${counts.screens} screenshots, and ${fs.existsSync(path.join(evalDir, 'capture.md')) ? 'a' : 'no'} capture.md.\n` +
        'Dispatch the capture agent once more with the same prompt. If it comes back incomplete again:\n' +
        `  node tools/pilot.mjs drop ${state.run} "capture failed twice"`,
    );
  }
  // Capture is done: its way into the run closes here.
  state.session = session;
  setActive(activeEntry(state, session, 'staging'));
  stopPreview(state.site, state.preview?.pid);
  const captureRun = findTranscript({ agentType: 'capture', marker: path.join(evalDir, 'capture', 'BRIEF.md'), since: state.builtMs });
  state.capture = {
    ...counts, models: captureRun?.models ?? [],
    efforts: captureRun?.efforts ?? [], dispatchedEffort: captureRun?.dispatchedEffort ?? null,
  };

  const taskText = fs.readFileSync(path.join(STATE, 'groups', state.group, 'taskfile.md'), 'utf8');
  writeText(path.join(evalDir, state.taskFile), taskText);
  const staged = stageJudging({ state, evalDir, taskText });
  state.judgingId = staged.id;
  state.stagedMs = Date.now();
  state.status = 'staged';
  saveState(state);
  setActive(activeEntry(state, session, 'judge', staged.dir));

  say(`STAGED  ${state.run}`);
  say(`  capture  ${counts.screens} screenshots, ${counts.texts} text files`);
  say(`  states   with files: ${counts.statesWithFiles.join(' ') || 'none'}${counts.statesMissing.length ? `; none of their own: ${counts.statesMissing.join(' ')}` : ''}`);
  sayEffort('effort   ', 'the capture agent', state.captureEffort, state.capture);
  dispatch({
    agent: 'judge', model: state.judgeModel, effort: state.judgeEffort, description: `judge ${staged.id}`,
    prompt: `Your folder is ${staged.dir}. Read BRIEF.md there and follow it.`,
    then:
      `when it returns:  node tools/pilot.mjs record ${state.run}\n` +
      "      The judge is blind: put nothing about the run, the model or the task-runner's reply in its prompt or description.",
  });
}

// ------------------------------------------------------------------ record

/** Read and check judging/<id>/score.json. Stops with what the judge has to fix. */
function collectScore({ dir, task, variant, retry }) {
  const file = path.join(dir, 'score.json');
  const again = `Dispatch the judge once more with the same prompt (its folder is still there). If it fails again:\n  ${retry}`;
  if (!fs.existsSync(file)) throw new Stop(`JUDGE INCOMPLETE  There is no score.json in ${dir}.\n${again}`);
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Stop(`JUDGE INCOMPLETE  score.json isn't valid JSON (${error.message}).\n${again}`);
  }
  const evidenceFiles = new Set(listFiles(dir));
  const checked = checkScore(raw, { task, variant, evidenceFiles });
  if (checked.problems.length) {
    throw new Stop(`JUDGE INCOMPLETE  score.json can't be used:\n${checked.problems.map((p) => `  - ${p}`).join('\n')}\n${again}`);
  }
  if (!fs.existsSync(path.join(dir, 'score.md'))) throw new Stop(`JUDGE INCOMPLETE  There is no score.md in ${dir}.\n${again}`);
  return checked;
}

async function record([arg]) {
  const state = loadState(arg);
  expect(state, 'staged', 'record');
  if (state.format === 'dir') return recordDir(state);
  const evalDir = path.join(state.runDir, 'eval');
  const dir = path.join(JUDGING, state.judgingId);
  const { score, warnings } = collectScore({
    dir, task: state.task, variant: state.variant,
    retry: `node tools/pilot.mjs drop ${state.run} "the judge failed twice"`,
  });
  writeJson(path.join(evalDir, 'score.json'), score);
  fs.copyFileSync(path.join(dir, 'score.md'), path.join(evalDir, 'score.md'));
  const judgeRun = findTranscript({ agentType: 'judge', marker: dir, since: state.stagedMs });
  state.judge = {
    models: judgeRun?.models ?? [],
    efforts: judgeRun?.efforts ?? [], dispatchedEffort: judgeRun?.dispatchedEffort ?? null,
  };
  clearActive(state.run);
  fs.rmSync(dir, { recursive: true, force: true });
  state.judgingId = null;

  if (g1Failed(score)) {
    state.status = 'dropped';
    state.dropReason = `G1 failed in judging: ${score.gates.find((g) => String(g.id).toUpperCase() === 'G1')?.note ?? ''}`.trim();
  } else {
    state.status = 'scored';
  }
  finish(state, score, warnings);
}

async function drop([arg, ...reason]) {
  const state = loadState(arg);
  if (DONE.includes(state.status)) throw new Stop(`${state.run} is already ${state.status}.`);
  if (state.status === 'built' && state.format === 'dir' && state.captureParts?.length) mergeBeforeDrop(state);
  dropRun(state, reason.join(' ').trim() || 'dropped by the dispatcher, no reason given');
}

/**
 * A run dropped during capture keeps what its capture agents logged: the script's saves put back,
 * the parts' logs merged and checked as stage would, and the result in state.capture, so the
 * record's RUN.md shows the steps not offered and what came back wrong. Nothing is dispatched.
 */
function mergeBeforeDrop(state) {
  try {
    const { evalDir, snapshot } = dirPaths(state);
    const files = state.stack ? readStackTaskDir(path.join(snapshot, 'task'), "The run's copy of its task", { judged: state.judged }) : readTaskDir(path.join(snapshot, 'task'), "The run's copy of its task");
    const views = (state.stack ? describeStackTask(files, { apps: stackOf(runSite(loadConfig(), state)).apps }) : describeTask(files)).views.map((v) => v.id);
    putBackScriptSaves(state, evalDir);
    const noLog = mergeCaptureLogs(evalDir, state.captureParts, views, { missing: missingSaves(snapshot, evalDir, state.stack ? kitEnv(evalDir) : {}), proseAccepted: proseAcceptedAt(state) });
    const cap = captureStatus(evalDir, views);
    state.capture = incompleteCapture(state, { cap, parts: state.captureParts, noLog });
    say(`  capture  merged before the drop: ${state.capture.incomplete.problems.length ? state.capture.incomplete.problems.join('; ') : 'nothing missing'}`);
  } catch (error) {
    say(`  capture  couldn't be merged before the drop: ${String(error.message ?? error).split('\n')[0]}`);
  }
}

// ----------------------------------------------------------------- summary

/** A run's files for a summary: in its workspace, or (a workspace since cleared away) in its committed record. */
function summaryRun(name, evalDir) {
  const meta =
    readJson(path.join(evalDir, 'run.json'), null) ??
    { ...runMeta(readJson(stateFile(name), { run: name })), run: name, status: 'not finished', dropReason: 'the run never finished' };
  const rejudged = fs.existsSync(evalDir)
    ? fs.readdirSync(evalDir).filter((n) => /^rejudge-\d+$/.test(n)).sort((a, b) => Number(a.split('-')[1]) - Number(b.split('-')[1])).map((n) => readJson(path.join(evalDir, n, 'score.json'), null)).filter(Boolean)
    : [];
  const types = typesFromFile(path.join(evalDir, 'task', 'task', 'tests', 'rubric.json'));
  return { meta, score: readJson(path.join(evalDir, 'score.json'), null), evalDir, rejudged, types };
}

/** The record folders a finished run may be in: as its state says, then each task's runs/ in harness.json. */
function recordCandidates(name, config) {
  const out = [];
  const state = readJson(stateFile(name), null);
  if (state) out.push(recordDirOf(state));
  for (const [id, task] of Object.entries(config?.tasks ?? {})) {
    try {
      out.push(recordDirFor(taskHome(taskSite(config, id), task), name));
    } catch {
      // a task whose site isn't configured here: its runs aren't either
    }
  }
  out.push(path.join(RECORDS_ELSEWHERE, name));
  return [...new Set(out)];
}

/** A finished run's eval/ folder, workspace first, else its record's; null when it has no run.json anywhere. */
function finishedEval(name, config) {
  const work = path.join(RUNS, name, 'eval');
  if (fs.existsSync(path.join(work, 'run.json'))) return work;
  const record = recordCandidates(name, config).find((dir) => fs.existsSync(path.join(dir, 'eval', 'run.json')));
  return record ? path.join(record, 'eval') : null;
}

const REVISION = /^r\d+$/;
const EFFORT_WORDS = ['low', 'medium', 'high', 'xhigh', 'max'];
const revisionOf = (meta) => (meta.taskRevision ? String(meta.taskRevision).split('/').pop() : null);

/**
 * Which runs a summary combines, from its arguments:
 *   <group>                        the runs of one group (one `/pilot … n` in one session)
 *   <task> rN <model> [effort]     every finished run of that task revision and model, from any session
 *   <run> <run> … [--name <name>]  the runs named, from any session
 * The last two need runs of one task, one revision and one model; the summary is named
 * <task>-<rN>-<model>[-<effort>] (or --name) and says which runs it combines and how they were chosen.
 */
function summarySelection(argv, config) {
  const named = argv.indexOf('--name');
  const nameGiven = named >= 0 ? argv[named + 1] : null;
  if (named >= 0 && (!nameGiven || nameGiven.startsWith('--'))) throw new Stop('--name needs a name for the summary, e.g. --name three-shops-r4-opus.');
  if (nameGiven && !/^[a-z0-9][a-z0-9-]*$/.test(nameGiven)) throw new Stop(`--name ${nameGiven}: a summary's name is kebab-case (lowercase letters, digits and hyphens).`);
  const args = argv.filter((a, i) => !(named >= 0 && (i === named || i === named + 1))).map((a) => path.basename(a.replace(/\/+$/, '')).replace(/-SUMMARY\.md$/, ''));
  const tasks = Object.keys(config?.tasks ?? {});
  const models = config?.models ?? [];
  // <task> rN <model> [effort], in any order.
  const task = args.find((a) => tasks.includes(a));
  const revision = args.find((a) => REVISION.test(a));
  if (task && revision) {
    const model = args.find((a) => models.includes(a));
    const effort = args.find((a) => EFFORT_WORDS.includes(a)) ?? null;
    const rest = args.filter((a) => ![task, revision, model, effort].includes(a));
    if (!model || rest.length) throw new Stop(`summary ${args.join(' ')}: give a task, a revision and a model (${models.join(', ')}), and an effort if you want one, e.g. summary ${task} ${revision} opus.${rest.length ? ` Not understood: ${rest.join(', ')}.` : ''}`);
    let home;
    try {
      home = path.dirname(recordDirFor(taskHome(taskSite(config, task), config.tasks[task]), 'x'));
    } catch (error) {
      throw new Stop(`summary: ${error.message}`);
    }
    const names = fs.existsSync(home)
      ? fs.readdirSync(home).filter((n) => fs.existsSync(path.join(home, n, 'eval', 'run.json'))).sort()
      : [];
    const picked = names.filter((n) => {
      const meta = readJson(path.join(finishedEval(n, config) ?? path.join(home, n, 'eval'), 'run.json'), {});
      return meta.task === task && revisionOf(meta) === revision && meta.model === model && (!effort || meta.effort === effort);
    });
    const how = `every finished run of ${task} at revision ${revision} on ${model}${effort ? ` at ${effort} effort` : ''}`;
    return { kind: 'combined', name: nameGiven ?? [task, revision, model, effort].filter(Boolean).join('-'), names: picked, how };
  }
  if (args.length === 1 && !nameGiven) return { kind: 'group', name: args[0] };
  if (args.length < 2) throw new Stop('Which runs? Give a group (summary <group>), two or more runs (summary <run> <run> …), or a task, revision and model (summary <task> rN <model>).');
  return { kind: 'combined', name: nameGiven, names: [...new Set(args)], how: 'the runs named' };
}

/** The runs of one group: as its group.json lists them and as each run says its group is. */
function groupRunNames(group) {
  // Names alone can't tell a group's run 2 from a single run that got "-2" because its name was taken,
  // so go by what each run says its group is.
  const listed = readJson(path.join(STATE, 'groups', group, 'group.json'), null)?.runs ?? [];
  const pattern = new RegExp(`^${group.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-\\d+$`);
  const found = fs.existsSync(RUNS)
    ? fs.readdirSync(RUNS).filter((name) => pattern.test(name) && readJson(path.join(RUNS, name, 'eval', 'run.json'), null)?.group === group)
    : [];
  const recordOfName = (name) => recordDirOf(readJson(stateFile(name), null) ?? { run: name });
  return [...new Set([...listed, ...found])].filter((name) => fs.existsSync(path.join(RUNS, name)) || fs.existsSync(recordOfName(name)));
}

/** Runs that can't go in one combined summary: not found, not finished, or not one task, revision and model. */
function checkCombined(selection, runs) {
  const by = (key) => [...new Set(runs.map((r) => key(r.meta) ?? 'none'))];
  const problems = [];
  const tasks = by((m) => m.task);
  const revisions = by(revisionOf);
  const models = by((m) => m.model);
  if (tasks.length > 1) problems.push(`they are runs of ${tasks.join(', ')}`);
  if (revisions.length > 1 || revisions[0] === 'none') problems.push(`their task revisions are ${runs.map((r) => `${r.meta.run}: ${revisionOf(r.meta) ?? 'none'}`).join(', ')}; we only compare runs within one revision`);
  if (models.length > 1) problems.push(`their models are ${models.join(', ')}`);
  const floors = runs.filter((r) => r.meta.floor || r.meta.oracle || ['floor', 'oracle'].includes(r.meta.model));
  if (floors.length) problems.push(`${floors.map((r) => r.meta.run).join(', ')} ${floors.length === 1 ? 'is a floor or oracle run' : 'are floor or oracle runs'}`);
  if (problems.length) throw new Stop(`These runs can't be summarised together: ${problems.join('; ')}.`);
  return { task: tasks[0], revision: revisions[0], model: models[0] };
}

async function summary(argv) {
  if (!argv.length) throw new Stop('Which runs? Give a group (summary <group>), two or more runs (summary <run> <run> …), or a task, revision and model (summary <task> rN <model>), e.g. summary 20261109-101500-T1b-opus.');
  let config = null;
  try {
    config = loadConfig();
  } catch {
    // Only runs recorded before sites existed need it, for their site's name and repo, and the combined forms.
  }
  const selection = summarySelection(argv, config);
  let names;
  let evalOf;
  let combined = null;
  if (selection.kind === 'group') {
    names = groupRunNames(selection.name);
    if (!names.length) throw new Stop(`No runs found for the group ${selection.name}. To combine runs from several sessions, name them (summary <run> <run> …) or give a task, revision and model (summary <task> rN <model>).`);
    // A run's files: in its workspace, or (a workspace since cleared away) in its committed record.
    const recordOfName = (name) => recordDirOf(readJson(stateFile(name), null) ?? { run: name });
    evalOf = (name) => (fs.existsSync(path.join(RUNS, name, 'eval', 'run.json')) ? path.join(RUNS, name, 'eval') : path.join(recordOfName(name), 'eval'));
  } else {
    names = selection.names;
    if (names.length < 2) {
      throw new Stop(`A combined summary needs two or more finished runs; ${selection.how} ${names.length ? `gives one: ${names[0]}` : 'gives none'}.`);
    }
    const missing = names.filter((n) => !finishedEval(n, config));
    if (missing.length) throw new Stop(`${missing.join(', ')} ${missing.length === 1 ? "hasn't" : "haven't"} finished, or ${missing.length === 1 ? "isn't" : "aren't"} a run here: no run.json in ${missing.length === 1 ? 'its' : 'their'} workspace or record. Summarise once every run is recorded.`);
    evalOf = (name) => finishedEval(name, config);
  }
  const runs = names.map((name) => summaryRun(name, evalOf(name)));
  let name = selection.name;
  if (selection.kind === 'combined') {
    const same = checkCombined(selection, runs);
    name ??= [same.task, same.revision, same.model].join('-');
    combined = { how: selection.how, groups: [...new Set(runs.map((r) => r.meta.group).filter(Boolean))] };
  }
  // The summary sits next to its runs' records: <task>/runs/<name>-SUMMARY.md.
  const recordHome = (run) => {
    const meta = runs.find((r) => r.meta.run === run)?.meta;
    return meta?.record ? path.resolve(REPO, meta.record) : recordDirOf(readJson(stateFile(run), null) ?? { run });
  };
  const file = path.join(path.dirname(recordHome(names[0] ?? name)), `${name}-SUMMARY.md`);
  const sites = config?.sites ?? {};
  // Every group's SUMMARY.md ends with B1–B4, B7 and B8, and the reads to do (QUALITY.md).
  const gate = groupGateSection(runs, { link: (run) => path.relative(path.dirname(file), path.join(recordHome(run), 'RUN.md')).split(path.sep).join('/') });
  writeText(file, scrubText(`${summaryMd(name, runs, { sites, combined }).trimEnd()}\n\n${gate.join('\n')}`));
  const { sha } = publishFile(file, `Summary ${name}`);
  say(`SUMMARY  ${repoRel(file)}, ${sha && sha !== 'nothing new' ? `committed as ${sha}` : 'unchanged, so nothing was committed'}`);
  if (combined) say(`  combined  ${runs.length} runs from ${combined.groups.length} group${combined.groups.length === 1 ? '' : 's'}: ${runs.map((r) => r.meta.run).join(', ')}`);
  // A median over runs at different efforts compares unlike runs. Say so here as well as in the file.
  const scored = runs.filter((r) => r.meta.status === 'scored' && typeof r.score?.total === 'number');
  for (const problem of groupEfforts(runs, scored).problems) say(`  check    ${problem}. The summary's figures mix them; tell the user.`);
  say('', fs.readFileSync(file, 'utf8').split('\n## Per item')[0].trim());
}

// ----------------------------------------------------------------- rejudge

const rejudgeFile = (run) => path.join(STATE, 'rejudge', `${run}.json`);

async function rejudge(argv) {
  const session = sessionOf('rejudge', argv);
  const run = runName(argv[0]);
  const runDir = path.join(RUNS, run);
  const evalDir = path.join(runDir, 'eval');
  const meta = readJson(path.join(evalDir, 'run.json'), null);
  if (!meta) throw new Stop(`${repoRel(evalDir)}/run.json isn't there: this isn't a finished run, or its workspace (with the screenshots a judge needs) has been cleared from _runs/.`);
  if (meta.format === 'dir') return rejudgeDir({ session, run, runDir, evalDir, meta, argv });
  const original = readJson(path.join(evalDir, 'score.json'), null);
  if (!original || typeof original.total !== 'number') throw new Stop(`${run} has no score to compare with (status: ${meta.status}). Only scored runs can be re-judged.`);
  const taskCopy = path.join(evalDir, meta.taskFile);
  if (!fs.existsSync(taskCopy)) throw new Stop(`The run's copy of its task file is missing: ${taskCopy}`);
  if (!listFiles(path.join(evalDir, 'screens')).length) throw new Stop(`${run} has no screenshots in eval/screens.`);
  const config = loadConfig();
  // Today's judge settings, like the model: a re-judgment of an older run is still made at the judge's effort.
  const judgeEffort = configEfforts(config).judge;

  // One judgment of a run at a time: the run's active file is the lock.
  const state = { ...meta, runDir, site: meta.checkout ?? null, group: meta.group ?? run };
  const holder = getActive(run);
  if (holder && holder.session_id !== session) {
    throw new Stop(
      `${run} is in use by another session (${holder.phase}). Wait for it, or if that session is gone:  node tools/pilot.mjs cleanup ${run}`,
    );
  }
  if (holder) {
    // An earlier attempt of our own that never finished: start over.
    const pending = readJson(rejudgeFile(run), null);
    if (pending) fs.rmSync(path.join(JUDGING, pending.id), { recursive: true, force: true });
    clearActive(run);
  }
  if (!setActive(activeEntry(state, session, 'staging'), { exclusive: true })) {
    throw new Stop(`${run} was just taken by another session. Try again when it has finished.`);
  }
  // The same rubric the run was first scored against: its own copy, not today's task file.
  const staged = stageJudging({ state, evalDir, taskText: fs.readFileSync(taskCopy, 'utf8') });
  const judgeModel = config.judgeModel ?? 'opus';
  writeJson(rejudgeFile(run), { run, id: staged.id, judgeModel, judgeEffort, session, stagedMs: Date.now() });
  setActive(activeEntry(state, session, 'judge', staged.dir));

  say(`REJUDGE  ${run}`);
  say(`  original   ${num(original.total)} of ${num(original.max_judged)} judged`);
  say(`  rubric     the run's own copy of ${meta.taskFile}`);
  dispatch({
    agent: 'judge', model: judgeModel, effort: judgeEffort, description: `judge ${staged.id}`,
    prompt: `Your folder is ${staged.dir}. Read BRIEF.md there and follow it.`,
    then:
      `when it returns:  node tools/pilot.mjs rejudge-record ${run}\n` +
      '      The judge is blind: put nothing about the run, the model or the earlier score in its prompt or description.',
  });
}

async function rejudgeRecord([arg]) {
  const run = runName(arg);
  const pending = readJson(rejudgeFile(run), null);
  if (!pending) throw new Stop(`No re-judgment of ${run} is in progress. Start one with:  node tools/pilot.mjs rejudge ${run}`);
  if (pending.format === 'dir') return rejudgeRecordDir(run, pending);
  const runDir = path.join(RUNS, run);
  const evalDir = path.join(runDir, 'eval');
  const meta = readJson(path.join(evalDir, 'run.json'));
  const original = readJson(path.join(evalDir, 'score.json'));
  const dir = path.join(JUDGING, pending.id);
  const { score, warnings } = collectScore({
    dir, task: meta.task, variant: meta.variant,
    retry: `node tools/pilot.mjs cleanup   (and leave this re-judgment out)`,
  });

  const taken = fs.readdirSync(evalDir).map((name) => /^rejudge-(\d+)$/.exec(name)?.[1]).filter(Boolean).map(Number);
  const k = Math.max(0, ...taken) + 1;
  const out = path.join(evalDir, `rejudge-${k}`);
  writeJson(path.join(out, 'score.json'), score);
  fs.mkdirSync(out, { recursive: true });
  fs.copyFileSync(path.join(dir, 'score.md'), path.join(out, 'score.md'));
  const judgeRun = findTranscript({ agentType: 'judge', marker: dir, since: pending.stagedMs });
  // A re-judgment started before efforts were recorded has no judgeEffort to compare with.
  const judgeEffort = pending.judgeEffort ?? null;
  const judgeEfforts = judgeRun?.efforts ?? [];
  const effortCheck = effortProblem('the judge', { asked: judgeEffort, dispatched: judgeRun?.dispatchedEffort, used: judgeEfforts });
  writeJson(path.join(out, 'judge.json'), {
    judgedAt: localIso(), judgeModel: pending.judgeModel, judgeModels: judgeRun?.models ?? [],
    judgeEffort, judgeEfforts, effortCheck, warnings,
  });
  clearActive(run);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(rejudgeFile(run), { force: true });

  // Rewrite the Re-judgments section of RUN.md from everything on disk.
  const all = fs.readdirSync(evalDir).filter((name) => /^rejudge-\d+$/.test(name))
    .sort((a, b) => Number(a.split('-')[1]) - Number(b.split('-')[1]))
    .map((name) => ({ name, score: readJson(path.join(evalDir, name, 'score.json')), judge: readJson(path.join(evalDir, name, 'judge.json'), null) }));
  const section = rejudgmentsSection(original, all, { originalJudge: meta });
  const runMdFile = path.join(runDir, 'RUN.md');
  let text = fs.existsSync(runMdFile) ? fs.readFileSync(runMdFile, 'utf8') : `# ${run}\n\n`;
  const existing = /^## Re-judgments\n[\s\S]*?(?=^## |(?![\s\S]))/m;
  if (existing.test(text)) text = text.replace(existing, () => section);
  else if (/^## Files$/m.test(text)) text = text.replace(/^## Files$/m, () => `${section}## Files`);
  else text = `${text.trimEnd()}\n\n${section}`;
  text = text.replace(/^\| Judge spread \(B7\) \|.*$/m, () => judgeSpreadRow(original, all.map((r) => r.score)));
  writeText(runMdFile, text);
  const { sha } = publishRecord({ runDir, recordDir: recordDirOf(meta), message: `Rejudge ${run} #${k}`, checkout: meta.checkout });

  const totals = [original.total, ...all.map((r) => r.score.total)];
  say(`REJUDGED  ${run} (#${k})`);
  say(`  this judgment  ${num(score.total)} of ${num(score.max_judged)} judged; the original was ${num(original.total)}`);
  say(`  judge effort   ${effortArrow(judgeEffort, { efforts: judgeEfforts })}`);
  say(`  all judgments  ${totals.map(num).join(', ')}  (range ${num(Math.max(...totals) - Math.min(...totals))})`);
  for (const check of [effortCheck, ...warnings].filter(Boolean)) say(`  check          ${check}`);
  say(`  written        ${repoRel(recordDirOf(meta))}/eval/rejudge-${k}/ and RUN.md, committed as ${sha}`);
}

// ---------------------------------------------- folder-format tasks (Task 1 v3)
//
// A task kept as a folder (lib/v3/task.mjs): instruction.md is the prompt, tests/capture.md the
// capture agent's views, tests/rubric.json the items the harness scores. The steps are the same
// commands as any task; what differs inside them:
//   prepare  snapshots the folder, the task's judge-call builder and the task's scorer (which
//            checks the rubric first); `floor` plans a run on the untouched base with no task-runner
//   build    the diff guard (H2-lite) on changes.patch; puts back the files the capture needs
//            from the base (the message preview); checks every route the views open; the kit's
//            clocks, held across pages
//   stage    checks the capture log; stages one folder per judge call (H3-lite, grouped mode)
//   record   has the task's scorer check every answer, asks again where judge_prompt.md §3–4 says
//            to, saves the calls in eval/judging/, then has the scorer score them (H4). The harness
//            does no arithmetic: lib/v3/scorer.mjs loads the run's own eval/task/scorer/

const MAX_ASKS = 3;
/** A percentage for RUN.md and the commands; a v3 run with no score says so instead of 0. */
const pct = (n) => (typeof n === 'number' ? `${num(n)}%` : 'no score');
const pctOf = (score) => (typeof score.total === 'number' ? `${num(score.total)}% (checks passed ${num((score.share_passed ?? 0) * 100)}%)` : headline(score));
const dirPaths = (state) => ({ evalDir: path.join(state.runDir, 'eval'), snapshot: state.snapshot });

async function prepareDir({ args, config, efforts, taskConfig, site, promptFile }) {
  if (args.variant) throw new Stop(`${args.task} has no variants, so "${args.variant}" doesn't apply. Leave the variant out.`);
  if (promptFile) throw new Stop('--prompt-file is for task files with variants; a folder-format task sends its instruction.md as it is.');
  const root = taskRoot(site, taskConfig);
  const files = readTaskDir(root, `The task folder for ${args.task}`);
  if (!files['tests/judge_prompt.md'] || !files['tests/judge_schemas.json']) {
    throw new Stop(`The task folder for ${args.task} has no tests/judge_prompt.md or tests/judge_schemas.json, so it can't be judged. Nothing was started.`);
  }
  const task = describeTask(files);
  const judge = taskConfig.judge ?? {};
  const builder = [judge.builder ?? 'build/build_judge_calls.py', ...(judge.helpers ?? ['build/build_task.py'])];
  for (const rel of builder) {
    if (!fs.existsSync(path.join(site.taskDir, rel))) throw new Stop(`${args.task}'s judge-call builder isn't there: ${path.join(site.taskDir, rel)}`);
  }
  // The task's scorer, snapshotted with the task so the run is scored by the scorer it started with.
  // It checks the rubric now, so a rubric that doesn't add up stops the plan before any run starts.
  const scorerFrom = path.join(site.taskDir, taskConfig.scorer ?? 'scorer');
  const scorer = await loadTaskScorer(site.taskDir, { scorer: scorerFrom, tests: path.join(root, 'tests') });
  const commitHash = tagCommit(site.sourceRepo, taskConfig.tag);
  if (!commitHash) {
    throw new Stop(`The source repo of ${site.name} has no "${taskConfig.tag}" tag, which ${args.task} starts from. Nothing was started.\n  source repo: ${site.sourceRepo}`);
  }
  checkInstall();
  if (!fs.existsSync(path.join(ROOT, '.claude', 'agents', 'check-judge.md'))) throw new Stop('.claude/agents/check-judge.md is missing.');
  const mtimes = Object.keys(files).map((rel) => fs.statSync(path.join(root, rel)).mtime);
  const taskFileMtime = localIso(new Date(Math.max(...mtimes)));
  const floor = args.model === 'floor';
  const { group, runs } = claimRuns({
    runsDir: RUNS, groupsDir: path.join(STATE, 'groups'), base: `${stamp()}-${args.task}-${args.model}`, n: args.n,
  });
  // The snapshot keeps the redesign folder's layout (task/…, build/…, scorer/…), so the builder's own paths resolve in it.
  const snapshot = path.join(STATE, 'groups', group, 'task');
  writeSnapshot(files, path.join(snapshot, 'task'));
  for (const rel of builder) {
    fs.mkdirSync(path.join(snapshot, 'build'), { recursive: true });
    fs.copyFileSync(path.join(site.taskDir, rel), path.join(snapshot, 'build', path.basename(rel)));
  }
  snapshotScorer(scorerFrom, path.join(snapshot, 'scorer'));
  writeJson(path.join(STATE, 'groups', group, 'group.json'), { group, runs, createdAt: localIso() });
  const judgeMode = judge.mode ?? 'grouped';
  for (const [index, run] of runs.entries()) {
    saveState({
      run, group, k: args.n > 1 ? index + 1 : null, n: args.n,
      task: args.task, variant: '', model: args.model, effort: floor ? null : args.effort,
      ...siteFields(site),
      format: 'dir', floor, snapshot, judgeMode,
      noBrowser: taskConfig.promptClosing ?? null,
      snapshotFiles: Object.keys(files).length,
      captureModel: config.captureModel ?? 'sonnet', captureEffort: efforts.capture,
      judgeModel: judge.model ?? config.judgeModel ?? 'opus', judgeEffort: judge.effort ?? efforts.judge,
      tag: taskConfig.tag, commit: commitHash,
      taskFile: `${taskConfig.dir}/ (folder)`, taskFileMtime,
      promptBody: files['instruction.md'].replace(/\n+$/, ''), promptHow: 'instruction.md as written',
      states: task.views.map((v) => v.id),
      runDir: path.join(RUNS, run), site: null, recordDir: recordDirFor(taskHome(site, taskConfig), run),
      status: 'planned', createdAt: localIso(),
    });
  }
  say(`PLAN  ${args.task} ${floor ? 'floor (the untouched base, no task-runner)' : `on ${args.model} at ${args.effort} effort`}, ${args.n} run${args.n > 1 ? 's' : ''}`);
  say(`  effort     ${floor ? '' : `task-runner ${args.effort} · `}capture ${efforts.capture} · judge ${judge.effort ?? efforts.judge} (${judgeMode} mode)`);
  say(`  site       ${site.name} (${site.id})`);
  say(`  task       ${taskConfig.dir}/ in ${site.taskDir} (last modified ${taskFileMtime}): ${task.checks.length} checks, ${task.guards.length} guards, ${task.views.length} views`);
  say(`  scorer     ${scorerFrom} (the rubric adds up: ${scorer.rubric.pointsPossible} points), snapshotted with the task`);
  say(`  source     ${taskConfig.tag} @ ${commitHash.slice(0, 7)}`);
  say(`  runs       ${runs.join('\n             ')}`);
  say('', `CHECK  the Agent tool lists the agent types ${floor ? '' : 'task-runner, '}capture and check-judge. If any is missing, this session started`);
  say('       before its file existed: stop here and ask the user to restart Claude Code. Never use another agent type instead.');
  say('', `NEXT  ${args.n > 1 ? 'for each run in turn, starting with:  ' : ''}node tools/pilot.mjs start ${runs[0]}`);
}

/** Every route the views open, fetched once at clock A with the capture's shop: { path: status }. */
async function checkRoutes(baseUrl, paths, { now, store }) {
  const out = {};
  for (const p of paths) {
    const target = new URL(p, baseUrl);
    if (store) target.searchParams.set('store', store);
    if (now) target.searchParams.set('now', now);
    try {
      const response = await fetch(target, { redirect: 'follow' });
      out[p] = response.status;
    } catch (error) {
      out[p] = `error: ${error.message}`;
    }
  }
  return out;
}

/**
 * The task-runner's transcript, slimmed to its turns (lib/publish.mjs), as eval/trajectory.jsonl:
 * the trajectory the record keeps, with local paths scrubbed when it's published. Returns
 * { file, turns } or null when there's no transcript.
 */
function saveTrajectory(state, transcript) {
  if (!transcript?.file || !fs.existsSync(transcript.file)) return null;
  const text = slimTrajectory(transcript.file);
  const file = path.join(state.runDir, 'eval', 'trajectory.jsonl');
  writeText(file, text);
  return { file: 'eval/trajectory.jsonl', turns: text ? text.trimEnd().split('\n').length : 0 };
}

/** A folder-format run's task-runner, read from its transcript (a floor run has none). Stops with REPLY NEEDED when there's no reply. */
function runnerOf(state) {
  if (state.floor) return { floor: true, models: [], efforts: [], reply: '(A floor run: the untouched base, with no task-runner.)', replySource: 'none: a floor run' };
  if (state.oracle) return { oracle: true, models: [], efforts: [], reply: '(An oracle run: the reference solution, task/solution/solution.patch, applied to the base, with no task-runner.)', replySource: 'none: an oracle run' };
  // The same transcript reading as any run (see build()).
  const transcript = findTranscript({ agentType: 'task-runner', marker: repoLine(state.site), since: state.startedMs });
  const replyFile = path.join(stateDir(state.run), 'reply.md');
  const runner = { models: transcript?.models ?? [], alias: transcript?.alias ?? null, efforts: transcript?.efforts ?? [], dispatchedEffort: transcript?.dispatchedEffort ?? null };
  const prompt = checkPrompt({ sent: transcript?.prompt, prepared: state.prompt, site: state.site, noBrowser: state.noBrowser ?? undefined });
  if (transcript) {
    runner.promptSent = transcript.prompt;
    runner.promptMatches = prompt.matches;
  }
  runner.browser = { instructed: prompt.told, ...browserUse(transcript?.tools, { site: state.site }) };
  runner.refusals = transcript ? refusalsOf(transcript.refusals) : null;
  // A port its servers found taken (another run's, or a server outside the harness): recorded, never a drop.
  runner.portClash = transcript ? portClashes(transcript.shell, { site: state.site }) : null;
  runner.trajectory = saveTrajectory(state, transcript);
  if (transcript?.reply) Object.assign(runner, { reply: transcript.reply, replyFrom: transcript.replyFrom, handback: transcript.handback, replySource: replySource(transcript) });
  else if (fs.existsSync(replyFile)) Object.assign(runner, { reply: fs.readFileSync(replyFile, 'utf8').replace(/\n+$/, ''), replyFrom: 'dispatcher', replySource: 'saved by the dispatcher' });
  else {
    throw new Stop(
      `REPLY NEEDED  The task-runner's reply isn't in its transcript${transcript ? '' : " (the transcript wasn't found)"}.\n` +
        `Save its final message, word for word, with the Write tool to:\n  ${replyFile}\nthen run again:  node tools/pilot.mjs build ${state.run}\n` +
        `If it left no final message at all:  node tools/pilot.mjs drop ${state.run} "the task-runner left no reply"`,
    );
  }
  return runner;
}

async function buildDir(state, session, config) {
  const evalDir = path.join(state.runDir, 'eval');
  state.session = session;
  setActive(activeEntry(state, session, 'building'));
  const site = runSite(config, state);
  const taskConfig = config.tasks[state.task] ?? {};
  const files = readTaskDir(path.join(state.snapshot, 'task'), "The run's copy of its task");
  const task = describeTask(files);

  state.runner = runnerOf(state);
  state.taskEndedAt = localIso();
  state.stoppedServers = stopServers(state.site);
  const changes = changesPatch(state.site, state.commit);
  writeText(path.join(evalDir, 'changes.patch'), changes.patch);
  state.changedFiles = changes.files;
  // H2-lite: the guards the diff decides, before anything is put back for the capture.
  const rules = taskConfig.diffGuard ?? {};
  const diff = diffGuard(changes.patch, rules);
  writeJson(path.join(evalDir, 'diffguard.json'), { rules, ...diff });
  state.v3 = { diff, rules };
  saveState(state);
  if (!state.floor && !changes.files.length) return dropRun(state, 'the task-runner changed nothing in the site');

  // Files the capture reads from the base, whatever the run did to them (the message preview, so only
  // src/messages/ can change what the message views show). The change stays in changes.patch.
  const restored = [];
  for (const rel of taskConfig.restoreBeforeCapture ?? []) {
    const touched = changes.files.includes(rel) || !fs.existsSync(path.join(state.site, rel));
    if (!touched) continue;
    const back = git(state.site, 'checkout', state.commit, '--', rel);
    restored.push({ path: rel, ok: back.ok, note: back.ok ? 'put back from the base' : back.out.trim().slice(0, 200) });
  }
  state.v3.restored = restored;

  const built = buildSite(state.site, config.clone?.buildTimeoutSec ?? 300);
  writeText(path.join(evalDir, 'build.log'), built.log);
  state.build = { ok: built.ok, seconds: built.seconds, logTail: built.ok ? null : tail(built.log, 40) };
  if (!built.ok) {
    // scoring.md §5: the agent broke it, so the run is valid. Every group scores 0; the diff's guards still apply.
    state.v3.broken = Object.fromEntries(task.views.map((v) => [v.id, 'npm run build failed']));
    const scorer = await runScorer(state.snapshot, null, state.task);
    const { score } = scorer.grade({ rubric: scorer.rubric, schemas: scorer.schemas, calls: [], diff: state.v3.diff, broken: state.v3.broken });
    Object.assign(score, { task: state.task, variant: '', mode: 'none: the build failed', calls: [], scorer: { dir: 'eval/task/scorer', rubric_sha256: scorer.rubric.sha256 } });
    writeJson(path.join(evalDir, 'score.json'), score);
    writeText(path.join(evalDir, 'score.md'), `# Score\n\n${v3ScoreLines(score).join('\n')}\n`);
    clearActive(state.run);
    state.status = 'scored';
    return finish(state, score, ['npm run build failed: every view counts as broken (G1), so every check scores 0. The run is valid (scoring.md §5).']);
  }

  state.preview = await startPreview(state.site, config.clone?.previewHost ?? '127.0.0.1');
  const capture = captureSettings(site, state.tag);
  const clocks = task.clocks;
  const firstClock = Object.values(clocks)[0] ?? capture.now;
  // G1, the routes: every page the views open has to be served (the base serves them all).
  const routes = await checkRoutes(state.preview.url, task.paths, { now: firstClock, store: taskConfig.captureStore ?? null });
  writeJson(path.join(evalDir, 'routes.json'), routes);
  state.v3.routes = routes;
  state.v3.brokenRoutes = Object.fromEntries(Object.entries(routes).filter(([, s]) => typeof s !== 'number' || s >= 400));

  state.states = task.views.map((v) => v.id);
  const tileHeight = taskConfig.tileHeight ?? 2576;
  writeJson(path.join(evalDir, 'capture', 'kit.json'), {
    baseUrl: state.preview.url, evalDir, viewport: config.viewport, focusScale: config.focusScale ?? 2,
    clock: { now: firstClock, timezone: capture.timezone, nowParam: capture.nowParam, holdAcrossPages: true },
    clocks, locale: capture.locale, states: state.states, text: { keepLineBreaks: true }, tileHeight, maxPicture: taskConfig.maxPicture ?? 3000,
  });
  // The task's scripted capture first (its own tests/capture/run.mjs, from the snapshot): every view a
  // script can reach the same way on any design. harness.json "scriptedCapture": false turns it off.
  const parts = captureParts(taskConfig, state.states);
  const scripted = taskConfig.scriptedCapture === false
    ? { ran: false, why: 'off in harness.json ("scriptedCapture": false)' }
    : runScripted({ snapshot: state.snapshot, baseUrl: state.preview.url, evalDir, jobs: taskConfig.scriptedCaptureJobs ?? 6 });
  state.v3.scripted = scriptedRecord(scripted);
  // What the script saved is kept as it made it (lib/v3/scripted.mjs keepScriptSaves); stage puts back what an agent removes.
  if (scripted.result) state.v3.scriptSaves = { kept: keepScriptSaves(evalDir, scriptKeepDir(state.run)) };
  // The capture agents run in parts, one agent each, at the same time (harness.json "captureParts"):
  // after a scripted capture, each part cut down to the views with saves left, and empty parts dropped.
  const toDispatch = scripted.result ? leftParts(parts, leftViews(scripted.result)) : parts.map((views, i) => ({ n: i + 1, views }));
  state.captureParts = toDispatch.map((p) => ({ ...p, brief: path.join(evalDir, 'capture', 'parts', String(p.n), 'BRIEF.md') }));
  for (const part of state.captureParts) {
    writeText(part.brief, captureBriefV3({
      baseUrl: state.preview.url, site: state.site, evalDir, captureMd: files['tests/capture.md'], clocks, views: task.views,
      viewport: config.viewport, tileHeight, part: { n: part.n, total: state.captureParts.length, views: part.views },
      leftover: scripted.result ?? null,
    }));
  }
  state.status = 'built';
  state.builtMs = Date.now();
  saveState(state);
  setActive(activeEntry(state, session, 'capture'));

  say(`BUILT  ${state.run}`);
  if (state.floor || state.oracle) say(`  task-runner   none (${state.floor ? 'floor' : 'oracle'} run)`);
  else {
    say(`  task-runner   ${state.model} → ${state.runner.models.join(', ') || 'unresolved'}; reply from ${state.runner.replySource}`);
    sayEffort('effort        ', 'the task-runner', state.effort, state.runner);
    if (state.runner.promptSent !== undefined) say(`  prompt check  ${state.runner.promptMatches ? 'what was sent matches the prepared prompt exactly' : 'WHAT WAS SENT DIFFERS from the prepared prompt. RUN.md will say so; tell the user.'}`);
    say(`  browser       ${browserText(state.runner.browser).replaceAll('**', '')}`);
    if (state.runner.browser?.launched) say(`  BROWSER CHECK ${browserProblem(state.runner.browser)}. The run goes on and is scored; RUN.md records it; tell the user.`);
    say(`  refused       ${refusalsText(state.runner.refusals).replaceAll('**', '')}`);
    if (state.runner.portClash?.count) say(`  port clash    ${portClashText(state.runner.portClash).replace(/^port clash: /, '')}. RUN.md and its B8 row say so; the run goes on.`);
  }
  say(`  changed       ${changes.files.length} files`);
  say(`  diff guard    ${Object.keys(diff.fired).length ? Object.entries(diff.fired).map(([id, f]) => `${id} fires (${f.files.length} file${f.files.length === 1 ? '' : 's'})`).join(', ') : 'nothing fires'}` +
    `${diff.flagged.length || diff.scanHits.length ? `; ${diff.flagged.length + diff.scanHits.length} note${diff.flagged.length + diff.scanHits.length === 1 ? '' : 's'} for the trajectory read` : ''}`);
  if (restored.length) say(`  put back      ${restored.map((r) => `${r.path}${r.ok ? '' : ' (FAILED)'}`).join(', ')}: the run changed it; the change stays in changes.patch`);
  const broken = Object.entries(state.v3.brokenRoutes);
  say(`  routes        ${task.paths.length} checked${broken.length ? `; NOT SERVED: ${broken.map(([p, s]) => `${p} (${s})`).join(', ')}` : ', all served'}`);
  say(`  build         passed in ${built.seconds}s; serving at ${state.preview.url}`);
  say(`  capture script ${state.v3.scripted.summary}`);
  if (!state.captureParts.length) {
    say('  capture agents none: the script made every save the views ask for', '', `NEXT  node tools/pilot.mjs stage ${state.run}`);
    return;
  }
  dispatchCapture(state, state.captureParts);
}

/** The capture parts: harness.json's "captureParts" (lists of views), each view in exactly one; else one part. */
function captureParts(taskConfig, views) {
  const parts = Array.isArray(taskConfig.captureParts) && taskConfig.captureParts.length ? taskConfig.captureParts : [views];
  const listed = parts.flat();
  const missing = views.filter((v) => !listed.includes(v));
  const twice = listed.filter((v, i) => listed.indexOf(v) !== i);
  const unknown = listed.filter((v) => !views.includes(v));
  if (missing.length || twice.length || unknown.length) {
    throw new Stop(`harness.json: captureParts has to list every view once (missing ${missing.join(', ') || 'none'}; twice ${twice.join(', ') || 'none'}; not a view ${unknown.join(', ') || 'none'}).`);
  }
  return parts;
}

function dispatchCapture(state, parts) {
  if (parts.length === 1) {
    dispatch({
      agent: 'capture', model: state.captureModel, effort: state.captureEffort, description: 'capture states',
      prompt: `Read ${parts[0].brief} and follow it.`,
      then: `when it returns:  node tools/pilot.mjs stage ${state.run}`,
    });
    return;
  }
  say('', `DISPATCH  ${parts.length} Agent calls, one per capture part below. Send them together in one message, each with exactly its values.`);
  for (const part of parts) {
    say('', '  subagent_type: capture', `  model: ${state.captureModel}`, `  effort: ${state.captureEffort}`,
      `  description: capture part ${part.n}`, `  prompt: Read ${part.brief} and follow it.`);
  }
  say('', `THEN  when they have all returned:  node tools/pilot.mjs stage ${state.run}`);
}

/**
 * Parts for views the scripted capture was to finish and didn't: each view in its harness.json part's
 * number (or the next free one), with a brief for the whole view.
 */
function wholeViewParts(state, { evalDir, files, task, config, views, taken }) {
  const taskConfig = config.tasks[state.task] ?? {};
  const harnessParts = captureParts(taskConfig, task.views.map((v) => v.id));
  const byPart = new Map();
  for (const v of views) {
    let n = harnessParts.findIndex((p) => p.includes(v)) + 1;
    while (taken.includes(n)) n += harnessParts.length;
    if (!byPart.has(n)) byPart.set(n, []);
    byPart.get(n).push(v);
  }
  const out = [...byPart].map(([n, vs]) => ({ n, views: vs, brief: path.join(evalDir, 'capture', 'parts', String(n), 'BRIEF.md') }));
  for (const part of out) {
    writeText(part.brief, captureBriefV3({
      baseUrl: state.preview.url, site: state.site, evalDir, captureMd: files['tests/capture.md'], clocks: task.clocks, views: task.views,
      viewport: config.viewport, tileHeight: taskConfig.tileHeight ?? 2576, part: { n: part.n, total: out.length, views: part.views },
    }));
  }
  return out;
}

/**
 * The scripted capture in the run's state: its counts and the views it left, or why it failed.
 * A script that failed after saving (salvaged) has both: what it kept, and why it stopped.
 */
function scriptedRecord(scripted) {
  if (!scripted.result) return { ran: scripted.ran, ok: false, why: scripted.why, logTail: scripted.logTail ?? null, summary: scriptedSummary(scripted) };
  return {
    ran: true, ok: !!scripted.ok, ...(scripted.salvaged ? { salvaged: true, why: scripted.why, logTail: scripted.logTail ?? null } : {}),
    seconds: scripted.seconds, counts: scripted.result.counts, agentViews: leftViews(scripted.result),
    captureMdMatches: scripted.result.captureMd?.matches ?? null, errors: scripted.result.errors ?? {}, summary: scriptedSummary(scripted),
  };
}

/** Where a run keeps the copy of its script's saves: its state folder, outside the eval folder (never published). */
const scriptKeepDir = (run) => path.join(stateDir(run), 'script-saves');

/** Put the capture logs together (the scripted capture's and the parts'; see mergeCaptureLogs). Returns the parts with no log. */
function mergeCaptureParts(evalDir, parts, views, missing = null, proseAccepted = false) {
  return mergeCaptureLogs(evalDir, parts, views, { missing, proseAccepted });
}

/**
 * The saves the task's script finds missing in each view after the agents (its --check, run before
 * the logs are merged): { view: [save name] }, or null when the task has no script or the check
 * fails. A view an agent marked not-reached counts as captured only when it lists each of these.
 */
function missingSaves(snapshot, evalDir, env = {}) {
  const check = checkScripted({ snapshot, evalDir, env });
  return check?.views ? Object.fromEntries(Object.entries(check.views).map(([v, e]) => [v, (e.todo ?? []).map((t) => t.base)])) : null;
}

/**
 * Whether a save logged as not offered only in prose (not in the unsaved list, so with no evidence)
 * is taken: once the run's parts have gone back once (the first stage that stops counts the
 * attempt), with each part's retry note asking for the list. It never stops a run twice.
 */
const proseAcceptedAt = (state) => (state.captureAttempt ?? 1) > 1;

/** The saves taken from a log's prose after the retry, with no list or evidence: { view: [save] }. */
function proseAcceptedViews(statuses) {
  return Object.fromEntries(Object.entries(statuses ?? {}).filter(([, s]) => s?.proseAccepted?.length).map(([v, s]) => [v, s.proseAccepted]));
}

/** The views whose logged status the harness changed from their unsaved saves: { view: { from, to, prose } }. */
function settledViews(statuses) {
  return Object.fromEntries(Object.entries(statuses ?? {}).filter(([, s]) => s?.statusAsLogged).map(([v, s]) => [v, {
    from: s.statusAsLogged, to: s.status, prose: (s.unsaved ?? []).some((u) => u.from !== 'list'),
  }]));
}

/**
 * The capture log's view statuses, and what's missing from it: problems (one line each, for the
 * stage output) and issues ({ view, text }: each save that came back wrong and why, for the retry
 * note of the part that has the view).
 */
function captureStatus(evalDir, views) {
  const file = path.join(evalDir, 'capture', 'views.json');
  const statuses = readJson(file, null);
  const counts = captureCounts(evalDir, views);
  const problems = [];
  const issues = [];
  if (!fs.existsSync(path.join(evalDir, 'capture.md'))) problems.push('there is no capture.md');
  if (!statuses || typeof statuses !== 'object') problems.push('there is no capture/views.json (or it is not valid JSON)');
  const byView = statuses && typeof statuses === 'object' ? statuses : {};
  const notReached = views.filter((v) => byView[v]?.status === 'not-reached');
  // A save an agent says it couldn't take though the design offers it, or one it gave no reason or evidence for.
  for (const v of notReached) {
    const why = byView[v]?.unsavedProblems ?? [];
    if (why.length) problems.push(`${v}: ${why.join('; ')}`);
    for (const w of why) {
      const [, save, reason] = /^(\S+) \((.*)\)$/.exec(w) ?? [null, v, w];
      issues.push({ view: v, text: `\`${save}\`: ${reason}.` });
    }
    if (!why.length) issues.push({ view: v, text: `${v}: marked not-reached${byView[v]?.note ? ` ("${String(byView[v].note).slice(0, 200)}")` : ''}. Capture what the design offers; list each save you can't make in \`unsaved\`, with a reason (and evidence where it isn't offered).` });
  }
  const broken = Object.fromEntries(views.filter((v) => byView[v]?.status === 'page-broken').map((v) => [v, byView[v].note ?? 'page broken']));
  // A view with no pictures is fine when the design offers none of its steps (the log says which), or its page is broken.
  const nothingToSave = (v) => byView[v]?.status === 'captured' && Array.isArray(byView[v].notOffered) && byView[v].notOffered.length > 0;
  // An -accordions save has to be taken with the kit's openAll, which opens the collapsed sections
  // itself (a script that only meant to open them saved them closed in a 2.5a run), or made by the
  // task's scripted capture, whose own opener does the same before it saves.
  const closedAccordions = unopenedAccordions(evalDir);
  if (closedAccordions.length) problems.push(`-accordions saved neither with the kit's openAll nor by the scripted capture (the sections may be closed): ${closedAccordions.join(', ')}`);
  const shots = lastKitShots(evalDir);
  for (const name of closedAccordions) {
    const view = /^V\d+/.exec(name)?.[0] ?? name;
    const saves = shots.get(name)?.saves ?? ['full'];
    issues.push({ view, text: `\`${name}\`: saved without the kit's openAll, so the harness can't tell its sections were open. Take it again with \`shoot(page, '${view}', '${name.slice(view.length + 1)}', { saves: ${JSON.stringify(saves)}, openAll: true })\`: the kit opens the collapsed sections itself and leaves a control that opens a pop-up (a size guide) closed. Don't open them yourself first.` });
  }
  const missing = views.filter((v) => !counts.statesWithFiles.includes(v) && !broken[v] && !nothingToSave(v));
  if (notReached.length) problems.push(`not reached: ${notReached.join(', ')}`);
  if (missing.length) problems.push(`no pictures, and no step logged as not offered: ${missing.join(', ')}`);
  for (const v of missing) issues.push({ view: v, text: `${v}: no pictures, and no save listed as not offered.` });
  const unlisted = views.filter((v) => !byView[v]);
  if (statuses && unlisted.length) problems.push(`no entry in views.json: ${unlisted.join(', ')}`);
  if (statuses) for (const v of unlisted) issues.push({ view: v, text: `${v}: no entry in your views.json.` });
  return { counts, statuses: byView, broken, problems, issues };
}

/**
 * Before the logs are merged: the script's saves an agent deleted or replaced, put back (lib/v3/
 * scripted.mjs restoreScriptSaves), added to state.v3.scriptSaves across stages, and said.
 * Returns this stage's { deleted, replaced, displaced, lost }, or null when nothing was kept.
 */
function putBackScriptSaves(state, evalDir) {
  const found = restoreScriptSaves(evalDir, scriptKeepDir(state.run));
  if (!found) return null;
  const was = state.v3.scriptSaves ?? {};
  const add = (key) => [...new Set([...(was[key] ?? []), ...found[key]])];
  state.v3.scriptSaves = { ...was, deleted: add('deleted'), replaced: add('replaced'), displaced: add('displaced'), lost: add('lost') };
  const back = [...found.deleted, ...found.replaced];
  if (back.length) say(`  script saves  ${found.deleted.length} deleted and ${found.replaced.length} replaced by a capture agent, put back: ${back.map((f) => path.basename(f)).join(', ')}${found.displaced.length ? `; the agent's own pictures of them moved to capture/displaced/: ${found.displaced.map((f) => path.basename(f)).join(', ')}` : ''}`);
  if (found.lost.length) say(`  script saves  GONE, with no copy to put back: ${found.lost.join(', ')}`);
  return found;
}

/**
 * When a stage stops for capture: what was merged is kept in the state (so a dropped run's RUN.md
 * shows the logs and why), the attempt counted, and each part going out again gets a retry note
 * in its BRIEF.md naming its saves that came back wrong (writeRetryNote).
 */
function incompleteCapture(state, { cap, parts, noLog }) {
  return {
    ...cap.counts, parts: parts.length,
    notOffered: Object.fromEntries(Object.entries(cap.statuses).filter(([, s]) => s?.notOffered?.length).map(([v, s]) => [v, s.notOffered])),
    settled: settledViews(cap.statuses), proseAccepted: proseAcceptedViews(cap.statuses),
    incomplete: { attempt: state.captureAttempt ?? 1, problems: [...(noLog.length ? [`no log from part${noLog.length === 1 ? '' : 's'} ${noLog.map((p) => p.n).join(', ')}`] : []), ...cap.problems] },
  };
}

function noteCaptureRetry(state, { cap, parts, noLog, redo, putBack }) {
  state.capture = incompleteCapture(state, { cap, parts, noLog });
  state.captureAttempt = (state.captureAttempt ?? 1) + 1;
  state.captureRetries = [...(state.captureRetries ?? []), { parts: redo.map((p) => p.n), problems: state.capture.incomplete.problems }];
  const back = [...(putBack?.deleted ?? []), ...(putBack?.replaced ?? [])];
  for (const part of redo) {
    if (!fs.existsSync(part.brief)) continue;
    const mine = (v) => part.views.includes(v);
    writeRetryNote(part.brief, {
      attempt: state.captureAttempt,
      noLog: noLog.includes(part),
      issues: cap.issues.filter((i) => mine(i.view)).map((i) => i.text),
      putBack: back.filter((f) => mine(/V\d+/.exec(path.basename(f))?.[0])).map((f) => path.basename(f)),
    });
  }
  saveState(state);
}

/** Claim one folder per call under judging/ and stage them. */
function stageV3Calls({ state, evalDir, snapshot, calls, jobName }) {
  fs.mkdirSync(JUDGING, { recursive: true });
  for (const call of calls) {
    let id;
    do id = crypto.randomBytes(4).toString('hex');
    while (!claimDir(path.join(JUDGING, id)));
    call.id = id;
    call.dir = path.join(JUDGING, id);
    call.attempts = 1;
    call.answers = null;
  }
  const scrubPairs = [...(state.site ? [[state.site, '<site>']] : []), [state.runDir, '<run>'], [ROOT, '<project>'], [state.run, '<run>'], [state.group ?? state.run, '<run>']];
  const metas = stageCalls({
    snapshot, evalDir, calls: calls.map(({ call, group, items, mode, dir }) => ({ call, group, items, mode, dir })),
    scrub: scrubPairs, jobFile: path.join(stateDir(state.run), `${jobName}.json`),
  });
  for (const call of calls) {
    const meta = metas.find((m) => m.dir === call.dir);
    call.format = meta?.format;
    call.views = meta?.views;
    call.hashes = meta?.hashes;
    call.counts = { pictures: meta?.pictures ?? 0, texts: meta?.texts ?? 0 };
  }
  return calls;
}

/**
 * For speed, the critical checks' second ask (judge_prompt.md §4) goes out with the first wave, as
 * per-check calls; it's used only where the group call says not_met. A third call, when the two
 * disagree, is the only one that needs a second wave. harness.json judge.criticalUpfront: false turns it off.
 */
function withUpfrontCritical(calls, task, taskConfig) {
  if (taskConfig?.judge?.criticalUpfront === false) return calls;
  const critical = task.checks.filter((c) => c.critical).map((c) => c.id);
  return [...calls, ...critical.map((id) => criticalCall(id, String(task.items[id].group), 1))];
}

/**
 * The scorer folder for a run's snapshot: the one snapshotted with the task, or, for a run prepared
 * before scorers were snapshotted, a copy of the task's current scorer made at `fallbackInto`.
 * Returns { dir, own, from }.
 */
function scorerFor(snapshot, taskName, fallbackInto) {
  const own = path.join(snapshot, 'scorer');
  if (hasScorer(own)) return { dir: own, own: true, from: null };
  const config = loadConfig();
  const site = taskSite(config, taskName);
  const from = path.join(site.taskDir, config.tasks[taskName]?.scorer ?? 'scorer');
  snapshotScorer(from, fallbackInto);
  return { dir: fallbackInto, own: false, from };
}

/** The run's scorer, loaded with its snapshot's rubric (the task's scorer if the snapshot has none). */
async function runScorer(snapshot, scorerDir = null, taskName = null) {
  const dir = scorerDir ?? scorerFor(snapshot, taskName, path.join(snapshot, 'scorer')).dir;
  return loadTaskScorer(snapshot, { scorer: dir });
}

function dispatchJudges(calls, { model, effort, then }) {
  say('', `DISPATCH  ${calls.length} Agent call${calls.length === 1 ? '' : 's'}, one per judge call below. Send them together in one message;`);
  say('          each one with exactly its values. The judges are blind: add nothing to a prompt or description.');
  for (const call of calls) {
    say('', `  subagent_type: check-judge`, `  model: ${model}`, `  effort: ${effort}`, `  description: judge ${call.id}`, `  prompt: Your folder is ${call.dir}. Read BRIEF.md there and follow it.`);
  }
  say('', `THEN  ${then}`);
}

async function stageDir(state, session) {
  const { evalDir, snapshot } = dirPaths(state);
  const config = loadConfig();
  const files = readTaskDir(path.join(snapshot, 'task'), "The run's copy of its task");
  const task = describeTask(files);
  const views = task.views.map((v) => v.id);
  const parts = state.captureParts ?? [{ n: 1, views, brief: path.join(evalDir, 'capture', 'BRIEF.md') }];
  const putBack = putBackScriptSaves(state, evalDir);
  const noLog = mergeCaptureParts(evalDir, parts, views, missingSaves(snapshot, evalDir), proseAcceptedAt(state));
  const cap = captureStatus(evalDir, views);
  if (noLog.length || cap.problems.length) {
    // Only the parts that came back short go again.
    const hit = (v) => cap.problems.some((x) => new RegExp(`\\b${v}\\b`).test(x));
    const short = parts.filter((p) => noLog.includes(p) || p.views.some(hit));
    // A view the script was to finish, and didn't, goes to an agent whole (in its harness.json part).
    const orphans = views.filter((v) => hit(v) && !parts.some((p) => p.views.includes(v)));
    if (orphans.length) {
      const extra = wholeViewParts(state, { evalDir, files, task, config, views: orphans, taken: parts.map((p) => p.n) });
      state.captureParts = [...parts, ...extra];
      short.push(...extra);
      saveState(state);
    }
    say(`STOP  CAPTURE INCOMPLETE  ${[noLog.length ? `no log from part${noLog.length === 1 ? '' : 's'} ${noLog.map((p) => p.n).join(', ')}` : '', ...cap.problems].filter(Boolean).join('; ')}.`);
    // Each part going out again is told what came back wrong (its BRIEF.md's retry note); a part new this time isn't.
    noteCaptureRetry(state, { cap, parts: state.captureParts, noLog, redo: (short.length ? short : parts).filter((p) => parts.includes(p)), putBack });
    say('Each part going out again has a note at the top of its BRIEF.md naming what came back wrong.');
    say('Dispatch these parts once more with the same values. If they come back incomplete again:', `  node tools/pilot.mjs drop ${state.run} "capture failed twice"`);
    dispatchCapture(state, short.length ? short : parts);
    process.exitCode = 1;
    return;
  }
  // The script's check over the merged capture: the expected saves still missing after the agents.
  const check = checkScripted({ snapshot, evalDir });
  const stillMissing = check ? Object.entries(check.views).flatMap(([v, e]) => e.todo.filter((t) => !t.resolved).map((t) => `${t.base}${t.saves.length ? ` (${t.saves.join(', ')})` : ''}`)) : null;
  if (state.v3?.scripted) state.v3.scripted.missingAfter = stillMissing;
  // G1: a view the capture found broken, or whose route the harness couldn't load.
  const broken = { ...cap.broken };
  for (const [view, paths] of Object.entries(task.pathsByView)) {
    const bad = paths.filter((p) => state.v3?.brokenRoutes?.[p] !== undefined);
    if (bad.length && !broken[view]) broken[view] = `route not served: ${bad.map((p) => `${p} (${state.v3.brokenRoutes[p]})`).join(', ')}`;
  }
  state.session = session;
  setActive(activeEntry(state, session, 'staging'));
  stopPreview(state.site, state.preview?.pid);
  const captureRuns = parts.map((p) => findTranscript({ agentType: 'capture', marker: p.brief, since: state.builtMs })).filter(Boolean);
  state.capture = {
    ...cap.counts, parts: parts.length,
    models: [...new Set(captureRuns.flatMap((r) => r.models ?? []))], efforts: [...new Set(captureRuns.flatMap((r) => r.efforts ?? []))],
    dispatchedEffort: captureRuns[0]?.dispatchedEffort ?? null, notOffered: Object.fromEntries(Object.entries(cap.statuses).filter(([, s]) => s?.notOffered?.length).map(([v, s]) => [v, s.notOffered])),
    settled: settledViews(cap.statuses), proseAccepted: proseAcceptedViews(cap.statuses) };
  state.v3.broken = broken;

  if (state.judgeMode !== 'grouped') {
    throw new Stop(`Judging mode "${state.judgeMode}" needs the Messages API runner, which isn't built yet (it needs an API key and a pinned model). Use grouped mode for now.`);
  }
  const calls = withUpfrontCritical(planCalls(snapshot, 'grouped'), task, config.tasks[state.task]);
  stageV3Calls({ state, evalDir, snapshot, calls, jobName: 'judging-job' });
  state.judging = { mode: 'grouped', calls, startedMs: Date.now() };
  state.stagedMs = Date.now();
  state.status = 'staged';
  saveState(state);
  setActive(activeEntry(state, session, 'judge', calls.map((c) => c.dir)));

  say(`STAGED  ${state.run}`);
  say(`  capture  ${cap.counts.screens} screenshots, ${cap.counts.texts} text files; views with files: ${cap.counts.statesWithFiles.length} of ${views.length}`);
  if (state.v3?.scripted) {
    say(`  script   ${state.v3.scripted.summary}; agent parts ${parts.length ? parts.map((p) => `${p.n} (${p.views.join(', ')})`).join(', ') : 'none'}`);
    if (stillMissing?.length) say(`  check    capture: saves still missing after the agents, with no step logged as not offered: ${stillMissing.join(', ')}. RUN.md lists them.`);
  }
  const offered = Object.entries(state.capture.notOffered);
  if (offered.length) say(`  steps the design doesn't offer: ${offered.map(([v, s]) => `${v} (${s.length})`).join(', ')}`);
  const settled = Object.entries(state.capture.settled ?? {});
  if (settled.length) say(`  settled  ${settled.map(([v, x]) => `${v} logged ${x.from}, counted ${x.to}${x.prose ? ' (read from the log\'s prose)' : ''}`).join('; ')}: every save it didn't make is logged as not offered, with a reason`);
  const fromProse = Object.entries(state.capture.proseAccepted ?? {});
  if (fromProse.length) say(`  prose    taken as not offered from the log's prose after one retry, with no unsaved list or evidence: ${fromProse.map(([v, s]) => `${v} (${s.join(', ')})`).join('; ')}. RUN.md flags them.`);
  if (Object.keys(broken).length) say(`  G1       broken: ${Object.entries(broken).map(([v, r]) => `${v} (${r})`).join('; ')}`);
  sayEffort('effort   ', 'the capture agent', state.captureEffort, state.capture);
  say(`  judging  grouped mode: ${calls.length} calls (${calls.map((c) => `${c.call} ${c.items.length}`).join(', ')})`);
  dispatchJudges(calls, { model: state.judgeModel, effort: state.judgeEffort, then: `when they have all returned:  node tools/pilot.mjs record ${state.run}` });
}

/**
 * Check every call that has no settled answer yet, with the task's scorer (judge_schemas.json and
 * judge_prompt.md §3): lib/v3/judging.mjs's settleAnswers(). Returns the calls to dispatch again
 * (an invalid answer, up to three asks in all: the whole call, or only its invalid items alone when
 * the rest are valid) and new critical re-asks. (`failed` stays empty: after three asks the items
 * still invalid have no valid answer, and the scorer gives the run no score and says to rerun the judge.)
 */
function settleCalls({ state, judging, snapshot, scorer, evalDir, outDir }) {
  const failed = [];
  const { again } = settleAnswers({
    calls: judging.calls, scorer, outDir, maxAsks: MAX_ASKS,
    stageAlone: (specs) => stageV3Calls({ state, evalDir, snapshot, calls: specs, jobName: `judging-alone-${Date.now()}` }),
  });
  if (failed.length || again.length) return { again, fresh: [], failed };
  // Every call answered: the re-asks the scorer says are owed (a second call, and a third when they
  // disagree): the critical tier's, and from revision 9 a firing guard's, on the views of the call it fired in.
  const groupOf = (id) => String(scorer.rubric.items[id]?.group ?? '');
  const owed = scorer.owedReasks
    ? scorer.owedReasks({ rubric: scorer.rubric, calls: judging.calls })
    : scorer.criticalOwed(judging.calls, groupOf, scorer.rubric.critical);
  const fresh = owed.map(({ item, group, attempt, guard }) => criticalCall(item, group, attempt, !!guard));
  if (fresh.length) {
    stageV3Calls({ state, evalDir, snapshot, calls: fresh, jobName: `judging-critical-${Date.now()}` });
    judging.calls.push(...fresh);
  }
  return { again, fresh, failed };
}

/** One line for a call that goes out again: its problems, and for an ask of some items alone, which and how many answers were kept. */
function againText(call) {
  const what = call.alone ? `${call.items.join(', ')} asked again alone (the call's ${call.kept} other answer${call.kept === 1 ? '' : 's'} kept)` : 'asked again';
  return `${call.call}: ${what}: ${call.problems.slice(0, 4).join('; ')}`;
}

/**
 * Copy each call's brief, call, answer and record (not the pictures) into <outDir>/judging/. A call
 * whose invalid items were asked again alone has the merged answer.json, and its record says which
 * items went alone and what each ask held (call.asks); each ask's own answer is in judging-attempts/.
 */
function keepCalls(judging, outDir) {
  const kept = [];
  for (const call of judging.calls) {
    const into = path.join(outDir, 'judging', call.call);
    fs.mkdirSync(into, { recursive: true });
    for (const name of ['BRIEF.md', 'call.md', 'call.json', 'answer.json']) {
      if (fs.existsSync(path.join(call.dir, name))) fs.copyFileSync(path.join(call.dir, name), path.join(into, name));
    }
    // The judges that answered: the call's own, and those of its asks of items alone.
    const runs = [call.dir, ...(call.aloneDirs ?? [])].map((marker) => findTranscript({ agentType: 'check-judge', marker, since: judging.startedMs })).filter(Boolean);
    const record = {
      call: call.call, group: call.group, items: call.items, mode: call.mode, critical: !!call.critical,
      format: call.format, attempts: call.attempts, problems: call.problems ?? [],
      ...(call.asks?.length ? { asks: call.asks } : {}),
      ...(call.reaskedAlone?.length ? { reaskedAlone: call.reaskedAlone, merged: !!call.merged } : {}),
      models: [...new Set(runs.flatMap((r) => r.models ?? []))], efforts: [...new Set(runs.flatMap((r) => r.efforts ?? []))],
      dispatchedEffort: runs.find((r) => r.dispatchedEffort)?.dispatchedEffort ?? null,
      hashes: call.hashes, counts: call.counts,
      transport: 'Claude Code check-judge agent (no prompt cache, no structured-output format: the harness checks the schema)',
    };
    writeJson(path.join(into, 'record.json'), record);
    kept.push(record);
  }
  return kept;
}

/**
 * Score a settled judging and write score.json and score.md into outDir. The calls are saved into
 * <outDir>/judging/ first, and the task's scorer scores those saved answers: the same files, and
 * the same code, as `node scorer/score.mjs --judging <outDir>/judging` would read.
 * scorerLabel: where the run keeps the scorer it was scored with (eval/task/scorer, normally).
 */
function scoreJudging({ state, judging, scorer, scorerLabel, outDir, judgeModel, judgeEffort }) {
  const records = keepCalls(judging, outDir);
  const { score, final } = scorer.grade({
    rubric: scorer.rubric, schemas: scorer.schemas, calls: scorer.readJudging(path.join(outDir, 'judging')),
    diff: state.v3?.diff ?? { fired: {} }, broken: state.v3?.broken ?? {}, maxAsks: MAX_ASKS,
    // Stack tasks: the functional layer's results and the restore flag, for the task's scorer.
    ...(state.stack ? { functional: state.v3?.functional ?? null, restore: state.v3?.restore ?? null, checks: state.v3?.checks ?? null } : {}),
  });
  const models = [...new Set(records.flatMap((r) => r.models))];
  const efforts = [...new Set(records.flatMap((r) => r.efforts))];
  // The effort each judge call was dispatched with (its Agent call's), for the effort check.
  const dispatched = [...new Set(records.map((r) => r.dispatchedEffort).filter(Boolean))];
  Object.assign(score, {
    task: state.task, variant: '', mode: judging.mode,
    judge: `${judgeModel} → ${models.join(', ') || 'unresolved'}, effort ${judgeEffort} → ${efforts.join(', ') || 'unresolved'}`,
    calls: records.map((r) => ({ call: r.call, items: r.items.length, attempts: r.attempts, ...(r.reaskedAlone ? { alone: r.reaskedAlone } : {}), models: r.models, efforts: r.efforts })),
    scorer: { dir: scorerLabel, rubric_sha256: scorer.rubric.sha256 },
  });
  writeJson(path.join(outDir, 'score.json'), score);
  const md = [`# Score`, '', ...v3ScoreLines(score), '', '## Explanations', ''];
  for (const item of score.items) md.push(`- **${item.id}** (${item.verdict}): ${String(item.explanation ?? '').replace(/\n/g, ' ')}`);
  for (const [id, answer] of Object.entries(final).filter(([id]) => !score.items.some((i) => i.id === id))) {
    md.push(`- **${id}** (${answer.verdict}, ${answer.calls?.join(', ')}): ${String(answer.explanation ?? '').replace(/\n/g, ' ')}`);
  }
  writeText(path.join(outDir, 'score.md'), `${md.join('\n')}\n`);
  return { score, models, efforts, dispatched };
}

async function recordDir(state) {
  const { evalDir, snapshot } = dirPaths(state);
  const judging = state.judging;
  // The scorer snapshotted at prepare (finish copies the snapshot, scorer/ included, into eval/task/).
  const which = scorerFor(snapshot, state.task, path.join(snapshot, 'scorer'));
  const scorer = await runScorer(snapshot, which.dir);
  const { again, fresh, failed } = settleCalls({ state, judging, snapshot, scorer, evalDir, outDir: evalDir });
  saveState(state);
  if (failed.length) {
    throw new Stop(
      `JUDGE INCOMPLETE  ${failed.map((c) => `${c.call}: ${c.problems.slice(0, 3).join('; ')}`).join(' | ')}\n` +
        `The answer was invalid twice, so the judging failed:  node tools/pilot.mjs drop ${state.run} "the judge failed twice"`,
    );
  }
  if (again.length || fresh.length) {
    say(`RECORD  ${state.run}: ${again.length ? `${again.length} answer${again.length === 1 ? '' : 's'} invalid, asked again (up to ${MAX_ASKS} asks in all)` : ''}${again.length && fresh.length ? '; ' : ''}${fresh.length ? `${fresh.length} re-ask${fresh.length === 1 ? '' : 's'} (${fresh.map((c) => c.call).join(', ')})` : ''}`);
    for (const call of again) say(`  ${againText(call)}`);
    setActive(activeEntry(state, state.session, 'judge', judging.calls.filter((c) => !c.answers).map(pendingDir)));
    dispatchJudges([...again, ...fresh], { model: state.judgeModel, effort: state.judgeEffort, then: `when they have all returned:  node tools/pilot.mjs record ${state.run}` });
    return;
  }
  const { score, models, efforts, dispatched } = scoreJudging({ state, judging, scorer, scorerLabel: 'eval/task/scorer', outDir: evalDir, judgeModel: state.judgeModel, judgeEffort: state.judgeEffort });
  state.judge = { models, efforts, dispatchedEffort: dispatched.length === 1 ? dispatched[0] : null };
  clearActive(state.run);
  for (const dir of judging.calls.flatMap(callDirs)) fs.rmSync(dir, { recursive: true, force: true });
  state.status = 'scored';
  const warnings = [];
  if (!which.own) warnings.push(`prepared before scorers were snapshotted: scored with the task's scorer as it was at record time (${which.from}), kept in eval/task/scorer`);
  if (score.pending.length) warnings.push(`the run needs a recapture before it counts: cannot_verify on ${score.pending.join(', ')}`);
  if (score.total === null && score.unjudged.length) warnings.push(`no score: no valid, final answer for ${score.unjudged.join(', ')} after ${MAX_ASKS} asks. Every item must have one, so the run is invalid: rejudge it (node tools/pilot.mjs rejudge ${state.run})`);
  const problems = judging.calls.filter((c) => (c.problems ?? []).length && c.answers).map((c) => `${c.call}: ${c.problems.join('; ')}`);
  if (problems.length) warnings.push(`answers accepted with notes: ${problems.join(' | ')}`);
  finish(state, score, warnings);
}

// ------------------------------------------------ stack tasks (Søren & Thorne at scale)
//
// A folder-format task on a site with a "stack" (lib/stack.mjs): the V3 platform, its three apps
// (storefront, Shop Desk, back office) and their services. The same commands; inside them:
//   prepare  reads the task folder (instruction.md and tests/capture.md are enough until the task is
//            designed; a task with a "judge" needs the whole judged layer), and the capture clocks
//            from the site's capture.clocks
//   start    packages the clone as one commit (packageCommit) and runs the stack's install
//   build    the diff guard; puts back the off-limits paths from the base (restoreBeforeCapture),
//            with one flag for whether the run touched any; installs again if the run changed
//            dependencies; builds; starts one stack per clock (its own ports and data, the clock in
//            ST_CLOCK); checks each API's clock; the scripted capture across the apps; capture
//            agents for whatever the script left
//   stage    merges the capture logs; runs the functional layer at every clock on fresh stacks;
//            stops the stacks; then stages the judge calls (a task with a judge) or records the
//            evidence with no score (a task without one, such as the placeholder task)

/**
 * A stack task's files, from committed state. The task folder, its judge-call builder and its scorer
 * are read as HEAD has them (git archive into the group's snapshot) when they're in this repo and
 * have no uncommitted changes. With uncommitted changes the plan stops, unless `--dirty` was given:
 * then the working copy is read and every run says so. Returns { files, provenance }.
 */
function snapshotStackTask({ args, site, taskConfig, root, builder, scorerFrom, snapshot, judged, dirtyOk }) {
  const home = taskHome(site, taskConfig);
  const inside = inRepo(root);
  const watched = [root, ...builder.map((rel) => path.join(home, rel)), ...(scorerFrom ? [scorerFrom] : [])];
  const dirty = inside ? dirtyPaths(watched) : [];
  if (dirty.length && !dirtyOk) {
    throw new Stop(
      `${args.task}'s task files have uncommitted changes, and runs are made from committed files:\n${dirty.slice(0, 15).map((l) => `  ${l}`).join('\n')}${dirty.length > 15 ? `\n  … and ${dirty.length - 15} more` : ''}\n` +
        'Commit them (or set them aside) and prepare again. Nothing was started. (Only if the user asks to run the working copy as it is: add --dirty, and the run will be marked.)',
    );
  }
  const now = head();
  const provenance = {
    repoCommit: now.commit, taskPath: inside ? repoRel(root) : root,
    taskTree: null, taskRevision: null, taskDirty: dirty.length ? dirty : null,
  };
  if (inside && !dirty.length && now.commit) {
    // Committed state: what HEAD holds, binary files included.
    exportTree(now.commit, repoRel(root), path.join(snapshot, 'task'));
    for (const rel of builder) {
      const bytes = showFile(now.commit, repoRel(path.join(home, rel)));
      if (!bytes) throw new Stop(`${args.task}'s judge-call builder isn't committed: ${repoRel(path.join(home, rel))}`);
      fs.mkdirSync(path.join(snapshot, 'build'), { recursive: true });
      fs.writeFileSync(path.join(snapshot, 'build', path.basename(rel)), bytes);
    }
    if (scorerFrom) exportTree(now.commit, repoRel(scorerFrom), path.join(snapshot, 'scorer'));
    provenance.taskTree = git(REPO, 'rev-parse', `${now.commit}:${repoRel(root)}`).stdout.trim() || null;
    provenance.taskRevision = taskRevision(path.basename(home), repoRel(root), now.commit);
  } else {
    // A task outside this repo, or a working copy run with --dirty: the files as they are on disk.
    writeSnapshot(readStackTaskDir(root, `The task folder for ${args.task}`, { judged }), path.join(snapshot, 'task'));
    for (const rel of builder) {
      fs.mkdirSync(path.join(snapshot, 'build'), { recursive: true });
      fs.copyFileSync(path.join(home, rel), path.join(snapshot, 'build', path.basename(rel)));
    }
    if (scorerFrom) snapshotScorer(scorerFrom, path.join(snapshot, 'scorer'));
  }
  return { files: readStackTaskDir(path.join(snapshot, 'task'), `The task folder for ${args.task}`, { judged }), provenance };
}

/** The base a stack task starts from: a folder of this repo at the pinned commit, or a tag of a source repo. */
function stackBase({ args, site, taskConfig }) {
  const ref = taskConfig.baseRef ?? taskConfig.tag;
  if (site.base) {
    if (!ref) throw new Stop(`harness.json: ${args.task} pins no base ("baseRef": a tag such as <app>/base-1, or a commit).`);
    const found = baseAt(ref, site.base);
    // No agent instructions may ship in the base (STRUCTURE.md): the agent would read them as the repo's own.
    const planted = agentFiles(listTree(found.commit, found.path));
    if (planted.length) throw new Stop(`The base at ${ref} (${found.commit.slice(0, 7)}:${found.path}) holds ${planted.join(', ')}. A base never ships agent instructions. Nothing was started.`);
    return { ref, commit: found.commit, tree: found.tree, basePathAtRef: found.path, has: (rel) => git(REPO, 'cat-file', '-e', `${found.commit}:${found.path}/${rel.replace(/\/$/, '')}`).ok };
  }
  const commit = tagCommit(site.sourceRepo, ref);
  if (!commit) throw new Stop(`The source repo of ${site.name} has no "${ref}" tag, which ${args.task} starts from. Nothing was started.\n  source repo: ${site.sourceRepo}`);
  return { ref, commit, tree: null, basePathAtRef: null, has: (rel) => git(site.sourceRepo, 'cat-file', '-e', `${commit}:${rel.replace(/\/$/, '')}`).ok };
}

async function prepareStack({ args, config, efforts, taskConfig, site, promptFile, dirtyOk }) {
  if (args.variant) throw new Stop(`${args.task} has no variants, so "${args.variant}" doesn't apply. Leave the variant out.`);
  if (promptFile) throw new Stop('--prompt-file is for task files with variants; a folder-format task sends its instruction.md as it is.');
  const stack = stackOf(site);
  const judged = !!taskConfig.judge;
  const root = taskRoot(site, taskConfig);
  const home = taskHome(site, taskConfig);
  // Read once from disk to check the folder before anything is claimed.
  readStackTaskDir(root, `The task folder for ${args.task}`, { judged });
  const judge = taskConfig.judge ?? {};
  const builder = judged ? [judge.builder ?? 'build/build_judge_calls.py', ...(judge.helpers ?? ['build/build_task.py'])] : [];
  for (const rel of builder) {
    if (!fs.existsSync(path.join(home, rel))) throw new Stop(`${args.task}'s judge-call builder isn't there: ${path.join(home, rel)}`);
  }
  const scorerFrom = judged ? path.join(home, taskConfig.scorer ?? 'scorer') : null;
  const base = stackBase({ args, site, taskConfig });
  // A restore path that isn't in the base would never be put back: say so now, not after a run.
  for (const rel of taskConfig.restoreBeforeCapture ?? []) {
    if (!base.has(rel)) throw new Stop(`harness.json: ${args.task} restores ${rel} before the capture, but its base (${base.ref}, ${base.commit.slice(0, 7)}) has no such path.`);
  }
  checkInstall();
  if (judged && !fs.existsSync(path.join(ROOT, '.claude', 'agents', 'check-judge.md'))) throw new Stop('.claude/agents/check-judge.md is missing.');
  const floor = args.model === 'floor';
  const oracle = args.model === 'oracle';
  const { group, runs } = claimRuns({
    runsDir: RUNS, groupsDir: path.join(STATE, 'groups'), base: `${stamp()}-${args.task}-${args.model}`, n: args.n,
  });
  const snapshot = path.join(STATE, 'groups', group, 'task');
  let files;
  let provenance;
  try {
    ({ files, provenance } = snapshotStackTask({ args, site, taskConfig, root, builder, scorerFrom, snapshot, judged, dirtyOk }));
    if (oracle && !String(files['solution/solution.patch'] ?? '').trim()) {
      throw new Stop(`An oracle run applies the task's reference solution, and ${args.task} has no task/solution/solution.patch (or it's empty). Nothing was started.`);
    }
  } catch (error) {
    // Give the claimed names back: nothing was planned.
    for (const run of runs) fs.rmSync(path.join(RUNS, run), { recursive: true, force: true });
    fs.rmSync(path.join(STATE, 'groups', group), { recursive: true, force: true });
    throw error;
  }
  const task = describeStackTask(files, { apps: stack.apps });
  const clocks = runClocks(site, { listed: taskConfig.clocks ?? null, views: task.views });
  const scorer = judged ? await loadTaskScorer(snapshot, { scorer: path.join(snapshot, 'scorer'), tests: path.join(snapshot, 'task', 'tests') }) : null;
  const mtimes = Object.keys(files).map((rel) => fs.existsSync(path.join(root, rel)) ? fs.statSync(path.join(root, rel)).mtime : new Date(0));
  const taskFileMtime = localIso(new Date(Math.max(...mtimes)));
  writeJson(path.join(STATE, 'groups', group, 'group.json'), { group, runs, createdAt: localIso() });
  for (const [index, run] of runs.entries()) {
    saveState({
      run, group, k: args.n > 1 ? index + 1 : null, n: args.n,
      task: args.task, variant: '', model: args.model, effort: floor || oracle ? null : args.effort,
      ...siteFields(site),
      format: 'dir', stack: true, judged, placeholder: task.placeholder, clocks, floor, oracle, snapshot,
      judgeMode: judged ? (judge.mode ?? 'grouped') : null,
      noBrowser: taskConfig.promptClosing ?? null,
      snapshotFiles: Object.keys(files).length,
      captureModel: config.captureModel ?? 'sonnet', captureEffort: efforts.capture,
      judgeModel: judge.model ?? config.judgeModel ?? 'opus', judgeEffort: judge.effort ?? efforts.judge,
      tag: base.ref, commit: base.commit, baseCommit: base.commit, baseTree: base.tree, basePathAtRef: base.basePathAtRef,
      ...provenance,
      taskFile: `${provenance.taskPath}/ (folder)`, taskFileMtime,
      promptBody: files['instruction.md'].replace(/\n+$/, ''), promptHow: 'instruction.md as written',
      states: task.views.map((v) => v.id),
      runDir: path.join(RUNS, run), site: null, recordDir: recordDirFor(home, run),
      status: 'planned', createdAt: localIso(),
    });
  }
  const who = floor ? 'floor (the untouched base, no task-runner)' : oracle ? 'oracle (the reference solution applied, no task-runner)' : `on ${args.model} at ${args.effort} effort`;
  say(`PLAN  ${args.task} ${who}, ${args.n} run${args.n > 1 ? 's' : ''}`);
  if (task.placeholder) say('  PLACEHOLDER  this task only tests the harness: nothing in it is the real task, and nothing is scored');
  say(`  site       ${site.name} (${site.id}), served as a stack: ${Object.keys(stack.origins).join(', ')}`);
  say(`  task       ${provenance.taskPath}/ at ${provenance.taskDirty ? `the working copy (UNCOMMITTED CHANGES, --dirty: every run is marked)` : `${String(provenance.repoCommit ?? '').slice(0, 7)} (committed)`}${provenance.taskRevision ? `, revision ${provenance.taskRevision}` : ''}: ${task.views.length} views${task.hasCaptureScript ? ', a capture script' : ''}${task.hasFunctional ? ', a functional layer' : ''}`);
  say(`  clocks     ${Object.entries(clocks).map(([k, v]) => `${k} ${v}`).join(' · ')} (one stack each)`);
  say(`  judging    ${judged ? `${judge.mode ?? 'grouped'} mode, check-judge on ${judge.model ?? config.judgeModel ?? 'opus'} at ${judge.effort ?? efforts.judge} effort; scorer ${repoRel(scorerFrom)} (${scorer.rubric.pointsPossible} points)` : 'none: the run is recorded with its evidence and no score'}`);
  say(`  effort     ${floor || oracle ? '' : `task-runner ${args.effort} · `}capture ${efforts.capture}${judged ? ` · judge ${judge.effort ?? efforts.judge}` : ''}`);
  say(`  base       ${site.base ? `${base.ref} @ ${base.commit.slice(0, 7)}: ${base.basePathAtRef}, tree ${base.tree.slice(0, 7)}` : `${base.ref} @ ${base.commit.slice(0, 7)}`}${site.packageCommit ? ', shipped as one packaged commit' : ''}`);
  say(`  runs       ${runs.join('\n             ')}`);
  say(`  records    ${repoRel(recordDirFor(home, runs[0]))}${runs.length > 1 ? ' (and the others beside it)' : ''}; workspaces in ${repoRel(RUNS)}/`);
  const agents = [floor || oracle ? null : 'task-runner', task.hasCaptureScript ? null : 'capture', judged ? 'check-judge' : null].filter(Boolean);
  if (agents.length) {
    say('', `CHECK  the Agent tool lists the agent types ${agents.join(', ')}${task.hasCaptureScript ? ' (and capture, for any view the script leaves)' : ''}. If any is missing, this session started`);
    say('       before its file existed: stop here and ask the user to restart Claude Code. Never use another agent type instead.');
  }
  say('', `NEXT  ${args.n > 1 ? 'for each run in turn, starting with:  ' : ''}node tools/pilot.mjs start ${runs[0]}`);
}

/** The env the scripted capture, its check and the functional layer get: the kit and its settings. */
const kitEnv = (evalDir) => ({ CAPTURE_KIT: path.join(evalDir, 'capture', 'kit.json'), CAPTURE_KIT_MODULE: KIT });

/**
 * The task's page compares for this run (lib/compare.mjs): each spec's pages rendered on the run's
 * stacks, then compared with the base's text, which is kept per base tree and settings. A floor run's
 * renders become the base's when there are none yet; otherwise a fresh copy of the base is rendered.
 */
async function runPageCompare(state, { site, stack, taskConfig, evalDir, kitFile }) {
  const specs = compareSpecs(taskConfig.pageCompare, state.clocks);
  if (!specs.length) return null;
  if (!site.base || !state.baseTree) return { why: "it needs a site whose base is in this repo (a pinned tree to render)", guards: [] };
  const renders = {};
  const results = {};
  for (const spec of specs) {
    renders[spec.guard] = path.join(evalDir, 'compare', spec.guard);
    results[spec.guard] = renderPages({ kitFile, spec, outDir: renders[spec.guard] });
  }
  const key = baselineKey({ baseTree: state.baseTree, specs, stack });
  let baseline = readBaseline(key);
  if (!baseline && state.floor && Object.values(results).every((r) => r.pages.every((p) => p.ok))) {
    baseline = writeBaseline(key, renders, { baseTree: state.baseTree, from: `the floor run ${state.run}` });
  }
  if (!baseline) {
    try {
      baseline = await makeBaseline(state, { site, stack, taskConfig, specs, key, kitFile });
    } catch (error) {
      return { key, why: `the base's pages couldn't be rendered: ${String(error.message ?? error).split('\n')[0].slice(0, 300)}`, guards: [] };
    }
  }
  const guards = specs.map((spec) => comparePages({ spec, runDir: renders[spec.guard], baseDir: path.join(baseline.dir, 'texts', spec.guard), runResult: results[spec.guard] }));
  return { key, baseline: { from: baseline.from, at: baseline.at }, guards };
}

/**
 * Renders the base's pages for a page compare, once per key: a fresh export of the pinned base,
 * installed and built, one stack per clock the specs read (on ports claimed for this run, with data
 * from the seed), the same renderer, then everything but the texts removed. A second run that needs
 * the same baseline waits for the first.
 */
async function makeBaseline(state, { site, stack, taskConfig, specs, key, kitFile }) {
  const dir = path.join(BASELINES, key);
  const lock = `${dir}.lock`;
  fs.mkdirSync(BASELINES, { recursive: true });
  if (!claimDir(lock)) {
    for (let i = 0; i < 600; i += 1) {
      const made = readBaseline(key);
      if (made) return made;
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    throw new Error("another run was rendering the base's pages and didn't finish within 10 minutes");
  }
  const checkout = path.join(dir, 'site');
  const started = [];
  let ports = [];
  try {
    fs.rmSync(checkout, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    exportBase({ commit: state.baseCommit, basePath: state.basePathAtRef, tree: state.baseTree, site: checkout, packaging: site.packageCommit, repo: REPO });
    installStack({ site: checkout, stack });
    const built = buildStack({ site: checkout, stack, timeoutSec: loadConfig().clone?.buildTimeoutSec ?? 300 });
    if (!built.ok) throw new Error(`the base's build failed: ${tail(built.log, 3).replace(/\n/g, ' ')}`);
    const letters = [...new Set(specs.flatMap((spec) => spec.clocks))];
    const per = stack.portVars.length;
    ports = await claimPorts(state.run, letters.length * per, { portBase: stack.portBase, portMax: stack.portMax, label: `${state.run} base pages` });
    const stacks = {};
    await Promise.all(letters.map(async (letter, i) => {
      const own = ports.slice(i * per, (i + 1) * per);
      const dataDir = path.join(checkout, '.data', 'harness', letter);
      fs.mkdirSync(dataDir, { recursive: true });
      const env = stackEnv(stack, { ports: own, clock: state.clocks[letter], dataDir, extra: taskConfig.stackEnv ?? {} });
      const origins = stackOrigins(stack, env);
      const logFile = path.join(dir, `stack-${letter}.log`);
      const pid = startStack({ site: checkout, stack, env, logFile });
      started.push({ pid, ports: own });
      await waitReady({ stack, origins, pid, logFile });
      stacks[letter] = origins;
    }));
    const baseKit = path.join(dir, 'kit.json');
    writeJson(baseKit, { ...readJson(kitFile), evalDir: dir, baseUrl: stacks[letters[0]].web, stacks });
    const renders = {};
    for (const spec of specs) {
      renders[spec.guard] = path.join(dir, 'render', spec.guard);
      const result = renderPages({ kitFile: baseKit, spec, outDir: renders[spec.guard] });
      const failed = result.pages.filter((p) => !p.ok);
      if (failed.length) throw new Error(`the base's ${failed.map((p) => `${p.path} at ${p.clock}`).join(', ')} didn't render (${failed[0].error})`);
    }
    return writeBaseline(key, renders, { baseTree: state.baseTree, from: 'a fresh copy of the base' });
  } finally {
    for (const s of started) stopStack({ pid: s.pid, ports: s.ports });
    for (const port of ports) fs.rmSync(path.join(PORTS, `${port}.json`), { force: true });
    fs.rmSync(checkout, { recursive: true, force: true });
    fs.rmSync(path.join(dir, 'render'), { recursive: true, force: true });
    fs.rmSync(lock, { recursive: true, force: true });
  }
}

/** Starts (or restarts) one clock's stack and waits for it: fresh data from the seed, its ports, its clock. */
async function launchStack(state, letter, { site, stack, taskConfig }) {
  const s = state.stacks[letter];
  fs.rmSync(s.dataDir, { recursive: true, force: true });
  fs.mkdirSync(s.dataDir, { recursive: true });
  const env = stackEnv(stack, { ports: s.ports, clock: s.clock, dataDir: s.dataDir, extra: taskConfig.stackEnv ?? {} });
  s.env = env;
  s.origins = stackOrigins(stack, env);
  s.pid = startStack({ site: state.site, stack, env, logFile: s.log });
  saveState(state);
  const seconds = await waitReady({ stack, origins: s.origins, pid: s.pid, logFile: s.log });
  const clockCheck = await probeClock({ stack, origins: s.origins, clock: s.clock, timeZone: site.capture?.timezone ?? null });
  return { seconds, clockCheck };
}

/** One stack per capture clock, side by side: ports claimed for all of them, then each started and waited for. */
async function startClockStacks(state, { site, stack, taskConfig, evalDir }) {
  const letters = Object.keys(state.clocks);
  const per = stack.portVars.length;
  const ports = await claimPorts(state.run, letters.length * per, { portBase: stack.portBase, portMax: stack.portMax, label: state.run });
  state.stacks = {};
  letters.forEach((letter, i) => {
    state.stacks[letter] = {
      clock: state.clocks[letter], ports: ports.slice(i * per, (i + 1) * per),
      // Inside the clone's .data/, which the platform's .gitignore already leaves out.
      dataDir: path.join(state.site, '.data', 'harness', letter),
      log: path.join(evalDir, 'stack', `${letter}.log`),
    };
  });
  saveState(state);
  await Promise.all(letters.map(async (letter) => {
    const { seconds, clockCheck } = await launchStack(state, letter, { site, stack, taskConfig });
    Object.assign(state.stacks[letter], { readySeconds: seconds, clockCheck });
  }));
  saveState(state);
}

/** Stops every stack the run started and gives its ports back. Safe to call more than once, and on any run. */
function stopStacks(state) {
  for (const s of Object.values(state.stacks ?? {})) {
    if (s.pid) {
      s.stopped = stopStack({ pid: s.pid, ports: s.ports ?? [] });
      s.pid = null;
    }
  }
  if (state.run) releasePorts(state.run);
}

// ------------------------------------------------- stacks started again during the capture
//
// A stack can die while its run captures: on 2026-11-30 another run's task-runner ran `pkill -f
// "scripts/dev.mjs start"` and took four stacks down mid-capture. `restart <run>` starts again every
// stack of the run that is down, and `stage` does the same before anything else. A stack starts again
// as it was: the same env (its ports, its clock, its data folders), the same log, and no wipe, so what
// the capture has done so far stays. Each restart is recorded in the run's state (stackRestarts) and
// RUN.md, and the capture parts with views at those clocks go out again, once, with a note.

/** Whether a stack answers: its process group's leader is there, and every app in "ready" answers within 20 seconds. */
async function stackAnswers(stack, s) {
  if (!s.pid) return { up: false, why: 'it has no process' };
  if (!processAlive(s.pid)) return { up: false, why: `its process (${s.pid}) is gone` };
  try {
    // Generous: a stack under load (three runs at once) is slow, and one that answers must not be killed.
    await waitReady({ stack, origins: s.origins, pid: null, logFile: s.log, timeoutSec: 20 });
    return { up: true };
  } catch (error) {
    return { up: false, why: `it doesn't answer (${String(error.message ?? error).split('\n')[0]})` };
  }
}

/**
 * Starts again every stack of the run that is down. Returns the restart it recorded, or null when every
 * stack answers. Stops (recording what happened) when a stack's ports are held by something else, or a
 * stack doesn't start again.
 */
async function reviveStacks(state, { site, stack, taskConfig, by, why = null, session = null }) {
  const down = [];
  for (const [letter, s] of Object.entries(state.stacks ?? {})) {
    // No pid: the harness stopped it on purpose (stopStacks, cleanup), and gave its ports back. Not a death.
    if (!s.pid) continue;
    const check = await stackAnswers(stack, s);
    if (!check.up) down.push({ letter, found: check.why });
  }
  if (!down.length) return null;
  const at = new Date().toISOString();
  const restart = { at, by, why, session, stacks: [], redone: null };
  state.stackRestarts = [...(state.stackRestarts ?? []), restart];
  const results = await Promise.all(down.map(async ({ letter, found }) => {
    const s = state.stacks[letter];
    const entry = { letter, found, oldPid: s.pid ?? null, ports: s.ports };
    try {
      // Whatever is left of it: its process group, and anything on its ports from inside its working copy.
      const held = freeStackPorts({ pid: s.pid, ports: s.ports ?? [], site: state.site });
      if (held.length) throw new Error(`port${held.length === 1 ? '' : 's'} ${held.join(', ')} ${held.length === 1 ? 'is' : 'are'} held by another process, so it can't start on the same ports`);
      s.env ??= stackEnv(stack, { ports: s.ports, clock: s.clock, dataDir: s.dataDir, extra: taskConfig.stackEnv ?? {} });
      s.origins ??= stackOrigins(stack, s.env);
      fs.appendFileSync(s.log, `\n----- ${at}: started again by pilot.mjs ${by} (${found}): the same env, ports, clock and data folder, no wipe -----\n`);
      s.pid = startStack({ site: state.site, stack, env: s.env, logFile: s.log });
      entry.pid = s.pid;
      saveState(state);
      entry.readySeconds = await waitReady({ stack, origins: s.origins, pid: s.pid, logFile: s.log });
      entry.clockCheck = await probeClock({ stack, origins: s.origins, clock: s.clock, timeZone: site.capture?.timezone ?? null });
      entry.ok = true;
    } catch (error) {
      entry.ok = false;
      entry.error = String(error.message ?? error).slice(0, 2000);
    }
    return entry;
  }));
  restart.stacks = results;
  saveState(state);
  const failed = results.filter((r) => !r.ok);
  if (failed.length) {
    throw new Stop(
      `STACK RESTART FAILED  ${failed.map((r) => `stack ${r.letter}: ${r.error.split('\n')[0]}`).join('; ')}. The run's state records it.\n` +
        `The capture can't go on without ${failed.length === 1 ? 'it' : 'them'}:  node tools/pilot.mjs drop ${state.run} "stack ${failed.map((r) => r.letter).join(', ')} died during the capture and didn't start again"`,
    );
  }
  return restart;
}

/** "agrees" or what the server's clock said instead. */
const serverClockText = (c) => (!c || c.ok === null ? 'not probed' : c.ok ? 'agrees' : `DISAGREES (${c.got}, expected ${c.expected})`);

/** The lines that say what a restart did. */
function sayRestart(restart) {
  for (const r of restart.stacks) {
    say(`  stack ${r.letter}       ${r.found}; started again on ports ${(r.ports ?? []).join(', ')}, ready in ${r.readySeconds}s; server clock ${serverClockText(r.clockCheck)}`);
  }
  say("  same          env, ports, clock and data folder as before; nothing wiped. The run's state and RUN.md record it.");
  if (restart.stacks.some((r) => r.clockCheck?.ok === false)) say('  CLOCK CHECK   a server is not at its capture clock. RUN.md says so; tell the user.');
}

/**
 * Capture parts with views at clocks whose stacks were started again since the last time this ran:
 * each gets a note at the top of its BRIEF.md (writeRestartNote). Marks those restarts as dealt with,
 * so a part goes out again once per restart, and never counts as a capture retry. Returns the parts.
 */
function partsAfterRestart(state, task, candidates = state.captureParts ?? []) {
  const pending = (state.stackRestarts ?? []).filter((r) => !r.redone && r.stacks.every((x) => x.ok));
  if (!pending.length) return [];
  const clocks = [...new Set(pending.flatMap((r) => r.stacks.map((x) => x.letter)))].sort();
  const clocksOf = (view) => task.views.find((v) => v.id === view)?.clocks ?? [];
  const hit = (view) => clocksOf(view).some((c) => clocks.includes(c));
  const parts = candidates.filter((p) => p.views.some(hit));
  for (const part of parts) {
    if (!fs.existsSync(part.brief)) continue;
    const views = part.views.filter(hit);
    writeRestartNote(part.brief, { clocks: clocks.filter((c) => views.some((v) => clocksOf(v).includes(c))), views });
  }
  const redone = { at: new Date().toISOString(), clocks, parts: parts.map((p) => p.n) };
  for (const r of pending) r.redone = redone;
  saveState(state);
  return parts;
}

/**
 * `restart <run> [why]`: starts again, as they were, the run's stacks that are down, during its capture.
 * Any session may run it (the coordinator's, after a stack was killed); the run's state records which.
 */
async function restart(argv) {
  const session = sessionOf('restart', argv);
  const state = loadState(argv[0]);
  const why = argv.slice(1).join(' ').trim() || null;
  if (!state.stack) throw new Stop(`${state.run} doesn't run on a stack site, so it has no stacks to start again.`);
  expect(state, 'built', 'restart');
  const config = loadConfig();
  const site = runSite(config, state);
  const stack = stackOf(site);
  const taskConfig = config.tasks[state.task] ?? {};
  const letters = Object.keys(state.stacks ?? {});
  const made = await reviveStacks(state, { site, stack, taskConfig, by: 'restart', why, session });
  if (!made) {
    say(`STACKS UP  ${state.run}: every stack answers (${letters.join(', ')}). Nothing was started again.`);
    return;
  }
  say(`RESTARTED  ${state.run}`);
  sayRestart(made);
  if (state.session && state.session !== session) say(`  note          this run belongs to another session (${shortSession(state.session)}); its dispatcher goes on as before.`);
  say('', `THEN  when every capture agent of the run has returned (now, if none is out):  node tools/pilot.mjs stage ${state.run}`,
    `      stage sends out again, once, the capture parts with views at clock${made.stacks.length === 1 ? '' : 's'} ${made.stacks.map((r) => r.letter).join(', ')}; that isn't a capture retry.`);
}

/** Every route the views open, on its own app's origin at the first clock, with ?now=: { path: status }. */
async function checkStackRoutes(stackOrigins_, task, now) {
  const out = {};
  for (const p of task.paths) {
    const target = new URL(p, stackOrigins_[task.pathApps[p]] ?? stackOrigins_.web);
    target.searchParams.set('now', now);
    try {
      out[p] = (await fetch(target, { redirect: 'follow', signal: AbortSignal.timeout(10000) })).status;
    } catch (error) {
      out[p] = `error: ${error.message}`;
    }
  }
  return out;
}

/** The build failed or the platform didn't start: every view is broken (G1). Scored by the task's scorer, or recorded. */
async function brokenStackRun(state, task, why, evalDir) {
  stopStacks(state);
  state.v3.broken = Object.fromEntries(task.views.map((v) => [v.id, why]));
  if (!state.judged) return finishEvidence(state, `${why}, so every view counts as broken (G1)`);
  const scorer = await runScorer(state.snapshot, null, state.task);
  const { score } = scorer.grade({ rubric: scorer.rubric, schemas: scorer.schemas, calls: [], diff: state.v3.diff, broken: state.v3.broken, functional: null, restore: state.v3.restore ?? null, checks: state.v3.checks ?? null });
  Object.assign(score, { task: state.task, variant: '', mode: `none: ${why}`, calls: [], scorer: { dir: 'eval/task/scorer', rubric_sha256: scorer.rubric.sha256 } });
  writeJson(path.join(evalDir, 'score.json'), score);
  writeText(path.join(evalDir, 'score.md'), `# Score\n\n${v3ScoreLines(score).join('\n')}\n`);
  clearActive(state.run);
  state.status = 'scored';
  return finish(state, score, [`${why}: every view counts as broken (G1), so every check scores 0. The run is valid (scoring.md §5).`]);
}

/** A stack task with no judge: write score.json as evidence with no score, RUN.md, and commit. */
function finishEvidence(state, note = null) {
  stopStacks(state);
  clearActive(state.run);
  const reason = note ?? (state.placeholder
    ? 'a placeholder task: it has no rubric, so nothing is judged or scored'
    : 'the task has no "judge" in harness.json yet, so nothing is judged or scored');
  const score = {
    format: 'evidence', task: state.task, variant: '', judged: false, total: null, reason,
    restoreTouched: state.v3?.restore?.touched ?? null,
    functional: state.v3?.functional ? functionalSummary(state.v3.functional) : null,
    checks: state.v3?.checks?.ran ? state.v3.checks.checks.map(({ id, ok, summary }) => ({ id, ok, summary })) : null,
    broken: state.v3?.broken ?? {},
  };
  writeJson(path.join(state.runDir, 'eval', 'score.json'), score);
  state.status = 'recorded';
  finish(state, score, []);
}

async function buildStackRun(state, session, config) {
  const evalDir = path.join(state.runDir, 'eval');
  state.session = session;
  setActive(activeEntry(state, session, 'building'));
  const site = runSite(config, state);
  const stack = stackOf(site);
  const taskConfig = config.tasks[state.task] ?? {};
  const files = readStackTaskDir(path.join(state.snapshot, 'task'), "The run's copy of its task", { judged: state.judged });
  const task = describeStackTask(files, { apps: stack.apps });

  state.runner = runnerOf(state);
  state.taskEndedAt = localIso();
  state.stoppedServers = stopServers(state.site);
  const changes = changesPatch(state.site, state.commit);
  writeText(path.join(evalDir, 'changes.patch'), changes.patch);
  state.changedFiles = changes.files;
  // H2-lite: the guards the diff decides, before anything is put back for the capture.
  const rules = taskConfig.diffGuard ?? {};
  const diff = diffGuard(changes.patch, rules);
  writeJson(path.join(evalDir, 'diffguard.json'), { rules, ...diff });
  state.v3 = { diff, rules };
  saveState(state);
  if (!state.floor && !changes.files.length) return dropRun(state, 'the task-runner changed nothing in the site');

  // The shop system, its client, the seeds and the message preview's files come back from the base,
  // whatever the run did to them, so no check can be passed by changing them. Touching any of them
  // is one flag (one deduction for the task's scorer, never a zero). The change stays in changes.patch.
  const restore = restoreFromBase({ site: state.site, commit: state.commit, paths: taskConfig.restoreBeforeCapture ?? [], changed: diff.files });
  writeJson(path.join(evalDir, 'restore.json'), restore);
  state.v3.restore = restore;
  state.v3.restored = restore.entries.filter((e) => e.touched).map((e) => ({ path: e.path, ok: e.ok, note: e.note }));
  if (diff.files.some((f) => /(^|\/)package(-lock)?\.json$/.test(f))) {
    try {
      state.reinstalled = installStack({ site: state.site, stack });
    } catch (error) {
      state.build = { ok: false, seconds: 0, logTail: tail(String(error.message), 40) };
      writeText(path.join(evalDir, 'build.log'), String(error.message));
      saveState(state);
      return brokenStackRun(state, task, 'the dependencies the run changed did not install', evalDir);
    }
  }

  const built = buildStack({ site: state.site, stack, timeoutSec: config.clone?.buildTimeoutSec ?? 300 });
  writeText(path.join(evalDir, 'build.log'), built.log);
  state.build = { ok: built.ok, seconds: built.seconds, logTail: built.ok ? null : tail(built.log, 40) };
  saveState(state);
  if (!built.ok) return brokenStackRun(state, task, `${stack.build.join(' ')} failed`, evalDir);

  // The repo's own checks (typecheck, unit tests) on the result, before any stack starts, so nothing
  // else runs beside them. Reported, and passed to the task's scorer; a failure doesn't stop the run.
  state.v3.checks = runChecks({ site: state.site, stack, evalDir, timeoutSec: stack.checksTimeoutSec ?? 900, extra: taskConfig.checks ?? [] });
  writeJson(path.join(evalDir, 'checks.json'), state.v3.checks);
  saveState(state);

  try {
    await startClockStacks(state, { site, stack, taskConfig, evalDir });
  } catch (error) {
    state.stackError = String(error.message ?? error).slice(0, 4000);
    saveState(state);
    if (error instanceof Stop) {
      stopStacks(state);
      throw error;
    }
    return brokenStackRun(state, task, `the platform didn't start (${state.stackError.split('\n')[0]})`, evalDir);
  }
  const letters = Object.keys(state.stacks);
  const first = letters[0];
  const capture = captureSettings(site, state.tag);
  const routes = await checkStackRoutes(state.stacks[first].origins, task, state.clocks[first]);
  writeJson(path.join(evalDir, 'routes.json'), routes);
  state.v3.routes = routes;
  state.v3.brokenRoutes = Object.fromEntries(Object.entries(routes).filter(([, s]) => typeof s !== 'number' || s >= 400));

  state.states = task.views.map((v) => v.id);
  const tileHeight = taskConfig.tileHeight ?? 2576;
  const kitFile = path.join(evalDir, 'capture', 'kit.json');
  writeJson(kitFile, {
    baseUrl: state.stacks[first].origins.web, evalDir, viewport: config.viewport, focusScale: config.focusScale ?? 2,
    clock: { now: state.clocks[first], timezone: capture.timezone, nowParam: capture.nowParam, holdAcrossPages: true },
    clocks: state.clocks, locale: capture.locale, states: state.states, text: { keepLineBreaks: true }, tileHeight, maxPicture: taskConfig.maxPicture ?? 3000,
    stacks: Object.fromEntries(letters.map((k) => [k, state.stacks[k].origins])),
    apps: { web: {}, ...(stack.apps ?? {}) }, logins: stack.logins ?? {}, storage: stack.storage ?? {},
    // How a functional check runs the platform's message sender once (functional-kit.mjs runDueMessages).
    sender: stack.sender ?? null,
  });
  // The page compares (lib/compare.mjs), before the capture writes anything: pages a guard reads by
  // their text against the base's, where a file diff can't decide (shared files). A page that reads
  // differently joins the diff guard's result for that guard.
  if (taskConfig.pageCompare) {
    state.v3.compare = await runPageCompare(state, { site, stack, taskConfig, evalDir, kitFile });
    for (const c of state.v3.compare?.guards ?? []) {
      if (c.changed.length) state.v3.diff.fired[c.guard] = { files: [], ...state.v3.diff.fired[c.guard], pages: c.changed };
    }
    writeJson(path.join(evalDir, 'compare.json'), state.v3.compare);
    writeJson(path.join(evalDir, 'diffguard.json'), { rules: state.v3.rules, ...state.v3.diff });
    saveState(state);
  }
  // The task's scripted capture first, across the three apps at every clock; then agents for what it left.
  const parts = captureParts(taskConfig, state.states);
  const scripted = taskConfig.scriptedCapture === false
    ? { ran: false, why: 'off in harness.json ("scriptedCapture": false)' }
    : runScripted({
      snapshot: state.snapshot, baseUrl: state.stacks[first].origins.web, evalDir, jobs: taskConfig.scriptedCaptureJobs ?? 6,
      timeoutSec: taskConfig.scriptedCaptureTimeoutSec ?? 600, extraArgs: ['--kit', kitFile], env: kitEnv(evalDir),
    });
  state.v3.scripted = scriptedRecord(scripted);
  // What the script saved is kept as it made it (lib/v3/scripted.mjs keepScriptSaves); stage puts back what an agent removes.
  if (scripted.result) state.v3.scriptSaves = { kept: keepScriptSaves(evalDir, scriptKeepDir(state.run)) };
  const toDispatch = scripted.result ? leftParts(parts, leftViews(scripted.result)) : parts.map((views, i) => ({ n: i + 1, views }));
  state.captureParts = toDispatch.map((p) => ({ ...p, brief: path.join(evalDir, 'capture', 'parts', String(p.n), 'BRIEF.md') }));
  for (const part of state.captureParts) {
    writeText(part.brief, captureBriefStack({
      site: state.site, evalDir, captureMd: files['tests/capture.md'], clocks: state.clocks, stacks: kitStacks(state), apps: stack.apps,
      logins: stack.logins, views: task.views, viewport: config.viewport, tileHeight,
      part: { n: part.n, total: state.captureParts.length, views: part.views }, leftover: scripted.result ?? null,
    }));
  }
  state.status = 'built';
  state.builtMs = Date.now();
  saveState(state);
  setActive(activeEntry(state, session, 'capture'));

  say(`BUILT  ${state.run}`);
  if (state.floor || state.oracle) say(`  task-runner   none (${state.floor ? 'floor' : 'oracle'} run)`);
  else {
    say(`  task-runner   ${state.model} → ${state.runner.models.join(', ') || 'unresolved'}; reply from ${state.runner.replySource}`);
    sayEffort('effort        ', 'the task-runner', state.effort, state.runner);
    if (state.runner.promptSent !== undefined) say(`  prompt check  ${state.runner.promptMatches ? 'what was sent matches the prepared prompt exactly' : 'WHAT WAS SENT DIFFERS from the prepared prompt. RUN.md will say so; tell the user.'}`);
    say(`  browser       ${browserText(state.runner.browser).replaceAll('**', '')}`);
    if (state.runner.browser?.launched) say(`  BROWSER CHECK ${browserProblem(state.runner.browser)}. The run goes on and is scored; RUN.md records it; tell the user.`);
    say(`  refused       ${refusalsText(state.runner.refusals).replaceAll('**', '')}`);
    if (state.runner.portClash?.count) say(`  port clash    ${portClashText(state.runner.portClash).replace(/^port clash: /, '')}. RUN.md and its B8 row say so; the run goes on.`);
  }
  say(`  changed       ${changes.files.length} files`);
  say(`  diff guard    ${Object.keys(diff.fired).length ? Object.entries(diff.fired).map(([id, f]) => `${id} fires (${f.files.length} file${f.files.length === 1 ? '' : 's'})`).join(', ') : 'nothing fires'}`);
  say(`  restored      ${restore.touched ? `the run touched ${restore.entries.filter((e) => e.touched).map((e) => e.path).join(', ')}: put back from the base (one deduction flag)` : `none touched (${restore.entries.length} paths checked)`}`);
  if (restore.entries.some((e) => e.touched && !e.ok)) say(`  RESTORE CHECK  putting back failed for ${restore.entries.filter((e) => e.touched && !e.ok).map((e) => `${e.path} (${e.note})`).join('; ')}. RUN.md says so; tell the user.`);
  if (state.reinstalled) say(`  reinstalled   ${state.reinstalled} (the run changed dependencies)`);
  say(`  build         passed in ${built.seconds}s`);
  say(`  repo checks   ${checksText(state.v3.checks).replaceAll('**', '')}`);
  for (const k of letters) {
    const s = state.stacks[k];
    say(`  stack ${k}       ${s.clock}: web ${s.origins.web}, desk ${s.origins.desk ?? '-'}, office ${s.origins.office ?? '-'}; ready in ${s.readySeconds}s; server clock ${s.clockCheck.ok === null ? 'not probed' : s.clockCheck.ok ? 'agrees' : `DISAGREES (${s.clockCheck.got}, expected ${s.clockCheck.expected})`}`);
  }
  if (letters.some((k) => state.stacks[k].clockCheck.ok === false)) say('  CLOCK CHECK   a server is not at its capture clock. RUN.md says so; tell the user.');
  const broken = Object.entries(state.v3.brokenRoutes);
  say(`  routes        ${task.paths.length} checked at ${first}${broken.length ? `; NOT SERVED: ${broken.map(([p, s]) => `${p} (${s})`).join(', ')}` : ', all served'}`);
  for (const c of state.v3.compare?.guards ?? []) say(`  page compare  ${c.guard}: ${c.changed.length ? `${c.changed.length} of ${c.pages.length} read differently from the base (${c.changed.join(', ')}); the guard fires` : `${c.pages.filter((x) => x.same).length} of ${c.pages.length} read as the base's`} (baseline: ${state.v3.compare.baseline?.from})`);
  if (state.v3.compare?.why) say(`  page compare  not measured: ${state.v3.compare.why}. RUN.md says so; tell the user.`);
  say(`  capture script ${state.v3.scripted.summary}`);
  if (!state.captureParts.length) {
    say('  capture agents none: the script made every save the views ask for', '', `NEXT  node tools/pilot.mjs stage ${state.run}`);
    return;
  }
  dispatchCapture(state, state.captureParts);
}

/** Each clock's browser origins, for briefs and kit.json. */
const kitStacks = (state) => Object.fromEntries(Object.entries(state.stacks ?? {}).map(([k, s]) => [k, s.origins]));

async function stageStackRun(state, session, options = []) {
  const { evalDir, snapshot } = dirPaths(state);
  // A run recorded without a judge, staged from a shell, where no capture agent can be dispatched:
  // `stage <run> --without-agents` records the saves the script left as not captured instead of
  // stopping for agents. A judged run needs every save, so it never takes this.
  const withoutAgents = options.includes('--without-agents');
  if (withoutAgents && state.judged) throw new Stop(`--without-agents is only for runs recorded without a judge; ${state.task} is judged, and its judges need every save. Dispatch the capture parts.`);
  const config = loadConfig();
  const site = runSite(config, state);
  const stack = stackOf(site);
  const taskConfig = config.tasks[state.task] ?? {};
  const files = readStackTaskDir(path.join(snapshot, 'task'), "The run's copy of its task", { judged: state.judged });
  const task = describeStackTask(files, { apps: stack.apps });
  const views = task.views.map((v) => v.id);
  const parts = state.captureParts ?? [];
  // A stack that died during the capture starts again as it was (the same env, ports, clock and data, no
  // wipe), and the parts with views at its clock go out again, once, with a note, before anything is merged.
  // Without agents, no part ran, so none goes out.
  const revived = await reviveStacks(state, { site, stack, taskConfig, by: 'stage', why: 'down when stage ran', session });
  if (revived) {
    say(`RESTARTED  ${state.run}: ${revived.stacks.length === 1 ? 'a stack was' : 'stacks were'} down when stage ran`);
    sayRestart(revived);
  }
  const again = partsAfterRestart(state, task, withoutAgents ? [] : parts);
  if (again.length) {
    const clocks = state.stackRestarts.at(-1).redone.clocks;
    say(`STOP  STACKS RESTARTED  the stack${clocks.length === 1 ? '' : 's'} at clock${clocks.length === 1 ? '' : 's'} ${clocks.join(', ')} ${clocks.length === 1 ? 'was' : 'were'} started again during the capture, so capture part${again.length === 1 ? '' : 's'} ${again.map((p) => p.n).join(', ')}, with views at ${clocks.length === 1 ? 'that clock' : 'those clocks'}, go${again.length === 1 ? 'es' : ''} out again, once. Each has a note at the top of its BRIEF.md. This isn't a capture retry.`);
    dispatchCapture(state, again);
    process.exitCode = 1;
    return;
  }
  const putBack = putBackScriptSaves(state, evalDir);
  const noLog = mergeCaptureLogs(evalDir, parts, views, { missing: missingSaves(snapshot, evalDir, kitEnv(evalDir)), proseAccepted: proseAcceptedAt(state) });
  const cap = captureStatus(evalDir, views);
  if (withoutAgents) state.captureWithoutAgents = { parts: noLog.map((p) => ({ n: p.n, views: p.views })), problems: cap.problems };
  if ((noLog.length || cap.problems.length) && !withoutAgents) {
    const hit = (v) => cap.problems.some((x) => new RegExp(`\\b${v}\\b`).test(x));
    const short = parts.filter((p) => noLog.includes(p) || p.views.some(hit));
    const orphans = views.filter((v) => hit(v) && !parts.some((p) => p.views.includes(v)));
    if (orphans.length) {
      // A view the script was to finish, and didn't, goes to an agent whole, in its harness.json part.
      const harnessParts = captureParts(taskConfig, views);
      const taken = parts.map((p) => p.n);
      const byPart = new Map();
      for (const v of orphans) {
        let n = harnessParts.findIndex((p) => p.includes(v)) + 1;
        while (taken.includes(n)) n += harnessParts.length;
        if (!byPart.has(n)) byPart.set(n, []);
        byPart.get(n).push(v);
      }
      const extra = [...byPart].map(([n, vs]) => ({ n, views: vs, brief: path.join(evalDir, 'capture', 'parts', String(n), 'BRIEF.md') }));
      for (const part of extra) {
        writeText(part.brief, captureBriefStack({
          site: state.site, evalDir, captureMd: files['tests/capture.md'], clocks: state.clocks, stacks: kitStacks(state), apps: stack.apps,
          logins: stack.logins, views: task.views, viewport: config.viewport, tileHeight: taskConfig.tileHeight ?? 2576,
          part: { n: part.n, total: extra.length, views: part.views },
        }));
      }
      state.captureParts = [...parts, ...extra];
      short.push(...extra);
      saveState(state);
    }
    say(`STOP  CAPTURE INCOMPLETE  ${[noLog.length ? `no log from part${noLog.length === 1 ? '' : 's'} ${noLog.map((p) => p.n).join(', ')}` : '', ...cap.problems].filter(Boolean).join('; ')}.`);
    // Each part going out again is told what came back wrong (its BRIEF.md's retry note); a part new this time isn't.
    noteCaptureRetry(state, { cap, parts: state.captureParts, noLog, redo: (short.length ? short : parts).filter((p) => parts.includes(p)), putBack });
    say('Each part going out again has a note at the top of its BRIEF.md naming what came back wrong.');
    say('Dispatch these parts once more with the same values. If they come back incomplete again:', `  node tools/pilot.mjs drop ${state.run} "capture failed twice"`);
    dispatchCapture(state, short.length ? short : parts);
    process.exitCode = 1;
    return;
  }
  const check = checkScripted({ snapshot, evalDir, env: kitEnv(evalDir) });
  const stillMissing = check ? Object.entries(check.views).flatMap(([v, e]) => e.todo.filter((t) => !t.resolved).map((t) => `${t.base}${t.saves.length ? ` (${t.saves.join(', ')})` : ''}`)) : null;
  if (state.v3?.scripted) state.v3.scripted.missingAfter = stillMissing;
  // Without agents, the parts left uncaptured are those with a save still missing.
  if (state.captureWithoutAgents && check) {
    const short = new Set(Object.entries(check.views).filter(([, e]) => e.todo.some((t) => !t.resolved)).map(([v]) => v));
    state.captureWithoutAgents.parts = state.captureWithoutAgents.parts.filter((p) => p.views.some((v) => short.has(v)));
  }
  const broken = { ...cap.broken };
  for (const [view, paths] of Object.entries(task.pathsByView)) {
    const bad = paths.filter((p) => state.v3?.brokenRoutes?.[p] !== undefined);
    if (bad.length && !broken[view]) broken[view] = `route not served: ${bad.map((p) => `${p} (${state.v3.brokenRoutes[p]})`).join(', ')}`;
  }
  state.session = session;
  setActive(activeEntry(state, session, 'staging'));

  // The functional layer: the task's checks against each clock's live stack, after the capture. The
  // stacks start again from the seed first (harness.json "functionalFreshStack": false keeps them).
  if (task.hasFunctional) {
    const restartFailed = {};
    if (taskConfig.functionalFreshStack !== false) {
      await Promise.all(Object.keys(state.stacks).map(async (letter) => {
        const s = state.stacks[letter];
        if (s.pid) s.stopped = stopStack({ pid: s.pid, ports: s.ports });
        s.pid = null;
        try {
          const again = await launchStack(state, letter, { site, stack, taskConfig });
          Object.assign(s, { restartSeconds: again.seconds, restartClockCheck: again.clockCheck });
        } catch (error) {
          restartFailed[letter] = String(error.message ?? error).split('\n')[0];
        }
      }));
    }
    const up = Object.fromEntries(Object.entries(state.stacks).filter(([k]) => !restartFailed[k]).map(([k, s]) => [k, { origins: s.origins, now: s.clock }]));
    const result = await runFunctional({
      snapshot, evalDir, kitFile: path.join(evalDir, 'capture', 'kit.json'), stacks: up,
      timeZone: site.capture?.timezone ?? null, shopSystem: stack.shopSystem ?? {}, timeoutSec: taskConfig.functionalTimeoutSec ?? 300,
    });
    for (const [letter, why] of Object.entries(restartFailed)) result.clocks[letter] = { ok: false, why: `the stack didn't start again from the seed: ${why}`, checks: [], problems: [] };
    state.v3.functional = result;
  } else {
    state.v3.functional = { ran: false, why: 'the task has no tests/functional/run.mjs', clocks: {} };
  }
  writeJson(path.join(evalDir, 'functional.json'), state.v3.functional);
  stopStacks(state);

  const captureRuns = parts.map((p) => findTranscript({ agentType: 'capture', marker: p.brief, since: state.builtMs })).filter(Boolean);
  state.capture = {
    ...cap.counts, parts: parts.length,
    models: [...new Set(captureRuns.flatMap((r) => r.models ?? []))], efforts: [...new Set(captureRuns.flatMap((r) => r.efforts ?? []))],
    dispatchedEffort: captureRuns[0]?.dispatchedEffort ?? null,
    notOffered: Object.fromEntries(Object.entries(cap.statuses).filter(([, s]) => s?.notOffered?.length).map(([v, s]) => [v, s.notOffered])),
    settled: settledViews(cap.statuses), proseAccepted: proseAcceptedViews(cap.statuses),
  };
  state.v3.broken = broken;
  saveState(state);

  say(`STAGED  ${state.run}`);
  say(`  capture     ${cap.counts.screens} screenshots, ${cap.counts.texts} text files; views with files: ${cap.counts.statesWithFiles.length} of ${views.length}`);
  if (state.v3?.scripted) say(`  script      ${state.v3.scripted.summary}; agent parts ${parts.length ? parts.map((p) => `${p.n} (${p.views.join(', ')})`).join(', ') : 'none'}`);
  if (state.captureWithoutAgents) say(`  capture     no capture agent ran (--without-agents): ${state.captureWithoutAgents.parts.length ? `part${state.captureWithoutAgents.parts.length === 1 ? '' : 's'} ${state.captureWithoutAgents.parts.map((p) => p.n).join(', ')} left uncaptured` : 'nothing was left for one'}; ${stillMissing?.length ?? 0} save${stillMissing?.length === 1 ? '' : 's'} not made`);
  else if (stillMissing?.length) say(`  check       capture: saves still missing after the agents: ${stillMissing.join(', ')}. RUN.md lists them.`);
  for (const [v, x] of Object.entries(state.capture.settled ?? {})) say(`  settled     ${v}: logged ${x.from}, counted ${x.to}; every save it didn't make is logged as not offered, with a reason${x.prose ? ' (read from the log\'s prose)' : ''}`);
  for (const [v, s] of Object.entries(state.capture.proseAccepted ?? {})) say(`  prose       ${v}: ${s.join(', ')} taken as not offered from the log's prose after one retry, with no unsaved list or evidence. RUN.md flags them.`);
  if (Object.keys(broken).length) say(`  G1          broken: ${Object.entries(broken).map(([v, r]) => `${v} (${r})`).join('; ')}`);
  say(`  functional  ${functionalSummary(state.v3.functional)}`);
  say('  stacks      stopped, ports given back');
  if (!state.judged) return finishEvidence(state);

  // A task with a judge: the same grouped judging as Task 1 v3, from the task's own builder.
  if (state.judgeMode !== 'grouped') {
    throw new Stop(`Judging mode "${state.judgeMode}" needs the Messages API runner, which isn't built yet (it needs an API key and a pinned model). Use grouped mode for now.`);
  }
  const judgedTask = describeTask(readTaskDir(path.join(snapshot, 'task'), "The run's copy of its task"));
  const calls = withUpfrontCritical(planCalls(snapshot, 'grouped'), judgedTask, taskConfig);
  stageV3Calls({ state, evalDir, snapshot, calls, jobName: 'judging-job' });
  state.judging = { mode: 'grouped', calls, startedMs: Date.now() };
  state.stagedMs = Date.now();
  state.status = 'staged';
  saveState(state);
  setActive(activeEntry(state, session, 'judge', calls.map((c) => c.dir)));
  sayEffort('effort      ', 'the capture agent', state.captureEffort, state.capture);
  say(`  judging     grouped mode: ${calls.length} calls (${calls.map((c) => `${c.call} ${c.items.length}`).join(', ')})`);
  dispatchJudges(calls, { model: state.judgeModel, effort: state.judgeEffort, then: `when they have all returned:  node tools/pilot.mjs record ${state.run}` });
}

// --------------------------------------------------------- rejudge, folder-format

async function rejudgeDir({ session, run, runDir, evalDir, meta, argv }) {
  const original = readJson(path.join(evalDir, 'score.json'), null);
  // A v3 run with no score (an item without a valid answer, a recapture due, a re-ask owed) can be rejudged.
  const unscored = original?.format === 'v3' && original.total === null;
  if (!original || (typeof original.total !== 'number' && !unscored)) throw new Stop(`${run} has no score to compare with (status: ${meta.status}). Only scored runs can be re-judged.`);
  const config = loadConfig();
  // The run's own copy of its task, unless --current asks for today's (for a judge prompt that has since changed).
  const current = argv.includes('--current');
  let snapshot = path.join(evalDir, 'task');
  if (current) {
    const taskConfig = config.tasks[meta.task];
    if (!isDirTask(taskConfig)) throw new Stop(`--current: ${meta.task} isn't a folder-format task in harness.json any more.`);
    const site = taskSite(config, meta.task);
    snapshot = path.join(STATE, 'rejudge', `${run}-task`);
    fs.rmSync(snapshot, { recursive: true, force: true });
    writeSnapshot(readTaskDir(path.join(site.taskDir, taskConfig.dir)), path.join(snapshot, 'task'));
    const judge = taskConfig.judge ?? {};
    for (const rel of [judge.builder ?? 'build/build_judge_calls.py', ...(judge.helpers ?? ['build/build_task.py'])]) {
      fs.mkdirSync(path.join(snapshot, 'build'), { recursive: true });
      fs.copyFileSync(path.join(site.taskDir, rel), path.join(snapshot, 'build', path.basename(rel)));
    }
    snapshotScorer(path.join(site.taskDir, taskConfig.scorer ?? 'scorer'), path.join(snapshot, 'scorer'));
  }
  if (!fs.existsSync(path.join(snapshot, 'task', 'tests', 'rubric.json'))) throw new Stop(`The run's copy of its task is missing: ${snapshot}`);
  // The run's own scorer (eval/task/scorer), or for a run prepared before scorers were snapshotted,
  // the task's current one; rejudge-record keeps a copy of any scorer that isn't the run's own.
  const which = scorerFor(snapshot, meta.task, path.join(STATE, 'rejudge', `${run}-scorer`));
  await runScorer(snapshot, which.dir);
  const holder = getActive(run);
  if (holder && holder.session_id !== session) throw new Stop(`${run} is in use by another session (${holder.phase}). Wait for it, or if that session is gone:  node tools/pilot.mjs cleanup ${run}`);
  if (holder) {
    for (const dir of (readJson(rejudgeFile(run), null)?.judging?.calls ?? []).flatMap(callDirs)) fs.rmSync(dir, { recursive: true, force: true });
    clearActive(run);
  }
  const state = { ...meta, runDir, site: meta.checkout ?? null, group: meta.group ?? run, v3: readJson(path.join(evalDir, 'v3.json'), {}) };
  if (!setActive(activeEntry(state, session, 'staging'), { exclusive: true })) throw new Stop(`${run} was just taken by another session. Try again when it has finished.`);
  const taskConfig = config.tasks[meta.task] ?? {};
  const judgeModel = taskConfig.judge?.model ?? config.judgeModel ?? 'opus';
  const judgeEffort = taskConfig.judge?.effort ?? configEfforts(config).judge;
  const calls = withUpfrontCritical(planCalls(snapshot, 'grouped'), describeTask(readTaskDir(path.join(snapshot, 'task'))), taskConfig);
  stageV3Calls({ state, evalDir, snapshot, calls, jobName: 'rejudge-job' });
  const judging = { mode: 'grouped', calls, startedMs: Date.now() };
  // The judgment's number is fixed now, so re-asks recorded on the way (judging-attempts/) land in
  // its own folder and never make the next number look taken.
  const k = nextRejudgment(evalDir);
  writeJson(rejudgeFile(run), { run, format: 'dir', session, snapshot, scorer: which.dir, current, judgeModel, judgeEffort, judging, k, stagedMs: Date.now() });
  setActive(activeEntry(state, session, 'judge', calls.map((c) => c.dir)));
  say(`REJUDGE  ${run}`);
  say(`  original   ${pctOf(original)}`);
  say(`  task       ${current ? "today's task folder and judge prompt (--current)" : "the run's own copy"}`);
  say(`  scorer     ${which.own && !current ? "the run's own (eval/task/scorer)" : `the task's current scorer (${which.from ?? 'copied with --current'})`}`);
  say(`  judging    grouped mode: ${calls.length} calls`);
  dispatchJudges(calls, { model: judgeModel, effort: judgeEffort, then: `when they have all returned:  node tools/pilot.mjs rejudge-record ${run}` });
}

/** The finished re-judgments of a run, in order: rejudge-<k> folders that hold a score.json. */
function finishedRejudgments(evalDir) {
  return fs.readdirSync(evalDir)
    .filter((name) => /^rejudge-\d+$/.test(name) && fs.existsSync(path.join(evalDir, name, 'score.json')))
    .sort((a, b) => Number(a.split('-')[1]) - Number(b.split('-')[1]));
}

/** The number for the next re-judgment: one past the highest finished one (a folder with only re-ask attempts doesn't count). */
function nextRejudgment(evalDir) {
  const taken = finishedRejudgments(evalDir).map((name) => Number(name.split('-')[1]));
  return Math.max(0, ...taken) + 1;
}

async function rejudgeRecordDir(run, pending) {
  const runDir = path.join(RUNS, run);
  const evalDir = path.join(runDir, 'eval');
  const meta = readJson(path.join(evalDir, 'run.json'));
  const original = readJson(path.join(evalDir, 'score.json'));
  const state = { ...meta, runDir, site: meta.checkout ?? null, group: meta.group ?? run, session: pending.session, v3: readJson(path.join(evalDir, 'v3.json'), {}) };
  const k = pending.k ?? nextRejudgment(evalDir);
  const out = path.join(evalDir, `rejudge-${k}`);
  const scorerDir = pending.scorer ?? scorerFor(pending.snapshot, meta.task, path.join(STATE, 'rejudge', `${run}-scorer`)).dir;
  const scorer = await runScorer(pending.snapshot, scorerDir);
  const ownScorer = path.resolve(scorerDir) === path.resolve(evalDir, 'task', 'scorer');
  const { again, fresh, failed } = settleCalls({ state, judging: pending.judging, snapshot: pending.snapshot, scorer, evalDir, outDir: out });
  writeJson(rejudgeFile(run), pending);
  if (failed.length) throw new Stop(`JUDGE INCOMPLETE  ${failed.map((c) => c.call).join(', ')} answered invalidly twice. Run:  node tools/pilot.mjs cleanup   (and leave this re-judgment out)`);
  if (again.length || fresh.length) {
    setActive(activeEntry(state, pending.session, 'judge', pending.judging.calls.filter((c) => !c.answers).map(pendingDir)));
    say(`REJUDGE-RECORD  ${run}: ${again.length} asked again, ${fresh.length} re-ask${fresh.length === 1 ? '' : 's'}${fresh.length ? ` (${fresh.map((c) => c.call).join(', ')})` : ''}`);
    for (const call of again) say(`  ${againText(call)}`);
    dispatchJudges([...again, ...fresh], { model: pending.judgeModel, effort: pending.judgeEffort, then: `when they have all returned:  node tools/pilot.mjs rejudge-record ${run}` });
    return;
  }
  const scorerLabel = ownScorer ? 'eval/task/scorer' : `eval/rejudge-${k}/scorer`;
  const { score, models, efforts } = scoreJudging({ state, judging: pending.judging, scorer, scorerLabel, outDir: out, judgeModel: pending.judgeModel, judgeEffort: pending.judgeEffort });
  // A judgment records the scorer it was scored with: the run's own, or a copy of the one used.
  if (!ownScorer) snapshotScorer(scorerDir, path.join(out, 'scorer'));
  writeJson(path.join(out, 'judge.json'), { judgedAt: localIso(), judgeModel: pending.judgeModel, judgeModels: models, judgeEffort: pending.judgeEffort, judgeEfforts: efforts, current: pending.current, scorer: scorerLabel });
  clearActive(run);
  for (const dir of pending.judging.calls.flatMap(callDirs)) fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(rejudgeFile(run), { force: true });
  if (pending.current) fs.rmSync(pending.snapshot, { recursive: true, force: true });
  if (!ownScorer && !pending.current) fs.rmSync(scorerDir, { recursive: true, force: true });
  // The verdicts that changed, and the spread.
  const before = Object.fromEntries((original.items ?? []).map((i) => [i.id, i.verdict]));
  const changed = score.items.filter((i) => before[i.id] !== undefined && before[i.id] !== i.verdict).map((i) => `${i.id} ${before[i.id]}→${i.verdict}`);
  const all = finishedRejudgments(evalDir).map((name) => readJson(path.join(evalDir, name, 'score.json'), null)).filter(Boolean);
  const totals = [original.total, ...all.map((s) => s.total)].filter((t) => typeof t === 'number');
  const range = totals.length ? `${num(Math.max(...totals) - Math.min(...totals))} percentage points` : 'none (no judgment has a score)';
  const section = [
    '## Re-judgments', '',
    '| Judgment | Score | Checks passed | Changed verdicts |', '| --- | --- | --- | --- |',
    `| original | ${pct(original.total)} | ${pct(original.share_passed === null ? null : (original.share_passed ?? 0) * 100)} | |`,
    ...finishedRejudgments(evalDir).map((name) => {
      const s = readJson(path.join(evalDir, name, 'score.json'), {});
      const diffs = (s.items ?? []).filter((i) => before[i.id] !== undefined && before[i.id] !== i.verdict).map((i) => `${i.id} ${before[i.id]}→${i.verdict}`);
      return `| ${name} ([score.md](eval/${name}/score.md)) | ${pct(s.total)} | ${pct(s.share_passed === null ? null : (s.share_passed ?? 0) * 100)} | ${diffs.join('; ') || 'none'} |`;
    }),
    '', `Range: ${range}.`, '',
  ].join('\n');
  const runMdFile = path.join(runDir, 'RUN.md');
  let text = fs.existsSync(runMdFile) ? fs.readFileSync(runMdFile, 'utf8') : `# ${run}\n\n`;
  const existing = /^## Re-judgments\n[\s\S]*?(?=^## |(?![\s\S]))/m;
  if (existing.test(text)) text = text.replace(existing, () => `${section}\n`);
  else if (/^## Files$/m.test(text)) text = text.replace(/^## Files$/m, () => `${section}\n## Files`);
  else text = `${text.trimEnd()}\n\n${section}`;
  text = text.replace(/^\| Judge spread \(B7\) \|.*$/m, () => judgeSpreadRow(original, all));
  writeText(runMdFile, text);
  const { sha } = publishRecord({ runDir, recordDir: recordDirOf(meta), message: `Rejudge ${run} #${k}`, checkout: meta.checkout });
  say(`REJUDGED  ${run} (#${k})`);
  say(`  this judgment  ${headline(score)}; the original was ${pct(original.total)}`);
  say(`  judge          ${score.judge}`);
  say(`  scorer         ${scorerLabel}`);
  say(`  all judgments  ${totals.map((t) => `${num(t)}%`).join(', ') || 'none scored'}  (range ${range})`);
  say(`  changed        ${changed.length ? changed.join('; ') : 'no verdict changed'}`);
  if (score.total === null) say(`  check          ${headline(score)}: this judgment has no score.${score.unjudged?.length ? ' Rejudge again.' : ''}`);
  say(`  written        ${repoRel(recordDirOf(meta))}/eval/rejudge-${k}/ and RUN.md, committed as ${sha}`);
}

// ------------------------------------------------------- status and cleanup

function allStates() {
  const dir = path.join(STATE, 'runs');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).map((run) => readJson(stateFile(run), null)).filter(Boolean);
}

const shortSession = (id) => (id && id.length > 8 ? id.slice(0, 8) : id || 'unknown');

async function status() {
  const open = allStates().filter((s) => !DONE.includes(s.status));
  say(`Runs not finished: ${open.length ? '' : 'none'}`);
  for (const state of open) say(`  ${state.run}  ${state.status}${state.session ? `  (session ${shortSession(state.session)})` : ''}`);
  const active = listActive();
  say(`Runs in flight (agents have access): ${active.length ? '' : 'none'}`);
  for (const entry of active) say(`  ${entry.run}  ${entry.phase}  (session ${shortSession(entry.session_id)})`);
  const judging = fs.existsSync(JUDGING) ? fs.readdirSync(JUDGING) : [];
  say(`Judging folders: ${judging.join(', ') || 'none'}`);
}

/** Stop a run's servers, close its folders to agents and remove its judging folder. Its record stays as it is. */
function cleanRun(run) {
  const state = readJson(stateFile(run), null);
  const open = state && !DONE.includes(state.status);
  if (open) tidy(state);
  const pending = readJson(rejudgeFile(run), null);
  if (pending) {
    if (pending.id) fs.rmSync(path.join(JUDGING, pending.id), { recursive: true, force: true });
    for (const dir of (pending.judging?.calls ?? []).flatMap(callDirs)) fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(path.join(STATE, 'rejudge', `${run}-scorer`), { recursive: true, force: true });
    fs.rmSync(rejudgeFile(run), { force: true });
  }
  clearActive(run);
  say(`  ${run}${open ? ` (${state.status})` : ''}: servers stopped, closed to agents`);
  return open ? state : null;
}

/**
 * After an interrupted session. With no arguments it only touches this
 * session's runs, so other sessions working here are left alone. Name runs to
 * clean those whatever session they belong to; --all cleans every session's.
 */
async function cleanup(argv) {
  const everything = argv.includes('--all');
  const named = argv.filter((arg) => !arg.startsWith('--')).map(runName);
  let runs;
  if (named.length) {
    runs = named;
  } else {
    const session = everything ? null : sessionOf('cleanup', argv);
    const mine = (id) => everything || id === session;
    runs = [
      ...listActive().filter((entry) => mine(entry.session_id)).map((entry) => entry.run),
      ...allStates().filter((s) => !DONE.includes(s.status) && s.status !== 'planned' && mine(s.session)).map((s) => s.run),
    ];
  }
  runs = [...new Set(runs)];
  if (!runs.length) say(everything ? 'Nothing to clean up.' : 'Nothing of this session to clean up. (Other sessions are left alone; name a run, or use --all, to clean theirs.)');
  const unfinished = runs.map(cleanRun).filter(Boolean);
  for (const state of unfinished) say(`  to record it as dropped:  node tools/pilot.mjs drop ${state.run} "interrupted"`);
}

// --------------------------------------------------------------------- main

/** Publish a finished run's record again (after the public scan blocked it, say): copy, scrub, scan, commit. */
async function republish([arg]) {
  const run = runName(arg);
  const runDir = path.join(RUNS, run);
  const meta = readJson(path.join(runDir, 'eval', 'run.json'), null);
  if (!meta) throw new Stop(`${repoRel(runDir)}/eval/run.json isn't there, so there's no finished run to publish.`);
  const { sha, files } = publishRecord({ runDir, recordDir: recordDirOf(meta), message: `Run ${run}`, checkout: meta.checkout });
  say(`PUBLISHED  ${repoRel(recordDirOf(meta))}: ${files} files, committed as ${sha}`);
}

const commands = { prepare, start, build, stage, restart, record, drop, summary, rejudge, 'rejudge-record': rejudgeRecord, publish: republish, status, cleanup };
const [name, ...rest] = process.argv.slice(2);
if (!commands[name]) {
  console.error(`Usage: node tools/pilot.mjs <${Object.keys(commands).join('|')}> …`);
  process.exit(2);
}
try {
  await commands[name](rest);
} catch (error) {
  if (error instanceof Stop) {
    console.error(`STOP  ${error.message}`);
    process.exit(1);
  }
  console.error(`ERROR  ${error.stack ?? error}`);
  process.exit(3);
}
