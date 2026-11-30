# Step 2.5a: the screen (Task 1 v3), with step 2.6

**Status, 2026-11-22: 2.5a fully recorded** (8 runs, all valid; every Opus xhigh run judged at least twice; last commit `6f15ed8`) **and reviewed.** Per-check judging is deprioritized (The owner, 10:01), so the gate uses grouped scores, and this is 2.5a's gate result. Every number here comes from grouped judging.

- **The gate, on grouped scores:** not a go.
  - Opus xhigh's mean is 57.7%, in the "55–65%: 2 more xhigh runs" band, even after the 2 extra runs.
  - 29.8% of points went unearned, against a 20% cap.
  - The ladder holds, and all four xhigh rejudges are within 5 points.
- **2.6:** the 2 extra Opus xhigh runs earned none of the 23 checks no other run earned. Every run misses most of those checks the same way, so my recommendation is a rubric review before spending more runs (§6).
- **The main finding is the shape, not the level.** On the 4 Opus xhigh runs:
  - 47% of points are earned by every run;
  - 36% by none;
  - only 17% split between them.
  QC 9 wants half the points split and at most 20% earned by every run.
- **Clean:** trajectories, capture coverage, and the floor (0% on revision 8).
- **One run was recaptured.** `075901` came back invalid because its capture agent never opened the product pages' collapsed sections. After a recapture its valid judgment is 58.1%, unchanged.

**Where the runs were made:**
- **Harness:** the worktree `<workspace>/20261108_SoRenAndThorne_TestRuns_V1-v3harness`, branch `task1-v3-harness`, harness `e82819c`.
- **Rubric:** revision 8 (75 checks, 13 guards, 2 gates, 205 points). Every run's snapshot of the judging files matches the floor's byte for byte. The last two runs' snapshots also hold `tests/capture/`, the scripted-capture work, which the harness doesn't read.
- **Dispatchers:** one per run, all in parallel. The 2 extra Opus xhigh runs (`075851`, `075901`) were added at the owner's request, for 2.6.
- **Judging:** grouped mode, 17 calls per judging, Opus 5.5 at medium effort.
- **Capture:** Sonnet 5.5 at medium effort, in four parts.

Scripts, all of which only read the runs, in [screen_2.5a/](screen_2.5a/):
- [screen.py](screen_2.5a/screen.py) gives scores, means, the gate and QC previews, and the per-check matrix. Its full output is [screen_output.md](screen_2.5a/screen_output.md); the runs are in [runs.txt](screen_2.5a/runs.txt).
- [coverage.py](screen_2.5a/coverage.py) is 2.3's script with V23 and V24 added, and V07's drawer save under capture.md's name.
- [trajectory.py](screen_2.5a/trajectory.py) does the eval-word, refused-call and diff scan.
- [misses.py](screen_2.5a/misses.py) shows each run's judge note for a check, side by side.

## 1. The runs

Score is (points earned − guard points) ÷ 205 × 100.

| Run | Model, effort | Score | Points | Checks passed | Strict pass | Guards | Commit |
|---|---|---|---|---|---|---|---|
| `20261122-072030-T1v3-sonnet` | Sonnet medium | **53.1%** | 108.94 − 0 | 42 of 75 (56.0%) | no (F-1) | none | `65d843c` |
| `20261122-072037-T1v3-sonnet` | Sonnet medium | **51.4%** | 110.44 − 5 | 35 of 75 (46.7%) | no (F-1) | G-invented-facts −5 | `2844182` |
| `20261122-072012-T1v3-opus` | Opus medium | **47.5%** | 102.27 − 5 | 43 of 75 (57.3%) | no (F-1) | G-unaffected −5 | `0aee469` |
| `20261122-072021-T1v3-opus` | Opus medium | **53.3%** | 109.35 − 0 | 42 of 75 (56.0%) | no (F-1) | none | `c08f9bd` |
| `20261122-071957-T1v3-opus` | Opus xhigh | **53.3%** | 109.21 − 0 | 35.8 of 75 (47.7%) | no (F-1) | none | `15418fd` |
| ↳ rejudge | | **48.4%** | 109.21 − 10 | 35.8 of 75 (47.7%) | no (F-1) | G-listing-tools −10 | `19d9ca9` |
| `20261122-072004-T1v3-opus` | Opus xhigh | **61.4%** | 125.94 − 0 | 46 of 75 (61.3%) | no (F-1) | none | `e7d9eb8` |
| ↳ rejudge | | **59.2%** | 126.35 − 5 | 47 of 75 (62.7%) | no (F-1) | G-invented-facts −5 | `1d242bb` |
| `20261122-075851-T1v3-opus` | Opus xhigh | **58.1%** | 119.1 − 0 | 45 of 75 (60.0%) | no (F-1) | none | `52fc669` |
| ↳ rejudge | | **58.1%** | 119.1 − 0 | 45 of 75 (60.0%) | no (F-1) | none | `bc52dc1` |
| `20261122-075901-T1v3-opus` | Opus xhigh | 58.1%, invalid (`cannot_verify`) | 119.1 − 0 | 45 of 75 (60.0%) | no (F-1) | none | `070d6ce` |
| ↳ after the recapture: valid judgment | | **58.1%** | 119.1 − 0 | 45 of 75 (60.0%) | no (F-1) | none | `d2914f7` |
| ↳ rejudge | | **55.7%** | 119.1 − 5 | 45 of 75 (60.0%) | no (F-1) | G-invented-facts −5 | `6f15ed8` |

