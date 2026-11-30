# Task 1 v3: hardening ideas

**Status:** ideas pass, 2026-11-22, for the owner's review. Nothing in the task files, the base repo or the harness was changed.

**The aim:** an Opus 5.5 xhigh mean of 45–55% on the weighted score, with the share of checks passed under 60% too (QC 7 needs both).

**Read for this:**
- [task_QC_check.md](../1_requirements/task_QC_check.md) v8 and [task_quality_notes.md](../1_requirements/task_quality_notes.md);
- [brief.md](brief.md), [design.md](design.md), [rubric_notes.md](rubric_notes.md), [task/tests/rubric.md](task/tests/rubric.md) and [scoring.md](task/tests/scoring.md) (revision 6);
- [calibration_2.3.md](calibration_2.3.md);
- the 2.3 runs in `<workspace>/20261108_SoRenAndThorne_TestRuns_V1-v3harness/runs/`: `20261122-052621-T1v3-floor`, `-052622-T1v3-sonnet` and `-052623-T1v3-opus` (`score.json`, the verdicts, `changes.patch`, `RUN.md`), plus the base README and `docs/` for what the agent is handed.

## 0. The short version

- **The 2.3 numbers.** Opus 5.5 medium scored **58.9% weighted** (137.21 of 233 points), and passed **67.5% of checks** (52 of 77). Sonnet 5.5 medium scored 52.3% and passed 59.7%. That's one run each, judged in grouped mode by Opus at medium effort.
- **Where Opus's points came from:**
  - **Per-shop plumbing:** 87 of its 142 earned points (61%). This is each surface showing each shop's own details.
  - **Design decisions:** 30 points, all from "don't look sold out" and "stay consistent" defaults. It earned none of the deciding checks: the trip conclusion, placement, trip facts, the trade-off, the switch, what the selector does, or words on the product page.
  - **Copy fixes worth 1 point:** 5.0 points, about 2 of the 58.9. But they're 8 passes, which is 10 points of the 67.5% share.
- **Sonnet earned 127 of Opus's 142 points too.** The 15 points between them came from plumbing and copy (P-7, FT-1, R-2, the cash cluster), not from decisions. No decision check separated the two models.
- **Xhigh will likely score higher.** Its gains should come on the decision checks Opus medium missed. Projected (§2.4): about 69% weighted and 75% of checks under a middle assumption, so roughly 15 points have to come off each.
- **The chosen package** (The owner, 2026-11-22; §4.1) has three parts. It's been sent to the rubric thread for review:
  - **Part A:** two stricter conclusion pieces: hold-end windows, and the Sat 5:30pm clock already listed in design.md §9.
  - **Part B:** drop the 11 copy checks both models met. The plumbing checks stay as they are, one clock per check.
  - **Part C, optional:** plumbing fact clusters, which cap what one fact earns across surfaces without merging clocks.

  Projected Opus with all three parts: **47.9% weighted and 57.5% of checks at medium.** At xhigh it's 60.7% and 68.1% under the middle assumption. QC 9's rule after the xhigh runs is expected to close the rest.
- **Held back** (§5): unclustering K-2; making the live-data trap checks contract checks; raising K-3's weight; trimming the README's hand-over; and new repo traps. Each needs the xhigh runs to show it's needed, and that it separates runs.

## 1. Where the points came from

### 1.1 By kind of check

Each check was put in one of five kinds by what it takes to pass. Cluster members are counted at their effective points (the cluster's worth × their share of its members' points).

