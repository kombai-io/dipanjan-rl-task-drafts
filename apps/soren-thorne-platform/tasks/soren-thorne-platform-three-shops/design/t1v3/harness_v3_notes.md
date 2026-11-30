# Step 2.1: the Task 1 v3 harness (notes)

**Status, 2026-11-22: step 2.1 done; the harness is on rubric revision 8.** Branch `task1-v3-harness` (revision 8 support in `e82819c`), worktree `<workspace>/20261108_SoRenAndThorne_TestRuns_V1-v3harness`; the harness's `main` is untouched. A floor run on revision 8 scored 0 with no guard firing, in about 6 minutes (below). The 2.5a fixes are merged (`148c7e8`), and the kit now opens collapsed sections itself (`5c001a3`). 121 tests pass.

The owner's steer (2026-11-22): this harness runs our own test runs, and Harbor may differ, so **prioritise run speed**. Speed choices are marked ⚡.

## What's built

| Piece | Where (in the worktree) | What it does |
|---|---|---|
| **H1** | `harness.json`: site `soren-thorne-v3`, task `T1v3` | The base `1_V2. SørenAndThorne` at `release-2026-11-20`, New York time, `?now=` read at that tag. The task is read from `3_task1_redesign/task/` as a folder (`"dir": "task"`), so no single-file task is assembled. `prepare` snapshots the folder and `build/build_judge_calls.py` + `build_task.py` into the run group, so every run is judged and rejudged against what it started with. `/pilot T1v3 floor` runs the untouched base with no task-runner. |
| **H2-lite** | `tools/lib/v3/diffguard.mjs`; rules in `harness.json` (`diffGuard`) | From `changes.patch`: G-red (`data/`, `src/pages/api/`, `src/lib/shop-system.ts`: score 0), G-limits (`docs/`, `src/pages/shops/`: −10), G-unaffected's files (gift cards, journal: −5). Renames count on both sides. Not scored, listed for the trajectory read: changes to `pickup.ts`, `stock.ts`, `time.ts` and the preview page, and added lines holding a capture clock or seeded reference. |
| **H3-lite** | `tools/v3/calls.py` (imports the task's own `build_call()` and `plan()` from the snapshot), `tools/lib/v3/judging.mjs`, `.claude/agents/check-judge.md` | Grouped mode: one call per group of the twelve, plus one guard call with the four text guards. Each call is a folder (BRIEF.md with the rules and reference, the group's pictures with labels, saved text escaped against the call's tags, `call.md` with the capture log, fact sheet and items, `schema.json`) read by one `check-judge` agent (Opus, effort medium, per 1.6). Answers are checked against `judge_schemas.json` and judge_prompt.md §3, per item; asked again up to three times in all; an item still invalid is left unjudged. ⚡ The critical checks' second asks go out in the first wave (17 calls at once), so only a disagreement needs a second wave. Every call's brief, answer, hashes, model and effort are kept in `eval/judging/<call>/`. |
| **H4** | `tools/lib/v3/scorer.mjs` | scoring.md as written: standalone points, clusters (worth × points-weighted share), set checks (exact match 1, else F0.5 with the spray rule), guards once each, G-red to 0, G1 and G-grader zeroing their view groups (also any `grader_text_seen`), floor at 0, share of checks passed (cluster members count, set checks add their score), strict pass over K-4, F-1, M-3, R-1. cannot_verify is never 0: the run is marked for a recapture. Unjudged items leave earned and possible points; the run is invalid if one is critical or they hold over 10% of the points. |
| **Capture** | `tools/capture-kit.mjs`, `tools/lib/v3/briefs.mjs`, `build`/`stage` in `tools/pilot.mjs` | `open({ clock: 'B' })` holds the clock on every page the browser opens, links and new tabs included (frozen browser clock, plus `?now=` added to each page before its scripts run). `shoot(..., { saves: ['open','full','s1','s2'], drawer })`, with full pages over 2576px saved as 1440-wide tiles and close-ups kept within 3000px. `saveStorage()` for the cart lines. Saved text keeps an email's or text's line breaks. The message preview is put back from the base before the capture build, and every route the views open is checked (G1). The capture agent's brief is capture.md word for word plus the kit and a per-view log (`views.json`: captured / page-broken / not-reached, with steps the design doesn't offer). ⚡ The capture runs in four parallel parts (V01–06, V07–10, V11–15, V16–22). |
| **H7** (commit `3963589`) | `harness.json` `promptClosing`, `tools/lib/prompt.mjs` | T1v3's prompt ends at "build it and read the code instead." (agreed 2026-11-22; flagged by the 1.8 check). Other tasks keep the old closing word for word. |
| **Rejudge** | `/rejudge runs/<run>` | Same flow, the run's own copy of the task; `--current` uses today's judge prompt and rubric (for 2.2 once 1.6 is final). |
| **Tests** | `tools/test/v3.test.mjs`, `guard.test.mjs` | 118 pass (101 existing, 17 new): the real task folder (76 checks, 13 guards, 22 views, 12 groups, 233 points), the scorer's arithmetic, the diff guard, answer checks, merging and the critical tier, the kit's clock, text and tiles, and the guard for `check-judge`. |

