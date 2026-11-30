# Task 1 v3: pending work (2026-11-23)

| | |
|---|---|
| **Written** | 2026-11-23 20:14 PST, at the owner's request, after the the lab send |
| **Drawn from** | [next_steps.md](next_steps.md) and [handoff_main_thread.md](handoff_main_thread.md) (both stop at 2026-11-22 20:28 PST), [future_improvements.md](../future_improvements.md), `kombai-harbor-tasks` (main `02af2ee`, branch `runs/soren-thorne-t1v3` at `5039787`), the the lab Drive copy of the task, and the threads "Opus scoring discrepancy in Harbor tasks" and "Rubric check count for tasks" |
| **Status** | A snapshot, not a tracker. next_steps.md and plan.md stay the sequence and the decisions; neither mentions revision 12 or the Harbor gap yet |

## 1. Revision 12 is the shipped rubric, and we haven't tried it

- **Where it is.** a teammate committed it to `kombai-harbor-tasks` main as `02af2ee` ("rubric revision 12, penalties sized to harm, with a help-page cap", 2026-11-22 20:28 PST), during our packaging freeze. That's the copy shared with the lab (Drive, `the lab's shared folder/tasks/soren-thorne-three-shops`). Our `3_task1_redesign/task/`, `scorer/` and the harness (`e7b57fb`) are all on revision 11.
- **What changed.** The same 37 checks, 18 guards and 2 gates, with smaller guard penalties:
  - −10 to −5: G-decoys, G-limits, G-listing-tools, G-machinery, G-service, G-urgency;
  - −5 to −2: G-noise, G-pdp-unaffected, G-unaffected;
  - a new help-page cap: G-clock, G-trap2-early and G-invented-facts cost 2, not 5, when every instance that fires them is on the help page (V22);
  - `scoring.md` gains the "what a guard costs" tiers and the cap's reasoning.
- **No run has been scored on it.** Harbor's last runs commit (`5039787`) is 12 minutes older than `02af2ee`.
- **Our scorer can't score it yet.** The cap needs `capFor` in the team's `scorer/src/total.mjs`; ours has no cap support.

**Proposal (2026-11-23):** [rev13_proposal.md](../3_task1_redesign/rev13_proposal.md): adopt revision 12 as shipped, then a small revision 13 with no weight changes. On our 14 runs revision 12 gives a mean of 49.6% (47.7% on revision 11); Harbor's five xhigh runs stay at 36.6%.

**Done 2026-11-23 20:41–20:50:** revision 12 ported exactly (our build reproduces the team's `rubric.json` byte for byte; both scorers agree), then revision 13 built on it, no weight changes ([rubric_notes.md](../3_task1_redesign/rubric_notes.md) §3; next_steps rows 9i–9k). The floor on revision 12 is row 9j.

**Was, to close:**
1. Decide whether revision 12 becomes ours (it's what the lab has).
2. Port its `task/tests` and scorer into this folder, with a scorer test for the cap.
3. Rescore our 14 Opus xhigh runs on it. Scorer only, no judge calls.
4. Run the floor on it.

## 2. Measurements deferred under the freeze

- ~~**The floor.**~~ **Done 2026-11-23** (next_steps 9j): revision 12, 0%, valid, the four contract guards (−21). Was: running on revision 12 since 20:42, 2026-11-23. Expected 0%, valid, with four contract guards firing (G-wrong-shop, G-per-part, G-other-shop-offer, G-one-shop-copy).
- **The lower-tier screen (9h).** The rubric session proposed 2 more Opus xhigh, 2 Opus medium and 2 Sonnet medium. Waiting on the owner's call 10 (the tiers, and whether they pool with the 14).
- **Judge consistency (QC 11).** None of the six revision 11 runs was rejudged. Rejudge at least 5 runs three times, and re-capture 2, before reporting the score spread to buyers. This is the evidence for another lab "0.5 vs 0.9" blocker.
- **Rejudge the 8 revision 10 runs** on the current rubric (`/rejudge --current`), judges only.
- **Steps 2.5b to 2.7** (next_steps row 10): the full trial, the zero-hit checks review and the trajectory review.
- **A human review of current verdicts.** The 2.3 review sheet is on revision 6. The owner's call.

## 3. Harbor scores about 12 points below our harness

- **The numbers.** Harbor's five xhigh runs (5, 7, 8a–c) average 35.7% on revision 11 penalties and 36.6% as reported. Our 14 Opus xhigh runs on `release-2026-11-21` average 47.7%.
- **Where the gap is.** Almost all of it is two checks:
  - L-1 (an other-shop card in the listing's first two screens): Harbor 0 of 5, ours 7 of 14;
  - P-2 (other-shop sizes not styled sold out): Harbor 3 of 5, ours 13 of 14.

  Both are design choices visible in the code, not judge or capture faults.
- **Likely cause, not proven.** The agent setup: Harbor runs full top-level Claude Code (default system prompt, about 23 tools), while our pilot runs a bare `task-runner` subagent with 4 tools.
- **Why it matters.** the lab was given the Harbor figure (36.6%), so it's the shipped level, and it sits under QC 7's 45–55% target. Labs will run Harbor's agent. Decide which harness sets the level.
- **Asks still open with the team:**
  - why revision 12 changed the penalties, and on whose call;
  - about 5 more xhigh trials of the main task in Harbor.
- **Watch:** Harbor's claude-code agent runs Opus at medium unless launched with `--ak reasoning_effort=xhigh`.

## 4. Errors in the package the lab has

**Fixed locally in revision 13 (2026-11-23):** both items below. The shipped copy is unchanged, and nothing more goes to the lab for now (The owner).

- **`scoring.md` contradicts the verifier.** It calls per-check mode "the default", says every reported score comes from it, and says grouped runs are judged again per check before any score is reported. Harbor's `tests/harbor/judge.mjs` judges grouped (13 calls, Opus 5.5 medium). Already logged in future_improvements §3, but it's now in the shipped copy. Fix it in the next push.
- **Cosmetic leftovers** in `task/`, harmless for judging (future_improvements §2): the §2.3 heading still names S6, four failure families have no check, `judge_schemas.json` still defines `set_check_answer`, and `build_judge_calls.py`'s sample uses L-5C.

## 5. Rubric items logged for a possible revision 13

None is a red flag. Details and evidence in future_improvements §2.

- **Delete decision 0008's "two collections" bullet.** Needs a new base tag. The K-2 family is unearned in 22+ runs, and runs copy the line instead of concluding.
- **SEL-1:** no pilot run earns it (0 of 14), but Harbor's run 7 did.
- **P-2** is the lever if QC 9's every-run share matters.
- **Restore travel's weight** (P-4 back, P-6 in a 5-point cluster).
- **Unfold S6-2** (the trousers alert) back into a check: 2 of 3 early revision 11 runs miss it.
- **The K-2 family's ratio:** 15 of 37 checks, 8 of 69 points.
- **G-invented-facts' documented facts** are a closed list; the fuller fix is to put the docs' shop facts on the fact sheets.
- **One address error, two prices:** −1 on the confirmation (V14), −10 in the email (V20).
- **Coverage revision 11 gave up:** P-5, F-1, P-3's second failure, L-5C's partial credit, BAR-fit.
- **Scripted items:** G-listing-tools from saved listing data, open since revision 9.

## 6. Housekeeping

- ~~**Unpushed runs.**~~ **Pushed 2026-11-26** (`9411b6c`, with the revision 12 floor). Was: `task1-v3-harness` is 3 commits ahead of GitHub: `fe1b22a`, `632c6dc`, `c63dfce` (runs `194532`, `194531`, `194533`).
- **Tracking files are stale.** next_steps.md and handoff_main_thread.md don't mention revision 12 or the Harbor gap.
- **Harness** (future_improvements §4):
  - an isolation pre-flight check;
  - let a runner read its own oversized output;
  - flag shared preview ports (the 4329 clash);
  - a `pilot.mjs status` command;
  - repo size: about 1.9 GB of screenshots a day (consider Git LFS);
  - `harness.json`'s `taskDir` is a path on the owner's machine;
  - `harness_v3_notes.md` stopped at the revision 8 floor.
- **Repos:**
  - `soren-thorne-site`'s `three-shops-v2` branch still points at `release-2026-11-20`; moving it needs a force push;
  - the working-repos root `CLAUDE.md` index line for `1_V2. SørenAndThorne` waits for the owner's OK;
  - the `-v3capture`, `-v3scorer` and `-v3fixes` worktrees are merged and can go, with the owner's OK;
  - scripting the team snapshot refresh (`rl-design-tasks-20261109`, `task1-v3-draft`).

## 7. Proposal-side items that touch Task 1

- ~~**Trajectories for the lab's contact.**~~ Dropped 2026-11-23 (The owner): nothing more goes to the lab until they react to what was shared. Don't raise it again unless he asks.
- **The golden proposal doc.** As of the last note (2026-11-18), the Dataset 1 samples link is a placeholder.
