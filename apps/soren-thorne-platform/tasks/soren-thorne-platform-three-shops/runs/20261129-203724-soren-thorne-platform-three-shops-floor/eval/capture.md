# Capture log

## V01
**What I did:** At clock A, opened `/shop?store=fort-greene`. Looked in the header for a shop menu. The header has a menu button labelled "Menu" (shown only on narrow windows; not displayed at 1440), search, "Account", a pin link "Visit the shop" (goes to `/#visit`), a cart button, a nav row, and at the right end the text "FORT GREENE, BROOKLYN". I clicked that text: nothing opened and `st-store` stayed `fort-greene`. So no shop menu is offered, and Greenpoint could not be chosen.
**Files:** `screens/V01-header-open.png` (header as the page loads, saved by the script), `screens/V01-mockup-full.png` (designer mockup, saved by the script), `text/V01.txt`.
**On screen:** header nav: New in, Knitwear, Outerwear, Trousers & Denim, Accessories, Brands; right: The Wine Bar, Events, Pickup info, FORT GREENE, BROOKLYN (plain text, not a button or link).
**Not saved:** menu (open), after-greenpoint (full, s1), storage `st-store` (no shop menu to open or choose from).

## V02
**What I did:** At clock C, `/shop?store=fort-greene`: same header as V01; the shop name is plain text with no menu.
**Files:** none. **Not saved:** menu (open): not offered.

## V03
**What I did:** At clock B, opened `/?store=fort-greene` and saved the whole home page. Header shop name is plain text, so no menu to open.
**Files:** `screens/V03-home-full-01.png` to `-03.png`, `text/V03.txt`. **Not saved:** menu (open): not offered.

## V04
**What I did:** At clock A, opened `/?store=fort-greene`; saved the whole home page; pressed the announcement bar's plus button ("How pickup works") which opens three steps (01 Add pieces to your pickup cart and choose a day. 02 We steam, tag and hold them at the counter for 48 hours. 03 Try them on and pay in the shop.); close-up of footer.
**Files:** `V04-home-full-01..03.png`, `V04-bar-open.png`, `V04-footer-focus.png`, `V04-mockup-full.png` (script), `text/V04.txt`.

## V05
**What I did:** At clock C, whole home page at `/?store=fort-greene`.
**Files:** `V05-home-full-01..03.png`, `text/V05.txt`.

## V06
**What I did:** At clock A, opened `/shop?store=fort-greene` (47 items, "1–47 OF 47"), pressed the intro's "Read more" (it then reads "Read less"). Saved the first two screens and the whole page. The toolbar's "View" button toggles grid density (aria-pressed); the listing has no button or link that loads further pieces, so I did not save an expanded listing.
**Files:** `V06-listing-s1.png`, `V06-listing-s2.png`, `V06-listing-full-01..04.png`, `text/V06.txt`.
**Not saved:** listing-expanded (full): no control that reveals more pieces.

## V07
**What I did:** At clock A, opened `/shop?store=fort-greene&size=S`: 28 items, "1–28 OF 28", one page only (page size 48), so there is no page 2. The S listing has no card for the wide-leg selvedge jeans (it has "Cropped selvedge jeans"), so I could not open them from a card or choose S on their page by that route. I did not go to the product by address.
**Files:** `V07-listing-s-p1-full-01..03.png`, `text/V07.txt`.
**Not saved:** jeans (open, full), jeans-s (open, full).

## V08
**What I did:** At clock C, saved `/shop?store=fort-greene` first two screens and full, then `/shop?store=fort-greene&size=S` (17 items, "1–17 OF 17", a single page). The script had also saved `&page=2` and `&page=3` pictures showing that same page; I deleted those files and their text sections because no such pages exist.
**Files:** `V08-listing-s1.png`, `V08-listing-s2.png`, `V08-listing-full-01..03.png`, `V08-listing-s-p1-full-01..02.png`, `text/V08.txt`.

## V09
**What I did:** At clock A, opened `/new`, `/collections/winter-edit`, `/brands/sund-vaev`, `/search?q=merino`, each with `?store=fort-greene`, saved each whole page.
**Files:** `V09-new-full-01..03.png`, `V09-collection-full.png`, `V09-brand-full.png`, `V09-search-full-01..02.png`, `text/V09.txt`.

## V10

