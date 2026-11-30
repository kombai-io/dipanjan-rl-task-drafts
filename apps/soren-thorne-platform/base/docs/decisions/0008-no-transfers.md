# 0008: We don't move pieces between shops

- **Status:** Accepted
- **Date:** October 2026
- **Author:** Sofie Thorne, after talking it through with Maya, Jonas and Ines

## Context

With three shops, the piece someone wants is sometimes at a different shop from the one they'd rather collect from. We talked about moving pieces between shops when a customer asks.

What stopped us is that we don't have a van, and couriers across Brooklyn for one jumper at a time would add up quickly. Stock in transit also isn't insured the way stock in a shop is, and covering it would mean another policy.

## Decision

We don't move pieces between shops. A customer collects from the shop that has the piece. If what they want is only at Greenpoint, they reserve it from Greenpoint and collect it there.

## Consequences

- Staff can tell a customer which shop has a piece, but don't offer to bring it over.
- Each shop's stock stays its own. The shop system already counts it per shop.
- A reservation with pieces from two shops means two collections.
- We'll revisit this in spring 2027.
