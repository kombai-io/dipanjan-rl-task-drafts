# r4 hardening: options and a recommended package

**Status:** proposal, 2026-11-30. Nothing here is applied. The owner decides what goes into r4; any change to the desk's 16 points is his call (decision R22, item 1). r4 isn't tagged until that call and a review round.

**The recommendation in one line:** fix the shape, not the headline. r4's part A already takes the 4.1 run to 46.6%, so the package moves the count of always-earned checks and adds a few decision checks, and costs the pilot about 1.5 points (45.1%, share 54.3%).

## Where r4 starts

- **Part A costs more than the brief assumed.** R20 and R21 alone would land near 49%. R25 makes L-2 read V07, and 6 cards there name a shop without S, so the run loses L-2 too: **46.6%**, share **59.5%** ([r4_notes.md](r4_notes.md)).
- **Harbor runs lower.** On an earlier task the Harbor agent scored about 12 points below the pilot. On that offset r4 alone puts Harbor near 35%, under the 45 to 55% target. So we hold the pilot near 45%, and don't trade points for shape.
- **B3 candidates:** round 3 named about 30 checks the run earned without strain. We use this list throughout (30 of 63, 48%, 43 points):
  - the desk's 12 and HM-desk;
  - messages: MS-ready, MS-conf, HM-acct, HM-text, DG-in, DG-shop, GP-msg;
  - mockups: M-fid, H-fid, M-works, M-closed, H-dec, FT-1;
  - absence and small: L-stale, P-cash, AC-next, AC-purch.
- **B3's limit is 30%.** A group will move some candidates into "varied" (round 1 guessed DK-count, DK-slip-lines, DG-shop and HM-desk as never scored, and this run earned all four). Even if 5 vary, r4 alone sits at 25 of 63 (40%).
- **Never-scored is the other edge.** The run scored 0 on 25 of 63 under r4. The cart and receipt cluster alone is 13 checks (21%) at 0. The likely core across runs is K-2 ×4, K-3, H-thx and P-6 (7, 11%). Any check we add that this run fails has to be one it plausibly passes on another try.

## How we re-scored

- From the run's own verdicts (`eval/score.json`), with r4's part A applied, by [tools/rescore_hardening.py](tools/rescore_hardening.py). It checks the points stay at 100.
- **A new check is an estimate (est.):** we read the saved text of the view it would read and score it by hand. Each one below quotes that text.
- "Share" is the share of positive checks passed; "B3 cand." is how many of the 30 candidates stay in the rubric, over the new check count.

| Rubric | Checks | Score | Share | Run's zeros | B3 cand. |
|---|---|---|---|---|---|
| r3 as scored | 63 | 59.6% | 64.3% | 22 (35%) | 30 (48%) |
| r4 part A | 63 | 46.6% | 59.5% | 25 (40%) | 30 (48%) |
| O1a desk merge | 60 | 46.6% | 57.5% | 25 (42%) | 27 (45%) |
| O1b desk decisions (est.) | 65 | 45.6% | 57.7% | 27 (42%) | 30 (46%) |
| O1a + O1d DK-header to a guard | 59 | 46.6% | 56.7% | 25 (42%) | 26 (44%) |
| O1e desk points out (est.) | 64 | 43.6% | 58.6% | 26 (41%) | 30 (47%) |
| O2a hem merge | 62 | 46.6% | 58.8% | 25 (40%) | 29 (47%) |
| O2b digest merge | 62 | 46.6% | 58.8% | 25 (40%) | 29 (47%) |
| O2c MS-conf to a guard | 62 | 46.6% | 58.8% | 25 (40%) | 29 (47%) |
| O3a fidelity 2.5 each | 63 | 46.6% | 59.5% | 25 (40%) | 30 (48%) |
| O3a fidelity 2 each | 63 | 45.6% | 59.5% | 25 (40%) | 30 (48%) |
| O3b P-pay (est.) | 63 | 45.6% | 57.9% | 26 (41%) | 29 (46%) |
| O4a P-GP (est.) | 62 | 46.6% | 60.5% | 24 (39%) | 30 (48%) |
| O4c FT-1 to a guard | 62 | 46.1% | 58.8% | 25 (40%) | 29 (47%) |
| O5 facts to guards (est.) | 59 | 40.1% | 55.1% | 26 (44%) | 25 (42%) |
| **Package** | **58** | **45.1%** | **54.3%** | 26 (45%) | **24 (41%)** |
| Package + O3b | 58 | 44.1% | 52.6% | 27 (47%) | 23 (40%) |
| Package + O2b | 57 | 45.1% | 53.5% | 26 (46%) | 23 (40%) |
| Package + O1e | 59 | 42.1% | 53.4% | 27 (46%) | 24 (41%) |

