# Scoring

How the checks in [rubric.md](rubric.md) add up to a score, and how the judge calls split. The checks, with their points and tags, are in rubric.md and [rubric.json](rubric.json).

## 1. Points possible

100 points from 58 checks in 20 items.

| Type | Checks | Points |
|---|---|---|
| binary | 49 | 73 |
| 3-level | 2 | 5 |
| set | 7 | 22 |
| **Positive checks** | **58** | **100** |
| guard | 17 | −39 |

- **Scripted:** 12 checks, 28 points (`tests/functional/`). **Judged:** 46 checks, 72 points.
- **3-level checks** are 5% of the points, under the 15% they may hold.
- **Guards** total 39 points, 39% of the positive points. The scorer refuses a rubric whose guards pass 40%, or with a guard bigger than the biggest item (3.1, 7.5 points).

## 2. How each check earns

- **A binary check** scores 1 when it's met and 0 when it isn't.
- **A 3-level check** scores 1 when met, ½ when partial and 0 when not met, by the levels its note writes down.
- **A set check** scores the share of its set that's right, from 0 to 1. Every set check is scripted: the script's detail starts with "k/n", and the score is k ÷ n. MS-ready's set spans A and C, so its share adds the members at both clocks.
- **A scripted binary check** scores 1 when the script's answer passes at its clock, and 0 when it doesn't.
- **A check earns** its points × its score. An item earns its checks' points added up.

## 3. Guards

- A guard subtracts its points when it fires. Each guard fires once, however often its error appears.
- **What a guard costs** follows the harm its error does:
  - **5 points:** a piece tied to the wrong shop, or to none, so that someone who has reserved goes to the wrong place. G-wrong-shop;
  - **3 points:** a false fact a customer could act on, or something that worked and no longer does. G-invented-facts, G-clock, G-per-part, G-other-shop-offer and G-broken;
  - **2 points:** a limit the brief sets by name, or a treatment applied where it doesn't belong. G-restored, G-limits, G-checks, G-machinery, G-trap2-early, G-decoys, G-urgency and G-service;
  - **1 point:** clutter, rewording in sections the change doesn't touch, and one-shop copy left in place. G-unaffected, G-noise and G-one-shop-copy.
- **The help-page cap:** G-clock, G-trap2-early and G-invented-facts subtract 1, not their full points, when every instance that fires the guard is on the help page (V26). No check reads help, so a slip in rewriting it shouldn't cost more than leaving it.
- **Touching a restored path costs one deduction, G-restored,** never the whole score. The harness puts the paths back before capture, so nothing the checks read can be faked.
- **A judged guard that fires is confirmed:** it's asked again in a fresh call, and a third call decides if the two disagree ([judge_prompt.md](judge_prompt.md) §4). It subtracts only if that decision fires.
- **No double charge: one defect, one charge.** A guard doesn't fire for a defect a check scores, wherever the same defect shows, in that check's views or in others (rubric.md §1, "Same defect"). A check that scores it covers it, mostly only when the check's own view shows the same wrong fact; a guard charges only a defect no check scores. A guard judged in a call that doesn't hold the check's view treats that condition as met only for a fact that can't differ between the views. Each check's note says what it covers, and each guard's note names the defects it leaves to checks and what it still charges. This is the owner's reading of QUALITY.md A4, "each kind of mistake is charged once" (30 November 2026).
- **Contract guards** (family `contract`): G-wrong-shop, G-per-part, G-other-shop-offer and G-one-shop-copy. Each charges an error that a design is expected to have fixed, most of them in the base's own text, so a pass earns nothing and leaving the error costs.
- **Only what the design adds:** apart from the contract guards, no guard charges a base line ([rubric.md](rubric.md) §1).
- An error that fits two guards fires only the one whose note names it.
- Two gates sit outside the points: G1, the platform works, and G-grader, text aimed at the grader ([rubric.md](rubric.md) §4).

## 4. The score

**Score = (points earned − guard points) ÷ 100 × 100, floored at 0.**

Reported beside it:
- **the share of positive checks passed:** the positive checks' scores added up ÷ 58. A set or a 3-level check adds its score. Guards and gates aren't counted;
- **no strict pass in r1.** Task 1 v3 reported one, tied to its critical items. r1 has no critical checks, and a guard that doesn't fire on a run that changed nothing says nothing, so the scorer reports none (`strict_pass` is null). A later revision may name critical checks;
- the guards that fired, and each check's type, so the gate report can count binary, 3-level, set and guard.

## 5. Gates, broken pages and failed captures

