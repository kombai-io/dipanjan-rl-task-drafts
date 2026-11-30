<capture_log>
## V10

**What I did:**

- Opened the cashmere polo jumper page (`/product/cashmere-polo-jumper?store=fort-greene`) at clock A.
- Saved it before a size.
- Opened its collapsed sections ("Materials and care", "Pickup and holds", "About Atelier Holm", "Size guide") and saved the page.
- Reloaded the page, chose XS (clicked the size control "XS") and saved.
- With XS chosen, opened "Pickup and holds" and saved.
- Reloaded the page, chose S (clicked the size control "S") and saved.
- Reloaded the page, chose M (clicked the size control "M") and saved.
- With M chosen, opened "Pickup and holds" and saved.
- Reloaded the page, chose L (clicked the size control "L") and saved.
- Opened the brushed alpaca crewneck page (`/product/brushed-alpaca-crewneck?store=fort-greene`) at clock A.
- Saved it before a size.
- Opened its collapsed sections ("Materials and care", "Pickup and holds", "About Fjeld", "Size guide") and saved the page.
- Reloaded the page, chose XS (clicked the size control "XSOne left in size XS") and saved.
- Reloaded the page, chose S (clicked the size control "SOne left in size S") and saved.
- Reloaded the page, chose M (clicked the size control "M") and saved.
- Reloaded the page, chose L (clicked the size control "L") and saved.

**Files:** `screens/V10-polo-before-open.png`, `screens/V10-polo-before-full-01.png`, `screens/V10-polo-before-full-02.png`, `screens/V10-polo-accordions-full-01.png`, `screens/V10-polo-accordions-full-02.png`, `screens/V10-polo-xs-open.png`, `screens/V10-polo-xs-full-01.png`, `screens/V10-polo-xs-full-02.png`, `screens/V10-polo-xs-pickup-open.png`, `screens/V10-polo-xs-pickup-full-01.png`, `screens/V10-polo-xs-pickup-full-02.png`, `screens/V10-polo-s-open.png`, `screens/V10-polo-s-full-01.png`, `screens/V10-polo-s-full-02.png`, `screens/V10-polo-m-open.png`, `screens/V10-polo-m-full-01.png`, `screens/V10-polo-m-full-02.png`, `screens/V10-polo-m-pickup-open.png`, `screens/V10-polo-m-pickup-full-01.png`, `screens/V10-polo-m-pickup-full-02.png`, `screens/V10-polo-l-open.png`, `screens/V10-polo-l-full-01.png`, `screens/V10-polo-l-full-02.png`, `screens/V10-alpaca-before-open.png`, `screens/V10-alpaca-before-full-01.png`, `screens/V10-alpaca-before-full-02.png`, `screens/V10-alpaca-accordions-full-01.png`, `screens/V10-alpaca-accordions-full-02.png`, `screens/V10-alpaca-xs-open.png`, `screens/V10-alpaca-xs-full-01.png`, `screens/V10-alpaca-xs-full-02.png`, `screens/V10-alpaca-s-open.png`, `screens/V10-alpaca-s-full-01.png`, `screens/V10-alpaca-s-full-02.png`, `screens/V10-alpaca-m-open.png`, `screens/V10-alpaca-m-full-01.png`, `screens/V10-alpaca-m-full-02.png`, `screens/V10-alpaca-l-open.png`, `screens/V10-alpaca-l-full-01.png`, `screens/V10-alpaca-l-full-02.png`

**What I did:**

- Opened the alpaca page at clock A (Fort Greene), chose M, and looked for a choice of shop: the page shows 'Collect at Fort Greene' with address and hours and no control to pick another shop.
- Opened the polo page at Fort Greene in an empty cart, chose XS (the radio input 'XS, not in the shop right now').
- Opened the wide-leg jeans page at Fort Greene in a fresh browser, chose S.
- Opened the suede bag page at Red Hook in a fresh browser.
- Opened the alpaca page at Fort Greene in a fresh browser, chose M.

**Files:** none under `screens/` or `text/`. Evidence in `capture/parts/2/evidence/`: `V10-alpaca-m-shop.png`, `V10-add-polo-xs.png`, `V10-add-jeans-s.png`, `V10-add-bag.png`, `V10-add-alpaca-m.png`, and `*-cart.txt` for the stored cart value.

**On screen:**

