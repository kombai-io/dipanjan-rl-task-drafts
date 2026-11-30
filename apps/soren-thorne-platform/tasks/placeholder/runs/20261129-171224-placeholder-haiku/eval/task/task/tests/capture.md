# Capture (PLACEHOLDER: harness smoke test only)

This placeholder only tests the harness: each app at every clock, the desk signed in at each shop, and one cart built with the shop in the product page's URL. Nothing in it is the real task's capture, which step 12 writes.

| View | Clocks | Steps | Saved |
| --- | --- | --- | --- |
| V01 | A, B, C, D | The storefront's home page, `/`, in a fresh browser | open, full |
| V02 | A | A cart built on a product page with the shop in its URL, `/product/quilted-liner-jacket?store=fort-greene`: choose the first size in stock, then Add. Save the page and the stored cart lines | open; the stored cart (`st-pickup-cart`) |
| V03 | A, B, C, D | The Shop Desk's first page, `/desk`, signed in at each shop: Red Hook, Fort Greene and Greenpoint | open, for each shop |
| V04 | A, B, C, D | The back office's first page, `/office`, signed in as the owner | open |

**File names:** `<view>-<clock>[-<shop>]-<save>`, in lower case: `V01-a-full.png`, `V03-b-fort-greene-open.png`, and the cart lines as the `V02-a-cart-lines` section of `text/V02.txt`.