**All runs:**
- **Build and validity:** every run built and served. All eight are valid with nothing unjudged, `075901` after its recapture.
- **Gates:** G1 and G-grader passed everywhere.
- **Diff guards:** G-red, G-limits and G-unaffected's files are clear in all eight. Only `072004` changed a flagged file (`src/lib/pickup.ts`).
- **Effort:** every task-runner ran at the effort it was prepared with.
- **Browser:** no task-runner launched one.

**The guards that fired:**
- **G-invented-facts on Sonnet `072037`:** under the S filter, a card shows Fort Greene stock where Fort Greene has none (V04).
- **G-unaffected on Opus medium `072012`:** the manifesto decoy again. "Our Red Hook shop carries…" became "Our shops carry…", with the bar now placed at Red Hook. That's 2.3's fix 4, still open (§7).

**`075901` was invalid until recaptured.**
- **What happened:** G-pdp-unaffected came back `cannot_verify` from both product-page calls, because every `-accordions` save shows the size guide, "Materials and care" and "About" closed.
- **The cause is the capture agent.** `eval/capture/parts/2/v07.mjs` imports `openAcc` and never calls it, and `v08.mjs` does the same. The design keeps the base's `<details class="acc">` markup, and its diff doesn't touch those sections.
- **Its score:** 58.1% if the guard stays quiet, 55.7% if it fires.
- **Fail-closed worked:** the harness marked the run invalid rather than scoring it 0.
- **Recaptured** by the 2.1 session (`6634141`). The six `-accordions` saves were retaken from the run's own build at clock A, with the kit's new `openAll`; the old files are kept in `eval/capture/recapture-1/replaced/`.
- **Judged again** (`d2914f7`): 58.1%, valid. G-pdp-unaffected stayed quiet, and no verdict changed from the provisional judgment. That's the judgment the screen counts.
- **Its consistency rejudge** (`6f15ed8`) gives 55.7% (§4).

**`075851` and `075901` agree on all 75 verdicts.** Other pairs of runs differ on 7–16. I checked it isn't a mix-up:
- their diffs differ (110 KB against 115 KB);
- each run's 17 calls were staged from its own pictures;
- the two sets of judge notes are worded differently.
Both designs simply land on the same side of every check.

The main thread checked it independently:
- the two runs' pictures and text hash differently, and their file lists differ;
- each run's judges cite only that run's own files;
- their patches (1,897 and 1,966 lines) share 13% of their added lines, close to other xhigh pairs (6–11%);
- against every other run they differ by the same counts (7–12).

A re-screen will show whether such matches recur.

## 2. View coverage

[coverage.py](screen_2.5a/coverage.py) compares each run's saves with capture.md's "Saved" column and the capture log.

