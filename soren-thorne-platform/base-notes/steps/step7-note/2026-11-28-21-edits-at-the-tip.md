# Edits at the tip, part 1

28 November 2026. This follows note 20. It's the go for a set of exact edits to the base, in docs, tests, code and seed. They land as four new commits at the tip of V3's `main`. Nothing earlier in the history changes, and nothing is replayed.

## The rules

1. **Start from `0402b88`,** V3's `main`, with a clean worktree. `setup/base_commit.txt` stays at `0402b88`.
2. **Each edit is exact.** Make it as written and change nothing else.
3. **Line numbers are at `0402b88`.** Each old text is quoted in full, so find it by its text and use the number to confirm the place. Each file changes in one commit only.
4. **Four commits, in this order,** each on top of the last, on `main`. Theo Marsh <theo@sorenandthorne.com> is the author and committer of all four, and each commit's author date and committer date are the same.

   | Commit | What | Message | Date |
   |---|---|---|---|
   | 1 | Docs | Tighten the page guides and specs | 2026-11-25 15:05:00 -0500 |
   | 2 | Tests | Trim test fixtures and titles | 2026-11-25 15:40:00 -0500 |
   | 3 | Code | Drop an applied migration and tidy server types | 2026-11-25 16:20:00 -0500 |
   | 4 | Seed and its contract | Tidy seed records and the delivery contract | 2026-11-25 17:05:00 -0500 |

5. **No other refs.** No tags, branches or remote, and no push. START_HERE.md's rules on what the repo may mention still hold.

## What this note replaces

Five of these edits change text that product.md §10.12 asked for at M4b. For those five, this note replaces §10.12. No file in `instructions/` changes.
- **§10.12 B, `desk/today.md:5`:** "Keep the counter-block sentence." The sentence stays, with "uses" changed to "shows".
- **§10.12 B, `office/collection.md`:** "The storefront shows only pieces in stock at the selected shop." The sentence goes.
- **§10.12 C, `specs/2025-05-12-online-gift-card-balance.md`:** "The shop parts go in a dated October 2026 update line." The dated line goes.
- **§10.12 C, `specs/2025-09-09-merchandising-reports.md`:** "The shop and October parts go in a dated update line." The dated line goes.
- **§10.12 A and E, the title at `packages/shared/contracts/customer-reservation.test.ts:74`:** "admits only the three collection options and no line ids". It gets the new title below.

## Docs (commit 1)

**Rename** `docs/support/2026-11-20-wishlist-digest.md` to `docs/support/2026-11-20-saved-jacket.md` with `git mv`. Its content doesn't change.

**`docs/engineering/STYLING.md`**

Line 327. Replace:

```text
Read the counts before and after a preparation. Check the same line moves between the queues and the selected queue stays discernible.
```

with:

```text
Read the counts before and after a change on the desk. The selected queue should stay discernible.
```

**`docs/pages/desk/events.md`**

Line 3. Replace:

```text
`/desk/events` lists events taking place at the signed-in staff member's shop today. Open `/desk/events/:slug` for the RSVP door list, confirmed and checked-in seats, and capacity.
```

with:

```text
`/desk/events` lists today's events at this shop. Open `/desk/events/:slug` for the RSVP door list, confirmed and checked-in seats, and capacity.
```

**`docs/pages/desk/hems.md`**

Line 3. Replace:

```text
Open `/desk/hems` for pairs taken in, with the tailor, back in the shop, ready or collected. Search by customer, ticket or piece. The counter list includes pairs taken at each shop. Use the column headings to sort, then open a reference at `/desk/hems/:ref`.
```

with:

```text
Open `/desk/hems` for pairs taken in, with the tailor, back in the shop, ready or collected. Search by customer, ticket or piece. Use the column headings to sort, then open a reference at `/desk/hems/:ref`.
```

**`docs/pages/desk/picklist.md`**

Line 3. Replace:

```text
`/desk/print/picklist` provides an open-line checklist from `/api/desk/print/picklist`. It lists open reservation lines in hold-end order, with the reference, customer, piece, size and quantity. Hold ends use the Red Hook timetable.
```

with:

