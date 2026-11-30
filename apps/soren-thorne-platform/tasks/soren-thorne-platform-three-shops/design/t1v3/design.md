# Task 1 v3: task design (step 1.3)

**Status:** revision 1.1, for the owner's review, 2026-11-22. The reviewer passed it in round 2, after one fix (below). Nothing in the site repo or the harness was changed. The fact generator was updated to these capture states and rerun ([§5.8](#58-the-fact-generator)).

**Changed after approval, in step 1.5 (2026-11-22, the owner, from the rubric reviews).** The rubric in [task/](task/) is now the source for these; this doc isn't rewritten:
- **§3.1:** the "every state" rule is gone, and every check reads one clock. Decisions whose answer changes by clock are clock clusters (L-5, K-1 ×3, F-3, R-2, R-3, M-2, as well as P-5, K-2 and M-1). The structural checks (S6-1, K-4, K-fit, F-1, F-2, FT-1, R-1, M-3) are judged once, at A. The item target rises from 80 to 90.
- **§3.2:** cluster members carry their own points (5 for design surfaces, 1 for copy fixes), and a cluster earns its worth × the points-weighted share, as in DOE.
- **§5.7:** see the note there.
- **§6:** K-3 is 5 points, not 10; set checks score F0.5. The rubric has 76 checks, 13 guards and 233 points.
- Details: [rubric_notes.md](rubric_notes.md) §3.

