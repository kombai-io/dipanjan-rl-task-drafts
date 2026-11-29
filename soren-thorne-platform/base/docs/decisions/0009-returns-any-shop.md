# 0009: Returns at any shop

- **Status:** Accepted
- **Date:** October 2026
- **Author:** Sofie Thorne

## Context

Returns have always come back to Red Hook, because it was the only shop. Now that Fort Greene and Greenpoint are open, people will want to bring things back to whichever shop is nearest, and asking someone to cross Brooklyn to return a shirt isn't fair.

## Decision

We take returns within 14 days at any of the three shops, wherever the piece was reserved. Everything else stays as it was: unworn, with the tags on, refunded the way they paid. Sale pieces can be exchanged but not refunded.

## Consequences

- A piece returned to a different shop stays there and goes into that shop's stock. We don't send it back (0008).
- Every shop needs to be able to look up any reservation by its reference.
- Staff at Fort Greene and Greenpoint need to know the return rules as well as Red Hook does.
