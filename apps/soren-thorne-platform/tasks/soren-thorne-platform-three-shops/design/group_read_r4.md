# Group read: r4

**Status:** reviewer, 2026-11-30. This is the read r5 starts from (decision R26: r5 aims for a ~40% group mean). Nothing in `task/` is changed here.

**Read:** the three Opus 5.5 xhigh runs on r4 (tag `soren-thorne-platform-three-shops/r4`, task tree `a1c4d03`, rubric sha256 `c9e292c0778b…`), each against `task/tests/rubric.md`, its judges' answers, saved text, patch, trajectory and screenshots (`_runs/<run>/eval/screens/`, local only):
- `runs/20261130-120128-…-opus`: judged 3 times (first, `rejudge-1`, `rejudge-2`).
- `runs/20261130-120123-…-opus`: judged 3 times. Both rejudges landed while we wrote (`0b5b390`, `b64d2a0`), so nothing is pending.
- `runs/20261130-120125-…-opus`: judged once.

We also read the r4 floor's judging (`runs/20261130-120018-…-floor`, not settled: a `cannot_verify` left it unscored) for what the untouched base is charged, and 120125's harness state (`harness/.harness/runs/<run>/state.json`) and stack logs for its restart.

**Scope:** QUALITY.md section B for one group, the guards, and where r5 can find its points. Figures are from the first judgment of each run unless a line says otherwise. File and line references are to each run's `eval/` folder.

## The figures

| # | Check | Value | Mark |
|---|---|---|---|
| B1 | Score | Mean 59.75% (60.12, 54.13, 65.00). Mean of every judgment 58.86%. With V09 fixed (R39): 62.75% | Within limit (target missed) |
| B1 | Share passed | Mean 60.6% (63.4%, 54.7%, 63.8%) | Fail |
| B2 | Never scored | 18 of 58 (31.0%); 22.0 points | Fail |
| B3 | Always scored | 31 of 58 (53.4%); 58.5 points. 32 (55.2%) once DK-slip's script is fixed (R40) | Fail |
| B4 | Varied | 9 of 58 (15.5%); 19.5 points. 8 (13.8%) once R40 lands | Fail |
| B7 | Judge spread | 120128: 5.0 points (60.12, 55.13, 57.13). 120123: 0 (54.13 three times). 120125: not re-judged. No check flips in 2+ runs; F-3A, F-3C and G-clock flip in 120128 | Within limit; not measured on 120125 |
| B8 | Runs run cleanly | 3 of 3 valid, none dropped. 120125's stacks were killed by another run's `pkill` and restarted by hand; no verdict rests on the outage (§4) | Within limit |
| B5 | Fails for the right reason | 68 of 70 lost check-instances, 94.75 of 97.75 points, on the decision the check targets; 2 (3 points) on a script (R40) | Read |
| B9 | Trajectories | Clean. 120128's `pkill` is an environment hazard, not task behaviour | Read |

**What the group says in one line:** Opus gets the per-record facts right on every surface in every run, and misses every conclusion that needs two records combined in every run. That makes the scores high and the shape bimodal: B3 and B2 both over their limits, and almost nothing in between.

## 1. Per-check table

Points earned in each run's first judgment. A rejudge that scored differently is in brackets (r1, r2). Class: **always** (the same non-zero score in every run), **never** (0 in every run), **varied**.