```text
`/desk/print/picklist` provides an open-line checklist from `/api/desk/print/picklist`. It lists open reservation lines in hold-end order, with the reference, customer, piece, size and quantity.
```

**`docs/pages/desk/rail.md`**

Lines 5–6. Delete:

```text
Hold ends follow Red Hook's pickup timetable.

```

**`docs/pages/desk/reservation.md`**

Line 5. Replace:

```text
The pickup block uses Red Hook's record. The line table shows the shop system's preparation, collection, release and cancellation timestamps. A dash means the counter hasn't recorded that mark.
```

with:

```text
The pickup block shows the reserved time, the collection choice, the ready time and the hold end. The line table shows the shop system's preparation, collection, release and cancellation timestamps. A dash means the counter hasn't recorded that mark.
```

**`docs/pages/desk/returns.md`**

Line 7. Replace:

```text
The completed record opens at `/desk/returns/slips/:id` with a printable return slip. Search the counter's own return history to reprint one.
```

with:

```text
The completed record opens at `/desk/returns/slips/:id` with a printable return slip. Search the counter's return history to reprint one.
```

**`docs/pages/desk/stock.md`**

Line 5. Replace:

```text
The screen has one quantity column headed **Red Hook**. A zero means the counter has no units available in the size. The search can return catalogue pieces with zeros across their sizes.
```

with:

```text
The quantity column is headed **Red Hook**. A zero means the counter has no units available in the size. The search can return catalogue pieces with zeros across their sizes.
```

**`docs/pages/desk/today.md`**

Line 5. Replace:

```text
The page reads the open queue from `/api/desk/queue`. `/api/desk/today` returns hold ends and the day's collection marks, including those from fully collected reservations. The counter block uses Red Hook's name, address and hours, including closures or special hours.
```

with:

```text
The page reads the open queue from `/api/desk/queue`. `/api/desk/today` returns hold ends and the day's collection marks, including those from fully collected reservations. The counter block shows Red Hook's name, address and hours, including closures or special hours.
```

Line 7. Replace:

```text
An open line goes to **Past their hold** once the counter's hold end passes. Before then, it goes to **On the rail** if marked prepared and **To prepare** otherwise. Released and cancelled lines leave the queue. **Collected today** is ordered newest first. The other sections are ordered by hold end. Each count is a line count.
```

with:

```text
An open line goes to **Past their hold** once its hold end passes. Before then, it goes to **On the rail** if marked prepared and **To prepare** otherwise. Released and cancelled lines leave the queue. **Collected today** is ordered newest first. The other sections are ordered by hold end. Each count is a line count.
```

Line 13. Replace:

```text
Select lines in To prepare to build a list of whole reservations. Every checkbox for the same reservation moves together. Mark prepared asks for confirmation, then marks all open lines on each selected reservation. If part of a batch fails, the Desk shows each failed reference and leaves it selected for retry.
```

with:

```text
Select lines in To prepare and choose Mark prepared, which asks for confirmation and then marks all open lines on each selected reservation. If part of a batch fails, the Desk shows each failed reference and leaves it selected for retry.
```

Line 20. Replace:

```text
- Compare an overdue line with the reservation's hold end. Check that a collection made today appears after every line on the reservation is closed.
```

with:

```text
- Compare an overdue line with its hold end. Check that a collection made today appears after every line on the reservation is closed.
```

**`docs/pages/office/collection.md`**

Line 5. Replace:

```text
Saving updates the public collection at the same address. The storefront shows only pieces in stock at the selected shop. An empty manual collection shows no product cards.
```

with:

```text
Saving updates the public collection at the same address. An empty manual collection shows no product cards.
```

**`docs/pages/office/message-preview.md`**

Line 5. Replace:

```text
The heading identifies the reservation and its language. Each email or text shows its scheduled shop time and full body. An email also has a subject. The office uses the reservation's language even when the operator reads English. The confirmation lists quantities and prices; its address and pickup window come from Red Hook. A reminder appears when the last collection period begins on a different day from the ready time.
```

with:

```text
The heading identifies the reservation and its language. Each email or text shows its scheduled shop time and full body. An email also has a subject. The office uses the reservation's language even when the operator reads English. The confirmation lists quantities, prices, the collection address and the pickup window. A reminder appears when the last collection period begins on a different day from the ready time.
```

