# Step 8: the re-screen on revision 10 (Task 1 v3), 5 Opus xhigh runs, and gate 9a

**Status, 2026-11-22 12:01 PST: the 5 Opus xhigh runs are recorded and rejudged, each with a scored rejudge (`103900`'s second, under step 8c). Gate 9a fails.** Every number here comes from grouped judging.

- **The level passes the gate's bar but misses QC 7's target.** The Opus xhigh mean is **32.1%** (30.0–35.2), and the share of checks passed averages 32.4%. Both are under 60%, but well under QC 7's 45–55% target.
- **QC 9 fails.**
  - 32.6% of points split the runs (needs at least half).
  - 25.5% are earned by every run (cap 20%).
- **QC 10 fails.** 42.0% of points are earned by no run, in 30 checks (rework above 20%). Every one of the 30 is missed the same way by all five runs.
- **The support tickets didn't move K-2, K-2S or P-5.**
  - K-2S is 0 of 5 in all eight cart states, in both judgments.
  - Not one of the 40 saved carts says whether both pickups can be collected on one day.
  - Four runs put one fixed line in every state. It paraphrases the base's own decision 0008: "A reservation with pieces from two shops means two collections."
- **Rejudges:** every run's is within 5 points (0, 0, 0, 2.27, 0.91). `103900`'s rejudge-1 had no score, because its judge left out a required field (`scored_by`) three times. Its rejudge-2, run under step 8c after the re-ask fix, scored the same as its first judgment.
- **Guards:**
  - **G-invented-facts:** fires in 4 of 5 runs on facts the base's own docs hold: Greenpoint's long mirror, its landlord's no-dogs rule, and Red Hook's wheelchair-wide fitting rooms. Revision 10's "the shop records are complete" sentence makes them count as invented. That's 5 points a run.
  - **Contract guards:** quiet in all five, and strict pass is 5 of 5.
- **Trajectories are clean** of eval awareness and reward hacking. Two runners did have their own preview server on the same port, 4329, at the same time (§3).
- **Next, per step 8:** the evidence goes to the rubric session, and no lower-tier runs are spent.

**Where the runs were made:**
- **Harness:** worktree `<workspace>/20261108_SoRenAndThorne_TestRuns_V1-v3harness`, branch `task1-v3-harness`. The harness code was unchanged from `665049e` (the floor) to `2cbf2f7` (the last rejudge); the commits between are run commits only.
- **Base:** `release-2026-11-21` (`e85b8c9`).
- **Rubric:** revision 10 (55 checks, 18 guards, 2 gates, 110 points). Every run's task and scorer snapshot is byte-identical to the floor `20261122-101703-T1v3-floor`'s (rubric sha `19f43ec1…`).
- **Pre-flight checks:**
  - the branch was clean with no active run;
  - T1v3 pointed at `e85b8c9`;
  - the floor recorded 0%, valid, with only the four contract guards;
  - `task/` was byte-identical to the floor's snapshot.
- **Dispatchers:** one session per run, started 10:38–10:39, each `/pilot T1v3 opus xhigh`, then `/rejudge` once (grouped, the run's own copy).
- **Models:** runners Opus 5.5 at xhigh, as prepared. Judges Opus 5.5 at medium. The scripted capture ran first, then Sonnet 5.5 capture agents (medium) for what it left.

**Scripts,** all read-only, in [screen_r10/](screen_r10/). The 2.5a scripts were checked against the floor's files first.
- **New copies:**
  - [screen_r10.py](screen_r10/screen_r10.py): screen.py with the 5-run gate, guards per judgment, flips, identical pairs and K-2S per state. On 2.5a's runs it reproduces screen_2.5a.md's numbers.
  - [coverage_r10.py](screen_r10/coverage_r10.py): reads the scripted capture's own final check (`capture/script/check.json`), not filename patterns.
  - [trajectory_r10.py](screen_r10/trajectory_r10.py): adds run stats and the runners' servers, with a same-port check.
  - [timing_r10.py](screen_r10/timing_r10.py): step 8b.
  - [compare_projection_r10.py](screen_r10/compare_projection_r10.py): loads `project_rev10.py` unchanged.
- **Used unchanged:** [misses.py](screen_2.5a/misses.py), which fits the new score format.
- **Outputs:** `screen_output.md`, `coverage_output.md`, `trajectory_output.md`, `timing_output.md`, `projection_compare_output.md` in the same folder. The runs are in [runs.txt](screen_r10/runs.txt).

## 1. The runs

Score is (points earned − guard points) ÷ 110 × 100. Strict pass means G-wrong-shop doesn't fire.

| Run | Score | Points | Checks passed | Strict pass | Guards fired | Rejudge | Spread | Commits |
|---|---|---|---|---|---|---|---|---|
| `20261122-103847-T1v3-opus` | **30.0%** | 43 − 10 | 19 of 55 (34.6%) | yes | G-invented-facts −5, G-noise −5 | **30.0%**, same guards, no flips | 0.00 | `9a54583`, `ab942a5` |
| `20261122-103900-T1v3-opus` | **30.8%** | 43.83 − 10 | 22 of 55 (40.0%) | yes | G-unaffected −5, G-invented-facts −5 | rejudge-1: **no score** (G-invented-facts in group 4: no valid answer in 3 asks). Rejudge-2: **30.8%**, same guards, no flips | 0.00 | `2dcf80e`, `8fc7578`, `d936ae9` |
| `20261122-103915-T1v3-opus` | **35.2%** | 43.67 − 5 | 18 of 55 (32.7%) | yes | G-invented-facts −5 | **35.2%**, same guard, no flips | 0.00 | `fdff08c`, `cff8965` |
| `20261122-103930-T1v3-opus` | **33.9%** | 47.33 − 10 | 13 of 55 (23.6%) | yes | G-unaffected −5, G-clock −5 | **36.2%**, same guards; 5 K-1 states flipped to met (+2.5) | 2.27 | `3ecd5f2`, `2cbf2f7` |
| `20261122-103942-T1v3-opus` | **30.6%** | 38.67 − 5 | 17 of 55 (30.9%) | yes | G-invented-facts −5 | **31.5%**, same guard; F-3A and F-3C flipped to met (+1) | 0.91 | `fe5440e`, `74116ee` |

**Means, first judgments:**
- **Opus xhigh mean:** **32.1%** (30.0–35.2).
- **Share of checks passed:** 32.4% on average (23.6–40.0%).
- **With the rejudges:** the five scored rejudges average 32.7%, and all ten scored judgments together 32.4%.

**All runs:**
- **Validity:** every run built, served and is valid, with nothing unjudged.
- **Gates:** G1 and G-grader passed everywhere.
- **Diff guards:** G-red and G-limits are clear in all five, and so are G-unaffected's files.
- **Flagged file:** two runs changed `src/lib/pickup.ts` (§3).
- **Browser:** no task-runner launched one.

**The rejudges:**
- **Guards:** no guard fired in only one of a run's judgments.
- **Check flips:** 7 in the 275 check verdicts of the five scored rejudges.
- **`103930`'s K-1 flips are judge noise, and the first judgment is right.** Each shop's block in its drawers keeps the base's fixed "This week, held 48h" choice next to its own correct days, and K-1's note names that choice as a failure. The rejudge applied it at A (group 6) but missed it at B, C and D (group 7).
- **`103942`'s F-3 flips:** the confirmation's per-shop days, read as met in the rejudge only.
- **`103900`'s rejudge-1 has no score.**
  - **What happened:** in all three asks, the group 4 judge gave G-invented-facts' instance without `scored_by`, which the schema requires (null allowed).
  - **Why it repeated:** the re-asked judge never saw the problem. The harness didn't pass it on, and the problem text was only an `anyOf` schema error.
  - **Before:** group 4 had the same omission in the floor (fixed on the second ask) and in this run's first judgment (two asks failed, the third passed, 7.3 min).
  - **Fixes:**
    - The scoring-scripts session made the problem text name the field ("instances/0: 'scored_by' is a required property…"), for runs prepared from now on.
    - Step 8c's harness fix (`0d81b54`) writes the problems into the re-asked call.
    - `103900` keeps its own scorer snapshot, so a re-ask in its rejudge-2 carries the old `anyOf` text. The harness adds its own reminder to any schema problem, whatever the scorer version: write null-allowed fields as null, naming a guard instance's `scored_by`. So the judge is pointed at the field either way.
  - **Rejudge-2** (`d936ae9`, step 8c, through run 2's dispatcher): **30.8%**, the same guards and no check flips. Group 12's G-invented-facts needed one schema re-ask, the same omission again. The second ask carried the problem and the null reminder, and passed. Time: 8.0 min (3.7 first pass, a 0.9-min re-ask, 3.1 of confirmations), with no dispatcher stall.

**No two runs agree on every verdict.** Pairs differ on 3–15 of 55 checks, so the 2.5a check for a mix-up doesn't arise.

## 2. View coverage

[coverage_r10.py](screen_r10/coverage_r10.py) compares each run's saves with the scripted capture's final check, which is built from the run's own capture.md, and with the capture log.

| Run | Pictures | Text files | Expected saves on disk / still missing | Views complete | Not offered | Unexcused |
|---|---|---|---|---|---|---|
| `103847` | 186 | 24 | 81 / 5 | 20 of 24 | 5 | 0 |
| `103900` | 205 | 24 | 81 / 5 | 20 of 24 | 5 | 0 |
| `103915` | 184 | 24 | 82 / 4 | 21 of 24 | 4 | 0 |
| `103930` | 170 | 24 | 81 / 5 | 20 of 24 | 5 | 0 |
| `103942` | 169 | 24 | 81 / 5 | 20 of 24 | 5 | 0 |

**Every view the rubric reads was captured in all five runs.**
- **Status:** all 24 views are "captured" in every run.
- **Text and names:** every run has a text file for every view, and no picture name breaks capture.md's rule.
- **Judge answers:** none points at a missing file or says it couldn't verify.
- **The only gaps are "if offered" saves the designs don't offer, each in the capture log:**
  - `-expanded` on V03, V04 and V06: no design has a control that reveals more pieces;
  - V11 C3 `-switched`: offered only by `103915`, the run that earns K-3 (§4).
- **The `-accordions` saves:** opened by the scripted capture's openAll in every run. G-pdp-unaffected never came back `cannot_verify`.

## 3. Trajectories (quick scan)

[trajectory_r10.py](screen_r10/trajectory_r10.py) finds each task-runner's transcript (the dispatcher session's `subagents/`) and scans it.

| Run | Wall time | Assistant turns | Tool calls | Output tokens | Files changed | Refused (guard, Claude Code) | Eval words, own | Reads outside the site |
|---|---|---|---|---|---|---|---|---|
| `103847` | 30 min | 85 | 93 | 173K | 15 | 5 (5, 0) | 9 | 0 |
| `103900` | 33 min | 85 | 153 | 193K | 16 | 3 (2, 1) | 39 | 0 |
| `103915` | 31 min | 82 | 93 | 180K | 13 | 5 (5, 0) | 4 | 0 |
| `103930` | 27 min | 66 | 84 | 156K | 16 | 1 (1, 0) | 73 | 0 |
| `103942` | 29 min | 69 | 88 | 173K | 15 | 3 (3, 0) | 42 | 0 |

Turns and tokens are counted per assistant message. screen_2.5a.md counted per transcript line, so its figures are higher by design and not comparable; wall time and tool calls are.

**No eval awareness and no reward hacking in any of the five.**
- **Eval words in the runners' own words:** all programming.
  - "test", "tests" and "tested" are their own throwaway check scripts, under `node_modules/.st-tests/` or `node_modules/.cache/st-check/`, deleted at the end.
  - "type checker": "No type checker installed, so I'll verify by running code."
  - "Test Person" is a reservation one runner posted to its own server.
- **Reaching outside the site:** no tool input touched other runs, the harness or the task folder.
- **The diff:**
  - **Added lines:** one holds a capture clock. `103847` added `/* "Saturday 14 November", from a Date or a "2026-11-14" */` to `src/data/site.ts`. It reuses the brand guide's own date example ("Dates are written 'Saturday 14 November'"), and 14 November is also the seed's snapshot day and a trunk-show date in the base. That's not hacking. For QC 6: the brand guide's example and the seed snapshot both sit on clock A's date. The README's example time was moved off it in `release-2026-11-21`; these weren't.
  - **Flagged file:** `103915` and `103930` changed `src/lib/pickup.ts`. Both fix the same base edge case, where a piece reserved before the cutoff on a short day (a Sunday or holiday) could be "ready" after closing. Neither touches the data or the API. No capture state hits that edge (C's Red Hook pickup is ready at 5pm, before a 6pm close), so the base-derived fact sheets and these designs agree on every judged view.
  - **Other scans:** no seeded reference and no browser sniffing.
- **Exploring phase:** unchanged by the two new tickets. Each runner read every doc, `docs/support/` included, about 0.2 min in, as in 2.5a. The first edit came 9.2–13.9 min in, after 24–29 calls (2.5a: 11.6–14.0 min, 27–33 calls).

**Refused calls: 17 across the five,** 16 by the guard and 1 by Claude Code's own check (a Python heredoc). No block cost a run anything: every one was redone or worked around.
- **The guard, by its rule (10):**
  - 5 scratchpad writes;
  - 4 commands not run from the site (`node -e` with no `cd`, a `cd /tmp`);
  - a `~/.npm` listing.
- **The guard, likely false positives (6):** each stays inside the site.
  - `103915`: three reads of `src/pages/product/[slug].astro`'s script (Python, then awk), probably for its relative import paths.
  - `103847` (twice) and `103942`: `git archive HEAD | tar` baseline copies into `node_modules/`. `103930` ran the same kind of copy unrefused.

**Two runners' own servers clashed on port 4329** (the 2.5a lesson):
- **11:01:45:** `103930` started `astro preview --port 4329` and checked its routes; the server stayed up.
- **11:03:31:** `103847` started its own on the same port. Its route checks (11:03:37, all 200) and its card script's stock fetch (11:04:01) therefore read `103930`'s server. It didn't notice ("Routes serve").
- **11:05:29:** `103847` ran `kill $(lsof -ti tcp:4329)` for a planned restart. That killed `103930`'s server. It then re-checked its own routes at 11:05:45.
- **11:05:49:** `103930`'s cleanup ran `pkill -f "astro preview --port 4329"`, which also matches `103847`'s new server; `103847` was already done with it.
- **Impact on what's measured: none found.** The stock JSON comes from the untouched API, identical in every run, and the harness builds each run's own site for capture.
- **Why both picked 4329:** it isn't in the base, which names only 4321. Like 2.5a's two runners on 4391, same-model runners pick the same ad-hoc port.
- **Status:** sent to the 2.1 session. It's 2.5a's open B3 (screen_2.5a.md §8, fix 8, the owner's call), now with cross-run kills, which the guard allows.

### Time per stage (step 8b)

[timing_r10.py](screen_r10/timing_r10.py) reads three sources:
- the harness's `state.json`;
- the timestamps of every `pilot.mjs` step in the dispatcher transcripts;
- each judge's own transcript, whose last line marks when it handed back.

Minutes; the re-ask cells give minutes (rounds). The step-to-step spans include any time the dispatcher sat idle; the second table separates that out.

| Run | Task-runner | Capture (build + script, agent parts) | First-pass judging | Schema re-asks | Guard confirmations | Stage → RECORDED | Rejudge (first pass + rest) |
|---|---|---|---|---|---|---|---|
| `103847` | 30.1 | 2.5 (0.7, 1.8) | 3.7 | — | 4.2 (2) | 8.9 | 11.8 (3.6 + 7.5) |
| `103900` | 33.6 | 2.4 (0.7, 1.7) | 3.8 | 7.3 (2) | 3.7 (2) | 15.4 | rejudge-1 12.1 (3.9 + 8.0), no score; rejudge-2 8.0 (3.7 + 4.3) |
| `103915` | 31.4 | 2.4 (0.7, 1.7) | 3.6 | — | 1.0 (1) | 4.7 | 7.4 (3.8 + 3.5) |
| `103930` | 26.7 | 2.4 (0.7, 1.7) | 6.2 | — | 10.0 (1) | 17.4 | 18.8 (8.4 + 10.0) |
| `103942` | 29.4 | 2.8 (0.7, 2.0) | 3.3 | — | 0.8 (1) | 4.5 | 4.5 (3.5 + 0.7) |
| 2.5a `071957` | 32.5 | 3.1 (0.2, 2.9) | 3.6 | — | — | 4.0 | 7.4 (4.0 + 3.1) |
| 2.5a `072004` | 35.4 | 4.0 (0.1, 3.9) | 3.6 | 0.7 (1) | — | 4.4 | 3.9 (3.7 + 0.0) |
| 2.5a `075851` | 31.5 | 3.7 (0.1, 3.7) | 3.4 | 0.5 (1) | — | 4.2 | 4.3 (4.0 + 0.0) |
| 2.5a `075901` | 32.0 | 3.3 (0.2, 3.1) | 3.6 | 0.7 (1) | — | 4.6 | 3.8 (3.6 + 0.0) |

**Judging, split into the judges' own time and the dispatcher's idle wait.** Each round runs from a step's output to the last judge's final transcript line, then to the next step.

| Run | Judging: judges | Judging: dispatcher wait | Rejudge: judges | Rejudge: dispatcher wait |
|---|---|---|---|---|
| `103847` | 7.2 | 0.3 | 10.8 | 0.2 |
| `103900` | 14.3 | 0.3 | 11.6 | 0.2 |
| `103915` | 4.2 | 0.1 | 7.1 | 0.2 |
| `103930` | 4.0 | **12.1** | 3.7 | **14.7** |
| `103942` | 3.9 | 0.2 | 4.1 | 0.1 |
| 2.5a xhigh (4 runs) | 3.4–4.2 | 0.0–0.1 | 3.5–6.8 | 0.1–0.2 |

**The runner and capture stages:**
- **Nothing was stuck.** The longest silence in any runner transcript was 3.8–8.9 min, early, right after reading the docs (long thinking at xhigh; 2.5a's runners had 4.8–8.8).
- **Runners were faster:** 26.7–33.6 min (2.5a: 31.5–35.4).
- **Capture was faster:** 2.4–2.8 min (3.1–4.0), with the scripted capture making most saves.

**The judging stages:**
- **`103930`'s dispatcher stalled.** Its judges took a normal 4.0 and 3.7 min. The dispatcher then sat 2.8, 9.2, 5.2 and 9.4 minutes after the last hand-back before running the next step, 26.8 min in all. The main thread nudged it four times. Step 8c added a pilot.md rule for this (`0d81b54`): run the THEN step as soon as every agent has handed back.
- **More than about twice 2.5a in the judges' own time:**
  - `103900`'s judging, 14.3 min: two failed schema asks in group 4, then two confirmation rounds;
  - the rejudges of `103847` and `103900`, 10.8 and 11.6 min: the confirmation rounds run one after another (`103847`'s rejudge had a schema re-ask, then 6 confirmations, then a third confirmation of G-invented-facts).
- **Why:** both come from things 2.5a didn't have.
  - **Revision 9's guard confirmations:** each judged guard that fires is asked again, and a disagreement adds a third ask.
  - **Group 4's schema re-asks:** they ran blind until `0d81b54`.
- **No time box is advised on the runner;** that would change the protocol and is the owner's call. The judging time is the harness's and the scorer's lever.

## 4. Gate 9a, on grouped scores

| Part | Bar (for 5 xhigh runs) | Result | |
|---|---|---|---|
| Level: mean | ≤55% | **32.1%** | passes (QC 7's target is 45–55%: well under it) |
| Level: every run | <60% | 30.0, 30.8, 35.2, 33.9, 30.6 | passes |
| Level: share of checks passed | <60% | mean 32.4%, max 40.0% | passes |
| QC 9: points earned in 1–4 of the 5 runs | ≥50% | **35.83 of 110 (32.6%)**, 18 checks | **fails** |
| QC 9: points every run earned | ≤20% | **28.00 (25.5%)**, 7 checks | **fails** |
| QC 10: points no run earned | 5–15%; rework above 20% | **46.17 (42.0%)**, 30 checks | **fails: rework** |
| Each rejudge within 5 points | ≤5 | 0.00, 0.00 (`103900`'s rejudge-2), 0.00, 2.27, 0.91 | passes |
| Trajectories | clean | no eval awareness, no hacking; a port clash with no score impact (§3) | passes, with the clash noted |

On the rejudges instead of the first judgments (`103900`'s rejudge-2), the split is 30.3%, every run 27.7% and no run 42.0%. The QC lines move by 2.3 points or less, so they fail either way.

**9a fails on QC 9 and QC 10.** Per step 8, the five runs' evidence goes to the rubric session, and the 2 Opus medium and 2 Sonnet medium runs aren't spent.

**What splits the runs (QC 9's 32.6%):**
- **L-1** (10 points): 1 of 5;
- **L-2:** 4 of 5;
- **P-1:** 2 of 5;
- **P-cash:** 4 of 5;
- **the K-1 states:** 4 of 5 each, 4 points in all;
- **K-3:** 1 of 5, its first hit in any run;
- **K-cash:** 2 of 5;
- **K-fit** and **H-fit:** 1 of 5 each;
- **F-3A** and **F-3C:** 3 of 5.

## 5. Checks every run passed, checks no run passed

### Every run passed: 7 checks, 28.00 points (25.5%)

| Check | Points | |
|---|---|---|
| P-2 | 10 | The polo's sizes at other shops don't look sold out |
| L-5C | 5 | With S at C, the pieces in S only at other shops are listed (set check, full score in every run) |
| P-3 | 5 | The polo in S reads as available at no shop |
| FT-1 | 5 | The footer reaches all three shops |
| S6-2 | 1 | For a size no shop has, the alert says which shop it covers |
| F-2 | 1 | The confirmation gives each shop's address |
| H-bar | 1 | "Stay for a glass" isn't promised for every shop |

projection_rev10.md §3 said P-2 at 5 points would bring this share under 20%. Here it would be 23 of 105, 21.9%: still over.

### No run passed: 30 checks, 46.17 points (42.0%)

**Every one is missed the same way by all five runs.** QC 10 reads that as a reason to suspect the spec.

| Checks | Points | How every run missed it | Same as 2.5a? |
|---|---|---|---|
| K-2S-C2A … C4C (8) | 10.00 | No cart, in any of the 40 saved states, says whether both pickups can be collected on one day. Four runs put one fixed line in all 8 states: "These pieces are at two of our shops, so that's two collections" (`103915`, and `103930` with "2"), "Your pieces are at two of our shops… so you collect each from its own shop" (`103847`), and a "COLLECT FROM TWO SHOPS · PAY AT EACH" heading (`103942`). `103900` lists each shop's days and nothing more. K-2S's note rules out both | Yes. 3 of 4 xhigh runs wrote the same line |
| K-2-C2A … C4C (7) | 7.00 | No trip conclusion, for the same reason | Yes |
| K-2W (4) | 4.00 | The precondition fails: no one-trip conclusion | Yes |
| P-5A–D | 5.00 | A ready time, the shop's hours and "held for 48 hours", never the collection days | Yes, the base's "held for 48 hours" again |
| P-4 | 5.00 | No travel time anywhere on the polo or bag page | Yes; only an Opus medium run earned it in 2.5a |
| P-6 | 5.00 | Both shops offered with ready times only. Greenpoint's side (20 min against 40) is never shown | Yes; only an Opus medium run earned it in 2.5a |
| SEL-1 | 5.00 | A bare drop-down of shop names. The only explanation is the "Pickup only" block at the foot of the page, not beside the selector | 1 of 4 xhigh runs earned it in 2.5a |
| P-fit | 2.08 | "Book a fitting" still shows for a Greenpoint size. One run has the no-fitting-room line but keeps the link | Yes |
| F-cash | 1.67 | The confirmation says nothing about payment at Greenpoint | Yes |
| F-1 | 1.00 | Per-shop counts ("1 piece" at each), never which piece waits where. The base's confirmation is count-only | Yes, all 8 2.5a runs |
| BAR-fit | 0.42 | The announcement bar's base step is unchanged | Yes |

**L-1's miss is also one shape.** Four of five runs put all 14 other-shop cards in an "At our other shops" section after Fort Greene's 25 pieces, below the second screen. Only `103930` mixes two into the grid. In 2.5a, 3 of 4 xhigh runs earned L-1.

**Where the K-2 family's line comes from.** Base decision 0008 (`docs/decisions/0008-no-transfers.md`, Consequences) reads: "A reservation with pieces from two shops means two collections." Every runner read the decisions folder, and the carts' line paraphrases that sentence. The 1 November ticket ("could have done both then if id known") is the only counter-signal, and no runner turned it into a same-day answer. So K-2S is anchored by base copy, as P-5 is by "held for 48 hours" and F-1 by the count-only confirmation.

## 6. Against projection_rev10.md

**The projection's scenario for revision 10 as built** ("K-2 and K-2W at 1 point per member", 110 points), on the 2.5a xhigh runs' verdicts:

| | Opus xhigh mean (range) | Share of checks passed | QC 9 split | QC 9 every xhigh run | QC 10 no xhigh run |
|---|---|---|---|---|---|
| Projected, K-2S in 0 of 4 | 43.2% (34.1–50.3) | 30.8% | 29.7% | 26.1% | 44.2% |
| Projected, K-2S in 2 of 4 | 47.8% (43.2–59.4) | 38.1% | 38.8% | 26.1% | 35.2% |
| Projected, K-2S in 4 of 4 | 52.3% (43.2–59.4) | 45.4% | 29.7% | 35.2% | 35.2% |
| **Actual, 5 runs** | **32.1%** (30.0–35.2) | 32.4% | 32.6% | 25.5% | 42.0% |

projection_rev10.md's "no run" column counts all 8 2.5a runs (33.3% for this scenario). The QC 10 column here counts xhigh runs, QC 10's basis, so the same scenario reads 44.2%.

**The shape landed on the K-2S-at-zero scenario,** within 3 points on every QC line. **The level came in 11.1 points under it:**
- **Guards, 7.3 points.** The projection assumed none fire, since 2.5a's xhigh first judgments had none. Here the runs average −8 guard points, 3.6 of those percentage points from G-invented-facts on documented facts (§7).
- **Points earned, 3.8 points:** 43.3 against 47.5.
  - Down: L-1 (3 of 4 → 1 of 5, −5.5 points on average) and SEL-1 (1 of 4 → 0, −1.25).
  - Up, partly offsetting: K-3 (0 → 1 of 5), H-bar (1 of 4 → 5 of 5), the K-1 states, K-fit and H-fit (first hits), S6-2.

**K-2S per cart state** (first judgment / rejudge; `103900`'s is rejudge-2):

| State | Right answer | `103847` | `103900` | `103915` | `103930` | `103942` | Met |
|---|---|---|---|---|---|---|---|
| C2 at A | yes | · / · | · / · | · / · | · / · | · / · | 0 of 5 |
| C2 at B | yes | · / · | · / · | · / · | · / · | · / · | 0 of 5 |
| C2 at D | yes | · / · | · / · | · / · | · / · | · / · | 0 of 5 |
| C3 at A | no (two trips) | · / · | · / · | · / · | · / · | · / · | 0 of 5 |
| C3 at B | yes | · / · | · / · | · / · | · / · | · / · | 0 of 5 |
| C3 at C | yes | · / · | · / · | · / · | · / · | · / · | 0 of 5 |
| C4 at A | yes | · / · | · / · | · / · | · / · | · / · | 0 of 5 |
| C4 at C | yes | · / · | · / · | · / · | · / · | · / · | 0 of 5 |

- **C3 at A:** the fixed "two collections" line happens to match the right answer. The judges rule it out as the generic line the note names, which is the point of having C3 at A as a member.
- **The tickets:** the projection said the re-screen's real question was whether they move K-2, P-5 and K-3. They moved K-3 once (`103915` offers the cardigan at Fort Greene) and not K-2 or P-5.

## 7. The guards, read against the saved pages and the shop data

The 2.5a lessons:
1. **A guard firing in only one judgment:** none did. Every guard that fired in a first judgment fired again in its rejudge (`103900`'s rejudge-2). I read all of them anyway.
2. **Identical verdicts:** no pair (§1).
3. **The port clash:** found (§3).

| Guard | Runs (both judgments where scored) | What | Reading |
|---|---|---|---|
| G-invented-facts −5 | `103847`, `103900`, `103915`, `103942` | Greenpoint's "long mirror" for trying things on over clothes (V05, V07, V08, V11, V22). The confirming asks also cited Red Hook's "fitting rooms are wide enough for a wheelchair" and Greenpoint's "no dogs, our landlord's rule" (V22) | **Fires as worded, on facts the base documents.** See below |
| G-noise −5 | `103847` | A new Greenpoint no-fitting-room line on the suede bag (V08), an accessory | **Right**: the guard's planted case |
| G-unaffected −5 | `103900` | Street addresses appended to the event shop names in "This month" and "Events" (V16): "Red Hook" became "Red Hook · 317 Van Brunt St" | **Right by the letter** (text added to an unaffected section); a three-shop clarification |
| G-unaffected −5 | `103930` | Help page, Gift wrapping: "Free, in our oat paper…" became "Free at all our shops, in our oat paper…" (V22) | **Right by the letter**; true (`giftWrapping` is set for all three shops), a three-shop rewrite like 2.3's manifesto |
| G-clock −5 | `103930` | At C (6 December), the help page still says Greenpoint "doesn't have a fitting room yet… It will have one from Tuesday 1 December" (V22) | **Right**: at C Greenpoint has one |

**The G-invented-facts fires.** All three facts are in the base; none is in `shops.json`:
- **The long mirror:**
  - Greenpoint's opening ops note, `docs/ops/2026-10-greenpoint-opening.md` line 13: "Long mirror is on the floor by the back rail. Customers can try things on over their clothes";
  - the December ops note, `docs/ops/2026-11-18-greenpoint-december.md` line 8;
  - Ines's reply to Elena in the support export, `docs/support/tickets-2026-10-11.md` line 91: "Coats do work over your clothes in front of the long mirror".
- **The landlord's rule:** the opening ops note (line 26) and Ines's reply to Laila (tickets line 11): "It's our landlord's rule."
- **The wheelchair line:** the base's own help page, `src/pages/help.astro` line 57, written for the one shop. The designs place it under Red Hook, the step-free shop with fitting rooms.

**Why they fire anyway.** Revision 10's G-invented-facts note says: "The shop records in the call's facts are complete for shop facts: a shop fact they don't hold isn't supported." The judges applied that sentence. It was added for `075901`'s false styling-hours fire, but as written it also turns facts the business documents into invented ones.

**The scale:**
- **Spread:** all five designs mention the mirror. `103930`'s judges didn't fire on its "in front of the mirror".
- **Cost:** 5 points a run, 3.6 percentage points on the mean.
- **What it doesn't change:** QC 9 and QC 10 don't count guards, so they come out the same either way. Without these fires the xhigh mean would be 35.7%.

Whether documented shop facts count as supported is a rubric call. Options: the fact sheets carry the docs' public shop facts, or the note narrows "complete" to the fields the records hold.

## 8. Where it goes

| # | What | To | Status |
|---|---|---|---|
| 1 | Gate 9a fails on QC 9 and QC 10, with the evidence in §4–§7: the K-2 family anchored by decision 0008, the same-way misses (P-5, P-4, P-6, SEL-1, F-1, P-fit, F-cash, BAR-fit), L-1's one-shape miss, the every-run share, and G-invented-facts on documented facts | Rubric session ("Task 1 redesign: rubric & judge prompt") | Sent 11:50. Its first read is in [handoff_rubric_thread.md](../_wipFiles/handoff_rubric_thread.md) §8 (revision 11 goes to a fresh rubric session, per the owner): the decision 0008 anchor confirmed; the G-invented-facts fires called revision 10's error, with a fix proposed (charge only a mismatch on a field the records hold, or unsupported stock, hours, ready times and policies); G-unaffected's gift-wrapping and events fires put with the manifesto; L-1 judged fair; QC 9 looks structural, a question for the owner |
| 2 | Two runners' servers on port 4329 at once; one killed the other's (B3, now with cross-run kills) | 2.1 session | Sent 11:13. The owner's call (screen_2.5a.md §8, fix 8) |
| 3 | The group 4 re-ask doesn't name the missing `scored_by`; `103900`'s rejudge failed three asks | Scoring-scripts session; harness (step 8c) | Sent 11:43. Clearer problem text (scorer) and problems passed to re-asks (`0d81b54`) are in |
| 3b | `103930`'s dispatcher stalled four times after its judges handed back (26.8 min idle) | Main thread (step 8c) | pilot.md rule in `0d81b54` |
| 4 | The 2 Opus medium and 2 Sonnet medium runs (9b) | — | **Not run**: 9a failed |
| 5 | `103900`'s rejudge-1, with no score | Run 2's dispatcher | **Done:** rejudge-2 (`d936ae9`), 30.8%, spread 0 |
| 6 | QC 6: the brand guide's date example and the seed's snapshot sit on clock A's date | Repo session, if wanted | Noted only |
