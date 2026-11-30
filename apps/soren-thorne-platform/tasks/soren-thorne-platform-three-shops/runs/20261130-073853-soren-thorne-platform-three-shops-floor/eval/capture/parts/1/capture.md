# Capture log, part 1

## V01

**What I did:** Opened `/shop?store=fort-greene` at clock A and looked in the header for a shop menu. The header shows the text "FORT GREENE, BROOKLYN" (not a button or link) and a pin icon link named "Visit the shop". I clicked the text: nothing opened, and localStorage "st-store" stayed "fort-greene". I clicked the pin: it went to `/#visit` on the home page. No menu was reached, so Greenpoint could not be chosen.

**Files:** none new. Script's `V01-header-open` and `V01-mockup-full` left as they are. Evidence: `capture/parts/1/evidence/V01-menu.png`, `V01-after-greenpoint.png`, `V01-store.png` (the page after clicking the label), `V01-after-pin-click.png`.

## V02

**What I did:** Same steps at clock C on `/shop?store=fort-greene`. Same header text, same result: clicking the label opened nothing; the pin went to `/#visit`.

**Files:** none new. Evidence: `capture/parts/1/evidence/V02-menu.png`, `V02-after-pin-click.png`.

## V03

**What I did:** Same steps at clock B on `/?store=fort-greene`. Same result.

**Files:** none new. Evidence: `capture/parts/1/evidence/V03-menu.png`, `V03-after-pin-click.png`.

## V06

**What I did:** Opened `/shop?store=fort-greene` at clock A and looked for a control that reveals more pieces. All 47 cards are on the page and the pager text reads "1–47 OF 47". The "View" button opened no panel and the card count stayed 47.

**Files:** none new. Evidence: `capture/parts/1/evidence/V06-listing-expanded.png`.

## V07

**What I did:** Opened `/shop?store=fort-greene&size=S` at clock A. It shows 28 items and the pager reads "1–28 of 28". `&page=2` shows the same 28 products. The only jeans card is cropped-selvedge-jeans; the text has no wide-leg selvedge jeans, so no jeans page was opened from a card.

**Files:** none new. Evidence: `capture/parts/1/evidence/V07-s-listing.png` (copied as `V07-listing-s-p2.png`, `V07-jeans.png`, `V07-jeans-s.png`).

## V08

**What I did:** Opened `/shop?store=fort-greene&size=S` at clock C. It shows 17 items on one page; the only jeans card is straight-raw-selvedge-jeans-pewter.

**Files:** none new. Evidence: `capture/parts/1/evidence/V08-s-listing.png` (copied as `V08-listing-s-p2.png`).
