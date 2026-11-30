# 0015: Search is built from the nightly export

- **Status:** Accepted
- **Date:** October 2026
- **Author:** Theo Marsh

## Context

Stock changes all through the day. An index patched from live calls as things sold would mix counts from different moments on one page of results.

## Decision

We rebuild the search index from the imported export each night, and keep the last good build if a rebuild fails. Listings, product pages and reservations check live stock.

## Consequences

A search result may no longer be reservable. The product page has live stock, so it can show the size as sold.
