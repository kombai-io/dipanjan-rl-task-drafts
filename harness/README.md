# Pilot harness

Runs the design tasks of this repo's apps against Claude models and scores what they build. A task lives in `apps/<app>/tasks/<task>/task/`; its app's frozen base is `apps/<app>/base/`. One pilot run:

1. exports the base from this repo at the commit the task pins (a tag such as `soren-thorne-platform/base-1`), packaged as one commit with a neutral message and author, into a working copy outside the repo whose path names nothing of the run (`/tmp/code/<random id>/soren-thorne`);
2. gives the task's prompt, `instruction.md` from the committed task folder, to one model on a bare subagent (no skills, no design tooling, no instruction files);
3. builds the result, runs the repo's own checks (typecheck, unit tests), and starts the platform once per capture clock;
4. captures every view the task lists, with the task's own script and, for what it leaves, capture agents;
5. runs the task's scripted, functional checks against each clock's live platform, and, for a task with a rubric, has blind Opus judges score the captured views;
6. writes `RUN.md`, ending with its quality-gate table, and commits the record (RUN.md and `eval/`, without screenshots, local paths scrubbed, the repo's public scan passed) to `apps/<app>/tasks/<task>/runs/<run>/`.

There is no CLAUDE.md here or anywhere above this folder, on purpose: see [Isolation](#isolation).

## Setup, once

You need Node 22.12 or later in the 22 series, Python 3, git and macOS.

```bash
cd tools
npm ci
npx playwright install chromium
```

Then make the launcher and open Claude Code **there**, not in `harness/` (see [The launcher](#the-launcher)):

```bash
node tools/launcher.mjs
```

It prints the folder (by default `~/_code/workspace`). The agents, the guard hook and the settings load when a session starts in it, so a session that was open before the launcher was last made has to be restarted.

## The launcher

Claude Code tells every subagent, the task-runner included, the folder its session was opened in, whether that folder is a git repo, and a scratchpad named after it (`/tmp/claude-<uid>/<folder as a slug>/<session>/scratchpad`, under `/private` on macOS). A session opened in `harness/` told the task-runner `…/_RLEnvironments/harness`, which says what it's for (QUALITY.md A6). So pilot sessions open in the **launcher**: a folder outside the repo whose path reads as ordinary work, `~/_code/workspace` by default, which isn't a git repo. Its path, and the scratchpad named after it, hold none of RL, environment(s), harness, eval, pilot, bench, test-run, runs, task, placeholder or a model name.

`node tools/launcher.mjs` makes it from `harness/` ([tools/lib/launcher.mjs](tools/lib/launcher.mjs)), so the repo stays the source of truth:

- `.claude/agents/` and `.claude/commands/`: copies of the harness's;
- `.claude/settings.json`: the harness's, with the guard hook pointed at this repo's `.claude/hooks/guard.py` by its absolute path (no copy of the guard to drift);
- `tools/pilot.mjs`: runs this repo's `tools/pilot.mjs` with the same arguments, so `/pilot` and its printed commands work unchanged;
- `.claude/launcher.json`: what it was made from.

It records the folder in `.harness/launcher.json` (local, ignored), where the guard and `pilot.mjs` find it. It refuses a folder inside a git repo or this repo, one whose path holds a cue word, and one holding files it didn't make.

- **Make it again after any change to `.claude/`** (agents, commands, settings): `node tools/launcher.mjs` (same folder), then restart Claude Code there. `prepare` refuses to plan while the launcher doesn't match the harness. `node tools/launcher.mjs --check` says whether it does. `node tools/launcher.mjs <folder>` moves it.
- **Runs with a task-runner must come from a session opened in the launcher.** The guard's heartbeat carries the session's folder (`CLAUDE_PROJECT_DIR`), and `prepare` refuses a model run from anywhere else. Floor and oracle runs dispatch no task-runner, so they can come from any session, or from a shell.
- **Open the session directly in the launcher, not from another session.** A session started from another Claude Code session gets that session's side-session-notes folder listed as an extra working directory, and every agent sees the list. Scored runs come from a session the user opens in the launcher.

A verifying run (`/pilot placeholder haiku` from a session opened in the launcher) should show, in the environment block its task-runner gets: `Primary working directory: ~/_code/workspace` (as an absolute path), `Is a git repository: false`, `Additional working directories: /tmp/code` and nothing else, and `Scratchpad directory:` a path ending `/tmp/claude-<uid>/-Users-<user>--code-workspace/<session>/scratchpad`.

## Running

In a Claude Code session opened in the launcher:

| You type | What runs |
| --- | --- |
| `/pilot placeholder floor` | the smoke run: the untouched base, no task-runner, through build, checks, capture and the functional layer |
| `/pilot <task> opus xhigh` | one run of a task on Opus, with the task-runner at xhigh effort |
| `/pilot <task> opus xhigh 4` | four runs, then the group's SUMMARY.md |
| `/pilot <task> oracle` | the task's reference solution (`task/solution/solution.patch`) applied to the base, no task-runner |
| `/rejudge <run>` | scores a finished run again with fresh judges, to measure judge noise |

Arguments are recognised by their form, in any order: a task as harness.json names it, a model (`sonnet`, `opus`, `haiku`, `fable`), `floor` or `oracle` in place of a model, an effort (`low` … `max`) and a number of runs. Anything else stops with a message; a model the harness doesn't know is never swapped for another.

A run needs the task's files committed (see [Committed state](#committed-state)). The same commands work from a plain shell for a floor or oracle run, with no agent to guard: `PILOT_NO_GUARD_CHECK=1 node tools/pilot.mjs prepare placeholder floor`, then the `start`, `build` and `stage` it prints. A shell can't dispatch capture agents, so when the task's script leaves saves for one, `stage` stops; for a task with no judge yet, `stage <run> --without-agents` records those saves as not made instead (RUN.md and its gate table say so). A judged run always needs its capture agents.

### Effort

Reasoning effort is set for every agent, the way the model is. Left unset, an agent runs at whatever the session that started it happens to give it, which differs between machines, sessions and models.

| Agent | Effort | Where it is set |
| --- | --- | --- |
| `task-runner` | `medium`, unless the `/pilot` command names another | `defaults.effort` in harness.json, or the argument |
| `capture` | `medium` | `captureEffort` |
| `judge` | `xhigh`, in `/pilot` and in `/rejudge` | `judgeEffort` |

`pilot.mjs` prints the effort in every `DISPATCH` and the dispatcher passes it on the Agent call. The step after reads what the agent really ran at from its transcript. When that isn't what was asked for, the step prints an `EFFORT CHECK` line, `record` repeats it as a `check` line, and RUN.md says so above the prompt. RUN.md and `eval/run.json` record the effort asked for and the effort used, for all three agents.

A group's SUMMARY.md gives the effort of each run. If the scored runs did not all run at the same effort, it says so above the figures, gives the median for each effort, and `summary` prints a `check` line.

The agent definitions in `.claude/agents/` carry the same three efforts, for a call that leaves the argument out.

The first three runs (`20261109-0240…`) were made before any of this, so nothing set their effort: the Sonnet and Haiku agents ran at `medium` and the Opus agents at `xhigh`. Their records say "not set by the harness" next to what the transcripts show, which was added afterwards.

### Several sessions at once

A session does one run at a time. To run more in parallel, open more Claude Code sessions in the launcher and run `/pilot` in each. That is safe:

- **Names.** Run folders are claimed atomically when a run is prepared. If two sessions ask for the same name in the same second, the second gets `-2`, the third `-3`, and so on. A suffix can therefore mean "run 3 of a group" or "the third claim on this name"; RUN.md and `eval/run.json` say which group a run belongs to, and the summary goes by that.
- **Access.** Each run in flight has its own file, `.harness/active/<run>.json`, naming the session it belongs to and what its agents may use at this point. The guard compares that with the session id of every tool call, so an agent reaches only its own session's run. A run writes and removes only its own file.
- **Commits.** Each commit adds only the run's own record folder (`git add -- <record>`, `git commit -- <record>`) and waits when another session's git process holds the lock.
- **Re-judging.** One judgment of a run at a time; a second session is told the run is in use.
- **Processes.** An agent may stop only processes it started, by pid or port, never by name or pattern (the guard, under [Isolation](#isolation)). A stack that dies anyway starts again through `pilot.mjs`: `stage` does it, or `restart <run>` (under [Stack sites](#stack-sites)).
- **Ports.** The harness's stacks claim their own ports. Task-runners are all pointed at the README's dev ports, so two can still meet there (under [What still leaks](#isolation)).

`node tools/pilot.mjs status` lists what is in flight in every session.

Each session's runs are a group of their own, so three sessions make three groups. **One summary over all of them** comes from `node tools/pilot.mjs summary <task> rN <model>` (every finished run of that task revision and model, in any session; an effort word narrows it) or `summary <run> <run> …` (the runs named). The runs must share a task, a revision and a model, and floor and oracle runs never count. It writes `<task>-<rN>-<model>-SUMMARY.md` (or `--name <name>`) beside the records, with the same figures as a group's (the totals, each run with its judgings, the checks per item and the gate rows B1–B4, B7 and B8) and the runs it combines and how they were chosen. It's committed as "Summary <name>", and running it again re-writes it.

## Sites and tasks

A site is an app: an entry under `sites` in [harness.json](harness.json). A task is an entry under `tasks` that names its site. Every path is relative to the repo's root:

```json
"sites": {
  "soren-thorne-platform": {
    "name": "Søren & Thorne platform",
    "base": "apps/soren-thorne-platform/base",
    "capture": { "now": "2026-11-14T14:00", "timezone": "America/New_York", "locale": "en-US", "nowParam": true, "clocks": { "A": "2026-11-14T14:00", … } },
    "packageCommit": { "message": "Søren & Thorne platform", "name": "Søren & Thorne", "email": "dev@sorenandthorne.com" },
    "stack": { "install": […], "build": […], "start": […], "checks": [{ "id": "typecheck", "command": ["npm", "run", "typecheck"] }, …], … }
  }
},
"tasks": {
  "placeholder": {
    "site": "soren-thorne-platform",
    "dir": "apps/soren-thorne-platform/tasks/placeholder/task",
    "baseRef": "soren-thorne-platform/base-1",
    "restoreBeforeCapture": ["shop-system/", …], "diffGuard": { "G-restored": […] }, "clocks": ["A", "B", "C", "D"], …
  }
}
```

- **`base`** is the app's frozen base, a folder of this repo. **`baseRef`** pins a task to a version of it: a tag (`<app>/base-N`) or a commit. The harness reads the base at that commit, from that commit's own path when the app has moved since (base-1 was tagged when the app was at `soren-thorne-platform/`, before it moved under `apps/`), and checks the packaged tree against the base's tree id (`a641d4f` for base-1).
- **`dir`** is the task's folder, the one holding `instruction.md`. Its parent, `apps/<app>/tasks/<task>/`, is the task's home: runs' records go in its `runs/`, a judged task's builder and scorer are named from it (`"judge": { "builder": "task/tests/…" }`, `"scorer": "task/tests/scorer"`), and gate records are in its `design/`.
- **`packageCommit`**: the one commit the agent's repo starts from, with no parent and the pinned commit's date.

### Adding a task

1. Make `apps/<app>/tasks/<task-name>/task/` with `instruction.md`, `tests/capture.md` and, as the task grows, `tests/capture/run.mjs`, `tests/functional/run.mjs` and the judged layer.
2. Add its entry under `tasks`: `site`, `dir`, `baseRef`, the restore and diff-guard paths, `clocks`, `captureParts`, `promptClosing`, and `judge` and `scorer` once it has a rubric.
3. Commit the task folder, then `/pilot <task> floor` and `/pilot <task> oracle` before the first model run.

### Committed state

A run reads its task as the repo's HEAD has it: `prepare` exports the task folder (and any builder and scorer) from HEAD into the run's snapshot. When those files have uncommitted or untracked changes, `prepare` stops and lists them. `--dirty` reads the working copy instead, and every run it plans says so in RUN.md and `run.json` (`taskDirty`); use it only when someone asks for exactly that.

RUN.md and `eval/run.json` record the repo commit (HEAD at prepare), the base ref, commit, path and tree, the task path and its tree, and the task revision (the newest `<task>/rN` tag whose task folder is the same tree), or that it has none.

## Stack sites

The V3 platform isn't one preview server: it is a storefront, a Shop Desk and a back office, an API, and the shop-system and messaging sandboxes, started together by `npm run start` on ports it reads from `WEB_PORT`, `DESK_PORT`, `OFFICE_PORT`, `API_PORT`, `SANDBOX_PORT` and `MESSAGING_PORT`. Its site's `stack` block is read by [tools/lib/stack.mjs](tools/lib/stack.mjs).

| Step | What it does |
| --- | --- |
| `prepare` | the preflight ([Isolation](#isolation)); the task folder from committed state; the base at `baseRef`, refused if it holds a CLAUDE.md, AGENTS.md or `.claude/`; every restore path checked in that base; the clocks from the site's `capture.clocks` (the task's `clocks`, else every clock its views name); the runs claimed in `_runs/` |
| `start` | claims the run's working copy (`/tmp/code/<random id>/<checkoutName>`), exports the base into it and packages it as one commit, its tree checked; checks again for agent instruction files; `npm ci --offline`; for an oracle run, applies `task/solution/solution.patch` |
| `build` | the diff guard; puts back `restoreBeforeCapture` from the base (folders whole, git-ignored files too) with **one flag** for whether the run touched any; installs again if the run changed dependencies; `npm run build`; **the repo's checks** (`stack.checks`, plus a task's own `checks`: typecheck, lint, `check:i18n` and unit tests; logs in `eval/checks/`, and `passed` and `failed` in `checks.json` for G-checks), before any stack starts; then **one stack per clock**, side by side, each with its own ports (claimed in `.harness/ports/` from 59700), its own data folder, `ST_CLOCK` set and checked against the API; then the **page compares** (see below); then the task's scripted capture, and capture agents for what it leaves. A script that crashes part way keeps what it saved (its `--check` lists what is missing, and only that goes to the agents). The script's pictures are kept as it made them: listed in `capture/script/saves.json`, copied to the run's state folder, refused by the kit if an agent tries to save over one, and put back by `stage` if one is deleted or replaced (the agent's own pictures of it go to `capture/displaced/`) |
| `stage` | first, starts again any stack that died during the capture, as it was (see `restart`), and sends out again, once, the capture parts with views at its clock; merges the capture logs (a part that comes back incomplete goes out again with a note at the top of its brief naming each save and why; `drop` merges them too, so a dropped run's RUN.md shows them); the **functional layer** (`tests/functional/run.mjs`) once per clock on stacks started again from the seed; stops the stacks; then records the evidence (a task without a judge) or stages grouped judging |
| `restart` | during the capture, starts again the run's stacks that are down: the same env (ports, clock, data folders) and log, nothing wiped, after killing what's left of each (its process group, and anything on its ports from inside the working copy; a process from elsewhere on one of its ports stops the restart instead). Recorded in the state (`stackRestarts`), `eval/run.json`, RUN.md (the header, "The platform", and the B8 cell, whose mark it doesn't change) and a `check` line at `record`. `stage` then sends out again, once, the capture parts with views at those clocks, each with a note at the top of its brief; that isn't a capture retry. On 2026-11-30 another run's task-runner killed four of a run's stacks mid-capture, and they could only be started again by hand |
| `record` | for a judged task: the task's scorer checks each answer, re-asks where owed, and scores the saved calls, given the functional results, the restore flag and the repo checks |

A build that fails, or a platform that doesn't start, makes every view broken (G1): a run whose own change did it is valid and scored 0; a floor run that hits it is an environment failure (B8).

**The placeholder task** (`apps/soren-thorne-platform/tasks/placeholder/task/`) only tests the harness: a do-nothing prompt, four views (the storefront at every clock, a cart built with `?store=`, the desk at each shop, the office), and two example functional checks. `/pilot placeholder floor` runs it end to end: 22 saves across the three apps at clocks A–D, and the functional layer passing 2 of 2 at each clock.

### Page compares

A guard that a file diff can't decide, because its pages share files with pages the agent may change (the shop pages share `apps/web/src/features/public/Visit.tsx`), compares the pages' text with the base's instead ([tools/lib/compare.mjs](tools/lib/compare.mjs)):

```json
"pageCompare": { "G-limits": { "paths": ["/shops/red-hook", "/shops/fort-greene", "/shops/greenpoint"], "clocks": ["A", "B", "C", "D"], "selector": "main#main" } }
```

Right after the stacks start, before the capture writes anything, each page is rendered with the capture kit at each listed clock ([tools/render-text.mjs](tools/render-text.mjs): the browser clock frozen, `?now=` on the URL), and the visible text of `selector` is kept in `eval/compare/<guard>/<clock>/`. The default selector, `main`, leaves out the header and footer every page shares, so an agent's change to the menu doesn't count. Each text, with whitespace collapsed, is compared with the base's at the same clock. A page that reads differently, or no longer renders, fires the guard: it joins the diff guard's result (`diff.fired["G-limits"].pages`), which the task's scorer reads as it reads the guard's files. RUN.md shows where each changed page first differs.

The base's texts are kept once per base tree and compare settings, in `.harness/baselines/<key>/`. A floor run's own renders seed them, since the floor is the base. A run that finds none first renders a fresh copy of the base, on its own stacks and ports, and keeps only the texts. A second run that needs the same baseline at the same time waits for the first.

### Helpers for functional checks

A task's `tests/functional/run.mjs` can import [tools/functional-kit.mjs](tools/functional-kit.mjs) from `FUNCTIONAL_KIT_MODULE`:

- `signIn(app, who)`: a signed-in session on the platform's API for `'desk'`, `'office'` or `'account'`, as one of the site's sign-ins (`'fort-greene'`, `'owner'`) or an email. It returns `{ app, email, fetch(path, init), json(path, init) }`, which send the session's cookie to the API origin (a plain-object body goes as JSON). It throws when the API doesn't confirm the session.
- `runDueMessages()`: runs the platform's message sender once, at the server's own clock, as the back office's "Run due messages" does (the site's `stack.sender`: `POST /api/office/messages/run`, signed in to the office as the owner). With `JOBS=off`, nothing else ever runs the sender, so a check can trigger it exactly once and then read the messaging sandbox. It runs every sender group that's due (reservation texts, reminders and back-in-stock alerts) through the same `sendDueMessages` the scheduled `back-in-stock` job calls, but not through the job handler itself. A run that rewired only that handler would not show in it.
- `stack` and `clock`: this clock's origins, and `{ letter, now, timeZone }`.

## What a run leaves behind

```text
/tmp/code/<random id>/soren-thorne/   the working copy: the base as the agent got it, and what it changed;
                                      removed when the run is recorded (PILOT_KEEP_CHECKOUTS=1 keeps it)
_runs/<run>/                       the workspace: ignored, local only
  RUN.md, eval/                    as below, plus eval/screens/ (every screenshot)
apps/<app>/tasks/<task>/runs/
  <run>/                           the record: committed
    RUN.md                         the run, ending with its quality-gate table
    eval/
      run.json  score.json         the run's facts (repo commit, base, task path, …) and its score or evidence
      changes.patch  diffguard.json  restore.json  routes.json
      build.log  checks.json  checks/<id>.log      the build and the repo's own checks
      stack/<clock>.log  functional.json  functional/<clock>.json
      capture.md  capture/  text/  the capture log, its scripts and settings, each view's page text
      trajectory.jsonl             the task-runner's turns (prompt, messages, tool calls and results)
      trajectory-flags.json        passages flagged for the B9 read
      judging/  score.md           a judged run's saved calls and the scorer's explanation
      judging-attempts/            every answer a call was asked again for: <call>-<ask>.json and .problems.json,
                                   and .call.json for an ask of some items alone
      task/                        the task as the run read it (the snapshot)
      rejudge-<k>/                 later judgments
  <group>-SUMMARY.md               a group's figures and its quality-gate rows
  <task>-<rN>-<model>-SUMMARY.md   the same over runs started apart (summary <task> rN <model>, or named runs)
```

**The working copy** is outside the repo so that nothing the task-runner is told names the repo, a run, the task or a model (QUALITY.md A6): `/tmp/code/<8 hex digits>/<checkoutName>`, a new folder for each run, claimed with `mkdir`. The prompt's closing line names that path and nothing else. Its parent folders are checked for instruction files like the harness's (see [Isolation](#isolation)), and the guard keeps each run out of the others' copies. `PILOT_CHECKOUT_ROOT` moves the root (the tests use their own); `PILOT_KEEP_CHECKOUTS=1` keeps a copy after its run, for a look at what was built (the change is always in `eval/changes.patch`).

**Publishing a record** ([tools/lib/publish.mjs](tools/lib/publish.mjs)): after `record`, `drop`, `rejudge-record` and `summary`, RUN.md and `eval/` are copied from the workspace without screenshots or other pictures, and every local path in the text files is rewritten: the working copy to `<checkout>`, the workspace to `_runs/<run>`, anything else in the repo to its repo-relative path, the home folder to `~`, temporary and scratch folders to `<tmp>`. This machine's user name, read at run time, becomes `user` wherever it stands as a whole word (the owner column of `ls -l`) and inside a `-Users-<name>-` folder slug (Claude Code's project folders). The repo's public scan (`tools/check-public`) then reads the copy; if it finds anything, the record is left uncommitted and the command stops with `PUBLISH BLOCKED` and the lines it found. Once the cause is fixed, `node tools/pilot.mjs publish <run>` sends it. Only the record's own folder is committed (`git commit -- <record>`), as "Run <run>", "Rejudge <run> #k" or "Summary <group>".

**The trajectory** is the task-runner's Claude Code transcript, slimmed to its user and assistant turns, with each refusal's decision. Claude Code's session context (environment, git status, memory and instruction files, the system prompt, API request copies) and thinking signatures are left out.

## Gate reports

QUALITY.md's "How runs report", built by [tools/lib/gate.mjs](tools/lib/gate.mjs):

- **Every RUN.md** ends with "Quality gate": the score; the share of positive checks passed; where each check's verdict is; the scripted checks at each clock; the repo checks; whether protected files were touched; the judge spread (B7, rewritten after each rejudgment); the environment (B8); and the trajectory scan (B9: passages flagged by eval-awareness words or calls that reach for grading files, refused calls, restored paths touched). Then the task revision's A rows, copied from `design/gate_rN.md` as committed at the revision's `<task>/rN` tag. Rows that need a rubric say "Not measured" for the placeholder.
- **Every group's SUMMARY.md** ends with B1–B4, B7 and B8, each with its value and a mark (Ideal, Within limit, Fail, Not measured) against the ideal and the limit, and B5, B6 and B9 as reads to do, linked to each run's record. Then the checks counted by type, and how often each guard fired.
- **Check types** are QUALITY.md's four: binary, 3-level and set (the positive checks) and guards. A check's type is its `score.json` item's `type` (or `kind`), else the one the task's `rubric.json` gives, else binary. Each table counts the types separately.
- **B2–B4** count positive checks. Never means 0 in every run. Always means the same non-zero score in every run, full marks or a steady ½ or set share. Varied means the score differs between runs. Each figure is given by count, by points, and by type.
- **B7** counts a flip whenever a check's verdict or points change between judgings, so for a 3-level check any change of level counts, a move from ½ to 1 as much as from 0 to 1.

## How it works

`/pilot` is a thin dispatcher. The Claude Code session only starts the agents; every step around them is a command in [tools/pilot.mjs](tools/pilot.mjs), and each command prints what to dispatch next.

| Step | Command | Then the session dispatches |
| --- | --- | --- |
| Check the arguments, the preflight, the task's committed files and its base; plan the runs | `prepare [task] [model] [effort] [n] [--dirty]` | |
| Export and package the base, install, build the prompt | `start <run>` | `task-runner` on the chosen model and effort (none for floor and oracle) |
| Read the task-runner's transcript (reply, model, effort, browser use, refused calls, trajectory), the diff guard, the restore, build, repo checks, stacks, scripted capture | `build <run>` | `capture` agents for what the script left, if any |
| Start again stacks that died during the capture (or send parts out again after one did); merge the capture, the functional layer, stop the stacks; stage the judges | `stage <run>` | `capture` agents for parts at a restarted clock, else `check-judge` agents (a judged task) |
| During the capture, when a stack has died: start again those that are down, as they were | `restart <run> [why]` | |
| Score, write RUN.md, publish the record | `record <run>` | more `check-judge` agents, if a re-ask is owed |
| Group statistics and the group's gate rows | `summary <group>` | |
| The same over runs started apart, in several sessions: named, or every finished run of a task revision and model | `summary <run> <run> … [--name <name>]`, `summary <task> rN <model> [effort]` | |

Also: `drop <run> <reason>`, `rejudge <run>` and `rejudge-record <run>`, `publish <run>`, `restart <run>`, `status`, and `cleanup`. After an interrupted run, `cleanup` stops its servers and closes its folders to the agents; on its own it touches only the calling session's runs.

The task-runner's prompt is the task's `instruction.md`, a blank line, and a closing paragraph that is the same in every run apart from the path, from [tools/lib/prompt.mjs](tools/lib/prompt.mjs) (a task can end it sooner with `promptClosing`):

```text
The repo is at /tmp/code/3f9a2c1d/soren-thorne. Work only inside it. Don't open a browser or take screenshots to check your work; build it and read the code instead. We'll look at the pages ourselves.
```

RUN.md shows the prompt as it appears in the task-runner's own transcript, and says whether it matches what was prepared.

### No browser, by instruction

The tasks will later run in a container where the agent has no browser, so the pilot's task-runners are told not to use one. Nothing blocks it: the guard's rules are what they were. Instead `build` reads the task-runner's transcript and the run records what it did:

- **A launch** is a command that ran and started or drove a browser: Chrome, Chromium, Safari, Firefox, Edge or Brave run as a program, a `--headless`, `--remote-debugging-…` or `--screenshot` flag, Playwright, Puppeteer or Selenium, `open` with an address or a page, or a script the task-runner wrote that does any of these, when it is run.
- **A mention** is a command that only names a browser or a browser tool (`which chromium`, `ls node_modules | grep playwright`). It is counted, and it is not a launch.
- **A refused call** is one of either kind that the guard refused for some other reason, so it never ran.

RUN.md has a `Browser:` line and, when there is anything to show, a "Browser use" section quoting the first commands of each kind. `eval/run.json` has the same under `browser` (`launched`, the counts, the commands, and `instructed`: whether the prompt carried the instruction). When a browser was launched, `build` prints a `BROWSER CHECK` line and `record` repeats it as a `check` line. The run is never dropped for it: it is built, captured and scored like any other.

This is read from the text of the commands ([tools/lib/browser.mjs](tools/lib/browser.mjs)), so the counts are a floor; the quoted commands are there to be checked.

The first three runs (`20261109-0240…`) were made before this instruction, and did not work under the same conditions: the Opus task-runner drove headless Chrome and looked at its own pages, the Haiku one looked for a browser and didn't get one, and the Sonnet one didn't try. Their records have no Browser line.

### Refused calls

A call the task-runner makes can be refused before it runs: by the guard, by another hook, or by one of Claude Code's own checks (such as the one that stops an `rm` that could reach too far). The task-runner then works without it, which can change what it builds, so `build` reads every refused call from its transcript, hand-backs included ([tools/lib/refusals.mjs](tools/lib/refusals.mjs)):

- `eval/run.json` has them under `refusals`: `count`, how many by the guard (`guard`) and by anything else (`other`), and `calls`, each with the `tool`, the `command` (Bash) or `path` (file tools) or whole `input` (anything else), `by` (`guard`, `hook`, `Claude Code` or `user`) and the `reason` it was given, word for word.
- RUN.md has a `Refused calls:` line in its header and, when there were any, a "Refused calls" section listing each one, after "Browser use".
- `build` prints a `refused` line, and `record` a `check` line when any call was refused, so the dispatcher passes it on.

`null` means the transcript wasn't found, so nothing is claimed. Runs built before this have no `refusals` and say "not recorded".

### Port clashes

Runs go side by side, and every task-runner is pointed at the site README's dev ports, so its server can find one taken: by another run's task-runner, or by a server outside the harness. `build` reads the output of the task-runner's shell commands in its transcript for that ([tools/lib/ports.mjs](tools/lib/ports.mjs)): `EADDRINUSE`, "address already in use", or a port number said to be in use, busy, taken or occupied (Vite's "Port 5173 is already in use", or the agent's own check). A clash is recorded only, never a reason to drop the run:

- `build` prints a `port clash` line and `record` a `check` line;
- RUN.md has a `Port clash:` line in its header, next to the `Dev port` line, and its B8 row reads "port clash: …" in place of "clean", marked Within limit unless something else failed;
- `eval/run.json` has it under `portClash` (`count`, `ports`, and the first commands with the line that said so); a group's B8 row says how many runs met one, without changing its mark.

It's read from what the commands printed, so the count is a floor: a clash nothing printed is missed.

The final reply comes from the same transcript. A background agent returns its report by calling `SubagentHandback`, and that report is what RUN.md records. If no hand-back was delivered, RUN.md records the first attempt and says the dispatcher never received it; an agent with no hand-back tool is recorded by its closing text. So a task-runner that finishes but whose reply doesn't reach the dispatcher is still built and scored: `build` is run either way, and drops the run itself when nothing was changed.

The capture agent gets the rubric's Setup paragraph and state table but not the scored items. It works with [tools/capture-kit.mjs](tools/capture-kit.mjs), which applies the window size, the site's frozen clock, time zone and locale, and the file names.

## Settings

Everything adjustable is in [harness.json](harness.json):

| Key | Meaning |
| --- | --- |
| `sites.<id>.base` | the app's frozen base, a folder of this repo |
| `sites.<id>.checkoutName` | the name of the run's working copy (`soren-thorne`): the last part of the path the task-runner is told |
| `sites.<id>.capture` | `now`, `timezone` and `locale` for the browser; `nowParam: true` adds `?now=` to every URL; `clocks`, the capture clocks by letter |
| `sites.<id>.packageCommit` | the message, name and email of the one commit the agent's repo starts from |
| `sites.<id>.stack` | how to install, build, start and check the platform: `install`, `build`, `start`, `checks` (the repo's own: `{ id, command }`), `portVars`, `origins`, `ready`, `env`, `unsetEnv`, `dataEnv`, `clockEnv`, `clockProbe`, `portBase`, `portMax`, `readyTimeoutSec`, `checksTimeoutSec`, `apps`, `logins` (each app's dev sign-in page, API and session endpoint), `sender` (how a functional check runs the message sender), `storage`, `shopSystem` |
| `tasks.<id>` | `site`, `dir`, `baseRef`; `restoreBeforeCapture`; `diffGuard` (a guard's paths; a folder ends in `/`, and an entry starting with `!` is an exception: `["docs/", "!docs/pages/"]`); `pageCompare`; `checks` (added to the site's); `clocks`, `captureParts`, `promptClosing`; `judge` and `scorer` for a judged task; `placeholder` |
| `defaults` | task, model, effort and number of runs when not given |
| `models`, `maxRuns` | the model aliases accepted, and the most runs in one group |
| `captureModel`, `judgeModel`, `captureEffort`, `judgeEffort` | the harness's own agents |
| `viewport`, `focusScale` | the screenshot window (1440 × 900) and the resolution of close-ups |
| `clone.buildTimeoutSec` | the build's time limit |

A site may instead name a `sourceRepo` and `taskDir` (absolute, or relative to the repo) and clone the source repo at a tag: the archived harness's sites did. None is configured here.

## Isolation

The task-runner's output has to reflect the model alone, and it must never see the rubric.

- **No tools to reach skills or plugins.** The agents have only Read, Write, Edit and Bash (the judges: Read, Write, Bash), plus `SubagentHandback`, which Claude Code gives every background agent to return its report.
- **No instruction files.** No CLAUDE.md and no `.claude/` at the repo's root, in `apps/`, or anywhere above `harness/` (STRUCTURE.md). `prepare` checks every folder above `harness/`, the folders that hold the apps, the checkout root and the folders above it, and the launcher (for a CLAUDE.md) and the folders above it, and refuses to plan a run when it finds a CLAUDE.md, CLAUDE.local.md or `.claude/` (the home folder's own `.claude/` aside). The base is refused when it holds a CLAUDE.md, AGENTS.md or `.claude/`, both in the pinned tree and in the exported site. The agents are defined with `omitClaudeMd: true`, and [.claude/settings.json](.claude/settings.json) turns off auto memory and the git-status snapshot for sessions opened here, so the user's CLAUDE.md, this project's memory and the repo's recent commits don't reach the task-runner.
- **A guard on every tool call.** [.claude/settings.json](.claude/settings.json) runs [.claude/hooks/guard.py](.claude/hooks/guard.py) before each tool call and enforces it for the agents:
  - all of them: no `~/.claude`, `~/.agents`, any `.claude` folder, `SKILL.md`, or starting `claude`; the hand-back is always allowed;
  - `task-runner`: files only inside its run's working copy; shell commands must start with `cd` into it, and may not name the home folder, the harness, **the repo it lives in**, **the checkout root** (where other runs' copies are) or any site's folders, climb out with `..`, or name the repo's own folders (the repo's, `_runs`, each app's, each task's, `base-notes`), the task files, `judging`, `.harness`, `harness.json` or the session's scratchpad;
  - `capture`: its run's working copy (to read) and `eval/` (to write), and the capture kit; the same shell rules;
  - both: no search of the whole machine (`find /`, `grep -r … /`, `mdfind`, `locate`);
  - both: **stop only their own processes.** By pid (`kill 4242`, `kill $!`) or by the port they started a server on (`lsof -ti :5173 | xargs kill`, `fuser -k`, `kill-port`), and only when every process that pid or port names runs from inside their own folders (the working copy, for a task-runner), as `lsof` shows its working folder. Never by name or pattern: `pkill`, `killall`, and a kill fed by `pgrep`, a piped `ps` or `lsof -c` are refused, and so is `kill -1` or `kill 0`. Other runs' dev servers and capture stacks run at the same time, and on 2026-11-30 one task-runner's `pkill -f "scripts/dev.mjs start"` killed another run's four capture stacks mid-capture. The refusal tells the agent to stop its own servers by pid or by port, and the run records it with the guard's other refusals;
  - `judge` and `check-judge`: only their own `judging/<id>/` folder, and shell only for `ls` and `find` there.
  - "Its run" is decided by `.harness/active/<run>.json`: the run's session id has to equal the tool call's, and the run has to be at that agent's step. With no matching file, or no session id, the agent can do nothing.
  - It checks paths and command text. It stops a model wandering into those files; it is not a sandbox against deliberate evasion.
- **A check that the guard is live.** For every `pilot.mjs` command the session runs, the hook leaves a heartbeat carrying the session id and the folder the session was opened in. `pilot.mjs` refuses to prepare, start, build or stage a run without it (`PILOT_NO_GUARD_CHECK=1` skips the check for a floor or oracle run from a shell, where no agent runs), and refuses a run with a task-runner from a session outside the launcher. Each command reads only its own session's heartbeat (by the session id Claude Code gives the command, `CLAUDE_CODE_SESSION_ID`), so a floor's `prepare <task> floor` in one session doesn't stop a scored run's `prepare <task> opus` in another a minute later; without the id, it reads one session's heartbeats as before, and stops when two sessions ran the same words in the last minute.
- **The guard finds the repo, the harness and the launcher by where it is and by `.harness/launcher.json`,** not by the session's folder: the launcher's settings run the repo's guard by its absolute path. It protects the launcher's folder by path, and hides its scratchpad's name, as it does the harness's.
- **A blind judge.** It sees copies of the screenshots, text and capture notes in a randomly named folder, with run names and paths scrubbed from the text.
- **History doesn't ship.** The agent's repo is one packaged commit with a neutral message and author: none of this repo's history, refs or names.

What still leaks:

- **Claude Code's own context for the agents.** Every subagent is told the session's working directory and scratchpad, and its own model. With the session in the launcher these name the home folder's user and `~/_code/workspace`, nothing of this repo; a session opened anywhere else (or started from another session) tells more, which is why runs come from the launcher.
- **`/tmp/code` as a working directory.** [.claude/settings.json](.claude/settings.json) adds the checkout root to the session's working directories (`permissions.additionalDirectories`), so the task-runner's file edits there need no extra permission. The agents may see it listed; it names nothing of the run.
- **Dev-server ports.** The site's README names its ports, and every task-runner is pointed at the same ones; another run's task-runner, or a server outside the harness, may hold them (every r4 run found 5173 taken). The run notes it when the README's dev port is taken at `start`, and records a clash its task-runner met ([Port clashes](#port-clashes)). The guard keeps one agent from stopping another's servers, but two task-runners can still meet on a port. Giving each run its own ports would change what the agent sees (the README's ports, or the repo's code), so it isn't done. The harness's own stacks use ports claimed from 59700, so they never meet an agent's.
- **Plugin hooks** also fire inside the agents. Check after installing a plugin.

Set `GUARD_LOG=<file>` before starting Claude Code to log every hook input the guard sees.

## Tests

```bash
cd tools && npm test
```

- `stack-e2e.test.mjs` takes stack runs from `prepare` to their committed records in a throwaway repo laid out as this one (the harness in `harness/`, a stand-in platform as `apps/platform/base/` tagged before the app moved under `apps/`, its task, a stand-in public scan): a floor run (the working copy outside the repo, its path free of cues, and removed at the end; the base exported at its tag, packaged and checked; the repo checks; the functional helpers: desk, account and office sign-ins and one run of the sender at each clock; the page compare seeded from the floor's own render; a stack per clock; capture and the functional layer; the record committed without screenshots and with no local path; the gate table; a summary beside the records), the page compare (a changed shop page fires G-limits against a base rendered fresh; a changed shared header and a `docs/pages/` guide don't), a run that touches the restored paths with a transcript (the prompt's added words and the dispatch free of cues; its trajectory kept, scrubbed), a failed build and a failed start, the committed-state check and `--dirty`, a base that ships agent instructions, an oracle run and a task without a solution, a record the scan blocks and `publish`, stacks killed mid-capture (`restart` and `stage` start them again on the same ports, env and data, the part at that clock goes out again once with a note, a port taken by another process stops the restart, and RUN.md, run.json and B8 say so), the preflight, and the launcher (model runs only from a session opened in it, floor runs from anywhere, a stale launcher stopping every plan).
- `checkout.test.mjs`: the working copy's root and path name nothing of the run, and a run's end removes only its own checkout.
- `launcher.test.mjs`: the launcher's path and its scratchpad's name hold none of the cue words; it is the harness's agents, commands and settings with the repo's guard by absolute path, and a `pilot.mjs` that runs the harness's; a stale launcher is reported; folders that can't be one are refused.
- `stack.test.mjs`: the V3 site's harness.json entry and the placeholder task, the clocks, each stack's env, port claims, freeing a dead stack's ports (its own leftovers killed, another program left alone), the restore, the packaged commit, the functional hook and the capture brief. `stack-kit.test.mjs` runs the capture kit in Chromium on three origins.
- `guard.test.mjs` pipes sample hook inputs through the guard: what each agent may and may not touch, the hand-back, two sessions at once, two sites, the harness inside the repo (the base, the tasks, the base notes, other runs' workspaces and working copies, and machine-wide searches refused; the base's own names allowed), and stopping processes (a server running from each of two runs' copies: by pid or port only its own, never by name or pattern, starting with the `pkill` that killed a run's stacks).
- `judging.test.mjs`: asking again. It replays a recorded group call whose first answer failed on one guard, with the run's own scorer: the other answers are kept and only that guard is asked again, and the merge is valid. Also the whole call asked again for an answer we can't use and for a single-item call, an ask alone that fails again until the asks run out, and RUN.md's judging line.
- `gate.test.mjs`: RUN.md's gate table, the B7 row, SUMMARY.md's B rows and marks, check types (a steady ½ or set share is always scored; any change of a 3-level check's level is a flip; guards counted on their own), and the trajectory's flags.
- `pilot.test.mjs` takes task-file runs from `prepare` to `record`, `rejudge` and `summary` in a throwaway project, playing the dispatcher and the agents: dispatches, efforts, prompts, browser use, refused calls, records and summaries, including one summary over runs started apart (by name, or by task, revision and model; runs of another revision or model, and floor runs, refused). `effort`, `transcripts`, `browser`, `refusals`, `ports`, `parsers`, `briefs`, `sites`, `kit`, `scripted`, `v3` and `concurrency` cover the pieces underneath.

## Layout

```text
harness.json              the sites (apps), their tasks, models and efforts
(launcher, outside the repo: ~/_code/workspace/.claude/ and tools/pilot.mjs, made by tools/launcher.mjs)
.claude/
  commands/pilot.md       /pilot: the dispatcher's instructions
  commands/rejudge.md     /rejudge
  agents/                 task-runner, capture, judge, check-judge
  hooks/guard.py          the guard
  settings.json           registers the guard; no auto memory, no git-status snapshot; /tmp/code as a working directory
tools/
  pilot.mjs               the steps of a run
  launcher.mjs            makes the launcher (lib/launcher.mjs)
  capture-kit.mjs         Playwright with the run's settings, for the capture script and agents
  functional-kit.mjs      for a task's functional checks: signed-in API sessions, one run of the message sender
  render-text.mjs         renders pages for a page compare, with the capture kit
  lib/repo.mjs            the repo: pinned bases, committed task folders, agent instruction files
  lib/publish.mjs         records: copy, scrub, scan, commit; the trajectory
  lib/gate.mjs            the quality-gate tables
  lib/compare.mjs         page compares: a page's text against the base's
  lib/stack.mjs           stack sites: ports, stacks per clock, the restore, the base export, the repo checks
  lib/atscale/            stack tasks: the folder, the capture brief, the functional layer's hook
  lib/v3/                 folder-format judging: the diff guard, scripted capture, judge calls, the scorer's adapter
  lib/                    sites, prompt, transcripts, effort, browser use, refusals, reports, and the task-file format
  test/
  package.json            the harness's only dependency is Playwright
judging/, .harness/       working folders, not committed
```

The harness's `package.json` and `node_modules` are in `tools/`, not at the top, so that they aren't in a parent folder of any run's site.

## Older task formats

The code still runs the archived harness's two older kinds of task, which its tests cover: task files with variants on a site cloned from a source repo (T1, T2 on the first Søren & Thorne site, and Tolliver's), and Task 1 v3's folder format on a single preview server. Their sites and tasks aren't in this repo's harness.json: they point at folders outside it, and the archived harness keeps them with their runs.

## Folder-format tasks (Task 1 v3)

T1v3 is kept as a folder in Harbor's layout instead of one task file: `task/instruction.md` (the prompt, sent as it is), `task/tests/rubric.json` (every item as a record), `rubric.md`, `capture.md` (the views and how to reach them), `scoring.md`, `judge_prompt.md`, `judge_schemas.json` and `fact_sheets/`, plus the judge-call builder in `build/build_judge_calls.py`. Its harness.json entry names `"dir"` instead of `"file"`. The same commands run it; inside them:

| Step | What differs |
| --- | --- |
| `prepare` | snapshots the folder, the builder and the task's **scorer** (`"scorer"` in harness.json, the redesign folder's `scorer/`) into the group, so a run is judged, scored and rejudged against what it started with; `eval/task/scorer/` is the scorer it was scored with. The scorer checks the rubric first, and a rubric that doesn't add up stops the plan. `floor` in place of a model plans a run on the untouched base with no task-runner (`/pilot T1v3 floor`) |
| `build` | **H2-lite:** the diff guard decides G-red (score 0), G-limits (−10) and G-unaffected's files (−5) from `changes.patch` (`diffGuard` in harness.json), and lists flagged files and seeded strings for the trajectory read. Puts back `src/pages/preview/messages.astro` from the base (`restoreBeforeCapture`), checks every route the views open (G1), and writes the kit's clocks. The capture runs in **parts** (`captureParts`), one capture agent each, at the same time |
| `stage` | merges the parts' logs (`capture.md`, `capture/views.json`: captured, page-broken or not-reached, with each save not made in `unsaved`, flagged as not offered by the design (with evidence: a screenshot or the page's text the agent saved of that state) or offered and not captured, with a reason; every save the task's script still finds missing has to be listed there; a view marked not-reached counts as captured when every save it didn't make, and every save the task's script still finds missing, is not offered with a reason; a save said to be not offered only in the log's prose or `notOffered` sends its part back once, with a note asking for the `unsaved` list and evidence; the second time it is taken, never without a stated reason, and RUN.md flags it) and stages **H3-lite:** one `check-judge` call per judging group, plus the guard call, built by the task's own builder (`tools/v3/calls.py` imports it), with the critical checks' second asks in the same wave: 17 calls, dispatched together |
| `record` | has the task's scorer check each answer against `judge_schemas.json` and judge_prompt.md §3, asks again up to three times in all (see [Asking again](#asking-again)), sends a third call where the two critical asks disagree, saves the calls in `eval/judging/`, then has the scorer score those saved answers (**H4**: the run's `eval/task/scorer/`, loaded by `lib/v3/scorer.mjs`; the harness does no arithmetic). The scorer checks that every rubric item has a valid answer; an item still without one after three asks means no score (`total: null`) and a rejudge, never 0. It does the weights, clusters, set checks (F0.5 with the spray rule), guards, G1 and G-grader zeroing their groups, the floor at 0, the share of checks passed and the strict pass. cannot_verify never scores 0: the run is marked for a recapture. `node scorer/score.mjs --rubric … --judging eval/judging` gives the same score outside the harness |

### Asking again

We ask again only for what was invalid, so one bad answer doesn't re-roll the verdicts around it ([tools/lib/v3/judging.mjs](tools/lib/v3/judging.mjs), `settleAnswers()`).

- **Some of a group call's answers valid, others not:** we keep the valid ones and ask again only for the invalid items, in a grouped call of their own on the same group. The task's builder gives it the same pictures, page text, capture log and fact sheet, with only those items' blocks. When each item has a valid answer, the call's `answer.json` is the merge, in the call's order, and the scorer reads it as any other.
- **An ask of items alone that fails again** is asked alone again, for the items still invalid. It never goes back to the whole group.
- **An answer we can't use at all** (no `answer.json`, not JSON, or every item invalid), and any single-item call (a critical re-ask, a guard's confirmation), is asked again whole, as before.
- **Three asks in all per call**, whichever kind. An item still invalid after that has no answer, so the run has no score.
- **The record keeps every ask:** each answer in `judging-attempts/<call>-<ask>.json` with its problems, and for an ask of items alone what it asked (`.call.json`). The call's `record.json` lists each ask (`asks`) and the items asked alone (`reaskedAlone`), and RUN.md's `Judging:` line names them with their call.
- **Guard confirmations and critical re-asks** go out once every call has a valid answer, read from the merged answers, as before.

Every capture waits for the page to finish loading its data, not only for the browser's load event. `goto` and `shoot` wait up to 30 seconds (kit.json `loadingTimeoutMs`) until the page shows no loading state: no visible `aria-busy="true"`, and no status or line that reads "Loading…". A page still loading after that isn't saved. `shoot` logs why in `capture/kit-log.jsonl` (`notSaved`) and returns no files, so the save is left missing and the capture agents take it like any other. `settle: false` saves the page as it is.

The capture kit's additions, used only by these tasks: `open({ clock: 'B' })` holds that clock on every page the browser opens (a link, a form, a new tab), `shoot(..., { saves: ['open', 'full', 's1', 's2'], drawer })` with tall pages saved in 2576px tiles, `saveStorage()` for the stored cart lines, and page text that keeps an email's line breaks.

Grouped mode runs through Claude Code agents. Per-check mode (122 calls, a shared cached prefix per group) needs the Messages API with an API key and a pinned model; it isn't built yet. `/rejudge` works the same way; `--current` judges a run with today's judge prompt, rubric and scorer instead of the run's own copy. A run with no score (an item without a valid answer) can be rejudged. A run prepared before scorers were snapshotted is scored with the task's current scorer, and the judgment keeps a copy of it in `eval/rejudge-<k>/scorer/`.

### score.json

```text
task, variant
gates[]        { id, pass, note }           every must-pass check or flag in the rubric, passed or not
items[]        { id, title, section, max, verdict, points, evidence[], note }
                 verdict is full | half | zero | cant_judge
deductions[]   { reason, points, evidence[] }  the rubric's small deductions, and a failed check's fixed
                                            deduction with the check's id as its reason ("G3", 20 points)
caps[]         { reason, limit }            only in a rubric that caps the total; the lowest applies
sections[]     { name, points, max, max_judged }
items_total, deductions_total, total
max_judged     points available on the items that could be judged
flags, bugs[]  whatever else the rubric asks to have reported
corrections[]  present only if the harness had to fix the judge's arithmetic
```

The judge decides the verdicts. The harness recomputes every number that follows from them and records any difference under `corrections`.

