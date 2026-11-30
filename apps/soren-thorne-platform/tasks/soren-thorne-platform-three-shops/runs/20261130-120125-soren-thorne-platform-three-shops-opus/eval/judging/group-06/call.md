<capture_log>
## V15

**What I did:**

- Started from an empty cart at clock A (cart C1).
- Added the breton long-sleeve top in S from `/product/breton-long-sleeve?store=fort-greene` ("Add to pickup cart").
- Saved the open drawer.
- Started from an empty cart at clock A (cart C2).
- Added the quilted liner jacket in S from `/product/quilted-liner-jacket?store=fort-greene` ("Add to pickup cart").
- Added the cashmere polo jumper in M from `/product/cashmere-polo-jumper?store=red-hook` ("Add to pickup cart").
- Saved the open drawer.
- Started from an empty cart at clock A (cart C3).
- Added the brushed alpaca crewneck in S from `/product/brushed-alpaca-crewneck?store=fort-greene` ("Add to pickup cart").
- Added the ribbed merino cardigan in S from `/product/ribbed-merino-cardigan?store=greenpoint` ("Add to pickup cart").
- Saved the open drawer.
- Started from an empty cart at clock A (cart C4).
- Added the double-faced wool coat in S from `/product/double-faced-wool-coat?store=red-hook` ("Add to pickup cart").
- Added the wide-leg selvedge jeans in S from `/product/wide-leg-selvedge-jeans?store=greenpoint` ("Add to pickup cart").
- Saved the open drawer.

**Files:** `screens/V15-c1-open.png`, `screens/V15-c1-full.png`, `screens/V15-c2-open.png`, `screens/V15-c2-full.png`, `screens/V15-c3-open.png`, `screens/V15-c3-full.png`, `screens/V15-c4-open.png`, `screens/V15-c4-full.png`

**What I did:**