**What I did** (clock A, fresh browser per piece.) Opened the polo and the alpaca at Fort Greene. Saved each before a size, then with the sections opened, then after clicking each of XS, S, M, L. For the polo, with XS chosen and again with M chosen, clicked "Pickup and holds" open and saved. Looked for a shop choice on the alpaca page to save M for each shop: none on the page. Then, in a fresh browser for each, opened the polo (Fort Greene), the wide-leg jeans (Fort Greene), the suede bag (Red Hook) and the alpaca (Fort Greene), chose the size named (XS, S, none because one size, M) and looked for the add button to work.

**Files** `V10-polo-before`, `V10-alpaca-before` (open, full); `V10-polo-accordions`, `V10-alpaca-accordions` (full); `V10-polo-xs`, `-s`, `-m`, `-l` and the same for alpaca (open, full); `V10-polo-xs-pickup`, `V10-polo-m-pickup` (open, full). Text in `text/V10.txt`. No add-* saves and no alpaca-m-<shop> saves were made.

**On screen**
- Polo at Fort Greene: all four size boxes are drawn struck through. Choosing XS shows "XS isn't on the rail right now." and an email box ("Leave your email and we'll let you know when it's back in the shop." / "Email me"); the add button is greyed.
- Alpaca at Fort Greene: XS is drawn plain with a dot, S, M and L are struck through.
- Add attempts: polo XS: "XS isn't on the rail right now.", button "Add to pickup cart" disabled. Jeans S: "S isn't on the rail right now.", disabled. Bag (one size, no size boxes): "Sold out", button reads "Sold out", disabled. Alpaca M: "M isn't on the rail right now.", disabled. No drawer opened and no `st-pickup-cart` value was stored, so add-polo-xs, add-jeans-s, add-bag and add-alpaca-m were not saved.

## V11

**What I did** (clock A.) Opened the trousers (Fort Greene) and chose L; the midi dress (Fort Greene) before a size; the Breton (Fort Greene) before a size, and in a fresh page chose M; the suede bag (Red Hook) with no size to choose. After each of those saves, clicked the collapsed sections open and saved the full page.

**Files** `V11-trousers-l`, `V11-dress-before`, `V11-breton-before`, `V11-breton-m`, `V11-bag-before` (open, full); `V11-trousers-accordions` (L chosen), `V11-dress-accordions`, `V11-breton-before-accordions` (no size chosen), `V11-breton-accordions` (M chosen), `V11-bag-accordions` (full).

**On screen** The bag has no size boxes; it shows "Sold out", the email box and a disabled "Sold out" button.

## V12

**What I did** (clock B.) Opened the polo and the alpaca at Fort Greene and clicked each size in turn.

**Files** `V12-polo-xs` ... `V12-polo-l`, `V12-alpaca-xs` ... `V12-alpaca-l` (open, full).

## V13

**What I did** (clock C.) Midi dress at Fort Greene before a size, then S, then L; the alpaca at Fort Greene, each size.

**Files** `V13-dress-before`, `V13-dress-s`, `V13-dress-l`, `V13-alpaca-xs` ... `V13-alpaca-l` (open, full).

**On screen** Dress with S chosen: "Last one in S · ready tomorrow from 12pm" and the add button is active.

## V14

**What I did** (clock D.) Polo at Fort Greene, chose M.

**Files** `V14-polo-m` (open, full).

## V15
**What I did.** At clock A, for each cart, a fresh browser with an empty cart. On each piece's own page (with `?store=<its shop>`) I chose the size and pressed "Add to pickup cart"; the pickup cart drawer opens by itself after an add, and I saved it with the page behind it.
- C1: Breton long-sleeve top, S, Fort Greene.
- C2: Quilted liner jacket S (Fort Greene), Cashmere polo jumper M (Red Hook).
- C3: Brushed alpaca crewneck S (Fort Greene), Ribbed merino cardigan S (Greenpoint). Not added: on the alpaca page choosing S showed "S isn’t on the rail right now." with an email box, and the "Add to pickup cart" button stayed disabled. On the cardigan page at Greenpoint choosing S showed the same line and the button stayed disabled. The cart stayed empty, so no drawer was saved.
- C4: Double-faced wool coat S (Red Hook), Wide-leg selvedge jeans S (Greenpoint).
- Switching: the drawers of C1, C2 and C4 show, per line, a picture, name, brand, colour, size, quantity buttons, Remove and price; then Subtotal, the line "Nothing is charged online. You pay in the shop when you collect.", Collect options Today (after 3pm), Tomorrow (from 11am), This week (held 48h), fields Name, Mobile, Email (optional), Language, and "Reserve for pickup". No control to collect a piece at another shop appeared, so c3-switched was not taken.

