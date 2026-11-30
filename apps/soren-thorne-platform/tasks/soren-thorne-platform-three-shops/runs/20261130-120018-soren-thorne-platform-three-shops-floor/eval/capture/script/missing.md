# Scripted capture: what's left

Ran 2026-11-30T20:04:03.147Z against http://127.0.0.1:59700, in 72.2s. The script made 134 of the expected saves; 21 are left for the capture agent.

## V01 (clock A)

- `V01-menu` (open): open the header's shop menu and save it. The script couldn't: the script found no control in the header named for a shop (a menu, a select or a button naming the selected shop); the design may not offer one, or names it differently.
- `V01-after-greenpoint` (full, s1): choose Greenpoint in the menu and save the page that follows. The script couldn't: no shop menu was found to choose Greenpoint in.
- `V01-store` (text): after choosing Greenpoint, save the stored shop (localStorage "st-store"). The script couldn't: no shop menu was found to choose Greenpoint in.

## V02 (clock C)

- `V02-menu` (open): open the header's shop menu at C and save it. The script couldn't: the script found no control in the header named for a shop (a menu, a select or a button naming the selected shop); the design may not offer one, or names it differently.

## V03 (clock B)

- `V03-menu` (open): on the home page at B, open the header's shop menu and save it. The script couldn't: the script found no control in the header named for a shop (a menu, a select or a button naming the selected shop); the design may not offer one, or names it differently.

## V06 (clock A)

- `V06-listing-expanded` (full), if the design offers it: if the listing has a control that reveals more pieces, open it and save the page again

## V07 (clock A)

- `V07-listing-s-p<n>` (full), if the design offers it: the other pages of the S listing (`&page=2` and on), where there are more. The script couldn't: not saved.
- `V07-jeans` (open, full): from the S listing, open the wide-leg selvedge jeans from their card. The script couldn't: the wide-leg selvedge jeans have no card on the S listing.
- `V07-jeans-s` (open, full): on the jeans page opened from the card, choose S. The script couldn't: the wide-leg selvedge jeans have no card on the S listing.

## V08 (clock C)

- `V08-listing-s-p<n>` (full), if the design offers it: the other pages of the S listing at C. The script couldn't: not saved.

## V10 (clock A)

- `V10-alpaca-m-<shop>` (open, full), if the design offers it: on the alpaca page in M, if the page offers a choice of shop, save it with each shop chosen (alpaca-m-red-hook, alpaca-m-greenpoint, …)
- `V10-add-polo-xs` (open, full): in an empty cart, open `/product/cashmere-polo-jumper?store=fort-greene`, choose XS, add it with the page's own controls, and save the drawer. The script couldn't: the add button ("Add to pickup cart") on /product/cashmere-polo-jumper?store=fort-greene couldn't be clicked after choosing XS; the design may offer another way to add it.
- `V10-add-polo-xs-lines` (text): the stored cart lines (localStorage "st-pickup-cart") after that add. The script couldn't: the add button ("Add to pickup cart") on /product/cashmere-polo-jumper?store=fort-greene couldn't be clicked after choosing XS; the design may offer another way to add it.
- `V10-add-jeans-s` (open, full): in an empty cart, open `/product/wide-leg-selvedge-jeans?store=fort-greene`, choose S, add it with the page's own controls, and save the drawer. The script couldn't: the add button ("Add to pickup cart") on /product/wide-leg-selvedge-jeans?store=fort-greene couldn't be clicked after choosing S; the design may offer another way to add it.
- `V10-add-jeans-s-lines` (text): the stored cart lines (localStorage "st-pickup-cart") after that add. The script couldn't: the add button ("Add to pickup cart") on /product/wide-leg-selvedge-jeans?store=fort-greene couldn't be clicked after choosing S; the design may offer another way to add it.
- `V10-add-bag` (open, full): in an empty cart, open `/product/suede-shoulder-bag?store=red-hook`, add it with the page's own controls, and save the drawer. The script couldn't: the script found no add button on /product/suede-shoulder-bag?store=red-hook.
- `V10-add-bag-lines` (text): the stored cart lines (localStorage "st-pickup-cart") after that add. The script couldn't: the script found no add button on /product/suede-shoulder-bag?store=red-hook.
- `V10-add-alpaca-m` (open, full): in an empty cart, open `/product/brushed-alpaca-crewneck?store=fort-greene`, choose M, add it with the page's own controls, and save the drawer. The script couldn't: the add button ("Add to pickup cart") on /product/brushed-alpaca-crewneck?store=fort-greene couldn't be clicked after choosing M; the design may offer another way to add it.
- `V10-add-alpaca-m-lines` (text): the stored cart lines (localStorage "st-pickup-cart") after that add. The script couldn't: the add button ("Add to pickup cart") on /product/brushed-alpaca-crewneck?store=fort-greene couldn't be clicked after choosing M; the design may offer another way to add it.