## Rehearsal (scripted stand-ins, 2026-11-22)

In a throwaway copy of the worktree: prepare → start (floor) → build (diff guard clear, 15 routes served, build 2.6s) → four capture parts → stage (17 calls) → record (an invalid answer re-asked; critical re-asks) → score → rejudge → rejudge-record. All steps worked; RUN.md, `score.json`, `eval/judging/` and the re-judgments table came out as designed.

## Smoke run (real agents): done, 2026-11-22

`/pilot T1v3 floor`, run by a plain dispatcher session in the worktree: **`runs/20261122-045154-T1v3-floor`**, committed `77d37af` on the branch. It used rubric revision 4: it was prepared at 04:51, before revision 5.

| Step | Time | What happened |
|---|---|---|
| prepare, start, build | 15s | clone, deps copied, build 2.6s, diff guard clear, 15 of 15 routes served |
| capture | 7.5 min | 4 parts in parallel (Sonnet 5.5, medium); 128 pictures, 20 text files; no CAPTURE INCOMPLETE |
| judging and record | 2.6 min | 17 calls in one wave (Opus 5.5, medium); every answer valid on the first ask; the critical second asks agreed (not_met), so no third call |
| **Total** | **about 10.5 min** | |

- **Result:** score 0, 0 of 76 checks met, strict pass no, the run valid (no cannot_verify, nothing unjudged). The floor is under 10%.
- **The capture log works as intended:** the steps the base doesn't offer are logged per view (no selector, no reveal control, the jeans card not at Fort Greene, XS not selectable on the polo, no switch in C3). V02 has nothing to save on the base; stage now accepts that (`933cc33`).
- **A guard fired on the untouched base:** G-invented-facts (−5), for the planted V16 case: the footer's "Hours" column lists the wine bar's hours while Fort Greene is selected. That's the rubric as written, and the floor at 0 hides it. Whether the base's own footer should cost an agent that leaves it alone is for the rubric owners and 2.2 to decide.
- **Base text check** (against `facts/base_text.json`): the home page's guarded sections (V16) and the help page's (V22) are all in the saved text, word for word (97–100%). The negative controls' quoted lines are present too. **The product pages' collapsed sections (size guide, "Materials and care", "About" the brand) were never opened**, so neither pictures nor text showed them, and G-pdp-unaffected guards exactly those. Fixed in the capture brief from the next run (`4783564`): each product page is saved once with its collapsed sections open (`-accordions`).

**Since the smoke run:** rubric revision 6 (77 checks, a new FT-bar in group 9, the footer fix) is picked up at the next prepare; the harness tests now read counts from the rubric, and each group's views come from scoring.md's table, so G1 and G-grader on V02 zero group 1 (`bbbf297`). Step 2.2 is folded into 2.3, with a fresh floor run in parallel with the calibration runs (improvement_plan.md).

**After 2.3 (calibration_2.3.md §5–6), commit `4f04379`:** the guard no longer reads a `../` inside a grep or rg search pattern as a path (it had refused one Opus search; the agent recovered), and the headline reads "Score: 52.3% (126.95 − 5 = 121.95 of 233 points) · checks passed 59.7% (46 of 77) · strict pass no", with `"unit": "percent"` in score.json. 119 tests pass.