**`docs/pages/office/send-log.md`**

Line 5. Replace:

```text
**Run due messages** processes eligible reservations and stock alerts at the office clock. Repeating the run leaves each accepted delivery in the log once. A text requires a mobile number. A confirmation email requires an email address. Stock alerts use a return to stock at the Red Hook counter.
```

with:

```text
**Run due messages** processes eligible reservations and stock alerts at the office clock. Repeating the run leaves each accepted delivery in the log once. A text requires a mobile number. A confirmation email requires an email address.
```

**`docs/pages/web/account.md`**

Line 9. Replace:

```text
`/account/reservations` lists the customer’s reservations, newest first. Select a reference to open `/account/reservations/:ref`. Reservations are matched by email, with mobile matching for older records that lack an email. Detail shows the pieces, the status and the Red Hook address. The pickup window follows Red Hook’s opening hours. If the reservation is active, confirm **Cancel reservation** to release all its remaining held pieces.
```

with:

```text
`/account/reservations` lists the customer’s reservations, newest first. Select a reference to open `/account/reservations/:ref`. Reservations are matched by email, with mobile matching for older records that lack an email. Detail shows the pieces, the status and the Red Hook address. If the reservation is active, confirm **Cancel reservation** to release all its remaining held pieces.
```

Line 14. Replace:

```text
- `/account/wishlist` shows saved pieces and their availability at the selected shop. Choose a saved size or **Any size**. A saved size is available when its count at the selected shop is above zero. Removing a piece also clears its saved size. Move a piece to the pickup cart once a size is selected and available.
```

with:

```text
- `/account/wishlist` shows saved pieces and their availability at the selected shop. Choose a saved size or **Any size**. Removing a piece also clears its saved size. Move a piece to the pickup cart once a size is selected and available.
```

**`docs/pages/web/hems.md`**

Line 5. Replace:

```text
The pickup details use the Red Hook counter record. Ready pairs show the same address as the text. The page doesn't show staff pin notes or other customers' tickets.
```

with:

```text
The pickup details show the Red Hook address. The page doesn't show staff pin notes or other customers' tickets.
```

**`docs/pages/web/home.md`**

Line 3. Replace:

```text
`/` opens with the split hero and the latest pieces available at the selected shop. The counter next to View all uses live stock. The posters, shop visit, wine bar and footer show the Red Hook address and hours. The events programme names the shop responsible for each event.
```

with:

```text
`/` opens with the split hero and the latest pieces available at the selected shop. The counter next to View all uses live stock. The posters, shop visit, wine bar and footer show the Red Hook address and hours.
```

**`docs/pages/web/listings.md`**

Line 9. Replace:

```text
Open a listed piece and check that at least one displayed size is available at this shop. Apply a size, sort by price and return with browser Back. A label without local stock has an empty listing.
```

with:

```text
Open a listed piece and check that at least one displayed size is available. Apply a size, sort by price and return with browser Back.
```

**`docs/pages/web/reservation-lookup.md`**

Line 3. Replace:

```text
`/reservations` accepts the reference and code from the confirmation. A valid link opens the saved pieces and their collection instructions. The lookup uses the Red Hook address and pickup window.
```

with:

```text
`/reservations` accepts the reference and code from the confirmation. A valid link opens the saved pieces and their collection instructions. The lookup shows the Red Hook address and pickup window.
```

**`docs/specs/2025-05-12-online-gift-card-balance.md`**

Lines 6–7. Delete:

```text

Updated 15 October 2026: A card is valid at every shop. Name the shop that recorded each use.
```

**`docs/specs/2025-08-05-wishlist-digest.md`**

Line 5. Replace:

```text
Send a note on Thursday at nine to customers whose saved pieces came back in during the last seven days. Match the saved size where there is one. Use Red Hook’s live stock at the start and end, with the movements in between.
```

with:

```text
Send a note on Thursday at nine to customers whose saved pieces came back in during the last seven days. Match the saved size where there is one. Use live stock at the start and end, with the movements in between.
```

**`docs/specs/2025-09-09-merchandising-reports.md`**

Lines 8–9. Delete:

```text

Updated 15 October 2026: Staff can compare stock by shop. Credit each report line to its shop and include returns rates and hem turnaround.
```