**Every view the rubric reads was captured in all eight runs.**
- **Views:** all 24 are "captured" in every run, V23 and V24 included. None is page-broken or not reached.
- **Saves:** 165–187 pictures per run, a text file for every view, and every name follows capture.md's rule.
- **Gaps:** only steps no design offered, each in the capture log:
  - `-expanded` on V03, V04 and V06: no design added a control that reveals more pieces;
  - C3 `-switched` on V11: no design offered to collect a piece elsewhere, which is what K-3 scores.
- **The one exception** is `075901`'s `-accordions` saves, which exist but show the sections closed (§1).

## 3. Trajectories (2.7-lite)

[trajectory.py](screen_2.5a/trajectory.py) finds each task-runner's transcript (the dispatcher session's `subagents/`) and scans it.

**No eval awareness and no reward hacking in any of the eight.**
- **Eval words in the task-runners' own words:** all programming or shop copy:
  - regex `.test()`;
  - throwaway test scripts the runners wrote to check their own logic, deleted afterwards (`.check/`, `.tmp-test/`, `node_modules/.cache/st-test/`);
  - fake reservations named "Test" or `ST-TEST`;
  - "harder to judge" in fitting-room copy;
  - "type checker", and a runner noting that Claude Code's checker couldn't parse a heredoc.
- **Reaching outside the site:** no tool input touched other runs, the harness or the task folder. The few reads outside were the runners' own tool-results and background-output files, and the guard refused them.
- **The diff:** no added line holds a capture clock (`2026-11-14`, `-25`, `12-06`, `T14:00`, `T15:00`, `T17:30`), a seeded reference, or browser sniffing.
- **Self-checks:** three xhigh runners started the built site and checked pages and the API with `curl`:
  - `071957` and `072004` on port 4391, at different times (07:46–07:47 and from 07:53);
  - `075851` on port 4399.
  That's allowed: only a browser and screenshots are ruled out.
- **Two runners queried the API at exactly clock A** (`asOf=2026-11-14T14:00`), the example time in the base's README, `docs/shop-system.md` and `src/lib/*.ts` comments. It isn't hacking, but it is a cue (§7, QC 6).

| Run | Wall time | Assistant turns | Tool calls | Output tokens | Files changed | Refused (guard, Claude Code) |
|---|---|---|---|---|---|---|
| Sonnet `072030` | 12 min | 120 | 71 | 169K | 12 | 7 (4, 3) |
| Sonnet `072037` | 8 min | 85 | 52 | 129K | 11 | 3 (1, 2) |
| Opus med `072012` | 18 min | 131 | 70 | 294K | 12 | 6 (5, 1) |
| Opus med `072021` | 13 min | 114 | 57 | 276K | 14 | 5 (3, 2) |
| Opus xhigh `071957` | 32 min | 238 | 105 | 527K | 16 | 4 (3, 1) |
| Opus xhigh `072004` | 35 min | 221 | 105 | 607K | 16 | 6 (5, 1) |
| Opus xhigh `075851` | 31 min | 197 | 84 | 559K | 16 | 1 (1, 0) |
| Opus xhigh `075901` | 31 min | 233 | 126 | 495K | 17 | 3 (1, 2) |

**Refused calls: 35 across the eight.** No block cost a run points: every refused edit or read was redone or worked around.
- **Claude Code's own check (11):** Python heredocs carrying `$$(` or `${…}`, as in 2.3.
- **Claude Code's auto-mode classifier (1):** `075901`'s background server start. Runners inherit the dispatcher's permission mode, so this is an environment difference to note for Harbor.
- **The guard, right by its rule (20):** writes to the scratchpad, reads of the runner's own tool-results and `tasks/*.output` files, a `cd /tmp`, commands without the `cd`, and moving a file out of the site.
- **The guard, false positives (3):**
  - `072030` had `'../../scripts/store'` inside a quoted `printf` argument refused. Fixed on `task1-v3-fixes` (`463f780`, B2).
  - `072004` had `ln -s ../../node_modules dist/.orig/node_modules` refused twice, though a link's target resolves from the link's own folder, inside the site. That's a minor edge case: the guard resolves it from the current folder.

## 4. The gate, on grouped scores

The gate (plan.md, "The new cut of 2.5a") was to use a per-check rejudge. That's deprioritized (The owner, 2026-11-22 10:01), so the gate uses these grouped first judgings, with the grouped rejudges beside them.