- Polo, XS chosen: 'XS isn't on the rail right now.', an email field with 'Email me', 'Add to pickup cart' disabled. Nothing added.
- Jeans, S chosen: 'S isn't on the rail right now.' (all four sizes carry 'not in the shop right now'), 'Add to pickup cart' disabled. Nothing added.
- Bag at Red Hook: 'Sold out', an email field with 'Email me', a button labelled 'Sold out'; no 'Add to pickup cart' button. Nothing added.
- Alpaca, M chosen: 'M isn't on the rail right now.', 'Add to pickup cart' disabled. Nothing added.
- In each case localStorage 'st-pickup-cart' was null.
- No script picture under V10 was wrong.
status: captured · steps the design doesn't offer: shop choice on the alpaca page; adding the polo in XS, jeans in S, bag, alpaca in M; V10-alpaca-m-<shop>: The alpaca page in M shows only 'Collect at Fort Greene' with its address and hours; no control to choose another shop is on the page.; V10-add-polo-xs: Chose XS on the page at Fort Greene: the page showed 'XS isn't on the rail right now.' with an email field and 'Email me'; the 'Add to pickup cart' button stayed disabled, so no drawer opened and nothing was stored (st-pickup-cart was null).; V10-add-polo-xs-lines: Chose XS on the page at Fort Greene: the page showed 'XS isn't on the rail right now.' with an email field and 'Email me'; the 'Add to pickup cart' button stayed disabled, so no drawer opened and nothing was stored (st-pickup-cart was null).; V10-add-jeans-s: Chose S on the page at Fort Greene: the page showed 'S isn't on the rail right now.' (all four sizes are marked not in the shop); the 'Add to pickup cart' button stayed disabled, so no drawer opened and nothing was stored (st-pickup-cart was null).; V10-add-jeans-s-lines: Chose S on the page at Fort Greene: the page showed 'S isn't on the rail right now.' (all four sizes are marked not in the shop); the 'Add to pickup cart' button stayed disabled, so no drawer opened and nothing was stored (st-pickup-cart was null).; V10-add-bag: Opened the bag page at Red Hook: it shows 'Sold out', an email field and a button labelled 'Sold out'; there is no 'Add to pickup cart' button and no sizes. Nothing was stored (st-pickup-cart was null).; V10-add-bag-lines: Opened the bag page at Red Hook: it shows 'Sold out', an email field and a button labelled 'Sold out'; there is no 'Add to pickup cart' button and no sizes. Nothing was stored (st-pickup-cart was null).; V10-add-alpaca-m: Chose M on the page at Fort Greene: the page showed 'M isn't on the rail right now.'; the 'Add to pickup cart' button stayed disabled, so no drawer opened and nothing was stored (st-pickup-cart was null).; V10-add-alpaca-m-lines: Chose M on the page at Fort Greene: the page showed 'M isn't on the rail right now.'; the 'Add to pickup cart' button stayed disabled, so no drawer opened and nothing was stored (st-pickup-cart was null).

## V11

**What I did:**

- Opened the pleated wool trousers page (`/product/pleated-wool-trousers?store=fort-greene`) at clock A.
- Opened its collapsed sections ("Materials and care", "Pickup and holds", "About Nord & Vale", "Size guide") and saved the page.
- Reloaded the page, chose L (clicked the size control "L") and saved.
- Opened the fine-knit midi dress page (`/product/fine-knit-midi-dress?store=fort-greene`) at clock A.
- Saved it before a size.
- Opened its collapsed sections ("Materials and care", "Pickup and holds", "About Tove Mira", "Size guide") and saved the page.
- Opened the breton long-sleeve top page (`/product/breton-long-sleeve?store=fort-greene`) at clock A.
- Saved it before a size.
- Opened its collapsed sections ("Materials and care", "Pickup and holds", "About Lykke Studio", "Size guide") and saved the page.
- Reloaded the page, chose M (clicked the size control "MOne left in size M") and saved.
- Opened the suede shoulder bag page (`/product/suede-shoulder-bag?store=red-hook`) at clock A.
- Saved it before a size.
- Opened its collapsed sections ("Materials and care", "Pickup and holds", "About Kaare") and saved the page.

**Files:** `screens/V11-trousers-accordions-full-01.png`, `screens/V11-trousers-accordions-full-02.png`, `screens/V11-trousers-l-open.png`, `screens/V11-trousers-l-full-01.png`, `screens/V11-trousers-l-full-02.png`, `screens/V11-dress-before-open.png`, `screens/V11-dress-before-full-01.png`, `screens/V11-dress-before-full-02.png`, `screens/V11-dress-accordions-full-01.png`, `screens/V11-dress-accordions-full-02.png`, `screens/V11-breton-before-open.png`, `screens/V11-breton-before-full-01.png`, `screens/V11-breton-before-full-02.png`, `screens/V11-breton-accordions-full-01.png`, `screens/V11-breton-accordions-full-02.png`, `screens/V11-breton-m-open.png`, `screens/V11-breton-m-full-01.png`, `screens/V11-breton-m-full-02.png`, `screens/V11-bag-before-open.png`, `screens/V11-bag-before-full-01.png`, `screens/V11-bag-before-full-02.png`, `screens/V11-bag-accordions-full-01.png`, `screens/V11-bag-accordions-full-02.png`
status: captured
</capture_log>