## Tests (commit 2)

**`apps/web/src/features/catalog/storefront.test.tsx`**

Lines 50–51. Replace:

```text
  [base.slug]: { 'fort-greene': { S: 0, M: 3 }, 'red-hook': { S: 2, M: 0 } },
  [other.slug]: { 'red-hook': { M: 2 } },
```

with:

```text
  [base.slug]: { 'fort-greene': { S: 0, M: 3 } },
  [other.slug]: { 'fort-greene': { M: 0 } },
```

Lines 231–232. Replace:

```text
it('keeps the shop query link on live inventory instead of the search export', async () => {
  const api = initialize();
```

with:

```text
it('a shop link with a search term filters the listing', async () => {
  initialize();
```

Line 241. Delete:

```text
  expect(api.mock.calls.some(([path]) => path.startsWith('/api/web/search'))).toBe(false);
```

**`packages/shared/contracts/customer-reservation.test.ts`**

Line 74. Replace:

```text
  it('admits only the three collection options and no line ids', () => {
```

with:

```text
  it('admits only the three collection options and no unknown fields', () => {
```

Lines 80–81. Replace:

```text
      changeReservation.safeParse({ action: 'when', when: 'Tomorrow, from 11am', lineIds: ['a'] })
        .success,
```

with:

```text
      changeReservation.safeParse({
        action: 'when',
        when: 'Tomorrow, from 11am',
        note: 'Running late',
      }).success,
```

**`scripts/audit-counter-history.ts`**

Line 193. Replace:

```text
      'Issue owner outside session shop',
```

with:

```text
      'Issue owner works at another shop',
```

**`server/db/queries/office-operations.test.ts`**

Line 177. Delete:

```text
  expect(vendor.stock.mock.calls.every((c) => c[2] === 'red-hook')).toBe(true);
```

**`server/routes/desk/operations.test.ts`**

Lines 54–66. Replace:

```text
  source.retail.deliveries.push(
    ...['red-hook', 'greenpoint'].map((shopId) => ({
      id: 'D-' + shopId,
      brand: 'Rook',
      po: 'PO-' + shopId,
      shopId,
      expectedAt: '2027-02-19',
      recordedAt: '2027-02-18T14:20:00.000Z',
      receivedAt: null,
      receivedVia: null,
      lines: [{ id: 'd-line', slug, size: 'M', expected: 5, received: 0, damaged: 0, note: '' }],
    })),
  );
```

with:

```text
  source.retail.deliveries.push({
    id: 'D-red-hook',
    brand: 'Rook',
    po: 'PO-red-hook',
    shopId: 'red-hook',
    expectedAt: '2027-02-19',
    recordedAt: '2027-02-18T14:20:00.000Z',
    receivedAt: null,
    receivedVia: null,
    lines: [{ id: 'd-line', slug, size: 'M', expected: 5, received: 0, damaged: 0, note: '' }],
  });
```

**`server/routes/desk/today.test.ts`**

Line 54. Replace:

```text
  const split = reservation('ST-ABCD', [
```

with:

```text
  const partial = reservation('ST-ABCD', [
```

Line 56. Replace:

```text
    line('collected-at-red-hook', 'red-hook', '2026-02-06T12:05:00-05:00'),
```

with:

```text
    line('collected-earlier', 'red-hook', '2026-02-06T12:05:00-05:00'),
```

Lines 62–63. Replace:

```text
  const queue = vi.spyOn(vendor, 'queue').mockResolvedValue([split]);
  vi.spyOn(vendor, 'reservations').mockResolvedValue([split, full]);
```

with:

```text
  const queue = vi.spyOn(vendor, 'queue').mockResolvedValue([partial]);
  vi.spyOn(vendor, 'reservations').mockResolvedValue([partial, full]);
```

Line 89. Replace:

```text
    expect((await get('queue')).json()).toEqual([split]);
```

with:

```text
    expect((await get('queue')).json()).toEqual([partial]);
```

Line 102. Replace:

```text
      holdEnds: { [split.ref]: '2026-02-07T18:00:00.000Z' },
```

with:

```text
      holdEnds: { [partial.ref]: '2026-02-07T18:00:00.000Z' },
```