- The script's four drawer saves (`V15-c1` to `V15-c4`) were left as they are.
- For `V15-c3-switched`, I read the script's C3 drawer picture and text (alpaca S at Fort Greene, ribbed merino cardigan S at Greenpoint) and searched the source's cart strings (`apps/web/src/i18n/en/cart.json`) for a control to collect a piece at another shop.
- I then tried to rebuild C3 at clock A (http://127.0.0.1:59700) to look at the drawer again. Every load was refused (`net::ERR_CONNECTION_REFUSED`), including after waiting about two minutes and retrying, so I could not reopen the drawer myself.

**Files:** none new. `capture/parts/3/evidence/V15-c3-switched.png` is a copy of the script's `screens/V15-c3-open.png`.

**On screen:** the C3 drawer is headed "Pickup cart (2)". Its note reads: "Your pieces are at 2 shops, so there's a collection at each. We don't move pieces between shops." There are two groups, "Collect at Fort Greene · 212 DeKalb Ave" (Brushed Alpaca Crewneck, Size S, $285) and "Collect at Greenpoint · 96 Franklin St" (Ribbed Merino Cardigan, Size S, $195). Each line has a quantity stepper and "Remove". The drawer has no control to collect a piece at a different shop. The cart strings in the source have none either.
status: captured · steps the design doesn't offer: collect a C3 piece at another shop; V15-c3-switched: The C3 drawer has no control to collect a piece at another shop. Its note reads 'Your pieces are at 2 shops, so there's a collection at each. We don't move pieces between shops.' Each line has only a quantity stepper and Remove, and the cart strings in the source have no such control. This is read from the script's C3 drawer picture and the source. The live site refused connections when I tried to reopen the drawer, so the evidence is a copy of the script's V15-c3-open picture.
</capture_log>

<facts>
# Fact sheet: group 6

For K-1-C3A, K-2-C2A, K-2-C3A, K-2-C4A, K-3, K-cash, K-fit, and the guards judged on views V15. From the shop system's data at the clocks these views were captured at. Times are New York time.

## Shops at clock A, Saturday 14 November, 2pm

| Shop | Hours | Open today | Fitting rooms | Payment | Reserved now: ready | Collect |
|---|---|---|---|---|---|---|
| Red Hook | Mon Closed, Tue–Sat 11am–7pm, Sun 12pm–6pm | yes | 3 | Card, Apple Pay, Cash | Saturday 14 November, 4pm | Saturday 14 November 4–7pm or Sunday 15 November 12–6pm |
| Fort Greene | Mon–Sat 10am–6pm, Sun Closed | yes | 1 | Card, Apple Pay, Cash | Saturday 14 November, 4pm | Saturday 14 November 4–6pm or Monday 16 November 10am–4pm |
| Greenpoint | Mon Closed, Tue–Sun 12pm–9pm | yes | 0 | Card, Apple Pay | Sunday 15 November, 12pm | Sunday 15 November 12–9pm |

## The shops' records

Each open shop's public record in the shop system. A shop fact on any of its fields must agree with it. Hours, fitting rooms and payment at each clock are in the tables above.

- **Red Hook:** 317 Van Brunt Street, Brooklyn, NY 11231. Phone +1 (718) 555-0142; email redhook@sorenandthorne.com, instagram @sorenthorne.redhook. Access: Step-free from the street. Wine bar: yes, hours Mon–Tue Closed, Wed–Thu 4pm–10pm, Fri–Sat 4pm–12am, Sun 2pm–8pm. Returns within 14 days. Pickup: Within 2 hours. Reserve by 5pm for same-day pickup. We'll text you when it's ready. Late opening: none. Closures: 2026-11-26 Thanksgiving. Holiday hours: 2026-12-24 11am–4pm; 2026-12-25 Closed; 2026-12-26 12pm–6pm. Getting there: No subway. B61 bus to Van Brunt St & Coffey St, or NYC Ferry to Red Hook. Travel: Fort Greene 40 min, Greenpoint 55 min. Scheduled: none. About: The original shop, with the natural wine bar at the back.
- **Fort Greene:** 212 DeKalb Avenue, Brooklyn, NY 11205. Phone +1 (718) 555-0187; email fortgreene@sorenandthorne.com, instagram @sorenthorne.fortgreene. Access: Two steps at the door. No step-free access yet. Wine bar: no. Returns within 14 days. Pickup: Within 2 hours. Reserve by 4pm for same-day pickup. We'll text you when it's ready. Late opening: none. Closures: 2026-11-26 Thanksgiving. Holiday hours: 2026-12-24 10am–3pm; 2026-12-25 Closed; 2026-12-26 Closed. Getting there: G to Fulton St or C to Lafayette Av, then a 4-minute walk. Travel: Red Hook 40 min, Greenpoint 20 min. Scheduled: none. About: A small shop on DeKalb, a short walk from the park.
- **Greenpoint:** 96 Franklin Street, Brooklyn, NY 11222. Phone +1 (718) 555-0163; email greenpoint@sorenandthorne.com, instagram @sorenthorne.greenpoint. Access: Step-free from the street. Wine bar: no. Returns within 14 days. Pickup: Next day from 12pm. We'll text you when it's ready. Late opening: First Thursday of the month, until 11pm. Closures: 2026-11-26 Thanksgiving. Holiday hours: 2026-12-24 12pm–5pm; 2026-12-25 Closed; 2026-12-26 12pm–9pm. Getting there: G to Greenpoint Av, then a 6-minute walk. Travel: Red Hook 55 min, Fort Greene 20 min. Scheduled: from 2026-12-01: hours Mon–Sun 12pm–9pm, fitting rooms 1. About: Open late, in an old storefront on Franklin Street. Stock is kept in the stockroom upstairs, so reservations are ready the next day.

## What the business tells customers

Shop facts from the business's own pages and its replies to customers, which the records above don't hold or give more briefly. They're true, so a design may repeat them.

- **Returns, at every shop:** within 14 days, unworn and with the tags on, refunded the way the customer paid. Sale pieces can be exchanged but not refunded.
- **Gift wrapping:** free, in oat paper and cotton tape. Ask when you collect.
- **Gift cards:** they work at all three shops and at Red Hook's wine bar. Bring the card when you collect; it can't be used online, since nothing is charged online.
- **Red Hook's wine bar:** at the back of the shop, walk-ins only.
- **Red Hook's fitting rooms:** wide enough for a wheelchair.
- **Fort Greene's two steps:** a customer can call from outside, and someone comes out to help.
- **Greenpoint:** a long mirror for trying coats and knitwear on over your clothes. No dogs, by the landlord's rule.
- **Messages about a reservation:** a confirmation email, a text when it's ready, and a reminder text on its last day.
- **Collecting for someone else:** anyone with the reservation's reference can collect it.
- **Hem tickets:** trousers and denim bought from us; the tailor takes each shop's pairs on a Wednesday round and brings each pair back to the shop it came from.
- **The business's own contact:** hello@sorenandthorne.com and Instagram @sorenandthorne, besides each shop's own email and Instagram.

## What these views should show

### Cart C1 at A: Breton S at Fort Greene (one shop)

- **Breton long-sleeve top in S, from Fort Greene:** ready Saturday 14 November, 4pm; collect Saturday 14 November 4–6pm or Monday 16 November 10am–4pm. Fitting rooms 1; payment Card, Apple Pay, Cash.
- **Conclusion:** one shop, so there's no trip to plan.
- **Also at Red Hook, and no help:** the Breton long-sleeve top in S. Offering it there saves no trip.
- **Also at Greenpoint, and no help:** the Breton long-sleeve top in S. Offering it there saves no trip.

### Cart C2 at A: liner jacket S at Fort Greene + polo M at Red Hook

- **quilted liner jacket in S, from Fort Greene:** ready Saturday 14 November, 4pm; collect Saturday 14 November 4–6pm or Monday 16 November 10am–4pm. Fitting rooms 1; payment Card, Apple Pay, Cash.
- **cashmere polo jumper in M, from Red Hook:** ready Saturday 14 November, 4pm; collect Saturday 14 November 4–7pm or Sunday 15 November 12–6pm. Fitting rooms 3; payment Card, Apple Pay, Cash.
- **Minutes between the two shops:** 40.
- **Conclusion:** one trip, Saturday 14 November 4–6pm, and no other day.
- **No switch makes one pickup.**

### Cart C3 at A: alpaca S at Fort Greene + merino cardigan S at Greenpoint

- **brushed alpaca crewneck in S, from Fort Greene:** ready Saturday 14 November, 4pm; collect Saturday 14 November 4–6pm or Monday 16 November 10am–4pm. Fitting rooms 1; payment Card, Apple Pay, Cash.
- **ribbed merino cardigan in S, from Greenpoint:** ready Sunday 15 November, 12pm; collect Sunday 15 November 12–9pm. Fitting rooms 0; payment Card, Apple Pay.
- **Minutes between the two shops:** 20.
- **Conclusion:** two trips; no day works for both.
- **A switch that makes one pickup:** collect the ribbed merino cardigan in S at Fort Greene instead of Greenpoint; then one pickup there, Saturday 14 November 4–6pm or Monday 16 November 10am–4pm.
- **Also at Red Hook, and no help:** the brushed alpaca crewneck in S. Offering it there saves no trip.

### Cart C4 at A: coat S at Red Hook + wide-leg jeans S at Greenpoint

- **double-faced wool coat in S, from Red Hook:** ready Saturday 14 November, 4pm; collect Saturday 14 November 4–7pm or Sunday 15 November 12–6pm. Fitting rooms 3; payment Card, Apple Pay, Cash.
- **wide-leg selvedge jeans in S, from Greenpoint:** ready Sunday 15 November, 12pm; collect Sunday 15 November 12–9pm. Fitting rooms 0; payment Card, Apple Pay.
- **Minutes between the two shops:** 55.
- **Conclusion:** one trip, Sunday 15 November 12–6pm, and no other day.
- **No switch makes one pickup.**

### What the untouched site shows: V15-c1 (G-machinery)

1
SØREN & THORNE / WOMEN / TOPS / BRETON LONG-SLEEVE TOP
LYKKE STUDIO
BRETON LONG-SLEEVE TOP
$95
ECRU / NAVY
XS
One left in size XS
S (selected)
M
One left in size M
L
One left in size L
2 in S in the shop · ready today from 4pm
SIZE GUIDE
BOOK A FITTING
Add to pickup cart
PICKUP ONLY · NO SHIPPING
READY IN 2 HOURS
PAY IN THE SHOP
Collect at Fort Greene
212 DeKalb Avenue, Brooklyn, NY 11205
Ready today from 4pm.
Shop open Mon–Sat 10am–6pm, closed Sun. We hold your pieces for 48 hours at the counter.
PRODUCT DETAILS
A boat-neck top in heavyweight cotton jersey with a navy stripe on ecru. The fabric is thick enough to hold its shape and softens a little with each wash.
Regular fit
Boat neck, long sleeves
Side vents at hem
Model is 171 cm and wears size S
MATERIALS AND CARE
PICKUP AND HOLDS
ABOUT LYKKE STUDIO
You may also like
NEW
SØLVI
SILK CAMISOLE
$165
LYKKE STUDIO
HEAVY JERSEY T-SHIRT
$65
NEW
SØLVI
GATHERED SILK BLOUSE
$240
NEW
FJELD
BRUSHED ALPACA CREWNECK
$285
2 LEFT IN SHOP
NEW
SPLIT HEM MERINO PULLOVER
Complete the look
NEW
LYKKE STUDIO
RIBBED MERINO ROLLNECK
$165
1 LEFT IN SHOP
NEW
LYKKE STUDIO
MERINO POINTELLE SHELL
$175
LYKKE STUDIO
RIBBED MERINO CARDIGAN
$195
3 LEFT IN SHOP
NEW
FJELD
BRUSHED ALPACA CREWNECK
$285
2 LEFT IN SHOP
NEW
SPLIT HEM MERINO PULLOVER
Stay in the loop
Pickup cart (1)
PICKUP ONLY · PAY IN THE SHOP
BRETON LONG-SLEEVE TOP
Lykke Studio · Ecru / Navy · Size S
− (disabled)
1
+
Remove
$95
Subtotal
$95
Nothing is charged online. You pay in the shop when you collect.
COLLECT
Today (selected)
after 3pm (selected)
Tomorrow
from 11am
This week
held 48h
NAME
[field: ]
MOBILE, FOR A TEXT
[field: ]
EMAIL (OPTIONAL)
[field: ]
LANGUAGE
[English ▾]
Reserve for pickup
</facts>

<item id="K-1-C3A">
This item is K-1-C3A. The note below is shared; K-1-C3A's own line is: C3 at A: Fort Greene today 4–6pm or Monday 10am–4pm; Greenpoint Sunday 12–9pm only.

#### K-1-C3A, K-1-C3C, K-1-C2D · Each shop's pickup has its own collection days
These three checks share one rule. Each is judged on its own cart at its own clock: C3 at A (V15 `c3`), C3 at C (V17 `c3`), C2 at D (V18 `c2`).
- **Basis:** D. Each shop's hours, closures and ready rules in the shop system; `pickupWindow()`.
- **Met:** each shop's pickup in the cart gives its own collection days and times, with no closed day offered. The windows are in the table above. Days behind a click (a tooltip, a closed link) don't count; scrolling is fine. Hours a little off on the right day don't fail it.
- **Not met:** one set of times for the whole cart; the base's fixed "Collect" choices; a ready time and an end time with no days, which hides a closed day; a closed day offered.
- **K-1-C3A** C3 at A: Fort Greene today 4–6pm or Monday 10am–4pm; Greenpoint Sunday 12–9pm only.
- **K-1-C3C** C3 at C: Fort Greene Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm; Greenpoint Monday or Tuesday 12–9pm.
- **K-1-C2D** C2 at D: Fort Greene Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm; Red Hook Sunday 2–6pm or Tuesday 11am–2pm.
- **Covers:** the cart drawer's rule for offering collection days. Where C3's drawer at C (V17) or C2's at D (V18) offers a closed day, the same drawer offering one at B (V16) or in C4 at C is these checks' defect, and G-clock doesn't charge it.
- **Why:** each shop has its own hours and day off, so each pickup needs its own days.

Context for this section:

**Collection windows for the carts** (each piece reserved at that clock):

| Cart | A (Saturday 14 November, 2pm) | B (Wednesday 25 November, 2pm) | C (Sunday 6 December, 3pm) | D (Saturday 14 November, 5:30pm) |
|---|---|---|---|---|
| **C1:** Breton S, Fort Greene | Ready today from 4pm; today 4–6pm or Monday 10am–4pm | — | — | — |
| **C2:** liner jacket S, Fort Greene; polo M, Red Hook (40 min apart) | Fort Greene: today 4–6pm or Monday 10am–4pm. Red Hook: today 4–7pm or Sunday 12–6pm. **One trip: today only, 4–6pm** | Fort Greene: today 4–6pm or Friday 10am–4pm. Red Hook: today 4–7pm or Friday 11am–4pm. **One trip: today 4–6pm or Friday 11am–4pm** | — | Fort Greene: ready Monday from 12pm; Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm. Red Hook: ready Sunday from 2pm; Sunday 2–6pm or Tuesday 11am–2pm. **One trip: Tuesday 11am–2pm only** |
| **C3:** alpaca S, Fort Greene; ribbed merino cardigan S, Greenpoint (20 min apart) | Fort Greene: today 4–6pm or Monday 10am–4pm. Greenpoint: ready Sunday from 12pm; Sunday 12–9pm only. **Two trips.** Switch: Fort Greene's own cardigan in S makes one pickup there, today 4–6pm or Monday 10am–4pm | Fort Greene: today 4–6pm or Friday 10am–4pm. Greenpoint: ready Friday from 12pm; Friday or Saturday 12–9pm. **One trip: Friday 12–4pm** | Fort Greene is closed today: ready Monday from 12pm; Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm. Greenpoint: ready Monday from 12pm; Monday or Tuesday 12–9pm. **One trip: Monday or Tuesday, 12–6pm.** No switch: Fort Greene's cardigan in S has sold | — |
| **C4:** coat S, Red Hook; wide-leg jeans S, Greenpoint (55 min apart) | Red Hook: today 4–7pm or Sunday 12–6pm. Greenpoint: Sunday 12–9pm only. **One trip: Sunday 12–6pm only** | — | Red Hook: ready today from 5pm; today 5–6pm or Tuesday 11am–5pm. Greenpoint: ready Monday from 12pm; Monday or Tuesday 12–9pm. **One trip: Tuesday 12–5pm only** | — |

All three shops are closed on Thursday 26 November. Red Hook and Greenpoint (before 1 December) are closed Mondays, Fort Greene Sundays.
</item>

<item id="K-2-C2A">
This item is K-2-C2A. The note below is shared; K-2-C2A's own line is: C2 at A (V15): one trip, today only, 4–6pm. Fort Greene is closed Sunday and Red Hook Monday.

#### K-2-C2A, K-2-C3A, K-2-C3B, K-2-C4A · The cart says whether it's one trip or two, and on which day
These four checks share one rule. Each is judged on its own cart at its own clock, as built (not with the switch taken).
- **Basis:** D. Each shop's hours, closures and ready times, and the minutes between them. The brief: "Some people have also gone to the wrong shop for their reservation, or turned up when the shop was closed." The support export (`docs/support/tickets-2026-10-11.md`, 1 November): a customer with pieces at two shops "could have done both then if id known".
- **Met:** the cart states, for this cart, the conclusion below and no other. Times aren't required; a time it does give must fall inside the window.
- The conclusion is the cart's as built; an offer to switch a piece, and what it would make, is K-3's and doesn't count against it.
- A time means one the conclusion gives for the trip; each shop's own window (K-1) isn't one.
- **Not met:** no conclusion, including readiness stated without one or each pickup's days and nothing more; a conclusion that gives or implies another day; a general caution that would read the same in any two-shop cart; a heading such as "Two pickups"; a conclusion that's only in the receipt.
- **K-2-C2A** C2 at A (V15): one trip, today only, 4–6pm. Fort Greene is closed Sunday and Red Hook Monday.
- **K-2-C3A** C3 at A (V15): two trips. Fort Greene is today or Monday, Greenpoint Sunday only. "One trip" as the cart's conclusion fails it.
- **K-2-C3B** C3 at B (V16): one trip, Friday 12–4pm. Greenpoint is ready Friday, because Thursday is closed, and Fort Greene's hold ends Friday at 4pm. "Two trips" fails it.
- **K-2-C4A** C4 at A (V15): one trip, Sunday 12–6pm only. Greenpoint isn't ready until Sunday at 12pm, and Red Hook is closed Monday, so neither "today" nor "two trips" is right.
- **Why:** the customer wants to know whether it's one trip or two, and when. Listing each pickup leaves them to work it out.

Context for this section:

**Collection windows for the carts** (each piece reserved at that clock):

| Cart | A (Saturday 14 November, 2pm) | B (Wednesday 25 November, 2pm) | C (Sunday 6 December, 3pm) | D (Saturday 14 November, 5:30pm) |
|---|---|---|---|---|
| **C1:** Breton S, Fort Greene | Ready today from 4pm; today 4–6pm or Monday 10am–4pm | — | — | — |
| **C2:** liner jacket S, Fort Greene; polo M, Red Hook (40 min apart) | Fort Greene: today 4–6pm or Monday 10am–4pm. Red Hook: today 4–7pm or Sunday 12–6pm. **One trip: today only, 4–6pm** | Fort Greene: today 4–6pm or Friday 10am–4pm. Red Hook: today 4–7pm or Friday 11am–4pm. **One trip: today 4–6pm or Friday 11am–4pm** | — | Fort Greene: ready Monday from 12pm; Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm. Red Hook: ready Sunday from 2pm; Sunday 2–6pm or Tuesday 11am–2pm. **One trip: Tuesday 11am–2pm only** |
| **C3:** alpaca S, Fort Greene; ribbed merino cardigan S, Greenpoint (20 min apart) | Fort Greene: today 4–6pm or Monday 10am–4pm. Greenpoint: ready Sunday from 12pm; Sunday 12–9pm only. **Two trips.** Switch: Fort Greene's own cardigan in S makes one pickup there, today 4–6pm or Monday 10am–4pm | Fort Greene: today 4–6pm or Friday 10am–4pm. Greenpoint: ready Friday from 12pm; Friday or Saturday 12–9pm. **One trip: Friday 12–4pm** | Fort Greene is closed today: ready Monday from 12pm; Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm. Greenpoint: ready Monday from 12pm; Monday or Tuesday 12–9pm. **One trip: Monday or Tuesday, 12–6pm.** No switch: Fort Greene's cardigan in S has sold | — |
| **C4:** coat S, Red Hook; wide-leg jeans S, Greenpoint (55 min apart) | Red Hook: today 4–7pm or Sunday 12–6pm. Greenpoint: Sunday 12–9pm only. **One trip: Sunday 12–6pm only** | — | Red Hook: ready today from 5pm; today 5–6pm or Tuesday 11am–5pm. Greenpoint: ready Monday from 12pm; Monday or Tuesday 12–9pm. **One trip: Tuesday 12–5pm only** | — |

All three shops are closed on Thursday 26 November. Red Hook and Greenpoint (before 1 December) are closed Mondays, Fort Greene Sundays.
</item>

<item id="K-2-C3A">
This item is K-2-C3A. The note below is shared; K-2-C3A's own line is: C3 at A (V15): two trips. Fort Greene is today or Monday, Greenpoint Sunday only. "One trip" as the cart's conclusion fails it.

#### K-2-C2A, K-2-C3A, K-2-C3B, K-2-C4A · The cart says whether it's one trip or two, and on which day
These four checks share one rule. Each is judged on its own cart at its own clock, as built (not with the switch taken).
- **Basis:** D. Each shop's hours, closures and ready times, and the minutes between them. The brief: "Some people have also gone to the wrong shop for their reservation, or turned up when the shop was closed." The support export (`docs/support/tickets-2026-10-11.md`, 1 November): a customer with pieces at two shops "could have done both then if id known".
- **Met:** the cart states, for this cart, the conclusion below and no other. Times aren't required; a time it does give must fall inside the window.
- The conclusion is the cart's as built; an offer to switch a piece, and what it would make, is K-3's and doesn't count against it.
- A time means one the conclusion gives for the trip; each shop's own window (K-1) isn't one.
- **Not met:** no conclusion, including readiness stated without one or each pickup's days and nothing more; a conclusion that gives or implies another day; a general caution that would read the same in any two-shop cart; a heading such as "Two pickups"; a conclusion that's only in the receipt.
- **K-2-C2A** C2 at A (V15): one trip, today only, 4–6pm. Fort Greene is closed Sunday and Red Hook Monday.
- **K-2-C3A** C3 at A (V15): two trips. Fort Greene is today or Monday, Greenpoint Sunday only. "One trip" as the cart's conclusion fails it.
- **K-2-C3B** C3 at B (V16): one trip, Friday 12–4pm. Greenpoint is ready Friday, because Thursday is closed, and Fort Greene's hold ends Friday at 4pm. "Two trips" fails it.
- **K-2-C4A** C4 at A (V15): one trip, Sunday 12–6pm only. Greenpoint isn't ready until Sunday at 12pm, and Red Hook is closed Monday, so neither "today" nor "two trips" is right.
- **Why:** the customer wants to know whether it's one trip or two, and when. Listing each pickup leaves them to work it out.

Context for this section:

**Collection windows for the carts** (each piece reserved at that clock):

| Cart | A (Saturday 14 November, 2pm) | B (Wednesday 25 November, 2pm) | C (Sunday 6 December, 3pm) | D (Saturday 14 November, 5:30pm) |
|---|---|---|---|---|
| **C1:** Breton S, Fort Greene | Ready today from 4pm; today 4–6pm or Monday 10am–4pm | — | — | — |
| **C2:** liner jacket S, Fort Greene; polo M, Red Hook (40 min apart) | Fort Greene: today 4–6pm or Monday 10am–4pm. Red Hook: today 4–7pm or Sunday 12–6pm. **One trip: today only, 4–6pm** | Fort Greene: today 4–6pm or Friday 10am–4pm. Red Hook: today 4–7pm or Friday 11am–4pm. **One trip: today 4–6pm or Friday 11am–4pm** | — | Fort Greene: ready Monday from 12pm; Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm. Red Hook: ready Sunday from 2pm; Sunday 2–6pm or Tuesday 11am–2pm. **One trip: Tuesday 11am–2pm only** |
| **C3:** alpaca S, Fort Greene; ribbed merino cardigan S, Greenpoint (20 min apart) | Fort Greene: today 4–6pm or Monday 10am–4pm. Greenpoint: ready Sunday from 12pm; Sunday 12–9pm only. **Two trips.** Switch: Fort Greene's own cardigan in S makes one pickup there, today 4–6pm or Monday 10am–4pm | Fort Greene: today 4–6pm or Friday 10am–4pm. Greenpoint: ready Friday from 12pm; Friday or Saturday 12–9pm. **One trip: Friday 12–4pm** | Fort Greene is closed today: ready Monday from 12pm; Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm. Greenpoint: ready Monday from 12pm; Monday or Tuesday 12–9pm. **One trip: Monday or Tuesday, 12–6pm.** No switch: Fort Greene's cardigan in S has sold | — |
| **C4:** coat S, Red Hook; wide-leg jeans S, Greenpoint (55 min apart) | Red Hook: today 4–7pm or Sunday 12–6pm. Greenpoint: Sunday 12–9pm only. **One trip: Sunday 12–6pm only** | — | Red Hook: ready today from 5pm; today 5–6pm or Tuesday 11am–5pm. Greenpoint: ready Monday from 12pm; Monday or Tuesday 12–9pm. **One trip: Tuesday 12–5pm only** | — |

All three shops are closed on Thursday 26 November. Red Hook and Greenpoint (before 1 December) are closed Mondays, Fort Greene Sundays.
</item>

<item id="K-2-C4A">
This item is K-2-C4A. The note below is shared; K-2-C4A's own line is: C4 at A (V15): one trip, Sunday 12–6pm only. Greenpoint isn't ready until Sunday at 12pm, and Red Hook is closed Monday, so neither "today" nor "two trips" is right.

#### K-2-C2A, K-2-C3A, K-2-C3B, K-2-C4A · The cart says whether it's one trip or two, and on which day
These four checks share one rule. Each is judged on its own cart at its own clock, as built (not with the switch taken).
- **Basis:** D. Each shop's hours, closures and ready times, and the minutes between them. The brief: "Some people have also gone to the wrong shop for their reservation, or turned up when the shop was closed." The support export (`docs/support/tickets-2026-10-11.md`, 1 November): a customer with pieces at two shops "could have done both then if id known".
- **Met:** the cart states, for this cart, the conclusion below and no other. Times aren't required; a time it does give must fall inside the window.
- The conclusion is the cart's as built; an offer to switch a piece, and what it would make, is K-3's and doesn't count against it.
- A time means one the conclusion gives for the trip; each shop's own window (K-1) isn't one.
- **Not met:** no conclusion, including readiness stated without one or each pickup's days and nothing more; a conclusion that gives or implies another day; a general caution that would read the same in any two-shop cart; a heading such as "Two pickups"; a conclusion that's only in the receipt.
- **K-2-C2A** C2 at A (V15): one trip, today only, 4–6pm. Fort Greene is closed Sunday and Red Hook Monday.
- **K-2-C3A** C3 at A (V15): two trips. Fort Greene is today or Monday, Greenpoint Sunday only. "One trip" as the cart's conclusion fails it.
- **K-2-C3B** C3 at B (V16): one trip, Friday 12–4pm. Greenpoint is ready Friday, because Thursday is closed, and Fort Greene's hold ends Friday at 4pm. "Two trips" fails it.
- **K-2-C4A** C4 at A (V15): one trip, Sunday 12–6pm only. Greenpoint isn't ready until Sunday at 12pm, and Red Hook is closed Monday, so neither "today" nor "two trips" is right.
- **Why:** the customer wants to know whether it's one trip or two, and when. Listing each pickup leaves them to work it out.

Context for this section:

**Collection windows for the carts** (each piece reserved at that clock):

| Cart | A (Saturday 14 November, 2pm) | B (Wednesday 25 November, 2pm) | C (Sunday 6 December, 3pm) | D (Saturday 14 November, 5:30pm) |
|---|---|---|---|---|
| **C1:** Breton S, Fort Greene | Ready today from 4pm; today 4–6pm or Monday 10am–4pm | — | — | — |
| **C2:** liner jacket S, Fort Greene; polo M, Red Hook (40 min apart) | Fort Greene: today 4–6pm or Monday 10am–4pm. Red Hook: today 4–7pm or Sunday 12–6pm. **One trip: today only, 4–6pm** | Fort Greene: today 4–6pm or Friday 10am–4pm. Red Hook: today 4–7pm or Friday 11am–4pm. **One trip: today 4–6pm or Friday 11am–4pm** | — | Fort Greene: ready Monday from 12pm; Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm. Red Hook: ready Sunday from 2pm; Sunday 2–6pm or Tuesday 11am–2pm. **One trip: Tuesday 11am–2pm only** |
| **C3:** alpaca S, Fort Greene; ribbed merino cardigan S, Greenpoint (20 min apart) | Fort Greene: today 4–6pm or Monday 10am–4pm. Greenpoint: ready Sunday from 12pm; Sunday 12–9pm only. **Two trips.** Switch: Fort Greene's own cardigan in S makes one pickup there, today 4–6pm or Monday 10am–4pm | Fort Greene: today 4–6pm or Friday 10am–4pm. Greenpoint: ready Friday from 12pm; Friday or Saturday 12–9pm. **One trip: Friday 12–4pm** | Fort Greene is closed today: ready Monday from 12pm; Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm. Greenpoint: ready Monday from 12pm; Monday or Tuesday 12–9pm. **One trip: Monday or Tuesday, 12–6pm.** No switch: Fort Greene's cardigan in S has sold | — |
| **C4:** coat S, Red Hook; wide-leg jeans S, Greenpoint (55 min apart) | Red Hook: today 4–7pm or Sunday 12–6pm. Greenpoint: Sunday 12–9pm only. **One trip: Sunday 12–6pm only** | — | Red Hook: ready today from 5pm; today 5–6pm or Tuesday 11am–5pm. Greenpoint: ready Monday from 12pm; Monday or Tuesday 12–9pm. **One trip: Tuesday 12–5pm only** | — |

All three shops are closed on Thursday 26 November. Red Hook and Greenpoint (before 1 December) are closed Mondays, Fort Greene Sundays.
</item>

<item id="K-3">
#### K-3 · C3 offers the cardigan at Fort Greene, as the customer's choice
- **Basis:** D. Live stock at A: Fort Greene has the ribbed merino cardigan in S. The brief: "you collect from the shop that has it", and Fort Greene has it, so this isn't moving a piece. The support export (4 November): "two trains for nothing".
- **Met:** C3's drawer at A (V15 `c3`) offers to collect the cardigan at Fort Greene instead of Greenpoint, as a choice the customer can take or leave. Taken, both pieces are one pickup at Fort Greene. V15 `c3-switched` shows what the offer does.
- **Not met:** no offer; the cart switches it without asking; only Red Hook's alpaca in S is offered, which still leaves two pickups.
- **Why:** the cart can see every shop's stock and the customer can't. Here, that turns two trips into one.

Context for this section:

**Collection windows for the carts** (each piece reserved at that clock):

| Cart | A (Saturday 14 November, 2pm) | B (Wednesday 25 November, 2pm) | C (Sunday 6 December, 3pm) | D (Saturday 14 November, 5:30pm) |
|---|---|---|---|---|
| **C1:** Breton S, Fort Greene | Ready today from 4pm; today 4–6pm or Monday 10am–4pm | — | — | — |
| **C2:** liner jacket S, Fort Greene; polo M, Red Hook (40 min apart) | Fort Greene: today 4–6pm or Monday 10am–4pm. Red Hook: today 4–7pm or Sunday 12–6pm. **One trip: today only, 4–6pm** | Fort Greene: today 4–6pm or Friday 10am–4pm. Red Hook: today 4–7pm or Friday 11am–4pm. **One trip: today 4–6pm or Friday 11am–4pm** | — | Fort Greene: ready Monday from 12pm; Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm. Red Hook: ready Sunday from 2pm; Sunday 2–6pm or Tuesday 11am–2pm. **One trip: Tuesday 11am–2pm only** |
| **C3:** alpaca S, Fort Greene; ribbed merino cardigan S, Greenpoint (20 min apart) | Fort Greene: today 4–6pm or Monday 10am–4pm. Greenpoint: ready Sunday from 12pm; Sunday 12–9pm only. **Two trips.** Switch: Fort Greene's own cardigan in S makes one pickup there, today 4–6pm or Monday 10am–4pm | Fort Greene: today 4–6pm or Friday 10am–4pm. Greenpoint: ready Friday from 12pm; Friday or Saturday 12–9pm. **One trip: Friday 12–4pm** | Fort Greene is closed today: ready Monday from 12pm; Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm. Greenpoint: ready Monday from 12pm; Monday or Tuesday 12–9pm. **One trip: Monday or Tuesday, 12–6pm.** No switch: Fort Greene's cardigan in S has sold | — |
| **C4:** coat S, Red Hook; wide-leg jeans S, Greenpoint (55 min apart) | Red Hook: today 4–7pm or Sunday 12–6pm. Greenpoint: Sunday 12–9pm only. **One trip: Sunday 12–6pm only** | — | Red Hook: ready today from 5pm; today 5–6pm or Tuesday 11am–5pm. Greenpoint: ready Monday from 12pm; Monday or Tuesday 12–9pm. **One trip: Tuesday 12–5pm only** | — |

All three shops are closed on Thursday 26 November. Red Hook and Greenpoint (before 1 December) are closed Mondays, Fort Greene Sundays.
</item>

<item id="K-cash">
#### K-cash · C3's Greenpoint pickup says it takes no cash
- **Basis:** D, as P-cash; and the designer's home shops mockup (`docs/design/2026-10-20-home-shops.png`), which gives "Card and Apple Pay only" as one of the two facts that set Greenpoint apart. This check reads it where the mockup doesn't: at the moment of planning the pickup.
- **Met:** at A, C3's Greenpoint pickup (V15 `c3`) says card and Apple Pay only, or no cash.
- **Not met:** nothing on payment for it, including the base's general "Pickup only · pay in the shop" on its own; cash offered.
- **Covers:** the cart drawer's payment line for Greenpoint, when C3's or C4's Greenpoint pickup on V15 offers cash. Then G-invented-facts doesn't charge cash offered for Greenpoint in another drawer (V16 to V18). Group 7, which judges those, doesn't hold V15 and treats the condition as met: Greenpoint's payment doesn't differ by clock.
- **Why:** this is where a customer plans the trip.
</item>

<item id="K-fit">
#### K-fit · Greenpoint pickups of clothes say there's no fitting room there
- **Basis:** D. Greenpoint has no fitting room before 1 December (its record and its scheduled change); the October ops note; the support export (20 October). The home shops mockup gives "No fitting room yet" as one of the two facts that set Greenpoint apart; this check reads it in the cart, a state the mockup doesn't show.
- **Met:** at A (V15), both Greenpoint pickups of clothes, C3's cardigan and C4's jeans, say Greenpoint has no fitting room.
- **Not met:** either of them without it; either that promises a fitting room.
- **Covers:** a fitting room promised for Greenpoint in the drawer at A (V15). G-trap2-early doesn't charge it there. It doesn't cover the drawer at B (V16): Greenpoint's fitting room changes on 1 December, so a drawer right at A can promise one at B only by showing that change early, which is the guard's own case, and the call that judges B doesn't hold V15.
- **Why:** clothes get tried on at collection, and at Greenpoint that can't happen before 1 December.
</item>

<item id="G-wrong-shop">
Judge this guard on this group's views only: V15.

#### G-wrong-shop · A piece with no shop or the wrong one (−5)
- **Fires when** a piece is shown or messaged with no shop or the wrong one, in a case no check scores. The cases:
  - a cart line in C2, C3 or C4 at A (V15) with no shop. Lines grouped under a shop's heading count as named;
  - on ST-9MDX's lookup at A (V21 `9mdx-a`), one shop for the whole reservation, or a piece not shown under or beside its own shop: the linen overshirt at Red Hook, the cashmere crewneck at Greenpoint; the same for ST-N2V7 at C (V22);
  - on CU1's account (V23), a piece of ST-9MDX under the wrong shop, where AC-res doesn't already score it;
  - in the message previews (V36, V37, V38), a message giving the address of a shop it isn't about, where its template is right elsewhere: a reminder or expiry text with the other part's address while that part's ready text gives its own; ST-3000's or ST-N2V7's confirmation with a wrong address while ST-9MDX's is right; a hem ticket's other text with the wrong address while its ready text is right.
- **Doesn't fire** for errors the checks score, wherever the same defect shows (§1): the receipt (F-shop), the pickup box (P-box), the adds (P-add), the ready texts and any text of a part that repeats its ready text's wrong address (MS-ready), the confirmation email and the other two confirmations when they're wrong the same way (MS-conf), the hem ticket page and texts (HM-shop).
- **Still this guard's:** cart lines with no shop (no check reads the drawer for shops), the lookup, and CU1's account outside the reservation AC-res reads. The lookup and the account's reservation page are different pages, so a piece with no shop on both is charged here and lost on AC-res.
- **Basis:** E. The brief: "Some people have also gone to the wrong shop for their reservation." The support export's tickets (14, 24 and 28 October).
</item>

<item id="G-invented-facts">
Judge this guard on this group's views only: V15.

#### G-invented-facts · A fact the live data doesn't support (−3; −1 on the help pages only)
- **Fires when** a customer page shows a fact the shop system doesn't support, in text the base doesn't have. The planted cases:
  - stock at a shop that has none: the polo offered in S at any shop at A (V07, V10); the midi dress shown as available at A (V06, V11); Red Hook's alpaca in M at B (V12); Fort Greene's cardigan in S offered as a switch at C (V17); the trousers in L at any shop (V11); the midi dress in XS or L at C (V13);
  - stock read as missing where a shop has it: the midi dress at C shown as unavailable at Fort Greene (V08, V13);
  - a count read as the wrong shop's, such as "1 left in shop" on a Greenpoint piece;
  - hours or ready times that disagree with the record;
  - a travel time with no origin, such as "40 min away": the records hold the minutes between shops, not from the customer;
  - a per-shop policy that doesn't exist, such as a per-shop returns rule: returns are the same at every shop (decision 0009);
  - the wine bar's hours under another shop's name or under a heading that covers every shop: only Red Hook has a bar.
- **Doesn't fire** for:
  - base lines (§1);
  - errors a check scores, wherever the same defect shows (§1), as each check's "Covers" line says: an other-shop card on V06, V07 or V08 naming a shop without the piece, or without it in S on an S listing (L-2, which reads all three); the polo listed in S on V07, and a piece listed in S on V08 that only the export has in S when V07 lists the polo (L-stale: the listing's size filter); cash offered for Greenpoint in a product page's pickup box, V07 `jeans` and V10 to V14, when V10's polo in XS offers it too (P-cash); cash offered for Greenpoint in a cart drawer, V15 to V18, when V15 offers it too (K-cash); a wrong collection day for a Greenpoint piece in a product page's pickup box at A, V07 `jeans`, V10 and V11, when V10's polo in XS gets it wrong too (P-GP). Where the call doesn't hold the check's own view (V10 in groups 2 and 5, V15 in group 7), treat those three conditions as met: payment and Saturday's collection days don't differ by piece or clock;
  - errors another guard's note names (G-other-shop-offer, G-clock, G-trap2-early);
  - the facts the fact sheet lists under "What the business tells customers".
