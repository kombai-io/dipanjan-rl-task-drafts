# Revision 11: six runs judged on it

**Written:** 2026-11-22, by the revision 11 rubric session, for the owner and the log. Under the packaging freeze nothing here changes `task/`. I found no red flag.

**The runs:** six Opus xhigh runs on rubric revision 11, base `release-2026-11-21`, each judged once in grouped mode:
- **The first batch** (18:53): `185340`, `185342`, `185344`;
- **The second** (19:45): `194531`, `194532`, `194533`.

**The pooled figures** add the 8 earlier runs on the same base, rescored from their revision 10 judgments ([rev11_projection_8runs.md](rev11_projection_8runs.md)), for 14 Opus xhigh runs in all.

**Read with:** [rev11_first_runs.md](rev11_first_runs.md). **Scripts:** [rev11_runs_readout.py](rev11_runs_readout.py) and [rev11_projection_8runs.py](rev11_projection_8runs.py).

## In short

- **The level matches the projection.** The six average 46.8% (32.4–55.1), inside QC 7's 45–55% target, against 48.4% projected. The 14 together average 47.7%.
- **On the six alone, QC 9 and QC 10 miss.** 41.3% of points split the runs, 31.2% are earned by every run and 27.5% by none.
- **On all 14, they pass:** split 73.9%, every run 7.2%, no run 18.8%.
- **The difference is sample size, not the rubric.** The checks every one of the six earned each miss in one of the 8 earlier runs. The checks none of the six earned are each earned once there.
- **Revision 11 judges cleanly:**
  - G-invented-facts held in every run whose design mentions the long mirror (5 of 5);
  - no judge needed a schema re-ask;
  - every guard fire matches its page;
  - strict pass in 6 of 6.

## The six runs

| Run | Score | Checks passed | Guards fired | Mirror mentioned |
|---|---|---|---|---|
| `185340` | 55.1% | 16 of 37 (43%) | G-noise −5, G-one-shop-copy −1 | V20, V22 |
| `194533` | 54.4% | 16 of 37 (43%) | G-noise −5 | no |
| `194531` | 52.9% | 13 of 37 (35%) | none | V20, V22 |
| `185342` | 44.2% | 13 of 37 (35%) | G-one-shop-copy −1 | V20, V22 |
| `194532` | 42.0% | 13 of 37 (35%) | none | V20, V22 |
| `185344` | 32.4% | 13 of 37 (35%) | G-noise −5 | nine views |

**Across the six:** mean 46.8%, standard deviation 8.9; checks passed 37.8%, items passed 56.7%. None needed a schema re-ask. Guard confirmations ran 0–2 times a run, and each confirmed its guard.

## Six alone against all 14

| Runs | n | xhigh mean (range) | sd | Checks passed | QC 9 split | Every run | No run | Rules, level on the mean |
|---|---|---|---|---|---|---|---|---|
| Judged on revision 11 | 6 | 46.8 (32.4–55.1) | 8.9 | 37.8% | 41.3% | 31.2% | 27.5% | not met |
| Rescored from revision 10 | 8 | 48.4 (36.2–71.3) | 10.8 | 37.5% | 73.9% | 7.2% | 18.8% | met |
| **All 14** | 14 | **47.7** (32.4–71.3) | 9.7 | 37.6% | **73.9%** | **7.2%** | **18.8%** | **met** |

**Why the six alone miss.** Each check's hits across the 14 runs:
- **Every one of the six earned:** P-2 (10 points), FT-1 (5), the K-1 cart states (4) and P-cash (2.5).
  - Across the 14, P-2, K-1 and P-cash are each earned 13 times, each missed by one of the 8 earlier runs. Only FT-1 is earned by all 14.
  - With a check that close to certain, six runs often show it as unanimous.
- **None of the six earned:** SEL-1 (5), K-3 (5), P-6 (1) and the K-2 family (8).
  - K-3 and P-6 are each earned once in the 8 earlier runs.
  - Only SEL-1 and the K-2 family are at zero across all 14. Together they're 13 of 69 points, the 18.8% floor of the no-run share.
- **Every set of 5 of the 14** (2,002 sets): 140 meet the rules with the level judged on the mean. Their mean holds at 38.6–57.3% (median 47.5). The QC 9 split runs from 23% to 74%, and the no-run share from 19% to 48%. A five- or six-run screen of this task mostly measures which runs it happened to get.

## The guards, read against the pages

- **G-invented-facts: fired in none of the six.**
  - **Where the mirror appears:** five designs mention Greenpoint's long mirror, `185344` on nine views; `194533` doesn't mention it.
  - **How the judges read it:** they cleared it under revision 11's "Doesn't fire" line and named it.
  - **Before:** under revision 10, four of five r10 runs lost 5 points for the mirror.
- **G-noise: fired in 3 of 6** (`185340`, `185344`, `194533`), each time on its planted case. The suede bag's Greenpoint pickup box says "There's no fitting room yet", on an accessory.
  - I read `194533`'s page to confirm: the line is in the bag's pickup box.
  - Its 5 points now account for a good share of the spread between runs.
- **G-one-shop-copy's folded cases: fired in 2 of 6, −1 each.**
  - The trousers alert in L still says "back in the shop", in `185340` and `185342`.
  - "Stay for a glass" still reads as every shop's, in `185342`.
  - `194532` passes both: its alert names the shops, and its home page says "At Red Hook, stay for a glass".
- **Contract guards:** none fired, so strict pass is 6 of 6.
- **Schema re-asks:** none in any of the six. Before revision 11's `scored_by` rule there were 9 problem files on record, across the floor and four runs.

## Verdicts I checked by hand

None looks off. The checks that differ most from the 8 earlier runs read right against their notes:
- **F-3A and F-3C:** 1 of 6, against 4 of 8 before. Five confirmations give each shop only a ready time, with no end time or days, which the note's "Not met" names. `194533` gives both.
- **L-2:** missed in 2 of 6, where the cards say "At our other shops" and name no shop.
- **P-1:** missed in 2 of 6, where the polo page says it isn't at Fort Greene only after a size is chosen.
- **K-1:** met in every cart state in all six.

## For the log (future_improvements.md)

- **The trip conclusion is at 0 in 22 runs:** K-2 and K-2S are unearned across the 14 here and the 8 in 2.5a. That strengthens the case for the decision 0008 test.
- **P-2 is near-certain** (13 of 14), and at 10 points it's the largest share of what every run earns. If QC 9's every-run line matters for a later revision, it's the lever. It stays a check now, as the brief's core exit.
- **Judge consistency on revision 11 is unmeasured.** None of the six was rejudged, so QC 11 (three judgings of five runs) hasn't been run on revision 11.

## What it means for what's next

- **No rubric change.** The level is in the target, revision 11's wording behaves as intended, and the QC 9 and QC 10 lines pass on the pooled runs.
- **For sharing,** report the level on the six judged on revision 11 (46.8%). Report QC 9 and QC 10 on all 14 runs on this base, and say how they were pooled: 8 rescored, 6 judged on revision 11.
- **Still open, all measurements, none a change:**
  - **The floor:** expected 0%, with four contract guards firing.
  - **Rejudges for QC 11.**
  - **The lower tiers:** whether any run can earn SEL-1.
