# 0002: 48-hour holds

- **Status:** Accepted
- **Date:** April 2024
- **Author:** Sofie Thorne

## Context

When someone reserves a piece, we take it off the rail and keep it behind the counter. While it's there, nobody else can buy it. We carry one or two of most pieces in each size, so a long hold can cost us a sale, and a short one is unfair on people who work all week.

## Decision

A hold lasts 48 hours from when the piece is ready, not from when it was reserved. After that it goes back on the rail and the reservation ends.

The manager can extend a hold if the customer phones. There's no form for this. It's the manager's call.

## Why 48

24 hours is too tight for anyone with a job. With 48, a piece that's ready on a Thursday or a Friday can still be collected on the weekend. Much longer than that and pieces sit behind the counter for days while other people ask for them.

## Consequences

- We tell people about the 48 hours when we text them that a piece is ready.
- The site and emails say "held for 48 hours" and nothing more dramatic. No countdowns.
- Holds and releases go into the shop system, so stock counts stay right.