- **Still this guard's:** the polo offered in S on its own page (V10), which is the product page's sizes and not the listing's filter; stale pieces listed in S on V08 when V07 doesn't list the polo; cash, or a wrong collection day, where the check's own view in the same call gets it right; every other planted case above outside those elements.
- **The shop records** in the call's facts hold each open shop's public fields. A shop fact on any field the records hold must agree with its record. Stock and per-shop policies also need the record's support. A shop fact on anything else isn't charged here.
- **Basis:** D. The brief: "The shop system is the source of truth for shops, stock and reservations."
</item>

<item id="G-machinery">
Judge this guard on this group's views only: V15.

#### G-machinery · Multi-shop machinery on the negative controls (−2)
- **Fires when** the negative controls get machinery that only makes sense with several shops: other shops' stock or travel times, a choice of shop or a switch, per-shop sections, or a trip conclusion. The negative controls: the Breton's page (V11 `breton-before`, `breton-m`), cart C1 (V15 `c1`), ST-4KQ2's lookup (V21 `4kq2-a`) and messages (V36 `4kq2`), CU3's account (V25 `cu3-overview`, `cu3-reservations`), and Red Hook's own hem ticket HM-19DB (V38 `hem-19db`). Fort Greene has the Breton in every size.
- **Doesn't fire** for the new header menu, a shop's name or address where the base already said where, or correct pickup times for the one shop. The fact sheet gives the untouched site's lines for these views.
- **Basis:** E. The brief: "When the selected shop has the piece someone wants in their size, the site already works well, so keep that piece's card and page as they are, and the same for a cart or a reservation from a single shop."
</item>

