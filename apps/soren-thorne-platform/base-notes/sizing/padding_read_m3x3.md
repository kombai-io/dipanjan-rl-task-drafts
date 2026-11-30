# Padding read: M3x-3 (the top-up)

Repo: `1_V3. SørenAndThorne`, commits `1e60dae..ae8639f` (20 commits). A fresh reader with no stake in the build did this read, briefed only with the spec and the M3x-2 read. The author then checked its main claims. **Author's corrections** are marked; two of its depth-bar points didn't hold up. This was a read-only review. Nothing in the repo was changed. Git was run with `GIT_OPTIONAL_LOCKS=0` and read commands only.

Line counts are strict (cloc 2.06, the same rules as `count_lines.sh`) unless marked raw. I re-counted every changed source file at both ends. The per-workspace deltas add up to +4,937, which matches the report.

## Overall verdict

**Clean. Row 0 did its job, and the thirteen items are real work.**

Row 0 fixed nearly everything the M3x-2 read found. Every unused kit component now has a caller, and most of the wiring is natural. The dead code is gone. The office read helper, the skeletons, the messaging helpers, the CSV encoder and the web confirm dialogs are each down to one copy. Row 0 came out at −60 strict, so it removed more than it added. Two things are only partly done:

1. **URL table state is still split in two.** `TableView.tsx` is gone. But office now has the kit's `useTableLocation` (history API) beside its own `useWorkParams` (router), and two new screens use both at once. Office also still has two server-paged tables: `ServerTable` and the kit `DataTable`'s new `serverTotal` mode.
2. **About 6 lines of kit CSS are dead.** `.kit-menu button` was dead before. The `.kit-table-tools details` rules died when `DataTable` swapped `<details>` for the kit `Popover`.

The new items are dense. There are no stubs, no generated or vendored code, no near-duplicate screens, no new layers, and no components split to add lines. They reuse what's there: the counter layer on the desk, `office-versions` and the content-publish job for lookbooks and retention, `RecordTable`/`DataTable` and `WorkState` in office, and `EditorialFilters`, `Skeleton` and `Retry` on the storefront. No new export lacks a caller, every new endpoint has a caller, and every new CSS class is used.

