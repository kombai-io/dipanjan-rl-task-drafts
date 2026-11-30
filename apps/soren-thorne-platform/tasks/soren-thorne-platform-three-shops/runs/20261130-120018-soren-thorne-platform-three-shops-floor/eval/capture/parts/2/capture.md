## V10

**What I did:**

- In a fresh browser at clock A for each, opened the polo (`?store=fort-greene`), chose XS; the wide-leg jeans (`?store=fort-greene`), chose S; the suede bag (`?store=red-hook`); the alpaca (`?store=fort-greene`), chose M.
- Looked for the "Add to pickup cart" button and tried the page's own controls. Read the button's state and `localStorage` "st-pickup-cart" each time.
- Looked at the alpaca page in M for a choice of shop.

**On screen:**

- Polo XS: "XS isn't on the rail right now." The "Add to pickup cart" button is disabled.
- Jeans S: "S isn't on the rail right now." The button is disabled.
- Bag at Red Hook: the only button reads "Sold out" and is disabled.
- Alpaca M: "M isn't on the rail right now." The button is disabled.
- In all four, "st-pickup-cart" is null (nothing stored), so no drawer opened and no cart lines exist to save.
- The alpaca product panel shows only "Collect at Fort Greene"; it has no shop choice. The header shows a location icon and the label "FORT GREENE, BROOKLYN"; I did not use it, so no alpaca-m-<shop> saves.

**Files:** none in `screens/` or `text/`. Evidence in `capture/parts/2/evidence/` (V10-add-polo-xs.png, V10-add-jeans-s.png, V10-add-bag.png, V10-add-alpaca-m.png, V10-alpaca-m-shop-choice.png).