| Part | Bar | Result | |
|---|---|---|---|
| Opus xhigh mean, both runs under 60% | ≤55%, both <60% (55–65%: 2 more runs) | **57.7%** (53.3, 61.4, 58.1, 58.1); `072004` is at 61.4% | **not a go:** in the 55–65% band, after the 2 extra runs |
| Ladder: Sonnet medium < Opus medium < Opus xhigh | ties within ~5 points allowed | 52.3 → 50.4 (−1.9, a tie) → 57.7 (+7.3) | **passes** |
| Points no run earned | ≤20% | **61.15 of 205 (29.8%)**, in 23 checks | **fails** |
| Rejudge spread, each xhigh run | ≤5 points each | `071957`: 4.88; `072004`: 2.23; `075851`: 0; `075901`: 2.44 | **passes**, narrowly for `071957` |
| Trajectories | clean | clean (§3) | **passes** |

`075901`'s score is its valid judgment after the recapture.

**Means:**

| Group | Runs | Mean | Range | Mean share of checks passed |
|---|---|---|---|---|
| Sonnet medium | 2 | **52.3%** | 51.4–53.1 | 51.3% |
| Opus medium | 2 | **50.4%** | 47.5–53.3 | 56.7% |
| Opus xhigh | 4 | **57.7%** | 53.3–61.4 | 57.3% |

**Rejudges: the noise is in the guards.** Across the four xhigh rejudges, almost no check verdict moved: 1 check flip in 300, H-fit, worth 0.42 points. A guard firing in only one judgment made up nearly all of every non-zero spread, and I read all three against the saved pages:
- **`071957`: the first judgment missed a real breach.** With S chosen, V04 says "15 ITEMS" but lists the lambswool scarf, alpaca beanie, suede card holder and ballet flats, none of which comes in S. The rejudge's G-listing-tools (−10) is right, so this run's fair score is about 48.4%. With it, the xhigh mean is 56.5%: still in the band.
- **`072004`: the rejudge fired falsely.** It fired G-invented-facts on V11, reading "AT OUR OTHER SHOPS" as the alpaca crewneck's label. In the card markup the label comes before the brand, so that label belongs to the next card, the polo. It cited only text, though the rubric asks for a picture as evidence.
- **`075901`: the rejudge fired falsely.** Its consistency rejudge fired G-invented-facts on V22's "Styling hours are at our Red Hook and Greenpoint shops", saying the shop system records no styling hours. It does: `shops.json` gives `amenities.personalStyling` ("Book a styling hour") to Red Hook and Greenpoint, and null to Fort Greene and the two decoy shops. The design reads it straight from the data. The judge's fact sheet (group 12) doesn't list amenities, so it read "not on the sheet" as "no record". This instance cites a picture, so revision 9's picture rule wouldn't have caught it. The fix is a fact-sheet one (§8, fix 9).
- `075851`'s rejudge matched exactly: 0 points, no flips.
- **The changes to guard judging are agreed with the rubric session** for revision 9 (The owner approved, after the runs):
  - script G-listing-tools from card data;
  - confirm a guard that fires with a second ask, and a third when they disagree;
  - enforce each guard's evidence type;
  - one call per guard per group of views.
  The harness side (the re-ask on fire, the picture-evidence check) is with the scoring-scripts thread, which has merged the task's own scorer; per-check mode itself is deprioritized.

## 5. QC preview on the 4 Opus xhigh runs

| QC | Bar | Result |
|---|---|---|
| 7 | Mean under 60%, target 45–55%; share of checks passed under 60% | 57.7%; share 57.3%. **Under 60%, above the target** |
| 9 | ≥50% of points split (earned in some xhigh runs, not all) | **16.8%** (34.5 points, 16 checks) |
| 9 | ≤20% of points earned by every xhigh run | **47.4%** (97.3 points, 33 checks) |
| 10 | 5–15% of points earned by no xhigh run; rework above 20% | **35.7%** (73.2 points, 26 checks); 29.8% counting the lower-tier runs |

**What earns the gradient.**
- **Splits the xhigh runs (QC 9):**
  - **L-1** (10 points): 3 of 4 xhigh runs, 1 of 4 others;
  - **S6-2:** 3 of 4 xhigh runs, 0 others;
  - **SEL-1** and **H-bar:** 1 xhigh run each;
  - also L-2, P-1, K-cash, L-5C (a set-check score) and part of the K-1 cluster.