Line 105. Replace:

```text
      { ref: split.ref, name: split.name, items: [split.items[1]] },
```

with:

```text
      { ref: partial.ref, name: partial.name, items: [partial.items[1]] },
```

**`server/routes/office/reports.test.ts`**

Line 49. Replace:

```text
  it('uses each pickup shop’s hold end and reads outcomes at the request time', () => {
```

with:

```text
  it('reads collection outcomes at the request time', () => {
```

**`server/routes/web/account.test.ts`**

Line 266. Replace:

```text
            payload: { ...changes, homeShop: 'greenpoint' },
```

with:

```text
            payload: changes,
```

Line 273. Delete:

```text
        homeShop: 'red-hook',
```

**`server/routes/web/catalog.test.ts`**

Line 107. Delete:

```text
  expect((await find('greenpoint')).json().stock[sample.slug].greenpoint.S).toBe(1);
```

Line 110. Replace:

```text
it('indexes Spanish catalogue terms for the shops that have the piece in the export', async () => {
```

with:

```text
it('indexes Spanish catalogue terms', async () => {
```

**`tests/e2e/account-fit-preferences.spec.ts`**

Line 6. Replace:

```text
  id: 'fit-reader',
```

with:

```text
  id: 'cu-nora',
```

**`tests/e2e/office-operations.spec.ts`**

After line 7, add:

```text
import { defaultShopSystemApiKey, shopSystemApiHeader } from '@st/shared/contracts/vendor';
```

Line 10. Replace:

```text
const desk = process.env.ST_DESK_URL ?? 'http://127.0.0.1:5174';
```

with:

```text
const shopSystem = 'http://127.0.0.1:' + (process.env.SANDBOX_PORT ?? 4100);
```

Lines 69–80. Replace:

```text
  const actionClock = { asOf: '2027-06-11T14:00' };
  const signedIn = await request.post(desk + '/api/desk/dev-login', {
    params: actionClock,
    data: {
      email: 'jonas@sorenandthorne.com',
    },
  });
  expect(signedIn.ok()).toBe(true);
  const marked = await request.post(desk + '/api/desk/lines/' + fortGreene.id + '/collected', {
    params: actionClock,
  });
  expect(marked.ok()).toBe(true);
```

with:

```text
  const marked = await request.post(
    shopSystem + '/reservations/' + ref + '/lines/' + fortGreene.id + '/collected',
    {
      headers: { [shopSystemApiHeader]: defaultShopSystemApiKey },
      data: { at: '2027-06-11T18:00:00.000Z' },
    },
  );
  expect(marked.ok()).toBe(true);
```

## Code (commit 3)

**Delete** `server/db/migrations/2026-11-12-editable-reservation-customer.sql`. Nothing else names it.

**`packages/shared/contracts/web.ts`**

Line 3. Replace:

```text
import { createAlert, locale, newReservation } from './vendor.ts';
```

with:

```text
import { locale, newReservation } from './vendor.ts';
```

Line 36. Replace:

```text
export const webAlert = createAlert.omit({ at: true, shops: true }).extend({ email: emailAddress });
```

with:

```text
export const webAlert = z.object({
  slug: identifier,
  size: identifier,
  email: emailAddress,
  locale: locale.optional(),
});
```

**`server/db/queries/customer-reservation.ts`**

Lines 19–22. Replace:

```text
export type ReservationChangeVendor = Pick<ShopSystemClient, 'reservations' | 'shops'> & {
  changeReservationWhen(ref: string, when: string, at: Date): Promise<Reservation>;
  cancelReservation(ref: string, at: Date, lineIds?: string[]): Promise<Reservation>;
};
```

with:

```text
export type ReservationChangeVendor = Pick<
  ShopSystemClient,
  'reservations' | 'shops' | 'changeReservationWhen' | 'cancelReservation'
>;
```

**`server/routes/desk/operations.ts`**

Line 126. Replace:

```text
  async function redHookDelivery(id: string, at: Date) {
```

with:

```text
  async function counterDelivery(id: string, at: Date) {
```

Line 147. Replace:

```text
    return redHookDelivery(id, requestTime(request));
```

with:

```text
    return counterDelivery(id, requestTime(request));
```

