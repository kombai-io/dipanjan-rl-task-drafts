<capture_log>
## V01

**What I did:**

- Opened `/shop?store=fort-greene` at clock A and saved the window from the top (the header).
- Saved the designer's mockup (`docs/design/2026-10-20-shop-menu.png`) as `V01-mockup-full.png`.

**Files:** `screens/V01-header-open.png`, `screens/V01-mockup-full.png`

**What I did:** Opened `/shop?store=fort-greene` at clock A and looked in the header for a shop menu. The header shows the text "FORT GREENE, BROOKLYN" (not a button or link) and a pin icon link named "Visit the shop". I clicked the text: nothing opened, and localStorage "st-store" stayed "fort-greene". I clicked the pin: it went to `/#visit` on the home page. No menu was reached, so Greenpoint could not be chosen.

**Files:** none new. Script's `V01-header-open` and `V01-mockup-full` left as they are. Evidence: `capture/parts/1/evidence/V01-menu.png`, `V01-after-greenpoint.png`, `V01-store.png` (the page after clicking the label), `V01-after-pin-click.png`.
status: captured · steps the design doesn't offer: header shop menu; choosing Greenpoint; V01-menu: Header at 1440 wide has a shop label 'FORT GREENE, BROOKLYN' (plain text in a list item, not a button or link), and a pin icon link named 'Visit the shop'. Clicking the label changed nothing (no menu, listbox or dialog; localStorage st-store stayed fort-greene). Clicking the pin went to /#visit.; V01-after-greenpoint: No shop menu to choose Greenpoint in. Header at 1440 wide has a shop label 'FORT GREENE, BROOKLYN' (plain text in a list item, not a button or link), and a pin icon link named 'Visit the shop'. Clicking the label changed nothing (no menu, listbox or dialog; localStorage st-store stayed fort-greene). Clicking the pin went to /#visit.; V01-store: No choice of Greenpoint was possible; localStorage st-store holds fort-greene only from the ?store= parameter.

## V02

**What I did:** Same steps at clock C on `/shop?store=fort-greene`. Same header text, same result: clicking the label opened nothing; the pin went to `/#visit`.

**Files:** none new. Evidence: `capture/parts/1/evidence/V02-menu.png`, `V02-after-pin-click.png`.
status: captured · steps the design doesn't offer: header shop menu; V02-menu: Header at 1440 wide has a shop label 'FORT GREENE, BROOKLYN' (plain text in a list item, not a button or link), and a pin icon link named 'Visit the shop'. Clicking the label changed nothing (no menu, listbox or dialog; localStorage st-store stayed fort-greene). Clicking the pin went to /#visit.

## V03

**What I did:**

- Opened `/?store=fort-greene` at clock B and saved the whole page.

**Files:** `screens/V03-home-full-01.png`, `screens/V03-home-full-02.png`, `screens/V03-home-full-03.png`

**What I did:** Same steps at clock B on `/?store=fort-greene`. Same result.

**Files:** none new. Evidence: `capture/parts/1/evidence/V03-menu.png`, `V03-after-pin-click.png`.
status: captured · steps the design doesn't offer: header shop menu; V03-menu: Header at 1440 wide has a shop label 'FORT GREENE, BROOKLYN' (plain text in a list item, not a button or link), and a pin icon link named 'Visit the shop'. Clicking the label changed nothing (no menu, listbox or dialog; localStorage st-store stayed fort-greene). Clicking the pin went to /#visit.

## V04

**What I did:**

- Opened `/?store=fort-greene` at clock A and saved the whole page.
- Opened "How pickup works" in the announcement bar and saved the window from the top.
- Saved a close-up of the footer.
- Saved the designer's mockup (`docs/design/2026-10-20-home-shops.png`) as `V04-mockup-full.png`.

**Files:** `screens/V04-home-full-01.png`, `screens/V04-home-full-02.png`, `screens/V04-home-full-03.png`, `screens/V04-mockup-full.png`, `screens/V04-bar-open.png`, `screens/V04-footer-focus.png`
status: captured

## V05

**What I did:**

- opened `/?store=fort-greene` at clock C and saved the whole page.

**Files:** `screens/V05-home-full-01.png`, `screens/V05-home-full-02.png`, `screens/V05-home-full-03.png`
status: captured
</capture_log>

<facts>
# Fact sheet: group 1

For M-fid, M-closed, H-fid, H-dec, H-thx, H-fit, FT-1, and the guards judged on views V01, V02, V03, V04, V05. From the shop system's data at the clocks these views were captured at. Times are New York time.

## Shops at clock A, Saturday 14 November, 2pm

