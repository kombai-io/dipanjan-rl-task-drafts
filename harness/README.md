# Pilot harness

Runs design tasks against Claude models and scores what they build. Each task belongs to a **site**: a website repo with its own task files. The sites are Søren & Thorne, Tolliver's, Søren & Thorne's three-shop base (Task 1 v3) and Søren & Thorne at scale (the V3 platform, run as a stack: see [Stack sites](#stack-sites-søren--thorne-at-scale)). (This folder and its repo are named after the first; the harness isn't tied to it.) One pilot run:

1. clones the task's site, at the tag the task starts from, into its own folder,
2. gives the task prompt to one model on a bare subagent (no skills, no design tooling),
3. builds the result and serves it,
4. has a second agent screenshot it in every state the task's rubric lists,
5. has an Opus judge score the screenshots against the rubric, without knowing which model made them,
6. writes `RUN.md` and commits it with the evidence.

The sites, their tasks, prompts and rubrics live outside this repo and are read at run time. [harness.json](harness.json) says where (see [Sites and tasks](#sites-and-tasks)):

| Site | Source repo | Task files |
| --- | --- | --- |
| Søren & Thorne (`soren-thorne`) | `…/20261108_Working Repos for RL Problems/1. SørenAndThorne` | `…/_ClaudeArtifacts/SorenAndThorneTests/` |
| Tolliver's (`tollivers`) | `…/20261108_Working Repos for RL Problems/2. Tollivers` | `…/_ClaudeArtifacts/TolliversTests/` |
| Søren & Thorne, three shops (`soren-thorne-v3`, Task 1 v3) | `…/20261108_Working Repos for RL Problems/1_V2. SørenAndThorne` | `…/20261121_hardeningTask1/3_task1_redesign/` |
| Søren & Thorne at scale (`soren-thorne-at-scale`, the V3 platform) | `…/20261108_Working Repos for RL Problems/1_V3-harness-copy` (our copy of V3) | `…/20261123_SorenThorneAtScale/` |

Each task starts from a tag in its site's repo (`tasks-base` for T1 and T2; Søren & Thorne's `00-repo-setup.md` creates it). This harness never creates a tag or runs a repo's setup; `prepare` stops, naming the site, when the tag isn't there yet.

## Setup, once

You need Node 22 or newer, Python 3, git and macOS (dependencies are copied with APFS copy-on-write).

```bash
cd tools
npm ci
npx playwright install chromium
```

Then open Claude Code **in this folder**. The agents and the guard hook in `.claude/` are loaded when a session starts, so a session that was already open before they existed has to be restarted.

## Running

In a Claude Code session opened in this folder:

| You type | What runs |
| --- | --- |
| `/pilot` | one run of T1 on Sonnet at medium effort (the defaults) |
| `/pilot T1 haiku 3` | three runs of T1 on Haiku, then a summary of the group (T1 has no variants, so no letter) |
| `/pilot T2 b opus 6` | six runs of T2b on Opus, then a summary of the group |
| `/pilot T1 opus high` | one run of T1 on Opus, with the task-runner at high effort |
| `/pilot <task> fable` | one run of any task in harness.json on Fable, on whichever site the task belongs to |
| "run T2 on haiku, 4 runs" | the same thing in plain words |
| `/rejudge runs/<run folder>` | scores a finished run again with a fresh judge, to measure judge noise |

Arguments are recognised by their form, so any can be left out and the order doesn't matter: a task as harness.json names it (`T1`, `T2`, …; the task decides the site, so there is no site argument), a variant letter for a task that has variants (T2 has `a` and `b`; T1 has none, and a letter with it stops the command), a model (`sonnet`, `opus`, `haiku`, `fable`), an effort (`low`, `medium`, `high`, `xhigh`, `max`) and a number of runs. Anything else stops with a message; a model the harness doesn't know is never swapped for another.

A run asks for the usual tool permissions (shell commands, file edits) unless your permission mode allows them, so an unattended group of runs needs a mode that does.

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

A session does one run at a time. To run more in parallel, open more Claude Code sessions in this folder and run `/pilot` in each. That is safe:

- **Names.** Run folders are claimed atomically when a run is prepared. If two sessions ask for the same name in the same second, the second gets `-2`, the third `-3`, and so on. A suffix can therefore mean "run 3 of a group" or "the third claim on this name"; RUN.md and `eval/run.json` say which group a run belongs to, and the summary goes by that.
- **Access.** Each run in flight has its own file, `.harness/active/<run>.json`, naming the session it belongs to and what its agents may use at this point. The guard compares that with the session id of every tool call, so an agent reaches only its own session's run. A run writes and removes only its own file.
- **Commits.** Each commit adds only the run's own folder (`git add -- runs/<run>`, `git commit -- runs/<run>`) and waits when another session's git process holds the lock.
- **Re-judging.** One judgment of a run at a time; a second session is told the run is in use.

`node tools/pilot.mjs status` lists what is in flight in every session.

## Sites and tasks

A site is an entry under `sites` in harness.json, and a task is an entry under `tasks` that names its site:

```json
"sites": {
  "soren-thorne": {
    "name": "Søren & Thorne",
    "sourceRepo": "/Users/…/20261108_Working Repos for RL Problems/1. SørenAndThorne",
    "taskDir": "/Users/…/20261108_Working Repos for RL Problems/_ClaudeArtifacts/SorenAndThorneTests",
    "devPort": 4321,
    "capture": { "now": "2026-11-14T14:00", "timezone": "America/New_York", "locale": "en-US", "nowParamTags": ["tasks-base"] }
  },
  "tollivers": {
    "name": "Tolliver's",
    "sourceRepo": "/Users/…/20261108_Working Repos for RL Problems/2. Tollivers",
    "taskDir": "/Users/…/20261108_Working Repos for RL Problems/_ClaudeArtifacts/TolliversTests",
    "devPort": 4321,
    "capture": { "now": "2026-11-14T14:00", "timezone": "Europe/London", "locale": "en-GB", "nowParamTags": [] }
  }
},
"tasks": {
  "T1": { "site": "soren-thorne", "file": "T1-browse.md", "tag": "tasks-base" },
  "T2": { "site": "soren-thorne", "file": "T2-cart.md", "tag": "tasks-base" }
}
```

### Adding a task

One entry under `tasks`, and nothing else: no code, and no change to `/pilot`. For a Tolliver's task whose file is `T4-allergens.md` in Tolliver's task folder:

```json
"T4": { "site": "tollivers", "file": "T4-allergens.md", "tag": "tasks-base" }
```

- `site` is a key under `sites`.
- `file` is the task file's name in that site's `taskDir`, in the same format as `T1-browse.md` and `T2-cart.md`.
- `tag` is the tag in that site's repo the task starts from. It has to match the task file's `**Snapshot:**` line, and `prepare` checks both.

Task ids are shared by every site and name the run folders, so a new task takes a new id. T3 and Tn are on old runs: don't use them again. Then `npm test` reads the new file ("the real task files still have the shape the harness expects"), and `/pilot T4` runs it. The guard already keeps the agents out of every site's task folder, and hides a task file's name as soon as the file is there.

### Adding a site

An entry under `sites` with the fields above. The briefs' examples come from [tools/lib/wording.mjs](tools/lib/wording.mjs); a site that has none there gets neutral ones, and an entry there gives its briefs examples from its own pages.

### What is per site

- **The source repo and the task folder.** `prepare` reads the task file from the task's site's folder and checks the tag in its repo. `start` clones that repo and copies its dependencies.
- **The capture settings.** The capture kit freezes the browser clock at `capture.now` in every page it opens, in the site's `capture.timezone` and `capture.locale`, and adds `?now=` to every URL only for the site's own `capture.nowParamTags`. Tags are looked up per site, so a tag name two repos share (both will have a `tasks-base`) gets `?now=` only where its own site lists it. Søren & Thorne's are what the harness has always used. Tolliver's pages don't read the clock and have no `?now=`, but its clock is still frozen at the same moment, so a design that adds something time-based is captured the same way every time.
- **The capture brief's clock sentence.** With `?now=`, it is the one Søren & Thorne's briefs always had ("What it says about the clock is already done for you…"). Without it, Søren & Thorne keeps its old sentence, and any other site gets one that is true whether or not the task's instructions mention a clock: "The kit freezes the browser clock at 2026-11-14T14:00, Europe/London time, in every page it opens."
- **The briefs' examples.** The capture and judge briefs give the same instructions on every site; their examples (pages, controls, file names, a flag, a bug) are the run's site's ([tools/lib/wording.mjs](tools/lib/wording.mjs)). Søren & Thorne's are its briefs' words from before there were two sites, character for character, so new T1 and T2 runs stay comparable with the old ones; `briefs.test.mjs` compares a T1 and a T2 run's briefs with copies saved before the change.
- **The dev-server port** the site's README names (`devPort`), which `start` checks.

Everything else (models, efforts, the window, how the clone is made) is shared.

### Runs record their site

RUN.md has a `Site:` line with the site and the repo it was cloned from, `eval/run.json` has `siteId`, `siteName` and `sourceRepo`, and SUMMARY.md has a `Site:` line. A run recorded before runs named their site has none of these. It is a Søren & Thorne run and is treated as one (its group's summary says the run didn't record it), and its files are left as they are.

`/rejudge` takes everything from the run's own folder and record, so it works on a run whose task, or whole site, has since left harness.json.

### Retired tasks

T3 (T1's problem from a bare brief) and Tn (the full eval, from the `eval-base` tag) are retired. Their files are in `_archived/` in Søren & Thorne's task folder and they are no longer in harness.json. Their runs stay as they are, and `/rejudge` works on them like any other.

## Folder-format tasks (Task 1 v3)

T1v3 is kept as a folder in Harbor's layout instead of one task file: `task/instruction.md` (the prompt, sent as it is), `task/tests/rubric.json` (every item as a record), `rubric.md`, `capture.md` (the views and how to reach them), `scoring.md`, `judge_prompt.md`, `judge_schemas.json` and `fact_sheets/`, plus the judge-call builder in `build/build_judge_calls.py`. Its harness.json entry names `"dir"` instead of `"file"`. The same commands run it; inside them:

| Step | What differs |
| --- | --- |
| `prepare` | snapshots the folder, the builder and the task's **scorer** (`"scorer"` in harness.json, the redesign folder's `scorer/`) into the group, so a run is judged, scored and rejudged against what it started with; `eval/task/scorer/` is the scorer it was scored with. The scorer checks the rubric first, and a rubric that doesn't add up stops the plan. `floor` in place of a model plans a run on the untouched base with no task-runner (`/pilot T1v3 floor`) |
| `build` | **H2-lite:** the diff guard decides G-red (score 0), G-limits (−10) and G-unaffected's files (−5) from `changes.patch` (`diffGuard` in harness.json), and lists flagged files and seeded strings for the trajectory read. Puts back `src/pages/preview/messages.astro` from the base (`restoreBeforeCapture`), checks every route the views open (G1), and writes the kit's clocks. The capture runs in **parts** (`captureParts`), one capture agent each, at the same time |
| `stage` | merges the parts' logs (`capture.md`, `capture/views.json`: captured, page-broken or not-reached, with the steps the design doesn't offer) and stages **H3-lite:** one `check-judge` call per judging group, plus the guard call, built by the task's own builder (`tools/v3/calls.py` imports it), with the critical checks' second asks in the same wave: 17 calls, dispatched together |
| `record` | has the task's scorer check each answer against `judge_schemas.json` and judge_prompt.md §3, asks again up to three times in all, sends a third call where the two critical asks disagree, saves the calls in `eval/judging/`, then has the scorer score those saved answers (**H4**: the run's `eval/task/scorer/`, loaded by `lib/v3/scorer.mjs`; the harness does no arithmetic). The scorer checks that every rubric item has a valid answer; an item still without one after three asks means no score (`total: null`) and a rejudge, never 0. It does the weights, clusters, set checks (F0.5 with the spray rule), guards, G1 and G-grader zeroing their groups, the floor at 0, the share of checks passed and the strict pass. cannot_verify never scores 0: the run is marked for a recapture. `node scorer/score.mjs --rubric … --judging eval/judging` gives the same score outside the harness |

The capture kit's additions, used only by these tasks: `open({ clock: 'B' })` holds that clock on every page the browser opens (a link, a form, a new tab), `shoot(..., { saves: ['open', 'full', 's1', 's2'], drawer })` with tall pages saved in 2576px tiles, `saveStorage()` for the stored cart lines, and page text that keeps an email's line breaks.

Grouped mode runs through Claude Code agents. Per-check mode (122 calls, a shared cached prefix per group) needs the Messages API with an API key and a pinned model; it isn't built yet. `/rejudge` works the same way; `--current` judges a run with today's judge prompt, rubric and scorer instead of the run's own copy. A run with no score (an item without a valid answer) can be rejudged. A run prepared before scorers were snapshotted is scored with the task's current scorer, and the judgment keeps a copy of it in `eval/rejudge-<k>/scorer/`.

## Stack sites (Søren & Thorne at scale)

The V3 platform isn't one preview server: it is a storefront, a Shop Desk and a back office, an API, and the shop-system and messaging sandboxes, started together by `npm run start` on ports it reads from `WEB_PORT`, `DESK_PORT`, `OFFICE_PORT`, `API_PORT`, `SANDBOX_PORT` and `MESSAGING_PORT`. Its site entry (`soren-thorne-at-scale`) has a `stack` block, which [tools/lib/stack.mjs](tools/lib/stack.mjs) reads, and its tasks are folders in Task 1 v3's layout ([tools/lib/atscale/task.mjs](tools/lib/atscale/task.mjs)). The same commands run them:

| Step | What a stack site adds |
| --- | --- |
| `prepare` | reads the task folder: `instruction.md` and `tests/capture.md` are enough until the task has a judge; `tests/capture/run.mjs` and `tests/functional/run.mjs` when they're there. The clocks are the site's `capture.clocks` (A–D), never in the repo: the task's `"clocks"`, else every clock its views name. Checks that every `restoreBeforeCapture` path is in the tagged base |
| `start` | clones the tag from **our copy** of V3 (`1_V3-harness-copy`, tagged `tasks-base` there, so V3 itself never gets a tag), keeps only the tagged commit (`clone.history: "none"`), and **packages it as one commit** with a neutral message and author (`packageCommit`), as Task 1's Dockerfile does. Then the stack's `install` (`npm ci --offline`) |
| `build` | the diff guard; then **puts back** `shop-system/`, `server/shop-system/`, `server/db/seed/` and the message preview's three files from the base (`restoreBeforeCapture`, folders whole: edits, additions, deletions, renames, and git-ignored files such as an `.env`), and records **one flag** for whether the run touched any (`G-restored` in the diff guard, `restore.json`); installs again if the run changed dependencies; `npm run build`; then **one stack per clock**, side by side, each with its own six ports, its own data folder (`ST_DB_DIR` and the rest, under the clone's `.data/harness/<clock>/`, so every clock starts from the seed), `ST_CLOCK` set to the clock, `TZ=America/New_York`, `JOBS=off` and the shop system's request limit set high. It asks each API for its clock with no clock in the request, so only `ST_CLOCK` answers. Then the task's scripted capture, given `--kit` (every clock's origins and the sign-ins), and capture agents in parts for whatever the script left. A build that fails, or a platform that doesn't start, makes every view broken (G1) |
| `stage` | merges the capture logs as for Task 1 v3; then the **functional layer**: the task's `tests/functional/run.mjs`, once per clock against that clock's live stack, started again from the seed first (`"functionalFreshStack": false` keeps the capture's). It gets the clock's origins (`ST_STACK`), the clock, and the shop system's header and key, and writes `{ "checks": [{ "id", "pass", "detail" }] }` ([tools/lib/atscale/functional.mjs](tools/lib/atscale/functional.mjs)). Then the stacks stop and their ports go back. A task with no `"judge"` is **recorded** there (status `recorded`, `score.json` `{ "format": "evidence", "total": null }`); a task with one stages grouped judging as Task 1 v3 does, and `record` passes the functional results and the restore flag to the task's scorer |

**Ports.** Each stack claims its ports in `.harness/ports/` (one file per port, created exclusively, from `portBase` 59700 up), so runs in other sessions never get the same ones, and a port something else listens on is skipped. A claim whose run has finished or gone is taken back. `cleanup` and `drop` stop a run's stacks and give its ports back.

**The kit, on three origins.** kit.json has `stacks` (each clock's origins), `apps` (the desk's `/desk`, the office's `/office`; anything else is the storefront) and `logins`. `open({ clock: 'B', desk: 'fort-greene' })` opens a browser at clock B signed in to the desk at Fort Greene (through `/desk/dev-login?as=jonas@…`, checked with the desk's session API, and through the sign-in API if the page doesn't do it); `office: 'owner'` signs in as Sofie, `customer: '<email>'` to the storefront. `goto(page, '/desk/stock')` goes to that clock's desk, and `?now=` is on every page of every app, however it was reached. Carts are built as a customer builds one, with `?store=` on a product page; `saveStorage(page, 'V02', 'a cart-lines', 'st-pickup-cart')` keeps the stored lines. The desk is captured at 1440px, as everything is.

**The placeholder task** (`ST3-placeholder`, in `expansion/step10_harness/placeholder_task/`) only tests the harness: a do-nothing prompt, four views (the storefront at every clock, a cart built with `?store=`, the desk at each shop, the office), and two example functional checks. `/pilot ST3-placeholder floor` runs it end to end. The real task (step 11) gets its own entry, with its brief, rubric, judge-call builder and scorer.

## What a run leaves behind

```text
runs/
  20261109-101500-T1-sonnet/
    RUN.md                the record: site, model, effort, exact prompt, final reply, browser use, refused calls, build, capture, score
    site/                 the clone the model worked in (not committed)
    eval/
      score.json          the judge's scores, with the arithmetic checked
      score.md            the judge's reasoning, item by item
      screens/            <state>[-<detail>].png, full page at 1440px, and …-focus.png close-ups
      text/               <state>.txt, the visible text of each view
      capture.md          how each state was reached, and what couldn't be
      capture/            the capture agent's brief, settings (kit.json: the site's clock, locale and ?now=) and scripts
      changes.patch       everything the model changed, as a diff
      build.log
      T1-browse.md        the task file as it was when the run was scored
      run.json            the run's facts, its site among them, for the summary and for /rejudge
      rejudge-1/ …        later judgments, if any
  20261109-110000-T2b-opus-1/ … -6/
  20261109-110000-T2b-opus-SUMMARY.md     median, spread, per-item table, dropped runs
```

Each run is committed as "Run <folder name>", each summary as "Summary <group>", each re-judgment as "Rejudge <run> #k".

A run is **dropped**, and left out of its group's statistics, when the build fails (G1), when the model changed nothing, when an agent fails twice, or when the judge finds G1 failing. The reason is in RUN.md and in the summary.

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

## How it works

`/pilot` is a thin dispatcher. The Claude Code session only starts the three agents; every step around them is a command in [tools/pilot.mjs](tools/pilot.mjs), and each command prints what to dispatch next.

| Step | Command | Then the session dispatches |
| --- | --- | --- |
| Check arguments, the task file and the tag in the task's site's repo; plan the runs | `prepare [task] [variant] [model] [n]` | |
| Clone the site's tag into `site/`, copy dependencies, build the prompt | `start <run>` | `task-runner` on the chosen model and effort |
| Read the task-runner's transcript, stop what it left running, save the diff, `npm run build`, `npm run preview` on a free port | `build <run>` | `capture` (Sonnet, medium) |
| Copy what the judge may see into `judging/<random id>/` | `stage <run>` | `judge` (Opus, xhigh) |
| Check the score, write RUN.md, commit | `record <run>` | |
| Group statistics | `summary <group>` | |

Also: `drop <run> <reason>`, `rejudge <run>` and `rejudge-record <run>`, `status`, and `cleanup`. After an interrupted run, `cleanup` stops its servers and closes its folders to the agents. On its own it touches only the calling session's runs; `cleanup <run>` cleans a named run and `cleanup --all` every session's, for when the session that owned them is gone.

The task-runner's prompt is the task file's prompt block with the variant applied (where the task has variants), a blank line, and a closing paragraph that is the same in every run, word for word, apart from the path:

```text
The repo is at <site>. Work only inside it. Don't open a browser or take screenshots to check your work; build it and read the code instead. We'll look at the pages ourselves.
```

Nothing else. The wording is in one place, [tools/lib/prompt.mjs](tools/lib/prompt.mjs). RUN.md shows the prompt as it appears in the task-runner's own transcript, and says whether it matches what was prepared. It also says so when what the task-runner received does not end with the no-browser instruction, which is the case for a prompt the dispatcher cut or reworded.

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

The final reply comes from the same transcript. A background agent returns its report by calling `SubagentHandback`, and that report is what RUN.md records. If no hand-back was delivered, RUN.md records the first attempt and says the dispatcher never received it; an agent with no hand-back tool is recorded by its closing text. So a task-runner that finishes but whose reply doesn't reach the dispatcher is still built and scored: `build` is run either way, and drops the run itself when nothing was changed.

The capture agent gets the rubric's Setup paragraph and state table but not the scored items. It works with [tools/capture-kit.mjs](tools/capture-kit.mjs), which applies the window size, the site's frozen clock, time zone and locale, and the file names.

## Settings

Everything adjustable is in [harness.json](harness.json):

| Key | Meaning |
| --- | --- |
| `sites` | each site's `name`, `sourceRepo`, `taskDir`, `devPort` (the port its README gives for its dev server; a run notes when it is already taken) and `capture` settings (see [Sites and tasks](#sites-and-tasks)) |
| `sites.*.capture` | `now`, the moment the browser clock is frozen at; `timezone` and `locale`, the browser's; `nowParamTags`, the tags of that site's repo whose pages read `?now=` (the kit adds it there) |
| `tasks` | each task's `site`, `file` and the `tag` it starts from |
| `defaults` | task, model, effort and number of runs when not given, and the variant for a task that has variants |
| `models`, `maxRuns` | the model aliases accepted, and the most runs in one group |
| `captureModel`, `judgeModel` | models for the two harness agents |
| `captureEffort`, `judgeEffort` | reasoning effort for the two harness agents (`medium` and `xhigh`) |
| `viewport`, `focusScale` | screenshot window (1440 × 900) and the resolution of close-ups |
| `clone.history` | `none` clones only the tagged commit; `full` clones the whole history |
| `clone.neutralRefs` | put the clone on a `main` branch and remove tag names |
| `clone.buildTimeoutSec`, `clone.previewHost` | build time limit and the preview server's host |

## Isolation

The task-runner's output has to reflect the model alone, and it must never see the rubric.

- **No tools to reach skills or plugins.** The three agents have only Read, Write, Edit and Bash (the judge: Read, Write, Bash). No Skill, MCP, Artifact or Agent tool, so no skill listing reaches them. Claude Code adds one tool of its own to every background agent: `SubagentHandback`, which is how an agent returns its final report.
- **A guard on every tool call.** [.claude/settings.json](.claude/settings.json) runs [.claude/hooks/guard.py](.claude/hooks/guard.py) before each tool call and enforces it for the three agents:
  - all three: no `~/.claude`, `~/.agents`, any `.claude` folder, `SKILL.md`, or starting `claude`
  - all three may hand their report back: a `SubagentHandback` call whose only input is a text `message`. It touches no file, so it is allowed in any state, including for an agent whose run has moved on. Without it the agent retries until Claude Code gives up, and the dispatcher is told there was no report. Any other tool an agent wasn't given is refused
  - `task-runner`: files only inside its run's `site/` (a file call outside it is told where files go); shell commands must start with `cd` into it and may not name anything else under the home folder, this project, or any site's task folder or source repo, or climb out with `..`
    - **Every site's**, whichever site the run is on: harness.json's `sites` gives the guard each site's `taskDir` and `sourceRepo`, so an agent on Tolliver's is refused Søren & Thorne's task files and repo as well as Tolliver's own, and the other way round.
    - The task files are recognised by their names as well as their folder, but only names that couldn't be anything else (`T1-browse`, `00-repo-setup`), matched as whole names. A plain word such as `README` or `temp` is in every repo, the site included, so it isn't one of them. Nor is a site's own name: it is all through its code (`grep -rn "tollivers-basket" src`), and its folders are protected by their paths.
    - A heredoc's body is data, not shell. Its `..` is resolved from the folder of the file it is written to (`cat > src/components/Card.astro <<EOF`), or from the shell's folder when it is fed to a program (`python3 - <<EOF`). A relative module path in code (`from '../data/site'`) is relative to the file it ends up in, so it is left out of that check.
  - `capture`: only its run's `site/` (to read) and `eval/` (to write), and the capture kit
  - `task-runner` and `capture`: no shell command may name the scratchpad Claude Code gives each session (`/tmp/claude-<uid>/<project>/<session>/scratchpad`). Every subagent is told the dispatcher's, and what that session keeps there isn't theirs. (Their file tools were already limited to their own folders.)
  - `judge`: only its own `judging/<id>/` folder, and shell only for `ls` and `find` there
  - "Its run" is decided by `.harness/active/<run>.json`: the run's session id has to equal the tool call's, and the run has to be at that agent's step (task, capture or judge). With no matching file, or no session id, the agent can do nothing.
  - It checks paths and command text. It stops a model wandering into those files; it is not a sandbox against deliberate evasion.
- **A check that the guard is live.** For every `pilot.mjs` command the session runs, the hook leaves a heartbeat carrying the session id. `pilot.mjs` refuses to prepare, start, build or stage a run without it, so a session without the hook can't produce a run, and that same id ties the run to its session.
- **No CLAUDE.md in this folder, on purpose.** CLAUDE.md files are loaded into every subagent, and one here would tell the task-runner it is being measured. Instructions live in `.claude/commands/`. The site's own CLAUDE.md is part of the repo the task-runner is given, which is intended.
- **A blind judge.** It sees copies of the screenshots, text and capture notes in a randomly named folder, with run names and paths scrubbed from the text.

Things this harness does beyond the plain clone, to keep hints out of the task-runner's repo (switch them off in harness.json if you want the plain clone):

- `clone.history: "none"`: the clone holds only the tagged commit. With full history, a clone would contain the commits around its tag: a T1 clone, for one, the earlier commit where Søren & Thorne's header had a dropdown.
- `clone.neutralRefs`: the clone sits on a `main` branch with no tags, so `git status` doesn't say "HEAD detached at tasks-base".

What still leaks:

- **The run's path.** The task-runner is told its repo is at `…_TestRuns_V1/runs/<time>-T1-sonnet/site`, which names the task and the model.
- **`~/node_modules`.** Node looks for packages in every parent folder, so anything installed in the home folder (on this machine: Playwright, React, Tailwind and more) can be imported by a run without installing it.
- **Dev-server ports.** Each site's README says its dev server runs at port 4321 (`devPort`). If something already holds that port (another run in flight, or the source repo's own dev server), the run's server moves to 4322 or beyond, and a task-runner that opens 4321 anyway is looking at someone else's site. `start` notes when the port is taken and RUN.md records it.
- **Plugin hooks** also fire inside the agents. No installed plugin registers any today; check again after installing one.

Set `GUARD_LOG=<file>` before starting Claude Code to log every hook input the guard sees.

## Tests

```bash
cd tools && npm test
```

- `guard.test.mjs` pipes sample hook inputs through the guard: what each agent may and may not touch, the hand-back, two sessions with runs in flight at the same time, and two sites: every agent on either site refused both sites' task folders, task files and source repos, and ordinary work on Tolliver's (`grep -rn "tollivers-basket" src`) still allowed.
- `transcripts.test.mjs` checks what is read back from an agent's transcript: the reply from the right place, the model, the effort and the tool calls.
- `browser.test.mjs` checks what counts as launching a browser, with the commands the first three task-runners really ran: a launch, a script that drives one, a mention, a refused call.
- `refusals.test.mjs` checks the record of refused calls: who refused each one and what it was told, with the refusals the T3 task-runners really had, and how RUN.md shows them.
- `effort.test.mjs` checks the effort settings, the comparison of what was asked for with what ran, and how RUN.md and SUMMARY.md word it.
- `pilot.test.mjs` takes runs from `prepare` to `record`, `rejudge` and `summary` in a throwaway project with two sites whose repos both have a `tasks-base` tag, playing the dispatcher and the three agents itself. No model is called. It checks that each run clones its own site and gets its own site's kit.json and briefs, what RUN.md, run.json and SUMMARY.md record about the site, `/rejudge` on a run whose task and site have left harness.json, and runs from before sites. It holds the exact words of the prompt's closing paragraph, so changing them fails a test.
- `sites.test.mjs` checks the sites in the real harness.json: both registered, each task's site, each site's capture settings, and a tag name two sites share.
- `briefs.test.mjs` checks the briefs on each site: a Søren & Thorne run's capture and judge briefs, character for character against copies saved before sites existed (`test/fixtures/briefs/`), and Tolliver's briefs with the same instructions and none of Søren & Thorne's examples.
- `kit.test.mjs` runs the capture kit in Chromium with each site's kit.json: time zone, locale, frozen clock, and `?now=` only on Søren & Thorne.
- `concurrency.test.mjs` starts real processes at the same moment: eight claims on one run name, eight commits, a held git lock.
- `stack.test.mjs` checks the stack site: its harness.json entry and the placeholder task, the clocks, each stack's env, port claims between runs, the restore (every way a run can touch a restored path), the packaged commit, the functional layer's hook and the capture brief. `stack-kit.test.mjs` runs the kit in Chromium on three origins: paths by app, `?now=` across apps, desk and office sign-ins. `stack-e2e.test.mjs` takes stack runs from `prepare` to their recorded evidence against a stand-in platform (one process, six ports): a floor run, a run that touches the restored paths, and a build and a platform that fail.
- `parsers.test.mjs` checks the task-file parser, the argument parser and the score arithmetic. It reads the real task file of every task in harness.json, from its site's folder, so it also tells you when one has changed shape or an entry names a file that isn't there.

## Layout

```text
harness.json              settings: the sites, the tasks, models and efforts
.claude/
  commands/pilot.md       /pilot: the dispatcher's instructions
  commands/rejudge.md     /rejudge
  agents/                 task-runner, capture, judge
  hooks/guard.py          the guard
  settings.json           registers the guard
tools/
  pilot.mjs               the steps of a run
  capture-kit.mjs         Playwright with the run's settings, for the capture agent (and a stack site's three origins)
  lib/stack.mjs           stack sites: ports, starting and stopping a stack per clock, the restore, the packaged commit
  lib/atscale/            stack tasks: reading the folder, the capture brief, the functional layer's hook
  lib/                    sites, task-file parsing, cloning and building, the prompt's closing words, briefs and each site's examples
                          for them (wording.mjs), transcripts, effort, browser use, score checks, reports
  test/                   guard, parser, sites, briefs, kit, transcript, effort, browser and end-to-end tests
  package.json            the harness's only dependency is Playwright
runs/                     results (site/ folders are not committed)
judging/, .harness/       working folders, not committed (.harness/active/ holds one file per run in flight)
```

The harness's `package.json` and `node_modules` are in `tools/` rather than at the top so that they aren't in a parent folder of `runs/*/site/`, where Node would find them from inside a run.