Line 153. Replace:

```text
    await redHookDelivery(id, at);
```

with:

```text
    await counterDelivery(id, at);
```

Line 177. Replace:

```text
        const before = await redHookDelivery(id, at);
```

with:

```text
        const before = await counterDelivery(id, at);
```

## Seed and its contract (commit 4)

Values stay as they are unless an edit says otherwise. Where an edit changes key order, it moves whole lines within a record, and every record keeps its place in its file. Keep each file's formatting.

Make these edits through your seed generators or by hand. Either way, the generators then reproduce commit 4's seed files byte for byte ("Your setup tools", below).

**`packages/shared/contracts/vendor-retail.ts`**

Line 51. Delete:

```text
  originDesk: shop.optional(),
```

**`shop-system/seed/retail.json`**

Lines 3382–3383. Replace:

```text
      ],
      "originDesk": "greenpoint"
```

with:

```text
      ]
```

**`shop-system/seed/reservations-2026-q4.json`**

Lines 3793–3826, the last record (`ST-5H1M`). Replace it with:

```text
  {
    "ref": "ST-45AE",
    "code": "vzkrqa",
    "createdAt": "2026-11-14T18:23:00.000Z",
    "name": "Elin Park",
    "phone": "+1 (718) 555-2006",
    "email": "elin.park@example.org",
    "locale": "en",
    "when": "Today, after 3pm",
    "items": [
      {
        "id": "ST-45AE-1",
        "slug": "lambswool-scarf-chalk",
        "size": "One size",
        "storeId": "red-hook",
        "qty": 1,
        "preparedAt": null,
        "collectedAt": null,
        "releasedAt": "2026-11-17T16:31:00.000Z",
        "cancelledAt": null
      },
      {
        "id": "ST-45AE-2",
        "slug": "lambswool-fisherman-jumper-berry",
        "size": "L",
        "storeId": "greenpoint",
        "qty": 1,
        "preparedAt": null,
        "collectedAt": null,
        "releasedAt": "2026-11-17T17:31:00.000Z",
        "cancelledAt": null
      }
    ]
  }
```

**`server/db/seed/reservation-register.json`**

Line 507. Replace:

```text
    "ref": "ST-5H1M",
```

with:

```text
    "ref": "ST-45AE",
```

**`shop-system/seed/movements-2026-q4.json`**

Lines 314–322, a hold on `ST-5H1M`. Replace it with:

```text
  {
    "slug": "lambswool-scarf-chalk",
    "size": "One size",
    "shop": "red-hook",
    "at": "2026-11-14T18:23:00.000Z",
    "type": "hold",
    "qty": -1,
    "ref": "ST-45AE"
  },
```

Lines 323–331, a hold on `ST-5H1M`. Replace it with:

```text
  {
    "slug": "lambswool-fisherman-jumper-berry",
    "size": "L",
    "shop": "greenpoint",
    "at": "2026-11-14T18:23:00.000Z",
    "type": "hold",
    "qty": -1,
    "ref": "ST-45AE"
  },
```

Lines 811–819, a release on `ST-5H1M`. Replace it with:

```text
  {
    "slug": "lambswool-scarf-chalk",
    "size": "One size",
    "shop": "red-hook",
    "at": "2026-11-17T16:31:00.000Z",
    "type": "release",
    "qty": 1,
    "ref": "ST-45AE"
  },
```

Lines 860–868, a release on `ST-5H1M`. Replace it with:

```text
  {
    "slug": "lambswool-fisherman-jumper-berry",
    "size": "L",
    "shop": "greenpoint",
    "at": "2026-11-17T17:31:00.000Z",
    "type": "release",
    "qty": 1,
    "ref": "ST-45AE"
  },
```

Lines 5946–5953, the last record. Replace it with:

```text
  {
    "slug": "boxy-merino-cardigan-moss",
    "shop": "red-hook",
    "size": "XS",
    "at": "2026-12-31T18:37:00.000Z",
    "qty": 2,
    "type": "delivery"
  }
```

**`shop-system/seed/movements-history.json`**

