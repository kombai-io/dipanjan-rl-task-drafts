## V10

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
