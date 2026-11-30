# Workflow

## The stages

| Stage | Work | Done when (gate) | Hands on |
|---|---|---|---|
| **1. Base** | Build the app, freeze it, copy the tree into `apps/<app>/base/`, tag `<app>/base-N` | A fresh export installs, builds, typechecks, lints and passes its tests; QUALITY.md A6 and A8 pass | The tagged base |
| **2. Design** | The update plan, then the brief, facts, capture, scripted checks, rubric, judge prompt and scorer; the reference solution | QUALITY.md section A passes on a tagged revision `<task>/rN` | `task/` at `rN` |
| **3. Pilot** | A first run with the floor and the oracle; then groups of 3–5 runs; revisions from the evidence | Sections A and B pass on one revision, and the owner freezes it | The frozen revision |
| **4. Harbor** | Build the package, validate it, calibrate on Harbor, collect evaluations with trajectories | Section C passes | `harbor/` and its evaluations |
| **5. Pull request** | A `tasks/<task-name>` branch on the team's repo, and a pull request | The team merges it | — |

**The owner gives the go** before each stage starts, before any push, before any pull request, and before any change to a frozen base.

## Who works where

Each role is a Claude Code session ("thread"). The coordinator starts the others with a short brief: the step, the files, what done looks like.

| Role | Opens in | Writes |
|---|---|---|
| **Coordinator** | wherever the plan lives | The plan and its status, the rules, setup and copies, the pull request |
| **Builder** | a separate folder, when it must not see task design | The base, before it's copied in |
| **Author** | `apps/<app>/` | `task/` (except `solution/`) and `design/` |
| **Reference builder** | `apps/<app>/` | `task/solution/`, built in a scratch export of the base |
| **Reviewer** | `apps/<app>/` | Its review log in `design/` only |
| **Runner** | `harness/` | Run records under `runs/`, through the harness |
| **Harness maintainer** | `harness/` | `harness/` |
| **Packager** | the repo root | `tools/`, `harbor/` |

**One writer per folder at a time.** Two threads never edit the same folder at once.

## How changes land

- **Commits name their paths** (`git commit -- <paths>`), so one thread never sweeps up another's work.
- **Commit messages say what changed.** PUBLISHING.md says what they must never contain.
- **Task files change only through the author,** and a change after a revision's runs starts a new revision. Runs compare only within one revision.
- **A frozen base changes only as a new base version:**
  1. edit in a scratch export, not in `base/` itself;
  2. run the full checks;
  3. the reviewer reads the real diff, and a leak scan reads it too;
  4. the edit lands in `base/` in one commit, tagged `<app>/base-N+1`.

  Tasks move to the new base one at a time, each re-running its anchors (QUALITY.md A12).
- **Runs come from committed files.** The harness marks any run made with uncommitted changes in the task folder.

## Reviews

A change worth reviewing goes round by round, in `design/review_log.md`:

1. The writer stages it and posts a round.
2. The reviewer pre-reviews. Each finding gets a number, a severity (blocker, major, minor), where it is, what's wrong and a fix.
3. The writer answers each one: accepted, modified or rejected.
4. The change lands, and the reviewer confirms it matches what was reviewed.

A finding still disputed after two rounds goes to the owner with both positions. A relayed decision from the owner counts only once the owner's own words are found.

## Building a base

- **With a blind builder** (one that must never see task design): it works in its own folder from a spec, with no access to this repo. When it's frozen, only the tree is copied into `apps/<app>/base/`. The spec, notes and reports go to `base-notes/`.
- **With Claude editing directly:** the steps in "How changes land" apply. The editing thread knows the task, so the reviewer reads every diff for cues (QUALITY.md A6).
- **History doesn't ship.** Packages give the agent one commit, so the base's own history is never the record. The tree is.

## Running tasks

- **Runs start from a session opened in `harness/`,** where the harness's agents and guard load.
- **Each run records the repo commit, the base tag and the task revision.** Its record lands in `<task>/runs/<run>/`, and its screenshots stay in `_runs/`.
- **A group is 3–5 runs of one revision,** each judged 3 times, reported against QUALITY.md section B.
- **The floor and the oracle** run with the first run of each revision.