Every record's keys go in the order `at`, `shop`, `slug`, `size`, `qty`, `type`, `ref`, as 557 of its 679 records already have them. Rewrite the other 122 in that order, with the same values: the 120 whose keys run `slug`, `size`, `shop`, `qty`, `type`, `at`, `ref` (the first is `Till-9300`), plus `Till-9420` and `DL-9421`.

**`shop-system/seed/purchases.json`**

Swap lines 11205 and 11206 (P-8635's `shopId` and `phone`), and lines 11219 and 11220 (P-8636's), so both records' keys run `id`, `at`, `phone`, `shopId`, `items`, as the file's other 800 do.

**`server/db/seed/office-subscribers.json`**

Lines 4391–4401, the last record. Replace it with:

```text
  {
    "email": "maren.holt@example.org",
    "locale": "en",
    "subscribedAt": "2026-09-28T14:23:00.000Z",
    "confirmedAt": "2026-09-28T14:28:00.000Z",
    "unsubscribedAt": null,
    "topics": [
      "journal",
      "events"
    ]
  }
```

**The same address elsewhere**

Replace `closed-letter@example.org` with `maren.holt@example.org` in its other 18 places: 6 in `server/db/seed/office-deliveries.json` (in `id`s) and 12 in `messaging/seed/history.json` (6 `id`s and 6 `recipient`s). Afterwards `closed-letter` appears nowhere in the repo.

## Your setup tools

Update the tools in your setup folder that generate or check the current seed, so that they match commit 4. Leave the history builders and the one-off scripts from M4b to M4e as they are. Three of the tools need these changes:
- **`setup/verify_desk_counter_seed.py`** finds the Red Hook receipt by `originDesk` (line 39). Find it by its id, `DL-8238`, and keep the checks that follow.
- **`setup/desk_counter_seed.py`** sets `originDesk` on that receipt (line 121). Stop writing the key.
- **`setup/customer_change_seed.mjs`** writes CU7's reservation as `ST-5H1M`, with the code `xubpea`, in its own key order. Make it write `ST-45AE`, the code `vzkrqa` and the line ids `ST-45AE-1` and `ST-45AE-2`, with commit 4's key orders, to the seed files' current paths.

Any other tool that generates or checks one of commit 4's seed files gets the same treatment.

Then:
1. Run the generators' reproduction check. Regenerating from them gives commit 4's seed files byte for byte. If a file differs, list it with the difference.
2. Re-run `setup/verify_desk_counter_seed.py`, the parity test and the seed report (`setup/seed_report.md`).
3. Confirm that two states in seed_constraints.md §5b still hold: the `#shop-floor` incident in the movements, and CU7's split reservation at A, now `ST-45AE`.

## The checks, on the fourth commit

From a fresh clone of V3 at the new tip, in your setup folder:
1. `npm ci`, `npm run build`, `npm run typecheck`, `npm run lint` and `npm test`.
2. `npm run audit` and `npm run check:i18n`. English and Spanish keep the same keys.
3. The two browser specs this note changes, against `npm run start`: `tests/e2e/office-operations.spec.ts` and `tests/e2e/account-fit-preferences.spec.ts`.
4. `setup/count_lines.sh` on the new tip: the three figures, per workspace and in total, beside `0402b88`'s. The floor is 50k strict. A figure under it is a stop. The counter's "M3x-3 stopping total" line doesn't apply here.
5. START_HERE.md's search for those words and times, on the new tip's tree.
6. V3's state: `main` is its only ref, the worktree is clean, the four commits sit on `0402b88` in order, and `setup/base_commit.txt` still holds `0402b88`.

## The report

Write `wip/tip-edits-1_report.md` with:
- **the hashes:** the four commits' hashes, messages and dates, and the new tip's commit hash and tree hash. The new tip is `main`'s tip;
- **the edits:** each commit's changed files, and any edit you couldn't make exactly as written, with what you did instead;
- **the setup tools:** each tool you changed and what changed, each tool that names one of commit 4's seed files and was left as it is, the reproduction check's result, the re-runs' results and the two §5b states;
- **the checks:** each command with its exit code and a short result, and the three figures beside `0402b88`'s;
- **the search:** its result.

**Then stop.** `setup/base_commit.txt` stays at `0402b88`, and nothing else changes in the repo until our next note. More edits follow in later notes, on top of this tip.
