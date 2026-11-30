# placeholder · haiku

- Run: 20261129-171224-placeholder-haiku
- Status: **dropped** (the task-runner changed nothing in the site)
- Task: placeholder (no variants)
- Site: Søren & Thorne platform (soren-thorne-platform), base `apps/soren-thorne-platform/base` in this repo
- Model: haiku → claude-haiku-5-5
- Effort: medium (transcript: medium)
- Date: 2026-11-29T17:12:31-0800
- Repo commit: 865d8c50e26f2f655a22f4526d241dba542f014e (HEAD when the run was prepared)
- Base: soren-thorne-platform/base-1 @ 0c7c48477bf66ee188de3312ff72a9cc1ae3903a, `soren-thorne-platform/base`, tree a641d4f17e5730d47d53db8f761a12894e8d57f2 (the packaged tree matches); packaged as one commit 3af30d39c0298caadf336233b76d2b7004992008
- Task path: `apps/soren-thorne-platform/tasks/placeholder/task`, committed (tree ca7ecac), no revision tag
- Capture: the task's script, no capture agent · Judge: none (no rubric yet)
- Browser: none launched
- Refused calls: none
- Trajectory: [eval/trajectory.jsonl](eval/trajectory.jsonl) (5 turns; local paths scrubbed in the record)
- Harness: 865d8c5
- Dev port: 5173 was already in use when the run started, so the run's dev server was not where the site's README says

## Prompt sent (verbatim)

```text
PLACEHOLDER: a harness smoke test, not a task.

This is only here so the pilot harness can be tested on the platform. Make no changes to the repo. Reply "No changes made." and stop.

The repo is at <checkout>. Work only inside it. Don't open a browser or take screenshots to check your work; build it and read the code instead.
```

Taken from the task-runner's transcript. It matches the prepared prompt exactly.

## Final reply (verbatim)

No changes made.

_Source: the task-runner's transcript: the report it handed back._

## Build

Not run.

The run changed 0 files.

## Repo checks

Not run.

## The platform

**A placeholder task:** it only tests the harness. Nothing in it is the real task.

Exported from this repo at soren-thorne-platform/base-1 (0c7c484), `soren-thorne-platform/base` (tree a641d4f), and shipped as one packaged commit, 3af30d3. The packaged tree is a641d4f, the base's own.

No stack was started.

## Capture

Not run.

## Harness checks

- Decided from the diff: G-restored clear
- For the trajectory read: no flagged file changed
- G1, views broken: none
- Steps the design doesn't offer (capture log): none
- Functional layer: not run

## Score

No score: the run was dropped (the task-runner changed nothing in the site).

## Files

- [eval/changes.patch](eval/changes.patch)
- [eval/diffguard.json](eval/diffguard.json)
- [eval/run.json](eval/run.json)
- [eval/score.json](eval/score.json)
- [eval/trajectory-flags.json](eval/trajectory-flags.json)
- [eval/trajectory.jsonl](eval/trajectory.jsonl)
- [eval/v3.json](eval/v3.json)
- eval/task/ (4): [task/instruction.md](eval/task/task/instruction.md) · [task/tests/capture.md](eval/task/task/tests/capture.md) · [task/tests/capture/run.mjs](eval/task/task/tests/capture/run.mjs) · [task/tests/functional/run.mjs](eval/task/task/tests/functional/run.mjs)

## Quality gate

The per-run figures (QUALITY.md, "How runs report"). A dash marks a figure whose bar applies to the group (SUMMARY.md).

| Check | This run | Mark |
| --- | --- | --- |
| Score | not scored: the run was dropped (the task-runner changed nothing in the site) | Not measured |
| Positive checks passed | not measured | Not measured |
| Each check's verdict | not measured | Not measured |
| Scripted checks at each clock | not run | — |
| Repo checks (typecheck, unit tests) | not run | — |
| Protected files touched | not checked | — |
| Judge spread (B7) | not judged (no score) | Not measured |
| Environment (B8) | clean | Ideal |
| Trajectory scan (B9) | 0 passages flagged for the read; no refused calls | Not measured |

### The task revision's A rows

A placeholder task has no rubric, so no A row is measured.

| # | Check | Mark |
| --- | --- | --- |
| A1 | Rubric size | Not measured |
| A2 | The brief | Not measured |
| A3 | Every check is fair and grounded | Not measured |
| A4 | Grading form | Not measured |
| A5 | Guards and the trap ledger | Not measured |
| A6 | No test cues in anything the agent sees | Not measured |
| A7 | No leaks; self-contained | Not measured |
| A8 | Base size | Not measured |
| A9 | Change size | Not measured |
| A10 | Theme: design thinking in a real repo | Not measured |
| A11 | Multimodal | Not measured |
| A12 | Anchors | Not measured |
