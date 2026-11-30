# 0013: Stock movements stay in the shop system

- **Status:** Accepted
- **Date:** October 2026
- **Author:** Theo Marsh

## Context

The nightly export is a snapshot of one moment. Deliveries, sales and reservations after it change what we can actually offer. Patching the export file to keep up would lose the snapshot.

## Decision

The export, the movements since it and the reservation journal all stay in the shop system. We read with a date (`asOf`) and write with one (`at`). Before we offer a quantity, we check it for the piece, the shop and the size.

## Consequences

- Search can show exactly what was in the export it was built from (0015).
- A reservation checks the live count at the moment it's submitted.
