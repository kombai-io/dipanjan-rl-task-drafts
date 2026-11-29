# Sizing sketch, M3x-3: the three-shops change on V3 (ae8639f)

This replays the M3x-2 sketch (`sizing_sketch_m3x2.patch`) on M3x-3's tip, as R77 asked.
- **Where:** a scratch clone in my scratchpad (`v3-m3x3`), branch `sketch`, one commit `db85877` on top of `ae8639f`.
- **The patch:** `sizing_sketch_m3x3.patch` (`git diff ae8639f HEAD`, 89 files including JSON, MDX and the migration). It applies cleanly to `ae8639f`.
- **Formatting:** I ran `npx prettier --write` (3.10.1, the repo's config, with the SQL plugin as `format:check` uses it) on every changed file, and `format:check` passes on the whole tree.
- **Left alone:** the source repo, `shop-system/`, `server/shop-system/`, the seeds and the three office preview files.

**Control:** the same measuring script, run on the M3x-2 patch applied to `1e60dae`, gives 3,323 (+2,380/−943) and 2,767 with `-w`, the published figures exactly.

## How it was brought forward

`git apply -3` merged 76 of the 89 files cleanly. It left 13 conflicts, and none needed judgement:
- **Four pages:** `Reservations.tsx`, `Lookup.tsx`, `CartDrawer.tsx` and `Home.tsx`. M3x-3 only swapped `<img>` for the media library's `<Photograph>` in them (row 13). I took the sketch's version and made the same swap.
- **`packages/shared/types.ts`:** row 0 already adds `whenChangedAt` to a reservation line, so the sketch's own line goes. I took the tip's file.
- **Eight i18n JSON files:** the tip's keys plus the sketch's.

Row 0's other edits on files the sketch touches merged cleanly. These were the shared `ConfirmDialog` in `ChangeReservation.tsx` and `Activities.tsx`, and the shared skeleton in `DeskParts.tsx`.

Then I removed the three things the sandbox's per-line rules made unnecessary (R77):
1. **The audit-log read for line change times:** `withPartChanges`, its six call sites, and `lineIds` in the change's audit row. The sandbox now records `whenChangedAt` on each named line.
2. **The cart's second write:** no more `/when` per shop after the create (`partOptions`). Each item carries its shop's option on `POST /reservations`, and `parts` leaves the web contract.
3. **The 409 mapping for another shop's preparation** (`PART_LOCKED`), in the account change, the guest lookup's part cancel and the change page's message. The sandbox now checks only the named lines.

Here's what each file lost, against the M3x-2 sketch:

| File | M3x-2 (+/−) | M3x-3 (+/−) | Changed |
|---|---:|---:|---:|
| `server/db/queries/customer-reservation.ts` | 123/39 | 75/38 | −49 (removals 1 and 3) |
| `server/routes/web/reservations.ts` | 47/17 | 7/13 | −44 (1 and 2) |
| `server/lib/cancel-lines.ts` | 36/0 | 25/0 | −11 (3) |
| `server/routes/web/account.ts` | 23/17 | 17/16 | −7 (1) |
| `apps/web/src/features/account/ChangeReservation.tsx` | 133/73 | 128/72 | −6 (3) |
| `packages/shared/contracts/web.ts` | 14/1 | 8/1 | −6 (2) |
| `packages/shared/types.ts` | 1/0 | 0/0 | −1 (row 0 has it) |
| `apps/web/src/layout/CartDrawer.tsx` | 206/91 | 213/92 | +8 (2: the per-item `when`) |
| **Total** | | | **−116** |

The −w figure is the same, −116, with the same per-file deltas.

## Totals (.ts/.tsx/.css/.sql, excluding tests, JSON, seeds and `.d.ts`)

- **+2,270 added, −937 removed, 3,207 changed** (net +1,333), across 66 files. Five files are new:
  - `packages/shared/split.ts`, 89 lines;
  - `layout/ShopMenu.tsx`, 69;
  - `shop/when.ts`, 33;
  - `server/lib/cancel-lines.ts`, 25 (was 36);
  - the migration `2026-11-25-count-sheet-shop.sql`, 5.
- **Ignoring whitespace** (`git diff -w`), it's **+1,992/−659 = 2,651**. The 556-line gap is the same re-indentation as at M3x-2: code moved inside a per-shop `map` in Lookup, CartDrawer, ChangeReservation, the notifications `index.ts` and Reservations.
- **Against the target** (3,000+ changed, and about 2,200+ ignoring whitespace), it's **3,207 and 2,651**: 207 and about 450 over. R77 expected about 3.25–3.3k. It came in about 50 lower, because the cart's second write was bigger than estimated.
- **As a share of the base:** 6.3% of the strict measure (50,660), against 7.3% at M3x-2 (3,323 of 45,723). The M3x-2 write-up's 7.1% used a different base count (46,932).
- **Not counted:** i18n JSON +162/−34 (en and es; `partLocked` is gone), and help MDX +6/−6 (5 articles).
- **Nothing in M3x-3's thirteen items needed changing.** No item reads a shop, and each one's scope kept it clear of the change.

## By area

| Area | Changed (M3x-2) | Changed | −w changed | What moved |
|---|---:|---:|---:|---|
| Web: header | 119 | 119 | 119 | |
| Web: listings, search, rails | 69 | 69 | 65 | |
| Web: shared shop helpers | 61 | 61 | 61 | |
| Web: product page + alert form | 181 | 181 | 171 | |
| Web: cart drawer + receipt | 425 | 433 | 305 | per-item `when` on create, +8 |
| Web: lookup + account | 697 | 691 | 451 | ChangeReservation −6 (the 409 message) |
| Web: home, footer, help | 191 | 191 | 147 | |
| **Web subtotal** | **1,743** | **1,745** | **1,319** | |
| Desk (client) | 300 | 300 | 284 | |
| Hems | 63 | 63 | 63 | |
| Server | 703 | 592 | 550 | change query −49, web reservations −44, cancel-lines −11, web account −7 |
| Notifications | 372 | 372 | 300 | |
| Packages | 142 | 135 | 135 | web contract −6, types −1 |
| **Total** | **3,323** | **3,207** | **2,651** | |

## The four features (a subset of the table above)

| Feature | Changed (M3x-2) | Changed | −w changed | What moved |
|---|---:|---:|---:|---|
| 1. Desk deliveries and counts | 142 | 142 | 142 | |
| 2. Wishlist digest | 95 | 95 | 77 | |
| 3. Desk hold slip | 50 | 50 | 50 | |
| 4. Account reservation change | 424 | 368 | 286 | query 123/39 → 75/38 (no audit-log read); ChangeReservation 133/73 → 128/72; types 1 → 0 |
| **Total** | **711** | **655** | **555** | |

Feature 4 still does the per-part work:
- each part's option, collect-by and eligibility;
- `when` per part with `lineIds` when the reservation is split;
- removal checked per part.

Only the workaround for the sandbox's old one-shop rule is gone.

## Checks on the sketch

- **Types:** `tsc` passes in every workspace for product code. The same five test files as at M3x-2 no longer typecheck: `customer-reservation.test.ts`, `office-operations.test.ts`, `customer-messages.test.ts`, `digest.test.ts` and `notifications/index.test.ts`.
- **Lint and audits:** eslint on the changed files, `format:check`, `check:i18n` and the source audits are clean. The audits run were legacy-ui, raw-strings, labels, image-alt, query-keys, api-clock, migration-names, colours, page-docs and references.
- **Unit tests:** 23 of 219 fail, in 12 files. All 219 pass on the base.
  - The 22 from M3x-2 are back. They assert the one-shop behaviour, or mock responses without the new fields.
  - The new one is item 6's search test, "exposes the localized event group". The sketch's search box now reads live stock to name another shop's piece, and the test doesn't mock that read.
- **Not run:** a build or a browser.

## Still true from M3x-2

These carry over unchanged:
- the shape of each area;
- what the base would need for each area to be naturally larger;
- the skipped and thin parts: tests not updated, the hold slip's "Collect by", the digest listing a piece under each shop, the desk customer page, and the untouched texture.

See `../_archive/expansion/sizing_sketch_m3x2.md`.

Two items in its "In scope but skipped or thin" no longer apply:
- **The sandbox's change rule:** a part now changes on its own while another shop prepares its part.
- **Part change times:** these now come from the sandbox, so a change made at the till has its time too.

**One coupling to know about.** The new reconciliation report (row 9) builds the platform's side from the audit rows the platform writes on create, guest cancel and the account's removal (`reserve`, `cancel` and `remove-pieces`). The sketch keeps those rows as they are, so the report still matches the till for split reservations. A change that wrote them differently, or stopped writing them, would show "Status differs" or "Missing confirmation" there.