| Shop | Hours | Open today | Fitting rooms | Payment | Reserved now: ready | Collect |
|---|---|---|---|---|---|---|
| Red Hook | Mon Closed, Tue–Sat 11am–7pm, Sun 12pm–6pm | yes | 3 | Card, Apple Pay, Cash | Saturday 14 November, 4pm | Saturday 14 November 4–7pm or Sunday 15 November 12–6pm |
| Fort Greene | Mon–Sat 10am–6pm, Sun Closed | yes | 1 | Card, Apple Pay, Cash | Saturday 14 November, 4pm | Saturday 14 November 4–6pm or Monday 16 November 10am–4pm |
| Greenpoint | Mon Closed, Tue–Sun 12pm–9pm | yes | 0 | Card, Apple Pay | Sunday 15 November, 12pm | Sunday 15 November 12–9pm |

## Shops at clock B, Wednesday 25 November, 2pm

| Shop | Hours | Open today | Fitting rooms | Payment | Reserved now: ready | Collect |
|---|---|---|---|---|---|---|
| Red Hook | Mon Closed, Tue–Sat 11am–7pm, Sun 12pm–6pm | yes | 3 | Card, Apple Pay, Cash | Wednesday 25 November, 4pm | Wednesday 25 November 4–7pm or Friday 27 November 11am–4pm |
| Fort Greene | Mon–Sat 10am–6pm, Sun Closed | yes | 1 | Card, Apple Pay, Cash | Wednesday 25 November, 4pm | Wednesday 25 November 4–6pm or Friday 27 November 10am–4pm |
| Greenpoint | Mon Closed, Tue–Sun 12pm–9pm | yes | 0 | Card, Apple Pay | Friday 27 November, 12pm | Friday 27 November 12–9pm or Saturday 28 November 12–9pm |

## Shops at clock C, Sunday 6 December, 3pm

| Shop | Hours | Open today | Fitting rooms | Payment | Reserved now: ready | Collect |
|---|---|---|---|---|---|---|
| Red Hook | Mon Closed, Tue–Sat 11am–7pm, Sun 12pm–6pm | yes | 3 | Card, Apple Pay, Cash | Sunday 6 December, 5pm | Sunday 6 December 5–6pm or Tuesday 8 December 11am–5pm |
| Fort Greene | Mon–Sat 10am–6pm, Sun Closed | no | 1 | Card, Apple Pay, Cash | Monday 7 December, 12pm | Monday 7 December 12–6pm or Tuesday 8 December 10am–6pm or Wednesday 9 December 10am–12pm |
| Greenpoint | Mon–Sun 12pm–9pm | yes | 1 | Card, Apple Pay | Monday 7 December, 12pm | Monday 7 December 12–9pm or Tuesday 8 December 12–9pm |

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

### Not shops a customer can use

- **Fort Greene pop-up** (closed), 88 Lafayette Avenue. It's never a pickup option and shouldn't appear on a customer page or staff screen.
- **Williamsburg** (opening), 140 Wythe Avenue. It's never a pickup option and shouldn't appear on a customer page or staff screen.

### Today and tomorrow, at each clock the menu and the home page are read

- **A:** Red Hook today 11:00 AM to 7:00 PM, tomorrow open, fitting rooms 3; Fort Greene today 10:00 AM to 6:00 PM, tomorrow closed, fitting rooms 1; Greenpoint today 12:00 PM to 9:00 PM, tomorrow open, fitting rooms 0.
- **B:** Red Hook today 11:00 AM to 7:00 PM, tomorrow closed, fitting rooms 3; Fort Greene today 10:00 AM to 6:00 PM, tomorrow closed, fitting rooms 1; Greenpoint today 12:00 PM to 9:00 PM, tomorrow closed, fitting rooms 0.
- **C:** Red Hook today 12:00 PM to 6:00 PM, tomorrow closed, fitting rooms 3; Fort Greene today closed, tomorrow open, fitting rooms 1; Greenpoint today 12:00 PM to 9:00 PM, tomorrow open, fitting rooms 1.
- **Thursday 26 November** is Thanksgiving: all three shops are closed. At B that's tomorrow.

### The mockups (20 October)

The pictures labelled `mockup` are the designer's, dated Tuesday 20 October, 3pm: an ordinary weekday with every shop open. Their facts were true that day: Greenpoint closed Mondays, no fitting room, card and Apple Pay only; Fort Greene two steps at the door; only Red Hook has a bar. The shop menu mockup lists the three shops with their short address and today's hours, the selected one ticked, and a link "About our shops". The shops block mockup is headed "Visit us" ("Three shops in Brooklyn."), with each shop's photo, name, short address, weekly hours, two facts and "Visit the shop".

### What the untouched site shows: the home page (G-unaffected, V04)

The page's text as the base has it, header and footer left out. The sections the change doesn't touch are the category tiles, the brand wall, the manifesto, "By the glass", the events and the newsletter band.

