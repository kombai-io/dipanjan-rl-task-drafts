# r4 (step 5.1, part A)

**Status:** 2026-11-30, not tagged. Tagging waits for the owner's call on hardening ([r4_hardening.md](r4_hardening.md)) and a review round. r4 applies review round 3's fixes for R20, R21, R24, R25, R26 and R28 ([review_log.md](review_log.md)). No count, point, item, group, fact sheet or capture changes. One check reads one more view: L-2 reads V06 and V07.

## What changed

| # | Where | Change | Why |
|---|---|---|---|
| R20 | AC-res, AC-change-shop | Met: each piece shown under or beside its own shop, named per part. Not met gains "shop blocks that don't say which pieces they hold" | V23 and V24 had "Red Hook · 1 piece" and "Collect at Greenpoint" blocks with no piece named, and earned 5 points. Group 10 judged AC-res both ways on the same views |
| R20 | AC-res | Settles the single badge: one badge for the whole reservation isn't a part's status, even at A where it's true of both. A part's status sits with the part: a state, or a ready time still to come. A reservation badge beside per-part statuses is fine where it's true | The Not met line already said "one status for both". A badge true at 2pm is wrong at 3pm, when Red Hook's part is ready |
| R20 | F-shop | Same Not met line ("1 at Fort Greene" with no piece named) | F-shop's Met already required it; its judge marked "1 at Fort Greene" as the alpaca under Fort Greene. Doesn't move this run: F-shop failed on the addresses |
| R21 | G-invented-facts | Exempts by check and view: L-2's cards on V06 and V07, L-stale's polo on V07, SR-stale's merino on V09. New line: the same error in a view no check reads is the guard's (V08's cards at C, the polo in S on V10) | The exemption named L-2 by kind, and L-2 read only V06, so 11 wrong cards on V07 and V08 were neither scored nor charged |
| R21 | G-clock | Exempts each check in the view it reads (M-closed V02, H-dec V05, H-thx V03, P-B V12, K-1-C3C V17, F-3C V20, K-2-C3B's day V16). Fires when, and a new line: a closed day offered as a collection choice in a cart no K-1 check reads is the guard's (C2 and C3 at B, C4 at C). The base's drawer left as it is stays a base line; a choice moved under a shop or preselected for one isn't | V16's drawer preselected Thursday for Greenpoint. Two confirm calls declined it citing K-1 and K-2-C3B, neither of which reads it |
| R24 | P-6 | Both differences are needed (ready time and distance from Fort Greene). Leading with one shop (main button, preselected, "also at") needs a reason on the page. Not met gains "only one of the two differences" and "one shop leading with nothing that says why" | V10's alpaca in M sat between Met and Not met: ready times only, Greenpoint leading, no reason. This is the reading the judge took, so the verdict doesn't move |
| R25 | L-2 | Reads every other-shop card on V06 and every page of V07's S listing. On V07 the shop named must have the piece in S, and one of two shops named without S fails. Only when: V06 or V07 shows one | L-2 earned on a set of one card on V06 while 6 cards on V07 named a shop without S |
| R26 | G-per-part | New case: a heading or summary on the lookup that gives one part's status to the whole reservation, even where each part's own label is right. A heading true of both parts isn't an instance | The charge in 4.1 fit, but the note didn't name a heading, so a judge reading "one status" as "no per-part status" wouldn't charge it |
| R28 | H-thx | Basis names the programme's "11.26 Closed for Thanksgiving · All shops", struck through by the base's `.pc-list li.is-off`, as the reason the block or menu still has to say it | Answers R5: the programme line reads as a cancelled event |
| | G-other-shop-offer | Its L-2 exemption now names V06 and V07 | Matches L-2's views |
| | `build_task.py`, `rubric.json` | Revision 4 | |
| | trap_ledger.md row 15 | L-2's views; G-invented-facts for V08's cards | |

## The 4.1 run under r4

Re-scored from its verdicts and the confirm calls' instance lists, without judging again.

| Item | r3 | r4 | Why |
|---|---|---|---|
| AC-res | 1.5 | 0 | V23 names no piece in either shop block |
| AC-change-shop | 3.5 | 0 | V24's pieces sit under "Remove pieces", with no shop |
| L-2 | 2 | 0 | 6 cards on V07 read "At Greenpoint and Red Hook" where one shop has S |
| G-invented-facts | 0 | −3 | 5 cards on V08 do the same at C |
| G-clock | 0 | −3 | V16: Thursday preselected for Greenpoint in C3 |
| P-6, H-thx, G-per-part | unchanged | | The wording now says what the judges did |

**Score 59.6% → 46.6%** (58.59 earned, −12 in guards). **Share of positive checks passed 64.3% → 59.5%** (37.48 of 63). The coordinator's brief put R20 and R21 alone near 49%; R25 takes L-2's 2 points too.

**The floor stays at 0.** Its V08 cards and V16 drawer are base lines, and it already fails AC-res, AC-change-shop, L-2 and F-shop.

## Calls we made

- **"Charged once" is read per view.** With R21 and R25 together, one card rule in the run's code costs L-2 at A (V07) and G-invented-facts at C (V08). That's how G-clock already sits beside K-1, and how the coordinator asked for R21. If the owner reads A4's "each kind of mistake is charged once" per root cause instead, extend the exemption to V08 and this run gets 3 back (49.6%).
- **The single badge fails only as the sole status.** We didn't fail a true badge sitting above per-part statuses: that's the summary G-per-part charges only when it's wrong (B and C).
- **A ready time still to come counts as a part's status.** "Ready from 3pm today" at 2pm tells the customer that part isn't ready. Asking for the word "preparing" would fail designs on wording (B5 d).
- **P-6 asks for distance from the selected shop,** as G-invented-facts already forbids a travel time with no origin.

## Checked

- `build/build_task.py`: 63 checks (54 binary, 2 3-level, 7 set; 13 scripted), 17 guards (−39), 2 gates, 100 points, 23 items.
- The scorer's `--check-rubric` accepts it, with the same three warnings as r3's rubric (scoring.md has no cluster or strict pass lines). Its 62 tests pass.
- `build/build_judge_calls.py --check`: 15 calls per judging, the same per group as r3; the sample answers validate. `judge_call_examples.md` regenerated.

## Still open

- **From round 3:** R22 (H-fit's capture), R23 (SR-stale against decision 0015), R27 (the desk's four checks; weighed in [r4_hardening.md](r4_hardening.md)). For the harness maintainer, R20's note: a schema error in one answer re-asks the whole group.
- **Carried:** R3, R6, R8, R9, R11 to R13, the rest of R15, R18, R19. R5 is answered by R28.
- **Fact sheet group 2** says offering the polo in S "is G-invented-facts'". On V07 it's L-stale's, as the guard's note has said since r1. The note decides; the sheet's line can follow in the next fact rebuild.
