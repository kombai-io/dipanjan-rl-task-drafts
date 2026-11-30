# Rubric revision 10: the draft's item list and weights

**Status:** built as rubric revision 10 (2026-11-22), with K-2 and K-2W at 1 point per member and K-2S members at 10 (rubric_notes.md §3). Weights marked "(after the re-screen)" may move once the projection and the re-screen are in.

**Decided (The owner, 2026-11-22):** draft it; support tickets in the site base; scripts may answer items whose facts are plain text; the critical tier becomes −10 guards, with strict pass meaning none fires and F-1 a 1-point check; the manifesto leaves G-unaffected. The rest follows [rev10_proposal.md](rev10_proposal.md)'s recommendations.

## 1. Totals

| | Revision 9 | Revision 10 draft |
|---|---|---|
| Checks | 75 | **55** (QC 3's floor is 50) |
| Guards | 13 | **18** (5 new contract guards) |
| Gates | 2 | 2 |
| Items | 88 | **73** (cap 90) |
| Points possible | 205 | **134**: 69 standalone + 65 from 9 clusters |
| Contract guards' weight | none | **26**, 19.4% of points (QC 9's cap is 20%) |

## 2. The checks every run passed become five contract guards

A **contract guard** charges an error every model avoids today, so a pass earns nothing and a regression still costs. Most of these errors are in the base's own text, so these five are the one exception to revision 6's rule that no guard charges a base line: they exist to charge the base's errors left in place. The untouched site fires four of them (−21; not G-switch, since the base has no selector); the floor at 0 absorbs it.

