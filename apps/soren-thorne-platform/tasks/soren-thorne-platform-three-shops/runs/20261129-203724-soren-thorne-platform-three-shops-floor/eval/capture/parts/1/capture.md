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
