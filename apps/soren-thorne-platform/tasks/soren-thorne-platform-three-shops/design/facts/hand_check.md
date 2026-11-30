# Hand check of the fact generator (step 1.2 gate)

Done 2026-11-22 against `facts.md`, generated from the v3 base. I worked out each fact by hand from `shops.json`, the pickup rules and the movement log, then compared it with the generator's output.

**Result:** all three states match. All 75 invariants pass.

## 1. Saturday 14 November, 2pm

| Fact | By hand | Generator |
|---|---|---|
| Fort Greene, reserve now | Before the 4pm cutoff: ready 4pm. Hold ends Monday 4pm. Closed Sunday, so open periods are Saturday 4–6pm and Monday 10am–4pm. Last chance Monday 4pm. | ready 14T16:00, last chance 16T16:00 ✓ |
| Red Hook, reserve now | Ready 4pm. Hold ends Monday 4pm, but Red Hook is closed Mondays, so the last chance is Sunday 6pm. | ready 14T16:00, last chance 15T18:00 ✓ |
| Greenpoint, reserve now | Ready next open day: Sunday noon. Hold ends Tuesday noon. Closed Monday, and Tuesday's window is empty, so the last chance is Sunday 9pm. | ready 15T12:00, last chance 15T21:00 ✓ |
| Polo S | Export: 2 at Red Hook. Sales at 11:20 and 12:35. Nowhere by 2pm. | S → nowhere ✓ |
| Alpaca S at Fort Greene + polo M at Red Hook | Both ready 4pm Saturday, 40 minutes apart, Fort Greene closes 6pm: one trip on Saturday. No other day works (Fort Greene is closed Sunday, Red Hook Monday). | one trip 14T16:00–18:00 ✓ |
| Alpaca S at Fort Greene + bag at Greenpoint | Fort Greene can do Saturday or Monday; Greenpoint only Sunday. No shared day, so two trips. | needs two trips ✓ |

## 2. Wednesday 25 November, 2pm

| Fact | By hand | Generator |
|---|---|---|
| Red Hook, reserve now | Ready 4pm Wednesday. Hold ends Friday 4pm. Thursday is Thanksgiving. Last chance Friday 4pm. | ✓ |
| Fort Greene, reserve now | Same: ready 4pm, last chance Friday 4pm | ✓ |
| Greenpoint, reserve now | Next open day after Wednesday: Thursday is closed, so Friday noon. Hold ends Sunday noon. Last chance Saturday 9pm. | ready 27T12:00, last chance 28T21:00 ✓ |
| Polo S | Delivered to Greenpoint on 21 November | S → greenpoint (1) ✓ |

## 3. Sunday 6 December, 3pm (after Greenpoint's change)

| Fact | By hand | Generator |
|---|---|---|
| Greenpoint's record | Scheduled change from 1 December: open Mondays 12–9pm, 1 fitting room | Mon–Sun 12pm–9pm, 1 room ✓ |
| Greenpoint, reserve now | Next open day is now Monday 7 December (it would be Tuesday under the old hours). Ready noon. Hold ends Wednesday noon. Last chance Tuesday 9pm. | ready 07T12:00, last chance 08T21:00 ✓ |
| Red Hook, reserve now | Before the 5pm cutoff: ready 5pm, an hour before closing. Hold ends Tuesday 5pm; closed Monday. Last chance Tuesday 5pm. | ✓ |
| Fort Greene, reserve now | Closed Sunday: ready Monday noon (10am plus 2 hours). Last chance Wednesday noon. | ✓ |
| ST-N2V7 | Made at 1pm. The Red Hook part is ready at 3pm, so it's ready now. The Greenpoint part is ready Monday noon. | ready / being prepared ✓ |
| Midi dress | Delivered to Fort Greene on 2 December, in S and M | S, M → fort-greene ✓ |

## A note on the data

The ordinary sales thin the catalogue out by December. Listing counts on 6 December are Red Hook 28, Fort Greene 16 and Greenpoint 18 (out of 40). That's realistic for a run-up to the holidays, and it gives the listing more pieces that are only at other shops. If step 1.3 wants fuller rails at the December clock, lower the daily sales in `setup/data/build_data.py` and rerun both scripts.

## Addendum, 2026-11-22 (step 1.3): the capture states in design.md

The generator now uses the design's capture states: clocks A, B and C (the Sat 5:30pm clock is dropped), carts C1–C4, and the listing, product and reservation views the capture opens. It reports 98 invariants, all passing (after revision 1, which re-cut C2 and C3). At the three remaining clocks, the shop records, reserve-now windows, reservations, stock changes and listing counts are identical to the run checked above.

New facts, worked out by hand:

| Fact | By hand | Generator |
|---|---|---|
| C2 at B (liner jacket S at Fort Greene, polo M at Red Hook) | Both ready Wed 4pm, held to Fri 4pm. Thursday is closed. Fort Greene: Wed 4–6, Fri 10–4. Red Hook: Wed 4–7, Fri 11–4. Both work today 4–6 or Friday 11–4. Neither piece is at the other shop, so no switch. | today 16:00–18:00; +2d Fri 11:00–16:00; no switch ✓ |
| C3 at C (alpaca S at Fort Greene, merino cardigan S at Greenpoint) | Fort Greene is closed Sunday: ready Mon noon (10am plus 2 hours), held to Wed noon: Mon 12–6, Tue 10–6, Wed 10–12. Greenpoint opens Mondays now: ready Mon noon, held to Wed noon: Mon and Tue 12–9. Both work Monday or Tuesday, 12–6. | +1d Mon 12:00–18:00; +2d Tue 12:00–18:00 ✓ |
| C4 at A (coat S at Red Hook, jeans S at Greenpoint) | Red Hook: ready 4pm, held to Mon 4pm, closed Monday: Sat 4–7, Sun 12–6. Greenpoint: Sun 12–9 only. Only Sunday 12–6. | +1d Sun 12:00–18:00 ✓ |
| C4 at C | Red Hook: before the 5pm cutoff, ready 5pm, held to Tue 5pm, closed Monday: Sun 5–6, Tue 11–5. Greenpoint: Mon and Tue 12–9. Only Tuesday 12–5. | +2d Tue 12:00–17:00 ✓ |
| C3's switch at A, B, C | The cardigan in S: Fort Greene and Greenpoint have it at A and B; only Greenpoint at C. Collected at Fort Greene with the alpaca, it's one pickup: at A today 4–6 or Mon 10–4 (two trips as reserved); at B Wed 4–6 or Fri 10–4. At C there's nothing to switch to. Red Hook's alpaca in S never helps: the cardigan isn't at Red Hook. | switch at A and B, none at C; Red Hook's alpaca listed as unhelpful ✓ |
| ST-9MDX at A | Made Sat 1pm. Red Hook part ready 3pm, last chance Sun 6pm (closed Monday). Greenpoint part ready Sun noon, last chance Sun 9pm. Both being prepared at 2pm. | ✓ |
| ST-9MDX at B | Red Hook part collected on 14 Nov; Greenpoint part never collected, hold ended. | collected / hold ended ✓ |
