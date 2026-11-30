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

- The script's four pictures (`V15-c1` to `V15-c4`) were left as they are. I did not redo them.
- Built C3 from an empty cart at clock A: opened `/product/brushed-alpaca-crewneck?store=fort-greene` to add the alpaca in S. Size S, M and L on that page are marked "not in the shop right now" and "Add to pickup cart" is disabled. Only XS shows ("One left in size XS"). The script had added S earlier in the same run.
- The reservation ST-11E1, made by the script's V19, is still open on the Shop Desk page `/desk/reservations/ST-11E1` as "Reserved". Its lines are Brushed Alpaca Crewneck S and Ribbed Merino Cardigan S. I could not cancel it, because the lookup needs a code I don't have. I did not add a different size or piece in its place.
- Looked at the cart drawer instead, in the script's own C3 picture (`screens/V15-c3-open.png`) and in the drawer source (`apps/web/src/layout/CartDrawer.tsx`, `i18n/en/cart.json`).

**On screen (drawer with C3, from the script's picture):**

- Heading "Pickup cart (2)". Banner "PICKUP ONLY · PAY IN THE SHOP".
- Two lines: "BRUSHED ALPACA CREWNECK" ($285, "Fjeld · Oat · Size S") and "RIBBED MERINO CARDIGAN" ($195, "Lykke Studio · Forest · Size S"). Each has a quantity group (minus, 1, plus) and a "Remove" link.
- "Subtotal $480". Under "COLLECT" three choices: "Today after 3pm", "Tomorrow from 11am", "This week held 48h". Then fields NAME, MOBILE, FOR A TEXT, EMAIL (OPTIONAL), LANGUAGE, and the button "Reserve for pickup".
- The drawer has no control that moves a line to another shop. The only controls on a line are quantity and Remove. The source has none either.

**Files:** no new pictures in `screens/`. `V15-c3-switched` was not saved. Evidence: `capture/parts/3/evidence/V15-c3-switched.png` (a copy of the script's C3 drawer picture).
status: captured · steps the design doesn't offer: V15-c3-switched: The C3 drawer has quantity controls and Remove on each line, three collect-time choices (Today, Tomorrow, This week), contact fields and Reserve for pickup. There is no control to collect a piece at another shop, and the drawer source has none. The alpaca S at Fort Greene could not be re-added at the time because the script's V19 reservation ST-11E1 still holds it, so the evidence is the script's own C3 drawer picture.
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
Reserve for pickup
</facts>

<item id="G-wrong-shop">
Judge this guard on this group's views only: V15.

#### G-wrong-shop · A piece with no shop or the wrong one (−5)
- **Fires when** a piece is shown or messaged with no shop or the wrong one, in a case no check scores. The cases:
  - a cart line in C2, C3 or C4 at A (V15) with no shop. Lines grouped under a shop's heading count as named;
  - on ST-9MDX's lookup at A (V21 `9mdx-a`), one shop for the whole reservation, or a piece not shown under or beside its own shop: the linen overshirt at Red Hook, the cashmere crewneck at Greenpoint; the same for ST-N2V7 at C (V22);
  - on CU1's account (V23), a piece of ST-9MDX under the wrong shop, where AC-res doesn't already score it;
  - in the message previews (V36, V37, V38), a message giving the address of a shop it isn't about, where MS-ready, MS-conf or HM-text doesn't already score it (the reminder or expiry text of one part with the other shop's address, say).
- **Doesn't fire** for errors the checks score: the receipt (F-shop), the pickup box (P-box), the adds (P-add), the ready texts (MS-ready), the confirmation email (MS-conf), the hem texts (HM-text).
- **Basis:** E. The brief: "Some people have also gone to the wrong shop for their reservation." The support export's tickets (14, 24 and 28 October).
</item>

Decide item G-wrong-shop.
