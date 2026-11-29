# Step 7 read: client-code-copy (`apps/` and `packages/`, non-test), at `0402b88`

**Counts:** earlier cue rows checked in this area: 0 (gone 0 / still there 0 / partly 0 / moved 0). New findings: 0 must / 3 should / 4 nit.

Repo `1_V3. SørenAndThorne`, `main` at `0402b88` (tree `25c4735`), read-only through `git grep`, `git ls-files` and plain reads.

## Earlier findings re-checked

The earlier file (`post_m4_reads/code-tests-copy.md`) has no cue row aimed at non-test code or copy under `apps/` or `packages/`. Its cue rows that touch these folders are all test files, which the tests reader has:

| Earlier # | Status | Current file:line | Current text (short quote) | Note |
|---|---|---|---|---|
| 6 | not checked here | `packages/shared/contracts/customer-reservation.test.ts` | | Test file. Left to the tests reader |
| 11 (second half) | not checked here | `apps/desk/src/DeskApp.test.tsx` | | Test file. Left to the tests reader |
| 16 | not checked here | `apps/desk/src/DeskPages.test.tsx` | | Test file. Left to the tests reader |
| 29 | not checked here | `apps/desk/src/features/today/queue.test.ts` | | Test file. Left to the tests reader |

The slop rows in this area are covered under "For the deslop pass".

## New findings

