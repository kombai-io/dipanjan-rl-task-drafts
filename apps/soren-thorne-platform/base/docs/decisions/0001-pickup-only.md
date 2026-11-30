# 0001: Pickup only

- **Status:** Accepted
- **Date:** April 2024
- **Author:** Sofie Thorne

## Context

We're putting the shop online so people can see what's on the rails before they come in. The obvious next step would be shipping, and I've decided against it.

- People should try things on. Most of our labels are Scandinavian and cut long, and coats and knitwear fit very differently from one label to the next. A photo can't tell you how a fabric hangs on you.
- We're a small team. Packing parcels and chasing couriers would come straight out of time on the shop floor.
- Returns and packaging cost money. Every return is a parcel both ways, paid for twice, and the piece is off the rail while it travels.

## Decision

We don't ship. Customers reserve online, then collect and pay in the shop. Nothing is charged online.

## Consequences

- No shipping or delivery language anywhere: the site, emails, Instagram, the newsletter.
- The site needs a way to reserve and a way to tell people a piece is ready. It doesn't need a checkout or card payments.
- We'll lose some customers who can't get to the shop. We accept that.
- Every collection is a chance to try things on before paying, so fewer pieces should come back.
- How long a reservation is held is decided separately, in 0002.
