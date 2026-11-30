## V10

**What I did:**

- Read the product page source and tried each page live at clock A, in a fresh browser each time with an empty cart. The size controls are radio inputs inside labels. They stay disabled until the stock check on the page finishes, so I waited for that before choosing a size.
- Alpaca in M with each shop chosen: on `/product/brushed-alpaca-crewneck?store=fort-greene` with M chosen, the page shows one shop only ("Collect at Fort Greene, 212 DeKalb Avenue, Brooklyn, NY 11205"). It has no control for choosing another shop. The only other shop control is the header's shop menu. I did not use it, because the brief asks for the page's own choice. This step is not offered.
- Polo in XS (`/product/cashmere-polo-jumper?store=fort-greene`): I waited for the stock check, then chose XS. The page shows "XS isn't on the rail right now." and the "Add to pickup cart" button is disabled. I could not click it. Once the stock check had finished, all four sizes of the polo (XS, S, M, L) showed 0 in the shop at Fort Greene.
- Jeans in S (`/product/wide-leg-selvedge-jeans?store=fort-greene`): I chose S after the stock check. The page shows "S isn't on the rail right now." and the "Add to pickup cart" button is disabled. All four sizes showed 0 in the shop.
- Bag (`/product/suede-shoulder-bag?store=red-hook`): the page has no size controls. The main button reads "Sold out" and is disabled. The availability line reads "Sold out". The page also shows an email field with an "Email me" button.
- Alpaca in M (`/product/brushed-alpaca-crewneck?store=fort-greene`): I chose M after the stock check. The page shows "M isn't on the rail right now." and the "Add to pickup cart" button is disabled. The sizes showed XS 1 in the shop and S, M and L 0.
- Because no add button could be used in any of the four, I opened no drawer and the cart stayed empty. Nothing was stored under `st-pickup-cart`, so I saved none of the drawer pictures or stored-lines texts. I did not use the header's shop menu or another route to add them.

**Files:** none saved for this part. Not saved: `V10-alpaca-m-<shop>`, `V10-add-polo-xs`, `V10-add-polo-xs-lines`, `V10-add-jeans-s`, `V10-add-jeans-s-lines`, `V10-add-bag`, `V10-add-bag-lines`, `V10-add-alpaca-m`, `V10-add-alpaca-m-lines`.

**On screen:** the disabled-add pages are the script's own saves `V10-polo-xs`, `V10-alpaca-m` and `V10-alpaca-xs`, which show the same wording.
