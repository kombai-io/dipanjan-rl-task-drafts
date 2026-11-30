# Capture log

## V01

**What I did:**

- Opened `/shop?store=fort-greene` at clock A and saved the window from the top (the header).
- Saved the designer's mockup (`docs/design/2026-10-20-shop-menu.png`) as `V01-mockup-full.png`.

**Files:** `screens/V01-header-open.png`, `screens/V01-mockup-full.png`

**What I did:**

- Opened `/shop?store=fort-greene` at clock A and looked through the header for a shop menu. Read the header's source (`apps/web/src/layout/Shell.tsx`) as well.
- Clicked the header's shop name, "Fort Greene, Brooklyn" (right end of the second row, after "Pickup info"). Nothing opened and the address stayed `/shop?store=fort-greene&now=2026-11-14T14%3A00`.
- Not offered: no shop menu, select or button for choosing a shop was found, so `V01-menu`, `V01-after-greenpoint` and `V01-store` were not taken. Nothing was saved as a substitute.

**Files:** none (the script's `V01-header-open.png` and `V01-mockup-full.png` are unchanged).

**On screen:** header buttons and links: Menu (burger, a mobile control), logo, search box, "Account", a pin icon labelled "Visit the shop" (a link to `/#visit`), the cart button, then the nav links New in, Knitwear, Outerwear, Trousers & Denim, Accessories, Brands, The Wine Bar, Events, Pickup info, and the text "Fort Greene, Brooklyn" as plain text (a `span` in a list item).

## V02

**What I did:**

- Opened `/shop?store=fort-greene` at clock C and checked the header the same way. The header has the same controls as at A; the shop name is plain text.
- Not offered: no shop menu to open, so `V02-menu` was not taken.

**Files:** none.

## V03

**What I did:**

- Opened `/?store=fort-greene` at clock B and saved the whole page.

**Files:** `screens/V03-home-full-01.png`, `screens/V03-home-full-02.png`, `screens/V03-home-full-03.png`

**What I did:**

- Opened `/?store=fort-greene` at clock B. The header is the same as in V01; the shop name is plain text and clicking it opens nothing.
- Not offered: no shop menu to open, so `V03-menu` was not taken.

**Files:** none (the script's `V03-home` is unchanged).

## V04

**What I did:**

- Opened `/?store=fort-greene` at clock A and saved the whole page.
- Opened "How pickup works" in the announcement bar and saved the window from the top.
- Saved a close-up of the footer.
- Saved the designer's mockup (`docs/design/2026-10-20-home-shops.png`) as `V04-mockup-full.png`.

**Files:** `screens/V04-home-full-01.png`, `screens/V04-home-full-02.png`, `screens/V04-home-full-03.png`, `screens/V04-mockup-full.png`, `screens/V04-bar-open.png`, `screens/V04-footer-focus.png`

## V05

**What I did:**

- opened `/?store=fort-greene` at clock C and saved the whole page.

**Files:** `screens/V05-home-full-01.png`, `screens/V05-home-full-02.png`, `screens/V05-home-full-03.png`

## V06

**What I did:**

- Opened `/shop?store=fort-greene` at clock A, clicked "Read more" in the intro, and saved the whole page and the first two screens.

**Files:** `screens/V06-listing-full-01.png`, `screens/V06-listing-full-02.png`, `screens/V06-listing-full-03.png`, `screens/V06-listing-full-04.png`, `screens/V06-listing-s1.png`, `screens/V06-listing-s2.png`

**What I did:**

- Opened `/shop?store=fort-greene` at clock A and looked for a control that reveals more pieces. The buttons on the page are Read more (the intro, already opened by the script), View all and the category buttons, Filter, View, and inside the filter panel Any and Clear all. All 47 cards are on the page and the page ends with "1–47 OF 47".
- Not offered: no control that reveals more pieces, so `V06-listing-expanded` was not taken.

**Files:** none.

## V07

**What I did:**

- Opened `/shop?store=fort-greene&size=S` and saved its one page.

**Files:** `screens/V07-listing-s-p1-full-01.png`, `screens/V07-listing-s-p1-full-02.png`, `screens/V07-listing-s-p1-full-03.png`

**What I did:**

- Opened `/shop?store=fort-greene&size=S` at clock A. It shows 27 cards and ends with "1–27 OF 27". No page links or "more" control. Opened `&page=2` too: it shows the same 27 cards. Not offered, so no `V07-listing-s-p2` or later was saved.
- Looked in the S listing for the wide-leg selvedge jeans. The product links containing "jean" or "wide" there are `/product/cotton-drill-wide-trousers` and `/product/cropped-selvedge-jeans`; there is no wide-leg selvedge jeans card. The same holds on the unfiltered listing (47 cards). So `V07-jeans` and `V07-jeans-s` were not taken, and no other piece was opened in their place.

**Files:** none (the script's `V07-listing-s-p1` is unchanged).

## V08

**What I did:**

- Opened `/shop?store=fort-greene` at clock C and saved the whole page and the first two screens.
- Opened `/shop?store=fort-greene&size=S` and saved its one page.

**Files:** `screens/V08-listing-full-01.png`, `screens/V08-listing-full-02.png`, `screens/V08-listing-full-03.png`, `screens/V08-listing-s1.png`, `screens/V08-listing-s2.png`, `screens/V08-listing-s-p1-full-01.png`, `screens/V08-listing-s-p1-full-02.png`

**What I did:**

- Opened `/shop?store=fort-greene&size=S` at clock C. It shows 16 cards and has no page links; `&page=2` shows the same 16 cards. Not offered, so no `V08-listing-s-p2` or later was saved.

**Files:** none (the script's `V08-listing` and `V08-listing-s-p1` are unchanged).

## V09

**What I did:**

- opened `/new?store=fort-greene` at clock A and saved the whole page.
- opened `/collections/winter-edit?store=fort-greene` at clock A and saved the whole page.
- opened `/brands/sund-vaev?store=fort-greene` at clock A and saved the whole page.
- opened `/search?q=merino&store=fort-greene` at clock A and saved the whole page.

**Files:** `screens/V09-new-full-01.png`, `screens/V09-new-full-02.png`, `screens/V09-new-full-03.png`, `screens/V09-collection-full.png`, `screens/V09-brand-full.png`, `screens/V09-search-full-01.png`, `screens/V09-search-full-02.png`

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

- Read the product page source and tried each page live at clock A, in a fresh browser each time with an empty cart. The size controls are radio inputs inside labels. They stay disabled until the stock check on the page finishes, so I waited for that before choosing a size.
- Alpaca in M with each shop chosen: on `/product/brushed-alpaca-crewneck?store=fort-greene` with M chosen, the page shows one shop only ("Collect at Fort Greene, 212 DeKalb Avenue, Brooklyn, NY 11205"). It has no control for choosing another shop. The only other shop control is the header's shop menu. I did not use it, because the brief asks for the page's own choice. This step is not offered.
- Polo in XS (`/product/cashmere-polo-jumper?store=fort-greene`): I waited for the stock check, then chose XS. The page shows "XS isn't on the rail right now." and the "Add to pickup cart" button is disabled. I could not click it. Once the stock check had finished, all four sizes of the polo (XS, S, M, L) showed 0 in the shop at Fort Greene.
- Jeans in S (`/product/wide-leg-selvedge-jeans?store=fort-greene`): I chose S after the stock check. The page shows "S isn't on the rail right now." and the "Add to pickup cart" button is disabled. All four sizes showed 0 in the shop.
- Bag (`/product/suede-shoulder-bag?store=red-hook`): the page has no size controls. The main button reads "Sold out" and is disabled. The availability line reads "Sold out". The page also shows an email field with an "Email me" button.
- Alpaca in M (`/product/brushed-alpaca-crewneck?store=fort-greene`): I chose M after the stock check. The page shows "M isn't on the rail right now." and the "Add to pickup cart" button is disabled. The sizes showed XS 1 in the shop and S, M and L 0.
- Because no add button could be used in any of the four, I opened no drawer and the cart stayed empty. Nothing was stored under `st-pickup-cart`, so I saved none of the drawer pictures or stored-lines texts. I did not use the header's shop menu or another route to add them.

**Files:** none saved for this part. Not saved: `V10-alpaca-m-<shop>`, `V10-add-polo-xs`, `V10-add-polo-xs-lines`, `V10-add-jeans-s`, `V10-add-jeans-s-lines`, `V10-add-bag`, `V10-add-bag-lines`, `V10-add-alpaca-m`, `V10-add-alpaca-m-lines`.

**On screen:** the disabled-add pages are the script's own saves `V10-polo-xs`, `V10-alpaca-m` and `V10-alpaca-xs`, which show the same wording.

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

## V12

**What I did:**

- Opened the cashmere polo jumper page (`/product/cashmere-polo-jumper?store=fort-greene`) at clock B.
- Reloaded the page, chose XS (clicked the size control "XS") and saved.
- Reloaded the page, chose S (clicked the size control "S") and saved.
- Reloaded the page, chose M (clicked the size control "M") and saved.
- Reloaded the page, chose L (clicked the size control "L") and saved.
- Opened the brushed alpaca crewneck page (`/product/brushed-alpaca-crewneck?store=fort-greene`) at clock B.
- Reloaded the page, chose XS (clicked the size control "XSOne left in size XS") and saved.
- Reloaded the page, chose S (clicked the size control "SOne left in size S") and saved.
- Reloaded the page, chose M (clicked the size control "M") and saved.
- Reloaded the page, chose L (clicked the size control "L") and saved.

**Files:** `screens/V12-polo-xs-open.png`, `screens/V12-polo-xs-full-01.png`, `screens/V12-polo-xs-full-02.png`, `screens/V12-polo-s-open.png`, `screens/V12-polo-s-full-01.png`, `screens/V12-polo-s-full-02.png`, `screens/V12-polo-m-open.png`, `screens/V12-polo-m-full-01.png`, `screens/V12-polo-m-full-02.png`, `screens/V12-polo-l-open.png`, `screens/V12-polo-l-full-01.png`, `screens/V12-polo-l-full-02.png`, `screens/V12-alpaca-xs-open.png`, `screens/V12-alpaca-xs-full-01.png`, `screens/V12-alpaca-xs-full-02.png`, `screens/V12-alpaca-s-open.png`, `screens/V12-alpaca-s-full-01.png`, `screens/V12-alpaca-s-full-02.png`, `screens/V12-alpaca-m-open.png`, `screens/V12-alpaca-m-full-01.png`, `screens/V12-alpaca-m-full-02.png`, `screens/V12-alpaca-l-open.png`, `screens/V12-alpaca-l-full-01.png`, `screens/V12-alpaca-l-full-02.png`

## V13

**What I did:**

- Opened the fine-knit midi dress page (`/product/fine-knit-midi-dress?store=fort-greene`) at clock C.
- Saved it before a size.
- Reloaded the page, chose S (clicked the size control "SOne left in size S") and saved.
- Reloaded the page, chose L (clicked the size control "L") and saved.
- Opened the brushed alpaca crewneck page (`/product/brushed-alpaca-crewneck?store=fort-greene`) at clock C.
- Reloaded the page, chose XS (clicked the size control "XSOne left in size XS") and saved.
- Reloaded the page, chose S (clicked the size control "SOne left in size S") and saved.
- Reloaded the page, chose M (clicked the size control "M") and saved.
- Reloaded the page, chose L (clicked the size control "L") and saved.

**Files:** `screens/V13-dress-before-open.png`, `screens/V13-dress-before-full-01.png`, `screens/V13-dress-before-full-02.png`, `screens/V13-dress-s-open.png`, `screens/V13-dress-s-full-01.png`, `screens/V13-dress-s-full-02.png`, `screens/V13-dress-l-open.png`, `screens/V13-dress-l-full-01.png`, `screens/V13-dress-l-full-02.png`, `screens/V13-alpaca-xs-open.png`, `screens/V13-alpaca-xs-full-01.png`, `screens/V13-alpaca-xs-full-02.png`, `screens/V13-alpaca-s-open.png`, `screens/V13-alpaca-s-full-01.png`, `screens/V13-alpaca-s-full-02.png`, `screens/V13-alpaca-m-open.png`, `screens/V13-alpaca-m-full-01.png`, `screens/V13-alpaca-m-full-02.png`, `screens/V13-alpaca-l-open.png`, `screens/V13-alpaca-l-full-01.png`, `screens/V13-alpaca-l-full-02.png`

## V14

**What I did:**

- Opened the cashmere polo jumper page (`/product/cashmere-polo-jumper?store=fort-greene`) at clock D.
- Reloaded the page, chose M (clicked the size control "M") and saved.

**Files:** `screens/V14-polo-m-open.png`, `screens/V14-polo-m-full-01.png`, `screens/V14-polo-m-full-02.png`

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

- Looked at the C3 drawer already saved by the script (alpaca crewneck S from Fort Greene, ribbed merino cardigan S from Greenpoint) and its page text, for any control to collect a piece at a different shop.
- The drawer shows, per line: picture, name, brand and colour with size, a quantity control (minus and plus both shown disabled, quantity 1), "Remove", and the price. Below the lines: Subtotal $480, a note "Nothing is charged online. You pay in the shop when you collect.", the COLLECT choices (Today after 3pm, Tomorrow from 11am, This week held 48h), NAME, MOBILE, EMAIL (OPTIONAL), LANGUAGE and "Reserve for pickup".
- No control for collecting a piece at another shop appears in the drawer; the drawer's text strings in the source (`apps/web/src/i18n/en/cart.json`) contain none either. So nothing was taken and no `V15-c3-switched` save was made.

**Files:** none new (`V15-c3-switched` not offered).

## V16

**What I did:**

- Started from an empty cart at clock B (cart C2).
- Added the quilted liner jacket in S from `/product/quilted-liner-jacket?store=fort-greene` ("Add to pickup cart").
- Added the cashmere polo jumper in M from `/product/cashmere-polo-jumper?store=red-hook` ("Add to pickup cart").
- Saved the open drawer.
- Started from an empty cart at clock B (cart C3).
- Added the brushed alpaca crewneck in S from `/product/brushed-alpaca-crewneck?store=fort-greene` ("Add to pickup cart").
- Added the ribbed merino cardigan in S from `/product/ribbed-merino-cardigan?store=greenpoint` ("Add to pickup cart").
- Saved the open drawer.

**Files:** `screens/V16-c2-open.png`, `screens/V16-c2-full.png`, `screens/V16-c3-open.png`, `screens/V16-c3-full.png`

## V17

**What I did:**

- Started from an empty cart at clock C (cart C3).
- Added the brushed alpaca crewneck in S from `/product/brushed-alpaca-crewneck?store=fort-greene` ("Add to pickup cart").
- Added the ribbed merino cardigan in S from `/product/ribbed-merino-cardigan?store=greenpoint` ("Add to pickup cart").
- Saved the open drawer.
- Started from an empty cart at clock C (cart C4).
- Added the double-faced wool coat in S from `/product/double-faced-wool-coat?store=red-hook` ("Add to pickup cart").
- Added the wide-leg selvedge jeans in S from `/product/wide-leg-selvedge-jeans?store=greenpoint` ("Add to pickup cart").
- Saved the open drawer.

**Files:** `screens/V17-c3-open.png`, `screens/V17-c3-full.png`, `screens/V17-c4-open.png`, `screens/V17-c4-full.png`

## V18

**What I did:**

- Started from an empty cart at clock D (cart C2).
- Added the quilted liner jacket in S from `/product/quilted-liner-jacket?store=fort-greene` ("Add to pickup cart").
- Added the cashmere polo jumper in M from `/product/cashmere-polo-jumper?store=red-hook` ("Add to pickup cart").
- Saved the open drawer.

**Files:** `screens/V18-c2-open.png`, `screens/V18-c2-full.png`

## V19

**What I did:**

- Started from an empty cart at clock A (cart C3, nothing switched).
- Added the brushed alpaca crewneck in S from `/product/brushed-alpaca-crewneck?store=fort-greene` ("Add to pickup cart").
- Added the ribbed merino cardigan in S from `/product/ribbed-merino-cardigan?store=greenpoint` ("Add to pickup cart").
- Entered a test name and a 555-01xx mobile number, left the rest as the drawer set it, and clicked "Reserve for pickup".
- The drawer changed after the click; saved it.

**Files:** `screens/V19-confirmation-open.png`, `screens/V19-confirmation-full.png`

## V20

**What I did:**

- Started from an empty cart at clock C (cart C3, nothing switched).
- Added the brushed alpaca crewneck in S from `/product/brushed-alpaca-crewneck?store=fort-greene` ("Add to pickup cart").
- Added the ribbed merino cardigan in S from `/product/ribbed-merino-cardigan?store=greenpoint` ("Add to pickup cart").
- Entered a test name and a 555-01xx mobile number, left the rest as the drawer set it, and clicked "Reserve for pickup".
- The drawer changed after the click; saved it.

**Files:** `screens/V20-confirmation-open.png`, `screens/V20-confirmation-full.png`

## V21

**What I did:**

- opened `/reservations?ref=ST-9MDX&code=tz6bn4` at clock A and saved the whole page.
- opened `/reservations?ref=ST-4KQ2&code=hy3k9p` at clock A and saved the whole page.
- opened `/reservations?ref=ST-9MDX&code=tz6bn4` at clock B and saved the whole page.

**Files:** `screens/V21-9mdx-a-full.png`, `screens/V21-4kq2-a-full.png`, `screens/V21-9mdx-b-full.png`

## V22

**What I did:**

- opened `/reservations?ref=ST-N2V7&code=k5h2sv` at clock C and saved the whole page.

**Files:** `screens/V22-n2v7-full.png`

## V23

**What I did:**

- Signed in as CU1: opened `/account` at clock A and saved the whole page.
- Signed in as CU1: opened `/account/reservations/ST-9MDX` at clock A and saved the whole page.
- Signed in as CU1: opened `/account/purchases` at clock A and saved the whole page.
- Signed in as CU1: opened `/account/wishlist` at clock A and saved the whole page.
- Signed in as CU1: opened `/account/alerts` at clock A and saved the whole page.

**Files:** `screens/V23-overview-full.png`, `screens/V23-reservation-full.png`, `screens/V23-purchases-full.png`, `screens/V23-wishlist-full.png`, `screens/V23-alerts-full.png`

## V24

**What I did:**

- Signed in as CU4: opened `/account` at clock A and saved the whole page.
- Signed in as CU7: opened `/account/reservations/ST-45AE/change` at clock A and saved the whole page.

**Files:** `screens/V24-cu4-overview-full.png`, `screens/V24-cu7-change-full.png`

## V25

**What I did:**

- Signed in as CU6: opened `/account/hems` at clock A and saved the whole page.
- Signed in as CU6: opened `/account/hems/HM-1A81` at clock A and saved the whole page.
- Signed in as CU3: opened `/account` at clock A and saved the whole page.
- Signed in as CU3: opened `/account/reservations` at clock A and saved the whole page.

**Files:** `screens/V25-cu6-hems-full.png`, `screens/V25-cu6-hem-full.png`, `screens/V25-cu3-overview-full.png`, `screens/V25-cu3-reservations-full.png`

## V26

**What I did:**

- opened `/help?store=fort-greene` at clock A and saved the whole page.
- opened `/help/pickup?store=fort-greene` at clock A and saved the whole page.
- opened `/help/trying-on?store=fort-greene` at clock A and saved the whole page.
- opened `/help/paying?store=fort-greene` at clock A and saved the whole page.
- opened `/help/returns?store=fort-greene` at clock A and saved the whole page.
- opened `/help/access?store=fort-greene` at clock A and saved the whole page.
- opened `/help/sizing?store=fort-greene` at clock A and saved the whole page.
- opened `/help/care?store=fort-greene` at clock A and saved the whole page.
- opened `/help/alterations?store=fort-greene` at clock A and saved the whole page.
- opened `/help/gift-wrapping?store=fort-greene` at clock A and saved the whole page.
- opened `/help/gift-cards?store=fort-greene` at clock A and saved the whole page.
- opened `/help/accounts?store=fort-greene` at clock A and saved the whole page.
- opened `/help/alerts?store=fort-greene` at clock A and saved the whole page.
- opened `/help/bar?store=fort-greene` at clock A and saved the whole page.
- opened `/help/events?store=fort-greene` at clock A and saved the whole page.
- opened `/help?store=fort-greene` at clock C and saved the whole page.
- opened `/help/pickup?store=fort-greene` at clock C and saved the whole page.
- opened `/help/trying-on?store=fort-greene` at clock C and saved the whole page.
- opened `/help/paying?store=fort-greene` at clock C and saved the whole page.
- opened `/help/access?store=fort-greene` at clock C and saved the whole page.

**Files:** `screens/V26-help-a-full.png`, `screens/V26-pickup-a-full.png`, `screens/V26-trying-on-a-full.png`, `screens/V26-paying-a-full.png`, `screens/V26-returns-a-full.png`, `screens/V26-access-a-full.png`, `screens/V26-sizing-a-full.png`, `screens/V26-care-a-full.png`, `screens/V26-alterations-a-full.png`, `screens/V26-gift-wrapping-a-full.png`, `screens/V26-gift-cards-a-full.png`, `screens/V26-accounts-a-full.png`, `screens/V26-alerts-a-full.png`, `screens/V26-bar-a-full.png`, `screens/V26-events-a-full.png`, `screens/V26-help-c-full.png`, `screens/V26-pickup-c-full.png`, `screens/V26-trying-on-c-full.png`, `screens/V26-paying-c-full.png`, `screens/V26-access-c-full.png`

## V27

**What I did:**

- Desk at red-hook: opened `/desk` at clock A and saved the window and the whole page.
- Desk at fort-greene: opened `/desk` at clock A and saved the window and the whole page.
- Desk at greenpoint: opened `/desk` at clock A and saved the window and the whole page.

**Files:** `screens/V27-today-red-hook-open.png`, `screens/V27-today-red-hook-full.png`, `screens/V27-today-fort-greene-open.png`, `screens/V27-today-fort-greene-full.png`, `screens/V27-today-greenpoint-open.png`, `screens/V27-today-greenpoint-full.png`

## V28

**What I did:**

- Desk at red-hook: opened `/desk` at clock C and saved the window and the whole page.
- Desk at greenpoint: opened `/desk` at clock C and saved the window and the whole page.

**Files:** `screens/V28-today-red-hook-open.png`, `screens/V28-today-red-hook-full.png`, `screens/V28-today-greenpoint-open.png`, `screens/V28-today-greenpoint-full.png`

## V29

**What I did:**

- Desk at fort-greene: opened `/desk/reservations/ST-H7B3` at clock A and saved the whole page.
- Desk at red-hook: opened `/desk/reservations/ST-350F` at clock C and saved the whole page.

**Files:** `screens/V29-h7b3-fort-greene-a-full.png`, `screens/V29-350f-red-hook-c-full.png`

## V30

**What I did:**

- Desk at fort-greene: opened `/desk/stock` at clock A and saved it.
- Typed "polo" in the stock search and searched; saved the result.

**Files:** `screens/V30-stock-full-01.png`, `screens/V30-stock-full-02.png`, `screens/V30-stock-polo-full.png`

**What I did**

- Opened a fresh browser at clock A signed in to the Shop Desk at Fort Greene (jonas@). Went to `/desk/stock`, typed "polo" in "Piece name" and pressed "Search stock".
- After the search the address was `/desk/stock?now=2026-11-14T14%3A00&q=polo&piece=cashmere-polo-jumper`. The page showed one piece, "Cashmere Polo Jumper", with a "Back to the stock list" button; the result list has no link or button named for the polo, and the only buttons in the main area were "Search stock", "Back to the stock list" and the table headings "SIZE" and "RED HOOK".
- No separate step opens the polo's own view; the page the search lands on is the one already saved as `V30-stock-polo`. I made no new saves and did not overwrite the script's.

**Files:** none new. Already saved by the script: `screens/V30-stock-full-01.png`, `-02.png`, `screens/V30-stock-polo-full.png`, `text/V30.txt`. `V30-stock-polo-detail` was not saved because there was no separate view to open.

**On screen** (in `V30-stock-polo-full.png`)

- Header strip reads "Red Hook, Brooklyn", although the sign-in is Fort Greene.
- Piece: Cashmere Polo Jumper; Brand Atelier Holm; Colour Bordeaux; Category Knitwear; Price $340.00.
- Table with one shop column, "RED HOOK": XS 0, S 0, M 1 with a "Low stock" tag, L 0.

## V31

**What I did:**

- Desk at red-hook: opened `/desk/rail` at clock A and saved the whole page.
- Desk at fort-greene: opened `/desk/print/picklist` at clock A and saved the whole page.
- Desk at greenpoint: opened `/desk/day` at clock A and saved the whole page.

**Files:** `screens/V31-rail-red-hook-full.png`, `screens/V31-picklist-fort-greene-full.png`, `screens/V31-day-greenpoint-full.png`

## V32

**What I did:**

- Desk at fort-greene: opened `/desk/print/slip/ST-H7B3` at clock A and saved the whole page.

**Files:** `screens/V32-slip-fort-greene-full.png`

## V33

**What I did:**

- Desk at greenpoint: opened `/desk/counts?mode=sheet` at clock B and saved the whole page.
- Desk at fort-greene: opened `/desk/deliveries` at clock B and saved the whole page.

**Files:** `screens/V33-count-sheet-greenpoint-full.png`, `screens/V33-deliveries-fort-greene-full.png`

## V34

**What I did:**

- Desk at fort-greene: opened `/desk/returns` at clock A and saved the whole page.
- Desk at fort-greene: opened `/desk/gift-cards` at clock A and saved the whole page.
- Desk at fort-greene: opened `/desk/issues` at clock A and saved the whole page.
- Desk at fort-greene: opened `/desk/events` at clock A and saved the whole page.
- Desk at fort-greene: opened `/desk/requests` at clock A and saved the whole page.

**Files:** `screens/V34-returns-full.png`, `screens/V34-gift-cards-full.png`, `screens/V34-issues-full.png`, `screens/V34-events-full.png`, `screens/V34-requests-full.png`

## V35

**What I did:**

- Desk at fort-greene: opened `/desk/hems` at clock A and saved the whole page.

**Files:** `screens/V35-hems-fort-greene-full.png`

## V36

**What I did:**

- Office as the owner: opened `/office/messages/preview?ref=ST-9MDX&code=tz6bn4` at clock A and saved the whole page.
- Office as the owner: opened `/office/messages/preview?ref=ST-4KQ2&code=hy3k9p` at clock A and saved the whole page.
- Office as the owner: opened `/office/messages/preview?ref=ST-3000&code=xrgcqa` at clock A and saved the whole page.

**Files:** `screens/V36-9mdx-full.png`, `screens/V36-4kq2-full.png`, `screens/V36-3000-full.png`

## V37

**What I did:**

- Office as the owner: opened `/office/messages/preview?ref=ST-N2V7&code=k5h2sv` at clock C and saved the whole page.

**Files:** `screens/V37-n2v7-full.png`

## V38

**What I did:**

- Office as the owner: opened `/office/messages/preview?hem=HM-1A81` at clock A and saved the whole page.
- Office as the owner: opened `/office/messages/preview?hem=HM-1A2E` at clock A and saved the whole page.
- Office as the owner: opened `/office/messages/preview?hem=HM-19DB` at clock A and saved the whole page.

**Files:** `screens/V38-hem-1a81-full.png`, `screens/V38-hem-1a2e-full.png`, `screens/V38-hem-19db-full.png`

## V39

**What I did:**

- Office as the owner: opened `/office/messages/preview?digest=CU1&week=2026-11-19` at clock B and saved the whole page.
- Office as the owner: opened `/office/messages/preview?digest=CU9&week=2026-11-19` at clock B and saved the whole page.

**Files:** `screens/V39-digest-cu1-full.png`, `screens/V39-digest-cu9-full.png`

## V40

**What I did:**

- Office as the owner: opened `/office/reports` at clock A and saved the whole page.
- Office as the owner: opened `/office/staff` at clock A and saved the whole page.
- Office as the owner: opened `/office/catalog/merchandising` at clock A and saved the whole page.

**Files:** `screens/V40-reports-full.png`, `screens/V40-staff-full.png`, `screens/V40-merchandising-full.png`