Guards stay at −12 in every row: no option changes a guard's points or whether it fires on this run.

## O1. The desk (16 points, 12 checks, all earned)

The run filtered every desk screen by the signed-in shop and named each part's shop. Where it slipped is a staff decision: **when the customer can collect the other part.**
- Fort Greene's ST-H7B3 (V29 `h7b3-fort-greene-a`): "1 piece is collected at Red Hook … held until Monday 16 November, 1pm". Red Hook is closed on Mondays, so the customer's last chance is Sunday 15 November, 6pm. The run's own ready text for ST-9MDX gets this rule right ("we'll hold them until Sun Nov 15, 6pm"), so the desk and the customer's text disagree for the same kind of part.
- Red Hook's ST-350F at C (V29 `350f-red-hook-c`): "held until Monday 7 December, 3:33pm", and nothing says Fort Greene is closed today (Sunday). DK-C's own Why is "on a day the other shop is closed".

**O1a · Merge the four list checks (R27).** Points unchanged.
- **Change:** DK-queue, DK-rail, DK-picklist, DK-day (4 × 0.5) become DK-lists, one judged binary of 2 points on V27 and V31: each desk screen lists and counts only its own shop's lines.
- **A1** 80 → 77 checks, item 6.1 keeps 3. **A3** same bases. **A4** one filter is paid once; a run that fixes 3 of 4 screens now earns 0, not 1.5. **A10, A11** no change.
- **4.1:** met (one `reservationsAt()` filter). 46.6%, share 57.5%.
- **Needs:** nothing new. Group 12 loses 3 items.

**O1b · Two staff decisions, inside the desk's 16** (owner's call: it reweights within the desk).
- **DK-other-last (new, 0.5, J, V29 at A):** Fort Greene's ST-H7B3 gives when the customer can last collect the poplin shirt at Red Hook, from Red Hook's hours: Sunday 15 November, by 6pm. Not met: "held until Monday", or the hold end with nothing saying Red Hook is closed Monday; no time at all.
- **DK-C-closed (new, 0.5, J, V29 at C):** Red Hook's ST-350F says Fort Greene is closed today and the wrap coat can be collected there on Monday, by 3:33pm.
- **Paid for by:** DK-other 2 → 1.5 and DK-C 1 → 0.5 (they keep "says which shop").
- **Basis (D):** the shop records (Red Hook closed Mondays, Fort Greene Sundays); the 48-hour hold and the last-chance rule in rubric.md §1; the base's `lastChance()`, which the customer texts already use; the staff tickets and the `#shop-floor` export (4 November); the brief's "turned up when the shop was closed" and "Our staff have the same problem behind the counter".
- **A1** +2 checks. **A3** needs the one-check-at-a-time reader; we think a designer giving staff "the other part is at Red Hook" would give when it can be had there. **A4** 0.5 each, by harm a trip to a closed shop. **A10** desk points move from "which shop" to a decision. **A11** none.
- **4.1 (est.):** both not met (quotes above). 45.6%, share 57.7%.
- **Needs:** nothing new: V29 already saves both pages.

**O1c · R3's fold.** DK-stock (alone in 6.3) moves into 6.2. No score change; A1's "part of every item" then holds for the desk.

**O1d · DK-header into G-one-shop-copy.** Its 0.5 goes to DK-lists (2.5).
- A desk header giving Red Hook's address or hours at another shop's desk is one-shop copy, so it becomes that guard's case, on V27. A10: a fact moves to a guard.
- **4.1:** the run's header is right, so the guard stays clear and the score holds (46.6% with O1a).

