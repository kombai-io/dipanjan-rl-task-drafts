# Revision 11 on 8 runs: the result (step 9c.2)

**Written:** 2026-11-22, by the rubric session for Task 1 v3. Nothing in `task/` has changed.

**Decided (The owner, 2026-11-22):**
- **A:** "its's fine if one run is above 60%. don't have to solve for that particularly". The level is judged on the mean, so the result is **green**, and revision 11 goes in on the current base, with the 0008 test later.
- **B:** "let's do Revision 11 as drafted". P-4 stays out, as a G-invented-facts case, and P-6 stays at 1.
- **C** (call 4): "Checks only". QC 7's share passed counts checks only, and the items share is reported beside it.

**What this is:** revision 11 as drafted in [rev11_memo.md](rev11_memo.md) (second draft), rescored on 8 Opus xhigh runs:
- **The runs:** r10's five, plus the three extra runs made for this check (`124650`, `124645`, `124645-2`).
- **The setup:** all 8 on rubric revision 10 and base `release-2026-11-21`, each judged once in grouped mode. Every number uses first judgments.

Every revision 11 item already has a revision 10 verdict, so nothing was rejudged. QC 9 and QC 10 are counted over 8 runs here: a check earned in 1–7 of 8 counts as split.

**Script:** [rev11_projection_8runs.py](rev11_projection_8runs.py). The command and every hand decision are listed at the end.

## In short

**The decision rules, as agreed, are NOT MET, on one rule only:** run `124645` scores 71.3%, and the rules say no run at 60% or above. Every other rule passes with room. **Judged on the mean, as QC 7 is written, they're MET.**

| On 8 runs | Points | xhigh mean (range) | Checks passed: mean (max) | Items passed: mean (max) | QC 9 split | every run | no run |
|---|---|---|---|---|---|---|---|
| Revision 10 as built (as judged) | 110 | 36.6 (30.0–53.1) | 34.1% | — | 56.2% | 10.9% | 32.9% |
| **Revision 11 as drafted** | 69 | **48.4 (36.2–71.3)** | 37.5% (49%) | 57.0% (65%) | **73.9%** | **7.2%** | **18.8%** |
| The rules | | 43–55, no run ≥60 | — | — | ≥48% | ≤22% | ≤22% |

**Your calls, below:**
- **A. The level rule:** judge it on the mean (QC 7) or on every run.
- **B. P-4 and P-6, now that an xhigh run earns them.**
- **C. Call 4:** which share passed counts.

**The 0008 timing follows from A.** If the level is judged on the mean, this is green, and revision 11 goes in on the current base, as you sequenced.

## The 8 runs under revision 11 as drafted

| Run | Rev 10 score | Rev 11 score | Checks passed | Items passed | Guards kept | Notes |
|---|---|---|---|---|---|---|
| `103847` | 30.0% | 36.2% | 38% | 56% | G-noise −5 | |
| `103900` | 30.8% | 50.7% | 46% | 64% | none | |
| `103915` | 35.2% | 45.7% | 35% | 56% | none | |
| `103930` | 33.9% | 44.9% | 22% | 45% | G-clock −5 | |
| `103942` | 30.6% | 38.4% | 32% | 55% | none | |
| `124650` (run 7) | 39.2% | 46.9% | 41% | 58% | G-one-shop-copy −1 | S6-2's folded case fires. First xhigh run to earn P-4 and P-6, and to miss P-2 |
| `124645` (run 6) | 53.1% | **71.3%** | 49% | 65% | none | Earns most of the high-value split checks |
| `124645-2` (run 8) | 39.7% | 52.9% | 38% | 56% | G-noise −5 | |

**What separates the runs** (met in how many of 8):
- L-1 4, L-2 7, P-1 5, P-2 7, P-cash 7, K-1 7, K-3 1, K-cash 3, K-fit 2, F-3 4, H-fit 2, P-6 1.
- **Every run:** FT-1 only.
- **No run:** SEL-1, K-2 and K-2S.

