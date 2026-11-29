# Customer sign-in

`/account/sign-in` sends a short-lived link to the customer’s address. A redeemed link establishes an account session. `/account/dev-login` accepts a seeded account when development sign-in is enabled. Expired links and used links have separate messages.

## Checks

Request a link, redeem it and open the account. Sign out, then follow the same link again to see the used-link message. An unused link opened after twenty minutes shows the expired-link message.
