# Rubric revision 10: the proposal, for the owner's review

**Status:** a proposal, not drafted. Nothing in `task/` has changed. The rubric session and the 2.5a session agree on the approach; the calls below are the owner's. Once he gives the go-ahead, the rubric session drafts the rubric side, the 2.5a session projects it on the eight runs' verdicts, and the re-screen comes after that.

**Read with:** [screen_2.5a.md](screen_2.5a.md) §4–§7 for the evidence, and [screen_2.5a/screen_output.md](screen_2.5a/screen_output.md) for every check against every run.

## 1. Why

The eight 2.5a runs on revision 8 (2 Sonnet medium, 2 Opus medium, 4 Opus xhigh) fail QC 9 and QC 10 on the rubric's shape, not its level.

| Bar | Needs | Revision 8 (the 4 xhigh runs) |
|---|---|---|
| QC 7: xhigh mean | 45–55% | 57.7% |
| QC 9: points that separate xhigh runs (earned by some, not all) | ≥50% | 16.8% |
| QC 9: points every xhigh run earns | ≤20%, and only as gates or guards | 47.4% |
| QC 10: points no run earns | 5–15%, rework above 20% | 29.8% (23 checks) |

So the points sit at the two ends: what every model does, and what no model does. Very little separates the runs, and GRPO learns from that middle.

## 2. The approach

1. **Make the zero-hit decisions reachable, not easier.** Five of the zero-hit rows are missed the same way by every run: the trip conclusion (K-2, K-2W), the collection days (P-5), travel on cards (L-3), the switch (K-3) and the confirmation's pieces (F-1). QC 10 reads a same-way miss as a spec problem. The site's docs back that up: the support tickets motivate per-shop facts (the polo "sold out" while a friend bought one at Greenpoint), but nothing shows a customer making two trips when one would do, or reserving from Greenpoint when Fort Greene had the piece. Grounding those decisions in evidence, and adding a stepping stone, should move some of these from "no run" to "some runs". That's the separating middle.
2. **Turn the checks every run passes into gates and guards,** so a pass earns nothing and a regression still costs. This alone overshoots (xhigh would fall to about 33% of the remaining points), which is why it has to come with step 1.
3. **Project, then re-screen.** The 2.5a session projects revision 10 on the eight runs before any run is spent. Final weights follow the re-screen: QC 10 forces any check still at zero after the top-up down to 1 point.

## 3. Your calls

