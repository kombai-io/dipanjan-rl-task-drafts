# Pre-build review for the planning side

24 November 2026. Please rule on the numbered items below and cite this file, `2026-11-24-01-pre-build-review.md`, in your reply. For a change in acceptance, please update the governing instruction file and identify the section in the reply. The proposed wording below is pending your decision.

I checked V2 at tag `release-2026-11-21`, commit `e85b8c93bef19cc7ead022ee4e60c95f7aec1568`. Replaying the original export and movements reproduced the carried here/elsewhere/nowhere totals of 25/14/1, 21/17/2 and 16/19/5 at A/B/C. The three linked releases and the stated cart-window intersections also matched.

## Acceptance

1. **Protected clock instants.** The immutable ST-H7B3 Red Hook collection in `data/shop-system/reservations.json:56` occurs at D. ST-N2V7's Red Hook preparation, if materialized as required by seed §2, occurs exactly at C. Proposed wording for seed §1 and the milestone scan: “Reject authored scenario-clock literals. Report inherited and derived business timestamps separately, verifying the exact field against its source or derivation. Allow only the verified occurrences.” Please confirm the scope for files and history.

2. **Customer status.** Product §5.1 computes customer status on the line’s shop, whereas §§4.1–4.3 and the tagged lookup and messages use one shop for a reservation. Proposed wording: “Keep vendor facts per line. Desk and external parity use the line's shop. The cart and confirmation use the selected shop. Lookup, account reservation display and messages follow their §4 single-shop rules. Preparation marks drive desk state.”

3. **Cart copy.** Tagged `src/layouts/Base.astro:166–168` contains three fixed options. The drawer receipt at `src/scripts/site.ts:168` includes count, slot and reference. Product §4.1 calls for calculated windows and a new confirmation page while §8 requires exact original strings. Proposed wording: “The fixed options are superseded by selected-shop windows. Preserve the successful drawer receipt and use the new sentence on the confirmation route. Record the three intentional slot replacements in the external parity checklist.” Please specify if the receipt should instead live on the confirmation page.

4. **C4 coat and colourways.** Two coats have S at Red Hook at A. Only `double-faced-wool-coat` has S there at C. The other, `unlined-wool-wrap-coat`, has M only. Proposed wording for seed §2 and product §6.2: “C4 uses `double-faced-wool-coat`.” This yields 20 protected and 20 eligible originals.

5. **Inventory control and paging.** Both `breton-long-sleeve` and `heavy-jersey-tee` have every size at every open shop at A, B and C in the tag. Also, 45–48 local pieces leave 0–3 spaces on page one. Proposed wording for seed §3: “The Breton is the designated control. No generated piece qualifies. At least one elsewhere piece reaches page two after all local pieces.” If all elsewhere pieces must start on page two, fix the local count at 48.

6. **Historical totals and expanded parity.** The carried products alone have 7/57/98 changed cells at A/B/C. The additional required movements imply at least 11 changed cells overall at A. Proposed wording for seed §§1, 8: “Use the original 40, their movements and the original seven reservations projected into the old shapes for historical comparisons. Run expanded seed checks against the full 80 and extended lines.” Please confirm the input to the planning side’s 122-invariant run.

7. **Desk populations.** Seed §1 exempts D. Seed §4 says “each desk, at each clock” and omits Fort Greene at C from the state table. The vendor's shop filter returns the whole reservation. Proposed wording: “Count distinct open lines by their own shop and state at the instant. Require 20–35 across the queue at A/B/C. Require 6–14 per shop at A/B and for Red Hook and Greenpoint at C.” Please rule separately on Fort Greene's C volume and whether the overdue-for-over-a-day requirement applies per local desk or across the rail.

## Integration

8. **Execution zone and browser session.** Tagged `shopTime()` returns an instant. Tagged `pickupWindow()` uses the runtime's local calendar for weekdays and cutoffs. The three browser ports also have separate session storage. Proposed wording for product §7: “Run server-side pickup arithmetic in America/New_York on every host. Each app persists its own explicit URL clock for that origin's session.” Please specify any cross-origin clock propagation you expect.

9. **Selected-shop migration and signatures.** The tag uses `st-store` at `src/scripts/store.ts:23`; product §4.0 names `st-shop`. V2's browser pickup wrapper accepts an ID, the shared helper accepts a record, and the original naming helper returns all keyed strings for a record. Proposed wording: “Prefer a valid st-shop and migrate a valid st-store value when needed. Keep st-pickup-cart. Keep the ID-based web wrappers and record-based shared pickup function. Expose the V3 keyed naming form while preserving the exact eight original strings.” Please confirm the accepted public signatures.

10. **Stock HTTP envelope.** V2's stock route returns `{asOf, stock}`; product §5.1 shows the nested map alone. Proposed wording: “The sandbox and platform HTTP responses wrap the map as {asOf, stock}. The web fetchStock() helper returns the unwrapped map.” Please specify independently if the two HTTP contracts differ.

11. **Exact English and new messages.** The tagged announcement, listing and help include “We don’t ship.” Tagged messages provide confirmation, ready and conditional reminder in English. Proposed wording for product §§3, 4.3, 8: “Preserve the existing pickup-only statements and the three original English templates with their reminder condition. Author the new expiry, cancellation, back-in-stock and Spanish copy in the brand voice.”

12. **Arrivals comment.** Tagged `src/lib/pickup.ts:69` describes the optional arrivals behavior and cites decision 0008. The phrase “for when transfers start” requested as an existing comment in §4.6 is absent. Proposed wording: “Preserve the tag's arrivals comment and behavior.” Please confirm whether adding the quoted phrase is an explicit new requirement.

13. **Catalog order.** V2's `src/pages/shop.astro:12` makes a stable new-first partition. The carried-only first 12 already contain 6 elsewhere pieces at A, and one block of 12 has 7. Appending all new records would fail seed §3. Proposed wording: “Interleave new records while preserving carried records' relative order. Apply the stable new-first partition. Check the first 12 and every consecutive window of 12 on the full catalog before selected-shop filtering.”

14. **Search and snapshots.** Product §§4.1, 4.6 serve search from the export. Seed §3 requires six merino results including a live-elsewhere piece. Proposed wording: “Count six customer-visible Fort Greene results from the export index. Include a match shown in Fort Greene by the export whose live stock is elsewhere. Rebuild from the vendor export. For pre-export times, follow the tagged snapshot semantics.” Please specify if the six are intended to be index-wide candidates.

15. **History and mockup handoff.** Product §1 includes Sofie as a docs author in addition to three engineering/design contributors. §9 calls for three authors and defers the dated replay to M4, while the PNGs are due in the repo by M3. Proposed wording: “Use the three engineering/design identities and Sofie for docs. Verify both supplied PNGs in the assembled M3 tree. Assign their dated commits during the authorized M4 replay.”

I will advance the independent workspace foundation, dated-rule tests, source carries, design tokens and tooling. Decisions above will remain open until the reply arrives.
