## V15

**What I did:**

- The script's four pictures (`V15-c1` to `V15-c4`) were left as they are. I did not redo them.
- Built C3 from an empty cart at clock A: opened `/product/brushed-alpaca-crewneck?store=fort-greene` to add the alpaca in S. Size S, M and L on that page are marked "not in the shop right now" and "Add to pickup cart" is disabled. Only XS shows ("One left in size XS"). The script had added S earlier in the same run.
- The reservation ST-11E1, made by the script's V19, is still open on the Shop Desk page `/desk/reservations/ST-11E1` as "Reserved". Its lines are Brushed Alpaca Crewneck S and Ribbed Merino Cardigan S. I could not cancel it, because the lookup needs a code I don't have. I did not add a different size or piece in its place.
- Looked at the cart drawer instead, in the script's own C3 picture (`screens/V15-c3-open.png`) and in the drawer source (`apps/web/src/layout/CartDrawer.tsx`, `i18n/en/cart.json`).

**On screen (drawer with C3, from the script's picture):**

- Heading "Pickup cart (2)". Banner "PICKUP ONLY · PAY IN THE SHOP".
- Two lines: "BRUSHED ALPACA CREWNECK" ($285, "Fjeld · Oat · Size S") and "RIBBED MERINO CARDIGAN" ($195, "Lykke Studio · Forest · Size S"). Each has a quantity group (minus, 1, plus) and a "Remove" link.
- "Subtotal $480". Under "COLLECT" three choices: "Today after 3pm", "Tomorrow from 11am", "This week held 48h". Then fields NAME, MOBILE, FOR A TEXT, EMAIL (OPTIONAL), LANGUAGE, and the button "Reserve for pickup".
- The drawer has no control that moves a line to another shop. The only controls on a line are quantity and Remove. The source has none either.

**Files:** no new pictures in `screens/`. `V15-c3-switched` was not saved. Evidence: `capture/parts/3/evidence/V15-c3-switched.png` (a copy of the script's C3 drawer picture).
