# 0014: The customer's language goes with the reservation

- **Status:** Accepted
- **Date:** October 2026
- **Author:** Theo Marsh

## Context

Someone who reserves in Spanish should get their confirmation and texts in Spanish, including the ones a job sends hours later. When someone in the office opens the message preview, they should see what the customer got.

## Decision

Each reservation records the customer's language. Sending and the office preview render messages with the same code, from that stored language. The storefront's English and Spanish strings sit side by side in `apps/web/src/i18n/en` and `es`. A help article or journal post with no Spanish body shows the English one under Spanish navigation.

## Consequences

`npm run check:i18n` fails when a key exists in one language and not the other, so new copy goes into both at once.
