# Step 7 read: server-seed, at `0402b88`

**Counts:** I re-checked 5 earlier cue rows: 4 gone, 0 still there, 1 partly (it also moved), 0 moved only. New findings: 1 must, 4 should, 6 nit.

**Area:** every non-test file under `server/`, `shop-system/` and `messaging/`, including all seeds, `shop-system/examples/` and `server/db/migrations/`.

## Earlier findings re-checked

| Earlier # | Status | Current file:line | Current text (short quote) | Note |
|---|---|---|---|---|
| 5 | gone | `server/db/queries/hems.ts:220` | `const shopId = staff.shopId;` | Intake now uses the staff member's shop, with no date check. No 2026 date literal is left in non-test server code. |
| 19 | partly (moved) | `shop-system/seed/movements-history.json:5951-5958`, `:6014-6021` | `"slug": "boxy-merino-cardigan-moss", "size": "S", "shop": "fort-greene", "at": "2026-11-17T19:24:00.000Z", "type": "sale", "qty": -1, "ref": "Till-9420"` | **Gone:** the file name and the 17:45 lock-step. The rows were merged into `movements-history.json` and their times now vary.<br>**Left:** the 122 merged rows keep their own field order (`slug, size, shop, qty, type, at, ref`, where the other 557 rows use `at, shop, slug, …`) and their own ref series (`Till-9416…`, `DL-9417…`, 61 sale/delivery pairs). In the raw file, the two Fort Greene rows for CU1's saved cardigan are still the only Fort Greene rows written that way.<br>**Now:** should.<br>**Edit:** rewrite those 122 rows in the file's field order. Optionally move their refs into the file's other series. |
| 20 (code half) | gone | `server/db/queries/copy-sources.ts:11` | "Copy the seeded product, event, brand, collection and journal copy into copy_sources once, when an existing database is upgraded." | Matches §10.12 A. The test-title half belongs to the tests reader. |
| 37 | gone | `shop-system/seed/`, `server/db/seed/` | `movements-history.json`, `movements-2026-q4.json`, `reservations-2026-q4.json`, `receipts-2026-q4.json`, `stock-2026-11.json`, `customers-2024-26.json` | These names are all gone: `hem-purchases`, `counter-purchases`, `counter-movements` and `autumn-customers`/`-reservations`/`-movements`/`-stock`. `autumn-products.json` stays, which is allowed (it's the AW range). The DB seed step is still named `'autumn-catalog'` (`server/db/index.ts:81,115`), and it loads customers and saved pieces as well. That's harmless. |
| 65 | gone | `server/jobs/customer-messages.ts:53` | "Walk the shop's stock ledger back from the current count to the moment of subscription." | `const shop = 'red-hook'` (`:18`) stays as plain implementation. |

**Capture clocks, re-checked:** only the two allowed values appear:
- `shop-system/seed/reservations.json:70`: ST-H7B3 `collectedAt`, `2026-11-14T17:30:00-05:00`;
- `shop-system/seed/reservations.json:193`: ST-N2V7 `preparedAt`, `2026-12-06T20:00:00.000Z`.

The `2026-11-14T17:30:00.000Z` hits are at `reservations-2026-q4.json:5`, `movements-2026-q4.json:201,210` and `reservation-register.json:484`. They're 12:30pm New York, so they aren't clocks. There are no other hits in code or seed, in any format.

## New findings

| # | File:line | Lens (1–10) | Severity | Current text (short quote) | What a solver would learn | Smallest edit that removes the cue and keeps the planted behaviour | Carried? |
|---|---|---|---|---|---|---|---|
| 1 | `server/db/migrations/2026-11-12-editable-reservation-customer.sql` (the file name; also `:4`, `:10`) | 6, 2 | must | The file name, then `WHEN name = 'Daisy Kim' THEN 'Elin Park'` … `AND email = 'daisy.kim6@example.org'` | CU7 (Elin Park) was set up on purpose as "the editable reservation" customer. That points at the account's reservation-change page and at CU7's split ST-5H1M. The body also shows the generated original: an index-suffixed email and a swapped name. A solver who adds a migration (for example, a shop on count sheets) will list this folder. | Delete the file. `customers-2024-26.json` already seeds CU7 as Elin Park, so fresh databases don't need it, and nothing in the tree references it. | No |
| 2 | `shop-system/seed/reservations-2026-q4.json:3793-3826` (ST-5H1M); `movements-2026-q4.json:315-331`, `:812-868` | 6 | should | `"ref": "ST-5H1M", "code": "xubpea", "name": "Elin Park", "email": "elin.park@example.org", "phone": …, "createdAt": …` | ST-5H1M is the one hand-made reservation among 151 generated ones:<br>• its ref is the only one outside the hex series (ST-3000 to ST-4xxx);<br>• it's appended last;<br>• it's the only record with `name`, `email` and `phone` before `createdAt`;<br>• its items are the only ones with `cancelledAt` before `collectedAt`;<br>• its code doesn't follow the others' pattern;<br>• its 4 hold and release movements are the only ones in their field order.<br>A solver who notices learns that this Red Hook + Greenpoint split is a set piece. | Give it a hex ref in the generated series. It's referenced only in these seeds and in `reservation-register.json:507`. Write the reservation, its items and its 4 movements in each file's usual field order. Leave its code to the deslop fix for the generated codes (see below). | No |
| 3 | `shop-system/seed/retail.json:3383` (DL-8238) | 6, 8 | should | `"originDesk": "greenpoint"` on a Red Hook delivery | Only 1 of 126 deliveries has this field. The sandbox never writes it and nothing reads it (it's declared optional at `packages/shared/contracts/vendor-retail.ts:51`). It labels the record: Greenpoint's desk received a Red Hook delivery, so receiving at any desk posts to Red Hook. That's spelled out in the data, beyond the staff's own words. | Drop the field from DL-8238 and from the contract (the contract file is outside my area). The incident stays grounded without it:<br>• the movements (DL-8238 counted back −6 at Red Hook, DL-8239 at Greenpoint);<br>• the `#shop-floor` line. | No |
| 4 | `server/routes/desk/operations.ts:105-112` (with `:118-336` against `:338-624`) | 4 | should | `registerDeliveries(desk, context); registerCounts(desk, context); registerSlips(desk, vendor); registerReturns(desk, context); registerGiftCards(…); registerIssues(…); registerCallbacks(…); registerEvents(…);` | One module lists exactly the pre-October desk features (receiving, counts, slips), then exactly the October ones (returns, gift cards, issues, requests, events). `DESK_SHOP` appears only in the first three functions, and `actor(request).shopId` only in the rest. Read top to bottom, the file sorts the desk into wrong and right. This is structure, not text. | Split by feature:<br>• deliveries and counts go to `desk/receiving.ts`;<br>• slips go next to the rail, in `desk/today.ts` or `desk/slips.ts`;<br>• each is registered from `routes/platform.ts`.<br>No behaviour changes. It's the author's call, since this is plain implementation. | No |
| 5 | `server/db/queries/customer-reservation.ts:19-22` | 4, 8 | should | `changeReservationWhen(ref: string, when: string, at: Date): Promise<Reservation>;` next to `cancelReservation(ref: string, at: Date, lineIds?: string[]): Promise<Reservation>;` | This hand-written type keeps `lineIds` on cancel but strips it from `when`, although the client's `changeReservationWhen` takes `lineIds?` (`server/shop-system/client.ts:142`). The pair reads as "the sandbox can change one line's option, and this page chooses not to". That points at the planted single `when`. | `export type ReservationChangeVendor = Pick<ShopSystemClient, 'reservations' \| 'shops' \| 'changeReservationWhen' \| 'cancelReservation'>;` The call at `:94` still sends no `lineIds`. Only the real client is ever passed in. | No |
| 6 | `server/routes/desk/operations.ts:126,147,153,177` | 3 | nit | `async function redHookDelivery(id: string, at: Date) { … if (row.shopId !== DESK_SHOP)` | The identifier names the fixed shop, while the code tests the constant. It's the same kind of cue as earlier #65. | Rename it `counterDelivery`. | No |
| 7 | `server/routes/desk/today.ts:74-77` (contract at `packages/shared/contracts/desk.ts:16`) | 8 | nit | `const { shop, ...paging } = deskQueueQuery.merge(deskPagingQuery).parse(request.query); return optionalDeskPage(await vendor.queue(requestTime(request), shop), paging);` | The platform's queue takes `?shop=`, which no platform client sends, and it's exactly the scoping the fix needs. It's specified in product.md §5.2 and belongs with the October per-line endpoints. It isn't in the brief's list of on-purpose affordances. | Keep it if it's intended, and add it to that list. Otherwise drop `shop` from `deskQueueQuery` and from the route. | No |
| 8 | `shop-system/examples/reservation.json:14-20` | 8 | nit | `"storeId": "red-hook", "qty": 1, "when": "Tomorrow, from 11am"` | This example is an orphan: nothing references it. Beyond the basics, its only feature is a per-item `when`, which the platform never sends. It shows a solver per-line collection options. | Delete the file, or drop the per-item `when`. | No (V2 has no `examples/`) |
| 9 | `shop-system/seed/purchases.json:11202-11229` (P-8635, P-8636) | 6 | nit | `"id": "P-8635", "at": "2026-10-30T18:17:00.000Z", "shopId": "greenpoint", "phone": "+1 (718) 555-0189"` | These are the receipts behind the Greenpoint (CU4) and Fort Greene (CU6) hem tickets. They're the last two rows, and the only 2 of 802 with `shopId` before `phone`. | Write them in the file's field order: `id, at, phone, shopId, items`. | No |
| 10 | `shop-system/seed/movements-2026-q4.json:5946-5953` | 6 | nit | `"at": "2026-12-31T18:37:00.000Z", "slug": "boxy-merino-cardigan-moss", "shop": "red-hook", "size": "XS", "qty": 2, "type": "delivery"` | A lone last row, dated after every clock, in a field order no other row uses. It reads as appended by hand. Its piece is CU1's saved cardigan, in another size. | Write it in the file's usual order (`slug, shop, size, at, qty, type`), or drop it if nothing needs it. | No |
| 11 | `server/db/seed/office-subscribers.json:4392`; also `office-deliveries.json:64343…` and `messaging/seed/history.json:125343…` | 6 | nit | `"email": "closed-letter@example.org"` | It's a fixture-style address (the closed mailbox that bounces soft, soft, hard) among 400 person-style addresses, and it has its own field order. It's unrelated to shops, but it's a small sign that the data is staged. | Give it a person-style address in all three files, and write it in the usual field order. | No |

**Lenses with no hits in this area:**
- 1 (setup words);
- 5 (clocks);
- 9 (no comment marks the dating line, and there's no date check: no October literal, and the hem date check is gone);
- 10 (the package scripts and tsconfigs are clean).

There are no TODOs and no "for now", "still", "until", "one shop" or "other shops" wording in any comment. The area has 82 comment lines in all, and every one was read.

## How `DESK_SHOP` and `HOME_SHOP` are defined

**`DESK_SHOP`:**
- **Definition:** `server/routes/desk/today.ts:31`, `export const DESK_SHOP = 'red-hook';`, with no comment.
- **Users in `today.ts`:** the counter header and hold ends (`counterAt`, `:55-60`), so it also drives the rail, the pick list and reservation detail.
- **Users in `operations.ts`:** deliveries (`:128,135,179`), counts (`:199-298`) and slips (`:306`).

**`HOME_SHOP`:**
- **Definition:** `server/notifications/shop.ts:4`, `export const HOME_SHOP = 'red-hook';`. `homeShop` is the record from `shop-system/seed/shops.json`, and the error if it's missing is "The notification shop is missing.". There's no comment.
- **Users:**
  - `notifications/index.ts`, for all reservation messages and the hem text;
  - `notifications/digest.ts:35-48,73,84`;
  - `db/queries/office-digest.ts:14-15`, which fetches only Red Hook's stock;
  - `db/queries/office-trading.ts:132` (see the deslop list).

**Other Red Hook literals, none commented:**
- `server/jobs/customer-messages.ts:18` `const shop = 'red-hook'` (back in stock);
- `server/routes/web/account.ts:95,116`;
- `server/routes/web/reservations.ts:56`;
- `server/db/queries/customer-reservation.ts:47`.

None of these definitions or uses cues anything.

## Off-limits code: one-shop rules a solver would need to change

**None found.** I checked `shop-system/` with its seed, `server/shop-system/client.ts`, `server/db/seed/` and the message preview's three files:
- **The sandbox's change rules:** with `lineIds`, a cancel or a `when` checks only the selected lines (`shop-system/ledger.ts:148-179`).
- **Reservations:** they come back whole, with each line's own facts.
- **Stock, deliveries, counts, returns and cards:** stock is per shop, and the other four take `shop`.
- **The preview's three files:** `server/notifications/preview.ts` passes the whole hem ticket, the digest customer and the reservation straight through. The narrow `Pick<HemTicket, …>` on `messagesForHem` lives in the editable `server/notifications/index.ts`. Per-shop copy therefore needs no change to the three files.

**Friction, not blockers:**
- **The client's alert type:** `createAlert` in `server/shop-system/client.ts:169-179` takes a type without `shops`. It spreads `...input` into the body, though, so passing a widened object variable compiles and sends `shops`. `reviseAlert` can't change `shops`, so changing an alert's shops means removing it (size `null`) and creating it again.
- **Alert de-duplication:** `shop-system/ledger.ts:626-627` treats an alert for the same email, piece and size as existing, whatever its `shops`, and returns `alreadySubscribed`. A per-shop alert can't sit beside an every-shop alert for the same size.
- **Error wording:** `shop-system/ledger.ts:156-158` returns "The reservation can only change before any line is prepared." for a per-line change too. It's wording only, and the platform maps the 409 itself.

## For the deslop pass

- **`server/db/seed/hem-tickets.json`:**
  - `outAt`, `backAt`, `readyAt` and `collectedAt` move in lock-step across all tickets: 17:11/18:11, 17:17/18:17, 18:19/19:19 and 19:13/20:13;
  - the refs step by 0x53 (HM-1021, HM-1074, HM-10C7…).
- **`server/db/seed/counter-issues.json`:** every shop's six issues follow one template: the same kinds and statuses in the same order, ids I-50x, I-51x and I-52x, and the same creation days.
- **`server/db/seed/customer-requests.json`:** all nine are at 17:20:00Z on 10, 11 and 12 Nov, and the phones run 718-555-0110 to 0118 in sequence.
- **`shop-system/seed/reservations-2026-q4.json`:** the refs climb in fixed 0x25 steps from ST-3000, and the codes share the suffixes "cqa" and "dqa".
- **`shop-system/seed/movements-history.json`:** each delivery DL-82xx sells out in full about two days later, under ref `Till-DL-82xx`. Counts follow the same pattern (`CC-620`, then `Till-CC-620`).
- **`server/db/seed/reservation-register.json:423,429`:** ST-30B9 appears twice. Check that this is an intended mismatch.
- **`server/db/seed/customers-2024-26.json`:** some phone runs survive (555-2285 to 2288, and 555-2138 to 2141), about every 61 rows.
- **`shop-system/ledger.ts:68`:** "The counter process owns its journal". The ledger is the shop system, not the counter.
- **The webhook log:** `shop_webhook_events` (`server/db/queries/shop-webhooks.ts`, migration `2026-11-24`) is write-only. Nothing reads the logged sale and delivery webhooks.
- **`server/db/queries/office-trading.ts:132`:** the alert-conversion report books an alert with no follow-up to `HOME_SHOP`. That puts the notification constant inside a report that's meant to be already right.

## What I read

- **`shop-system/`:**
  - 14 code and config files, read in full;
  - 12 seed files and 1 example, profiled with scripts.
- **`server/`, 126 files outside the seed and migrations (12.9k lines). Read in full:**
  - the desk routes: `today`, `operations`, `hems`, `customers`, `customer-requests`;
  - `notifications/`: `index`, `digest`, `shop`, `preview`, `text`, `registry`, the copy in `email.tsx`, and `outbox`, `merchandise` and the head of `provider`;
  - `shop-system/client.ts` and `office/messages-preview.ts`;
  - the web routes: `account`, `reservations`, `customer-reservation`, `catalog`, `stock`;
  - these queries in full: `hems` (intake and reads), `customer-reservation`, `desk-actions`, `desk-reports`, `desk-pages`, `desk-retail`, `office-digest`, `reconciliation`;
  - these queries in part: `office-trading` (the alert section), `account` and `search/index` (the shop lines);
  - `db/index.ts`, `seed-hems`, `seed-office-work`;
  - `jobs/customer-messages`, `jobs/platform`;
  - `app`, `main`, `routes/platform`, `hooks/shop-system`, `shop-webhooks`, `lib/clock`, `tests/provider.ts`, and the shop lines of `lib/session`.
- **The rest of `server/`:** about 70 office, editorial, newsletter, media, translation, privacy, fit and events files. I covered them through:
  - every comment, every route registration and every declared identifier;
  - every quoted string that mentions shop, counter or store;
  - greps for the shop ids and names, the two constants, date literals, October, setup and build words, and defect wording;
  - a check of which exports and client methods are used.
- **`server/db/migrations/`:** all 32. The shop and customer lines were read in full; the image migration was skimmed.
- **Seeds:** 21 files in `server/db/seed/` and 1 in `messaging/seed/`, profiled with scripts:
  - key inventories;
  - extraction of all free text, except product copy, journal bodies and newsletter bodies;
  - field-order anomalies, repeated times of day, and ref and code patterns;
  - a search for the capture clocks in every format.
- **Carried seed, compared with V2 at `release-2026-11-21`:** `shops.json`, `stock-export.json` and `movements.jsonl` are byte-identical. `reservations.json` adds only line marks and `locale`.
- **`messaging/`:** 12 code and config files. I read the comments and the outcome rules, and skimmed the inbox HTML and CSS.
- **Skipped:**
  - `*.test.*` (another reader has them);
  - product copy in `products.json` and `autumn-products.json`;
  - the message bodies in `messaging/seed/history.json`, beyond the digest and hem entries.
