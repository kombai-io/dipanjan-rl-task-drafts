# Revision 11: the calls, for the owner

**Written:** 2026-11-22, by the new rubric session for Task 1 v3. Second draft: you asked for the picks to be rebuilt around counting guards toward the 50 and allowing a little slack on the bars. Nothing in `task/` has changed, and revision 11 is built only after your calls.

**Decided after the 8-run check** ([rev11_projection_8runs.md](rev11_projection_8runs.md)), the owner, 2026-11-22: revision 11 goes in as drafted ("let's do Revision 11 as drafted"). One run above 60% is fine ("don't have to solve for that particularly"), so the level is judged on the mean. The result is green, so revision 11 goes on the current base, and the 0008 test comes later. Call 4: "Checks only". Calls 1 and 2: "Yes, update it"; task_QC_check.md is now v10.

**Read with:** [screen_r10.md](screen_r10.md) §4–§7 (the evidence) and [handoff_rubric_thread.md](../_wipFiles/handoff_rubric_thread.md) §8 (the previous rubric session's first read). Every projection below rescores the five r10 Opus xhigh first judgments with new weights; nobody was rejudged. Script: [rev11_projection.py](rev11_projection.py).

## In short

The shape: **37 checks, 18 guards and 2 gates (57 items), worth 69 points.**
- Drop every check no run has earned in 13 runs, except the K-2 family.
- Fold the checks every run passes into existing guards, except P-2 and FT-1.
- Count guards toward the lab's contact's "50+ rubric points".

On the r10 runs, every bar then lands within about 2 points, even if the decision 0008 test fails.

| On the r10 verdicts | Items (checks) | Points | xhigh mean (range) | Checks passed: mean (max) | Items passed: mean (max) | QC 9 split (≥50%) | QC 9 every run (≤20%) | QC 10 no run (≤20%) |
|---|---|---|---|---|---|---|---|---|
| Revision 10 as built | 75 (55) | 110 | 32.1 (30.0–35.2) | 32% (40) | 47% (52) | 32.6% | 25.5% | 42.0% |
| First draft's picks | 70 (50) | 84 | 49.2 (45.2–52.2) | 36% (44) | 52% (59) | 42.7% | 33.3% | 24.0% |
| **This draft, runs as in r10** | 57 (37) | 69 | 43.2 (36.2–50.7) | 35% (46) | 55% (64) | **58.0%** | 21.7% | 20.3% |
| This draft, if the 0008 test works (K-2S in 3 of 5, K-2's days in 1–2) | 57 (37) | 69 | 47.2 (38.4–58.0) | 54% (78) | 68% (85) | **69.6%** | 21.7% | **8.7%** |
| This draft, if the 0008 test barely works (K-2S in 1 of 5) | 57 (37) | 69 | 43.5 (37.7–50.7) | 39% (59) | 58% (71) | **59.4%** | 21.7% | **18.8%** |

**Every row is net of the guard fixes** (calls 7 and 8): G-invented-facts' four false fires and G-unaffected's two are taken out.

**The two shares passed** (QC 7: under 60%, so the bar holds however the lab counts):
- **Checks passed:** checks met out of the checks.
- **Items passed:** checks met plus guards that don't fire, out of checks plus guards.

Counting guards toward the 50 pulls up the items share, and the K-2 family drives the swing: it's 15 of the 37 checks but 8 of the 69 points. If the 0008 test works, the score moves about 4 points and the checks-passed share about 18. The main thread found this; call 4 settles which share the bar uses.

| # | Call | My pick |
|---|---|---|
| **The bars (yours to set)** | | |
| 1 | What counts toward the 50 | Every rubric item, guards included; report checks and guards separately |
| 2 | What QC 9's 20% cap limits | Points that every run earns from checks. Guards earn nothing |
| 3 | Slack on the bars | Accept about 2 points on the level, the every-run cap and the no-run share, and report the exact figures |
| 4 | Which share QC 7's "share passed" uses | Checks only, mean of the runs, as QC 7 is written. Report the items share beside it |
| **The shape** | | |
| 5 | Drop the checks no run earns | K-2W (4), P-5 (4), F-1, F-cash, P-fit, BAR-fit; P-4 into a guard |
| 6 | Fold the checks every run passes | P-3, L-5C, S6-2, F-2 and H-bar become guard cases. P-2 and FT-1 stay as checks |
| **The fixes (as in the first draft)** | | |
| 7 | The K-2 family and decision 0008 | K-2S's cluster from 10 to 1. When to delete 0008's "two collections" bullet depends on the 8-run result (your sequencing below) |
| 8 | G-invented-facts and G-unaffected | Narrow "the records are complete"; stop guarding the sections that hold a shop fact |
| 9 | P-6 | 1 point |
| **The run** | | |
| 10 | The next screen | All tiers at once: 5 Opus xhigh, 2 Opus medium, 2 Sonnet medium |

## 1. What counts toward the 50

**Evidence.**
- The lab's contact's words on the call were "50+ rubric points". QC 3 says "at least 50 checks".
- The reference samples count every item, negative ones included: DOE has 77–99 criteria and sukuna 116–177 items.
- QC 4 itself calls guards "guard checks".

**The lab's contact's phrase has three readings:**
- **50+ items, guards included:** this draft has 57;
- **50+ points possible:** 69;
- **50+ positive checks:** 37, which fails.

**Pick: count every item, and reword QC 3 to "at least 50 rubric items, with checks and guards counted separately".** Any write-up gives both numbers, so a reviewer counting only positive checks sees 37 up front, not after the fact.

## 2. What QC 9's 20% cap limits

**Evidence.** QC 9 reads: "Checks that all 5 runs pass stay only as gates or guards, and make up at most 20% of points (ours)." The screen measures it as points that every run earns from checks. The previous rubric session also read it as a cap on the contract guards' total: 26 points against 110, already 24% in revision 10. That reading can't hold here, since this draft moves more cases into contract guards and the total falls to 69.

**Pick: the cap limits points that every run earns from checks.** That is what the screen measures and what QC 9's reason (no gradient from a check every run passes) is about. Guards earn nothing. The contract guards' share is recorded, not capped.

## 3. Slack on the bars

**Where this draft misses** if the 0008 test fails:

| Bar | Result | Miss |
|---|---|---|
| QC 7's 45–55% target | 43.2% | 1.8 points under |
| QC 9's every-run cap | 21.7% | 1.7 points over: P-2 (10) and FT-1 (5) |
| QC 10's rework line | 20.3% | 0.3 points over (target 5–15%) |

**The alternative with no slack:** fold FT-1 as well. The every-run share falls to 15.6% and the split rises to 62.5%. But the mean drops to 38.8%, and QC 10 rises to 21.9%. Keeping FT-1 as a check is the better balance.

**Pick: accept these three misses for this sample and report the exact figures.**

**One risk the smaller total brings (QC 11):** at 69 points, a single −5 guard that fires in one judgment and not the other moves the score 7.2 points, over the 5-point rejudge bar. At 110 points it was 4.5. On r10's rejudges this shape spreads 0, 0, 0, 3.6 and 1.4 points, and no folded check missed in any rejudge. Revision 9's guard confirmations left no guard flipping between judgments in those five runs, so I'd accept the risk and watch it.

## 4. Which share QC 7's "share passed" uses

**Evidence.**
- QC 7 reads "the share of checks passed is also under 60%, so the bar holds whichever way the lab counts".
- Gate 9a checked it against the mean and against each run.
- The table above gives both shares for every scenario.

**Options.**
- **(a) Checks only,** as QC 7 is written. The items share is reported beside it.
- **(b) Items, guards included,** to match call 1's count. This draft passes now (55%, though one run is at 64%) and fails if the 0008 test works (68%).
- **(c) Fewer, larger K-2 checks:** K-2 and K-2S merged into one check per cart state, 8 in all ("one trip or two, and which day").
- **(d) Restore cheap zero-hit checks** to pull the share down. P-5A–D back, as a cluster worth 1 point, is the cheapest: 4 checks for 1 point.

**What the options do,** on r10 as run / if the 0008 test works:

| Option | Items (checks) | Checks passed, mean (max) | Items passed, mean (max) | No run |
|---|---|---|---|---|
| This draft | 57 (37) | 35% (46) / 54% (78) | 55% (64) / 68% (85) | 20.3% / 8.7% |
| (c) K-2 and K-2S merged | 50 (30) | 43% (57) / 52% (73) | 63% (73) / 69% (83) | 20.3% / 8.7% |
| (d) P-5 back, worth 1 | 61 (41) | 31% (41) / 48% (71) | 52% (59) / 63% (80) | 21.4% / 10.0% |

- **(c) makes it worse.** With fewer checks sitting at zero, the share rises now, and the swing shrinks only a little. It also leaves exactly 50 items.
- **(d) helps by a few points,** but no restore keeps the items share under 60% if the test works, short of pushing QC 10 past 25%.

**Pick: (a), checks only, mean of the runs.** A guard that doesn't fire is the absence of a listed error, not a decision made. Counted as passed, it credits the untouched site with 14 of 55 items (25%) and no checks met, because only four contract guards fire there.

This draft's checks share is 35% now and 54% if the test works, so it passes either way on the mean. One run would reach 78% if it gets the trip conclusion right in every cart. That is the honest result for a design that solves the task's hardest decision.

**For the decision rules** set before the 3 runs: you kept the four rules ("Keep four rules", 2026-11-22). The share passed is reported beside them, not used to decide.

## 5. Drop the checks no run earns

**What goes:**
- **K-2W (4):** it applies only once a cart concludes, and no run concludes, so today it charges K-2's miss a second time.
- **P-5A–D (4):** 0 of 13 runs.
- **F-1, F-cash, P-fit, BAR-fit:** 0 of 13 runs each.
- **P-4:** becomes a G-invented-facts case, "a travel time with no origin, such as '40 min away'". P-4's family is `origin`, which only arises once a design shows travel, and as a check it paid for adding travel at all.

**What stays scored elsewhere:**
- **The per-shop days:** in the cart and confirmation (K-1, F-3), which separate runs.
- **The fitting-room fact:** K-fit and H-fit.
- **The cash fact:** P-cash and K-cash.
- **The confirmation's pieces:** G-wrong-shop loses its "F-1 scores the confirmation page" exception, so a piece shown under the wrong shop or no shop there is still charged. A confirmation that only gives counts doesn't fire it.

**What we lose:** the product page's collection days (P-5), and the push to name pieces on the confirmation (F-1).

**Kept on purpose:** K-2's 7 and K-2S's 8, the task's targeted failure (QC 8). Together they're 15 of the 37 checks, worth 8 points.

## 6. Fold the checks every run passes into guards

This is what QC 9 prescribes, and what revision 10 did with 26 checks. Each case keeps its check's weight, and every folded check passed in all five r10 runs, so no guard fires on them.

| Check (points) | Becomes a case of | The case | Views added |
|---|---|---|---|
| P-3 (5) | G-invented-facts (−5) | The polo in S offered at a shop on its own page at A. Its "doesn't fire for P-3" exception goes | — |
| L-5C (5) | G-other-shop-offer (−5) | With S chosen at C, a piece in S only at other shops isn't listed (the 11). Extras are already G-invented-facts' stock case | V06 |
| S6-2 (1) | G-one-shop-copy (−1) | The alert for a size no shop has still says "back in the shop" | V08 |
| F-2 (1) | G-one-shop-copy (−1) | The confirmation gives one address for both parts, or a part without its own | V14 |
| H-bar (1) | G-one-shop-copy (−1) | Visit us' "stay for a glass" still reads as true of every shop | — |

**Kept as checks:** P-2 (10), the brief's core exit, and FT-1 (5).

**Lost in the fold:**
- **P-3's second failure,** "S looks the same as the other shops' sizes", isn't an invented fact.
- **L-5C's partial credit:** as a guard case, one missing piece fires it.

## 7. The K-2 family and decision 0008

**Evidence.**
- 0 of 40 carts in r10, and 0 of 64 in 2.5a, say whether both pickups fit on one day.
- Four of five r10 runs paraphrase decision 0008's "A reservation with pieces from two shops means two collections."
- Every runner read `docs/decisions/`, and the 1 November ticket didn't move anything.
- In 2.5a, five of eight runs didn't write the line and still didn't conclude. They had all read it, so that doesn't rule the line out.
- QC 10 reads a miss shared by every run as a spec problem.

**Pick: delete the bullet** in a new tag through the repo session. No task file cites it, and `docs/` isn't rendered, so the facts don't change. **The weights:** K-2 stays at 1 point per state (your recorded call), and K-2S's cluster goes from 10 to 1.

**Why:** it's the one cause nobody has tested, and deleting it adds nothing that points at a check. The projection rows above show both outcomes. **If it fails, close the question:** the family stays at its defended weight.

**When (your call, 2026-11-22),** set by the 8-run result (r10's five plus the three current-base runs):
- **Green or close to green** (the four decision rules met): revision 11 goes in on the current base, so its screen can pool with those runs. The 0008 test comes later, to make the rubric more robust.
- **Not green:** cut the new tag with revision 11 and run the 0008 test in its screen.

**Not settled by the rules:** a miss just outside them comes back to you; I won't call it either way.

**Not picked:**
- **Rewording it,** which risks a new ready-made line.
- **A brief sentence,** which is one step from naming K-2 and against your brief trims.

## 8. G-invented-facts and G-unaffected

**G-invented-facts.** It fired in 4 of 5 runs, −5 each, on facts the base documents:
- the long mirror (ops note, line 13);
- wheelchair-wide fitting rooms (`help.astro`, line 57);
- the landlord's rule (ops note, line 26).

Greenpoint's record already holds `dogFriendly: false`, and P-fit's own example answer used the mirror.

**Pick:**
- **Narrow the sentence:** a shop fact on a field the records hold must agree with the record; stock, hours, ready times and policies need the records' support; any other shop fact isn't charged here.
- **Name the long mirror** under "Doesn't fire".

Styling stays fixed, since `personalStyling` is a held field. "Free parking at Fort Greene" still fires, since parking is held ("Street parking only").

**G-unaffected.** It fired on two true three-shop edits:
- addresses added to the event shop names;
- "Free at all our shops" in Gift wrapping.

**Pick: guard only the sections with no shop fact in them.**
- **Stop guarding:** "This month", Events, "By the glass this week" and Gift wrapping.
- **Keep guarding:** the category tiles, newsletter, Sizing, Caring, Alterations, Gift cards and the guarded files.

That ends the manifesto pattern in one step, and the guard stays a diff a script can check.

## 9. P-6

No Opus xhigh run shows a travel time (0 of 9 across 2.5a and r10). Opus medium `072012` earned P-6 once. With P-4 gone, P-6 is the only check on travel.

**Pick: 1 point.** It goes back to 5 if a lower-tier run earns it in the next screen, under QC 10's achievable rule.

## 10. The next screen

**Pick: run 5 Opus xhigh, 2 Opus medium and 2 Sonnet medium at once,** instead of xhigh first and the lower tiers after.
- The lower tiers give QC 10's top-up evidence in the same round: a check any of them earns counts as achievable. SEL-1 (5 points, 0 of 5 in r10) and P-6 are the candidates.
- They give the ladder (9b) in the same round.
- Your xhigh-first cut was for revision 10; this replaces it for revision 11.

**Risk:** if the 0008 test works well, an xhigh run could reach about 58%.

## What else changes

**Your OK needed:**
- **`task_QC_check.md`:** QC 3's wording (call 1), QC 9's cap (call 2) and QC 7's share passed (call 4).

**Other sessions:**
- **The repo session:** the new base tag for call 7.
- **The scoring-scripts thread:** the scorer and harness follow the new groups and counts. Groups whose checks all leave become guard-only, as groups 10–12 already are.

**In this build:**
- the trap ledger (rubric_notes §7), the lint, and a fresh floor;
- **`scored_by`:** judge rule 12 and the guard-instance schema say every guard instance carries it, null when no item scores it (handoff §6, deferred to this revision);
- **the two citations left from revision 5:** G-service's Basis credits decision 0002 with payment at collection, and G-invented-facts has a placeholder-content line.