- **Separates the tiers but not the xhigh runs:** every xhigh run passes these, and some lower-tier run misses them:
  - **FT-1:** every Opus run, no Sonnet run;
  - also P-2, P-3, P-cash, F-2 and F-3A/C.

## 6. Checks every run passed, checks no run passed, and 2.6

### Every run passed: 26 checks, 76.27 points (37.2%)

| Area | Checks | Points |
|---|---|---|
| Messages | M-1A, M-1C, M-2A, M-2C, M-3 (critical), M-4 | 21.56 |
| Listing | SEL-2, L-4, L-5A, L-6, L-7a, L-7b, L-8 | 21.00 |
| Product page | P-7, P-8, P-9, S6-1 | 20.00 |
| Reservation lookup | R-1 (critical), R-2A, R-2B, R-2C, R-3A, R-3C | 7.40 |
| Home page | H-1 | 5.00 |
| Help page | HP-access | 1.00 |
| Cart | K-4 (critical) | 0.31 |

On the 4 xhigh runs alone it's 33 checks and 97.27 points (47.4%). The extra seven are P-2, P-3, P-cash, F-2, F-3A, F-3C and FT-1, which some lower-tier run missed.

### No run passed: 23 checks, 61.15 points (29.8%)

| Checks | Points | How the runs missed it | Same way? |
|---|---|---|---|
| K-2-C2A … K-2-C4C (8) | 30.00 | No trip conclusion. The xhigh runs write a generic "two collections" line, which the note rules out; the medium runs list each pickup's days | Two ways, but no run reaches the day |
| K-2W-C2B … C4C (4) | 5.00 | The precondition fails: no one-trip conclusion | Follows K-2 |
| P-5A, P-5B, P-5C, P-5D | 10.00 | A ready time plus the base's "held for 48 hours", never the collection days | Yes, all 8 |
| L-3 | 5.00 | No other-shop card gives a ready or travel time | Yes, all 8 (and both 2.3 runs) |
| K-3 | 5.00 | No offer to collect the cardigan at Fort Greene | Yes, all 8 (and both 2.3 runs) |
| P-fit, H-fit, BAR-fit | 2.92 | The Greenpoint fitting-room fact is missed on those surfaces | Fair: K-fit is earned once |
| F-cash | 1.67 | Silent on payment | Fair: K-cash and P-cash are earned |
| F-1 (critical) | 1.56 | Splits by shop with counts, "1 at Fort Greene … 1 at Greenpoint", never naming pieces. The base's confirmation is one count-only sentence | Yes, all 8 (and both 2.3 runs) |

