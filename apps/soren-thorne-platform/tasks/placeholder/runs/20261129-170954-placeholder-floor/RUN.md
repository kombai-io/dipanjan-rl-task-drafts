# placeholder · floor

- Run: 20261129-170954-placeholder-floor
- Status: recorded
- Task: placeholder (no variants)
- Site: Søren & Thorne platform (soren-thorne-platform), base `apps/soren-thorne-platform/base` in this repo
- Model: none (a floor run: the untouched base, no task-runner)
- Date: 2026-11-29T17:10:03-0800
- Repo commit: 8de3710c8b41be1558e298616038620723bde702 (HEAD when the run was prepared)
- Base: soren-thorne-platform/base-1 @ 0c7c48477bf66ee188de3312ff72a9cc1ae3903a, `soren-thorne-platform/base`, tree a641d4f17e5730d47d53db8f761a12894e8d57f2 (the packaged tree matches); packaged as one commit 3af30d39c0298caadf336233b76d2b7004992008
- Task path: `apps/soren-thorne-platform/tasks/placeholder/task`, committed (tree ca7ecac), no revision tag
- Capture: the task's script, no capture agent · Judge: none (no rubric yet)
- Harness: 8de3710

**A floor run:** the untouched base, with no task-runner. Nothing below was built by a model.

## Prompt sent (verbatim)

```text
PLACEHOLDER: a harness smoke test, not a task.

This is only here so the pilot harness can be tested on the platform. Make no changes to the repo. Reply "No changes made." and stop.
```

This is the prompt as prepared. The task-runner's transcript wasn't found, so what was actually sent couldn't be checked against it.

## Final reply (verbatim)

(A floor run: the untouched base, with no task-runner.)

_Source: none: a floor run._

## Build

`npm run build` passed in 16.2s.

The run changed 0 files.

## Repo checks

The repo's own checks, on the result after the build (the restored paths put back), before any stack started:

| Check | Command | Result | Time | Log |
| --- | --- | --- | --- | --- |
| typecheck | `npm run typecheck` | passed | 18.6s | [eval/checks/typecheck.log](eval/checks/typecheck.log) |
| unit-tests | `npm test` | passed: Test Files 73 passed (73); Tests 295 passed (295) | 39.3s | [eval/checks/unit-tests.log](eval/checks/unit-tests.log) |

## The platform

**A placeholder task:** it only tests the harness. Nothing in it is the real task.

Exported from this repo at soren-thorne-platform/base-1 (0c7c484), `soren-thorne-platform/base` (tree a641d4f), and shipped as one packaged commit, 3af30d3. The packaged tree is a641d4f, the base's own.

One stack per capture clock, each from the seed, with its own ports and its clock set on the server.

| Clock | Time | Ports | Ready | Server clock | Restarted for the functional layer |
| --- | --- | --- | --- | --- | --- |
| A | 2026-11-14T14:00 | 59700, 59701, 59702, 59703, 59704, 59705 | 10.1s | agrees (2026-11-14T19:00:00.000Z) | ready in 8.6s; clock agrees |
| B | 2026-11-25T14:00 | 59706, 59707, 59708, 59709, 59710, 59711 | 10.3s | agrees (2026-11-25T19:00:00.000Z) | ready in 8.2s; clock agrees |
| C | 2026-12-06T15:00 | 59712, 59713, 59714, 59715, 59716, 59717 | 10.1s | agrees (2026-12-06T20:00:00.000Z) | ready in 7.8s; clock agrees |
| D | 2026-11-14T17:30 | 59718, 59719, 59720, 59721, 59722, 59723 | 10.1s | agrees (2026-11-14T22:30:00.000Z) | ready in 7.2s; clock agrees |

Logs: eval/stack/<clock>.log.

## Capture

33 screenshots and 4 text files.