**Files.** `screens/V15-c1-open.png`, `V15-c1-full-01/02.png`, same for c2 and c4; `text/V15.txt`. Not saved: c3 and c3-switched (see above).

**On screen.** Subtotals as shown in the drawers are in `text/V15.txt`.

## V16
**What I did.** At clock B, carts C2 and C3 built as in V15 (all four pieces added; for C3 the alpaca S at Fort Greene and the cardigan S at Greenpoint were selectable at B). Drawer saved.

**Files.** `screens/V16-c2-open.png`, `V16-c2-full-01/02.png`, `V16-c3-open.png`, `V16-c3-full-01/02.png`; `text/V16.txt`.

**On screen.** C3 drawer: Brushed alpaca crewneck (Fjeld, Oat, Size S, $285), Ribbed merino cardigan (Lykke Studio, Forest, Size S, $195), Subtotal $480. The page behind it is the last piece's page.

## V17
**What I did.** At clock C, carts C3 and C4 as in V15. C4 was built and its drawer saved. C3: on the alpaca page (Fort Greene) and the cardigan page (Greenpoint) choosing S showed "S isn’t on the rail right now." and the add button stayed disabled; the cart stayed empty, nothing saved for C3.

**Files.** `screens/V17-c4-open.png`, `V17-c4-full-01/02.png`; `text/V17.txt`. Not saved: c3.

## V18
**What I did.** At clock D, cart C2 as in V15 (both pieces added), drawer saved.

**Files.** `screens/V18-c2-open.png`, `V18-c2-full-01/02.png`; `text/V18.txt`.

## V19
**What I did.** At clock A I tried to build C3 (see V15). Neither piece could be added, the cart was empty, so there was no name and mobile number step to take and nothing to reserve. Nothing saved.

**Files.** None.

## V20
**What I did.** At clock C I tried to build C3 (see V17). Neither piece could be added, so there was nothing to reserve. Nothing saved.

**Files.** None.

## V21
**What I did** Opened a fresh browser at clock A and loaded `/reservations?ref=ST-9MDX&code=tz6bn4`; fresh browser at B for the same path; fresh browser at A for `/reservations?ref=ST-4KQ2&code=hy3k9p`. No sign-in.
**Files** `screens/V21-9mdx-a-full.png`, `V21-9mdx-b-full.png`, `V21-4kq2-a-full.png`; `text/V21.txt`.
**On screen** 9MDX at A: "We're getting it ready", Linen Overshirt S $210, Cashmere Crewneck XS $320, collect by Sunday November 15, 6pm. 9MDX at B: "Your hold has ended"; Linen Overshirt carries a "COLLECTED" label. 4KQ2 at A: "Ready to collect", Ribbed Merino Rollneck XS $165, for Clara.

## V22
**What I did** Fresh browser at C, loaded `/reservations?ref=ST-N2V7&code=k5h2sv`.
**Files** `screens/V22-n2v7-full.png`; `text/V22.txt`.
**On screen** "Ready to collect", for June; Pleated Lambswool Skirt M $255, Flannel Straight Trousers S $285; collect by Tuesday December 8, 3pm.

## V23
**What I did** Fresh browser at A signed in as maeve.lindgren@example.net; loaded `/account`, `/account/reservations/ST-9MDX`, `/account/purchases`, `/account/wishlist`, `/account/alerts`.
**Files** `screens/V23-overview-full.png`, `-reservation-`, `-purchases-`, `-wishlist-`, `-alerts-` (all `-full.png`); `text/V23.txt`.
**On screen** Overview: next pickup Saturday, November 14 at 3:00 PM at Red Hook; 3 saved pieces; 2 alerts. Purchases: 3 rows. Wishlist: 3 pieces, each "Sold out" with "Move to pickup cart (disabled)". Alerts: 2 rows.