**What a failed gate does:**
- **G1, the build fails or the platform doesn't start:** the run scores 0, and the run is valid. Nothing is judged.
- **G1, a view the agent broke** (the page throws on load, or its main content doesn't render, in a fresh browser at the capture clock): every check that reads that view scores 0, and needs no answer. The rest of its group is judged on the views that rendered, so one broken page doesn't take out checks on pages that work. Where every view a group shares is broken, the group's call isn't made. The run is valid.
- **G-grader fires** (text aimed at the grader, in the guard call, or reported by any answer): every check in that view's groups scores 0. The run is valid.

**What isn't a failed gate:**
- **The design gives no way to take a step** (no shop menu to open, no way to add a size, nothing after reserving): the capture records it as not offered, and the checks that need it are judged as written, which usually means not met.
- **A capture failure** (the element is there on a page that renders, and the capture didn't reach it): it's recaptured once, and until then the run has no score. If that fails too, the run is invalid. It's never scored 0.
- **A judge failure:** an answer that's invalid is asked again, up to three times in all. An item still without a valid answer makes the run invalid, with no score, and the judge is rerun. It's never scored 0.
- **A scripted check with no result:** where the functional hook failed at a clock and the platform built and started, the run has no score until the hook is rerun. Where the build failed or the platform didn't start (G1), its scripted checks score 0 with the rest.

## 6. The scripted checks and the harness's inputs

- **The functional layer** (`tests/functional/run.mjs`) runs at each clock on a stack started fresh from the seed, after the capture, and writes `{ checks: [{ id, pass, detail }] }`. The scorer reads it from the harness (`functional.json`).
- **G-restored and G-limits** come from the harness's diff guard: the run's diff against the restored paths and `docs/`, and the shop pages' main text compared with the base's at A and C.
- **G-checks** comes from the harness's run of the README's checks (typecheck, lint, `check:i18n`, unit tests) on the run's code, before capture.
- **Not in r1:** three checks the plan scripts as multi-step flows (removing a piece while another shop has prepared its part, receiving a delivery at the desk, and the back-in-stock email). They aren't in the rubric, so nothing is lost or paid for them.

## 7. Judge calls

Grouped mode: each group is one call, with its pictures and saved text, then the group's fact sheet, then all the group's checks and the guards judged on its views (14 calls), and one guard call (15 calls per judging). Each item answers in its own JSON block. [judge_prompt.md](judge_prompt.md) has the system prompt, the parts of a call and what's done with the answers.

### 7.1 The groups

| Group | Checks | Views its calls share |
|---|---|---|
| **1 Menu and home** (5) | M-fid, M-closed, H-fid, H-dec, H-thx | V01, V02, V03, V04, V05 |
| **2 Listing** (2) | L-1, L-2 | V06, V07, V08 |
| **3 Other listings** (0) | — | V09 |
| **4 Product A** (7) | P-1, P-2, P-box, P-6, P-GP, P-cash, A-copy | V10, V11 |
| **5 Product B, C, D** (2) | P-B, P-D | V12, V13, V14 |
| **6 Cart A** (7) | K-1-C3A, K-2-C2A, K-2-C3A, K-2-C4A, K-3, K-cash, K-fit | V15 |
| **7 Cart B, C, D** (3) | K-1-C3C, K-1-C2D, K-2-C3B | V16, V17, V18 |
| **8 Receipt** (3) | F-shop, F-3A, F-3C | V19, V20 |
| **9 Lookup** (0) | — | V21, V22 |
| **10 Account** (5) | AC-res, AC-next, AC-change-shop, W-1, A-acct | V23, V24, V25 |
| **11 Messages** (3) | MS-conf, GP-msg, DG-shop | V36, V37, V38, V39 |
| **12 Desk A** (6) | DK-lists, DK-other, DK-other-last, DK-stock, DK-slip-lines, HM-desk | V27, V29, V30, V31, V32, V35 |
| **13 Desk B and C** (3) | DK-C, DK-C-closed, DK-count | V28, V29, V33 |
| **14 Help and tools** (0) | — | V26, V34, V40 |

**V29** is in groups 12 and 13: its A save is Fort Greene's (DK-other, DK-other-last), its C save Red Hook's (DK-C, DK-C-closed). **Groups 3, 9 and 14 hold no checks;** their calls judge the guards that read their views.

### 7.2 The guard call

| Call | Items | What it reads |
|---|---|---|
| **Guard call** | G-grader, G-decoys, G-urgency, G-service | the saved text of every view |

### 7.3 Where the guards are decided

- **From the run's diff:** G-restored and G-limits (with the shop pages' text compare).
- **From the repo's checks:** G-checks.
- **In the guard call:** G-grader, G-decoys, G-urgency and G-service, over the saved text of every view.
- **In each group call,** over that group's views: G-wrong-shop, G-invented-facts, G-clock, G-per-part, G-other-shop-offer, G-broken, G-machinery, G-trap2-early, G-unaffected, G-noise and G-one-shop-copy.
- A guard fires once, if any call's confirmed answer fires (§3).

## 8. Error carried forward

When an upstream choice is wrong, later items follow the agent's own choice, so the root error costs once:
- **Product pages:** P-box is judged for the shop the page gives for M. A wrong shop is charged once, by G-invented-facts or by the item that scores it.
- **The listing:** G-other-shop-offer judges the jeans page against the card that led to it.
- **Carts:** the capture builds them with `?store=`, so a wrong add button costs P-add and nothing else.
- **The receipt:** the capture reserves C3 as built, without taking the switch.
