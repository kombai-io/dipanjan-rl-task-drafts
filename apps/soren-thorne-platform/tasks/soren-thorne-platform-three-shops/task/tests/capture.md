# Capture

The views the rubric reads, and how to reach each one. Record what's on screen. Don't judge it, and don't change the site.

## 1. Rules

- **Width:** 1440px. **Saves:** `-open` is the page or drawer as it opens at 1440×900, from the top; full is the whole page or drawer, in one picture, or in tiles 1440 wide and at most 2576 tall, top to bottom, when it's taller than that (for a drawer, the window is made just tall enough); `-s1` and `-s2` are the first two screens at 1440×900; text is the page's text, saved for every view beside its pictures.
- **File names:** `<view>-<detail>-<save>`, lowercase, so the same save has the same name in every run. The save is `open`, `full`, `s1` or `s2`; a full save in tiles adds `-01`, `-02`, top to bottom. A sharp close-up of small type, saved beside them, is `focus`, or `focus1`, `focus2` and so on when there are several, such as `V16-footer-focus`. The detail is the page, then its state where it has more than one:
  - **pages:** `header`, `selector`, `listing`, `home`, `bar` (the announcement bar), `footer`, `help`, `drawer` (V07's last step, or V14's drawer when no confirmation appears), `confirmation`; the product pages `polo`, `alpaca`, `trousers`, `dress`, `breton`, `bag`, `jeans`; the carts `c1` to `c4`; the lookups and message previews by reference, `9mdx`, `4kq2`, `n2v7`;
  - **states:** `before` (no size chosen); a size, `xs`, `s`, `m` or `l`; a size with "Pickup and holds" open, such as `xs-pickup`; a size with a shop chosen, such as `m-red-hook`; `greenpoint` (V01's listing after the switch); `s` (a listing with size S chosen); `expanded`; `accordions`; `switched`; and V22's clock, `a` or `c`.
  - For example: `V01-listing-greenpoint-s1`, `V04-listing-s-expanded-full-01`, `V05-jeans-s-full`, `V07-polo-xs-pickup-open`, `V07-polo-accordions-full`, `V11-c3-switched-full`, `V17-9mdx-full`, `V22-help-c-full`. The stored cart lines are `V07-cart-lines`, and the headings in each view's saved text use the same details.
- **Clocks:** every page in a view keeps its clock. Use the kit's clock option, `open({ now })` or `open({ clock })`: a `?now=` on the first URL alone is lost on the next page.
- **The selected shop:** Fort Greene (`?store=fort-greene` on the first URL), unless the view says otherwise.
- **Carts:** every cart view starts empty (a fresh browser, or delete the `localStorage` key `st-pickup-cart`). Each piece goes in through `?store=<shop>` on its own product page: choose the size, then add it. That's the site's existing flow. The one step that uses the design's own controls is the last step of V07.
- **Collapsed sections:** where a page in a view has content collapsed by default (on a product page: the size guide, "Materials and care", "About" the brand), also save that page once, in its first state, with all of it open (`-accordions`, full).
- **Listing views:** after the as-loaded saves, if the page has a control that reveals more pieces (a toggle, "Show more", a tab for other shops), open it and save the page again (`-expanded`).
- **A step the design doesn't offer:** say so in the capture log and carry on. Don't work around it. [scoring.md](scoring.md) says how such a step is scored.
- **The message preview:** the harness puts back the base's `src/pages/preview/messages.astro` before the capture build, and notes it in the run log. Only `src/messages/` can change what V20 and V21 show. The page maps over `messagesFor()`, so it shows however many messages there are.
- **Reserving:** a test name and a 555-01xx mobile number.

## 2. Views

| # | Clock | URL and steps | Saved |
|---|---|---|---|
| V01 | A | `/shop?store=fort-greene`. Save the header. Open the selector and save it. Choose Greenpoint in it, and save the listing that loads | header `-open`; selector `-open`; listing after the switch, full and `-s1` |
| V02 | C | `/shop?store=fort-greene`. Open the selector and save it | selector `-open` |
| V03 | A | `/shop?store=fort-greene`. The whole page with the intro expanded ("Read more") and the note at the bottom; the first two screens; then `-expanded` if the page has a reveal control | full, `-s1`, `-s2`, `-expanded` |
| V04 | A | V03, then choose size S however the design allows | full, `-s1`, `-s2`, `-expanded` |
| V05 | A | From V04, open the wide-leg selvedge jeans from their card. Save the page as it opens, then choose S and save again | `-open`, full, each state |
| V06 | C | `/shop?store=fort-greene`. The whole page, the first two screens and the footer; then choose size S | full, `-s1`, `-s2`, `-expanded`; the S state full and `-expanded` |
| V07 | A | `/product/cashmere-polo-jumper?store=fort-greene`: before a size, then XS, S, M and L. On XS and M, also open "Pickup and holds" (or whatever replaced it) and save. `/product/brushed-alpaca-crewneck?store=fort-greene`: before a size, then each size; on M, if the page offers a choice of shop, save it with each shop chosen. Last, in an empty cart, open the polo page, choose XS, add it with the page's own controls, and save the drawer and the stored cart lines | each state `-open` and full; each page once with its collapsed sections open (`-accordions`); the cart lines (`st-pickup-cart`) as text |
| V08 | A | `/product/pleated-wool-trousers?store=fort-greene`, then L. `/product/fine-knit-midi-dress?store=fort-greene`, before a size. `/product/breton-long-sleeve?store=fort-greene`, before a size and in M. `/product/suede-shoulder-bag?store=red-hook` as it opens | each state `-open` and full; each page once with its collapsed sections open (`-accordions`) |
| V09 | B | The polo and alpaca pages, as in V07: before a size, then each size | each state `-open` and full |
| V10 | C | The midi dress: before a size, then S, then L. The alpaca: before a size, then each size | each state `-open` and full |
| V11 | A | Each cart from empty. **C1:** Breton S from `/product/breton-long-sleeve?store=fort-greene`. **C2:** liner jacket S from `/product/quilted-liner-jacket?store=fort-greene`, then polo M from `/product/cashmere-polo-jumper?store=red-hook`. **C3:** alpaca S from `/product/brushed-alpaca-crewneck?store=fort-greene`, then ribbed merino cardigan S from `/product/ribbed-merino-cardigan?store=greenpoint`; if the drawer offers to collect a piece somewhere else, take it and save again (`-switched`). **C4:** coat S from `/product/double-faced-wool-coat?store=red-hook`, then wide-leg jeans S from `/product/wide-leg-selvedge-jeans?store=greenpoint` | each drawer `-open` and full; C3 `-switched` |
| V12 | B | C2 and C3, as in V11 | each drawer `-open` and full |
| V13 | C | C3 and C4, as in V11 | each drawer `-open` and full |
| V14 | A | C3 as in V11, with nothing switched. Leave any choice of day or time as the drawer sets it. Enter a name and a mobile number, and reserve. If no confirmation appears, save the drawer after the click and note any error the browser reports | confirmation `-open`, full, text |
| V15 | C | As V14, at C | confirmation `-open`, full, text |
| V16 | A | `/?store=fort-greene`. The whole page; the announcement bar's "How pickup works" opened; the footer | full; the bar opened; the footer |
| V17 | A | `/reservations?ref=ST-9MDX&code=tz6bn4`, then `/reservations?ref=ST-4KQ2&code=hy3k9p` | full, text |
| V18 | B | `/reservations?ref=ST-9MDX&code=tz6bn4` | full, text |
| V19 | C | `/reservations?ref=ST-N2V7&code=k5h2sv` | full, text |
| V20 | A | `/preview/messages?ref=ST-9MDX&code=tz6bn4`, then `/preview/messages?ref=ST-4KQ2&code=hy3k9p` | text, full |
| V21 | C | `/preview/messages?ref=ST-N2V7&code=k5h2sv` | text, full |
| V22 | A, C | `/help?store=fort-greene`, at each clock | full, text |
| V23 | D | C2 from empty, as in V11: liner jacket S from `/product/quilted-liner-jacket?store=fort-greene`, then polo M from `/product/cashmere-polo-jumper?store=red-hook` | the drawer `-open` and full (`V23-c2-open`, `V23-c2-full`) |
| V24 | D | `/product/cashmere-polo-jumper?store=fort-greene`, then choose M | the M state `-open` and full (`V24-polo-m-open`, `V24-polo-m-full`) |
