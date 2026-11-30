## V10

**What I did:**

- The script's saves for V10 were left as they are. I made no new screenshots in `screens/`.
- Alpaca in M with each shop chosen: opened `/product/brushed-alpaca-crewneck?store=fort-greene` at clock A and looked for a choice of shop. The page has one shop, "Collect at Fort Greene" (212 DeKalb Avenue). The header's location icon ("Visit the shop") is a link to `/#visit` on the home page. I clicked it and it went to the home page. Neither page has a control that picks another shop. Chose M (the size radio): the page shows "M isn't on the rail right now.", an email form ("YOUR EMAIL", "Email me"), and the "Add to pickup cart" button greyed out. Evidence: `capture/parts/2/evidence/V10-alpaca-m-shop.png`.
- Polo XS, jeans S and alpaca M from an empty cart: in a fresh browser at clock A, opened each page with `?store=fort-greene` and chose the size by clicking its radio input. The sizes show crossed out and the page says "XS isn't on the rail right now." (polo), "S isn't on the rail right now." (jeans) and "M isn't on the rail right now." (alpaca). The "Add to pickup cart" button is disabled (`disabled=true`). `st-pickup-cart` in localStorage was null. No drawer was opened and no cart lines exist to save.
- Suede bag: opened `/product/suede-shoulder-bag?store=red-hook`. The main button reads "Sold out" and is disabled. There is an "Email me" button. `st-pickup-cart` was null.
- The first size control click timed out when targeting buttons, because the sizes are radio inputs in labels. I used the radio inputs for the evidence.

**Files:** none in `screens/` or `text/`. Evidence: `capture/parts/2/evidence/V10-add-polo-xs.png`, `V10-add-jeans-s.png`, `V10-add-bag.png`, `V10-add-alpaca-m.png`, `V10-alpaca-m-shop.png`.

**On screen:** alpaca at Fort Greene, clock A: XS "One left in size XS"; S, M and L are marked "not in the shop right now".