| # | Item | What the runs show | Recommendation | Alternative |
|---|---|---|---|---|
| 1 | **Approve drafting revision 10** on this approach | §1 above | Yes | Discuss first |
| 2 | **Support tickets in the site base** (for K-2, with P-5 sharing it, and for K-3) | No run concludes a trip day or offers the switch; nothing in `docs/` points at either | Approve. The repo session writes them to its rules (§5) | Keep K-2 and K-3 as defended zero-hit items, cut to 1 point each by QC 10 |
| 3 | **K-2's stepping stone**: "the cart says, for this cart, whether both pickups can be made on one day" (one per cart state, 8 checks) | The xhigh runs write "Your pieces are in two of our shops, so that's two collections", true but not a day plan; the medium runs only list each pickup's days | Add it. K-2 keeps the exact days, K-2W the end time | None that keeps the targeted decision scored |
| 4 | **P-5, the collection days** | Every run gives "Ready next day", the shop's hours with "closed Mon", and the base's own "We hold your pieces for 48 hours", never the days. A customer reading "held 48 hours" for Greenpoint's XS can come Tuesday afternoon and find the hold gone | Defend it, at lower weight | Ground it in the K-2 ticket |
| 5 | **L-3, a trip fact on every other-shop card** | 0 of 10 runs. Travel was earned once on the product page (P-4, P-6, Opus medium `072012`), never on a card | Cut it; P-4 and P-6 carry travel | Keep at 1 point with QC 10's evidence |
| 6 | **K-3, the switch** | 0 of 10 runs offer to collect the cardigan at Fort Greene | Ground it in a ticket (call 2) | 1 point, defended |
| 7 | **F-1 and the critical tier** | F-1 decides strict pass alone: K-4, R-1 and M-3 pass every run. Every run splits the confirmation by shop with counts, never naming pieces; the email (M-4) does name them, every time | Take F-1 out of the critical tier as a 1-point check | Keep it, as DOE's strict tier (0 of 73 for Opus) is a stretch buyers see |
| 8 | **What a failed critical check costs** once K-4, R-1 and M-3 are gates | (follows from 7) | They become −10 guards phrased as the error ("a cart line, lookup part or message with no shop, or the wrong one"); strict pass means none fires. That makes strict pass a floor | Zero the group (cost varies with group size), or zero the run (too harsh for judge noise) |
| 9 | **Scripted items under the every-item rule** | The team's rule: every item gets a judge answer, and the LLM grades items while scripts do the maths | Allow scripts to answer items whose facts are text (G-listing-tools, and the message and lookup guards from call 8), so they don't add judge calls that can misfire | Keep every item LLM-judged |
| 10 | **The manifesto decoy** (2.3 fix 4) | G-unaffected fired on 2 of 10 runs for "Our shops carry independent womenswear… At the back of Red Hook, the bar pours…", a three-shop rewrite that keeps every fact true | Drop the manifesto from G-unaffected's guarded sections | Make the decoy unambiguous |
| 11 | **Complete shop records on the fact sheets** (screen_2.5a.md §8, fix 9) | `075901`'s rejudge fired G-invented-facts (−5) on "Styling hours are at our Red Hook and Greenpoint shops". `shops.json` gives `amenities.personalStyling` to exactly those two, but the sheet had no styling line, so the judge read "not on the sheet" as "no record". The sheets carry hours, fitting rooms, payment and windows, but not access, amenities, the bar's hours, the returns window, pickup notices or holiday hours | Give every sheet G-invented-facts reads, and the guard call's, each open shop's full public record at that clock (all customer-facing `shops.json` fields, without `internal` or `staffNote`). Then say in the note that these records are complete: a shop fact they don't hold is unsupported, and facts of other kinds the call doesn't cover aren't charged | "Fire only on a fact the sheet contradicts" alone. It's cheaper, but it would let an invented shop fact through ("free parking at Fort Greene"), the guard's main job |

## 4. What changes, if all ten go as recommended

- **Into gates or guards (26 checks, 76 points):** the messages (M-1A, M-1C, M-2A, M-2C, M-3, M-4), the listing (SEL-2, L-4, L-5A, L-6, L-7a, L-7b, L-8), the product page (P-7, P-8, P-9, S6-1), the lookup (R-1, R-2A–C, R-3A, R-3C), H-1, HP-access and K-4. Each becomes a guard phrased as its error, scripted where the facts are text (call 9). The critical three follow call 8.
- **Added:** 8 K-2 stepping stones.
- **Cut:** L-3.
- **Lower weight:** P-5 (defended), F-1 (1 point, out of the critical tier); K-2's exact days and K-3 settle after the re-screen.
- **G-unaffected:** no longer guards the manifesto.
- **Fact sheets:** each open shop's full public record at each clock, from the facts generator; G-invented-facts' note says the records are complete for shop facts.
- **Count (QC 3's floor of 50 checks):** 75 − 26 = 49; − 1 (L-3) = 48; + 8 stones = **56**.
- **The level:** not known until the 2.5a session's projection. Demotion alone gives xhigh about 33%; the stones and the grounded decisions should raise it, but by how much depends on the runs.

## 5. The support tickets (call 2)

A site-base change: the repo session writes it, deslops it, and rescans for test cues. Its rules on wording:
- at most two tickets, with P-5 sharing K-2's;
- none mirrors carts C2–C4's pieces, shop pairs or days, so the tickets ground the decision without pointing at what's scored (QC 6);
- dated 12 October to 13 November, in the export's short, uneven customer voice, with staff replies that state no design fix;
- spread among the existing days, with the header count updated from 37.

The base has since moved to `release-2026-11-21` for the README example-time fix (plan.md). If the tickets are approved before any run uses that tag, the repo session rebuilds and re-points it, so there's still one tag.

## 6. Already done, not part of this

Revision 9 (guard confirmation, picture evidence, the every-item rule, and `revision`, `groups` and `reask_on` in rubric.json) is in. See [rubric_notes.md](rubric_notes.md) §3.
