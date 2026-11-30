# Office batch 2 measurements

## Attendance and digest domain verification

| Item | Strict change since formatting | Measured paths |
| --- | ---: | --- |
| Event attendance | 517 | apps/office/src/features/work/EventAttendance.tsx, packages/shared/contracts/office-work.ts, server/db/migrations/2025-04-17-event-attendance.sql, server/db/queries/office-events.ts, server/db/seed-office-work.ts |
| Wishlist digest | 234 | apps/office/src/features/messages/PreviewPage.tsx, packages/shared/contracts/messages.ts, server/db/queries/office-digest.ts, server/notifications/digest.ts, server/notifications/index.ts, server/notifications/preview.ts |
| Office foundations | 513 | apps/office/src/features/work/OfficeWork.tsx, apps/office/src/features/work/work.css, apps/office/src/main.tsx, apps/office/src/routes.ts, packages/shared/contracts/office-operations.ts, server/db/migrations/2024-05-02-office-editions.sql, server/db/office-schema.ts, server/db/queries/office-versions.ts, server/routes/office/work.ts |
| Message delivery | 99 | apps/office/src/features/messages/DeliveryHistory.tsx, apps/office/src/features/messages/SendLogPage.tsx |
| System | 223 | apps/office/src/features/work/SystemPage.tsx, server/db/queries/office-system.ts |
| Weekly rota | 438 | apps/office/src/features/work/RotaPage.tsx, packages/shared/contracts/office-rota.ts, server/db/queries/office-rota.ts |
| Newsletter | 426 | apps/office/src/features/work/NewsletterPage.tsx, packages/shared/contracts/office-newsletter.ts, server/db/queries/office-newsletter.ts |
| Content studio | 5 | apps/office/src/features/content/pages.tsx |
| Merchandising | 0 |  |
| Reports | 0 |  |

Global count in the shared checkout

```
workspace                    strict  no mocks      raw    floor      gap
apps/web                       9471      9471    10067    17000     7529
apps/desk                      4530      4530     5273     7000     2470
apps/office                    4219      4219     4365     5000      781
packages/ui                    2787      2787     3094     3000      213
packages/legacy-ui              134       134      155      500      366
packages/shared                1464      1464     1816     1500       36
server                         6752      6752     8616    12000     5248
shop-system                    1367         0     1622     3000     1633
messaging                       760         0      857     1500      740
scripts                         535       535      549     1000      465
tests                             0         0     2477        0        0
(root)                            0         0       15        0        0
total                         32019     29892    38906    51500    19481
End-of-M3x strict minimum: 50000. Shortfall: 17981.
```

## Studio merchandising and trading integrated

| Item | Strict change since formatting | Measured paths |
| --- | ---: | --- |
| Event attendance | 519 | apps/office/src/features/work/EventAttendance.tsx, packages/shared/contracts/office-work.ts, server/db/migrations/2025-04-17-event-attendance.sql, server/db/queries/office-events.ts, server/db/seed-office-work.ts |
| Wishlist digest | 234 | apps/office/src/features/messages/PreviewPage.tsx, packages/shared/contracts/messages.ts, server/db/queries/office-digest.ts, server/notifications/digest.ts, server/notifications/index.ts, server/notifications/preview.ts |
| Office foundations | 741 | apps/office/src/features/catalog/pages.tsx, apps/office/src/features/reports/ReportsPage.tsx, apps/office/src/features/work/OfficeWork.tsx, apps/office/src/features/work/work.css, apps/office/src/main.tsx, apps/office/src/routes.ts, packages/shared/contracts/office-operations.ts, server/db/migrations/2024-05-02-office-editions.sql, server/db/office-schema.ts, server/db/queries/office-historical-mail.ts, server/db/queries/office-versions.ts, server/routes/office/content.ts, server/routes/office/office-jobs.ts, server/routes/office/work.ts |
| Message delivery | 105 | apps/office/src/features/messages/DeliveryHistory.tsx, apps/office/src/features/messages/SendLogPage.tsx |
| System | 225 | apps/office/src/features/work/SystemPage.tsx, server/db/queries/office-system.ts |
| Weekly rota | 438 | apps/office/src/features/work/RotaPage.tsx, packages/shared/contracts/office-rota.ts, server/db/queries/office-rota.ts |
| Newsletter | 428 | apps/office/src/features/work/NewsletterPage.tsx, packages/shared/contracts/office-newsletter.ts, server/db/queries/office-newsletter.ts |
| Content studio | 389 | apps/office/src/features/content/StudioTools.tsx, apps/office/src/features/content/pages.tsx, packages/shared/contracts/office-studio.ts, server/db/queries/office-studio.ts |
| Merchandising | 515 | apps/office/src/features/catalog/MerchGrid.tsx, packages/shared/contracts/office-merch.ts, server/db/queries/office-merch.ts |
| Reports | 411 | apps/office/src/features/reports/TradingReport.tsx, packages/shared/contracts/office-trading.ts, server/db/queries/office-trading.ts |