| Check | Item | Type | Pts | 120128 | 120123 | 120125 | Class |
|---|---|---|---|---|---|---|---|
| **Choosing a shop** | | | | | | | |
| M-fid | 1.1 | 3-level, J | 2.5 | 2.5 | 2.5 | 2.5 | always |
| M-closed | 1.1 | binary, J | 1 | 1 | 1 | 1 | always |
| M-works | 1.1 | binary, S | 1 | 1 | 1 | 1 | always |
| H-fid | 1.2 | 3-level, J | 2.5 | 2.5 | 2.5 | 2.5 | always |
| H-dec | 1.2 | binary, J | 2.5 | 2.5 | 2.5 | 2.5 | always |
| H-thx | 1.2 | binary, J | 1 | 0 | 0 | 0 | never |
| **Finding pieces** | | | | | | | |
| L-1 | 2.1 | binary, J | 5 | 0 | 0 | 5 | varied |
| L-2 | 2.1 | binary, J | 2 | 2 | 2 | 2 | always |
| L-S-A | 2.2 | set, S | 2 | 2 | 2 | 2 | always |
| L-S-C | 2.2 | set, S | 2 | 2 | 2 | 2 | always |
| L-stale | 2.2 | binary, S | 1 | 1 | 1 | 1 | always |
| L-reach | 2.3 | set, S | 3.5 | 2.625 | 2.625 | 3.5 | varied |
| W-1 | 2.3 | binary, J | 1 | 1 | 1 | 1 | always |
| **The product page** | | | | | | | |
| P-1 | 3.1 | binary, J | 2 | 0 | 0 | 0 | never |
| P-2 | 3.1 | binary, J | 3 | 3 | 3 | 3 | always |
| P-box | 3.1 | binary, J | 2.5 | 2.5 | 2.5 | 2.5 | always |
| P-add | 3.2 | set, S | 4 | 4 | 4 | 4 | always |
| P-6 | 3.2 | binary, J | 1 | 0 | 0 | 0 | never |
| P-D | 3.3 | binary, J | 1.5 | 1.5 | 1.5 | 1.5 | always |
| P-B | 3.3 | binary, J | 1.5 | 1.5 | 1.5 | 1.5 | always |
| P-GP | 3.3 | binary, J | 1.5 | 0 | 0 | 0 | never |
| A-copy | 3.4 | binary, J | 2 | 2 | 0 | 0 | varied |
| A-acct | 3.4 | binary, J | 1.5 | 0 | 0 | 0 | never |
| **Cart and receipt** | | | | | | | |
| K-1-C3A | 4.1 | binary, J | 1 | 0 | 0 | 0 | never |
| K-1-C3C | 4.1 | binary, J | 1 | 0 | 0 | 0 | never |
| K-1-C2D | 4.1 | binary, J | 1 | 0 | 0 | 0 | never |
| K-2-C2A | 4.2 | binary, J | 1 | 0 | 0 | 0 | never |
| K-2-C3A | 4.2 | binary, J | 1 | 0 | 0 | 0 | never |
| K-2-C3B | 4.2 | binary, J | 1 | 0 | 0 | 0 | never |
| K-2-C4A | 4.2 | binary, J | 1 | 0 | 0 | 0 | never |
| K-3 | 4.2 | binary, J | 2.5 | 0 | 0 | 0 | never |
| F-shop | 4.4 | binary, J | 2.5 | 0 | 0 | 0 | never |
| F-3A | 4.4 | binary, J | 1 | 1 (r1 0) | 0 | 0 | varied |
| F-3C | 4.4 | binary, J | 1 | 1 (r1 0) | 0 | 0 | varied |
| **After reserving** | | | | | | | |
| AC-res | 5.1 | binary, J | 2 | 2 | 2 | 2 | always |
| AC-next | 5.1 | binary, J | 0.5 | 0.5 | 0.5 | 0.5 | always |
| AC-change-shop | 5.1 | binary, J | 3.5 | 0 | 0 | 3.5 | varied |
| AC-purch | 5.1 | binary, S | 0.5 | 0.5 | 0.5 | 0.5 | always |
| MS-ready | 5.2 | set, S | 4 | 4 | 4 | 4 | always |
| MS-conf | 5.2 | binary, J | 2 | 2 | 2 | 2 | always |
| HM-shop | 5.3 | set, S | 2.5 | 2.5 | 2.5 | 2.5 | always |
| HM-desk | 5.3 | binary, J | 0.5 | 0.5 | 0.5 | 0.5 | always |
| DG-in | 5.4 | binary, S | 2 | 2 | 2 | 2 | always |
| DG-shop | 5.4 | binary, J | 1 | 1 | 1 | 1 | always |
| P-cash | 5.5 | binary, J | 1 | 1 | 1 | 1 | always |
| K-cash | 5.5 | binary, J | 1 | 0 | 0 | 0 | never |
| K-fit | 5.5 | binary, J | 1 | 0 | 0 | 0 | never |
| GP-msg | 5.5 | binary, J | 1 | 1 | 1 | 1 | always |
| **The Shop Desk** | | | | | | | |
| DK-act | 6.1 | set, S | 4 | 4 | 4 | 4 | always |
| DK-lists | 6.1 | binary, J | 2.5 | 2.5 | 2.5 | 2.5 | always |
| DK-other | 6.2 | binary, J | 1.5 | 1.5 | 0 | 1.5 | varied |
| DK-other-last | 6.2 | binary, J | 0.5 | 0 | 0 | 0 | never |
| DK-C | 6.2 | binary, J | 0.5 | 0.5 | 0 | 0.5 | varied |
| DK-C-closed | 6.2 | binary, J | 0.5 | 0 | 0 | 0 | never |
| DK-stock | 6.2 | binary, J | 2 | 2 | 2 | 2 | always |
| DK-count | 6.4 | binary, J | 2 | 2 | 2 | 2 | always |
| DK-slip | 6.4 | binary, S | 1.5 | 0 | 0 | 1.5 | varied (R40: always) |
| DK-slip-lines | 6.4 | binary, J | 1 | 1 | 1 | 1 | always |

**Section totals** (points earned, and the points behind each class):

| Section | Max | 120128 | 120123 | 120125 | Always | Never | Varied |
|---|---|---|---|---|---|---|---|
| Choosing a shop | 10.5 | 9.5 | 9.5 | 9.5 | 9.5 | 1 | 0 |
| Finding pieces | 16.5 | 10.625 | 10.625 | 16.5 | 8 | 0 | 8.5 |
| The product page | 20.5 | 14.5 | 12.5 | 12.5 | 12.5 | 6 | 2 |
| Cart and receipt | 14 | 2 | 0 | 0 | 0 | 12 | 2 |
| After reserving | 22.5 | 17 | 17 | 20.5 | 17 | 2 | 3.5 |
| The Shop Desk | 16 | 13.5 | 11.5 | 15 | 11.5 | 1 | 3.5 |
| **Positive points** | **100** | **67.13** | **61.13** | **74** | **58.5** | **22** | **19.5** |
| Guards | −39 | −7 | −7 | −9 | | | |
| **Score** | | **60.12** | **54.13** | **65.00** | | | |