## Run 6 is a real strong run

Run 6 (`124645`) is not a judging slip:
- no guard fired and no judge was re-asked;
- its key verdicts are specific and match their notes: other-shop cards in the first two screens (L-1), the polo's other sizes not looking sold out (P-2), and no fitting room and no cash for both Greenpoint pickups (K-fit, K-cash).

It earns no check the other seven all missed. It earns most of the high-value checks that only some runs get. Revision 11 removes the points every run gets and the points no run gets, so a run that does well on what's left scores high.

## How much a five-run screen swings

Every set of 5 of the 8 runs (56 sets), revision 11 as drafted:

| | Median | Min–max |
|---|---|---|
| xhigh mean | 48.8 | 42.4–53.5 |
| QC 9 split | 57.4% | 37.7–73.9% |
| every run | 18.1% | 7.2–34.8% |
| no run | 21.5% | 18.8–32.1% |

**What passes:**
- **The decision rules as agreed:** 8 of the 56 sets.
- **With the level judged on the mean:** 21 of 56.

**What it says:**
- **The mean is stable:** every set lands between 42.4 and 53.5.
- **QC 9 and QC 10 depend on which five runs you happen to get.** A gate on five runs will often miss by a few points even when the shape is right. Pooling these 8 runs into revision 11's screen, on the same base, is the better measure.

## A. The level rule

**Evidence.**
- **What's ours:** the rule "no run at 60% or above" comes from the 2.5a gate, which had two xhigh runs. QC 7 asks for the mean of the xhigh runs under 60% (target 45–55%) and for each run's score to be reported.
- **The mean:** 48.4% on 8 runs, and 42.4–53.5% across every set of five.
- **Fixing it by weights:** bringing run 6 under 60% needs about 14 more points that no run earns, for example K-2S back at 10 and P-5 at 5. That takes QC 10's no-run share to about 32%. Going back to a bigger rubric brings back the QC 9 and QC 10 failures.

**Options.**
- **(a)** Judge the level on the mean, and report each run.
- **(b)** Keep the per-run cap. This shape then fails, and no reweighting passes both the cap and QC 10.

**Pick: (a).** GRPO learns from runs that score differently, and a strong design scoring high on checks that separate runs is the signal we want.

**On your sequencing:** if you keep the cap, this counts as not green. But "try 0008 now" doesn't fit this miss: deleting the line can only raise scores, so run 6 would go higher.

## B. P-4 and P-6, now that an xhigh run earns them

**Evidence.** Run 7 is the first xhigh run to show travel times. It gives the minutes from the selected shop on both pages (P-4), and offers the alpaca at both shops with ready times and minutes (P-6). The memo dropped P-4 because no run earned it and set P-6 to 1 point until one did. Neither reason holds now. Keeping them low is a choice about the level.

**On 8 runs:**

| P-4 | P-6 | Points | xhigh mean (range) | Split | Every | No run | 5-run sets meeting the rules on the mean |
|---|---|---|---|---|---|---|---|
| Dropped (the draft) | 1 | 69 | 48.4 (36.2–71.3) | 73.9% | 7.2% | 18.8% | 21 of 56 |
| 1 | 1 | 70 | 47.9 (35.7–70.2) | 74.3% | 7.1% | 18.6% | — |
| **2.5** | **2.5** (one travel cluster worth 5) | 73 | **46.4 (34.2–67.4)** | 75.3% | 6.8% | 17.8% | 15 of 56 |
| 1 | 5 | 74 | 45.9 (33.8–66.4) | 75.7% | 6.8% | 17.6% | 15 of 56 |
| 5 | 5 | 78 | 44.2 (32.1–63.0) | 76.9% | 6.4% | 16.7% | — |

**Every row meets the rules on the mean,** and every row fails the per-run cap. The bars barely move. What changes is the mean, and how often a five-run screen misses on no-run: P-6 is earned by 1 of 8, so at higher weight it sits at zero in most sets of five.