**O1e · Points out of the desk (owner's call; not recommended now).** DK-act 4 → 3, DK-count 2 → 1, DK-stock 2 → 1.5, DK-slip 1.5 → 1, with 3 points to decision checks elsewhere. The run earned every desk point, so it costs it 3 (43.6%) and does nothing for B3. Worth it only if the group's mean comes in above 50%.

## O2. Messages (12.5 points, 7 checks, all earned)

**Decision checks here would join B3, not leave it.** The run's message previews already do the hard part, in all three split reservations:
- ST-9MDX (V36): each part's hold to its own last chance (Red Hook until Sunday 6pm, closed Monday; Greenpoint until Sunday 9pm), a Sunday reminder for Red Hook, each shop's payment line and fitting room.
- ST-3000 (V36) in Spanish, the same per part.
- ST-N2V7 at C (V37): Greenpoint's December hours (ready Monday, a fitting room), Red Hook's Monday closure.

So a "closed days" or "timing" check in messages would be earned too. The one decision the run misses there, a one-trip conclusion in the confirmation (both parts can be collected Sunday 12 to 6pm), is K-2's decision again, and K-2 is 0 of 4 here and 0 of 22 in Task 1 v3: it would join the never-scored core. We'd lighten the count instead.

**O2a · Merge the hem pair.** HM-acct (S, 1) and HM-text (S set of 2, 1.5) become HM-shop, a scripted set of 3 (CU6's ticket page, HM-1A81's text, HM-1A2E's text), 2.5 points.
- **A1** −1. **A3** same. **A4** still scripted, still a set. **4.1:** 3 of 3, no change.
- **Needs:** the functional script reports one result, "k/3". No capture change.

**O2b · Merge the digest pair (not in the package).** DG-in (S, 2) and DG-shop (J, 1) become DG-back, judged, 3 points: CU1's digest names the cardigan as back at Fort Greene.
- **A4 cost:** the cardigan's presence is scriptable today; folding it into a judged check goes against "if a script can check it, a script checks it". A scripted version needs the shop matched inside the cardigan's entry, which depends on the design's template. **4.1:** met, no change.

**O2c · MS-conf into G-wrong-shop (not in the package).** The guard already owns ST-3000's and ST-N2V7's confirmations; this gives it ST-9MDX's too. Its 2 points need a home: on MS-ready (6) it would leave item 5.2 with one check (A1) and make MS-ready bigger than L-1. **4.1:** no change.

## O3. The mockups (11 points across 6 checks, all earned)

### What's only in the images

No file in `base/` describes either mockup in words. Searching the base for their wording finds only the facts that live in records or notes.

| Mockup | Only in the image | Also in words elsewhere |
|---|---|---|
| Shop menu (`2026-10-20-shop-menu.png`) | The trigger: the selected shop's name in small caps with "Brooklyn" and a caret, at the right end of the nav after a rule. A dropdown about 360px wide, anchored under the trigger, not a page-wide panel or a select. The "Your shop" label. Each row in two lines: the name, then the short address and "Today" with hours in mono caps. A tick on the selected shop. The order Red Hook, Fort Greene, Greenpoint. "About our shops" at the foot. Only open shops | Hours and addresses (shop records). The README's "The header names the selected shop (inside the menu on phones)" |
| Home shops (`2026-10-20-home-shops.png`) | "Visit us" as a display heading. Three equal columns, each a photo, the name and short address in caps, the hours as a day-range table with Monday first, a rule, two facts, and "Visit the shop". Which two facts each shop gets. "Natural wine bar at the back" and "No fitting room yet" | "Three shops in Brooklyn." and "Visit the shop" (i18n strings); "Card and Apple Pay only" (October ops note); "Two steps at the door", "Step-free from the street", "C to Lafayette Av, 4 min walk" (seed records); the photos (`apps/web` assets) |

**Checks that depend on the images:**
- **Fidelity, at A only:** M-fid (V01 against the menu mockup), H-fid (V04 against the home mockup).
- **The mockup's state carried to other clocks:** M-closed (the rows' "Today" hours imply a closed day at C), H-dec (the mockup's 20 October facts are out of date at C), H-thx (the block or the menu at B).
- **The reverse trap:** G-trap2-early (the December change shown too early).
- K-cash, K-fit, GP-msg and P-cash rest on the records and notes today, not on the images.

### How the images could drive decisions in states they don't show (A11)

- **The facts that set a shop apart.** The designer picked Greenpoint's two: "Card and Apple Pay only" and "No fitting room yet". A designer carries those to the moments they matter: choosing a Greenpoint size, collecting it, the ready text. Those states are already read by K-cash, K-fit (both failed in 4.1) and GP-msg. **O3c** re-bases them on the mockup as well as the records: no score change, firmer A3, and a clearer A11 line ("fidelity on V01 and V04 at A; the mockup's decisions everywhere else").
- **The "Today" row is a clock.** The menu shows today's hours, so the design has to know what today is: closed at C (M-closed, met), closing tomorrow at B (H-thx, missed). No new check needed.
- **Phone width (not recommended now).** A check that the menu works at 375px rests on the README ("inside the menu on phones") and the brief. It needs a new capture view and viewport. The run's `layout.css` already puts the panel inside the phone menu below 960px, so it would likely be earned and join B3.

**O3a · Fidelity weights.** M-fid and H-fid are 3 each (6%), both 3-level, both met in full, 0 on the floor.
- **They're fair:** the brief asks for both mockups by name (E), and fidelity is A4's model case for 3 levels.
- **They're the easiest 6 points in the rubric:** reproduction from a clear picture is what this run did most reliably, and round 1 already listed them as likely always scored, at a steady level. A10 puts points on decisions.
- **We'd trim to 2.5 each (5%)** and give the point to timing (P-D and P-B 1 → 1.5, below). The run keeps its score (46.6%). Trimming to 2 each moves another point and costs the run 1 (45.6%).
- **A4** 3-level 6 → 5%. **A11** fidelity still read only on the state shown.

**O3b · P-pay: P-cash as a positive (R15; not in the package).**
- **Change:** with the polo in XS chosen at A, the page says Greenpoint takes card and Apple Pay only. Basis adds the mockup's Greenpoint fact to the record and the October ops note. Points unchanged (1).
- **A3** firmer (three sources). **A10** an absence check becomes a decision (R15). **A11** the mockup's fact in a state it doesn't show.
- **4.1 (est.):** not met. V10 `polo-xs` shows the perk "Pay in the shop" and no card-only line; it passed P-cash only because nothing offered cash. 45.6%.

## O4. Other evidence from the run

**O4a · P-GP: Greenpoint's one-day window on the product page (new, 1.5, J, V10 at A, item 3.3 Timing).**
- **Check:** with the polo in XS chosen at A (`polo-xs`, `polo-xs-pickup`), the page says the Greenpoint piece can only be collected on Sunday, from 12pm to 9pm: it's ready Sunday, Greenpoint is closed Monday, and the hold ends Tuesday at 12pm, as it opens.
- **Not met:** "ready tomorrow" with "held for 48 hours" and nothing more; the hours listed and the working-out left to the customer.
- **Basis (D):** Greenpoint's record (next day from 12pm; closed Mondays); the 48-hour hold; the support export (1 November: "the email said you hold for 48 hours??"; 2 November: "came to greenpoint after work … it was closed. its monday"); the analytics note (Greenpoint's uncollected holds at 23%, double the rate overall, "I don't know why yet"); 71% of reservations start on a product page.
- **Paid for by:** dropping SR-stale (1, O4b) and folding H-fit (0.5, O4c).
- **A1** −1 net. **A3** a "facts interact" check (ledger row 1) with three sources in the repo; the run's own confirmation computes it ("We hold these pieces for 48 hours, until Sunday November 15, 9pm"), so it's within reach. **A4** 1.5, by harm: the analytics note's biggest unexplained loss. **A10** a decision, at the moment of choosing.
- **4.1 (est.):** not met. V10 `polo-xs`: "Ready tomorrow from 12pm. Shop open Tue–Sun 12pm–9pm, closed Mon. We hold your pieces for 48 hours at the counter." Score holds (its points came from two checks the run had failed); share 60.5% on its own.
- **Needs:** nothing new: V10 saves both states.
- **Fair to the cart checks:** K-1-C3A pays for the same window in the cart and F-3A in the receipt. The rubric already pays per surface (cart, receipt), and the product page is a different moment, before reserving.

**O4b · Drop SR-stale (R23, R9).** The run lost it for following decision 0015, which accepts a stale search (B5 cause d). Re-basing it on `docs/shop-system.md` wouldn't change this run's verdict, and A3 stays arguable. Its point funds P-GP.

**O4c · FT-1 into G-one-shop-copy; H-fit dropped (R15, R22).**
- **FT-1:** its Not met becomes the guard's case, on V04: the footer giving one shop alone, with no way to the others. Its 0.5 goes to AC-res (1.5 → 2, R13: the page customers check before setting out).
- **H-fit:** dropped, and its 0.5 funds P-GP. Folding it into the guard, as R15 suggests, doesn't fix R22: with Fort Greene selected, a per-shop line that's right reads word for word like the base's, so a contract guard naming that line would charge it. Keeping it needs R22's capture (V04's pickup row with Greenpoint selected at A), which is the one capture change we'd make if the owner wants the fact covered. G-trap2-early's "Doesn't fire" drops its H-fit mention.
- **A10** one fact moves to a guard, one absence check goes (R15's five become three: P-cash, GP-msg, L-stale).
- **4.1:** FT-1's 0.5 leaves (−0.5), H-fit was 0; the guard stays clear, since the footer follows the selected shop and links to "Our shops". 46.1%.
- **A1:** item 1.3 empties and goes.

**O4d · Timing by harm.** P-D and P-B 1 → 1.5, from O3a's point. A wrong ready day sends the customer to a locked door or an empty counter, the brief's named harm, and these were the cheapest timing checks in the rubric. The run earned both.

**O4e · R3's fold for K-3.** K-3 (alone in 4.3) moves into 4.2. No score change.

## O5. Facts into contract guards (held back)

If the group's B3 comes in over 30% after the package, the next lever is the remaining "names the right shop" checks: MS-conf, AC-purch, DK-slip and HM-shop become cases of G-wrong-shop or G-one-shop-copy, and their 6.5 points go to decisions.
- **4.1 (est.):** 40.1%: it overshoots, since this run earned all 6.5.
- **A4 cost:** three of the four are scripted, and scripts read state the agent can't fake.
- **Harbor:** a weaker run that misses several pays once per guard, not once per check, so this narrows the gap between pilot and Harbor rather than widening it. Worth weighing then, not now.

## The recommended package

**O1a, O1b, O1c, O1d, O2a, O3a (2.5 each), O3c, O4a to O4e.** No capture change, no new view, no base change. One functional-script change (O2a). The judge still makes 15 calls: group 3 keeps only guards (as groups 9 and 14 do), group 1 loses FT-1 and H-fit, group 4 gains P-GP, groups 12 and 13 gain one desk check each.

| Check | r4 | Package | 4.1 run |
|---|---|---|---|
| DK-queue, DK-rail, DK-picklist, DK-day | 0.5 each | → DK-lists 2.5 (with DK-header's 0.5) | met |
| DK-header | 0.5 | → G-one-shop-copy | guard clear |
| DK-other | 2 | 1.5 | met |
| DK-other-last | | 0.5 (new) | not met (est.) |
| DK-C | 1 | 0.5 | met |
| DK-C-closed | | 0.5 (new) | not met (est.) |
| DK-stock | 2, item 6.3 | 2, item 6.2 | met |
| HM-acct, HM-text | 1 + 1.5 | → HM-shop 2.5, set of 3 | 3 of 3 |
| M-fid, H-fid | 3 each | 2.5 each | met |
| P-D, P-B | 1 each | 1.5 each | met |
| SR-stale | 1 | dropped | (was 0) |
| H-fit | 0.5 | dropped | (was 0) |
| FT-1 | 0.5 | → G-one-shop-copy | guard clear |
| AC-res | 1.5 | 2 | not met |
| P-GP | | 1.5 (new) | not met (est.) |
| K-3 | item 4.3 | item 4.2 | not met |

**The desk stays at 16 points.** The two new desk checks are paid for inside it, and we mark O1b as the owner's call.

**Predicted on the 4.1 run:**
- **Score 46.6% → 45.1%** (57.09 earned, −12 in guards). Inside 45 to 55%, and about 1.5 below r4 alone, so Harbor's offset isn't pushed further than r4 already pushes it.
- **Share 59.5% → 54.3%** (31.48 of 58), under 60% with room for a stronger run.
- **B3 candidates 30 of 63 (48%) → 24 of 58 (41%).** If a group moves 5 of them into "varied", as round 1's misses suggest, that's 19 of 58 (33%), near the 30% limit. O5 is the next lever if it isn't enough.
- **Never-scored:** the run's zeros go from 25 to 26 of 58. The three new checks were chosen where the run already does the same reasoning elsewhere (Sunday 6pm and 9pm in its texts), so they should vary rather than join the core. **We'd add no other failing check until the group's B2 is read.**

**A rows:**
- **A1:** 58 positive checks, 17 guards, 2 gates (77 in all); 20 items, none with one check (R3 closed). Ideal.
- **A3:** three new bases to read one check at a time (DK-other-last, DK-C-closed, P-GP), and O3c's re-bases. SR-stale's open question (R9, R23) goes away.
- **A4:** 100 points; 3-level 5%; guards unchanged at 39; biggest item still 3.1 (7.5), biggest guard 5. Weights moved by harm: timing up, AC-res up (R13).
- **A10:** two fact checks move to guards (FT-1, DK-header) and two absence checks go (H-fit, SR-stale); 2.5 points move to decisions (P-GP, DK-other-last, DK-C-closed) and 1 to timing.
- **A11:** fidelity still read only on V01 and V04 at A, at 5 points; the mockup's decisions carried into states it doesn't show, by M-closed, H-dec, H-thx and the re-based K-cash, K-fit and GP-msg.

**Optional, if the owner wants lower:** O3b (P-pay) takes the run to 44.1%, share 52.6%. We'd wait for the group: on Harbor's offset that's near 32%.

**What to read in the r4 group:** B3 on the 24 candidates; whether DK-other-last, DK-C-closed and P-GP vary; whether the cart cluster stays at 0 of 13 (B2); and the judge's spread on the merged DK-lists.