Global count in the shared checkout

```
workspace                    strict  no mocks      raw    floor      gap
apps/web                      11218     11218    11838    17000     5782
apps/desk                      5856      5856     6635     7000     1144
apps/office                    4868      4868     5014     5000      132
packages/ui                    2787      2787     3094     3000      213
packages/legacy-ui              134       134      155      500      366
packages/shared                1832      1832     2192     1500        0
server                        10417     10417    12506    12000     1583
shop-system                    1365         0     1620     3000     1635
messaging                       760         0      857     1500      740
scripts                         535       535      549     1000      465
tests                             0         0     2477        0        0
(root)                            0         0       15        0        0
total                         39772     37647    46952    51500    11728
End-of-M3x strict minimum: 50000. Shortfall: 10228.
```

## Final item inventory and verification

Changes are measured against the formatted baseline `70b193c` with strict source inclusion and cloc 2.06. The inventory lists every authored path once, including fixtures, documentation and tests. Event attendance was implemented first, followed by digest, shared integration, System and message history, rota, newsletter, studio, reports and merchandising. The final archive reconciliation and regression pass cover these same items.

| Item | Office | Shared | Server | Strict delta |
| --- | ---: | ---: | ---: | ---: |
| Event attendance | 127 | 52 | 449 | 628 |
| Wishlist digest | 27 | 16 | 192 | 235 |
| Office foundations | 430 | 52 | 198 | 680 |
| System | 225 | 0 | 38 | 263 |
| Message delivery | 105 | 0 | 28 | 133 |
| Weekly rota | 253 | 65 | 202 | 520 |
| Newsletter | 236 | 35 | 300 | 571 |
| Content studio | 239 | 18 | 212 | 469 |
| Reports | 197 | 63 | 199 | 459 |
| Merchandising | 320 | 62 | 208 | 590 |
| **Total** | **2159** | **363** | **2026** | **4548** |

The shared work router contains the authenticated handlers for several items. Its lines are counted once under Office foundations. The event job adapter also binds digest, newsletter and scheduled publication handlers. Shared release notes are listed once. The unchanged dispatcher `server/routes/office/messages-preview.ts` continues to call the preview parser and registry. Root seed registration, provider transport and queue persistence are lead-owned.

### Event attendance

- `apps/office/src/features/work/EventAttendance.tsx`
- `docs/pages/office/event-attendance.md`
- `docs/specs/2025-04-08-guest-list.md`
- `packages/shared/contracts/office-work.ts`
- `server/db/migrations/2025-04-17-event-attendance.sql`
- `server/db/queries/office-events.test.ts`
- `server/db/queries/office-events.ts`
- `server/db/seed-office-work.ts`
- `server/routes/office/office-jobs.ts`

### Wishlist digest

- `apps/office/src/features/messages/PreviewPage.tsx`
- `docs/pages/office/wishlist-preview.md`
- `packages/shared/contracts/messages.ts`
- `server/db/queries/office-digest.ts`
- `server/db/seed/office-wishlists.json`
- `server/notifications/digest.test.ts`
- `server/notifications/digest.ts`
- `server/notifications/index.ts`
- `server/notifications/preview.ts`
- `shop-system/seed/digest-movements.json`

### Office foundations

