# Shop system integration

Theo Marsh, October 2026

How the site talks to the shop system, which is the source of truth for shops, stock and reservations.

## How the site is put together

The platform has three React apps: the storefront, Shop Desk and back office. Storefront pages start with Red Hook's details and stock. The browser helpers in `apps/web/src/shop/` load the selected shop's details and live stock. `?store=<id>` selects a shop.

## What the shop system holds

- Shops: one record per shop, with `hours` for display, `openHours` for the clock, `pickupRules`, `closures`, `fittingRooms` and the rest. Shapes are in `packages/shared/types.ts`.
- Stock, per shop, piece and size.
- Reservations. Each has a reference (`ST-` plus four characters), a lookup `code` that goes in the link we text, and one line per piece with the shop it's collected from (`storeId`).
- Movements: every sale, delivery, hold and release.

Every shop record has a `status`: `open`, `closed` or `opening`. Only `open` shops take reservations or show up on the site. The system keeps the others: the summer pop-up on Lafayette is `closed`, and the planned Williamsburg shop is `opening`.

## Routes

The sandbox serves these routes on port 4100. The platform calls them through `server/shop-system/`.

- `GET /shops`: every shop record, whatever its `status`. `GET /shops/:id` returns one.
- `GET /stock?asOf=&slug=`: live stock for the open shops, as slug → shop id → size → count. `asOf` is shop time (`2026-11-19T11:30`), and pages pass their clock. `slug` narrows it to one piece.
- `GET /reservations/:ref?code=&asOf=`: one reservation as it stood at `asOf`.
- `POST /reservations`: creates one and returns `{ ref, code, createdAt }`. It rejects lines for shops that aren't `open`. Each item can supply its own `when` collection option.
- `POST /reservations/:ref/cancel` and `POST /reservations/:ref/when` accept an optional list of `lineIds`. Each named line must be open and unprepared. A collection change records `whenChangedAt` on each named line, or on the reservation for a whole change.
- `POST /alerts`: `{ at, slug, size, email, shops? }`, for the back-in-the-shop email; `null` covers all shops.

## Export versus live stock

`stock-export.json` is the nightly export, written at 2am. Pages are built from it so they show something before live stock loads. By the afternoon it's out of date. Anything a customer relies on (whether a size is in, whether it can be reserved, the low-stock count) comes from live stock: `fetchStock()` in `apps/web/src/shop/`.

Live stock is the export plus `movements.jsonl`, which holds the sales, deliveries, holds and releases logged since the export. Movement times are in UTC. The shops run on New York time, so convert before comparing with opening hours (`shopTime()` and `localStamp()` in `packages/shared/time.ts`).

## Scheduled changes

A shop record can carry `scheduled`, a list of dated changes (`from`, `changes`, `note`). `shopOn(shop, at)` in `packages/shared/pickup.ts` returns the record as it stands at `at`, with any change that has taken effect by then. `pickupWindow()` already goes through it. Closures and holiday hours sit on top of that (`hoursOn()` in `packages/shared/pickup.ts`).

## Local seed

In development the platform calls the local sandbox. The sandbox reads the seed in `shop-system/seed/` (`shops.json`, `stock-export.json`, `movements.jsonl`, `reservations.json`), which has the same shapes. The seed comes from the shop system's sandbox: the 14 November snapshot, plus sample movements and reservations the sandbox generates for the weeks after it.

---

14 October: Per-line preparation, collection and release marks carry their time in `at`.

18 November: Greenpoint's December change is in as a scheduled change.