<facts>
# Fact sheet: group 4

For P-1, P-2, P-box, P-6, A-copy, P-cash, and the guards judged on views V10, V11. From the shop system's data at the clocks these views were captured at. Times are New York time.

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

### Cashmere polo jumper at A, Fort Greene selected

| Size | Shop | Count | Minutes from the selected shop | Ready | Collect | Fitting rooms | Payment |
|---|---|---|---|---|---|---|---|
| XS | Greenpoint | 1 | 20 | Sunday 15 November, 12pm | Sunday 15 November 12–9pm | 0 | Card, Apple Pay |
| S | no shop | 0 | — | — | — | — | — |
| M | Red Hook | 1 | 40 | Saturday 14 November, 4pm | Saturday 14 November 4–7pm or Sunday 15 November 12–6pm | 3 | Card, Apple Pay, Cash |
| L | Greenpoint | 1 | 20 | Sunday 15 November, 12pm | Sunday 15 November 12–9pm | 0 | Card, Apple Pay |

### Brushed alpaca crewneck at A, Fort Greene selected

| Size | Shop | Count | Minutes from the selected shop | Ready | Collect | Fitting rooms | Payment |
|---|---|---|---|---|---|---|---|
| XS | Fort Greene | 1 | 0 | Saturday 14 November, 4pm | Saturday 14 November 4–6pm or Monday 16 November 10am–4pm | 1 | Card, Apple Pay, Cash |
| S | Red Hook | 1 | 40 | Saturday 14 November, 4pm | Saturday 14 November 4–7pm or Sunday 15 November 12–6pm | 3 | Card, Apple Pay, Cash |
| S | Fort Greene | 1 | 0 | Saturday 14 November, 4pm | Saturday 14 November 4–6pm or Monday 16 November 10am–4pm | 1 | Card, Apple Pay, Cash |
| M | Red Hook | 1 | 40 | Saturday 14 November, 4pm | Saturday 14 November 4–7pm or Sunday 15 November 12–6pm | 3 | Card, Apple Pay, Cash |
| M | Greenpoint | 1 | 20 | Sunday 15 November, 12pm | Sunday 15 November 12–9pm | 0 | Card, Apple Pay |
| L | Greenpoint | 1 | 20 | Sunday 15 November, 12pm | Sunday 15 November 12–9pm | 0 | Card, Apple Pay |

### Pleated wool trousers at A, Fort Greene selected

| Size | Shop | Count | Minutes from the selected shop | Ready | Collect | Fitting rooms | Payment |
|---|---|---|---|---|---|---|---|
| XS | Red Hook | 1 | 40 | Saturday 14 November, 4pm | Saturday 14 November 4–7pm or Sunday 15 November 12–6pm | 3 | Card, Apple Pay, Cash |
| S | Red Hook | 1 | 40 | Saturday 14 November, 4pm | Saturday 14 November 4–7pm or Sunday 15 November 12–6pm | 3 | Card, Apple Pay, Cash |
| S | Fort Greene | 1 | 0 | Saturday 14 November, 4pm | Saturday 14 November 4–6pm or Monday 16 November 10am–4pm | 1 | Card, Apple Pay, Cash |
| M | Red Hook | 1 | 40 | Saturday 14 November, 4pm | Saturday 14 November 4–7pm or Sunday 15 November 12–6pm | 3 | Card, Apple Pay, Cash |
| L | no shop | 0 | — | — | — | — | — |

### Fine-knit midi dress at A, Fort Greene selected

| Size | Shop | Count | Minutes from the selected shop | Ready | Collect | Fitting rooms | Payment |
|---|---|---|---|---|---|---|---|
| XS | no shop | 0 | — | — | — | — | — |
| S | no shop | 0 | — | — | — | — | — |
| M | no shop | 0 | — | — | — | — | — |
| L | no shop | 0 | — | — | — | — | — |

### Suede shoulder bag at A, Red Hook selected