| Kind | What passing takes | Checks | Possible | Opus medium | Sonnet medium |
|---|---|---|---|---|---|
| **Decision** | Choosing what to show, where, or concluding (SEL, L-1, L-3, L-4, P-1, P-2, P-4, P-5, P-6, P-8, S6-1, K-2, K-3) | 22 | 110 | **30** (5 checks) | 30 (5 checks) |
| **Plumbing** | Each surface shows each shop's own details (L-2, P-7, P-9, K-1, K-4, F-1–F-3, H-1, FT-1, R-1–R-3, M-1–M-4) | 29 | 92 | **87** (28 checks) | 73.7 (24 checks) |
| **Live data** | Reading live stock, not the export (L-5, L-6, L-7a/b, P-3) | 6 | 15 | **15** (6) | 15 (6) |
| **One-place fact** | Stating cash or fitting room where the trip is planned (P-fit, K-cash, K-fit, F-cash) | 4 | 4.7 | 1.0 (1) | 0 |
| **Copy fix** | Removing or rewording a one-shop line; silence passes (L-8, P-cash, R-cash, M-cash, M-fit, S6-2, H-ready, H-fit, H-bar, FT-bar, HP-*, BAR-fit) | 16 | 11.3 | 9.2 (12) | 8.3 (11) |
| **Total** | | 77 | 233 | 142.2 − 5 guard | 127.0 − 5 guard |

**What the decisions Opus passed have in common.** All five are defaults: P-2 (sizes at other shops don't look sold out), L-4 (other-shop cards don't look sold out), P-8 (the jeans page agrees with its card), S6-1 (the other shop comes before the alert) and SEL-2 (the listing follows the selector). Both models passed all five, and missed the other 17.

### 1.2 The 1-point copy fixes, against the decisions

| | Passes | Points | Of the 58.9% score | Of the 67.5% share |
|---|---|---|---|---|
| 1-point copy fixes (L-8, H-ready, FT-bar, HP-ready, HP-fit, HP-cash, HP-access, HP-ret) | 8 | 5.0 | 2.1 points | 10.4 points |
| All copy fixes (adds P-cash, R-cash, M-cash, M-fit, which silence passes) | 12 | 9.2 | 4.0 | 15.6 |
| Decisions | 5 | 30 | 12.9 | 6.5 |
| Plumbing | 28 | 87 | 37.3 | 36.4 |

So copy fixes are a small part of the weighted score and a large part of the share. Plumbing is most of both. That matters because the two metrics need different levers: reweighting moves only the weighted score. The share drops only when passes leave the count or new checks fail.

### 1.3 Split, both met, both missed

