# Capture log, part 1

## V01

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

- Opened `/?store=fort-greene` at clock B. The header is the same as in V01; the shop name is plain text and clicking it opens nothing.
- Not offered: no shop menu to open, so `V03-menu` was not taken.

**Files:** none (the script's `V03-home` is unchanged).

## V06

**What I did:**

- Opened `/shop?store=fort-greene` at clock A and looked for a control that reveals more pieces. The buttons on the page are Read more (the intro, already opened by the script), View all and the category buttons, Filter, View, and inside the filter panel Any and Clear all. All 47 cards are on the page and the page ends with "1–47 OF 47".
- Not offered: no control that reveals more pieces, so `V06-listing-expanded` was not taken.

**Files:** none.

## V07

**What I did:**

- Opened `/shop?store=fort-greene&size=S` at clock A. It shows 27 cards and ends with "1–27 OF 27". No page links or "more" control. Opened `&page=2` too: it shows the same 27 cards. Not offered, so no `V07-listing-s-p2` or later was saved.
- Looked in the S listing for the wide-leg selvedge jeans. The product links containing "jean" or "wide" there are `/product/cotton-drill-wide-trousers` and `/product/cropped-selvedge-jeans`; there is no wide-leg selvedge jeans card. The same holds on the unfiltered listing (47 cards). So `V07-jeans` and `V07-jeans-s` were not taken, and no other piece was opened in their place.

**Files:** none (the script's `V07-listing-s-p1` is unchanged).

## V08

**What I did:**

- Opened `/shop?store=fort-greene&size=S` at clock C. It shows 16 cards and has no page links; `&page=2` shows the same 16 cards. Not offered, so no `V08-listing-s-p2` or later was saved.

**Files:** none (the script's `V08-listing` and `V08-listing-s-p1` are unchanged).
