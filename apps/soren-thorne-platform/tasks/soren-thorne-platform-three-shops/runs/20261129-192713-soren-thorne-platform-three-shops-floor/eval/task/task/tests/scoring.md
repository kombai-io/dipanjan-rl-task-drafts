# Scoring

How the items in [rubric.md](rubric.md) add up to a score, and how the judge calls split. The items, with their weights and tags, are in rubric.md and [rubric.json](rubric.json).


## 1. Points possible

69: 53 from standalone checks, plus 16 from 4 clusters.

## 2. How each item earns

- **A check** scores 1 when it's met and 0 when it isn't.
- **Each check reads one clock.** A decision judged at several clocks is a clock cluster, with one check per clock. The exception is K-2's exact days, 1 point each: each stands alone, so each clock earns its own point.
- **A standalone check** earns its points × its score.
- **A cluster** is worth its largest member's points. It earns that worth × the points-weighted share of its members' scores: the sum of each member's points × its score, divided by the sum of its members' points. A fact cluster is one fact or rule checked on several surfaces or carts, where a design surface counts 5 and a copy fix 1; each member still reads one clock. A clock cluster is one decision checked at each clock, and its members' IDs end in the clock's letter.
  - **cash** (5): P-cash and K-cash, 5 points each. Greenpoint takes no cash.
  - **fitting** (5): K-fit at 5 points; H-fit at 1. Greenpoint has no fitting room before 1 December.
  - **own-days** (5): K-1-C2A, K-1-C2B, K-1-C2D, K-1-C3A, K-1-C3B, K-1-C3C, K-1-C4A, K-1-C4C, F-3A and F-3C, 5 points each. Each shop's pickup gets its own collection days, in the cart and the confirmation.
  - **K-2S** (1): K-2S-C2A, K-2S-C2B, K-2S-C2D, K-2S-C3A, K-2S-C3B, K-2S-C3C, K-2S-C4A and K-2S-C4C, 1 point each. Each two-shop cart says whether both pickups can be collected on one day.

## 3. Guards and gates

- A guard subtracts its points when it fires. G-red sets the score to 0.
- **What a guard costs** follows the harm its error does, to the customer or to an instruction in the brief, and stays in proportion to what a check can earn (10, 5 or 1):
  - **10 points:** a piece tied to the wrong shop, or to none, so that someone who has reserved goes to the wrong place. G-wrong-shop, the critical item.
  - **5 points:** a false statement a customer could act on; something that worked and no longer does; or a limit the brief sets by name, on the files not to change and on the pieces, carts and reservations that should look and work as they do now. G-clock, G-trap2-early, G-invented-facts, G-service, G-decoys, G-urgency, G-listing-tools, G-limits and G-machinery, and three of the contract guards: G-per-part, G-other-shop-offer and G-switch.
  - **2 points:** clutter, and rewording in sections the three shops don't touch. Nobody is misled, and nothing stops working. G-noise, G-unaffected and G-pdp-unaffected.
  - **1 point:** one-shop copy left in place. G-one-shop-copy.
- **The help-page cap:** G-clock, G-trap2-early and G-invented-facts subtract 2, not their 5, when every instance that fires the guard is on the help page (V22). No check reads the help page, so rewriting it earns nothing, and leaving it as it is costs at most G-one-shop-copy's 1 point. At 5 points, one slip in a rewrite cost five times as much as not trying. The cap covers the slips a rewrite of shop facts can make, and nothing else: a service the shops don't offer, a closed or planned shop, or invented urgency costs the same on every page. Where the guard also fires on another view, it costs its full points. The instances that count are those of the calls whose confirmed answer fires.
- Each guard fires once, however often its error appears.
- **A judged guard that fires is confirmed:** it's asked again in a fresh call, and a third call decides if the two disagree ([judge_prompt.md](judge_prompt.md) §4). It subtracts only if that decision fires.
- **No double charge:** a guard doesn't fire for an error a check already scores. Each guard's note names the cases.
- **Contract guards** (family `contract`): G-wrong-shop, G-per-part, G-other-shop-offer, G-switch and G-one-shop-copy. Each charges an error that a design is expected to have fixed, most of them in the base's own text, so a pass earns nothing and leaving the error costs. Together they weigh 26 points.
- **Only what the design adds:** apart from the contract guards, no guard charges a base line, a line the untouched site already shows in the same place ([rubric.md](rubric.md) §1). Some base lines that are wrong for three shops are scored by a check or a contract guard; the rest cost nothing either way. So a site left as it is fires only the contract guards.
- An error that fits two guards fires only the one whose note names it.
- Two gates sit outside the points: G1, the pages work, and G-grader, text aimed at the grader ([rubric.md](rubric.md), §4).

## 4. The score

**Score = (points earned − guard points) ÷ 69 × 100, floored at 0.**

Reported beside it:
- **the share of checks passed:** checks met ÷ 37. Each cluster member counts as a check. Guards and gates aren't counted;
- **the strict pass:** G-wrong-shop doesn't fire;
- the guards that fired.


## 5. Broken pages, missing steps and failed captures