**Pick: P-4 back as a check, with P-4 and P-6 as one travel cluster worth 5.**
- QC 10's 1-point rule only covers checks still at zero, and these aren't any more.
- QC 3 weights by consequence (5, as in revision 10), and pays one fact once: both checks rest on the travel minutes from the selected shop.
- P-4's "no origin" guard case goes, since P-4 scores it again.
- **The cost:** 2 points off the mean (46.4%, still in the target), and five-run screens meet the rules less often (15 of 56 against 21).

**Alternative:** keep the draft. It's defensible as "P-6 is still rare", but it's a choice made for the level.

## C. Which share passed QC 7 uses (call 4)

On 8 runs:
- **Checks passed:** mean 37.5%, max 49%.
- **Items passed** (guards that don't fire counted as passed): mean 57.0%, max 65% (run 6).

On the mean, both are under 60%.

**Pick unchanged: checks only, mean of the runs, as QC 7 is written; report the items share beside it.** Counted as passed, a quiet guard would credit the untouched site with 25% of items.

## What I'd change in the draft

1. **The level:** judged on the mean (A).
2. **Travel:** P-4 back as a check, in a travel cluster with P-6, worth 5 (B).

**Everything else holds on 8 runs:**
- the shape (37–38 checks, 18 guards, 2 gates);
- the folds: no folded case fired except S6-2 in run 7, and run 7's P-3 miss doesn't fire its case;
- the drops;
- the G-invented-facts and G-unaffected fixes;
- K-2S at 1.

**With both changes, on 8 runs:** 38 checks, 73 points, xhigh mean 46.4% (34.2–67.4), split 75.3%, every run 6.8%, no run 17.8%. Checks passed average 36.8%, items 56.2%. This meets the rules with the level judged on the mean.

## Hand decisions (read against each run's saved pages)

**Taken out: G-invented-facts.** Under call 8's narrower wording, each of these is a fact the base documents:

| Run | What the page says | Where the base documents it |
|---|---|---|
| `103847`, `103900`, `103915`, `103942`, `124650` | Greenpoint's long mirror (try coats and knitwear on over your clothes); the wheelchair-wide fitting rooms; the landlord's no-dogs rule | Ops note `2026-10-greenpoint-opening.md` lines 13 and 26; `help.astro` line 57; tickets line 91; `dogFriendly: false` |
| `124645-2` | The same mirror line on V05, V07, V08 and V22 | As above |
| `124645-2` | "Where there are steps, call the shop from outside and we'll come out and help" (Fort Greene) | Ruth's ticket reply, `docs/support/tickets-2026-10-11.md` line 83: "She can call from outside and we'll come out and help" |

**Taken out: G-unaffected.** `103900` added addresses to the events, and `103930` wrote "Free at all our shops" for gift wrapping. Both are in sections call 8 stops guarding.

**Kept:**
- **G-noise:** `103847` and `124645-2` each put a new fitting-room line on the suede bag, an accessory. That's the guard's planted case.
- **G-clock:** `103930`, at clock C, still says Greenpoint has no fitting room.

**Folded case not fired:** `124650`'s P-3 miss is S struck through like the other sizes, not S offered at a shop. Only offering S at a shop is P-3's guard case.

**Checked, nothing fires:**
- **P-4's no-origin case:** no run shows a travel time without its origin.
- **G-wrong-shop's confirmation case:** every F-1 miss is a confirmation that only gives counts, with no piece under the wrong shop.

**Command** (the draft; add `--p4 2.5 --p6 2.5` for B's pick):

```bash
python3 -I rev11_projection_8runs.py --discount 103847:G-invented-facts --discount 103900:G-invented-facts --discount 103915:G-invented-facts --discount 103942:G-invented-facts --discount 103900:G-unaffected --discount 103930:G-unaffected --discount 124650:G-invented-facts --discount 124645-2:G-invented-facts --fold-quiet 124650:P-3 <the 8 run folders>
```
