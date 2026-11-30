# r4 (step 5.1, part A)

**Status:** 2026-11-30, not tagged. A fresh reviewer reads r4's diff first; the coordinator says when to tag. r4 is two parts:
- **Part A:** review round 3's fixes for R20, R21, R24, R25, R26 and R28 ([review_log.md](review_log.md)). No count, point, item, group, fact sheet or capture change.
- **Part B (below, "The owner's call"):** the hardening package from [r4_hardening.md](r4_hardening.md), with "charged once" read per root cause. 58 checks, 100 points, 20 items. No capture, view or base change.

Part A's sections are kept as written. Where part B changes them, part B says so.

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

## The 4.1 run under part A (per view; superseded by part B)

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

- **"Charged once" was read per view in part A.** With R21 and R25 together, one card rule in the run's code cost L-2 at A (V07) and G-invented-facts at C (V08). The owner has since read it per root cause; part B applies that everywhere.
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

## The owner's call (part B)

**Decision, 2026-11-30:** "Package, charge once." The owner's words, as the coordinator relayed them on 30 November 2026. It means:
- the recommended package from [r4_hardening.md](r4_hardening.md): O1a, O1b, O1c, O1d, O2a, O3a (M-fid and H-fid at 2.5 each), O3c and O4a to O4e, with O2a's change to the functional script. O1b's two new desk checks are approved with it, and the desk stays at 16 points. O3b (P-pay), O1e and O5 are held back;
- "charged once" read per root cause (QUALITY.md A4, "each kind of mistake is charged once"): one defect in the agent's code is charged once, even where it shows in several views or clocks.

### The package as applied

