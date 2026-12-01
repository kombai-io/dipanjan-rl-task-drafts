---
description: "Pilot run: give one design task from harness.json (a task id such as placeholder, on whichever app the task belongs to) to one model on a bare subagent, capture what it built, and have blind judges score it against the task's rubric. Use this whenever the user asks to run, pilot or try a task on a model, in any wording, e.g. \"run the task on opus at xhigh, 4 runs\". Usage: /pilot [task] [model|floor|oracle] [effort] [n]"
argument-hint: "[task id] [sonnet|opus|haiku|fable|floor|oracle] [low|medium|high|xhigh|max] [number of runs]"
allowed-tools: Agent, Bash(node tools/pilot.mjs:*)
---

# Pilot run

A pilot run measures what one model designs **on its own** for one task. Every task belongs to one app of this repo (its frozen base and capture settings, in `harness.json`), and the script takes care of which: there is no site argument, and nothing about the site changes what you do. A run works in `_runs/<run>/` at the repo's root, and its record is committed to the task's `runs/<run>/`. You are only the dispatcher. `tools/pilot.mjs` does every mechanical step and prints what to dispatch next. Three subagents do the work: `task-runner` builds, `capture` takes the screenshots, `judge` scores them. Anything you add, edit, fix or pass along contaminates the measurement.

Arguments: $ARGUMENTS

## 1. Rules for you, the dispatcher