| # | File:line | Lens (1–10) | Severity | Current text (short quote) | What a solver would learn | Smallest edit that removes the cue and keeps the planted behaviour | Carried? |
|---|---|---|---|---|---|---|---|
| 1 | `packages/shared/contracts/vendor-retail.ts:51` (with `shop-system/seed/retail.json:3383`) | 6, 8 | should | `originDesk: shop.optional(),` | Nothing in the platform or the shop system reads or writes this field. It appears on exactly one seed record: DL-8238, a Red Hook delivery `receivedVia: "desk"` with `"originDesk": "greenpoint"`. Grep the field and you land on the one seeded incident: a Greenpoint desk posting a receipt into Red Hook's stock. The field exists only to label that record, and it marks the deliveries defect in the data. | Remove `originDesk` from the `delivery` schema. Ask the seed reader (or the generator) to drop the key from DL-8238 and keep the record, its shop and its `receivedVia` as they are. | No |
| 2 | `packages/shared/contracts/web.ts:36` | 3, 8 | should | `webAlert = createAlert.omit({ at: true, shops: true })` | The storefront's alert contract strips `shops` from the shop system's alert input by name. It is the code version of "the API supports X but the screen doesn't": the solver learns that alerts can carry shops and that the site drops them on purpose, so the alert form is a surface to change. | Define `webAlert` without naming `shops`, e.g. `z.object({ slug: identifier, size: identifier, email: emailAddress, locale: locale.optional() })`. Zod strips unknown keys either way, so behaviour is unchanged. | No |
| 3 | `apps/desk/src/features/receiving/Deliveries.tsx:146, 338, 413`; `apps/desk/src/features/counts/Counts.tsx:326, 465` vs `apps/desk/src/features/returns/Returns.tsx:549, 573` | 4 | should | "Receipt posted at Red Hook." / "Stock count posted at Red Hook." vs "Return posted at this shop." Also "will join Red Hook’s stock" vs "will be returned to this shop" | The confirmations come in parallel pairs. The March 2025 screens say "posted at Red Hook", the October 2026 ones say "posted at this shop". Grep "posted at" or "this shop" and the desk sorts itself into the one-shop group and the session-shop group. The same split runs through "Returns at this shop", "Issued at this shop", "events at this shop" and "open issues for this shop". | Make the five pre-October confirmations shop-neutral: "Receipt posted.", "Posting this delivery…", "The sellable pieces on this receipt will be added to stock.", "Stock count posted.", "Post the reviewed count." Keep the `Red Hook` label at the top and the `Shop: Red Hook` facts, which the `#shop-floor` line grounds ("it said Red Hook at the top"). | No |
| 4 | `apps/desk/src/features/reservation/ReservationPage.tsx:57-59` | 8 | nit | `'line.prepared': 'Marked a line prepared'`, `'line.collected'`, `'line.released'` | The desk has no per-line action. These labels only render audit rows written by the unused per-line endpoint (`server/routes/desk/today.ts:208` → `desk-actions.ts:30`), and no seeded row has them. Next to the confirm "Apply this action to all open lines on the reservation." (`:346`), they preview per-line marks. | Drop the three `line.*` entries. The fallback already prints the raw action if one is ever written. | No |
| 5 | `apps/desk/src/features/receiving/Deliveries.tsx:197` | 8 | nit | `{row.receivedVia === 'till' ? 'on the till' : 'at the desk'}` | The page lists only Red Hook's deliveries, and in the seed every Red Hook receipt is `desk` (99), while every `till` receipt is at Fort Greene (10) or Greenpoint (11). So the "on the till" branch only shows once the desk lists other shops' deliveries. It echoes the Fort Greene note's "check deliveries in on the till". | Show "Received <time>." with no via clause, or keep it if the author reads it as ordinary. | No |
| 6 | `apps/web/src/main.tsx:57` | 10 | nit | `Object.assign(window, { stAddToCart: addToCart });` | A window global that takes a caller-supplied `storeId`. In V3 no app code calls it; its only users are `README.md:86` (carried word for word from V2's README) and `tests/e2e/shop-selection.spec.ts:47`. It reads as a test hook. | Probably keep it for README parity, since it is carried from V2's `src/scripts/site.ts:55`. If it goes, the README line goes with it (that is another reader's area). | Behaviour carried from V2; the line itself is new |
| 7 | `apps/web/src/i18n/en/reservationChange.json:23` (es `:23`) | 3 | nit | "This collection option will apply to all your held pieces." | States the one-`when` rule in the change page's confirm. It's natural copy, but it names the rule a per-part fix would break. Optional. | "Change the collection option for this reservation?" or cut the note. | No |

**No hits:**
- **Lenses 1, 2, 5 and 9:** none in this area. The area holds 94 comments, all plain: section rules, "private mode", the carried `pickup.ts`, `types.ts` and `naming.ts` comments, and the rewritten `arrives` line in `apps/web/src/shop/index.ts:70`. No setup words, no build words in names or identifiers, no capture clocks, and no date check in client code.
- **Unused i18n keys:** all used, including the dynamic lookups (`'shopItems.' + id + …`, `status + 'Note'`, `field + 'Invalid'`, `tile.key + 'Link'`, `label + 'In'`), except two generic ones (deslop list). en and es have the same key sets, and they name the same shops in every key.
- **`StoreSwitcher` and `packages/legacy-ui`:** clean. Nothing calls it a decoy or points at a fix. The type is named `PopUpShop`, which matches its spec.
- **Unused exports:** nothing shop-shaped beyond #1. `setStoreId`, `deskLineParams` and the per-item `when` in `vendor.ts` are spec'd hooks.

## For the deslop pass

- **Earlier slop rows in this area:** #30–32, #38–40, #42–44, #46–50, #58 and #62–64 are all fixed in the current tree. #41 is still there (`help/returns.mdx`, "317 Van Brunt Street"), but it's carried word for word from V2.
- **`apps/web/src/i18n/es/public.json:38`:** `transferNote` drops the English first clause ("We can’t move pieces between shops").
- **`public.loadingEvents` and `public.loadingJournal`** (`public.json:13, 326`, en and es): unused.
- **`apps/web/src/features/account/api.ts:49`:** `useAccountPurchases` is unused.
- **`apps/office/src/features/messages/PreviewPage.tsx:172`:** the empty state for reservations reads "No messages for this ticket yet. Its ready mark opens the collection text." That is hem copy.
- **Inert V2 data attributes:** `data-store-stock` and `data-store-text` (`ProductPage.tsx:369, 402, 513, 520`; `packages/ui/src/ProductCard.tsx:52`). Nothing reads them.
- **`Home.tsx:36` with `home.november`:** the home's "This month" poster is hard-coded to November 2026, as V2's was, so at 6 Dec it still shows November.
- **Unused CSS classes:** `office-record-switcher`, `office-record-list`, `office-record-scroll`, `work-no-print`, `account-pagination`, `desk-customer-list`.

## What you read

**The area:** 289 non-test files.
- `apps/desk`: 35
- `apps/office`: 42
- `apps/web`: 127, of which 32 are i18n JSON and 16 are help MDX
- `packages/shared`: 53, of which 37 are contracts
- `packages/ui`: 25
- `packages/legacy-ui`: 7

**Read in full:**
- **Desk:** `DeskApp`, `DeskWorkspace`, `DeskParts`, `api`, `desk-data`, `routes`, `main`, Today and its queue, Reservation, Stock, Deliveries, Counts (most of it), `HoldSlip`, `hem-data`, `OwnerDates`, Reports (rail and day).
- **Desk, read in part:** Returns, GiftCards, CustomersPage, Events, Issues and CustomerRequests, at the shop-related parts.
- **Web:** `shop/` (all three files), `Shell`, `CartDrawer`, `Lookup`, `ChangeReservation`, `presentation`, `change-form`, the account's `api`, `StoreCredit`, `HelpContact`, `listing.ts` and `query.ts`.
- **Web, read in part:** `ProductPage` (shop and stock parts) and `Home` (data and events parts). `Activities` in its Overview, Purchases, Wishlist and Alerts.
- **Office:** `PreviewPage`, `message-display`, `CustomerPage`, Reconciliation (UI part).
- **Shared:** `pickup`, `types` and `time`, diffed against V2. Also `naming` (carried from V2's `site.ts`), `stock`, `routes`, `browser-clock`, `csv`, `merchandise`, `catalog-style`, and the contracts `vendor`, `vendor-retail`, `web`, `account`, `session`, `desk`, `desk-operations`, `customer-reservation`, `hems`, `customer-retail`, `messages` and `office`.
- **Kits:** `legacy-ui` (all of it), and in `packages/ui` the `collections`, `ProductCard`, `icons` and `index` files, plus `SizePicker`.
- **Config:** every `package.json`, `vite.config`, `index.html` and the `tsconfig` files in the area.
- **Help:** all 16 MDX articles. The ten Task 1 topics are word for word from V2's `help.astro`, with `{store.street}` resolved. `accounts`, `alerts`, `bar` and `events` are new in V3, but they sit in the carried folder.
- **i18n:** en `cart`, `lookup`, `reservationChange`, `hems` and `account`, plus every shop-related key in all 16 namespaces (277 keys).

**Swept by script:**
- every comment in the area (94);
- every JSX and string literal in desk, office and the kits (about 1,270);
- usage of every i18n key, with en/es parity;
- unused exports across the area;
- CSS classes no markup uses;
- setup and build words, shop words, dates and window globals, by grep.

**Skipped:** `merchandise.json` (carried product copy), and test files (the tests reader has them). The rest of the office screens (catalog, content studio, rota, newsletter, system), the public editorial pages and the events pages were only searched by grep and the string sweep. None of them had a comment or a shop string that needed a closer read.
