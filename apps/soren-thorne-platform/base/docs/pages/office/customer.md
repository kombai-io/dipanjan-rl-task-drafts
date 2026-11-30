# Customer profile

The account at `/office/customers/:id` shows contact details, preferred language, home shop and join date. Its reservation and in-shop purchase histories are independent of its home shop.

`GET /api/office/customers/:id` reads shop-system records at the request time. Reservations use the account email or the normalized phone number on older guest reservations that have no email. Purchases use the normalized phone number. The page groups purchases by receipt and lists each reservation under its reference and reservation time, with each line's pickup shop, size, quantity and outcome. Each pickup shop's hold window determines expiry. The profile handles missing accounts and each history has its own empty state.

## Checks

- Open a profile with purchases at more than one shop. Compare dates, shops and receipt totals.
- Open a reservation with two lines and compare each line's outcome.
- Check a profile with no reservations or no purchases, and open an unknown account ID.