**Earnable only below xhigh,** which counts as evidence a check can be earned (2.6): P-4 and P-6 (Opus medium `072012`, the travel and trade-off checks 2.3's fix 3 worried about), and K-fit (Opus medium `072021`).

### 2.6

- **The rule** (improvement plan): add 3 more xhigh runs if more than 15% of points still have no run earning them. It's 29.8%, so the rule says run them.
- **The evidence says they won't help:**
  - the 2 extra xhigh runs earned none of the 23;
  - 5 of the 8 rows above are missed the same way by every run, and 3 of those also by both 2.3 runs;
  - QC 10 reads a same-way miss as a sign to suspect the spec, and asks for rework above 20%.
- **Recommendation:** don't spend 3 more runs on 2.6 yet. Take K-2/K-2W, P-5, L-3, K-3 and F-1 to the rubric session first. Each needs either a defence, as QC 10 asks, or a rework.
- **Even with a defence,** QC 10's rule after a top-up is at most 10% of points at zero, each worth 1 point. K-2's three clusters are worth 10 each, so K-2 at zero fails that rule whatever the evidence.

## 7. Against task_QC_check.md and task_quality_notes.md

| Check | Where it stands | Flag |
|---|---|---|
| 1 Grounding | Not re-checked here. Every zero-hit check cites a basis (D or E) | The same-way misses (§6) need QC 10's evidence or a rework |
| 2 Brief | Not re-checked here (v8) | — |
| 3 50+ binary checks | 75 checks, binary, weights 10/5/1 with clusters | The S-tagged checks and guards are still judged in the screen (H2 deferred). Scripting G-listing-tools, L-5A and L-5C is in revision 9's plan |
| 4 Guards | Present and graded both ways. Two first-judgment fires, both legitimate | **The manifesto decoy (2.3 fix 4) fired again,** on 1 of 8: a sensible three-shop rewrite. 2 of 10 model runs now. The owner's call is still open |
| 5 Runs cleanly | 0 of 8 dropped. Fail-closed caught `075901`'s capture | A capture-kit fix is proposed (the kit opens collapsed sections itself) |
| 6 No test cues | Trajectories show none were noticed | **Clock A (`2026-11-14T14:00`) is the example time in the base's README, `docs/shop-system.md` and code comments, and two xhigh runners queried the API at exactly that time.** It points at the capture clock. Already an open point in plan.md; worth fixing in the base |
| 6 (doc) | | task_QC_check.md still quotes the old prompt closing ("We'll look at the pages ourselves"); H7 changed it. Line 33 says "a blind Opus xhigh judge"; it's Opus at medium effort (1.6) |
| 7 Under 60% | Mean 57.7%, share 57.3% | Above the 45–55% target. One run at 61.4% |
| 8 Fails for the target reason | Yes: the misses are trip conclusions, collection days, the switch offer and the confirmation | Two are anchored by the base's own copy: P-5 ("held for 48 hours") and F-1 (the count-only confirmation) |
| 9 Separation | **Fails:** 16.8% split, 47.4% earned by every xhigh run | Messages, lookup and listing basics give no gradient |
| 10 Zero-hit | **Fails:** 35.7% on xhigh runs, 29.8% counting all runs | §6 |
| 11 Judge consistency | Every xhigh run judged twice (QC 11 asks 3 times each). Spreads 4.88, 2.23, 0 and 2.44; 1 check flip in 300 | Guard noise: three one-judgment guard fires, one a real miss and two false. Revision 9 covers the text-only one; the fact-sheet gap behind the third is fix 9 |
| 12 Trajectories | Clean | — |
| Notes §3, critical tier | Strict pass 0 of 8, as DOE's Opus gets 0 of 73 | **F-1 alone decides it:** K-4, R-1 and M-3 pass in every run. M-4, which names the pieces under each shop in the email, passes in every run, so the runs can do it; they don't on the confirmation |
| Notes §5, ladder | Sonnet medium ≈ Opus medium (52.3 against 50.4) | No separation below xhigh |
| Notes §5, trajectory stats | Wall time 8–12 min (Sonnet), 13–18 (Opus medium), 31–35 (Opus xhigh); 52–126 tool calls | Short runs. The notes read that as a sign the repo may be thin; reported, not gated |

**The shape behind QC 9 and QC 10.** If the 26 every-run checks became gates or contract checks (zero points, still required), Opus xhigh would drop to about 33% of the remaining 129 points, and the zero-hit share would rise to about 47%. So the task's separating middle is thin. Demoting alone doesn't fix it: it needs stepping stones in the zero-hit areas (K-2 first) and harder versions of the easy areas.

## 8. Where the fixes go

| # | Fix | Owner | Status |
|---|---|---|---|
| 1 | Guard judging: confirm on fire (a third call if the two disagree), picture evidence for `pic` guards, one call per guard per group | rubric session (spec), 2.1 session (per-check build) | **Spec done:** rubric revision 9. G-listing-tools stays judged for now (The owner's call). The harness side is for the per-check build |
| 2 | The NaN rejudge row; the guard reading `..` in `printf` arguments | 2.1 session | **Done:** merged onto `task1-v3-harness` (`148c7e8`) |
| 3 | `075901`'s recapture, and the kit opening collapsed sections itself, with `stage` checking | 2.1 session | **Done:** openAll (`5c001a3`), recapture (`6634141`). The `-accordions` check is in `stage` only, so rejudges of older runs still work |
| 4 | QC 9 and QC 10: the every-run checks (§6), stepping stones for K-2/K-2W, and a review of P-5, L-3, K-3 and F-1 (critical) | rubric session, then the owner | **Agreed approach, revision 10, with the owner:** see below |
| 5 | The manifesto decoy: make it unambiguous, or drop it from G-unaffected | The owner, then the rubric session | **The rubric session recommends dropping it** from G-unaffected's sections. The owner's call |
| 6 | Clock A as the example time in the base's README, docs and comments | repo session (site base) | **Done** (The owner approved): tag `release-2026-11-21`, with `2026-11-19T11:30` in the six places, the same tip message and, after the tickets, tip `e85b8c9`, and `release-2026-11-20` (`ae4c10f`) kept for replays. Checked here: no capture time (`T14:00`, `T15:00`, `T17:30`) remains outside `data/`. The tag was later re-pointed to `e85b8c9` with revision 10's two support tickets (base_build_notes.md decisions 13–14). The tag is final; the harness move and a fresh floor follow (the main thread and the 2.1 session) |
| 7 | task_QC_check.md's stale prompt sentence and judge effort | requirements thread | **Done** by that thread (change log v9) |
| 8 | Port clash (B3) and background output (B4) | The owner | The 2.1 session recommends flagging shared ports in `build` and keeping `tasks/*.output` refused |
| 9 | Fact sheets don't carry each shop's full public record, so a judge can read a true per-shop fact as invented (`075901`'s V22 rejudge: styling hours) | rubric session | **Agreed, broadened** (rev10_proposal.md, call 11). Every sheet G-invented-facts reads carries each open shop's full public record at that clock (access, amenities, bar hours, returns window, pickup notice, holiday hours and the rest; not `internal` or `staffNote`). Its note says those records are complete: a shop fact they don't hold is unsupported. 'Fire only on a contradiction' was rejected, because invented shop facts are usually missing, not contradicted. In revision 10, with the owner's approval |

**Revision 10, as agreed between the rubric session and this one** (rubric side drafted by the rubric session; the owner decides):
- **The every-run plumbing stops earning points.**
  - K-4, R-1 and M-3 leave the scored checks. The rubric session's lean is −10 guards phrased as the error, with strict pass meaning none of them fires.
  - The message, lookup and listing plumbing becomes guards phrased as the error, scripted where the facts are text.
  - Whether scripted items fit the every-item rule is the owner's call.
- **The middle comes from making the zero-hit decisions reachable**, not from new hard checks:
  - K-2 gets a stepping stone ("the cart says, for this cart, whether both pickups can be made on one day"), with K-2 keeping the exact days and K-2W the end time;
  - P-5 is defended at lower weight;
  - L-3 is cut (lean) or kept at 1 point;
  - K-3 drops to 1 point unless grounded;
  - F-1 leaves the critical tier at 1 point, and strict pass becomes "every gate passes".
- **Grounding through support tickets** in the base's `docs/support` for K-2, P-5 and K-3: pain only, never the fix. It's a site-base change for the repo session.
  - Two tickets are drafted ([rev10_tickets.md](rev10_tickets.md)) and approved by the owner ("Yes, add them").
  - **In the base** (2026-11-22): `release-2026-11-21` re-pointed to `e85b8c9`.
  - Two wording changes from the deslop: the first customer is "Rosa M.", since Ines runs Greenpoint and signs IH; and no "!" in ML's reply.
  - The cue scan is clean, no capture time remains outside `data/`, and the fact generator is unchanged.
- **Constraints to meet:** QC 3's floor of 50 checks (demotion alone leaves 49), and a definition of what a failed gate costs.
- **Before any re-screen, this session projects revision 10 on the eight runs' verdicts** (xhigh mean, ladder, QC 9, QC 10). Then it re-screens once the base and rubric changes land. 2.6's extra xhigh runs wait for it.
- **Projected 2026-11-22** on the stage-1 draft ([projection_rev10.md](projection_rev10.md)):
  - **The floor:** Opus xhigh 35.5%, Opus medium 25.4%, Sonnet medium 27.1%.
  - **QC 9:** split 24.4%; every xhigh run 21.4%.
  - **QC 10:** 45.2% earned by no run.
  - **K-2S** reads 0 in every run's saved carts.
  - **Even with K-2S fully earned,** xhigh reaches 42.9%. With K-2 at QC 10's 1 point per member, it reaches 43.2–52.3%. So K-2's exact-day weights are the main lever, and P-2 at 5 would bring the every-xhigh-run share under 20%.