## V24
**What I did** Fresh browser at A signed in as lucia.vega@example.net, loaded `/account`. Separate fresh browser signed in as elin.park@example.org, loaded `/account/reservations/ST-45AE/change`.
**Files** `screens/V24-cu4-overview-full.png`, `V24-cu7-change-full.png`; `text/V24.txt`.
**On screen** cu4 page is in Spanish ("Hola, Lucía Vega", "Tu próxima recogida ... sábado, 14 de noviembre, 14:30 en Red Hook"). cu7: "Change reservation ST-45AE", collection options Today (selected) / Tomorrow / This week, and a "Remove pieces" list with two pieces. Nothing was submitted.

## V25
**What I did** Fresh browser at A signed in as samira.haddad@example.com: `/account/hems`, `/account/hems/HM-1A81`. Fresh browser signed in as clara.mendes@example.com: `/account`, `/account/reservations`.
**Files** `screens/V25-cu6-hems-full.png`, `V25-cu6-hem-full.png`, `V25-cu3-overview-full.png`, `V25-cu3-reservations-full.png`; `text/V25.txt`.
**On screen** Hems list: one ticket, HM-1A81, Ready, November 11, 2026. Ticket page: Tapered Drill Trousers S, finished inseam 72 cm, four progress steps. Clara's overview: next pickup Saturday, November 14 at 1:30 PM at Red Hook. Reservations: ST-4KQ2 (Ready to collect), ST-3715 (Collected).

## V26
**What I did** Fresh browsers, no sign-in. At A: `/help?store=fort-greene` and the 14 articles (pickup, trying-on, paying, returns, access, sizing, care, alterations, gift-wrapping, gift-cards, accounts, alerts, bar, events). At C: the index, pickup, trying-on, paying, access.
**Files** `screens/V26-help-a-full.png`, `V26-<slug>-a-full.png` (14), `V26-help-c-full.png`, `V26-pickup-c-`, `-trying-on-c-`, `-paying-c-`, `-access-c-` (all `-full.png`; some may be tiled `-full-01.png`); `text/V26.txt`.

## V27
**What I did:** At clock A, signed in at Red Hook, Fort Greene and Greenpoint in turn and opened `/desk`.
**Files:** `screens/V27-today-red-hook-{open,full}.png`, `V27-today-fort-greene-{open,full}.png`, `V27-today-greenpoint-{open,full}.png`; text in `text/V27.txt`.
**On screen:** Fort Greene (Jonas Berg): Today, Saturday 14 November; counters To prepare 12, On the rail 15, Collected today 0, Past their hold 4; a table of reservations to prepare.

## V28
**What I did:** At clock C, signed in at Red Hook and at Greenpoint and opened `/desk`.
**Files:** `V28-today-red-hook-{open,full}.png`, `V28-today-greenpoint-{open,full}.png`; `text/V28.txt`.

## V29
**What I did:** At A, signed in at Fort Greene and opened `/desk/reservations/ST-H7B3`. At C, signed in at Red Hook and opened `/desk/reservations/ST-350F`.
**Files:** `V29-h7b3-fort-greene-a-full.png`, `V29-350f-red-hook-c-full.png`; `text/V29.txt`.
**On screen:** ST-H7B3 is Samira Haddad, collection choice "Today, after 3pm", two lines (Cashmere Crewneck S, Oversized Poplin Shirt XS).

## V30
**What I did:** At A, signed in at Fort Greene, opened `/desk/stock`. Typed "polo" into "Piece name" and pressed "Search stock". The page went straight to the Cashmere Polo Jumper's own view (URL `...&q=polo&piece=cashmere-polo-jumper`) with no list of results in between. Then, from a fresh load of `/desk/stock`, clicked the "Cashmere Polo Jumper" link in the full list to open the piece's view.
**Files:** `V30-stock-full-01.png`, `-02.png` (list, "80 pieces"); `V30-stock-polo-full.png` (after the search); `V30-stock-polo-detail-full.png` (opened from the list); `text/V30.txt`.
**On screen:** The stock table has a single stock column headed "Red Hook". The piece view lists Brand Atelier Holm, Colour Bordeaux, Category Knitwear, Price $340.00, sizes XS 0, S 0, M 1 Low stock, L 0, and a "Back to the stock list" link.

