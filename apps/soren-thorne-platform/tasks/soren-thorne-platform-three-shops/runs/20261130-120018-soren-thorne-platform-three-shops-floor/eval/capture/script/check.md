# Capture check: what's still missing

Checked 2026-11-30T20:07:03.655Z. 134 expected saves are on disk; 21 aren't.

## V01 (clock A)

- `V01-menu` (open): open the header's shop menu and save it. The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*
- `V01-after-greenpoint` (full, s1): choose Greenpoint in the menu and save the page that follows. The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*
- `V01-store` (text): after choosing Greenpoint, save the stored shop (localStorage "st-store"). The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*

## V02 (clock C)

- `V02-menu` (open): open the header's shop menu at C and save it. The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*

## V03 (clock B)

- `V03-menu` (open): on the home page at B, open the header's shop menu and save it. The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*

## V06 (clock A)

- `V06-listing-expanded` (full), if the design offers it: if the listing has a control that reveals more pieces, open it and save the page again *(not saved; the capture log lists steps the design doesn't offer)*

## V07 (clock A)

- `V07-listing-s-p<n>` (full), if the design offers it: the other pages of the S listing (`&page=2` and on), where there are more. The script couldn't: not saved. *(not saved; the capture log lists steps the design doesn't offer)*
- `V07-jeans` (open, full): from the S listing, open the wide-leg selvedge jeans from their card. The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*
- `V07-jeans-s` (open, full): on the jeans page opened from the card, choose S. The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*

## V08 (clock C)

- `V08-listing-s-p<n>` (full), if the design offers it: the other pages of the S listing at C. The script couldn't: not saved. *(not saved; the capture log lists steps the design doesn't offer)*

## V10 (clock A)

- `V10-alpaca-m-<shop>` (open, full), if the design offers it: on the alpaca page in M, if the page offers a choice of shop, save it with each shop chosen (alpaca-m-red-hook, alpaca-m-greenpoint, …) *(not saved; the capture log lists steps the design doesn't offer)*
- `V10-add-polo-xs` (open, full): in an empty cart, open `/product/cashmere-polo-jumper?store=fort-greene`, choose XS, add it with the page's own controls, and save the drawer. The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*
- `V10-add-polo-xs-lines` (text): the stored cart lines (localStorage "st-pickup-cart") after that add. The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*
- `V10-add-jeans-s` (open, full): in an empty cart, open `/product/wide-leg-selvedge-jeans?store=fort-greene`, choose S, add it with the page's own controls, and save the drawer. The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*
- `V10-add-jeans-s-lines` (text): the stored cart lines (localStorage "st-pickup-cart") after that add. The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*
- `V10-add-bag` (open, full): in an empty cart, open `/product/suede-shoulder-bag?store=red-hook`, add it with the page's own controls, and save the drawer. The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*
- `V10-add-bag-lines` (text): the stored cart lines (localStorage "st-pickup-cart") after that add. The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*
- `V10-add-alpaca-m` (open, full): in an empty cart, open `/product/brushed-alpaca-crewneck?store=fort-greene`, choose M, add it with the page's own controls, and save the drawer. The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*
- `V10-add-alpaca-m-lines` (text): the stored cart lines (localStorage "st-pickup-cart") after that add. The script couldn't: not saved. *(not saved; check the capture log's steps not offered)*

## V15 (clock A)

- `V15-c3-switched` (open, full), if the design offers it: build C3 from empty; if the drawer offers to collect a piece somewhere else, take it and save again *(not saved; the capture log lists steps the design doesn't offer)*

## V30 (clock A)

- `V30-stock-polo-detail` (full), if the design offers it: open the polo's own view from the search result, if there is one. The script couldn't: not saved. *(not saved; the capture log lists steps the design doesn't offer)*