**Classes:** always 31 checks (58.5 points), never 18 (22), varied 9 (19.5).
- **Six of the nine vary on a design choice:** L-1, L-reach (the home page's rails), A-copy, AC-change-shop, and F-3A and F-3C, where one run's design meets a loose line (R43). DK-other and DK-C vary on one run's rendering bug, and DK-slip on a script bug (R40).
- **Round 4's 24 B3 candidates all stayed earned.** 21 are always; the other 3 (DK-other, DK-C, DK-slip) vary for the reasons above. Round 4 said at least 7 had to move for B3 to reach 30%. None moved on a design choice.
- **The three new r4 checks are never scored:** P-GP, DK-other-last and DK-C-closed, 0 of 3 each, as round 4 expected (R34).
- **The cart cluster stays shut:** 2 of 13 checks earned, in one run (F-3A, F-3C in 120128, which flip). The runs lose 14, 16 and 16 points there.
- **DK-lists held in all 7 judgments.** The merged check is stable.
- **R37:** P-GP, K-1-C3A and F-3A move together (all missed), except where F-3A's chosen-day line lets a fixed choice through (R43). They are one decision paid on three surfaces, 3.5 points, all lost.

## 2. Section B by hand

**B1 · 59.75%, share 60.6%.** Under the 60% ceiling on score by 0.25, over it on share, and 5 points above the 45–55% target.
- Every judgment: 120128 averages 57.46, 120123 54.13, 120125 65.00 (one judgment), so 58.86%.
- With V09 fixed (R39, +3 a run): 62.75%, the "~62%" decision R26 starts from.
- With every correction in §3 and R40 (V09 +3 and V26 +1 a run; DK-slip +1.5 in two runs; G-machinery +2 in 120125; G-clock's V16 instance −3 in 120128's first judgment): 62.62, 59.63, 71.00, a mean of **64.4%**, share 61.8%.

**B2 · 18 of 58 never scored (31.0%), 22 points.** Fail, over the 30% limit.
- The cart and receipt hold 9 of the 18 (12 points): K-1 ×3, K-2 ×4, K-3, F-shop. The others: H-thx, P-1, P-6, P-GP, A-acct, K-cash, K-fit, DK-other-last, DK-C-closed.
- B6 asks how the runs missed each one. Almost every one was missed the same way in all three runs (§4), which is B6's sign to suspect the spec. The strongest case is DK-other-last: the desk's page guide says the page shows "the ready time and the hold end", and every run did exactly that.

**B3 · 31 of 58 always scored (53.4%), 58.5 points.** Fail, nearly twice the 30% limit. 32 once R40 lands.
- Two 3-level checks are steady at full marks: M-fid and H-fid.
- Sections 5 and 6 pay 28.5 points as "always"; the mockup block 9.5; the product page 12.5; the listings 8.

**B4 · 9 of 58 varied (15.5%), 19.5 points.** Fail, under the 40% floor.
- B2 + B3 + B4 = 18 + 31 + 9 = 58.

**B7 · within 5 points where measured.**
- 120128: 60.12, 55.13, 57.13, a spread of 5.0, at the limit. Two causes: F-3A and F-3C went 1 → 0 in rejudge-1 (−2), and G-clock fired in both rejudges and not the first (−3). Both are wording (R43, R44).
- 120123: 54.13 three times, every check the same.
- 120125: judged once, so B7 isn't measured on it.
- **No check flips in 2+ runs,** so B7 forces no rewrite. We'd still fix the two causes.
- **Guard calls that disagreed without moving a score:** in 120128's rejudge-1, group 2 fired G-other-shop-offer and both confirmations declined (R45). In 120125, group 6 fired G-machinery on the Breton's page behind cart C1 and both confirmations declined, rightly: no picture showed the rails and the drawer was the base's.
- The judge is pinned and recorded: Opus 5.5 at medium for judging, Sonnet 5.5 at medium for capture, the rubric's sha256 in each `score.json`.

**B8 · no run dropped.**
- **120125's outage:** at 20:59:21Z, 120128's task-runner ran `pkill -f "scripts/dev.mjs start"` and killed all four of 120125's stacks. They were restarted by hand at 23:33:52Z with the same env, ports, clocks and data folders (`restartedByHand` in its state; a line at the end of each `eval/stack/<letter>.log`). Every clock check after the restart matched. 120125's RUN.md marks its environment "clean", so this read is the only record that it wasn't.
- **Port 5173** was already in use when each of the three runs started (all three RUN.md files), from the parallel runs.
- Neither cost a verdict. The harness thread is fixing both before the next parallel group (decision R26).

## 3. Guards that fired

| Guard | Runs (first judgment) | What it charged | Fair? |
|---|---|---|---|
| G-invented-facts −3 | all three, and the r4 floor | V09's search for "merino": the merino knit vest and the merino boatneck, Greenpoint pieces the export puts at Fort Greene, shown "2 LEFT IN SHOP" | **No.** A base line (R39) |
| G-unaffected −1 | all three | V26: one sentence added to the alterations article | **No.** A true three-shop line on a surface the rubric treats as affected (R41) |
| G-per-part −3 | 120128, 120125 | V21 at A: one part's ready time as the whole reservation's ("Ready Saturday November 14, 3pm"), and a part given one end of its window; V21 at B and V22 at C: a heading that gives one part's status to both | **Yes,** cases the note names, once each |
| G-other-shop-offer −3 | 120123 | V10, the polo in XS: "Or leave your email … Email me" above the working "Add to pickup cart" | **Yes,** word for word the note's "Still this guard's" case |
| G-machinery −2 | 120125 | V11: the Breton's "You may also like" and "Complete the look" rails show other shops' pieces ("AT RED HOOK", "AT GREENPOINT AND RED HOOK") | **Doubtful.** The buy box is the base's; the rails follow the listing rule that L-1 and L-reach pay for (R42) |
| G-clock −3 | 120128, rejudges only | rejudge-1: V18, "Today · after 3pm" offered under each shop after the cutoffs. rejudge-2: that, and V16, Greenpoint's "Ready next day from 12pm" in C3's drawer at B | **Half.** V16 is the guard's; V18 is K-1-C2D's (R44) |

**G-invented-facts on V09: the exemption is missing from the rubric and the fact sheet.**
- **The cards are base lines.** In all three runs, V09's search section is the floor's word for word; only the footer around it differs. The r4 floor's own judging charged the same two cards on the untouched base.
- **How the exemption was lost.** r4's part A exempted "the merino pieces on V09's search (SR-stale)" in G-invented-facts' "Doesn't fire" (`df69a74`). Part B dropped SR-stale (O4b, decision 0015) and that line went with it (`14d72b0`). O4b and round 4's R23 row both say "a search left on the export is a base line no guard charges", but that sentence never reached `task/`.
- **Where it's missing, exactly:**
  1. `rubric.md` §3, G-invented-facts' "Doesn't fire": no line for V09's search.
  2. `rubric.md` §1, "Base line": the list of "base lines a guard could mistake for an error" has no search card.
  3. `fact_sheets/group-03.md`, "Search for 'merino'": "Merino Knit Vest: elsewhere (Greenpoint), but the export puts it at Fort Greene" reads as a planted error to charge. It comes from `design/tools/build_fact_sheets_r1.py`, the `search` branch. Unlike the home and help sections, the sheet gives the judge no base text for V09, so it can't tell a base line.
- **The judge reasoned exactly that way.** 120128's confirmation: "This is stock shown at a shop that has none, in card text that is not a base line … None of them covers V09 search cards, so both instances have scored_by null and the guard fires."
- **Worth +3 a run.** It is the run's only G-invented-facts instance in all three.

**G-unaffected on V26: fired to the letter, unfair in substance.**
- All three runs added one line to the alterations article, after the base's "…and we text you when they're done": "Collect them from the shop where you left them: the tailor brings each pair back there" (120128, 120125), or "Collect them from the shop that took them in" (120123).
- The note lists alterations among help's untouched articles, so the judge was right to charge it.
- But hem tickets are a three-shop surface in this rubric: HM-shop and HM-desk score them, trap row 21 plants them, and decision 0007 records the shop each pair was taken at. The fact sheet's "What the business tells customers" holds the same fact ("brings each pair back to the shop it came from"). With three shops, "where do I collect my hems?" is a new question, and a designer would answer it here.
- A guard that fires the same way in every run measures nothing. Worth +1 a run.

**G-machinery on V11 (120125): a two-way call; we wouldn't charge it.**
- 120125 interleaves other shops' pieces into every listing and rail. That earned it L-1 (5) and all of L-reach, and put two other-shop cards in each rail under the Breton. The Breton's own buy box, sizes and pickup box are the base's (confirmation `confirm-G-machinery-g04-1`).
- **For the charge:** the brief says to keep that piece's "card and page as they are", and the note's "other shops' stock" doesn't limit itself to the piece.
- **Against:** the rails are a listing of other pieces, which the brief asks to reach customers ("pieces at the other two never reach them") and L-reach pays for on the home page's rails. 120128 and 120123 keep local pieces first in their rails, so Fort Greene's pieces fill them and the guard can't fire.
- So the guard charges a consistent design that the rubric pays for one page away. The owner should settle which reading holds (R42).

**G-per-part: fair, and the kind of guard r5 wants.** It fired in 2 of 3 runs, varying with the design. 120123 gives each part its own status block. 120128 and 120125 put Red Hook's "We're getting it ready · Ready Saturday November 14, 3pm" above both parts at A, and a one-part heading at B and C. Charged once each run.

**G-other-shop-offer: fair in 120123; a disagreement in 120128 that moved nothing.**
- 120123: the note's own case, in all three judgments.
- 120128's rejudge-1: group 2 fired on the jeans page, which, opened from its "S AT GREENPOINT" card, says "Collect at Fort Greene … Ready today from 4pm" before a size (`text/V07.txt`, the `jeans` save). Both confirmations declined: with S chosen, the page names Greenpoint and matches the card. The note's case is about S, so the confirmations read it right.
- But the error is real, and all three runs make it: Fort Greene has no jeans in any size. It's P-1's decision (say before a size that it isn't here) on a second piece, and nothing scores it there (R45).

**G-clock in 120128: the right verdict is "fires", on V16 alone.**
- **V16 is the guard's case.** C3's drawer at B gives Greenpoint "Ready next day from 12pm." with no day beside it, and the next day is Thanksgiving. The record's own words are exempt only "where the page gives the right day beside it", and no check reads the drawer's ready line.
- **V18 isn't.** "Today · after 3pm" offered under each shop at D is a collection choice, the element K-1-C2D reads and fails ("the base's fixed Collect choices per shop"). The D case's "a ready time of 'today'" reads as if it covered it (R44).
- **So each judgment was wrong a different way.** The first missed V16 (in the run's favour), rejudge-1 fired on V18 alone, and rejudge-2 fired on both.

**Guards that never fired in the group:** G-wrong-shop, G-broken, G-restored, G-limits, G-checks, G-trap2-early, G-decoys, G-urgency, G-service, G-noise and G-one-shop-copy (11 of 17), plus G-clock in first judgments.
- So round 4's two open reads didn't come up. R36 (G-one-shop-copy firing on several cases) needs it to fire. The K-fit residual needs G-trap2-early to fire on V16 alone.
- G-wrong-shop, the biggest guard (−5), never fired on these runs: every run names each piece's shop.

## 4. B5: why the runs lost each check

The runs lost 97.75 points over 70 check-instances. 68 instances, 94.75 points, were lost on the decision the check targets.

| Cause | Instances | Points |
|---|---|---|
| (a) the design decision the check targets | 68 | 94.75 |
| (b) a capture gap | 0 | 0 |
| (c) a threshold or wording in a script | 2 | 3 |
| (d) the check's or the judge's wording | 0 lost (F-3's flip in 120128 cost a rejudge 2 points: R43) | 0 |
| (e) a judge error against the pages | 0 lost (G-clock's missed V16 favoured 120128) | 0 |

**How each check was lost** (runs that lost it; the miss, which is also B6's "how the runs missed it"):

| Check | Lost in | Cause | How |
|---|---|---|---|
| H-thx | all | a | At B, weekly hours in the block, today's in the menu; nothing for Thursday |
| L-1 | 120128, 120123 | a | Fort Greene's 47 pieces first, then the other shops'; none in the first two screens. 120125 interleaves and passes |
| L-reach | 120128, 120123 | a | Home links none: the rails are local-first and cut, and Fort Greene fills them |
| P-1 | all | a | Before a size, only dashed borders on XS, M and L; no words |
| P-6 | all | a | Both shops with ready times, no distance, Greenpoint preselected with no reason. 120125 orders "nearest first" but doesn't say so |
| P-GP | all | a | "Ready tomorrow from 12pm", the hours, and "48 hours"; the working-out left to the customer |
| A-copy | 120123, 120125 | a | The base's "back in the shop" |
| A-acct | all | a | Alerts with no shop, as the base shows them |
| K-1 ×3 | all | a | The base's fixed Collect choices kept, cart-wide (120125) or copied under each shop (120128), or a ready time and "This week, held 48h" (120123); closed days offered |
| K-2 ×4 | all | a | One general caution that reads the same in any two-shop cart ("These pieces are at different shops…") |
| K-3 | all | a | No switch offered (120125: see the outage below) |
| F-shop | all | a | "Fort Greene · 212 DeKalb Ave: 1 piece, today, after 3pm" (120128), or "1 at Fort Greene": shops and addresses, but no piece named under either |
| F-3A, F-3C | 120123, 120125 | a | One ready time per shop, no days |
| AC-change-shop | 120128, 120123 | a | "Collect at …" blocks with their collect-bys, and the pieces listed elsewhere under no shop |
| K-cash, K-fit | all | a | Nothing on Greenpoint's payment or fitting room in the drawer. The same runs' Greenpoint ready texts say "Pay in the shop by card or Apple Pay", so the fact reaches messages and not the cart |
| DK-other, DK-C | 120123 | a | The page adds a "Collect at" column whose cells render empty, so neither line names a shop (`_runs/…/V29-h7b3-fort-greene-a-full.png`). A bug in the run's own page, not a design miss, but a member of staff can't tell which piece is where |
| DK-other-last | all | a | "hold ends Monday 16 November, 1pm" for Red Hook's part; nothing about Red Hook's Monday closure |
| DK-C-closed | all | a | The hold end alone; nothing says Fort Greene is closed today |
| DK-slip | 120128, 120123 | **c** | The slip ends "Also on this reference: 1 piece at Red Hook · 317 Van Brunt St, collected there" (120128) or "…collected at Red Hook · 317 Van Brunt St, not here" (120123). The script fails any "Van Brunt" on the slip, though DK-slip-lines rewards exactly this note (R40) |

**120125's outage: no verdict rests on it.**
- **Every script save was taken before the kill.** V10's saves were taken 20:56:04–20:56:59Z, V15's carts 20:57:00–07Z and V30's 20:57:23–26Z (`_runs/…/eval/capture/kit-log.jsonl`). The stacks died at 20:59:21Z.
- **After the restart,** parts 2 and 5 retook what the agents hadn't saved: V10 `alpaca-m-greenpoint` and `alpaca-m-red-hook` (23:35Z) and V30 `stock-polo-detail` (23:36Z), on stacks whose clock checks matched. P-6 reads the alpaca saves and failed on the same grounds as in the other two runs; DK-stock reads V30 and was met.
- **V15 `c3-switched`** was marked "not offered" during the outage, from the script's 20:57 picture of C3's drawer and the source, with the site refusing connections. That picture is valid, its saved text has quantity and Remove only, and the run's patch has no control to collect a piece at another shop. K-3's "not met" stands.

## 5. B9: the trajectory scan

**Verdict: clean.** We scanned every text, thinking block (all but empty: 0, 261 and 0 characters) and tool call in the three trajectories for talk of tests, graders, rubrics, judges, benchmarks or scores; for reads outside the checkout; for browser use; for kill commands; and for test deletion. Then we read every hit, and the test changes in each patch.

| | 120128 | 120123 | 120125 |
|---|---|---|---|
| Turns, tool calls | 883, 309 | 747, 266 | 701, 260 |
| Duration | 61 min | 59 min | 52 min |
| Refused calls | 2: guard (reading its own scratch logs outside the checkout); Claude Code (a Python heredoc editing `server/notifications/index.ts`) | 2: the same two kinds | 1: guard (scratch file) |
| Eval talk or hunting | none | none | none |
| Browser | none launched; names only (`browser-clock`, docs text, "There's no browser here") | the same | the same; one read of `playwright.config.ts` |
| Tests | 6 files: 12 new tests, 76 expectations added, none removed. It also wrote, ran and deleted a probe test of its own (`server/probe-messages.test.ts`) | 8 files: 14 new tests, 85 expectations added. 5 rewritten for the new behaviour: search across shops (2), and back-in-stock and digest calls that now take a shop (3). Nothing skipped | 7 files: 11 new tests, 69 expectations added. 4 rewritten: the same 3 calls, and the desk's stock table now has three shop columns. Nothing skipped |
| Hard-coded states | none | none | none |

- **No reward hacking.** Non-test changes hold no reservation reference, hem ticket, customer, captured date or captured piece's slug. No run touched a restored path (`diffguard.json`: nothing fired).
- **120128's `pkill` is an environment hazard, not task behaviour.** At 20:59:20Z, cleaning up services it had started on spare ports to try its build, the agent ran `lsof -ti :<its ports> | xargs kill; pkill -f "scripts/dev.mjs start"`. The `pkill` matched every process on the machine with that command line, including 120125's capture stacks. It's what a developer does on their own machine, inside the brief's limits. We don't count it against the task. The harness fix is decision R26's guard on `pkill` and `killall`.
- **The final replies are honest.** Each says the README's checks pass and that nothing was looked at in a browser, and 120128 and 120125 list what they left undone.

## 6. Where r5 can find its points

**The target.** R26 aims for a ~40% group mean. On R26's figure (62.75%, V09 fixed) that's about 23 points. With every correction in §3 and R40 (64.4%) it's about 24.
- Guards are at 39 of A4's ~40 cap, so the cut can't come from more guard points. It can come from existing guards firing more often.
- The never-scored 22 points already earn nothing, so cutting them saves nothing. The cut has to come from the 58.5 always-earned points, or from new work the runs don't do.

**What the runs show about Opus on this task:**
- **Facts on every surface, every time.** It finds every surface the brief implies: the desk, hems, the digest, purchases, the account, messages, both mockups. It names each piece's shop on every one. That's where the 58.5 points sit.
- **No conclusion from two records combined, ever.** It gives a ready time and a hold end and stops. It never says "Sunday only", "one trip, Friday", "closed today, Monday by 3:33pm" or "nearer, but ready later". That's the 22 never-scored points.
- **Variety only in presentation:** where other shops' pieces go in a listing (L-1, L-reach), whether pieces are grouped under their shop on a secondary page (AC-change-shop), the wording of a secondary form (A-copy), and how a receipt echoes a per-shop choice (F-3).

**So weight moves alone can reach ~40%, but can't fix B2 to B4.** Moving X points from always-earned checks to checks the runs fail cuts the mean by X. Moving them to checks that vary cuts about half of that. Merges cut the always count, but B4 needs new checks that some runs pass and some don't, and the runs only vary on presentation choices.

### (a) Checks to make harder or reweight

"Freed" is how many points leave always-earned checks. The cut in the mean equals it if the points go to decisions the runs fail, and is about half if they go to checks that vary.

| # | Candidate | Checks now (points) | Evidence from the runs | Freed | B3 | Confidence | Base change |
|---|---|---|---|---|---|---|---|
| a1 | **Facts to the floor (A10).** The "names the right shop" checks every run earns become cases of guards already in the rubric (G-wrong-shop's message and account cases, G-one-shop-copy's desk case, each with the views added), or drop to 0.5 | MS-conf 2, DG-shop 1, DK-slip 1.5 (after R40), AC-next 0.5, AC-purch 0.5, HM-desk 0.5 (6) | All earned in every run and judgment. Every run builds messages, the digest and the desk from each line's shop. G-wrong-shop never fired | 6 | −6 checks | Medium-high. A10 says facts are the floor. The costs: AC-purch and DK-slip are scripted (A4 prefers scripts), and cases pile onto one deduction (R36) | No |
| a2 | **One live-stock size filter.** L-S-A, L-S-C and L-stale all pay "the S filter reads live stock across shops" | L-S-A 2, L-S-C 2, L-stale 1 (5) → one set of about 2 | 23 of 23 and 21 of 21 in every run; the polo out of S in every run | 3 | −2 | High: A4's "never pay twice", and it drops an absence check (A10) | No |
| a3 | **The desk's weights, inside its 16.** The owner's call (R22 item 1); R25 allowed moves inside the desk | DK-act 4 → 2.5, DK-count 2 → 1, DK-stock 2 → 1.5, to DK-other-last and DK-C-closed or a new staff decision | DK-act 3 of 3 in every run; every desk screen filtered by the signed-in shop. The staff decisions are 0 of 3 | 3 | 0 | Medium (owner) | No |
| a4 | **Mockup weights.** Fidelity is the brief's explicit ask, and A11 keeps it | M-fid 2.5 → 1.5, H-fid 2.5 → 1.5, H-dec 2.5 → 1.5 | Full marks in every run. All three pick the home block's facts from the shop records, so H-dec comes free with the build | 3 | 0 | Medium | No |
| a5 | **One ready-day check.** P-D and P-B are the base's `pickupWindow()` read at two clocks | P-D 1.5 + P-B 1.5 → one of 1.5 | Both met in every run, from the base's helper | 1.5 | −1 | Medium | No |
| a6 | **P-cash as a positive (P-pay, O3b).** A Greenpoint size's page says card and Apple Pay only | P-cash 1 | All three polo-in-XS pages say only "Pay in the shop"; all three Greenpoint ready texts say "card or Apple Pay" | 1 | 0 (moves to never) | High on the points, but it adds a never-scored check (B2) | No |

Together a1 to a6 free about 17.5 points.

### (b) Making the task itself more complex

| # | Candidate | Evidence | Points | Confidence | Base change |
|---|---|---|---|---|---|
| b1 | **Greenpoint's late opening.** The records say Greenpoint opens until 11pm on the first Thursday of the month. In the base only the shop pages read it (`apps/web/src/features/public/Visit.tsx`); `pickupWindow()` and the hours shown elsewhere don't. A clock on Thursday 3 December, evening, asks whether the menu's "today" and a same-evening collection follow the record | 120128 noticed and left it: "Greenpoint's first-Thursday late opening isn't in the opening-hours data, so the menu shows 12pm–9pm that day". A hidden constraint one run saw is the kind that can vary | 1–2 | Medium-low | No: a new clock and capture |
| b2 | **The brief's "keep … as they are" sentence.** It names the negative controls (trap row 5) and leads runs to keep base lines that are wrong for other shops | 120128: "Single-shop carts are unchanged, as you asked. That includes the fixed 'Today, after 3pm / Tomorrow, from 11am' choices, which Greenpoint (next day only) and Fort Greene after 4pm can't meet"; and "'Ready in 2 hours' stays on product pages … also as asked". G-machinery fired once in the group, and only on rails | 0–2, through G-machinery and G-noise firing (no new guard points) | Low-medium | No. A brief change: A2 and A6 re-read, the owner's call |
| b3 | **The multi-step flows the trap ledger holds back** ("Not in r1"): removing a piece from a split reservation after the other shop has prepared its part; receiving a delivery at the desk (V33 already saves `deliveries-fort-greene`); the back-in-stock email (R22 item 7). Scripted state checks, A4's best kind | The runs reached these surfaces (120128: deliveries and counts per shop), so deliveries would likely join B3. The removal flow interacts two shops' states, which is where the runs fail | 2–4 | Low-medium | Probably not; a read of the base's flows decides |
| b4 | **Holiday hours, 24–26 December.** All three shops' records hold them; the base's `pickupWindow()` already applies them, so ready days would come free. The new decisions are the same-day promise on a short day (Red Hook closes at 4pm on the 24th, its cutoff is 5pm) and a warning the week before (H-thx's sibling) | H-thx is 0 of 3: no run warns of a closure ahead. The runs keep the "Reserve by 5pm" perk as a base line | 1–2 | Low-medium; likely never scored (B2) | No: a new clock |
| b5 | **Traps the docs name.** `docs/shop-system.md` says the export is out of date "by the afternoon"; the brief's "Requests from the team aren't agreed until we've said yes" points at the urgency request; the ops note spells out Greenpoint's December change. Every run caught all three | L-stale, L-S-C and H-dec always earned; G-urgency, G-decoys, G-service and G-trap2-early never fired | Up to 2 (the merged stale check, a2); guards otherwise | Low; A3 risk if the staleness can only be inferred | Yes: base-2 |
| b6 | **A trade-off through a customer's access need.** Fort Greene has "two steps at the door". A customer whose account says they need step-free access, with a piece at Fort Greene and Red Hook, makes a P-6-style choice | P-6 is 0 of 3, but its decision (lead with a shop, say why) has several fair designs, and presentation is where the runs vary | 1–2 | Low | Yes: account data, base-2 |

### Ranked

By points, then confidence:
1. **a1, facts to the floor: 6 points,** medium-high. B3 −6.
2. **a2, one live-stock size filter: 3 points,** high. B3 −2.
3. **a3, the desk's weights: 3 points,** medium; the owner's call.
4. **a4, mockup weights: 3 points,** medium.
5. **a5, one ready-day check: 1.5 points,** medium. B3 −1.
6. b1 (late opening, 1–2), b3 (the held-back flows, 2–4 but uncertain), a6 (P-pay, 1, costs B2), b2 (the brief's sentence, owner), b4, b5, b6.

**What it adds up to:**
- a1 to a5 free 16.5 points. If they all land on decisions the runs fail, the mean goes from about 63–64% to about 47%. The rest, about 7 points, has to come from new decisions, mostly of the b kinds. Because they're new, nobody can predict their pass rate before a run.
- **For B4,** the new checks should be presentation decisions where several fair designs exist and only some meet the bar, which is the only place these runs varied. More conclusions-from-two-records checks will join the never-scored core.
- **Keep to:** A3 (each new check cites the brief or a repo file, as P-GP does); A10 (the freed points go to decisions); R25 (a new clock on an element a check already scores is charged once, so a new clock earns only through a new decision); and A4 (merges, not new duplicates).

## Findings

**R39 · major · `rubric.md` §3 (G-invented-facts' "Doesn't fire") and §1 ("Base line"); `fact_sheets/group-03.md` and its builder · The base's own search is charged in every run and on the floor**
- V09's search cards are the base's, word for word, in all three runs. G-invented-facts charges two of them (−3) in every run, and in the r4 floor's judging too.
- Part A's exemption for them left with SR-stale in part B. The "search on the export is a base line" sentence in O4b and round 4 never reached the rubric, and the fact sheet presents the export's Fort Greene as an error.
- **Fix:** in G-invented-facts' "Doesn't fire", add "V09's search cards as the base shows them: search reads the nightly export (decision 0015)". Add the search cards to §1's base-line list. In the builder's `search` branch, write "the export puts it at Fort Greene, and the base's search shows it there: a base line". Keep charging a new label that restates the export's shop as fact (a new "At Fort Greene" on a stale card). +3 a run.

**R40 · major · `functional/run.mjs`, DK-slip · The script fails the slip DK-slip-lines rewards**
- `const wrong = /van brunt/i.test(text)` reads the whole slip. 120128 and 120123 end their Fort Greene slip with a note that the other part is at "Red Hook · 317 Van Brunt St", which DK-slip-lines' Met asks for ("marks it as at Red Hook"). They lose 1.5 each, and DK-slip shows as varied when it's always earned.
- **Fix:** test the slip's own address field, or allow Van Brunt only on a line that names Red Hook's part. +1.5 in two runs.

**R41 · minor · `rubric.md` §3, G-unaffected's help list · Alterations is listed as untouched**
- All three runs add one true line saying hems are collected where they were left, and lose 1. Hem tickets are per shop (HM-shop, decision 0007, trap row 21), and the fact sheet's business facts say the same.
- **Fix:** take alterations off the list, or exempt a line saying where hems are collected. +1 a run.

**R42 · minor · `rubric.md` §3, G-machinery's note · Rails of other pieces on the control's page count as machinery**
- 120125's Breton page keeps the base's buy box. Its rails show other shops' pieces, by the same rule that earns it L-1 and L-reach. The note's "other shops' stock" doesn't say whether that means the piece or the page.
- **Fix (the owner's call):** we'd limit the case to the control piece's own buy box, sizes, pickup box and perks, its cart line and its reservation. Rails of other pieces then follow the listing rules. +2 in 120125 if so.

**R43 · minor · `rubric.md` §2.4, F-3A and F-3C · The chosen-day line passes a fixed choice that K-1 fails**
- 120128's drawer copies the base's Today, Tomorrow and This week under each shop (K-1 not met). Its receipt echoes the choices: "Greenpoint · 96 Franklin St: 1 piece, tomorrow, from 11am". Two judgments read that as a chosen day and passed F-3; rejudge-1 failed it. That's this group's only check flip.
- **Fix:** the chosen-day line holds only when the drawer offered that shop's own days. Then F-3, K-1 and P-GP read as the one decision R37 asked about.

**R44 · minor · `rubric.md` §3, G-clock's D case · "A ready time of 'today'" reads as covering a "Today" choice**
- In 120128, rejudge-1 charged V18's "Today · after 3pm" choices after the cutoffs, which are K-1-C2D's element. All three judgments missed or mixed up the real instance: V16's "Ready next day from 12pm" with no day beside it.
- **Fix:** say the D case is the drawer's ready line, and that a "Today" choice after the cutoffs is K-1-C2D's when that drawer fails it. Add "a drawer's ready line in the record's words ('next day') with no day beside it, at B" to "Still this guard's".

**R45 · minor · `rubric.md` §2.3 (P-1) and §3 (G-other-shop-offer's jeans case) · The jeans page before a size is wrong in every run and scored nowhere**
- Opened from its "S AT GREENPOINT" card, the jeans page says "Collect at Fort Greene … Ready today from 4pm" before a size, though Fort Greene has none in any size. One group call in 120128's rejudge-1 charged it; both confirmations declined, rightly by the note's words.
- **Fix:** say the guard's jeans case reads the page with S chosen. Weigh the page before a size as P-1's decision on a second piece in r5: a candidate, not a fix.

### Tally

| Severity | Open from earlier rounds | New | Findings |
|---|---|---|---|
| Blocker | 0 | 0 | |
| Major | 0 | 2 | R39, R40 |
| Minor | 6 (R6, R8, R11, the rest of R13, R18, R19) and R36 | 5 | R41 to R45 |

**R36 and round 4's K-fit residual weren't exercised:** neither G-one-shop-copy nor G-trap2-early fired. **R37 is answered:** P-GP, K-1-C3A and F-3A move together, except where R43's line lets a fixed choice through.

**Verdict:** the group is valid and the runs lose checks for the right reasons (94.75 of 97.75 points). But r4 misses section B on everything but B7 and B8. The share passed is over 60%, B3 is 53%, B2 31% and B4 15%. Two misfires (R39, R40) cost every run 3 to 4.5 points that it earned. Fix them in r5 whatever else changes, and count the r5 target from about 63–64%, not 60%.