What's left is a scatter of soft duplication and one feature that's built more elaborately than it needs to be (the media library's replacement chains).

**Estimate: about 180 padded or non-work strict lines out of +4,937 (about 4%).** About 15 are firm. About 165 are soft.

## Row 0 follow-through

| Item | Status | Evidence |
|---|---|---|
| Combobox | Fixed | `apps/desk/src/features/returns/Returns.tsx:451` replaces the replacement-piece `<Select>`. This is the spec's own example. Natural. |
| Popover | Fixed | `packages/ui/src/DataTable.tsx:218-247` uses it for "Table options" in place of a `<details>`. Natural. |
| Menu | Fixed | `apps/office/src/features/work/SystemPage.tsx:142-150`: row actions on dead letters ("Attempt history", "Review replay"). This is an M3x screen. Natural. |
| Tooltip | Fixed | `SystemPage.tsx:151-155` on the disabled "Review replay" button. M3x screen. It sits a little awkwardly next to the Menu, which already hides replay. The new "Audit retention" button at `:97-103` gives its reason with `title=`, not Tooltip. |
| FilterBar / FilterChip | Fixed | `SystemPage.tsx:214-251` on the audit-log filters, with chips for each active filter. Natural. None of the newer filtered office lists use it (media, translations, reconciliation, trading). |
| LineChart | Fixed | `apps/office/src/features/reports/ReservationsReportPage.tsx:43-53`: reserved lines by day. Natural. |
| Sparkline | Fixed, forced | `apps/office/src/features/reports/TradingReport.tsx:147-164` draws a two-point line (previous, current) in every row. It works, but it's wiring for its own sake. About 15 lines. |
| `encodeCsv` | Fixed | Moved to `packages/shared/csv.ts:2-20` (with the formula guard from office's old `csvRows`). The kit re-exports it (`CSV.tsx:82`). Used at `MerchGrid.tsx:68`, `TradingReport.tsx:107`, `server/routes/office/work.ts:54,129` and `server/db/queries/desk-reports.ts:47`. `csvRows` is gone. |
| Kit CSS in `work.css` | Partly | The rules for choice, popover, tooltip, filter, line and spark now have callers. Still dead: `.kit-menu button` (`:37`; Menu renders `kit-popover`) and `.kit-table-tools details` (`:24-26`, `:27`, `:36`), orphaned when DataTable dropped `<details>`. About 6 lines. |
| `jobView` | Fixed | Removed from `packages/shared/contracts/jobs.ts`. |
| Two unhandled job kinds | Fixed | `'account-delete-email'` and `'event-confirmation'` are gone from `jobs.ts:4-17`. The new `'audit-retention'` kind has a handler (`server/routes/office/office-jobs.ts:75`). |
| `workRecord` | Fixed | Removed. `contracts/office-work.ts:23` is now `attendanceQuery`, which is used. |
| `GET /api/office/jobs/:id` | Fixed | Called by `SystemPage.tsx:60-63`, with an attempt-history panel at `:165-188`. |
| `giftCreditByPhone` | Fixed | Removed from `server/shop-system/client.ts`. Store credit (row 2) reads returns and gift cards instead. |
| Sandbox `phone` filter on `/gift-cards` | Fixed | Removed from `shop-system/ledger.ts:333`, `retail-routes.ts:67` and `contracts/vendor-retail.ts:159`. |
| Office `useWork` / `WorkState` | Fixed | `apps/office/src/features/work/OfficeWork.tsx:40-55` now wrap `useOperationsRead` and `OperationsState` from `reports/operations-ui.tsx`. |
| Two URL table-state hooks | Partly | `TableView.tsx` was deleted. Its job moved into the kit's `useTableLocation` (`packages/ui/src/DataTable.tsx:60-82`). Office's `useWorkParams` (`OfficeWork.tsx:116-133`) stays, and `ServerTable.tsx:28-30` still keeps sort state through it. `MediaLibrary.tsx:173-174` and `TranslationWorkbench.tsx:145-146` use both hooks. Their filters write `table.page` through the router (`:199`, `:173`), but `useTableLocation` only re-reads the URL on `popstate`, so the two can drift. **Author confirmed** (`packages/ui/src/DataTable.tsx:60-82`): change the folder filter on page 3, and the request still asks for page 3 of the filtered list. |
| `cellText` sorting | Fixed | `apps/office/src/features/catalog/records.tsx:126-157`: `RecordTable` is now a thin wrapper over the kit `DataTable`. One leftover: `sortable: c.label !== 'Image'` at `:155` refers to a column that no longer exists. |
| Three loading skeletons | Fixed | One `LoadingSkeleton` at `packages/ui/src/PageControls.tsx:292-311`. Used by `apps/desk/src/DeskParts.tsx:134`, office `operations-ui.tsx:57`, `records.tsx:105` and `message-display.tsx:20`, web `features/feedback.tsx:49`, and `DataTable.tsx:260`. |
| Messaging helpers and pager | Fixed | New `messaging/inbox-html.ts` (`option` at `:26`, `inboxLink` at `:37`, `pager` at `:47`), used by `inbox.ts:8,73` and `recipients.ts:4,152`. Messaging is net −14. |
| Web inline confirms → ConfirmDialog | Fixed | `apps/web/src/features/feedback.tsx:178-216`. Used by FitProfile `:257`, EmailActions `:203` and `:259`, Notifications `:174`, ChangeReservation `:300`, and Activities `:372` and `:498`. One that wasn't on the list still rolls its own: `CancelBooking` in `features/events/Booking.tsx:67-100`. |

Row 0's other changes look right: server paging for attendance (`server/db/queries/office-events.ts:89-155`), the `.prettierignore` fix, and the sandbox's per-line rules (`shop-system/ledger.ts:127-190`). Formatting the two remaining files in `features/public/` (`editorial-query.ts`, `schedule.ts`) added about 9 strict lines. The spec asked for that.

## Per workspace

| Workspace | Strict change | Verdict | Padded (strict, approx.) |
|---|---:|---|---:|
| apps/web | +953 | Clean | ~20 (9 of them the required reformat) |
| apps/desk | +449 | Clean | ~10 |
| apps/office | +1,175 | Minor | ~75 |
| packages/ui | +64 | Clean (row 0 done; dead CSS) | ~6 |
| packages/legacy-ui | 0 | Unchanged | 0 |
| packages/shared | +427 | Clean | ~0 |
| server | +1,876 | Minor | ~70 |
| shop-system | +7 | Clean | 0 |
| messaging | −14 | Clean (de-duplicated) | 0 |
| scripts | 0 | Unchanged | 0 |
| **Total** | **+4,937** | | **~180** |

### apps/web: clean (~20)

**Read:**
- in full: `features/public/EventMonth.tsx`, `BrandDirectory.tsx`, `Letters.tsx`, `Lookbooks.tsx`, `SizeGuideHub.tsx`, `event-copy.ts`, `event-month.css`, and `features/account/StoreCredit.tsx`;
- diffs: `features/public/Visit.tsx`, `product/size-guide.tsx`, `feedback.tsx`, `main.tsx`, `layout/SearchBox.tsx`, and the five confirm-dialog call sites.

**Concerns:**
- **Its own pager, about 9 lines (soft).** `BrandDirectory.tsx:117-126` builds a previous/next nav by hand. `Letters.tsx:82` and the events page use the shared `EditorialPager` (`EditorialFilters.tsx:68`).
- **Required reformat, about 9 lines (firm, non-work).** This is row 0's formatting of `editorial-query.ts` and `schedule.ts`. The spec asked for it, so it's expected. It just isn't feature work.

**Not padding:**
- `EventMonth.tsx` (224) is a real ARIA grid. It has arrow, Home/End and PageUp/PageDown movement, focus management, an agenda and empty states. The kit `Calendar` is an English-only week view, so it couldn't be reused.
- `useEventCopy` moved out of `Visit.tsx` into `event-copy.ts` so the calendar could share it.
- `SizeChart` was pulled out of the product dialog (`size-guide.tsx:39`) so the hub reuses it, as the spec asks.
- The `<img>` → `Photograph` swaps across the storefront are row 13's "replace an image across its uses".

### apps/desk: clean (~10)

**Read:**
- in full: `features/requests/CustomerRequests.tsx` and `features/operations/OwnerDates.tsx`;
- diffs: `Issues.tsx`, `DeskWorkspace.tsx`, `DeskParts.tsx`, `styles.css`, and Returns' Combobox change.

**Concerns:**
- **Thread markup repeated, about 10 lines (soft).** `CustomerRequests.tsx:250-262` renders the `desk-notes` list by hand. The same block appears in `Issues.tsx:207` and `ReservationPage.tsx:378`. It's a house pattern, not a deliberate copy.

**Not padding:** the screen sits on the counter layer (`CounterTable`, `useCounterPage`, `useCounterWrite`, `FormProblem`). The intake form, optimistic thread update with rollback, version conflict, confirm-on-close and server field mapping are all depth-bar items. `OwnerDates` was moved out of `Issues.tsx` (−48) so both screens share it.

### apps/office: minor (~75)

**Read:**
- in full: `content/LookbookStudio.tsx`, `catalog/MediaLibrary.tsx`, `catalog/TranslationWorkbench.tsx`, `reports/Reconciliation.tsx`, `work/Retention.tsx`, `work/SystemPage.tsx`, `work/OfficeWork.tsx`, `reports/operations-ui.tsx`, and the head of `catalog/records.tsx`;
- diffs: `ReservationsReportPage.tsx`, `CollectionsReportPage.tsx`, `TradingReport.tsx`, `StaffPage.tsx`, `catalog/pages.tsx`, `content/pages.tsx`, `EventAttendance.tsx`, `MerchGrid.tsx` and `message-display.tsx`.

**Concerns:**
- **Server-table plumbing written three times, about 25 lines (soft).** Each screen builds `page`, `pageSize`, `q`, direction and sort from `useTableLocation`, adds its filters, calls `useWork`, and hands the result to `DataTable serverTotal`. The copies are at `EventAttendance.tsx:72-81`, `TranslationWorkbench.tsx:145-163` and `MediaLibrary.tsx:173-187`. The two new screens also add a matching "Clear filters / Refresh" block (`:260-270`, `:281-291`). A small `useServerTable(base, filters)` would cover all three. This is the cost of row 0's partial merge.
- **DataTable props copied where `RecordTable` already exists, about 15 lines (soft).** `StaffPage.tsx:104-115`, `CollectionsReportPage.tsx:44-55` and `ReservationsReportPage.tsx:54-65` each pass the same six props (`firstColumnHeading`, `noMatches`, `clearLabel`, `queryPrefix`, `searchLabel`, `empty`). `RecordTable` sets exactly those (`records.tsx:140-149`).
- **Forced Sparkline, about 15 lines (soft).** `TradingReport.tsx:147-164`, covered in the row 0 table.
- **Hand-rolled confirm, about 10 lines (soft).** `MediaLibrary.tsx:154-168` builds a kit `Dialog` with two buttons. `SystemPage.tsx:190` and `Retention.tsx:87` use the kit `ConfirmDialog`.
- **Inline confirm for removing a panel, about 8 lines (soft).** `LookbookStudio.tsx:317-333` uses a `role="group"` confirm. The change only touches the unsaved draft, so it's defensible.
- **Leftover:** `records.tsx:155` (`c.label !== 'Image'`), 0 net lines.

**Not padding:** the translation workbench's stamp-based stale-import check and the CSV preview through the kit `FileDrop`, the lookbook editor (bilingual panels, ordering, versions, diff, scheduling in New York time), reconciliation (two sources that fail separately, with a mismatch filter), and retention (a confirmed policy change with optimistic rollback). These are what §10.1 asks for, and they're written compactly. Row 0 made office smaller: `operations-ui.tsx` −102, `records.tsx` −87, `OfficeWork.tsx` −47, `TableView.tsx` −28.

### packages/ui: clean (~6)

**Read:** the diffs of `DataTable.tsx`, `PageControls.tsx` and `CSV.tsx`; all of `Photograph.tsx` and `Choices.tsx` (Popover, Menu, Tooltip); the class names in `Charts.tsx`; and the top of `work.css`. I checked every kit export and every `work.css` class for callers.

**Concerns:**
- **Dead CSS, about 6 lines (firm).** `work.css:24-26`, `:27`, `:36` (`.kit-table-tools details …`) and `:37` (`.kit-menu button`).
- **Note:** `LoadingSkeleton` defaults to `className = 'work-skeleton'` (`PageControls.tsx:294`), but that class is styled in office's `features/work/work.css:19`. It's a small coupling, not padding.

**Not padding:** `Photograph.tsx` (19) is a real wrapper. It swaps in the media library's replacement and per-language alt text through `PhotoContext`, which row 13 needs. `useTableLocation` was extracted from code already inside `DataTable`.

### packages/legacy-ui: unchanged

No changes. Store credit uses the existing `OldCard` and `LegacyDataList`.

### packages/shared: clean (~0)

**Read:**
- in full: `contracts/translation.ts`, `lookbook.ts`, `customer-request.ts`, `media.ts`, `reconciliation.ts`, `retention.ts`, `letter-archive.ts`, `sizing.ts`, `directory.ts`, `labels.ts` and `csv.ts`;
- diffs: `customer-retail.ts`, `office-catalog.ts`, `office-operations.ts`, `vendor.ts`, `types.ts` and `jobs.ts`.

The contracts are small and built by composition. Every new export is used, though some only inside their own file as part of a type. `labels.ts` is a 23-row list of brands. It's a literal table, but it was moved out of `apps/web/src/features/home/data.ts` (−24) so the server can use it. That's net zero, and it's data, not logic.

### server: minor (~70)

**Read:**
- in full: `db/queries/translation-work.ts`, `media-library.ts`, `lookbooks.ts`, `customer-requests.ts`, `media-crops.ts`, `letter-archive.ts`, `customer-credit.ts`, `audit-retention.ts`, `reconciliation.ts`, `brand-directory.ts`, `sizing.ts` and `copy-sources.ts`, plus `routes/desk/customer-requests.ts`;
- diffs: `routes/office/work.ts`, `routes/web/editorial.ts`, `routes/system.ts`, `routes/office/office-jobs.ts`, `jobs/calendar.ts`, `search/sections.ts`, `db/queries/office-events.ts`, `office-system.ts`, `office/catalog-records.ts`, `db/index.ts`, and the new schemas and migrations.

**Concerns:**
- **Media library: a hardcoded table of where images are used, about 20 lines (soft).** `db/queries/media-library.ts:75-83` (`homeSlots`) and `:150-161` list the home page's hero, category and feature images, and the bar photo, by file name. They mirror what the storefront hardcodes, so the two will drift. It's a literal table standing in for discovery.
- **Media library: replacement chains, about 25 lines (soft, more than needed).** `effective()` at `:33-50` follows chains of replacements (A→B→C) and detects cycles. `:170-180` spreads uses back along each chain. `saveMedia` adds an advisory lock and a backdated-edit guard (`:227-235`). The spec asks to replace an image across its uses. A flat original → replacement map, with no chains, would do that in a third of the code.
- **Attendance worked out twice, about 15 lines (soft).** Row 0's `attendancePage` (`db/queries/office-events.ts:89-155`) works out booking status and seat totals in SQL. The JS version in `attendance()` (`:64-88`) stays for the export and `eventSeats`. The `EventSeats` summary block is copied (`:74-85` and `:136-147`).
- **Paging clamp copied again, about 12 lines (soft).** It appears at `brand-directory.ts:45-47`, `letter-archive.ts:42-44` (with 12 hard-coded), `media-library.ts:211-214` and `translation-work.ts:302-307`. `operationsPage` (`desk-retail.ts:24`) and `paginate` (`account.ts:43`) already do this. It continues a long-running habit in the repo (about 15 earlier copies).

**Note, not padding:** about 100 lines of seed-loading code count as product code because they aren't in a `seed` folder. They are `seedCustomerRequests` (`customer-requests.ts:20-39`), `seedLookbooks` and `queueFutureLookbooks` (`lookbooks.ts:31-69`), `seedCopySources` (`copy-sources.ts`), the seed-version blocks in `db/index.ts`, and the register parse in `reconciliation.ts:8-12`. The baseline was counted the same way.

**Not padding:** the translation import (field pairs per kind, digest stamps, a review history in `office-versions`, one transaction across record types), the crop cache (keyed by content hash, deduplicating in-flight renders, written atomically into `.data/media`), customer requests (versioned rows, `counterWrite` idempotency, audit rows, a 409 on version mismatch), retention (a run per month claimed with `onConflictDoNothing`, archives that stay readable through `archivedAt`), and search typo tolerance (one edit, `sections.ts:27-61`). All dense.

### shop-system: clean (0)

**Read:** the `ledger.ts` and `retail-routes.ts` diffs. The +7 is the per-line `cancel`/`when` rules and `whenChangedAt`. The phone filter came out.

### messaging: clean (0)

**Read:** `inbox-html.ts` in full, and the imports and helper use in `inbox.ts` and `recipients.ts`. The duplicates from M3x-2 are merged. `recipients.ts:83-87` (`options`) is now a 4-line loop over the shared `option`.

### scripts: unchanged

## Thin against the depth bar (not padding)

- ~~Page tests for rows 12 and 13.~~ **Author's correction: they're there.** `OfficePages.test.tsx:43-60` puts the media library and both translation workbenches in the `it.each(cases)` table at `:266`. That table checks each screen's loading layout, failure, retry and empty result. The media library also has an e2e spec, and the workbench has server tests.
- **Office roles.** The new office endpoints (`/media`, `/translations`, `/lookbooks`, `/reconciliation`) check the office session only (`server/routes/office/work.ts:35-39`), with no owner, marketing or developer check. **Author's note:** that's the house pattern for batch 1's and batch 2's office endpoints too. `staffSession(db, req, 'office')` admits office staff only, and finer checks exist only in System (`routes/system.ts`) and one action (`work.ts:114`). It's not new in M3x-3, so it's not a finding against it.
- **Customer requests page tests** cover intake and closure only, not the list's loading, empty and error states.
- **Smaller items (rows 4, 5, 6)** are light: +132, +86 and +50. Each does what its row says, with states and page tests.
- **Small UX gaps:** the lookbook error summary prints raw paths such as `panels.0.piece · …` (`LookbookStudio.tsx:204-211`). Reconciliation's "Choose another day" uses `document.querySelector` to focus the date field (`Reconciliation.tsx:149`).

## Worst examples

1. **Office table state is still split.** Office's `useWorkParams` (`OfficeWork.tsx:116-133`, router) sits beside the kit's `useTableLocation` (`DataTable.tsx:60-82`, history API). Both are used at once in `MediaLibrary.tsx:173-174` and `TranslationWorkbench.tsx:145-146`. `ServerTable.tsx` sits beside `DataTable`'s `serverTotal`. The query plumbing is written three times (`EventAttendance.tsx:72-81`, `TranslationWorkbench.tsx:145-163`, `MediaLibrary.tsx:173-187`). About 35 lines, and the two hooks can drift.
2. **The media library is built bigger than it needs to be.** `server/db/queries/media-library.ts:75-83` and `:150-161` hardcode the storefront's image slots. `:33-50` and `:227-235` add replacement chains, cycle detection, an advisory lock and a backdated-edit guard. About 45 lines.
3. **Attendance is worked out twice.** `server/db/queries/office-events.ts:89-155` works out status and totals in SQL. `attendance()` at `:64-88` still does it in JS, and the summary block is copied. About 15 lines. Close behind: the two-point Sparkline at `TradingReport.tsx:147-164`, about 15 lines.

## Total

About **180 strict lines** out of +4,937:
- **firm, about 15:** dead kit CSS (6) and row 0's required reformat (9, not feature work);
- **soft, about 165:** office plumbing and confirm duplication (about 75), the media library's literal tables and chain logic plus server duplication (about 70), the desk thread markup (about 10), and the web pager (about 9).

Without them, M3x-3 adds about 4,750 strict lines of real work. Taking all 180 off the final 50,660 leaves about 50,480, which is just under the 50,500 gate. Taking off only the firm 15 leaves 50,645.
