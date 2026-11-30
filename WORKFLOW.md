# Workflow

## The stages

Each task goes through five stages. QUALITY.md has the gates.

1. **Base.** Build the app, freeze it, copy the tree into `apps/<app>/base/`, and tag it `<app>/base-N`.
   - Done when a fresh export installs, builds, typechecks, lints and passes its tests, and QUALITY.md A6 and A8 pass.
2. **Design.** Write the update plan, then the brief, facts, capture, scripted checks, rubric, judge prompt and scorer.
   - Done when a tagged revision, `<task>/rN`, is ready for its first run: the brief has passed its cue scan (A2, A6), and a reviewer has read the brief and rubric for cues and plainly unfair checks.
3. **Pilot.** Run the task as often as we need while the brief and rubric change: single runs with the floor first, then groups of 3-5 runs to measure section B. Once the rubric settles, build the reference solution, run the oracle, and pass all of section A.
   - Done when sections A and B pass on one revision, and the owner freezes it. From then on, nobody runs the task without section A passing.
4. **Harbor.** Build the package, validate it, calibrate on Harbor, and collect evaluations with trajectories.
   - Done when section C passes.
5. **Pull request.** Open a `tasks/<task-name>` branch and a pull request on the team's repo.
   - Done when the team merges it.

The owner gives the go before each stage starts, before any pull request, and before any change to a frozen base. Pushes need the owner's OK too; a standing OK can cover pushes to `main` of this repo.

## Who works where

Each role is a Claude Code session, which we call a thread. The coordinator starts the others with a short brief: the step, the files, and what done looks like.

| Role | Opens in | Writes |
|---|---|---|
| Coordinator | wherever the plan lives | The plan and its status, the rules, setup and copies, the pull request |
| Builder | a separate folder, when it mustn't see the task design | The base, before it's copied in |
| Author | `apps/<app>/` | `task/` (except `solution/`) and `design/` |
| Reference builder | `apps/<app>/` | `task/solution/`, built in a scratch export of the base |
| Reviewer | `apps/<app>/` | Only its review log in `design/` |
| Runner | the launcher folder (`harness/README.md`) | Run records under `runs/`, through the harness |
| Harness maintainer | `harness/` | `harness/` |
| Packager | the repo root | `tools/` and `harbor/` |

Only one thread writes to a folder at a time.

## How changes land

- Commits name their paths (`git commit -- <paths>`), so one thread never sweeps up another thread's work.
- Commit messages say what changed. PUBLISHING.md says what they must never contain.
- Only the author changes task files. A change after a revision's runs starts a new revision, and we only compare runs within one revision.
- A frozen base only changes as a new base version:
  1. edit in a scratch export, not in `base/` itself;
  2. run the full checks;
  3. the reviewer reads the real diff, and so does the leak scan;
  4. the edit lands in `base/` in one commit, tagged `<app>/base-N+1`.

  Tasks then move to the new base one at a time, and each one re-runs its anchors (QUALITY.md A12).
- Runs come from committed files. The harness marks any run made with uncommitted changes in the task folder.

## Reviews

A change worth reviewing goes round by round, in `design/review_log.md`:
1. The writer stages the change and posts a round.
2. The reviewer reviews it first. Each finding gets a number, a severity (blocker, major or minor), where it is, what's wrong and a fix.
3. The writer answers each finding: accepted, modified or rejected.
4. The change lands, and the reviewer confirms it matches what was reviewed.

If a finding is still disputed after two rounds, it goes to the owner with both positions. When a thread passes on a decision from the owner, it counts only once someone finds the owner's own words.

## Building a base

- With a blind builder, one that must never see the task design: it works in its own folder from a spec, with no access to this repo. Once the base is frozen, only the tree is copied into `apps/<app>/base/`. The spec, notes and reports go to `base-notes/`.
- With Claude editing the base directly, the steps in "How changes land" apply. The editing thread knows the task, so the reviewer reads every diff for cues (QUALITY.md A6).
- History doesn't ship. Packages give the agent one commit, so the record is the base's tree, not its history.

## Running tasks

- Model runs start from a session opened in the launcher folder, where the harness's agents and guard load. `harness/README.md` explains how to make it. Start that session directly, not from another session, so the agent isn't told about any extra folders.
- Each run records the repo commit, the base tag and the task revision. Its record lands in `<task>/runs/<run>/`, and its screenshots stay in `_runs/`.
- A group is 3-5 runs of one revision, each judged 3 times, and reported against QUALITY.md section B.
- The floor runs alongside the first run of each revision, and the oracle does too once the reference solution exists.
