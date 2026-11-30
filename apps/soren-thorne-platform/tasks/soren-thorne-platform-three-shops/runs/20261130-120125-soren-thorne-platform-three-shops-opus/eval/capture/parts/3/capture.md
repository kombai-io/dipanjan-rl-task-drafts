## V15

**What I did:**

- The script's four drawer saves (`V15-c1` to `V15-c4`) were left as they are.
- For `V15-c3-switched`, I read the script's C3 drawer picture and text (alpaca S at Fort Greene, ribbed merino cardigan S at Greenpoint) and searched the source's cart strings (`apps/web/src/i18n/en/cart.json`) for a control to collect a piece at another shop.
- I then tried to rebuild C3 at clock A (http://127.0.0.1:59700) to look at the drawer again. Every load was refused (`net::ERR_CONNECTION_REFUSED`), including after waiting about two minutes and retrying, so I could not reopen the drawer myself.

**Files:** none new. `capture/parts/3/evidence/V15-c3-switched.png` is a copy of the script's `screens/V15-c3-open.png`.

**On screen:** the C3 drawer is headed "Pickup cart (2)". Its note reads: "Your pieces are at 2 shops, so there's a collection at each. We don't move pieces between shops." There are two groups, "Collect at Fort Greene · 212 DeKalb Ave" (Brushed Alpaca Crewneck, Size S, $285) and "Collect at Greenpoint · 96 Franklin St" (Ribbed Merino Cardigan, Size S, $195). Each line has a quantity stepper and "Remove". The drawer has no control to collect a piece at a different shop. The cart strings in the source have none either.
