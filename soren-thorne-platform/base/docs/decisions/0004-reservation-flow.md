# 0004: How reserving works

- **Status:** Accepted
- **Date:** June 2024
- **Author:** Sofie Thorne, with Theo Marsh

## Context

Pickup only (0001) and 48-hour holds (0002) are settled. This writes the flow down from start to finish, so the site and whoever is at the counter say the same thing.

## Decision

1. The customer picks a size, adds it to the pickup cart and reserves with their name, phone number and roughly when they'd like to come in. No account and no payment.
2. The reservation goes into the shop system, which takes the piece out of stock and gives it a reference (`ST-` and four characters).
3. We take the piece off the rail, steam it and tag it. It's ready about 2 hours after reserving. Reserve by 5pm and it's ready the same day. After 5pm, it's ready 2 hours after we next open.
4. We email a confirmation when you reserve, and text you when it's ready, with the reference and a link to check the reservation.
5. Collection is at 317 Van Brunt St. That's the address in the text and on the site.
6. A fitting room is set aside for each collection, so the customer can try everything on first.
7. They pay at collection, by card, Apple Pay or cash. Anything they don't want stays with us and goes back on the rail.
8. If it isn't collected within 48 hours of being ready, it goes back on the rail (0002).

## Consequences

- The site needs the shop's opening hours and the 5pm cutoff to show when a piece will be ready.
- One email and one text per reservation, plus a reminder text on the last day of the hold.
- Whoever opens up checks the reservation list first thing and sets the fitting room aside for each collection due that day.