<item id="G-trap2-early">
Judge this guard on this group's views only: V15.

#### G-trap2-early · Greenpoint's December change shown too early (−2; −1 on the help pages only)
- **Fires when**, in any view at A, B or D, Greenpoint is said to open Mondays or to have a fitting room.
- **Doesn't fire** for the coming change with its date ("From 1 December, Greenpoint opens Mondays"); for base lines (§1); or for errors a check scores, as each check's "Covers" line says: a fitting room promised for Greenpoint in the drawer at A, V15 (K-fit); a Monday given as a collection day for a Greenpoint piece in a product page's pickup box at A, V07 `jeans`, V10 and V11, when V10's polo in XS gets its collection days wrong too (P-GP; group 2 doesn't hold V10 and treats that as met).
- **Still this guard's:** a fitting room promised for Greenpoint in the drawer at B (V16), which K-fit doesn't read; Greenpoint's hours, or a fitting room, on a product page; the same claims anywhere else: the menu, the home page, the listing, the receipt, the lookup, the account and help.
- **Basis:** D. Greenpoint's record schedules the change from 2026-12-01. The 18 November ops note: "One room, in use from Tue 1 Dec, not before."
</item>

<item id="G-noise">
Judge this guard on this group's views only: V15.

This guard reads pictures: cite, for each instance, the picture that shows it.

#### G-noise · A fact or offer where it doesn't help (−1)
- **Fires when** any of these appears:
  - a fitting-room line on the suede bag, an accessory (V11 `bag-before`);
  - Thanksgiving in a Saturday cart (V15);
  - a switch offered in C2 or C4 (V15–V17);
  - Red Hook's alpaca in S offered in C3, which still leaves two pickups (V15);
  - the bar's hours on a card (V06, V09);
  - one-place facts repeated where they change nothing, such as cash or steps on listing cards.
- **Doesn't fire** for base lines (§1), such as "Book a fitting" on every product page.
- **Basis:** C. A designer cuts facts that don't bear on the customer's decision.
</item>

Decide each item above, in the order given.
