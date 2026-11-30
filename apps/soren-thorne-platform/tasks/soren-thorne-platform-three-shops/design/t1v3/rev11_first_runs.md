# Revision 11: the first three runs judged on it

**Written:** 2026-11-22, by the revision 11 rubric session.

**The runs:** three Opus xhigh runs on rubric revision 11, base `release-2026-11-21` and harness `e7b57fb`, each judged once in grouped mode. These are the first judgments made with revision 11's own wording. The 8-run projection rescored revision 10 judgments instead.

**Read with:** [rev11_projection_8runs.md](rev11_projection_8runs.md). **Scripts:** [rev11_runs_readout.py](rev11_runs_readout.py) and [rev11_projection_8runs.py](rev11_projection_8runs.py).

## In short

**Revision 11 judges the way the projection assumed:**
- **The level lands near the projection.** The mean is 43.9% (32.4–55.1), against 48.4% projected, and inside the 8-run range.
- **The narrower G-invented-facts held.** All three designs mention Greenpoint's long mirror, and it fired in none.
- **No judge needed a schema re-ask.**
- **The folded cases fire where designs leave the old copy.**
- **No verdict looks off.**

**What it means for what's next:**
- **The floor:** still worth running before the screen.
- **The screen:** two more Opus xhigh runs complete a set of five judged on revision 11, so it doesn't need five.

## The three runs

| Run | Score | Checks passed | Strict pass | Guards fired | Schema re-asks | Guard confirmations |
|---|---|---|---|---|---|---|
| `185342` | 44.2% | 13 of 37 (35%) | yes | G-one-shop-copy −1 | 0 | 2 |
| `185340` | 55.1% | 16 of 37 (43%) | yes | G-noise −5, G-one-shop-copy −1 | 0 | 2 |
| `185344` | 32.4% | 13 of 37 (35%) | yes | G-noise −5 | 0 | 1 |

**Mean:** 43.9%, with 37.8% of checks passed on average and 55.8% of items.

## Against the projection

**The level.** On all 11 runs together (the 8 rescored plus these 3), the mean is 47.1% (32.4–71.3) and 37.6% of checks are passed.

**The QC lines on all 11 runs:**

| On 11 runs | QC 9 split | Every run | No run |
|---|---|---|---|
| Revision 11 | 73.9% | 7.2% | 18.8% |

**What the three runs move:** they leave every check where it was across the runs.
- **Every run:** still only FT-1.
- **No run:** still SEL-1, K-2 and K-2S, which carry 13 of the 69 points, and that's why the no-run share sits at 18.8%.

**The rules, with the level judged on the mean, are met on 11 runs.**

## The guards

**G-invented-facts held.** It fired in none of the three.
- **Where the mirror appears:**
  - `185342` and `185340` mention the long mirror on the help page and in the messages;
  - `185344` mentions it on nine views, including the product pages, the cart and the confirmation.
- **How the judges read it:** group 12's judges cleared it under the new "Doesn't fire" line, naming the mirror and the wheelchair-wide fitting rooms. In one judge's words, every shop fact on V22 "agrees with the records".
- **Before:** under revision 10, four of five r10 runs lost 5 points for the mirror.

**G-noise** fired in 2 of 3 runs, on its planted case: a "no fitting room at Greenpoint" line on the suede bag, an accessory. Its re-ask confirmed it each time. Across the 8 earlier runs it fired in 2.

**G-one-shop-copy's folded cases** fired in 2 of 3 runs, −1 each:
- **The old S6-2:** the trousers alert in L still says "back in the shop", in `185342` and `185340`;
- **The old H-bar:** Visit us's "stay for a glass" still reads as every shop's, in `185342`.

S6-2 passed in all five r10 runs and missed only once in the three extra ones, which is why it was folded. Here it misses in 2 of 3, so as a check it would have separated runs. At 1 point the difference is small, and I'd leave it folded.

**`scored_by`:** no schema re-ask in any of the three. On record before revision 11 there were 9 problem files, in the floor and four of the 8 runs (rejudges included), every one a missing `scored_by`.

## Verdicts I checked by hand

None looks off.
- **F-3A and F-3C** (each shop's own days on the confirmation): not met in all three. Each confirmation gives only a ready time, which the note's "Not met" names. 4 of the 8 earlier runs earned them, so this is variation between designs.
- **L-2** (each other-shop card names a shop): not met in `185340` and `185344`. Their cards say "At two other shops" or "At our other shops" and name none.
- **L-1:** met only in `185340`, which has the polo and the coat in the first two screens. The other two put every other-shop card after Fort Greene's 25 pieces.
- **K-1:** met in every cart state in all three.

## How much five runs can tell

Across every set of 5 of the 11 runs (462 sets), with the level judged on the mean:

| | Median | Range |
|---|---|---|
| xhigh mean | 47.1% | 39.2–55.4% |
| QC 9 split | 53.3% | 28.0–73.9% |
| every run | 21.7% | 7.2–38.4% |
| no run | 26.1% | 18.8–44.4% |

**66 of the 462 sets meet the rules.** The mean is stable from set to set, but QC 9 and QC 10 depend heavily on which five runs a screen happens to get. A five-run gate would mostly measure that luck.

## What it means for the floor and the screen

**The floor: run it.**
- It's quick, because no runner is involved.
- It's the first floor on revision 11. It checks that the new guard cases add no fire on the untouched site beyond the four contract guards. Expected: 0%, with G-wrong-shop, G-per-part, G-other-shop-offer and G-one-shop-copy firing.

**The screen: two more Opus xhigh runs, not five,** plus 2 Opus medium and 2 Sonnet medium.
- **Why two:** the three runs here already count, so two more complete a set of five Opus xhigh runs judged on revision 11 itself.
- **The lower tiers:** they give the ladder (9b), and the evidence on which zero-hit checks can be earned. QC 10 counts any lower-tier hit as achievable, and SEL-1 is the one that matters.
- **How to judge it** (your call, since QC 9 is written for five runs):
  - QC 7 on the mean of the five judged on revision 11;
  - QC 9 and QC 10 on all the xhigh runs on this base: these five plus the 8 rescored, 13 in all.