- States with files: V01, V02, V03, V04
- States with no file of their own: none
- What was reached, and what wasn't: [eval/capture.md](eval/capture.md)
- Scripted capture (the task's `tests/capture/run.mjs`): 22 saves in 14.6s; 4 of 4 views complete; 0 saves left. What it left: [eval/capture/script/missing.md](eval/capture/script/missing.md)
- Capture agents: none (the script made every save)
- Saves still missing after the agents: none, or only in views whose log lists steps not offered

## Harness checks

- Decided from the diff: G-restored clear
- For the trajectory read: no flagged file changed
- Restored from the base before the build (shop-system/, server/shop-system/, server/db/seed/, apps/office/src/features/messages/PreviewPage.tsx, server/routes/office/messages-preview.ts, server/notifications/preview.ts): the run touched none of them
- Routes the views open: 4 checked, all served
- G1, views broken: none
- Steps the design doesn't offer (capture log): none
- Functional layer (the task's `tests/functional/run.mjs`, per clock, on the live stack): A 2 of 2 passed · B 2 of 2 passed · C 2 of 2 passed · D 2 of 2 passed
  - A · example-server-clock: pass (server says 2026-11-14T19:00:00.000Z; clock A is 2026-11-14T19:00:00.000Z)
  - A · example-shop-system-read: pass (HTTP 200; 22 open reservations on the first page)
  - B · example-server-clock: pass (server says 2026-11-25T19:00:00.000Z; clock B is 2026-11-25T19:00:00.000Z)
  - B · example-shop-system-read: pass (HTTP 200; 17 open reservations on the first page)
  - C · example-server-clock: pass (server says 2026-12-06T20:00:00.000Z; clock C is 2026-12-06T20:00:00.000Z)
  - C · example-shop-system-read: pass (HTTP 200; 19 open reservations on the first page)
  - D · example-server-clock: pass (server says 2026-11-14T22:30:00.000Z; clock D is 2026-11-14T22:30:00.000Z)
  - D · example-shop-system-read: pass (HTTP 200; 13 open reservations on the first page)

## Score

Not judged or scored: a placeholder task: it has no rubric, so nothing is judged or scored. The evidence above and in eval/ is the record.

## Files

- [eval/build.log](eval/build.log)
- [eval/capture.md](eval/capture.md)
- [eval/changes.patch](eval/changes.patch)
- [eval/checks.json](eval/checks.json)
- [eval/diffguard.json](eval/diffguard.json)
- [eval/functional.json](eval/functional.json)
- [eval/restore.json](eval/restore.json)
- [eval/routes.json](eval/routes.json)
- [eval/run.json](eval/run.json)
- [eval/score.json](eval/score.json)
- [eval/v3.json](eval/v3.json)
- eval/capture/ (9): [kit-log.jsonl](eval/capture/kit-log.jsonl) · [kit.json](eval/capture/kit.json) · [script/capture.md](eval/capture/script/capture.md) · [script/check.json](eval/capture/script/check.json) · [script/missing.md](eval/capture/script/missing.md) · [script/result.json](eval/capture/script/result.json) · [script/run.log](eval/capture/script/run.log) · [script/views.json](eval/capture/script/views.json) · [views.json](eval/capture/views.json)
- eval/checks/ (2): [typecheck.log](eval/checks/typecheck.log) · [unit-tests.log](eval/checks/unit-tests.log)
- eval/functional/ (8): [A.json](eval/functional/A.json) · [A.log](eval/functional/A.log) · [B.json](eval/functional/B.json) · [B.log](eval/functional/B.log) · [C.json](eval/functional/C.json) · [C.log](eval/functional/C.log) · [D.json](eval/functional/D.json) · [D.log](eval/functional/D.log)
- eval/stack/ (4): [A.log](eval/stack/A.log) · [B.log](eval/stack/B.log) · [C.log](eval/stack/C.log) · [D.log](eval/stack/D.log)
- eval/task/ (4): [task/instruction.md](eval/task/task/instruction.md) · [task/tests/capture.md](eval/task/task/tests/capture.md) · [task/tests/capture/run.mjs](eval/task/task/tests/capture/run.mjs) · [task/tests/functional/run.mjs](eval/task/task/tests/functional/run.mjs)
- eval/text/ (4): [V01.txt](eval/text/V01.txt) · [V02.txt](eval/text/V02.txt) · [V03.txt](eval/text/V03.txt) · [V04.txt](eval/text/V04.txt)
- Screenshots (33): local only, in `_runs/20261129-170954-placeholder-floor/eval/screens/`; not committed

## Quality gate

The per-run figures (QUALITY.md, "How runs report"). A dash marks a figure whose bar applies to the group (SUMMARY.md).

| Check | This run | Mark |
| --- | --- | --- |
| Score | not scored: no rubric: the task is recorded with its evidence | Not measured |
| Positive checks passed | not measured | Not measured |
| Each check's verdict | not measured | Not measured |
| Scripted checks at each clock | A 2 of 2 · B 2 of 2 · C 2 of 2 · D 2 of 2 | — |
| Repo checks (typecheck, unit tests) | typecheck passed · unit-tests passed (Test Files 73 passed (73); Tests 295 passed (295)) | — |
| Protected files touched | no (6 paths checked) | — |
| Judge spread (B7) | not judged (no score) | Not measured |
| Environment (B8) | clean | Ideal |
| Trajectory scan (B9) | no trajectory (floor run) | Not measured |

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