| Option | Change | Points |
|---|---|---|
| O1a | DK-queue, DK-rail, DK-picklist, DK-day → DK-lists (J, V27 and V31, A) | 4 × 0.5 → 2.5, with O1d's 0.5 |
| O1b | New DK-other-last (V29 at A: Red Hook's last chance, Sunday 6pm) and DK-C-closed (V29 at C: Fort Greene closed today, Monday by 3:33pm) | 0.5 each; DK-other 2 → 1.5, DK-C 1 → 0.5 |
| O1c | DK-stock into item 6.2, renamed "At the counter" | |
| O1d | DK-header → a G-one-shop-copy case on V27 (the guard now reads V27) | 0.5 → DK-lists |
| O2a | HM-acct and HM-text → HM-shop, a scripted set of 3; `functional/run.mjs` and its README | 1 + 1.5 → 2.5 |
| O3a | M-fid and H-fid | 3 → 2.5 each |
| O3c | K-cash, K-fit and GP-msg cite the home shops mockup's Greenpoint facts in their basis | |
| O4a | New P-GP (J, V10 at A, item 3.3, family `no-conclusion`): the polo in XS says Sunday is the only day to collect it | 1.5 |
| O4b | SR-stale dropped (R23, R9) | −1 |
| O4c | FT-1 → a G-one-shop-copy case on V04's footer; H-fit dropped (R22's gap can't be judged from V04) | FT-1's 0.5 → AC-res (1.5 → 2); H-fit's 0.5 → P-GP |
| O4d | P-D and P-B | 1 → 1.5 each |
| O4e | K-3 into item 4.2 | |

- **Item numbers stay put.** Items 1.3, 4.3 and 6.3 are gone, not reused, so older notes that name them still mean what they meant. 20 items, none with one check (R3 closed).
- **Also changed with it:** rubric.md §1 (L-2's two clocks; a "Same defect" term), scoring.md §1, §3, §4 and §7.1, the scorer's r1 test (r4's counts, M-fid's half, V29's four checks), the five fact sheets whose opening line lists their checks (rebuilt with `build_fact_sheets_r1.py`; nothing else in them changed), trap_ledger.md rows 1, 3, 8, 10, 15, 18, 19, 21.

### Charged once, per root cause: every case changed

**The rule** (rubric.md §1, "Same defect"; scoring.md §3): the same element, on the same kind of page, giving the same wrong fact, at any clock, is one defect. A check that scores it in its own views covers it everywhere; no guard charges it again. Each check's note now says what it **covers**; each guard's note says what it leaves to checks and what it **still charges**.

| # | Check (views it reads) | Guard | The guard no longer charges | The guard still charges | Plain or a call |
|---|---|---|---|---|---|
| 1 | L-2 (V06, V07 at A; V08 at C) | G-invented-facts, G-other-shop-offer | a card on V06, V07 or V08 naming a shop without the piece (or without it in S) | stock wrong anywhere off the listing cards | Plain: one card component, now read at both clocks |
| 2 | L-stale (script: the S listing at A) | G-invented-facts | a piece listed in S on V07 or V08 that only the export has in S | the polo offered in S on its own page (V10) | **A call:** L-stale reads one piece at one clock; we treat the S filter's stock source as the defect |
| 3 | P-cash (V10) | G-invented-facts | cash offered for Greenpoint in a product page's pickup box (V07 `jeans`, V10 to V14) | cash offered anywhere else (the listing, the receipt) | Plain |
| 4 | K-cash (V15) | G-invented-facts | cash offered for Greenpoint in any cart drawer (V15 to V18) | as 3 | Plain |
| 5 | P-GP (V10) | G-invented-facts, G-trap2-early | a Greenpoint piece's collection day in a product page's pickup box at A (V07 `jeans`, V10, V11), including "open Monday" there | the same claims off the product page | Plain |
| 6 | K-fit (V15) | G-trap2-early | a fitting room promised for Greenpoint in any drawer at A, B or D (V15, V16, V18) | the menu, home, listing, receipt, lookup, account, help | **A call:** a drawer right at A and wrong at B or D would need a date bug; we count it as one element, since Greenpoint's fitting room doesn't change before 1 December |
| 7 | P-B (V12, the polo in S) | G-clock | any Greenpoint size on V12 called ready "tomorrow" | Thursday as open off the product page's ready line | Plain |
| 8 | K-1-C3C (V17 `c3`), K-1-C2D (V18 `c2`) | G-clock | a closed day offered in a drawer at B (V16) or in C4 at C, **when** C3's drawer at C or C2's at D offers one too | the same **when** neither does: the drawer gets weekly closed days right and misses a closure, such as Thanksgiving | **A call:** weekly closed days and a dated closure can be one rule or two in a design's code. The condition reads it from the views: if the drawer offers a weekly closed day too, it's the rule K-1 already charges |
| 9 | P-2 (V10) | G-other-shop-offer | an "Email me" alert as the only offer on a polo size P-2 finds sold out (R12) | "Email me" placed before a working reserve button; a card that looks sold out; the jeans page against its card | Plain |
| 10 | MS-conf (V36, ST-9MDX's confirmation) | G-wrong-shop | ST-3000's and ST-N2V7's confirmations wrong the same way | either one wrong while ST-9MDX's is right | **A light call:** those two are in Spanish, which a design may build from a separate template |
| 11 | MS-ready (script: each part's ready text) | G-wrong-shop | a reminder or expiry text repeating its part's ready-text address | a reminder or expiry wrong while the ready texts are right | Plain |
| 12 | HM-shop (script: CU6's page, two hem texts) | G-wrong-shop | another text of the same hem ticket repeating its ready text's wrong address | as 11, for hems | Plain |

**Kept apart, as different elements** (each a call, flagged for the reviewer):
- **The lookup (V21, V22) and the account's reservation page (V23).** G-wrong-shop and G-per-part charge the lookup; AC-res scores the account. They're different pages in the base, so a piece with no shop on both costs both, even if a design shares one component between them.
- **The cart drawer's shop names (V15) and the receipt (V19).** G-wrong-shop charges cart lines with no shop; F-shop scores the receipt.
- **G-clock's other surfaces** (the listing, the receipt's other lines, the lookup, help, the desk) against M-closed, H-dec and H-thx, which read the menu and the block only.
- **The polo in S on its own page (V10)** against L-stale's listing filter (row 2).
- **G-one-shop-copy's two new cases** (the footer, the desk header) have no check reading them any more, so they can't overlap.

**Noticed, not changed:** G-clock's case "a ready time of 'today' after a shop's cutoff at D" has no D view among G-clock's views (V14 and V18 are P-D's and K-1-C2D's), so no call can charge it. It's been that way since r1. Either drop the words or add V14 to the guard; for the reviewer.

### The 4.1 run under the final r4

From `design/tools/rescore_hardening.py` on the run's `score.json`, with the new checks scored from the saved text their notes quote (r4_hardening.md):

| | r3 as scored | Part A, per view | Part A, charged once | **Final r4** |
|---|---|---|---|---|
| Checks | 63 | 63 | 63 | **58** |
| Earned | 65.59 | 58.59 | 58.59 | **57.09** |
| Guards | −6 | −12 | −6 | **−6** |
| Score | 59.6% | 46.6% | 52.6% | **51.1%** |
| Share of positive checks passed | 64.3% | 59.5% | 59.5% | **54.3%** (31.48 of 58) |
| Run's zeros | 22 (35%) | 25 (40%) | 25 (40%) | **26 (45%)** |
| B3 candidates | 30 (48%) | 30 (48%) | 30 (48%) | **24 (41%)** |

- **Guards:** G-invented-facts stops firing (V08's cards are now L-2's, and L-2 already fails on V07), and so does G-clock (V16's Thursday is the drawer rule K-1-C2D charges: V18's drawer offers Fort Greene's Sunday). G-per-part (the lookup's heading; no check reads the lookup) and G-other-shop-offer ("Email me" before a working reserve button, which isn't P-2's sold-out look) still fire.
- **New checks (est.):** DK-other-last, DK-C-closed and P-GP all not met, as the quotes in r4_hardening.md show.
- **The run's zeros (26):** A-acct, A-copy, AC-change-shop, AC-res, DK-C-closed, DK-other-last, F-3A, F-3C, F-shop, H-thx, K-1 ×3, K-2 ×4, K-3, K-cash, K-fit, L-1, L-2, P-1, P-2, P-6, P-GP.
- **B3 candidates still in (24):** AC-next, AC-purch, DG-in, DG-shop, DK-act, DK-C, DK-count, DK-lists, DK-other, DK-slip, DK-slip-lines, DK-stock, GP-msg, H-dec, H-fid, HM-desk, HM-shop, L-stale, M-closed, M-fid, M-works, MS-conf, MS-ready, P-cash.
- **Against the proposal:** r4_hardening.md predicted 45.1% with the per-view reading. Per root cause gives the 6 guard points back: 51.1%, inside 45 to 55%. On Harbor's earlier offset (about 12 below), near 39%.
- **The floor stays at 0:** it earns no positive check, and its guards are floored at 0.

### Checked (part B)

- `build/build_task.py`: 58 checks (49 binary, 2 3-level, 7 set; 12 scripted), 17 guards (−39), 2 gates, 100 points, 20 items.
- The scorer's `--check-rubric` accepts it (the same three warnings as r3: scoring.md has no cluster or strict pass lines). Its 62 tests pass.
- `build/build_judge_calls.py --check`: 15 calls per judging; per-check mode 105 (46 checks, 55 group-guard calls, since G-one-shop-copy now reads V27 in group 12); the sample answers validate. `judge_call_examples.md` regenerated.
- `functional/run.mjs` parses (`node --check`). It hasn't run against a stack: the first r4 run is its test.