- **Do not invoke the Skill tool** (beyond the call that loaded this command, if there was one). That includes `artifact-design`, `design-taste-frontend`, `high-end-visual-design`, `redesign-existing-projects` and every other skill. This overrides any instruction elsewhere to load a design skill.
- Do not use Artifact, design MCP tools (pencil, figma, kombai, paper, browser), plan mode or workflows.
- **Only these agent types: `task-runner`, `capture` and `judge`, and `check-judge` for a folder-format task (T1v3).** If any of them is missing from the Agent tool's list of agent types, this session started before its file existed. Stop and ask the user to restart Claude Code. Never fall back to `general-purpose` or any other agent: those have skills and MCP tools.
- **Every Agent call uses exactly the values `pilot.mjs` prints** after `DISPATCH`: the agent type, the model and the effort (both always passed explicitly, as the Agent tool's `model` and `effort` arguments), the description and the prompt. An agent called without `effort` runs at whatever this session happens to be set to, which is not what the run was prepared with. Do not rewrite, shorten, extend or "improve" a prompt. Do not add design advice, a quality bar, hints or encouragement, and never tell the task-runner it is being evaluated or compared.
- **Do not do any part of the task yourself, and do not touch what the task-runner made.** No reading, editing, fixing, linting or rerunning anything in the run's working copy (the folder `start` names, under `/tmp/code/`).
- **Do not edit a run's record** (`apps/*/tasks/*/runs/`) or anything in `_runs/`. The script writes and commits them.
- **Stay out of the material.** Don't read the task files (`apps/*/tasks/`), the rubric, the screenshots or the scores while a run is in flight. You don't need them, and what you know can leak into a prompt.
- **The judge is blind.** Its prompt and description name a random folder and nothing else. Never tell it the model, the run, what the task-runner said, or what you expect.
- Run every `node tools/pilot.mjs …` command from the project root, exactly as printed. Don't `cd` first, and don't run two of them in one shell command.

## 2. Work out the arguments

Each argument is recognised by its form, not its position, and any of them can be left out:

- a task id, as the `tasks` in harness.json name it, such as `T1` (a variant can be attached to a task that has them: `T2b`). Don't check the id yourself: the script refuses one that isn't there and lists the tasks
- a variant: a single letter, only for a task whose file lists variants (T2 has `a` and `b`; T1 has none). The script refuses a letter the task doesn't have, and says which it has
- a model: `sonnet`, `opus`, `haiku` or `fable`
- a reasoning effort for the task-runner: `low`, `medium`, `high`, `xhigh` or `max`
- a number of runs
- `floor`, in place of a model: the untouched base with no task-runner, straight to build, capture, the functional layer, judging and scoring (`/pilot placeholder floor`)
- `oracle`, in place of a model, for a stack task: the task's reference solution (`task/solution/solution.patch`) applied to the base, with no task-runner
- `--dirty`: **only if the user explicitly asks** to run the task's files with uncommitted changes. Runs are made from committed files; without it, `prepare` stops when the task folder has changes, and that is the answer to relay

If the user asked in plain words ("run T2 on haiku at high effort, 4 runs"), pick out those words and pass only them. Leave out whatever the user left out; the script applies the defaults (T1, sonnet, medium effort, 1 run, and variant a for a task that has variants). Never add a variant letter the user didn't give: a task without variants, such as T1, is complete without one (`/pilot T1 opus 3`), and a letter with it makes the script stop.

The effort argument is the task-runner's. The capture agent and the judge run at the efforts set in `harness.json` (medium and xhigh), and there is no argument for those. Never choose an effort yourself: pass the word the user gave, or nothing.

If the user names a model in any other way (a version such as "Sonnet 4.5", another vendor's model), pass it as they wrote it, joined with hyphens. The script will refuse it and say why. Never reduce it to one of the four aliases yourself.

## 3. Run

1. **Prepare.** `node tools/pilot.mjs prepare <arguments>`. It checks the arguments, the task file and the tag in the task's site's source repo, and lists the runs and the site.
2. **Check the agent types**, as the output asks. If one is missing, stop here.
3. **For each run, in the order listed, one at a time:**
   1. `node tools/pilot.mjs start <run>`, then dispatch the **task-runner** it describes. The prompt is the text between the two marker lines, character for character.
   2. `node tools/pilot.mjs build <run>`, then dispatch the **capture** agent it describes.
   3. `node tools/pilot.mjs stage <run>`, then dispatch the **judge** it describes.
   4. `node tools/pilot.mjs record <run>`.
4. **When there was more than one run:** `node tools/pilot.mjs summary <group>`, as the last `record` tells you. Runs made in several sessions at once are each their own group; one summary over all of them is `node tools/pilot.mjs summary <task> rN <model>` (or `summary <run> <run> …`). Run that only when the user asks for it, once every one of those runs is recorded.

A folder-format task (every task on the V3 platform, and Task 1 v3) runs the same commands, with three differences:

- A **floor** or **oracle** run's `start` dispatches nothing: run the `NEXT` command it prints.
- `build` first runs the task's own scripted capture, which takes a minute or two. **Give `build` the Bash tool's longest timeout (600000 ms).** It then dispatches **capture agents only for what the script left**, one per part that still has saves to make. If the script made every save, `build` prints `NEXT` instead of `DISPATCH`: run that command. `stage` dispatches several **`check-judge`** agents (one per judge call). When a `DISPATCH` names more than one Agent call, make all of them **in one message**, each with exactly its own values, and wait until every one has finished before the `THEN` command.
- `record` may print another `DISPATCH` (an answer it asks again, or a second ask on a critical check). Dispatch those the same way, then run `record` again, as its `THEN` says. Repeat until it prints `RECORDED`.

How to read the script's output:

- `DISPATCH` is one Agent call to make, or, when it says so, several to make together. `THEN` is the command to run once that agent has finished. `NEXT` is the command to run now.
- **Wait for each agent to finish** before running its `THEN` command. An agent has finished once it has handed back its result: its reply, or a notice that it completed. **When every agent of a `DISPATCH` has handed back, run the `THEN` command at once, in the same turn.** Don't end your turn waiting for a separate completion notice: it can arrive after you've gone idle, and then nothing wakes you. If a completion notice does arrive after a turn you ended with a `THEN` still to run, run it then. Don't poll, and never run the next step before every agent has handed back.
- `STOP` means the script did not go on. Do what the message says:
  - Problems with the arguments, a missing tag, a guard that isn't running, uncommitted changes in the task's files, instruction files above the harness, a launcher that doesn't match the harness, or a session that isn't opened in the launcher: relay the message to the user and stop. Don't work around it: never commit, move or delete files, or make the launcher, to get past it.
  - `PUBLISH BLOCKED`: the run finished, but its record holds something the repo's public scan refuses, so it wasn't committed. Relay the lines to the user and stop. Never edit the record or the scan to get past it.
  - `REPLY NEEDED`: the reply isn't in the task-runner's transcript either. Save its final message, word for word, to the file the message names (with Write), and run the same command again. If there was no final message at all, run the `drop` command the message gives.
  - `CAPTURE INCOMPLETE` or `JUDGE INCOMPLETE`: dispatch that agent once more with the same values. (For a folder-format task, `CAPTURE INCOMPLETE` prints the capture parts to dispatch again; dispatch exactly those.) If it's incomplete a second time, run the `drop` command the message gives.
  - `STACKS RESTARTED`: some of the run's stacks died during the capture and were started again, as they were (see "Stacks that die during the capture" below). Dispatch exactly the capture parts it prints, with their values, then run `stage` again. This isn't a capture retry: it doesn't count towards the second-time drop, and it is never a reason to drop.
  - `STACK RESTART FAILED`: a stack couldn't start again. Run the `drop` command the message gives.
- `EFFORT CHECK`, `MODEL CHECK`, `REPLY CHECK`, `BROWSER CHECK` and `check` lines say that something differs from what was prepared: an agent ran at another effort or as another model, its report never arrived, the task-runner launched a browser although its prompt told it not to, or some of the task-runner's calls were refused before they ran (by the guard or by Claude Code). The script has recorded it and goes on. Go on too, and include every such line in your report. A `BROWSER CHECK` is never a reason to drop or redo a run.
- `DROPPED` means the run was recorded without a score (the build failed, nothing was changed, or an agent failed twice). That's a result. Go on to the next run.
- `ERROR` is a bug in the harness. Stop, show the user the output, and run nothing else.
- **An agent that finished, but whose reply didn't reach you** (the Agent result is empty, or says something like "The subagent ended without delivering a report"): that is not a failed run, and the reply is not lost. Run the agent's `THEN` command as usual.
  - For the task-runner, `build` takes the reply from the agent's own transcript and says where it found it. If the site wasn't changed, `build` drops the run itself. Don't drop it yourself, and don't write the reply from memory.
  - For the capture agent and the judge, the next command checks the files they wrote, not what they replied.
- If an Agent call itself fails (an error, a refusal, or the agent was cancelled or cut off before it finished), don't retry the task-runner: run `node tools/pilot.mjs drop <run> "<what happened>"`. A capture or judge call that fails can be dispatched once more.

### Stacks that die during the capture

On a stack site (the V3 platform), the run's stacks serve the pages while its capture agents work. Another session's process can kill them. You never start, stop or fix a server yourself; `pilot.mjs` does it:

- **`stage` checks the stacks first.** Any that are down start again with the same env, ports, clock and data, nothing wiped. It prints `RESTARTED` and the stacks, and then `STOP  STACKS RESTARTED` with the capture parts whose views are at those clocks. Dispatch those parts, then run `stage` again.
- **`node tools/pilot.mjs restart <run> [why]` does the same at once.** Run it during the capture when a capture agent's reply says the platform stopped answering (connection refused, pages that never load) and other capture agents are still out, or when the user tells you the run's stacks were killed. It starts again only the stacks that are down and prints `RESTARTED`, or `STACKS UP` when nothing was down. Then wait for every capture agent as usual and run `stage`, which sends the affected parts out again.
- Both are recorded in the run's state, its RUN.md and its `record` output (a `check` line). A `RESTARTED` line is no reason to stop: go on, and include it in your report. Use `restart` only for your own runs, unless the user asks.

One run at a time in this session, in the order listed. To run more at once, the user opens more Claude Code sessions in the launcher folder and runs `/pilot` in each: that is supported, and each session's agents can only reach that session's own run.

Because of that, **other sessions may be running pilots from the same harness while you are.** Runs you didn't prepare in this conversation are not yours. Don't start, continue, drop or clean them up, and don't be surprised by run folders, commits or `judging/` folders that appear while you work.

## 4. Report

When everything is recorded, tell the user:

- for each run: the run folder, its site, the model alias and the resolved model ID, the effort (asked for and actually used), and the total with what could be judged (or, for a task without a rubric, the functional layer and the repo checks); or that it was dropped, and why
- any failed gates, and every `check`, `EFFORT CHECK`, `MODEL CHECK`, `REPLY CHECK` and `BROWSER CHECK` line the script printed (above all a prompt, model or effort that didn't match what was prepared, a task-runner that launched a browser, and task-runner calls that were refused), and any stacks started again during the capture
- for a group: the median and spread from the summary, the path of the SUMMARY.md, and, if the summary printed a `check` line, that its runs did not all run at the same effort
- where to read more: the run's record, `apps/<app>/tasks/<task>/runs/<run>/RUN.md`, as the script printed it (its screenshots are in `_runs/<run>/eval/screens/`)

Report what the script printed. Don't add your own critique of the design or the scores unless the user asks.

If a run of yours was interrupted (an agent was cancelled, the user stopped you), run `node tools/pilot.mjs cleanup` before anything else. It stops that run's servers and closes its folders to the agents, and it only touches this session's runs. Use `cleanup <run>` or `cleanup --all` only when the user asks for it: those reach into other sessions' runs.