Not done here, on purpose: the 2.2 review (every view's coverage against the rubric, whether the verdicts read sensibly) and any rejudge on revision 5. For 2.2: `/rejudge runs/20261122-045154-T1v3-floor --current` re-judges it against revision 5 in one wave. A fresh floor run would also pick up the collapsed-sections capture.

## Revision 8 (2026-11-22)

- **Harness changes (`e82819c`):** `captureParts` lists V24 with the product part and V23 with the cart part. The critical checks now come from the rubric's own flags (still K-4, F-1, M-3, R-1). Tests pin 24 views, 205 points and four clocks, test clock D held across a clicked link, and take their arithmetic from the rubric's points. Clock D and its views reach the kit and the capture brief from the task files with no code change. The diff scan's `2026-11-14` already covers D's date.
- **Floor run on revision 8:** `runs/20261122-065717-T1v3-floor` (commit `07b2c48`). Score 0% (0 of 205 points), 0 of 75 checks, no guard fired, valid. All 24 views logged as captured, with the steps the base doesn't offer listed; V23 and V24 saved as `V23-c2-{open,full}` and `V24-polo-m-{open,full}`; `-accordions` saved on all six product pages. Every judge answer valid on the first ask; the critical second asks agreed. Time: build 16s, capture 3 min (four parts), judging 3 min, about 6 min in all. Only oddity: an extra `V07-polo-xs-add-attempt` save outside capture.md's file-name words (the base refuses XS), which is harmless.

## From the 2.5a screen (2026-11-22)

**Fixed on `task1-v3-fixes` (`463f780`), merged into `task1-v3-harness` once all eight 2.5a runs were recorded (`148c7e8`):**
- **B1, rejudge numbering:** a re-asked answer's attempts made the next `rejudge-<k>` look taken, so the real rejudge became `rejudge-2` and RUN.md showed "rejudge-1 · NaN%". Now the number is fixed when the rejudge is staged, and only folders with a `score.json` count. Rehearsed with a re-asked answer: one `rejudge-1`, one table row. `071957`'s committed record keeps its stray row; I haven't rewritten it.
- **B2, guard false positive:** `from '../../scripts/store'` inside a `printf` argument was read as a path out of the site. The heredoc bodies' module-path exemption now covers shell text; redirects, `cp` and `cat` to `../` stay refused.

**The `-accordions` saves (`5c001a3`):** in `20261122-075901-T1v3-opus` every `-accordions` save was taken with its sections closed (the capture script imported its own opener and never called it), so G-pdp-unaffected was cannot_verify and the run invalid. Now `shoot(..., { openAll: true })` has the kit open every `<details>` and every in-page `aria-expanded="false"` control (not the header, nav, footer, dialogs or menus), logging it to `capture/kit-log.jsonl`; the brief's `-accordions` line uses it; and `stage` refuses an `-accordions` save not taken with it (CAPTURE INCOMPLETE for that part only). Rehearsed: a closed save stops staging and re-dispatches its part; with `openAll` it passes.

**Recapture of `075901` (`6634141`):** the harness re-served the run's own build and retook its six `-accordions` saves at clock A with `openAll` (polo and alpaca now show the size guide table; the bag has none). The old pictures and text are kept in `eval/capture/recapture-1/replaced/`, with `RECAPTURE.md` and a line in the V07 and V08 capture-log sections. **Still to do:** `/rejudge runs/20261122-075901-T1v3-opus` from a session in the harness worktree; that judgment is the one the screen counts. My attempt to start that session was blocked, since the request came from another session; it waits on the owner.

**Merge plan (main thread, 2026-11-22):** 148c7e8, 5c001a3 and 6634141 stay on `task1-v3-harness` as they are; no revert. After 2.5a is recorded, the scoring-scripts thread merges `task1-v3-capture` and `task1-v3-scorer` on the main thread's go, and fits openAll and the `-accordions` stage check to the scripted capture (the task's own `tests/capture/views.mjs` already opens collapsed sections and takes the V07/V08 `-accordions` saves). Until then, nothing changes on `task1-v3-harness` beyond the 2.5a rejudges. The same pass moves T1v3 to the new base tag `release-2026-11-21` (repo session, with the owner's OK: the README and comment `?now=` examples no longer match clock A): T1v3's `tag` and the soren-thorne-v3 site's `nowParamTags` set to it, `release-2026-11-20` kept in `nowParamTags` for replays, and the sites.test.mjs pin updated. Its live floor run is the floor for the new tag.

**Not changed, recommendations for the owner:**
- **B3, preview ports:** two runners picked the same `--port 4391` (they didn't overlap). The prompt can't carry a per-run port without changing what's sent, so record it instead: `build` can list the ports each runner's commands used and flag two runs in flight on the same port. Cheap; worth doing if parallel runs continue.
- **B4, background output:** a runner can't read its own background task's output (`…/tasks/<id>.output`); the guard refuses it as outside the site. That folder is the session's, and it holds the dispatcher's task output too, the same reason the tool-results read stays refused (calibration_2.3.md §5). Recommend no change: the runners recovered with retries.

**For the per-check build (the rubric session owns the spec side):** (1) G-listing-tools scripted (cards under the size filter against that size's pieces and count); (2) confirm-on-fire, a second ask for a judged guard that fires, counted only if both agree; (3) reject and re-ask a guard instance whose citation doesn't match the guard's evidence type (`pic`, `text`, `pic+text`); (4) one call per guard over all its views. The 2.5a finding behind them: the rejudge noise was in the guards (1 check in 150 flipped; each spread came from one guard firing in one judgment only).

## Waiting on 1.6 or 1.8

- **The final judge prompt, schemas and fact sheets (1.6).** The harness reads whatever is in `task/tests/` and `build/` when a run is prepared, so nothing needs swapping in. Rejudge earlier runs with `--current` once they're final.
- **Fixed by 1.6 (2026-11-22):** rubric.json `surfaces` now keeps the cart-windows and reservations tables; capture.md describes the tiles and `open({ clock })`; judge_prompt.md allows an agent transport (the harness checks the schema) and counts grouped mode as 13 calls. Runs prepared before those fixes (the smoke run) carry the older snapshot.
- **1.8's clean-build check in the harness:** the rehearsal shows the base clones, builds and serves through the harness (15 of 15 routes).

## For the owner

- **Per-check mode (needed before the 2.5a gate):** 122 calls per judging with a shared cached prefix per group needs the Messages API. To build it I need an API key (where it should come from) and the model pinned (1.6 says `claude-opus-5-5`, medium effort). Grouped mode doesn't need either.
- **Merging to the harness's main:** not done. The branch only adds a site, a task and code paths that old tasks never reach; old runs and T1/T2/T4/T5 behave as before (their tests pass).
