## V10

**What I did**

- Did not redo the script's saves (polo-before to polo-l, alpaca-before to alpaca-l).
- Alpaca page in M at Fort Greene: looked for a choice of shop on the page. The page shows one block, "Collect at Fort Greene", with the address and hours. The header has a pin ("Visit the shop") that links to /#visit. No shop choice found, so no alpaca-m-<shop> saves.
- For each of the polo (XS), the wide-leg jeans (S), the suede bag (red-hook) and the alpaca (M), in a fresh browser at clock A with an empty cart, opened the page, chose the size where there is one, and looked at the add control.
  - Polo, Fort Greene: all four sizes carry data-stock 0. After XS, the page reads "XS isn't on the rail right now." and "Add to pickup cart" is disabled.
  - Jeans, Fort Greene: all four sizes carry data-stock 0. After S, "Add to pickup cart" is disabled.
  - Bag, Red Hook: the page shows "Sold out", "Leave your email and we'll let you know when it's back in the shop.", an email field and "Email me". No size choice is shown.
  - Alpaca, Fort Greene: XS and S have one left each, M and L have 0. After M, the page reads "M isn't on the rail right now." and "Add to pickup cart" is disabled.
- Nothing was added in any of the four, so no drawer was opened and localStorage "st-pickup-cart" was null each time.

**Files**

- No saves in screens/ or text/ by this part.
- Evidence screenshots in capture/parts/2/evidence/: V10-add-polo-xs.png, V10-add-jeans-s.png, V10-add-bag.png, V10-add-alpaca-m.png, V10-alpaca-m-shop.png.

**On screen**

- The script's V10-polo-xs-open.png shows all four polo sizes struck through and the disabled add button. Its other V10 pictures were left as saved.