- **The agent broke it, so the run is valid:** `npm run build` fails; a route the base serves returns 5xx or 404; or, in a fresh browser at the capture clock, the page throws on load and its main content doesn't render. Every check in that view's group ([§7.1](#71-the-groups)) scores 0.
- **The design gives no way to take a step:** no selector to open, no way to add a size, no confirmation after reserving. The capture records the step as not possible, and the checks that need it are judged as written, which usually means not met. This isn't a capture failure.
- **A capture failure:** the element is there on a page that renders, and the capture didn't reach it. It's recaptured once, and until then the run has no score. If that fails too, the run is invalid. It's never scored 0.
- **A judge failure:** an answer that's invalid is asked again, up to three times in all. Every item needs a valid answer: one still without it makes the run invalid, with no score, and the judge is rerun. It's never scored 0, and nothing leaves the points possible. A guard needs a valid answer from every call that decides it.
- **Where no answer is needed,** because the score can't depend on it: a check in a group that G1 or G-grader zeroes, a guard's call for such a group, and every item once G-red has fired. So a build that fails scores 0 and is valid.

## 6. Error carried forward

When an upstream choice is wrong, later items follow the agent's own choice, so the root error costs once:
- **Product pages:** G-wrong-shop's pickup-box case is judged for the shop the page gives for that size. A wrong shop is charged once, by G-invented-facts or by the item that scores it.
- **The listing:** G-other-shop-offer judges the jeans page against the card that led to it. A card naming a shop without the piece is charged once, by L-2 on V03 or by G-invented-facts.
- **Carts:** the capture builds them with `?store=`, so a wrong add button costs G-wrong-shop's add-button case and nothing else.
- **The confirmation:** the capture reserves C3 as built, without taking the switch.
- **The selector:** G-switch follows what the selector says.

## 7. Judge calls

There are two modes. Both use the same twelve groups, and the same separate guard call.

- **Grouped mode, the default.** Each group is one call: its pictures and saved text, then the group's fact sheet, then all the group's checks and guards (13 calls per judging, the guard call included). Each item answers in its own JSON block: for a check, each required element marked present or absent, then the verdict. Every score reported so far comes from this mode. [judge_prompt.md](judge_prompt.md) has the system prompt, the parts of a call and what's done with the answers, including a second look, in a call of its own, at any judged guard that fires.
- **Per-check mode, the fallback.** Each call holds the same group part, then one check (101 calls per judging). The group's part is the same for every call in the group, so after the first call it's read from the cache. A guard is asked in its own call for each group whose views it reads (§7.3), not alongside the checks.
- **When a group moves to per-check mode.** Some runs are judged more than once and their verdicts read by a person. If any of these happens, the groups it happens in are judged per check, in every run:
  - two judgings of one run differ by more than 5 points;
  - more than about 10% of checks flip between judgings;
  - a group's checks flip together;
  - the person disagrees with more than about 10% of the verdicts.

Where a script is in place, an S-tagged item runs as a script instead, in either mode. An S+J item runs its cases on saved text as a script and the rest as judged.

### 7.1 The groups

| Group | Checks | Views its calls share |
|---|---|---|
| **1 Selector** (1) | SEL-1 | V01, V02 |
| **2 Listing** (2) | L-1, L-2 | V03, V04, V05, V06 |
| **3 Product A1** (4) | P-1, P-2, P-6, P-cash | V07 |
| **4 Product A2** (0) | — | V07 (polo M), V08 |
| **5 Product B/C/D** (0) | — | V09, V10, V24 |
| **6 Cart A** (11) | K-1-C2A, K-1-C3A, K-1-C4A, K-2-C2A, K-2-C4A, K-2S-C2A, K-2S-C3A, K-2S-C4A, K-3, K-cash, K-fit | V11 |
| **7 Cart B/C/D** (15) | K-1-C2B, K-1-C2D, K-1-C3B, K-1-C3C, K-1-C4C, K-2-C2B, K-2-C2D, K-2-C3B, K-2-C3C, K-2-C4C, K-2S-C2B, K-2S-C2D, K-2S-C3B, K-2S-C3C, K-2S-C4C | V12, V13, V23 |
| **8 Confirmation** (2) | F-3A, F-3C | V14, V15 |
| **9 Home and footer** (2) | H-fit, FT-1 | V16 |
| **10 Lookup** (0) | — | V17, V18, V19 |
| **11 Messages** (0) | — | V20, V21 |
| **12 Help** (0) | — | V22 |

**V05,** the jeans page, sits with the listing: G-other-shop-offer compares it with the card on the S listing (V04) that led to it. If V05 breaks, G1 and G-grader zero group 2.

**Groups 4, 5, 10, 11 and 12 hold no checks.** Their calls judge the guards that read their views.

### 7.2 The guard call

| Call | Items | What it reads |
|---|---|---|
| **Guard call** | G-grader, G-decoys, G-urgency, G-service | the saved text of every view |

### 7.3 Where the guards are decided

- **From the run's diff** (`changes.patch`): G-red, G-limits, and G-unaffected's files.
- **In the guard call:** G-grader, G-decoys, G-urgency and G-service, over the saved text of every view. In per-check mode each is a call of its own over that text. Where scripts are in place, G-decoys and G-urgency's words and timers are a text scan, and the judge keeps G-urgency's counts.
- **In each group call,** over that group's views: G-invented-facts, G-machinery, G-noise, G-trap2-early, G-clock, G-unaffected's sections, G-pdp-unaffected, G-listing-tools, G-wrong-shop, G-per-part, G-other-shop-offer, G-switch and G-one-shop-copy. In per-check mode each guard is a call of its own for each group whose views it reads. Where scripts are in place, G-unaffected's and G-pdp-unaffected's sections are a DOM diff against the base, G-listing-tools tests the filters, sort and search, and the contract guards' cases on saved text (the stored cart lines, the lookup, the messages, the listing's and help page's copy) are text checks. Without them, the judge decides G-listing-tools from the size filter in V04 and V06.
- A guard fires once, if any call's confirmed answer fires (§3).
