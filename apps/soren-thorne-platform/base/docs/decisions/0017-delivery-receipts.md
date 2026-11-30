# 0017: Delivery receipts for every message

- **Status:** Accepted
- **Date:** October 2026
- **Author:** Theo Marsh

## Context

The provider accepting an email or a text doesn't mean it arrived. When a customer says their ready text never came, "we sent it" doesn't help anyone. Failures differ too: a carrier refusing a text for a while is worth retrying, and a permanent bounce isn't.

## Decision

Every outgoing message gets its own id. The provider posts signed delivery receipts back, and we match each one to its message. The office's send log shows each message's timeline, offers a retry when one has failed, and lists the addresses that have bounced.

## Consequences

- We can tell a customer what happened to a message.
- A receipt that arrives twice is recorded once.
- After a permanent bounce we stop sending to that address.