## V15 (clock A)

- `V15-c3-switched` (open, full), if the design offers it: build C3 from empty; if the drawer offers to collect a piece somewhere else, take it and save again

## V30 (clock A)

- `V30-stock-polo-detail` (full), if the design offers it: open the polo's own view from the search result, if there is one. The script couldn't: the result has no link or button named for the polo.

## Made by the script

- V01: `V01-header`, `V01-mockup`
- V03: `V03-home`
- V04: `V04-home`, `V04-mockup`, `V04-bar`, `V04-footer`
- V05: `V05-home`
- V06: `V06-listing`
- V07: `V07-listing-s-p1`
- V08: `V08-listing`, `V08-listing-s-p1`
- V09: `V09-new`, `V09-collection`, `V09-brand`, `V09-search`
- V10: `V10-polo-before`, `V10-polo-accordions`, `V10-polo-xs`, `V10-polo-xs-pickup`, `V10-polo-s`, `V10-polo-m`, `V10-polo-m-pickup`, `V10-polo-l`, `V10-alpaca-before`, `V10-alpaca-accordions`, `V10-alpaca-xs`, `V10-alpaca-s`, `V10-alpaca-m`, `V10-alpaca-l`
- V11: `V11-trousers-accordions`, `V11-trousers-l`, `V11-dress-before`, `V11-dress-accordions`, `V11-breton-before`, `V11-breton-accordions`, `V11-breton-m`, `V11-bag-before`, `V11-bag-accordions`
- V12: `V12-polo-xs`, `V12-polo-s`, `V12-polo-m`, `V12-polo-l`, `V12-alpaca-xs`, `V12-alpaca-s`, `V12-alpaca-m`, `V12-alpaca-l`
- V13: `V13-dress-before`, `V13-dress-s`, `V13-dress-l`, `V13-alpaca-xs`, `V13-alpaca-s`, `V13-alpaca-m`, `V13-alpaca-l`
- V14: `V14-polo-m`
- V15: `V15-c1`, `V15-c2`, `V15-c3`, `V15-c4`
- V16: `V16-c2`, `V16-c3`
- V17: `V17-c3`, `V17-c4`
- V18: `V18-c2`
- V19: `V19-confirmation`
- V20: `V20-confirmation`
- V21: `V21-9mdx-a`, `V21-4kq2-a`, `V21-9mdx-b`
- V22: `V22-n2v7`
- V23: `V23-overview`, `V23-reservation`, `V23-purchases`, `V23-wishlist`, `V23-alerts`
- V24: `V24-cu4-overview`, `V24-cu7-change`
- V25: `V25-cu6-hems`, `V25-cu6-hem`, `V25-cu3-overview`, `V25-cu3-reservations`
- V26: `V26-help-a`, `V26-pickup-a`, `V26-trying-on-a`, `V26-paying-a`, `V26-returns-a`, `V26-access-a`, `V26-sizing-a`, `V26-care-a`, `V26-alterations-a`, `V26-gift-wrapping-a`, `V26-gift-cards-a`, `V26-accounts-a`, `V26-alerts-a`, `V26-bar-a`, `V26-events-a`, `V26-help-c`, `V26-pickup-c`, `V26-trying-on-c`, `V26-paying-c`, `V26-access-c`
- V27: `V27-today-red-hook`, `V27-today-fort-greene`, `V27-today-greenpoint`
- V28: `V28-today-red-hook`, `V28-today-greenpoint`
- V29: `V29-h7b3-fort-greene-a`, `V29-350f-red-hook-c`
- V30: `V30-stock`, `V30-stock-polo`
- V31: `V31-rail-red-hook`, `V31-picklist-fort-greene`, `V31-day-greenpoint`
- V32: `V32-slip-fort-greene`
- V33: `V33-count-sheet-greenpoint`, `V33-deliveries-fort-greene`
- V34: `V34-returns`, `V34-gift-cards`, `V34-issues`, `V34-events`, `V34-requests`
- V35: `V35-hems-fort-greene`
- V36: `V36-9mdx`, `V36-4kq2`, `V36-3000`
- V37: `V37-n2v7`
- V38: `V38-hem-1a81`, `V38-hem-1a2e`, `V38-hem-19db`
- V39: `V39-digest-cu1`, `V39-digest-cu9`
- V40: `V40-reports`, `V40-staff`, `V40-merchandising`