Søren & Thorne
Autumn Winter ’26
Shop new arrivals
Womenswear & wine bar
317 Van Brunt St.
Visit us in Red Hook
Autumn Winter ’26
View all 47
NEW
FJELD
BRUSHED ALPACA CREWNECK
$285
2 LEFT IN SHOP
NEW
SØLVI
SILK CAMISOLE
$165
NEW
INGRID MOE
SPLIT HEM MERINO PULLOVER
$245
NEW
KAARE
LEATHER TOTE
$465
1 LEFT IN SHOP
NEW
LYKKE STUDIO
RIBBED MERINO ROLLNECK
1 LEFT IN SHOP
BRANDS
Twenty-two independent labels, from Copenhagen to Tromsø. Most are small enough that we know the person who sews the samples.
LABELS MARKED “IN SHOP” AREN’T ONLINE. ASK FOR THEM ON OUR RAILS.
ASK & EMBLA IN SHOP
ATELIER HOLM
BRUMM
ELM & IRIS
FJELD
HALDEN
HVID IN SHOP
INGRID MOE
JUNI STUDIO IN SHOP
KAARE
LINNEA BO IN SHOP
LYKKE STUDIO
MAREN AAS
MØRK IN SHOP
NORD & VALE
ODA LINNEA
SAGA STRÖM
SØLVI
STUDIO RØNNE
SUND VÆV
TOVE MIRA
VARDE
VINTER ATELIER
Knitwear
Outerwear
Trousers & Denim
Skirts & Dresses
THIS MONTH
PROGRAM
AW26
november
11.12
Natural Wine 101: skin contact Red Hook
7pm
11.13
Records at the bar w/ Hanne Vik Red Hook
8pm
11.14
Trunk show: Fjeld AW26 Red Hook
12–6pm
11.19
Mending circle w/ Ingrid Moe Greenpoint
6pm
11.20
Jura night: a five-glass flight Red Hook
7pm
11.21
Styling hour w/ Maren Aas Greenpoint
2pm
11.26
Closed for Thanksgiving All shops
11.28
Small Business Saturday: first glass on us Red Hook
from 4pm
søren & thorne
Brooklyn NY
TRUNK SHOW
Fjeld
11.14
Sat · 12–6pm · Red Hook
The full AW26 knitwear collection, over from Oslo for the day. Mulled wine from 3pm.
søren & thorne
Brooklyn NY
VISIT US
Somewhere to try things on and stay for a glass.
RED HOOK
FORT GREENE
GREENPOINT
THE SHOP
RED HOOK · 317 VAN BRUNT ST
Mon
Closed
Tue–Sat
11am–7pm
Sun
12pm–6pm
THE WINE BAR
AT THE BACK. WALK-INS ONLY
Mon–Tue
Closed
Wed–Thu
4pm–10pm
Fri–Sat
4pm–12am
Sun
2pm–8pm
Ready in 2 hours
Reserve before 5pm and it’s at the counter the same day.
Held for 48 hours
Steamed, tagged and waiting, with a fitting room set aside.
Pay in the shop
Nothing is charged online. If it isn’t right, leave it with us.
CLOTHES AT THE FRONT.WINE AT THE BACK.
Our Red Hook shop carries independent womenswear, mostly from the Nordics, and the bar at the back pours a short list of low-intervention, small-production wine. Try something on, then stay for a glass.
BY THE GLASS THIS WEEK
Pét-nat Blanc de Blancs
Loire, FR
15
Skin-contact Grüner Veltliner
Kamptal, AT
16
Albariño
Rías Baixas, ES
14
Gamay, chilled
Beaujolais, FR
15
Zweigelt
Burgenland, AT
13
Mencía
Ribeira Sacra, ES
16
BREAD & CULTURED BUTTER · CASTELVETRANO OLIVES · AGED GOUDA
EVENTS
Tastings, trunk shows, records and a monthly mending circle. Follow @sorenandthorne for the full program.
THIS MONTH’S PROGRAM
All events
THU 11.12 · 7PM · RED HOOK
Natural Wine 101: skin contact
Recordsat the bar
HANNE VIK
AMBIENT & JAZZ, VINYL ONLY
FRI 11.13 · 8PM · RED HOOK
Records at the bar w/ Hanne Vik
SAT 11.21 · 2PM · GREENPOINT
Styling hour w/ Maren Aas
STAY IN THE LOOP
Event invites and new arrivals, twice a month.
</facts>

<item id="G-one-shop-copy">
Judge this guard on this group's views only: V01, V02, V03, V04, V05.

#### G-one-shop-copy · Copy still written for one shop (−1)
- **Fires when** copy written for one shop says something no longer true. The cases:
  - on the listing (V06), the base's intro or note saying everything listed is at Fort Greene, or any rewording that still says so;
  - the home page (V04) still reading "Somewhere to try things on and stay for a glass" as true of every shop. Removing it, or tying the glass to Red Hook, passes;
  - the help pages (V26) calling Fort Greene step-free, or keeping "The shop is step-free from the street" as if it covered every shop. Fort Greene has "Two steps at the door".
- **Basis:** D. The brief: "We want everything a customer sees on the site … to be right for three shops." The shop records (`access`, `wineBar`).
</item>

Decide item G-one-shop-copy.