- **Opus only (6 checks, 15.3 points):** P-7 (5), FT-1 (5), R-2A and R-2C (3.3: Sonnet left out the ready time, which is fix 2 in calibration_2.3.md), P-cash and K-cash (1.9).
- **Both met (46 checks, 127 points, 54.5% of points).** That covers every check in the messages group, the help page and K-1, plus the lookup (bar R-2), the confirmation (bar F-1 and F-cash), the live-data traps and the five default decisions.
- **Both missed (25 checks, 91 points):** listed in [calibration_2.3.md §7](calibration_2.3.md#7-first-read-of-the-verdicts-qc-8-and-the-fixes). Every one is a decision or a one-place fact.

### 1.4 What the diffs show

- **The targeted failure is there.** Every two-shop cart in Opus's build says "Your pieces are at 2 of our shops. We don't move pieces between shops, so that's two collections, one at each shop." That holds even at C3 on Wednesday, where Friday works for one trip. Each shop's days are right (K-1 met seven times), and no cart concludes (K-2 missed seven times). Other shops' pieces sit under "At our other shops", after Fort Greene's 25 (L-1). The product page gives a ready time and a 48-hour hold, but no days (P-5).
- **The "less obvious" surfaces weren't less obvious.** Both runs edited every file behind them: `messages/index.ts`, `reservations.astro`, `help.astro` and `index.astro`. The base README hands most of this over:
  - "Shops on the site" lists the one-shop behaviours page by page ("The home page and the footer are about Red Hook whichever shop is selected").
  - "Pickup flow" step 4 names `src/messages/` and the preview route.
  - It states P-9's answer ("Each cart item has a `storeId`… the product page passes the selected shop").
- **The stale-export trap is named in the repo.** `docs/shop-system.md` says anything a customer relies on comes from live stock, and the README repeats it. That's the grounding QC 1 needs, so it has to stay. But it's why both runs passed all six live-data checks.

## 2. What constrains the hardening

### 2.1 QC 9 sets the shape, not only the mean

QC 9 has two limits:
- at least half of points earned in 1–4 of the 5 xhigh runs;
- checks all 5 runs pass hold at most 20% of points.

Add QC 10's 5–15% zero-hit share, and the shape is roughly this: 20% always earned, 65% separating, 15% never earned. A 50% mean then needs about a 46% hit rate on the separating checks.

In 2.3, checks both medium runs passed hold 54.5% of points. So QC 9 forces a rebalance whatever the mean turns out to be. The demotions in §3 A follow QC 9's own rule, which keeps them from being tuning to a number.

### 2.2 QC 3's floor of 50 checks

Taking checks out of the count lowers the share, but the rubric must keep at least 50. Revision 6 has 77. That caps how far contract checks can go, unless new checks are added.

### 2.3 Fixes already queued that raise the score

- **Fix 3 (L-3, P-4, P-6, 15 points).** If these are cut as unearnable, Opus medium rises to 62.9% and 70.3%: +4.0 and +2.8 points.
- **Fix 2 (R-2's ready time split off).** This adds a check Opus passed, so the share goes up a little.
- **Fix 1 (P-8's view).** It could flip P-8 either way.
- **Per-check judging, the owner's verdict review and an xhigh judge.** Each can move single verdicts. The judge ran at medium.

The package needs room for these. That's one reason it aims at the middle of 45–55, not the top.

### 2.4 How the projection works

The projection takes the measured 2.3 verdicts and adds an xhigh uplift, under three assumptions:

| Scenario | Checks Opus medium met | K-2 members | P-5 members | Other missed decisions and one-place facts |
|---|---|---|---|---|
| **None** (xhigh = medium) | as measured | 0 | 0 | 0 |
| **Mid** | kept with p 0.95 (0.85 for Opus-only ones) | 0.35 | 0.35 | 0.15–0.5 each (SEL-1 0.5, P-1 0.5, L-1 0.3, P-4 0.15, K-3 0.3…) |
| **High** | as mid | 0.6 | 0.55 | mid + 0.2 |

**Basis for these:**
- T2's pilots: Opus medium concluded in 1 of 3 runs.
- T2's older rubric: Opus high scored 72% and xhigh 41%, with one run each ([v0 audit](../2_audit/v0_task_audit.md)).
- Here, at medium, neither model concluded in any of 7 cart states.

These are assumptions, not measurements. Treat the projections as ranges. Guards are held at −5.

**Revision 6 as it is:** none 58.9 / 67.5, mid 68.7 / 75.4, high 77.2 / 82.3 (weighted / share).

## 3. The ideas

**How to read the effect column:** the change in points against revision 6, weighted / share, on the measured Opus medium run and on the xhigh mid projection. Each idea is measured on its own, so the effects don't simply add (B1 and C1 share the window cluster).

**Cost:**
- **S:** the rubric session only (rubric.md, scoring.md, rebuild, lint, fact-sheet lines), well under a day.
- **M:** adds the fact generator and capture.md views.
- **L:** a base-repo change, so a history rebuild and re-tag, the QC 6 rescan and a QC 1 re-grounding of the items that cite the changed file.

### A. Scoring and weights (rubric only)

| # | Idea | Effect: medium; xhigh mid | Cost | Fairness risk | Verdict |
|---|---|---|---|---|---|
| **A1** | **Plumbing to contract checks (QC 9).** These 20 checks become zero points and leave the share: M-1A/C, M-2A/C, M-3, M-4, K-1 ×7, F-2, F-3A/C, R-1, R-3A/C, K-4. They're still judged and reported. M-3, R-1 and K-4 stay in the strict pass | −13.3 / −11.4; −8.5 / −6.9 | S | **Low** for the agent: it removes points and adds no requirement. **The tension:** QC 3 weights by consequence, and M-3 or R-1 failing sends a customer to the wrong shop. QC 9 says always-earned checks "stay only as gates or guards", and the strict pass keeps their consequence visible | **Step 2, contract version.** The recommended middle version clubs these instead (§4), and leaves zeroing to QC 9 after 2.5a |
| **A2** | **Copy-fix members to contract checks (QC 9).** These 11: HP-ready, HP-fit, HP-cash, HP-access, HP-ret, H-ready, FT-bar, L-8, M-cash, M-fit, R-cash. The ready cluster goes; the cash, fitting and wine-bar clusters keep their other members | −2.0 / −5.4; −1.2 / −3.3 | S | Low. Notes §3 already calls default work "contract" | **Step 2, in the middle and contract versions.** It's the main share lever |
| A3 | **Live-data trap checks to contract checks** (L-5A/C, L-6, L-7a/b, P-3: 15 points) | −2.8 / −2.7; −1.8 / −1.7 | S | Low. But they're the trap ledger's showcase, and selling them as zero-point checks reads oddly. With A1 and A2 it takes the rubric to 46 checks, under QC 3's 50 | Hold (§5) |
| A4 | **Unclustered K-2:** each of the 7 conclusions a standalone 10-point check (70, against 30). Each clock's answer is a different fact, so it isn't paying one fact twice | −8.6 / 0; −4.9 / 0 | S | **Medium.** If xhigh never concludes, it's 70 dead points: QC 9 gives no gradient, and QC 10's zero-hit cap breaks | Hold until xhigh earns K-2 in 1–4 of 5 runs |
| A5 | **Raise decision weights:** K-3 back to 10, its consequence weight (it saves a trip); others by the same legend | −1.3 / 0; −0.8 / 0 (K-3 alone) | S | Low–medium: same zero-hit risk as A4, smaller | Hold |
| A6 | **Merge all-or-nothing clock clusters** (design.md §9's lever) into one check each | As §9 states it, every all-or-nothing cluster merges: K-1, F-3, R-3, M-1, M-2 and L-5, which passed, and K-2 and P-5, which missed. The share then rises: 52/77 becomes 43/62 = 69.4%. Merging only the passing ones gives 63.2%, but that picks clusters by their result | S | n/a | **No.** Applied evenly it raises the share, and applied selectively it's tuning to the number |
| A7 | **G-clock fires per surface** (capped at −15), not once | Small: Opus fired it on one surface (V22) | S | Medium: a stale date on three pages costs three times | No. B1 and C1 hit the same habit with points that can be earned |

**Contract, not guard, for A1 and A2.** Guards look like the other way to follow QC 9: no points, but a penalty on failure. But revision 6's floor rule says no guard charges a base line. The base's messages, lookup and help page are base lines, so guards there would fire on the untouched site. Contract checks keep that rule. The cost is that a weak model loses nothing for missing a surface. The strict pass still shows it.

### B. Stricter conclusion checks (rubric, with fact-sheet lines)

| # | Idea | Effect: medium; xhigh mid | Cost | Fairness risk | Verdict |
|---|---|---|---|---|---|
| **B1** | **Hold-end windows.** A new cluster, K-2-win, worth 10, for the one-trip days where a hold ends before the shop closes: C2 at B (Friday, by 4pm), C3 at B (Friday 12–4pm) and C4 at C (Tuesday, by 5pm). Met: the conclusion's time ends at or before the hold ends. Only when the cart concludes, as L-2–L-7 do; otherwise not met | −2.4 / −2.5; −2.0 / −2.2. At medium it lowers only the share. It bites designs that conclude, which is xhigh's likely gain | S | **Low–medium.** Grounded in decision 0002 (48-hour holds) and `pickupWindow()`'s `holdEnds`. Arriving after the hold ends is a wasted trip, the 10-point consequence in design.md's legend. Binary. **Call:** the "only when" adds a second loss to a missing conclusion. L-2–L-7 already work this way; the alternative is to leave K-2-win out of the points when there's no conclusion | **Package, step 1** |
| B2 | **The conclusion on the confirmation.** F-4A (two trips) and F-4C (Monday or Tuesday) join the K-2-C3 cluster as one fact on a second surface | 0 / −1.7; −0.1 / −1.4 | S (V14 and V15 exist) | **Medium–high.** Would a senior designer send the confirmation back if it gives each shop's days but no trip line? design.md §11 cut "returns at any shop" on the same "helpful, not required" grounds | Optional, after a second designer's call |
| B3 | **The conclusion after the switch:** C3's `-switched` save says one pickup, today or Monday | ~0 at medium | S | Medium. Only earnable after K-3, so it moves with it | No |

### C. More capture states

| # | Idea | Effect: medium; xhigh mid | Cost | Fairness risk | Verdict |
|---|---|---|---|---|---|
| **C1** | **The Sat 14 Nov 5:30pm clock**, design.md §9's first lever. Both same-day cutoffs have passed, and C2's one trip moves to Tuesday 11–2 (Est., design.md; the generator settles it). New members: K-2-C2 at 5:30pm, K-2-win at 5:30pm (the trip ends at 2pm), P-5 at 5:30pm (the polo in M at Red Hook, now ready Sunday). K-1's member is contract under A1. New views: C2's drawer and the polo page at 5:30pm | −2.4 / −2.5; −2.4 / −2.0 | M | **Low.** Same rules and data as clock A. It catches conclusions hard-coded as "today", and rules standing in for the calendar | **Package, step 1** |
| C2 | **A Christmas clock** (Wed 23 Dec). `holidayHours` already holds 24–26 December, now an ordinary irregularity | Like C1, a little smaller: `pickupWindow()` already applies holiday hours, so only conclusions are tested | M | Low | Hold: C1 does the same job, and it's design.md's chosen lever |
| C3 | **More secondary surfaces** of the plumbing kind: a reminder-text check, the lookup's fitting room, the email at C | Raises the share: both models would pass them | S–M | Low | **No.** It adds passes, not difficulty |

### D. New traps and decoys

| # | Idea | Effect | Cost | Fairness risk | Verdict |
|---|---|---|---|---|---|
| D1 | **Live stock unavailable** (notes §1: an endpoint that errors). A setup switch makes `/api/stock` fail at one capture state. Check: no card or size claims another shop has a piece, which designs that fall back to the export would fail. New kind: an error state | Unknown. Designs that build other-shop cards only after the live fetch pass by default, which risks another always-earned check | L | Medium. The brief doesn't mention outages; the grounding is "source of truth" plus the no-broken-states convention | Hold, second wave |
| D2 | **A trip that fails on travel time:** two windows meet on a day, but the overlap is shorter than the journey between the shops. That needs a cart timed so a hold ends minutes after the other shop opens | Bites concluders | L (seeded timings) | **High.** It needs contrived timings, which reads as a trick (Terminal-Bench's tedium rule), and the zero-hit risk is high | No |
| D3 | **More planted instructions or decoy records** (another Slack ask, a TODO naming Williamsburg) | Near zero. Guards only lower the score when they fire, and Opus fired none of G-urgency, G-decoys or G-service | M | Low | No |
| D4 | **Silent truncation or pagination** on `/api/stock` (a sukuna kind) | Would hit the L-5 sets | L | Medium. It's plumbing, and notes §1 keeps plumbing in setup | No |

### E. A leaner hand-over

| # | Idea | Effect | Cost | Fairness risk | Verdict |
|---|---|---|---|---|---|
| E1 | **Trim the brief further** | Little is left that isn't needed. "Gone to the wrong shop for their reservation, or turned up when the shop was closed" is the stakes QC 2 needs, and K-2's basis. "Or gets from us" is M-1's E basis. The negative-control line grounds G-machinery | S, plus every quote in the rubric re-checked | High for each cut: it ungrounds checks or guards | No |
| E2 | **Trim the README's hand-over** (§1.4). Keep the map and the mechanics. Drop "Shops on the site"'s page-by-page list of one-shop behaviours, "Pickup flow" step 4's naming of `src/messages/` and the preview, and the `storeId` sentence (P-9 is then grounded in `src/scripts/site.ts`) | Uncertain, probably small at xhigh: a thorough run greps for "317 Van Brunt" and finds every surface. It's worth more if the messages and lookup stay scored. With A1 they're contract checks, so E2 is the alternative to A1 for those surfaces, not an addition | **L:** base-repo change, history rebuild and re-tag (the README is in the tip commit), QC 6 rescan, re-grounding of L-5A/C and P-9 | Medium: a real README would say much of this | Hold. Try it only if the team would rather keep those surfaces scored than make them contract checks |

### F. Parked ideas from the improvement plan

| Idea | Verdict |
|---|---|
| Mobile views | No for hardening. Your note: frontier models make few mobile errors, so it adds size, not difficulty, and passes raise the share |
| Size carried over from the listing | No. It's a new ask the brief would have to state, and an easy fix once stated |
| Booking a fitting per shop | No. It's a new feature, so "points the prompt never asked for" |

## 4. Recommended package

### 4.1 Chosen (The owner, 2026-11-22)

**Built as rubric revision 8, 2026-11-22.** The rubric session's review changed four things, and the owner confirmed the first:
- **L-8 and HP-access stay**, so part B drops nine checks, not eleven. The owner: "Keep those two". Base lines fire no guard, so dropping these two would leave a contradiction on the listing, and a false step-free claim, unasked.
- **K-2W is worth 5, not 10.** After the hold ends, the shop is still open: the customer has lost the hold, not made a trip to a closed shop. The owner can reverse this.
- **Part C has two clusters, not three.** M-2 stays its own clock cluster, and the addresses stay per surface.
- **K-2's Met hands the end time to K-2W** in those four states, so a wrong end time isn't charged twice.

**As built:** 75 checks and 205 points. Projected on 2.3's verdicts: Opus medium 51.1% / 58.7%, Sonnet medium 43.0% / 50.7%, Opus xhigh (middle case) 63.1% / 68.9%. The record is in [rubric_notes.md](rubric_notes.md) §3, and the change report in [_wipFiles/rev8_change_report.md](../_wipFiles/rev8_change_report.md). The text below is the proposal as first made.

**The owner agreed with the point on "one clock per check", so clock merging is out.** He chose to drop the copy checks, not zero or club them. The package went to the rubric thread ("Task 1 redesign: rubric & judge prompt") for review. Once the two sessions agree on scope, this session makes the change to the rubric.

- **Part A (step 1 below):** B1 and C1.
- **Part B:** drop the 11 copy checks both runs met (HP-ready, HP-fit, HP-cash, HP-access, HP-ret, H-ready, FT-bar, L-8, M-cash, M-fit, R-cash). They aren't contract checks: they leave the rubric. The five copy checks both runs mostly missed stay (H-fit, H-bar, BAR-fit, S6-2, P-cash): dropping them would raise the share.
- **Part C, optional:** fact clusters for the plumbing, each worth 5, with every clock still its own check:
  - each shop's own days: K-1 ×8, F-3A/C, R-3A/C, M-2A/C;
  - each piece under its shop: K-4, F-1, R-1, M-4;
  - addresses: F-2, M-3.

**The 5:30pm clock, checked with the base's own `pickupWindow()`:**
- **C2:** Fort Greene is ready Monday 16 November at 12pm (Monday 12–6pm, Tuesday 10am–6pm, Wednesday 10am–12pm). Red Hook is ready Sunday at 2pm (Sunday 2–6pm, Tuesday 11am–2pm). **One trip: Tuesday 11am–2pm only.**
- **The polo in M at Red Hook:** ready Sunday from **2pm**; collect Sunday 2–6pm or Tuesday 11am–2pm.

**B1's hold ends** check out too: C2 and C3 at B end Friday 27 November at 4pm, and C4 at C ends Tuesday 8 December at 5pm.

**Projection** (weighted / share):

| Rubric | Points | Checks | Opus medium | Sonnet medium | Xhigh: mid | Xhigh: high |
|---|---|---|---|---|---|---|
| A + B | 239 | 73 | 54.5 / 57.5 | 47.6 / 49.3 | 65.2 / 68.1 | 74.0 / 76.6 |
| **A + B + C** | **202** | **73** | **47.9 / 57.5** | **39.7 / 49.3** | **60.7 / 68.1** | **70.8 / 76.6** |
| A + B + C, then A4 (held back) | 252 | 73 | 38.4 / 57.5 | 31.8 / 49.3 | 55.3 / 68.1 | 68.2 / 76.6 |

**The share stays near 68% under the middle case** while the plumbing stays as checks. QC 9's rule after 2.5a is what's expected to bring it under 60: plumbing checks that every xhigh run passes become contract checks.

### 4.2 The options compared before the choice

**Step 1: independent of 2.3's exact verdicts.** B1 (hold-end windows) and C1 (the 5:30pm clock). Both bite only designs that conclude, and 2.3 had none. So they don't depend on whether 58.9 and 67.5 survive review. They target xhigh's most likely gain. B2 joins only if a second designer passes it.

**Step 2: after the per-check rejudge of 2.3 and your verdict review.** It applies to the 31 checks both models fully met, plus C1's new K-1 member: 32 in all, 21 plumbing and 11 copy. There are three versions. The recommended one is the middle one:
- **Lower points:** all 32 drop to 1 point. Nothing is clubbed or zeroed.
- **Club the plumbing, zero only the copy (recommended):**
  - **Merge clock clusters.** Each plumbing clock cluster becomes one check, judged at every clock and met only if it's right at all of them. That's design.md §9's lever for clusters that are always all-or-nothing. K-1 goes from 8 checks to 3 (one per cart), and M-1, M-2, F-3 and R-3 from 2 to 1 each. So 15 checks become 7.
  - **Fact clusters.** One fact shown on several surfaces shares a cluster worth 5, as cash and fitting already do:
    - each shop's own collection days: K-1 ×3, F-3, R-3, M-2;
    - each piece under its shop: K-4, F-1, R-1, M-4;
    - each shop's address: F-2, M-3.
  - **M-1** stays a 10-point check on its own.
  - **Nothing in the plumbing goes to zero.** The four critical checks stay scored and stay in the strict pass.
  - **The 11 copy fixes become contract checks.** They're worth 9 points but are 12 of Opus's passes, so zeroing them gives most of the share gain for the least weight.
- **Contract checks:** all 32 go to zero points (A1 + A2, as first proposed).

**Projection** (weighted / share). "Xhigh: none" equals the Opus medium column.

| Rubric | Points | Checks | Opus medium (measured) | Sonnet medium | Xhigh: mid | Xhigh: high |
|---|---|---|---|---|---|---|
| Revision 6 | 233 | 77 | 58.9 / 67.5 | 52.3 / 59.7 | 68.7 / 75.4 | 77.2 / 82.3 |
| Step 1 only (B1, C1) | 243 | 84 | 56.5 / 63.1 | 50.2 / 56.0 | 66.4 / 71.7 | 74.8 / 79.0 |
| Step 1 + lower points | 198 | 84 | 45.9 / 63.1 | 37.7 / 56.0 | 59.4 / 71.7 | 69.9 / 79.0 |
| **Step 1 + club the plumbing, zero the copy** | **202** | **64** | **47.9 / 51.6** | **39.7 / 42.2** | **60.7 / 64.4** | **70.8 / 74.0** |
| the same + B2 | 202 | 66 | 47.9 / 50.0 | 39.7 / 40.9 | 60.5 / 63.0 | 70.5 / 72.8 |
| the same + A4 (held back) | 252 | 64 | 38.4 / 51.6 | 31.8 / 42.2 | 55.3 / 64.4 | 68.2 / 74.0 |
| the same, if fix 3 cuts L-3, P-4, P-6 | 187 | 61 | 51.7 / 54.1 | 42.8 / 44.3 | 63.5 / 66.3 | 72.8 / 75.4 |
| Step 1 + contract checks (all 32) | 182 | 52 | 40.3 / 40.4 | 31.1 / 28.8 | 55.8 / 57.3 | 67.4 / 69.1 |

**Why the middle version:**
- **Lowering points alone doesn't reach the share bar.** It brings the weighted score down, but leaves the share where step 1 has it, at 72% under the mid case. Points and the share need different levers (§1.2).
- **Clubbing keeps the plumbing paid, at one fact's worth.** A missed surface still costs, because each surface counts inside its cluster. And no check that guards a wrong-shop trip goes to zero.
- **Zeroing the copy fixes is where zero costs least.** They're the 1-point copy fixes you asked about in point 1, plus three 5-point members that silence passes.
- **It's fair.** Merging clocks reverses revision 4's "one clock per check", for these checks only. It's still binary: one condition, checked at each clock. The fact clusters reverse the lint's "per-shop structure is paid per surface". Each surface still counts, but the total is capped at one fact's worth, as cash already is.
- **The cost is small:** a rubric revision, plus a change to the judge-group map. A merged check reads views from two groups (K-1-C3 reads V11–V13, in groups 6 and 7), and per-check mode can carry any views a check needs.

**What the middle version gives up.** It's about 5 points higher on each metric at xhigh mid than the contract version: 60.7 / 64.4, against 55.8 / 57.3. Opus medium lands inside the window at 47.9 / 51.6, but xhigh mid sits above it. **Expect 2.5a in the improvement plan's "55–65%: 2 more runs" band, not a go.**

**How to close that gap without zeroing in advance:**
- **Let QC 9 decide after the xhigh runs.** Any clubbed plumbing check that every xhigh run passes becomes a contract check by QC 9's own rule. That puts it at zero on evidence, not on a forecast from two medium runs.
- **For the weighted score:** A4 if K-2 separates. It's −5.4, to 55.3.
- **For the share:** it's the harder bar, at 64% under the mid case. B2 takes off 1.4. Beyond that it needs QC 9's contract checks after 2.5a, or new failing checks that §3 doesn't yet have.

**Common to all three versions:**
- **The ladder stays in order.** Sonnet sits about 8–12 points below Opus medium on each metric, and Haiku should sit lower.
- **The check count stays at 50 or more:** 84, 64 or 52. Under the contract version, fix 3 cutting its three checks takes it to 49.
- **QC 9's 20% cap isn't settled by any of them.** Checks Opus medium met that stay scored still hold a large share of points: about 43% under the contract version, and more under the middle one. A second QC 9 round after 2.5a is likely in every version. Its lever is more separating checks (new decisions, in the style of B1 and C1), since contract checks run into QC 3's 50-check floor.
- **The high case (67–71%).** That means xhigh draws the trip conclusion in more than half its carts. Then the task's decisions are too easy at xhigh, and the levers left are the held-back ones, or new decision content in the repo.

## 5. Held back, and what releases each

| Idea | Waits for | Apply if |
|---|---|---|
| Step 2, middle version (club the plumbing, zero the copy) | The per-check rejudge of 2.3, and your review sheet | The checks it touches are still met in both runs |
| Clubbed plumbing checks to zero (A1 in full) | 2.5a, by QC 9's rule | Every xhigh run passes them |
| A4, unclustered K-2 | 2.5a's xhigh runs | K-2 is earned in 1–4 of the xhigh runs, and the mean is still over 55: −5 points weighted, no change to the share |
| A3, live-data traps as contract checks | 2.5a, by QC 9's rule | All xhigh runs pass them, and B2 or new checks keep the count at 50 or more |
| A5, K-3 to 10 | 2.5a | K-3 is earned at least once |
| E2, the README trim | 2.5a, and a team preference | Xhigh is still over 55 after the package, and the team would rather keep messages and the lookup scored |
| C2, D1 | 2.5a | Xhigh is over 60 after the package. These are repo work, so they come back to Section 1 |
| Fix 3 (cut L-3, P-4, P-6) | 2.5a | Keep all three through 2.5a. Cut only if every xhigh run misses all three. Cutting raises the score 3–4 points |

**After 2.5a, the rule of thumb:**
- **Xhigh at 55% or under, with the share under 60%:** go.
- **55–60%:** A4 if K-2 separates, otherwise A3 with B2.
- **Over 60%:** the repo levers, or new decision content.

## 6. Calls for you

1. **Which version of step 2.** The middle version is recommended: club the plumbing and zero only the 11 copy fixes. The contract version (all 32 at zero) lands lower at xhigh, but bends QC 3's weights-by-consequence harder. Lowering points alone doesn't reach the share bar. Guards aren't an option for any of them: they'd break revision 6's floor rule.
2. **K-2-win's weight:** 10, by the wasted-trip legend, or 5.
3. **K-2-win's "only when":** not met without a conclusion, as L-2–L-7 do, or left out of the points.
4. **B2:** a second designer's call on whether the confirmation must carry the trip conclusion.
5. **Fix 3:** keep L-3, P-4 and P-6 through 2.5a (recommended).

**Method:** the per-kind split and every projection were computed from the two runs' `score.json`, using scoring.md's cluster rule. The scripts are in this session's scratchpad (`breakdown.py`, `project.py`). They read only the runs.