- `apps/office/src/features/work/OfficePages.test.tsx`
- `apps/office/src/features/work/OfficeWork.tsx`
- `apps/office/src/features/work/ServerTable.tsx`
- `apps/office/src/features/work/TableView.tsx`
- `apps/office/src/features/work/work.css`
- `apps/office/src/main.tsx`
- `apps/office/src/routes.ts`
- `docs/releases/2026-10-15-office-operations.md`
- `packages/shared/contracts/office-operations.ts`
- `server/db/migrations/2024-05-02-office-editions.sql`
- `server/db/office-schema.ts`
- `server/db/queries/office-operations.test.ts`
- `server/db/queries/office-versions.ts`
- `server/routes/office/work.ts`
- `tests/e2e/office-batch-two.spec.ts`

### System

- `apps/office/src/features/work/SystemPage.tsx`
- `docs/pages/office/system.md`
- `server/db/queries/office-system.ts`

### Message delivery

- `apps/office/src/features/messages/DeliveryHistory.tsx`
- `apps/office/src/features/messages/SendLogPage.tsx`
- `docs/pages/office/delivery-history.md`
- `docs/specs/2026-02-19-delivery-trail.md`
- `messaging/seed/history.json`
- `server/db/queries/office-mail.test.ts`
- `server/db/queries/office-outbox.ts`
- `server/db/seed/office-deliveries.json`

### Weekly rota

- `apps/office/src/features/staff/StaffPage.tsx`
- `apps/office/src/features/work/RotaPage.tsx`
- `docs/pages/office/staff-rota.md`
- `docs/specs/2026-10-05-rota.md`
- `packages/shared/contracts/office-rota.ts`
- `server/db/queries/office-rota-seed.ts`
- `server/db/queries/office-rota.ts`

### Newsletter

- `apps/office/src/features/work/NewsletterPage.tsx`
- `docs/pages/office/newsletter.md`
- `docs/releases/2024-05-02-first-shop-letter.md`
- `docs/specs/2024-05-01-shop-letter.md`
- `packages/shared/contracts/office-newsletter.ts`
- `server/db/queries/office-historical-mail.ts`
- `server/db/queries/office-newsletter.ts`
- `server/db/seed/office-campaigns.json`
- `server/db/seed/office-subscribers.json`

### Content studio

- `apps/office/src/features/content/StudioTools.tsx`
- `apps/office/src/features/content/pages.tsx`
- `docs/pages/office/publication-studio.md`
- `docs/releases/2025-06-19-studio-and-guest-lists.md`
- `docs/specs/2025-06-10-editing-and-publishing.md`
- `packages/shared/contracts/office-studio.ts`
- `server/db/queries/office-studio-seed.ts`
- `server/db/queries/office-studio.ts`
- `server/routes/office/content.ts`

### Reports

- `apps/office/src/features/reports/ReportsPage.tsx`
- `apps/office/src/features/reports/TradingReport.tsx`
- `apps/office/src/features/reports/operations-ui.tsx`
- `docs/pages/office/trading-reports.md`
- `packages/shared/contracts/office-trading.ts`
- `server/db/queries/office-trading.ts`

### Merchandising

- `apps/office/src/features/catalog/MerchGrid.tsx`
- `apps/office/src/features/catalog/pages.tsx`
- `apps/office/src/features/catalog/records.tsx`
- `docs/pages/office/merchandising.md`
- `docs/specs/2025-09-09-merchandising-reports.md`
- `packages/shared/contracts/office-merch.ts`
- `server/db/queries/office-merch.ts`

### Shared checkout at final Office verification

```
workspace                    strict  no mocks      raw    floor      gap
apps/web                      12448     12448    13125    17000     4552
apps/desk                      7865      7865     9047     7000        0
apps/office                    5163      5163     5562     5000        0
packages/ui                    2787      2787     3094     3000      213
packages/legacy-ui              409       409      530      500       91
packages/shared                1901      1901     2266     1500        0
server                        11146     11146    13890    12000      854
shop-system                    1575         0     2245     3000     1425
messaging                      1389         0     1529     1500      111
scripts                        1006      1006     1067     1000        0
tests                             0         0     3225        0        0
(root)                            0         0       15        0        0
total                         45689     42725    55595    51500     5811
End-of-M3x strict minimum: 50000. Shortfall: 4311.
```