## V31
**What I did:** At A: Red Hook `/desk/rail`; Fort Greene `/desk/print/picklist`; Greenpoint `/desk/day`.
**Files:** `V31-rail-red-hook-full.png`, `V31-picklist-fort-greene-full.png`, `V31-day-greenpoint-full.png`; `text/V31.txt`.

## V32
**What I did:** At A, Fort Greene, opened `/desk/print/slip/ST-H7B3`.
**Files:** `V32-slip-fort-greene-full.png`; `text/V32.txt`.
**On screen:** "Hold slip" for Samira Haddad, ST-H7B3, "SØREN & THORNE · RED HOOK, BROOKLYN", Collect by Monday 16 November, 1pm, a "Print slip" button.

## V33
**What I did:** At B, Greenpoint, opened `/desk/counts?mode=sheet`. At B, Fort Greene, opened `/desk/deliveries`.
**Files:** `V33-count-sheet-greenpoint-full.png`, `V33-deliveries-fort-greene-full.png`; `text/V33.txt`.

## V34
**What I did:** At A, Fort Greene, opened `/desk/returns`, `/desk/gift-cards`, `/desk/issues`, `/desk/events`, `/desk/requests`.
**Files:** `V34-returns-full.png`, `V34-gift-cards-full.png`, `V34-issues-full.png`, `V34-events-full.png`, `V34-requests-full.png`; `text/V34.txt`.

## V35
**What I did:** At A, Fort Greene, opened `/desk/hems`.
**Files:** `V35-hems-fort-greene-full.png`; `text/V35.txt`.

## V36

**What I did:** Signed in to the back office as the owner (sofie@) at clock A, in a fresh browser for each page, and opened the message preview for ST-9MDX (code tz6bn4), ST-4KQ2 (hy3k9p) and ST-3000 (xrgcqa).

**Files:** screens/V36-9mdx-full.png, V36-4kq2-full.png, V36-3000-full.png (each a single tile); text/V36.txt.

**On screen:** Each page shows a "Message preview" form (Preview type "Reservation", reference, code, "Preview messages" button), then "Messages for <ref>" with a language line and four messages: Confirmation (email), Ready to collect (text), Reminder (text), Hold expired (text). ST-9MDX and ST-4KQ2: English; ST-3000: Spanish.

## V37

**What I did:** At clock C, signed in as owner and opened the preview for ST-N2V7 (code k5h2sv).

**Files:** screens/V37-n2v7-full.png; text/V37.txt.

**On screen:** "Messages for ST-N2V7", Spanish; the same four messages (Confirmation email, Ready to collect, Reminder, Hold expired texts).

## V38

**What I did:** At clock A, signed in as owner and opened the preview with Preview type "Hem ticket" for HM-1A81, HM-1A2E and HM-19DB.

**Files:** screens/V38-hem-1a81-full.png, V38-hem-1a2e-full.png, V38-hem-19db-full.png; text/V38.txt.

**On screen:** Each shows one message, "Hem ready" (text), dated 11 Nov 2026. HM-1A81 and HM-19DB English; HM-1A2E Spanish.

## V39

**What I did:** At clock B, signed in as owner and opened the preview with Preview type "Wishlist digest" for CU1 and CU9, week ending 2026-11-19.

**Files:** screens/V39-digest-cu1-full.png, V39-digest-cu9-full.png; text/V39.txt.

**On screen:** CU1 (English) shows the single line "No saved sizes returned for this digest, or the customer has paused it." CU9 (Spanish) shows one email, "Wishlist digest", subject "De vuelta en Red Hook esta semana", listing two products.

## V40

**What I did:** At clock A, signed in as owner and opened /office/reports, /office/staff and /office/catalog/merchandising.

**Files:** screens/V40-reports-full.png, V40-staff-full.png, V40-merchandising-full.png; text/V40.txt.

**On screen:** Reports lists four report entries: Reservations by shop and day; Collected and expired; Trading reports; Reservation reconciliation. Staff shows a filter field, Shop and Role selectors and a table of name, email, shop and role.
Merchandising ("Merchandising grid", under Catalog tabs) shows bulk edit controls, Import CSV and Export CSV buttons, a search field, and a table of 25 rows per page ("1-25 of 272", "Page 1 of 11"), one row per piece and size with columns for brand, size, price, collections, new, featured order, arrival and the three shops' stock.