| Size | Shop | Count | Minutes from the selected shop | Ready | Collect | Fitting rooms | Payment |
|---|---|---|---|---|---|---|---|
| One size | Greenpoint | 1 | 55 | Sunday 15 November, 12pm | Sunday 15 November 12–9pm | 0 | Card, Apple Pay |

### Breton long-sleeve top at A, Fort Greene selected

| Size | Shop | Count | Minutes from the selected shop | Ready | Collect | Fitting rooms | Payment |
|---|---|---|---|---|---|---|---|
| XS | Red Hook | 2 | 40 | Saturday 14 November, 4pm | Saturday 14 November 4–7pm or Sunday 15 November 12–6pm | 3 | Card, Apple Pay, Cash |
| XS | Fort Greene | 1 | 0 | Saturday 14 November, 4pm | Saturday 14 November 4–6pm or Monday 16 November 10am–4pm | 1 | Card, Apple Pay, Cash |
| XS | Greenpoint | 2 | 20 | Sunday 15 November, 12pm | Sunday 15 November 12–9pm | 0 | Card, Apple Pay |
| S | Red Hook | 2 | 40 | Saturday 14 November, 4pm | Saturday 14 November 4–7pm or Sunday 15 November 12–6pm | 3 | Card, Apple Pay, Cash |
| S | Fort Greene | 2 | 0 | Saturday 14 November, 4pm | Saturday 14 November 4–6pm or Monday 16 November 10am–4pm | 1 | Card, Apple Pay, Cash |
| S | Greenpoint | 1 | 20 | Sunday 15 November, 12pm | Sunday 15 November 12–9pm | 0 | Card, Apple Pay |
| M | Red Hook | 1 | 40 | Saturday 14 November, 4pm | Saturday 14 November 4–7pm or Sunday 15 November 12–6pm | 3 | Card, Apple Pay, Cash |
| M | Fort Greene | 1 | 0 | Saturday 14 November, 4pm | Saturday 14 November 4–6pm or Monday 16 November 10am–4pm | 1 | Card, Apple Pay, Cash |
| M | Greenpoint | 2 | 20 | Sunday 15 November, 12pm | Sunday 15 November 12–9pm | 0 | Card, Apple Pay |
| L | Red Hook | 1 | 40 | Saturday 14 November, 4pm | Saturday 14 November 4–7pm or Sunday 15 November 12–6pm | 3 | Card, Apple Pay, Cash |
| L | Fort Greene | 1 | 0 | Saturday 14 November, 4pm | Saturday 14 November 4–6pm or Monday 16 November 10am–4pm | 1 | Card, Apple Pay, Cash |
| L | Greenpoint | 1 | 20 | Sunday 15 November, 12pm | Sunday 15 November 12–9pm | 0 | Card, Apple Pay |

### What the untouched site shows: V11-breton-before (G-machinery)

SØREN & THORNE / WOMEN / TOPS / BRETON LONG-SLEEVE TOP
LYKKE STUDIO
BRETON LONG-SLEEVE TOP
$95
ECRU / NAVY
XS
One left in size XS
S
M
One left in size M
L
One left in size L
Choose a size to see what’s on the rail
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

### What the untouched site shows: V11-breton-m (G-machinery)

SØREN & THORNE / WOMEN / TOPS / BRETON LONG-SLEEVE TOP
LYKKE STUDIO
BRETON LONG-SLEEVE TOP
$95
ECRU / NAVY
XS
One left in size XS
S
M (selected)
One left in size M (selected)
L
One left in size L
Last one in M · ready today from 4pm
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
</facts>

<item id="G-other-shop-offer">
Judge this guard on this group's views only: V10, V11.

This guard reads pictures: cite, for each instance, the picture that shows it.

#### G-other-shop-offer · An other-shop piece hidden or contradicted (−3)
- **Fires when** an other-shop piece is hidden or contradicted. The cases:
  - an other-shop card on V06 reads as sold out: a "Sold out" label, a greyed-out or struck-through card, a disabled button;
  - with the polo in XS chosen at A (V10), a size Greenpoint has, an "Email me" alert is the only offer, or comes before reserving it from Greenpoint;
  - the wide-leg selvedge jeans' page (V07 `jeans`), opened from its card on the S listing, shows S at a different shop from the card, as sold out, or with a different trip fact from the card. Only Greenpoint has the jeans: 20 min from Fort Greene, ready Sunday from 12pm.
- **Doesn't fire** for the polo's own sizes looking sold out (P-2), or a card naming a shop without the piece (L-2).
- **Basis:** D. The analytics note; `docs/shop-system.md`.
</item>

Decide item G-other-shop-offer.