### Verification record

| Scope | Result |
| --- | --- |
| Office and server builds and typechecks | Passed under the pinned Node 22 toolchain. Vite reported a 523.89 kB minified Office entry bundle. |
| Source checks | Owned TS, TSX, CSS and SQL passed the repository Prettier check. All owned TS/TSX passed ESLint. The final seed query also passed both checks and server typechecking separately. |
| Focused domain and component suites | 22/22 passed across five files. The 13 Office component cases exercise loading, error, retry and empty states, plus live stock service failure. Domain cases cover FIFO attendance, cover approval, atomic catalog changes, editorial restore and scheduled publishing, stock-based sends, subscriber selection, retry/receipt accounting, returns and audit filtering. |
| Development browser | 8/8 passed in Chrome across `office-batch-two.spec.ts`, `office-operations.spec.ts` and `office-catalog-content.spec.ts`. These include an actual downloadable report, a Spanish digest-to-provider journey, cover/historical campaign/editorial views, audit authorization, carried catalog editing and the sale/reservation reconciliation report. |
| Fresh database and provider archive | 14,873 unique platform rows matched 14,873 provider timelines, recipients, languages, subjects and bodies. Each of 64 newsletter editions matched its eligible recipients at send time and its outcomes. The 400 subscription histories give 14,769 newsletter sends. The archive also carries 66 wishlist digests and 38 hem texts. Two soft bounces followed by a hard bounce on one subscriber leave one suppression. |
| Weekly history | Replayed every Thursday from August 2025 through the last seeded week in December 2026 against the completed vendor ledger and dated saved sizes. The replay reproduced all 66 digest recipients and message bodies. On November 19 CU1’s saved S returned at Fort Greene only, while CU9 and CU17 received Spanish mail. CU1 received the December 3 Red Hook digest. |
| Seed performance | The initial full mail archive loader exceeded test fixture deadlines when the wider suite and builds ran concurrently. The final loader inserts deliveries and newsletter preference-token hashes together through one parameterized PostgreSQL recordset per 100 envelopes. The final focused run took 5.8 seconds and the independent fresh database, provider and weekly-history check took 7.65 seconds. |

The builder verifier is `setup/parity-test/office-batch2-seed.mjs`. From the V3 root, invoke it with `TZ=America/New_York node --import tsx` and its absolute path. The focused check runs `TZ=America/New_York node_modules/.bin/vitest run server/db/queries/office-*.test.ts server/notifications/digest.test.ts apps/office/src/features/work/OfficePages.test.tsx --maxWorkers 2`. Evidence lives under `setup/.cache/m3x-2/` in `office-focused-final.log`, `office-regression-final/.last-run.json`, `office-full-seed-check.txt`, `office-build-final.log`, `office-typecheck-final.log` and `office-format-final.log`.

The final full Playwright sweep used two fresh stacks after the root workspace build. Both discovered all 57 tests across 18 files. Development passed 57/57 in 3.0 minutes. Built preview and the bundled services passed 57/57 in 2.8 minutes. Each stack used its own database, vendor journal and provider history. Both final result files record zero failed tests. All twelve service ports were released afterward. The logs, Playwright results and shutdown evidence are in `setup/.cache/m3x-2/journeys-final-dev/` and `setup/.cache/m3x-2/journeys-final-built/`.

After the persisted-customer migration and provider response corrections, the clean release candidate `1e60daedf411d77248b4abcc8dc8f10de41b0c87` passed the split-report journey again in both previously exercised databases. Development took 4.2 seconds and built took 3.0 seconds. Two additional empty stores then ran the entire suite on that SHA. Development passed 57/57 in 2.4 minutes and built passed 57/57 in 2.1 minutes. All four runs include their starting commit, full log, Playwright result and confirmation that all six ports were released. Evidence directories are `setup/.cache/m3x-2/journeys-repeat-dev/`, `journeys-repeat-built/`, `journeys-close-dev/` and `journeys-close-built/` under the same cache root.