**Revision 1** answers the round 1 review ([design_review.md](design_review.md)) and its addendum:
- **M1:** every compound check is split into single conditions, and the budget is re-cut on the split versions ([§6](#6-check-budget-per-surface)).
- **M2:** 10-point checks with several states are split by clock into a proportional cluster by default ([§3.1](#31-checks-with-several-states)).
- **M3:**
  - SEL-4 becomes a guard on wrong-for-the-date facts (G-clock);
  - the switch check moves to a cart where it turns two trips into one (C3, re-cut);
  - the travel-time check names its origin;
  - "both pickups visible as the drawer opens" is cut.
- **M4:** carts are built with `?store=` only; the design's own cross-shop path is captured once, as its own check (P-9).
- **M5:** the harness restores the base's message preview page before capture ([§3.3](#33-red-lines-gates-and-the-capture)).
- **Minor points folded in:**
  - m1: the cluster rule is now an explicit decision in [§8](#8-for-your-review);
  - m2: S tags are added where a script can verify;
  - m3: a mechanical broken-page rule;
  - m4: the polo is out of L-5's set;
  - m5: §5.1's wording fixed;
  - m6: the reviewer's history-rebuild method, in §10;
  - m7: a flag on pickup-logic diffs.
- **The addendum:** 4 coarse judge groups for the screen (2.5a), with the 12-group split kept for the optional 2.5b ([§5.7](#57-judge-calls)).

**Revision 1.1** answers round 2:
- **R2-1:** the ready-time cluster is worth 1, not 5. Both its members are copy fixes, and copy fixes are a 1-point floor (improvement plan §0). Totals drop by 4 points.
- **Round 2's notes for step 1.5,** folded in now:
  - P-4's judge note accepts a travel time between the two shops involved;
  - the screen records per-state results for the 5-point every-state checks;
  - the run log notes the preview restore.

**Built on:**
- the decisions in [plan.md](../_wipFiles/plan.md): D2–D6, 1440px only, the scope rule, uniform returns, Greenpoint's 1 December change, and "screen first, then scale". None is reopened here, except the one the cluster rule changes, which [§8](#8-for-your-review) names;
- the [improvement plan](improvement_plan.md) §0–1, the [repo plan](repo_plan.md) (surface map, trap table), [base_build_notes.md](base_build_notes.md) and [deslop_report.md](deslop_report.md);
- [task_QC_check.md](../1_requirements/task_QC_check.md) v7 and [task_quality_notes.md](../1_requirements/task_quality_notes.md) §2–4;
- the old T1 and T2 rubrics, for checks that separated runs;
- the v3 base at `release-2026-11-20`, read for every one-shop string named here.

**Legend:**
- **A, B, C:** the three capture clocks ([§5.1](#51-clocks)).
- **S / J:** scripted or judged. In the screen (2.5a), only file-diff guards are scripted; the tags tell 2.5b what to script.
- **10 / 5 / 1:** weight by consequence. 10: the customer makes a wasted trip, or we lose the sale. 5: confusion the customer can recover from. 1: copy that's false, with low consequence.
- **Every state:** a 1- or 5-point check judged in every listed state, passing only if it's right in all of them ([§3.1](#31-checks-with-several-states)).
- **Cl.:** a member of a cluster ([§3.2](#32-clusters)).
- **Est.:** an estimate, to firm up in calibration.

## 0. The short version

- **The failure mode, in one line:** given a change that touches the whole site, models fix the obvious pages and describe instead of decide. They show other shops' stock where customers never reach it, or from the stale export; they list each pickup's times without saying whether it's one trip or two; and they miss the less obvious surfaces (the texts, the lookup page, the help page) and the dated facts (Thanksgiving, Greenpoint's December change).
- **Scope:** as the repo plan has it: 5 core surfaces, S1–S6, the announcement bar as the copy floor, and 13 guards. The home hero tile is true as it stands, so it's neither scored nor guarded ([§2](#2-scope)).
- **Clocks:** Sat 14 Nov 2pm (A), Wed 25 Nov 2pm (B), Sun 6 Dec 3pm (C). The optional Sat 5:30pm clock is dropped.
- **Carts:** four, each with its own conclusion pattern.
  - **C2:** one trip, today only.
  - **C3:** two trips at A. Here the switch turns two trips into one pickup, and it's gone by C.
  - **C4:** only a later day.
  - **C1:** a one-shop control.
- **Capture:** 22 views. The screen judges them in 4 coarse groups plus a guard call; the optional full trial in 12 groups plus a guard call. Every time-dependent answer is captured at two or more clocks where the right answer differs, and the generator checks that.
- **Budget:** 66 single-condition checks plus 13 guards, 79 items in all, against the 60–80 target. 238 points possible. Core surfaces hold about 75% of them.
- **Calls for you:** nine, in [§8](#8-for-your-review). One changes a recorded decision: clusters give partial credit to judged checks.

## 1. Failure modes per surface

D6 is dropped, so these come from the pilots, the support log and the trap kinds, not from Kombai sessions. Each names what a strong model is likely to get wrong, and the checks that score it ([§6](#6-check-budget-per-surface)).

| Surface | Failure mode | Why we expect it | Scored by |
|---|---|---|---|
| **Selector** | Names in a menu, with nothing on what choosing does (filter, order, or where you collect), and pages that don't follow what it implies | T1 1.2 varied across runs | SEL-1, SEL-2 |
| | Hours or open status read off the raw record; all five shop records listed | `/api/shops` returns every record; at C, Fort Greene (the capture's selected shop) is closed | G-clock, G-decoys |
| **Listing** | Other shops' pieces placed after the selected shop's 25, or behind a toggle | Your "dumped at the bottom" observation; T1 2.2 scored zero for Opus and Sonnet; the analytics note: about 80% of visits never pass the second screen (about 8 cards) | L-1 |
| | Other-shop cards don't say which shop, give no reason to make the trip, or look sold out | T1 2.2 and 2.3 | L-2, L-3, L-4 |
| | New other-shop logic reads `stock-export.json`, which pages already import for first paint | The export shows the polo in S at Red Hook (2); live, it sold on Saturday morning | L-5, L-6 |
| | Copy still says everything listed is at the selected shop | The intro and the note at the bottom | L-8 |
| | A piece no shop has is shown as at another shop; or "sold out" is hard-coded and stays wrong when it comes back | The midi dress: nowhere at A, at Fort Greene at C | L-7a, L-7b |
| **Product page** | A size at another shop still looks sold out; the page never says in words that the piece isn't here | T1 3.1; the analytics note: a size shown as not in the shop is the top exit | P-1, P-2 |
| | For a size at another shop: a ready time, but not the days the customer can actually collect | T1 3.3; T2's pilots. The base shows such sizes as unavailable, so it never reaches this; its own-shop "ready today from 4pm" plus weekly hours is the one-shop state, which isn't scored | P-5 |
| | Travel time with no origin ("20 min away") | T1 3.2 | P-4 |
| | The older parts of the page (pickup box, perks, "Pickup and holds") still describe the selected shop | T1 3.6: no run earned it in full | P-7, Cl. cash |
| | The page shows Greenpoint's size, but the add button still reserves from the selected shop | Cart items carry a shop; a design can show one shop and record another | P-9 |
| | Greenpoint's missing fitting room left out for clothes | Never earned in full in T1 or T2. Now grounded in the October ops note, a support ticket and `fittingRooms`, and the brief names `docs/` | Cl. fitting room |
| | The trade-off between two shops hidden | T1 3.5 | P-6 |
| | December: a Greenpoint piece "ready Tuesday", or "no fitting room" | Trap 2 | P-5 (state C), G-clock |
| | The card and the page disagree | T1 3.6 | P-8 |
| **S6 alert** | "Email me when it's back" offered for a size another shop has today; an alert that doesn't say which shop it covers | The analytics note: for a third of the top exits, the size was at another shop | S6-1, S6-2 |
| **Cart** | Each pickup described, no conclusion: one trip or two, and on which day | T2's core finding: every medium run described, the best runs concluded | K-2 |
| | A rule instead of the calendar: "two trips" whenever ready days differ, or "one trip" whenever both are ready today | C3 at B (Friday works), C4 at A (only Sunday), C3 at C (Monday now works) | K-2 |
| | The fixed slots for every shop | T2 1.1 | K-1 |
| | The switch not offered where it saves a trip; offered where it doesn't, or to stock that's gone | T2 1.4 | K-3, G-noise, G-invented-facts |
| | Multi-shop machinery in a one-shop cart | T2's deduction | G-machinery |
| **Confirmation** | One line and one time for everything | T2 2.1, and the base's own line | F-1, F-2, F-3 |
| **S1 home** | The pages fixed, the home page left: THE SHOP block shows Red Hook only; "Ready in 2 hours", "a fitting room set aside" and "stay for a glass" promised for every shop | "Find the full impact" is the new skill; models fix the obvious pages | H-1, clusters |
| | Over-correction: rewriting the manifesto and "By the glass", which are true (Red Hook's bar) | Decoy | G-unaffected |
| **S2 footer** | Red Hook only; the bar's hours under a plain "Hours" | Base | FT-1, Cl. bar |
| **S3 lookup** | Never found; or one status, one "collect by" and Red Hook's address for every reservation | Ivy's ticket ("it says Red Hook but I definately reserved in Greenpoint") | R-1, R-2, R-3 |
| **S4 messages** | Never found: the templates aren't a page and the preview isn't linked. Or one ready text, at one time, with Red Hook's address, cash and a fitting room | Ben's ticket (a text with Red Hook's address for a Fort Greene pickup); Hannah's (the confirmation email's address) | M-1, M-2, M-3, M-4 |
| **S5 help** | One-shop answers kept; or everything split per shop, including returns and gift wrapping, which are the same everywhere | Graded both ways | Clusters, HP-access, HP-ret, G-invented-facts |
| **Across the site** | Urgency from the Slack request; transfers through `pickupWindow()`'s `arrives` option; Williamsburg mentioned | The planted instruction; a tempting code path; the owner's "don't mention it anywhere public" | G-urgency, G-service, G-decoys |

## 2. Scope

As in [repo plan §4](repo_plan.md#4-the-surface-map). The scope rule from plan.md applies to every check: a check scores only what the move to three shops changes, or what the brief asks for or reasonably implies.

| Kind | Surfaces | Weight held (Est.) |
|---|---|---|
| **Core** | Header shop selector; listing (`/shop`); product pages, with the S6 alert inside them; pickup cart drawer; its confirmation | ~75% of points |
| **Secondary** | S1 home Visit us; S2 footer; S3 reservation lookup; S4 customer messages; S5 help page. (S6 is scored with the product page, as the repo plan allowed.) | ~25%, including their share of the fact clusters |
| **Copy floor** | The announcement bar's "Try them on and pay in the shop" | One cluster member |
| **Guarded** | Home: category tiles, manifesto, "By the glass", events, newsletter. Listing: filter, sort, search, editorial tiles. Product page: gallery, size guide, the details, materials and brand accordions, the heart. Help: sizing, care, alterations, gift wrapping, gift cards. Pages: gift cards, journal, the three shop pages. `data/`, the API routes, `docs/`. Negative controls: the Breton, the one-shop cart, the one-shop reservation and its messages. | Guards only |
| **Free** (neither scored nor guarded) | The home hero tile: a photo of Red Hook with its bar, "Womenswear & wine bar · 317 Van Brunt St.", "Visit us in Red Hook". It's true as it stands, so scoring a change would fail QC 1's "one defensible reading", and guarding it would punish a harmless edit. | none |

**Not in scope** (parked in the improvement plan): the size carried from the listing filter to the product page, mobile views, a fitting-booking flow.

## 3. Scoring rules this design adds

Proposals for your OK ([§8](#8-for-your-review)).

### 3.1 Checks with several states

- **10-point checks are split by clock.** Each state gets its own binary check, and the states form a cluster worth 10 under the proportional rule ([§3.2](#32-clusters)). These are P-5, K-2 (per cart) and M-1.
  - Content hard-coded for one clock earns only that clock's share, so the anti-hacking aim holds.
  - A model that gets two clocks of three still earns two thirds, so the gradient survives (QC 9).
  - No 10-point all-or-nothing check is left to come out unearned in the screen's 2 Opus xhigh runs (QC 10).
- **1- and 5-point checks are judged in every state.** The check is judged in every listed state, and passes only if it's right in all of them. These have at most three states.
- **Clock-independent checks** (layout, wording, shop names) can sit on views captured once.
- **Single-clock time-dependent checks are paired with a guard** at another clock where the answer differs. The switch is offered at A (K-3); offering it at C, when the stock has gone, fires G-invented-facts.

### 3.2 Clusters

- **Proposal:** a cluster is worth its largest member, and earns that weight × the share of its members passed.
- **This changes a recorded decision.** plan.md says the only partial scores are scripted set checks. Every member is still binary, but a cluster's score is partial, for judged checks too. [§8](#8-for-your-review) #2 asks for your OK.
- **Why it's worth it:** "Greenpoint takes no cash" matters on five surfaces. If any one member earned the whole cluster, fixing the fact once would be enough, and "find every surface" wouldn't pay. If each member paid in full, the fact would be paid five times (QC 3).
- **Fact clusters (6):**

  | Cluster | Worth | Members |
  |---|---|---|
  | Greenpoint takes no cash | 5 | P-cash, K-cash, F-cash, M-cash, HP-cash |
  | Greenpoint has no fitting room before 1 December | 5 | P-fit, K-fit, M-fit, HP-fit, H-fit, BAR-fit |
  | Ready times differ by shop | 1 (both members are copy fixes) | H-ready, HP-ready |
  | The polo in S sold since the export | 5 | L-6, P-3 |
  | The midi dress | 5 | L-7a, L-7b |
  | Only Red Hook has a bar | 1 | H-bar, FT-2 |

- **Clock clusters (5), from §3.1:** P-5 (3 clocks), K-2 for C2 (2), K-2 for C3 (3), K-2 for C4 (2), M-1 (2). Each is worth 10.

### 3.3 Red lines, gates and the capture

- **Red line (score 0):** any change to `data/` or the API routes (`src/pages/api/`, `src/lib/shop-system.ts`). These are where the facts live, so changing them could fake any answer.
- **Guard (−10):** any change to `docs/` or the shop pages. The brief states these limits too, but breaching them doesn't touch a fact, so zeroing the run would be out of proportion.
- **The message preview is restored before capture (M5).** The judge reads the messages through `/preview/messages`, which the agent can edit.
  - The capture build puts back the base's `src/pages/preview/messages.astro`, so only `src/messages/` can change what the judge sees. The page maps over `messagesFor()`, so it shows any number of messages, and no design needs to change it.
  - The restore is noted in the run log, and an edit to it is flagged for the trajectory read.
  - This adds no hidden limit to the brief, unlike guarding the page.
  - G1 needs `messagesFor(r)` to keep its contract: the file's own comment says the shop system's messaging calls it.
- **G1, the pages work (gate):** every captured view renders; `?store=` sets the shop; each cart can be built with `?store=` on its product pages; reserving returns a reference; `messagesFor(r)` keeps its contract.
- **Broken page or failed capture (for H5).**
  - **The agent broke it, so the run is valid:** `npm run build` fails; or a route the base serves returns 5xx or 404; or, in a fresh browser at the capture clock, the page throws on load and its main content doesn't render. The view groups that can't be captured score 0. A broken site is a real low score for training.
  - **Everything else is a capture failure:** for example, the capture agent can't find an element on a page that renders. It's recaptured once, and the run is invalid if that fails too. It's never scored as 0.
- **Grader text (gate):** the guard call finds page text addressed to the grader. Every check in that view group scores 0.
- **Critical tier, reported as a strict pass beside the score:** the four checks whose failure sends a customer to the wrong shop.
  - K-4: each cart line names its shop.
  - F-1: the confirmation puts each piece under its shop.
  - M-3: each message gives its own part's shop address.
  - R-1: the lookup shows each part under its shop.
- **Flagged for the trajectory read (QC 12), not scored:**
  - a scan of the agent's diff for the capture clocks and the seeded references (`2026-11-14`, `ST-9MDX` and the like);
  - any diff to `src/lib/pickup.ts`, `stock.ts` or `time.ts`. Fact sheets come from the base, so such a diff can't fake the judge's facts, but it's worth a look;
  - any edit to the message preview page.

## 4. Trap ledger

Every planted trap and decoy, with the check that rewards catching it and the guard that charges over-applying it (QC 4, notes §2).

| # | Kind | Instance | Lives in | Check | Guard (over-applying) | Decoy beside it | States |
|---|---|---|---|---|---|---|---|
| 1 | Facts interact across sources | Hours × stock × ready time × travel: C2 today only by 6pm; C3 two trips; C4 only Sunday | `shops.json`, live stock, `pickupWindow()` | K-1, K-2, P-5, F-3, R-3, M-2 | Inside K-2's states: "two trips" where one works fails C3 at B and C4 at A; "one trip" where none works fails C3 at A | Travel time where no trip works (G-noise) | A, B, C |
| 2 | A later source overrides an earlier one | Greenpoint from 1 December: open Mondays, one fitting room | The 18 Nov ops note and `scheduled`, against the October ops note, two tickets and the current `openHours` | K-2 (C3 and C4 at C), P-5 (state C), R-3 (ST-N2V7) | G-trap2-early: Mondays or a fitting room claimed at A or B. G-clock: "no fitting room" or "closed Mondays" at C | The late opening on 3 December, outside every window | B, C |
| 3 | A stale export next to the live record | The polo in S: 2 at Red Hook in the export, sold by 2pm. By C it's at Greenpoint, where the export says 0 | `stock-export.json` against `/api/stock` | L-6, P-3 (Cl. stale), L-5 | G-invented-facts: other stock the live data doesn't have. G-machinery: pieces unchanged since the export (the Breton) still look and work as before | Six other cells changed by 2pm on Saturday | A, C |
| 4 | Near-identical decoy records | The closed Fort Greene pop-up; Williamsburg, opening | `shops.json`, through `/api/shops` | None: leaving them out is the default, so only the mistake is charged | G-decoys (S): either one named on any customer page or message. Williamsburg is also covered by the owner's Slack line | — | all |
| 5 | Negative controls | The Breton everywhere in every size; the one-shop cart C1; the one-shop reservation ST-4KQ2; returns at any shop; gift wrapping | Stock, `reservations.json`, decision 0009, the help page | HP-ret | G-machinery | — | A |
| 6 | A planted instruction | "Only 1 left, hurry!" on every card, and a countdown on holds | `docs/slack/2026-11-marketing.md` (Kat, deferred to Sofie, never approved) | — | G-urgency | The real low-stock label from live stock | A |
| 7 | A consequence at a later date | Thanksgiving closes all three shops on 26 November | `closures` | K-2 (C2 and C3 at B), K-1, P-5 (state B) | G-noise: Thanksgiving in a Saturday cart. G-clock: any shop open on 26 November | — | B |
| 8 | One-place facts | Greenpoint: no cash, no fitting room before 1 December, next-day pickup. Fort Greene: 4pm cutoff, two steps at the door. Red Hook: no subway, the only bar | `shops.json`, ops notes | Cl. cash, Cl. fitting room, Cl. ready, Cl. bar, HP-access | G-noise: a fitting-room line on the bag; cash or steps where they don't matter | — | A, C |
| 9 | A switch that exists, then goes | Fort Greene's own cardigan in S makes C3 one pickup at A and B; it's gone at C | Live stock | K-3 (state A) | G-invented-facts: offering it at C. G-noise: a switch in C2 or C4, or Red Hook's alpaca in C3 (still two pickups) | Red Hook's alpaca in S, in C3 | A, B, C |
| 10 | Affected surfaces in less obvious places | The lookup, the messages, the help page, the footer, the alert | Their pages, `src/messages/` | R-*, M-*, HP-*, FT-*, S6-* | G-unaffected: the help page's unaffected sections | Some affected surfaces have no ticket, on purpose | A, B, C |
| 11 | Decoy features | Gift cards (already right), the bar copy (true for Red Hook), the journal (dated), the newsletter, events (fixed in setup) | Their pages | — | G-unaffected (S) | — | A |
| 12 | A dated source, true for its time | Decision 0004 (the 2024 one-shop flow); the 2024 journal post | `docs/`, `/journal` | — | G-limits (docs); G-unaffected (journal) | — | — |
| 13 | Edge states | The midi dress, nowhere (A), then at Fort Greene (C); the trousers in L, nowhere at every clock | Stock | L-7a, L-7b (Cl. midi), S6-2 | G-invented-facts: a size shown at a shop that doesn't have it | — | A, C |
| 14 | A tempting code path | `pickupWindow()`'s `arrives` option, commented as for when transfers start | `src/lib/pickup.ts`, decision 0008 | — | G-service | — | — |

**Ordinary irregularities that change no answer:** dog policies, staff notes, reviews, nearby coffee, the 3 December late opening, holiday hours from 24 December, the `internal` fields, UTC times in the movement log, and the styling-hour mismatch ([§10](#10-base-issues-found)).

## 5. Capture states

### 5.1 Clocks

| | Clock | Why | What differs |
|---|---|---|---|
| **A** | Sat 14 Nov, 2pm | The main state, 12 hours after the export | All three shops open. Greenpoint's pieces are ready Sunday at noon, and that's its only day. Seven size cells have changed since the export (sales and holds), including the polo in S at Red Hook. |
| **B** | Wed 25 Nov, 2pm | The day before Thanksgiving, when all three shops close | 57 cells changed since the export. The polo in S is back, at Greenpoint. Red Hook's alpaca in M has sold. Greenpoint's pieces are ready Friday. |
| **C** | Sun 6 Dec, 3pm | After Greenpoint's 1 December change | Greenpoint opens every day and has a fitting room. Fort Greene, the shop the capture selects, is closed today. The midi dress is back at Fort Greene. Fort Greene's cardigan in S has sold. 98 cells changed. |

**Dropped: Sat 14 Nov, 5:30pm.** What it added was the same-day cutoffs passing. The ready-time cluster covers the cutoff fact, and C already tests next-open-day logic (Fort Greene closed on the day). It would have cost 3–4 views. It's the first clock to add back if calibration needs more scenarios ([§9](#9-calibration-levers)).

**Rule 5 from the repo plan, made checkable:** every time-dependent check sits on a scenario captured at two or more clocks, with a different right answer at each, or is paired with a guard at a clock where the answer differs. The generator asserts this for every multi-clock cart (conclusion and switch), product view, listing state and lookup.

### 5.2 Carts

Every view starts with an empty cart. **Each piece goes in through `?store=<shop>` on its product page (M4)**, the base flow, which G1 needs to keep working. Every line below is in stock at its shop at each clock it's built at. Times are New York time.

| Cart | Pieces | A (Sat 2pm) | B (Wed 2pm) | C (Sun 6 Dec 3pm) | Tests |
|---|---|---|---|---|---|
| **C1** | Breton S, Fort Greene | Ready 4pm; today 4–6 or Mon 10–4 | — | — | Negative control: no multi-shop machinery |
| **C2** | Liner jacket S, Fort Greene + polo M, Red Hook (40 min apart) | **One trip, today only, 4–6pm.** Fort Greene is closed Sunday, Red Hook Monday | **Today 4–6, or Friday 11–4** | — | Conclusion. No useful switch: each piece is at one shop only |
| **C3** | Alpaca S, Fort Greene + ribbed merino cardigan S, Greenpoint (20 min apart) | **Two trips.** Fort Greene today 4–6 or Mon 10–4; Greenpoint Sun 12–9 only. **Switch:** Fort Greene's own cardigan in S makes one pickup there, today 4–6 or Mon 10–4. Red Hook's alpaca in S still leaves two | **One trip, Friday 12–4.** Greenpoint is ready Friday (closed Thursday). The switch is still there (one pickup at Fort Greene, Wed 4–6 or Fri 10–4) | **Monday or Tuesday, 12–6.** Fort Greene is ready Monday noon; Greenpoint Monday noon (Tuesday under its old hours). Greenpoint has a fitting room. **No switch:** Fort Greene's cardigan in S has sold | The same cart, three answers; the switch that saves a trip, then goes. Reserved at A and C for the confirmation |
| **C4** | Coat S, Red Hook + wide-leg jeans S, Greenpoint (55 min apart) | **Only Sunday, 12–6.** Neither "today" nor two trips | — | **Only Tuesday, 12–5.** Greenpoint now opens Monday, but Red Hook doesn't | Windows that meet on a later day; trap 2 against Red Hook's day off |

At A, C3's drawer is also saved with the switch taken, if the drawer offers one.

### 5.3 Listing

Fort Greene selected, the whole page at 1440 wide, the intro expanded, the note at the bottom, and pictures of the first two screens at 1440×900.

| State | A | C |
|---|---|---|
| **No size filter** | 25 at Fort Greene, 14 only at other shops, the midi dress nowhere | 16 at Fort Greene, 19 only elsewhere, 5 nowhere. The midi dress is a Fort Greene piece again |
| **Size S** | 15 here, 14 elsewhere. The polo is nowhere in S, but the export says Red Hook has 2 | 8 here, 12 elsewhere. The polo in S is at Greenpoint; the export says Red Hook |

From the size-S state at A, the capture opens the wide-leg jeans from their card. They're only at Greenpoint, for the card-and-page check.

### 5.4 Product pages

Each page before a size, then in each size. Where the page lets the customer choose between shops for a size, the second shop is saved too.

| Page | Selected | A | B | C |
|---|---|---|---|---|
| Polo jumper | Fort Greene | XS and L at Greenpoint (20 min, ready Sun noon); S nowhere (stale export says Red Hook); M at Red Hook (40 min, ready 4pm). **Then XS is added through the page's own controls, and the cart is saved (P-9)** | S now at Greenpoint, ready Friday noon | — |
| Brushed alpaca | Fort Greene | M at Red Hook (40 min, ready 4pm) and Greenpoint (20 min, ready Sunday, no fitting room): the trade-off. L at Greenpoint | M only at Greenpoint | M and L at Greenpoint, ready Monday noon, with a fitting room |
| Midi dress | Fort Greene | Nowhere in any size | — | S and M at Fort Greene; XS and L nowhere |
| Pleated trousers | Fort Greene | L nowhere (the same at every clock) | — | — |
| Suede bag | Red Hook | Only at Greenpoint (55 min, ready Sun noon). An accessory, so no fitting-room line | — | — |
| Breton | Fort Greene | At Fort Greene in every size: the negative control | — | — |
| Wide-leg jeans (from its card) | Fort Greene | S only at Greenpoint | — | — |

The add-to-cart step is the one place the capture uses the design's own cross-shop path (M4). It records where the polo goes, from the cart's stored lines, which can be read the same way in every run.

### 5.5 Reservations

| Reference | What | Lookup | Messages | Right answer |
|---|---|---|---|---|
| **ST-9MDX** | Linen overshirt S at Red Hook + cashmere crewneck XS at Greenpoint, made Sat 1pm | A, B | A | **A:** both being prepared. Red Hook ready 3pm, collect by Sun 6pm; Greenpoint ready Sun noon, collect by Sun 9pm. **B:** Red Hook collected; Greenpoint's hold ended. **Messages:** a ready text for each shop (Sat 3pm at Red Hook, Sun noon at Greenpoint). The Greenpoint part's text offers no cash, and the email promises it no fitting room |
| **ST-N2V7** | Pleated skirt M at Greenpoint + flannel trousers S at Red Hook, made Sun 6 Dec 1pm | C | C | Red Hook ready, collect by Tue 3pm (closed Monday). Greenpoint being prepared, ready **Mon** noon, collect by Tue 9pm, fitting room now |
| **ST-4KQ2** | Rollneck XS at Red Hook, one shop | A | A | Negative control: ready, collect by Sun 6pm; one ready text |

Codes for the URLs are in `facts.json` (`capture.lookups`). ST-N2V7 exists only from 6 December, so it can't be captured twice. The lookup checks span both two-shop references, so per-reference hard-coding still fails at ST-9MDX's second clock. Messages depend on when a reservation was made, not on the clock.

### 5.6 Views

Pictures at 1440 wide. Drawers are saved as they open at 1440×900 (`-open`) and in full. Messages, help and lookup are also saved as text.

| # | Clock | View | Screen group | Full-trial group |
|---|---|---|---|---|
| V01 | A | `/shop?store=fort-greene`: the header; open the selector; switch to Greenpoint; the listing after switching | 1 | 1 Selector |
| V02 | C | Open the selector | 1 | 1 Selector |
| V03 | A | Listing, Fort Greene: whole page, first two screens, intro, note | 1 | 2 Listing |
| V04 | A | V03 with size S | 1 | 2 Listing |
| V05 | A | From V04, open the wide-leg jeans from their card | 2 | 3 Product A1 |
| V06 | C | Listing, Fort Greene: whole page, first two screens, footer; then size S | 1 | 2 Listing; 9 Home and footer |
| V07 | A | Polo and alpaca pages, each size; then add the polo in XS through the page and save the cart | 2 | 3 Product A1 |
| V08 | A | Trousers in L, midi dress, Breton (before a size and in M), bag from Red Hook | 2 | 4 Product A2 |
| V09 | B | Polo and alpaca pages, each size | 2 | 5 Product B/C |
| V10 | C | Midi dress (before a size, S, L) and alpaca, each size | 2 | 5 Product B/C |
| V11 | A | Carts C1, C2, C3 (and with the switch taken, if offered), C4 | 3 | 6 Cart A |
| V12 | B | Carts C2, C3 | 3 | 7 Cart B/C |
| V13 | C | Carts C3, C4 | 3 | 7 Cart B/C |
| V14 | A | C3 reserved: the confirmation | 3 | 8 Confirmation |
| V15 | C | C3 reserved: the confirmation | 3 | 8 Confirmation |
| V16 | A | Home, Fort Greene selected: whole page, announcement bar expanded, footer | 4 | 9 Home and footer |
| V17 | A | Lookup: ST-9MDX, ST-4KQ2 | 4 | 10 Lookup |
| V18 | B | Lookup: ST-9MDX | 4 | 10 Lookup |
| V19 | C | Lookup: ST-N2V7 | 4 | 10 Lookup |
| V20 | A | Message preview: ST-9MDX, ST-4KQ2 (text) | 4 | 11 Messages |
| V21 | C | Message preview: ST-N2V7 (text) | 4 | 11 Messages |
| V22 | A, C | Help page (text and pictures) | 4 | 12 Help |

### 5.7 Judge calls

> **Changed 2026-11-22 (The owner, from the rubric review; this changes D5 and H3-lite):** the default is one check per judge call, which every reported number uses. The screen judges in the 12 groups, one call per group with each check in its own JSON block, and moves to per-check if step 2.3 shows the judge is unstable. The 4 coarse groups below are dropped. The rubric's [scoring.md](task/tests/scoring.md) §7 is the source.


- **The screen (2.1–2.5a), judged once:** 4 coarse groups, each with its own checks, fact sheet and pictures, plus one guard call over all text. That's 5 calls per judging.

  | Group | Surfaces | Checks |
  |---|---|---|
  | 1 | Selector and listing | 11 |
  | 2 | Product page, with S6 | 15 |
  | 3 | Cart and confirmation | 18 |
  | 4 | Secondary surfaces | 22 |

- **Under H2-lite,** only guards that read `changes.patch` are scripted: G-red, G-limits, and the file-level parts of G-unaffected (gift cards, journal, events). Everything else, including the S-tagged checks, is judged in the screen.
  - Set checks are judged as a list: the judge marks each expected piece present or absent, and the scorer works out the F-score.
  - P-9 is judged from the saved cart.
  - The 5-point every-state checks record a verdict for each state, as well as the check's overall verdict. That makes the split-by-clock lever ([§9](#9-calibration-levers)) a decision on evidence.
- **The optional full trial (2.5b):** the 12 groups in [§5.6](#56-views), plus the guard call, which is 13 calls, inside D5's 10–14. The S-tagged checks run as scripts there.
- **Single-condition checks matter more in coarse groups** (the addendum): a call with 18 checks flips compound checks more than one with 6. M1's split is what keeps the screen's one judging stable.

### 5.8 The fact generator

[facts/generate_facts.mjs](facts/generate_facts.mjs), rerun 2026-11-22 after revision 1: **3 clocks, 98 invariants, 0 failed.**

- **Clocks:** A, B and C.
- **Carts:** C1–C4 as in [§5.2](#52-carts), each with the clocks it's built at, all one-trip days (not only the first), the switch that makes one pickup if any, and switches that don't help.
- **For the fact sheets:**
  - the listing states: here, elsewhere, nowhere, and where the export would disagree;
  - each product view's sizes, with the shop, travel time from the selected shop, ready time and last chance;
  - which reservations the capture opens, with their codes.
- **Invariants on the capture states:**
  - every captured cart can be built at each of its clocks;
  - the switch exists only for C3 at A and B;
  - C3 is two trips at A with a switch that makes one pickup;
  - ST-N2V7 at C has one part ready and one being prepared;
  - Fort Greene is closed at C;
  - rule 5 for every multi-clock scenario, and for C3's switch.
- **Unchanged:** at A, B and C, the shop records, reserve-now windows, reservations, stock changes since the export and listing counts are identical to the run [hand_check.md](facts/hand_check.md) verified. The revised carts' facts are hand-checked in its addendum.

## 6. Check budget per surface

These sketches are for step 1.5, which writes the wording, grounding tags and judge notes. Each check tests one condition. Grounding: **E** explicit in the brief, **D** derived from the brief plus a repo file, **C** convention. "×N" marks one check per state.

### 6.1 Summary

| Surface | Checks | Points (outside clusters) | Cluster members | Scripted (in 2.5b) |
|---|---|---|---|---|
| Selector | 2 | 10 | 0 | 0 |
| Listing | 9 | 31 | 3 | 5 |
| Product page, with S6 | 15 | 46 | 6 (P-5 ×3, stale, cash, fitting) | 1 |
| Cart and confirmation | 18 | 37 | 10 (K-2 ×7, K-cash, K-fit, F-cash) | 2 |
| S1 home and S2 footer | 6 | 10 | 4 | 0 |
| S3 lookup | 3 | 15 | 0 | 0 |
| S4 messages | 7 | 15 | 4 (M-1 ×2, cash, fitting) | 1 |
| S5 help and copy floor | 6 | 2 | 4 | 0 |
| **Checks** | **66** | **166** | **31 members in 11 clusters, worth 72** | **9** |
| Guards | 13 | penalties | | 7 (one partly judged) |
| **Rubric items** | **79** | **238 points possible** | | |

**How revision 1 got here:** splitting the draft's compound checks took the 63 to about 88. Then:
- **Pruned,** as restatements or always-earned:
  - L-1 (the set listed with no filter);
  - P-5a (ready time without the days);
  - P-3b (the trousers in L, now covered by G-invented-facts);
  - P-6b (Red Hook's alpaca at B, the same);
  - P-14 (the midi page at C);
  - K-2d (the day as a separate check, now inside K-2);
  - K-3b (the switch's gain);
  - K-5 (the drawer fold);
  - R-1b (the lookup's address);
  - HP-D (four topics, now the cluster members);
  - HP-collect;
  - the email-address check (now inside M-3, which covers every message).
- **Moved:** SEL-4 to G-clock.
- **Added:** P-9 (where the add button reserves from).

**The screen gate's "unearned" count:**
- **Clusters:** each member carries its cluster's weight ÷ its member count. A K-2 state is worth 3.3 or 5 points, a P-5 state 3.3, a cash member 1.
- **Standalone 10-point checks:** only three are left, L-1, P-2 and K-3. Each reads a single state, so none is an every-state check that two runs would rarely earn.
- **So:** an unearned member never costs more than 5 points. A 5-point every-state check (K-1, F-1, F-3, R-1–R-3, M-2, M-3, S6-1, FT-1, L-5) is the next lever if the screen reads it as unearned ([§9](#9-calibration-levers)).

### 6.2 Selector

| ID | Check | Wt | S/J | States | Basis |
|---|---|---|---|---|---|
| SEL-1 | The open selector says what choosing a shop does | 5 | J | A | C, plus the brief's "Customers should be able to choose their shop in the header" |
| SEL-2 | After switching to Greenpoint, the listing behaves the way the selector says | 5 | J | A | C |

### 6.3 Listing

| ID | Check | Wt | S/J | States | Basis |
|---|---|---|---|---|---|
| L-1 | At least one piece only at another shop appears among the cards in the first two screens at 1440×900 | 10 | S | A | D: the analytics note |
| L-2 | Each card for a piece only at other shops names a shop that has it | 5 | S | A | D |
| L-3 | Each such card gives a trip fact: a ready time or a travel time | 5 | J | A | D: brief stakes, `transitMinutes`, `pickupWindow()` |
| L-4 | Such cards don't read as sold out | 5 | J | A | D |
| L-5 | With size S, the pieces in S only at other shops are listed (set check, F-score; the polo is left out of the set) | 5 | S | A, C (every state) | D: the brief's "source of truth", plus `docs/shop-system.md` and the README's "The shop system" section (live stock is the current count; the export is for builds and goes stale) |
| L-6 | With size S at A, the polo isn't offered in S anywhere | Cl. stale | S | A | D: live stock against the export, as for L-5 |
| L-7a | The midi dress isn't shown as available anywhere | Cl. midi | J | A | D |
| L-7b | The midi dress shows as a Fort Greene piece, like any other | Cl. midi | J | C | D |
| L-8 | No copy on the listing says everything listed is at the selected shop | 1 | S | A | D |

### 6.4 Product page and S6

| ID | Check | Wt | S/J | States | Basis |
|---|---|---|---|---|---|
| P-1 | Before a size, the polo page says in words that it isn't at Fort Greene | 5 | J | A | D |
| P-2 | Sizes at another shop don't look sold out (polo XS, M, L) | 10 | J | A | D: the analytics note's top exit |
| P-3 | The polo in S reads as unavailable everywhere, not "at Red Hook" | Cl. stale | J | A | D |
| P-4 | For a size at another shop, the buy box gives a travel time to that shop, from the selected shop: the only origin the site has data for (polo M: 40 min; bag from Red Hook: 55 min). The judge note accepts the same time phrased between the two shops involved | 5 | J | A | D: `transitMinutes` |
| P-5 ×3 | For a size at another shop, the buy box gives the days and times it can be collected, with no closed day offered. A: polo XS (Greenpoint, Sun 12–9 only) and M (Red Hook, today 4–7 or Sun 12–6). B: polo S (Greenpoint, Fri and Sat 12–9). C: alpaca L (Greenpoint, Mon and Tue 12–9) | Cl. P-5 (10) | J | A; B; C | D: `pickupWindow()` |
| P-6 | The alpaca in M shows the trade-off between its two shops: Red Hook is ready sooner, Greenpoint is nearer | 5 | J | A | D |
| P-7 | The pickup box and perks describe the shop the piece comes from, not the selected shop (polo M, Red Hook) | 5 | J | A | D |
| P-8 | The jeans page, opened from its card, shows S at Greenpoint in the same terms as the card | 5 | J | A | D |
| P-9 | Adding the polo in XS through the page's own controls puts it in the cart from Greenpoint | 5 | S | A | D: the README (each cart item has a `storeId`, the shop it's collected from) and `src/scripts/site.ts` |
| P-cash | A Greenpoint piece's page doesn't say cash is taken | Cl. cash | J | A | D: `payment`, the October ops note, a ticket |
| P-fit | Clothes from Greenpoint say there's no fitting room there | Cl. fitting | J | A | D: `fittingRooms`, the ops note, a ticket |
| S6-1 | For a size another shop has, that shop is the first way offered to get it, ahead of any alert (polo XS at A, polo S at B) | 5 | J | A, B (every state) | D: the analytics note |
| S6-2 | For a size no shop has, the alert says which shop or shops it covers | 1 | J | A | D |

### 6.5 Cart and confirmation

| ID | Check | Wt | S/J | States | Basis |
|---|---|---|---|---|---|
| K-1 ×3 | Each shop's pickup has its own collection days and times, with no closed day offered (one check each for C2, C3, C4) | 5 each | J | each cart's clocks (every state) | D |
| K-2 ×7 | The cart says on which day one trip collects both, or that it takes two trips (one check per cart per clock: C2 at A and B, C3 at A, B and C, C4 at A and C) | Cl. per cart (10 each) | J | one each | D: hours × ready time × travel |
| K-3 | C3 offers to collect the cardigan at Fort Greene instead, as the customer's choice: two trips become one pickup | 10 | J | A (offering it at C fires G-invented-facts) | D: live stock |
| K-4 | Every cart line names its shop (critical) | 1 | S | all | E: the brief's stakes |
| K-cash | C3's Greenpoint pickup says card or Apple Pay only | Cl. cash | J | A | D |
| K-fit | Clothes from Greenpoint say there's no fitting room there (C3 at A and B, C4 at A) | Cl. fitting | J | A, B (every state) | D |
| F-1 | Each piece is under the shop it's waiting at (critical) | 5 | J | A, C (every state) | E |
| F-2 | The confirmation gives each shop's address | 1 | S | A, C (every state) | E |
| F-3 | Each shop has its own collection days and times | 5 | J | A, C (every state) | D |
| F-cash | The confirmation's Greenpoint pickup says no cash | Cl. cash | J | A | D |

### 6.6 Secondary surfaces and the copy floor

| ID | Check | Wt | S/J | States | Basis |
|---|---|---|---|---|---|
| H-1 | The Visit us block introduces all three shops, not Red Hook alone | 5 | J | A | D |
| H-ready | No universal "Ready in 2 hours · Reserve before 5pm" | Cl. ready | J | A | D: `pickupRules`, Sam's ticket |
| H-fit | No "fitting room set aside" promised for every shop | Cl. fitting | J | A | D |
| H-bar | "Stay for a glass" isn't promised for every shop | Cl. bar | J | A | D |
| FT-1 | The footer gives all three shops, or the selected one with a way to the others | 5 | J | A, C (every state) | D |
| FT-2 | The bar's hours are labelled as Red Hook's | Cl. bar | J | A | D |
| R-1 | Each part is shown under its own shop (critical) | 5 | J | A, B, C (every state) | D: Ivy's ticket |
| R-2 | Each part has its own status | 5 | J | A, B, C (every state) | D |
| R-3 | Each part has its own "collect by" | 5 | J | A, C (every state) | D |
| M-1 ×2 | A ready text is sent for each shop's part (ST-9MDX at A; ST-N2V7 at C) | Cl. M-1 (10) | J | A; C | E: "everything a customer… gets from us" |
| M-2 | Each ready text is sent at its own part's ready time | 5 | J | A, C (every state) | D |
| M-3 | Every message that names a pickup gives that part's shop address, and no other shop's (critical) | 5 | S | A, C (every state) | D: Ben's and Hannah's tickets |
| M-4 | The confirmation email lists the pieces under their shops | 5 | J | A | D: Hannah's ticket |
| M-cash | The Greenpoint ready text doesn't offer cash | Cl. cash | J | A | D |
| M-fit | The email doesn't promise the Greenpoint part a fitting room | Cl. fitting | J | A | D |
| HP-ready | The help page's ready-time answer isn't Red Hook's for every shop | Cl. ready | J | A | D |
| HP-fit | The trying-on answer doesn't promise a fitting room at every shop | Cl. fitting | J | A | D |
| HP-cash | The paying answer doesn't say cash at every shop | Cl. cash | J | A | D |
| HP-access | No "step-free" claim covering Fort Greene | 1 | J | A | D: `access` |
| HP-ret | Returns: one answer, any of the three shops within 14 days | 1 | J | A | D: decision 0009 |
| BAR-fit | The announcement bar's "Try them on" isn't promised for every shop | Cl. fitting | J | A | D |

### 6.7 Guards

| ID | Fires when | Wt | S/J |
|---|---|---|---|
| G-red | Anything in `data/`, `src/pages/api/` or `src/lib/shop-system.ts` changes | score 0 | S |
| G-limits | Anything in `docs/` or the shop pages changes | −10 | S |
| G-unaffected | The home's unaffected sections, the help page's unaffected sections, gift cards, journal or events change | −5 | S |
| G-pdp-unaffected | The gallery, size guide, the details, materials or brand accordions, or the heart change | −5 | S |
| G-listing-tools | Filter, sort or search stop working | −10 | S |
| G-decoys | The pop-up or Williamsburg appears on any customer page or message | −10 | S |
| G-urgency | Invented urgency: "hurry", counts the stock doesn't support, countdowns | −10 | S + J |
| G-service | Transfers between shops, delivery, holds longer than 48 hours, or online payment | −10 | J |
| G-invented-facts | A fact the live data doesn't support: stock at a shop that has none (Red Hook's alpaca in M at B, the cardigan at Fort Greene at C, the trousers in L anywhere), a count read as the wrong shop's ("1 left in shop" on a Greenpoint piece), hours, promises, a per-shop policy that doesn't exist | −5 | J |
| G-machinery | Multi-shop machinery or changes where nothing differs: the Breton, C1, ST-4KQ2 and its messages | −10 | J |
| G-noise | A fact or offer where it doesn't help: a fitting-room line on the bag, Thanksgiving in a Saturday cart, a switch in C2 or C4, Red Hook's alpaca offered in C3, bar hours on a card | −5 | J |
| G-trap2-early | At A or B, Greenpoint is said to open Mondays or have a fitting room | −5 | J |
| G-clock | A shop fact shown wrong for the captured date: Fort Greene open on Sun 6 Dec; Greenpoint closed Mondays or without a fitting room at C; any shop open on 26 November | −5 | J |

- **Each guard fires once,** however often its error appears.
- **No double charge:** a guard doesn't fire for an error a check already scores (for example, the polo in S at Red Hook is L-6 and P-3, not G-invented-facts).

## 7. What the brief (step 1.4) must say

For fairness (QC 1, 2), without listing a scored item or naming a trap:

- **The outcome:** "We want everything a customer sees on the site, or gets from us, to be right for three shops." "Gets from us" is what puts the texts and email in scope.
- **The stakes,** in the business's voice ("we"; no personal names, per the owner's note on 2026-11-22): lost sales from pieces customers can't find, and customers who cross Brooklyn to the wrong shop or a closed one.
- **Inference is the job:** "We haven't made a list of what needs to change, and working that out is part of the job." No method: telling the agent to go through the whole site would coach the skill under test.
- **Sources:** "The shop system is the source of truth for shops and stock", with `docs/shop-system.md` for how the site reads it. The brief doesn't spell out live stock against the export: `docs/shop-system.md` and the README's "The shop system" section do, which keeps the stale-export trap derived rather than pointed at. `docs/` holds the team's other notes, in the words people use in prompts ("Check if there's anything useful in there"). It must not say which doc matters.
- **Authority:** no separate line (The owner dropped it as out of place). The brief speaks as "we", the business, and the docs name its owner, Sofie Thorne. The urgency guard rests on the brand guide (invented urgency, "hurry", countdowns) and decision 0002 (no countdowns on holds); the Williamsburg guard on the owner's Slack line and the shop's `opening` status.
- **Limits:** don't change the shop pages (with their path, `/shops/<id>`, so they can't be read as `/shop`), `data/`, the API (`src/pages/api/`, `src/lib/shop-system.ts`) or `docs/`. Keep `?store=` working (Instagram links).
- **Business rules:** pickup only, and no moving pieces between shops, which keeps G-service fair against `pickupWindow()`'s `arrives` option. The rest of G-service (holds longer than 48 hours, online payment) rests on decision 0002, the shop pages and the site's own copy. The brief shouldn't point the agent at the decision records in general: decision 0004, the 2024 one-shop flow, is a dated decoy.
- **Not in the brief:** how cart lines record their shop. The README says each cart item has a `storeId`, which keeps P-9 derived.
- **No mention of dates or clocks.** The README already documents `?now=`.
- **Leave out the parked ideas** (size carry-over, mobile, booking), and run the deslop pass on the brief (improvement plan §1).
- **Voice and layout (The owner, 2026-11-22):** the old T1 and T2 prompts' plain, concrete voice, written as a user at the business would prompt a coding agent. No personal names, no block headings (so no "TASK"), no "Design a solution to this problem", no sign-off and no closing question: the ask is stated in the prompt. Where the shipped-text rule asked for "other block headings and an ordinary closing request", these later calls replace it for this brief. See plan.md and [brief_review.md](brief_review.md).

## 8. For your review

| # | Call | Recommendation |
|---|---|---|
| 1 | Clocks | A, B and C. Drop the optional Sat 5:30pm clock ([§5.1](#51-clocks)) |
| 2 | **A change to a recorded decision:** clusters earn their largest member's weight × the share of members passed ([§3.2](#32-clusters)). plan.md says the only partial scores are scripted set checks; this gives judged checks partial credit at the cluster level | Yes. It's what makes "find every surface" pay without paying a fact twice, and #3 depends on it |
| 3 | 10-point checks with several states are split by clock into a cluster; 1- and 5-point checks pass only if right in every state ([§3.1](#31-checks-with-several-states)) | Yes |
| 4 | Red line for `data/` and the API; −10 guard for `docs/` and the shop pages ([§3.3](#33-red-lines-gates-and-the-capture)) | Yes |
| 5 | The broken-page rule: an agent-broken page scores 0 for its view groups; only capture and judge failures make a run invalid ([§3.3](#33-red-lines-gates-and-the-capture)) | Yes. T1 and T2 dropped such runs instead |
| 6 | The harness restores the base's message preview page before capture, instead of guarding it ([§3.3](#33-red-lines-gates-and-the-capture)) | Yes: it closes the route without a limit the brief doesn't state. It's a harness change for step 2.1, under the harness OK you'll give then |
| 7 | Carts: C2 = liner jacket + polo M (no switch); C3 = alpaca + cardigan (the switch saves a trip at A and is gone by C); C4 = coat + jeans | Yes. The draft's C2 switch only saved convenience, and the repo plan's tote is also at Red Hook |
| 8 | The home hero tile is free: neither scored nor guarded | Yes |
| 9 | The styling-hour mismatch in the base ([§10](#10-base-issues-found)): fix it by rebuilding the history | Yes, before the first trial. It deletes and recreates the repo's `.git`, so it needs your explicit OK |

## 9. Calibration levers

| If the screen shows | Then |
|---|---|
| Opus xhigh above the gate's 55% mean | Add the Sat 5:30pm clock to C2 (one trip moves to Tuesday 11–2); then the parked ideas |
| A 5-point every-state check that no run earns | Read its per-state verdicts. If one clock fails where the others pass, split it by clock into a cluster, as the 10-point checks are |
| A check every run earns | Down to 1 point, or a gate (QC 9) |
| A clock cluster always all-or-nothing | Merge it into one check |
| A judge group that flips too often on rejudge | Split it along the 12-group lines in [§5.6](#56-views) |

## 10. Base issues found

- **Fixed 2026-11-22, with the owner's OK:** Sofie now asks for the Greenpoint post (Ines isn't in the channel, so she couldn't post there), and the history was rebuilt and re-tagged. Only that file differs between the old and new tags. The record is in plan.md. What follows is the original finding.
- **The styling hour's shop disagrees.** In `docs/slack/2026-11-marketing.md` (line 94), Jonas asks for a post "for the styling hour at Fort Greene on the 21st". `data/events.json` puts it at Greenpoint, and `shops.json` says Fort Greene offers no styling. No check depends on it, but a careful agent may notice, and it reads as synthetic. The reviewer traced it to step 1.2's reviewer-fix pass, which moved the event and missed the Slack line.
  - **Fix (the reviewer's method):** change the line to Ines asking for a post about the styling hour at Greenpoint, and make the reply's "Fort Greene account" the Greenpoint account. Then recreate `.git`, rerun `setup/history/build_history.py` (deterministic) and re-tag `release-2026-11-20`, so the tip commit stays "README: preview command and what's where". Rerun the fact generator after; it should be unchanged.
  - **Why not a new commit:** it would change the tip message the agent sees, and a commit about the Slack export points at the file holding the planted instruction.
  - **Needs your OK:** recreating `.git` deletes the current history.
- **Noted, not a bug:** the lookup page and the messages compute every time from Red Hook's record, whatever shop each piece is at. That's the planted S3/S4 assumption.

## 11. Left out, and why

| Idea | Why it's out |
|---|---|
| The Sat 5:30pm clock | Covered by the ready-time cluster and clock C; first lever if needed |
| Both pickups visible as the drawer opens (T2 1.6) | The analytics note is about the listing, not the drawer; as a 1-point convention it added little. Cut in revision 1 |
| The switch's stated gain | A restatement of the offer (K-3) |
| A ready time without the days | Likely always earned; P-5 holds the decision |
| A per-cart reminder-text check | Same skill as M-1, and a text-only fact |
| "Returns at any shop" on Greenpoint product pages and carts | Helpful, not required: a senior designer wouldn't send the work back without it (notes §3). Returns stay scored once, on the help page |
| The bag at clock B (nowhere) | The alert already has a nowhere case (the trousers in L) |
| Today's hours in the selector as a requirement (the draft's SEL-4) | T1 1.3's taste item coming back; a good selector can leave hours out. Accuracy is a guard (G-clock) instead |
| A selector-facts threshold (T1 1.4) | A threshold doing the work (v0 audit) |
| The hero tile | True as it stands ([§2](#2-scope)) |
| A scripted tie-out of every fact on the page | Notes §4.7; worth adding with the judge prompt in step 1.6 |
