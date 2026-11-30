# 0011: The clock goes with the request

- **Status:** Accepted
- **Date:** October 2026
- **Author:** Theo Marsh

## Context

A lot of what we show depends on the time: pickup cutoffs, when a piece will be ready, whether a hold has run out, which hours apply once a scheduled change starts. If the browser, the server and the shop system each read their own clock, they can land on different sides of a cutoff, and we can't open a page the way a customer saw it.

## Decision

The browser sends the time with every API call as `asOf`: the real time, or the one fixed with `?now=`. The server turns it into a Date once, in `server/lib/clock.ts`, and passes that same instant to the shop system, as `asOf` on reads and `at` on writes. Jobs, and requests without `asOf`, use `ST_CLOCK` if it's set and the real time otherwise. The services run on New York time.

## Consequences

- Any screen can be opened at a fixed time with `?now=`, which is how we check copy that depends on the time.
- A reservation read at an earlier time shows it as it stood then.
- Client code builds API URLs with `apiPath()`. `npm run audit:api-clock` flags a `fetch` to the API that skips it.