| New guard | Wt | Fires when | Replaces | Views (groups) | S/J |
|---|---|---|---|---|---|
| **G-wrong-shop** (critical: strict pass means it doesn't fire) | −10 | A piece is shown, recorded or messaged with no shop or the wrong one: a cart line with no shop; the add button storing a different shop from the one the page shows; for a size at another shop, the pickup box or perks still naming the selected shop; a lookup part not under its own shop; a message giving an address of a shop it isn't about; the confirmation email not listing each piece under its shop | K-4, P-9, P-7, R-1, M-3, M-4 | V07, V11, V17, V20 (3, 6, 10, 11) | S+J |
| **G-per-part** | −5 | After reserving, the lookup or the messages give both parts one status, window or ready text, or give a part the other part's: the statuses (ST-9MDX at A and B, ST-N2V7 at C), each part's collection window, a ready text for each part, sent at that part's ready time | R-2A, R-2B, R-2C, R-3A, R-3C, M-1A, M-1C, M-2A, M-2C | V17–V21 (10, 11) | S+J |
| **G-other-shop-offer** | −5 | An other-shop piece is hidden or contradicted: its card reads as sold out; with size S at A, a piece in S only at other shops is left off; for a size another shop has, an alert comes first or alone; the page opened from a card disagrees with it | L-4, L-5A (its misses), S6-1, P-8 | V03, V04, V05, V07 (2, 3) | J |
| **G-switch** | −5 | After choosing Greenpoint in the selector, the listing doesn't do what the selector said | SEL-2 | V01 (1) | J |
| **G-one-shop-copy** | −1 | Copy still written for one shop where it's no longer true: the listing's "Everything here is on the rails in our Fort Greene shop" lines; the Visit us block giving one shop alone, not the selected one, with no way to the others; a step-free claim covering Fort Greene | L-8, H-1, HP-access | V03, V16, V22 (2, 9, 12) | S+J |

**Folded into G-invented-facts** (they're facts the live data contradicts): the polo offered in S at A (L-6), the midi dress shown as available at A (L-7a), and the midi dress at C not shown as a Fort Greene piece (L-7b). Its "Doesn't fire" line loses those three.

**Groups 10 (lookup), 11 (messages) and 12 (help) keep no checks,** only guard calls. The lint, the harness and the scorer need to accept a group with no checks.

## 3. The checks that stay, and what changes

| Check | Revision 9 | Revision 10 draft |
|---|---|---|
| K-2 exact days | 8 checks in K-2-C2, K-2-C3, K-2-C4 (10 each) | **7**: K-2-C3A moves to the stepping stones (below). Clusters stay at 10 each (after the re-screen) |
| **K-2S stepping stones (new)** | none | **8**, cluster `K-2S` worth 10 (after the re-screen): for C2 at A, B, D; C3 at A, B, C; C4 at A, C. Met: the cart says, for this cart, whether both pickups can be collected on one day, and the answer is right: yes for every state but C3 at A, where it's no (two trips). Generic lines ("two collections", a caution that reads the same in any two-shop cart) don't count. K-2 keeps the exact days, K-2W the end time. C3 at A is in the set so that one fixed "both on the same day" line can't pass |
| K-2W | 4, worth 5 | unchanged |
| P-5A–D | cluster worth 10 | **worth 5** (defended; after the re-screen) |
| L-3 | 5 | **cut**; P-4 and P-6 carry travel |
| K-3 | 5 | 5, grounded by a support ticket (after the re-screen) |
| F-1 | critical, in `under-shop` | **1 point, standalone, not critical** |
| own-days | K-1 ×8, F-3A, F-3C, R-3A, R-3C | **K-1 ×8, F-3A, F-3C** (R-3 goes to G-per-part); worth 5 |
| P-3 | in `stale` with L-6 | **standalone, 5** (L-6 goes to G-invented-facts) |
| L-5C | in `L-5` with L-5A | **standalone set check, 5** |
| cash, fitting | unchanged | unchanged |
| Clusters dissolved | | `under-shop`, `stale`, `midi`, `L-5`, `R-2`, `M-1`, `M-2` |

**Standalone checks (69 points):** SEL-1 5, L-1 10, L-2 5, L-5C 5, P-1 5, P-2 10, P-3 5, P-4 5, P-6 5, S6-2 1, K-3 5, F-1 1, F-2 1, H-bar 1, FT-1 5.

**Clusters (65 points):** cash 5, fitting 5, P-5 5, K-2-C2 10, K-2-C3 10, K-2-C4 10, K-2W 5, own-days 5, K-2S 10.

## 4. Other changes in the draft

- **Strict pass** means G-wrong-shop doesn't fire. No check is critical any more; judge_prompt.md §4's critical-tier re-ask goes, since G-wrong-shop's fire is confirmed by the guard re-ask.
  - In rubric.json: G-wrong-shop gets `"critical": true` and `"reask_on": "fires"`, and no check has `"critical": true` or `"reask_on": "not_met"`.
  - scoring.md §4 gets this line, word for word, for the scorer to parse: "the strict pass: G-wrong-shop doesn't fire".
  - The lint's CRITICAL set moves from checks to guards.
- **Groups with no checks** (10, 11, 12): the scorer and the harness (`tools/lib/v3/task.mjs`, describeTask) build their groups from rubric.json's `groups` block, not from the checks' `group` fields. The scoring-scripts thread changes both.
- **The base-line rule** (rubric.md §1, scoring.md §3, judge rule 12) names the contract guards as the exception.
- **G-unaffected** stops guarding the manifesto; H-bar's note loses the line saying it does.
- **Fact sheets:** every sheet G-invented-facts reads, and the guard call's, carries each open shop's full public record at that clock (from the facts generator). G-invented-facts' note says those records are complete for shop facts.
- **Scripts:** S+J guards are scripted where the facts are text, and judged where they need an eye. G-listing-tools stays tagged S. Building the scripts is the harness and scorer side.
- **Support tickets:** two, written to the repo session's rules (rev10_proposal.md §5), in the next stage.

## 5. For the projection (the 2.5a session)

- **Contract guards:** each fires on a run only if that run failed one of the checks it replaces. On the eight 2.5a runs that's none, since all 26 were passed by every run.
- **G-invented-facts:** add a fire where a run failed L-6, L-7a or L-7b (none did).
- **K-2S:** read from each run's saved cart text. Every run either listed each pickup's days or wrote "two collections", so expect 0, unless a run states a cart-specific same-day answer somewhere.
- **Dropped from the possible points:** the 26 converted checks and L-3.
- **What to report:** the xhigh mean, the ladder, the QC 9 split and every-run shares, the QC 10 zero-hit share, and the share of checks passed. Before the tickets, expect xhigh around a third: the projection measures the floor of revision 10, not what the grounding adds.
