# Customer account

The account opens at `/account`. It shows the next pickup, the number of saved pieces and the number of back-in-stock alerts. Sign in with the email on the account. The email link remains valid for 20 minutes and can be used once. The development messaging inbox lists sign-in mail by recipient. Development mode also enables the direct sign-in route. See the README for local sign-in.

Activity lists offer 25 or 50 rows per page. Reservations filter by status and purchases by date. An empty list reads differently from a search with no matches, and leaves out the search and sort controls. Paging appears once a list has more than 25 rows. Change an alert size or remove the alert after confirmation. If an edit fails, the previous saved values are available when you retry.

## Reservations

`/account/reservations` lists the customer’s reservations, newest first. Select a reference to open `/account/reservations/:ref`. Reservations are matched by email, with mobile matching for older records that lack an email. Detail shows the pieces, the status and the Red Hook address. If the reservation is active, confirm **Cancel reservation** to release all its remaining held pieces.

## Purchases, saved pieces and alerts

- `/account/purchases` shows receipts from the shop system for the mobile number on the customer’s profile. Receipts show the date, pieces and amounts.
- `/account/wishlist` shows saved pieces and their availability at the selected shop. Choose a saved size or **Any size**. Removing a piece also clears its saved size. Move a piece to the pickup cart once a size is selected and available.
- `/account/alerts` shows the back-in-stock requests for the customer’s email, with the piece, size and date. The request form is on a product page when a size is out of stock.

## Profile

`/account/profile` lets customers update their name, mobile number, saved sizes, language and newsletter preference. Saved sizes are separated by commas. The account email and **Your shop: Red Hook** are read-only. Saving the language also changes the storefront language for this browser. The selected shop used for shopping comes from the storefront’s remembered selection. A form error leaves the entered details in place.

## Checks

- Open the account in a fresh browser, request a sign-in link and follow it. Signing out ends the session, and using the same link again shows the used-link message.
- Open a current reservation and cancel it. Return to the list and confirm the status has changed.
- Compare availability for a saved size with the stock shown on its product page.
- Change the profile language, save, reload and continue shopping. Try the purchase, alert and wishlist pages in both languages.
