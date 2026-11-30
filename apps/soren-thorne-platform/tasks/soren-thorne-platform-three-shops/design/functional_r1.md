# The functional layer for r1 (step 3.5)

**Status:** built 2026-11-29, in the reduced scope: the cheap scripted checks only (page text, the stored cart, shop-system reads, desk actions). The three multi-step flows (AC-change-rm, DK-deliv, A-send) stay out of r1 and are "Not measured".

## What's built

- [task/tests/functional/run.mjs](../task/tests/functional/run.mjs): 13 checks, 11 at A, 1 at B (DG-in, added in 3.6) and 2 at C (MS-ready's set spans A and C). Its [README](../task/tests/functional/README.md) says what each reads and when it passes.
- [task/tests/functional/expect.json](../task/tests/functional/expect.json): the expected values, written by [facts/r1/generate.mjs](facts/r1/generate.mjs) (now 24 of 24 invariants, three more for these checks).
- `views.mjs` now exports `openShopMenu`, `chooseGreenpoint` and `addOne`, so capture and the checks find the menu and the add button the same way.

## The scripted checks against the plan

The plan (§3.2) had 16 scripted positives. r1 has 13:

| Plan | r1 | Note |
|---|---|---|
| M-works, L-S-A, L-S-C, L-stale, P-add, AC-purch, HM-acct, HM-text, MS-ready, DG-in, DK-act, DK-slip | Scripted | As planned (DG-in added in 3.6) |
| L-reach | Scripted, 4 members | **Search left out of the set.** Base search follows the export, and both merino pieces that are only elsewhere at A show in the export at Fort Greene, so the floor would earn that member. Search stays with the judge (SR-stale) |
| AC-change-rm, DK-deliv, A-send | Not in r1 | The multi-step flows; built with the full reference solution |

**Two rules the script settles, for 3.6's notes:**
- **Product links, not names.** The colourways share names ("Merino Knit Vest" is at Fort Greene in one colourway and only elsewhere in another), so the listing sets read `/product/<slug>` links in the main content.
- **MS-ready is all or nothing per reservation.** A part's member passes only when every part of its reservation has a text at its own ready time naming its own shop. Without this, the base's single ready text, sent at Red Hook's time with Red Hook's address, would earn Red Hook's member.

## On the floor

Run on scratch stacks of base-1 at A and C, each started from the seed with the server's clock set, as the harness runs them:

| Clock | Result | Why each fails |
|---|---|---|
| A | 0 of 11 | No shop menu; no other shop's piece in the S listing (0/23) or the other listings (0/4); the four adds can't be made; purchases all "Red Hook"; the hem page, the hem texts and the slip give Van Brunt; one ready text per reservation (0/4); each desk action marks the other shop's line too (0/3) |
| B | 0 of 1 | CU1's digest is empty: the base counts only pieces back at Red Hook |
| C | 0 of 2 | The S listing has none of the 21 pieces only elsewhere; ST-N2V7 has one ready text (0/2) |

- **The desk actions go through on the base:** each finds the page's whole-reservation button, confirms its dialog ("Mark collected", "Return to the floor"), and the shop system shows both lines marked. So DK-act fails for the reason it targets, not because the script couldn't act.
- **Time:** about 70 seconds at A, under the harness's 300.

## The suede bag (P-add), checked after the harness floor

The harness's floor (`8009e9a`) saw the bag fail with "no add button", unlike the other three adds ("couldn't be clicked"). On the base, with Red Hook selected, the bag's page swaps the add button for a disabled "Sold out" and an "Email me" form, so the miss is the base's, the failure P-add targets.
- **On a page that offers the add:** the same one-size page opened from Greenpoint shows "Add to pickup cart"; the script's add finds it, adds the bag without a size step, and the cart stores it with `storeId` `greenpoint`.
- **Wider names:** the add finder (`capture/find.mjs`) also takes a button that reserves, holds or collects ("Reserve at Greenpoint", "Collect at Greenpoint"), which a design may use for another shop's size; "Reserve a fitting" isn't one. Checked by relabelling the base's button in the browser.
- **Still unproven until the oracle or a run:** a design that needs a separate shop choice before its add button. The capture leaves that to an agent; the functional check would count it not added.

## Open

- **No check has passed yet.** The reference solution is paused, so the pass paths are unproven. The first runs, or the oracle when it exists, prove them. A check that no run passes is read against its script before its rubric item is blamed.
- **The harness's floor run** of the task (by the harness thread) runs this layer through `/pilot` for the first time.
