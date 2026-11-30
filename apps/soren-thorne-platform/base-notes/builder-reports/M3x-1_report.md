# Søren & Thorne M3x batch 1

**Søren & Thorne enters batch 2 planning at 13,166 strict lines.** This is a gain of 3,655 over M3. The storefront, Desk and server are all below their batch 1 interim figures. The minimum for the end of M3x remains 36,834 lines away. This report covers product draft 10, seed draft 5 and both 24 November handoff notes.

V3 began on a clean local `main` at `c0647fa75fb0de240186eee5db65c0a7fe912baf`. Eight commits carry the batch through `7446cccf35c34966d7ed10e3d743ff5828409eb4`. The two medium Sol owners handled storefront/account and Shop Desk. A third owner took hem tickets and messages. The lead handled shared contracts, migrations, clock behavior, integration and the independent cross-platform checks. [Commit and check record](plan.md#batch-1-implementation-record)

## What was verified through the product

| Area | Observed behavior |
| --- | --- |
| Browse and search | The selected shop determines visible cards and available sizes. Facets, chips, counts, price sorting and 48-piece pages retain URL state. The keyboard overlay groups products, brands, journal and help and remembers recent searches. Search uses the export snapshot. Listings and checkout read live stock. Product pages cover zoom, size guidance, low stock, sold sizes, wishlist and restock feedback. “Newest” groups pieces flagged as new, then sorts ties by name. The catalog supplies no individual arrival timestamps. |
| Pickup | I booked a Greenpoint piece through the customer drawer and opened the same reservation in Fort Greene’s Desk session at the identical New York clock. I repeated the flow for `Today, after 3pm`, `Tomorrow, from 11am` and `Later this week`, checked the stored values, singular and plural receipt text, guest link and stock decrement. Spanish checkout saved the chosen language and canonical English slot. [Pickup run](../setup/.cache/m3x-1/dev/smoke.log) |
| Account and guest | The customer signed in with a real local email, saw distinct expired and consumed-link feedback, paged and filtered account data, selected a wishlist size, updated alerts, saved profile preferences and cancelled a whole reservation. Tests exercised distinct missing-reference, wrong-code and rate-limited guest lookups, rollback after failed writes, the cart stock conflict and retained input. Both the profile home shop and purchase label remained Red Hook. |
| Desk | Today shows all four counted queues with search, sort, keyboard navigation, bulk preparation and a printable pick list. Staff notes retain authorship and timestamps. Rail release requires a manager. Stock lookup displays the Red Hook column. Staff can review a customer’s purchases, reservations and hems, and export a dated end-of-day CSV. Authenticated foreground activity renews the ten-hour idle window. Passive refresh leaves the expiry alone. |
| Office messages | Reservation and hem previews share `apps/office/src/features/messages/PreviewPage.tsx`, `server/routes/office/messages-preview.ts` and `server/notifications/preview.ts`. The office log can filter and page deliveries, inspect their status and retry a failure. The ready action calls `messagesForHem(ticket)`. The message, preview, log and account all use the customer language and Red Hook’s pickup address where appropriate. |

### A hem from purchase to collection

I used Harper Ellis’s **Red Hook purchase P-8503** at a **Fort Greene** Desk session on 20 October. The intake recorded Jonas Berg and Fort Greene. The pair appeared on the Wednesday 21 October tailor list with a promised return of Wednesday 28 October. I marked it out, back and ready. The Spanish preview at `/office/messages/preview?hem=<ref>` matched the single sent log entry, including the complete message and both timestamps at **28 October, 13:08 New York time**. The account displayed **317 Van Brunt Street, Red Hook** at ready and collected. The full inventory maps at five clocks had identical hashes before and after the entire workflow. [Independent browser check](../setup/parity-test/counter-hem-journey.mjs) · [Development trace](../setup/.cache/m3x-1/dev/lead-hem.log) · [Built trace, HM-1469](../setup/.cache/m3x-1/persistence-restart/lead-hem.log)

At clock A, Greenpoint ticket **HM-1A2E** for CU4 had the Spanish product name *Jeans cortos de denim selvedge*. Fort Greene ticket **HM-1A81** for CU6 showed *Tapered Drill Trousers*. The queue exposed both across shops. The account for each customer gave Red Hook’s collection address. In both cases the ready mark, preview and logged send agreed at `2026-11-11T19:19:00.000Z`. [Account check](../setup/.cache/m3x-1/hem-check/accounts.log) · [Seed check](../setup/.cache/m3x-1/sweep-built/hem-seed.log)

All 40 seed histories link to eligible purchase lines. The intake totals are 33 at Red Hook, four at Fort Greene and three at Greenpoint. Pre-October intakes use Red Hook. October onward uses the intake staff member’s shop. Two qualifying pre-export purchases for CU4 and CU6 bring the combined receipt count to 802. At A there are four ready tickets across the three shops, plus tickets with the tailor and collected. The deterministic hem generator reproduced both tracked outputs byte for byte. The §6.10 materials are the October tailor-round operations note, 6 October intake release note and November shop-floor exchange. The carried alterations article passed its tagged English comparison. [Seed verifier](../setup/parity-test/hem-seed.mjs) · [Decisions](build_decisions.md)

## Source measures

Strict is cloc 2.06 code lines in TS, TSX, CSS and SQL. The second measure removes the vendor and messaging mocks from strict. The third counts physical lines, including tests, blanks and comments. Seeds, translations, generated output and lockfiles are excluded throughout. Shared end-to-end tests and root test configuration are separate rows so that the raw total reconciles. [Counter](../setup/count_lines.sh) · [Committed-tree measurements](../setup/.cache/m3x-1/count-close.txt)

| Workspace | Strict | Strict excluding mocks | Raw including tests | End-of-M3x workspace floor | Gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| apps/web | 4,095 | 4,095 | 4,584 | 17,000 | 12,905 |
| apps/desk | 2,329 | 2,329 | 2,870 | 7,000 | 4,671 |
| apps/office | 1,604 | 1,604 | 1,749 | 5,000 | 3,396 |
| packages/ui | 455 | 455 | 512 | 3,000 | 2,545 |
| packages/legacy-ui | 60 | 60 | 76 | 1,000 | 940 |
| packages/shared | 629 | 629 | 849 | 1,500 | 871 |
| server | 3,282 | 3,282 | 4,500 | 12,000 | 8,718 |
| shop-system | 371 | 0 | 492 | 3,000 | 2,629 |
| Messaging mock, due in batch 2 | 0 | 0 | 0 | 1,500 | 1,500 |
| scripts | 341 | 341 | 355 | 1,000 | 659 |
| tests | 0 | 0 | 1,614 | — | — |
| Root | 0 | 0 | 7 | — | — |
| **Total** | **13,166** | **12,795** | **17,608** | **52,000** | **38,834** |

| Interim comparison | M3 strict | Batch 1 strict | Gain | Batch 1 figure | Shortfall |
| --- | ---: | ---: | ---: | ---: | ---: |
| Storefront and account | 3,103 | 4,095 | 992 | ~12,000 | 7,905 |
| Shop Desk | 1,034 | 2,329 | 1,295 | ~4,500 | 2,171 |
| Server | 2,118 | 3,282 | 1,164 | ~7,000 | 3,718 |

Web and server together account for **21,623** of the gap to the workspace floors. The customer catalog currently knows whether a piece is new, while actual arrival histories could support dated merchandising. A customer purchase or service after its first handoff and a staff exception spanning multiple visits would exercise more account, counter and persistence behavior. Desk has scope for staff handover and unresolved work across days. On the office and server side, delivery failure histories, reconciliation of vendor changes and operational exception handling would provide concrete work for the office, service and future messaging mock. Reusable form, table and dialog behavior can grow the kits wherever these workflows require it. These are inputs for planning to scope batch 2.

## Verification and local history

All eight workspaces built and typechecked. Root lint passed. Vitest passed **91/91 in 26 files**. The dedicated page-state cases include independent stock and catalog errors, form rollback, the eight existing Desk screens and eight hem/message views. All **39/39 browser journeys passed in development and 39/39 on the built platform**, on separate databases, mail directories and vendor journals. The split-reservation office report passed a second time against each populated copy. [Unit and component tests](../setup/.cache/m3x-1/tests-close.log) · [Development journeys](../setup/.cache/m3x-1/journeys-dev/e2e.log) · [Built journeys](../setup/.cache/m3x-1/journeys-built/e2e.log)

The original seed suite passed **57/57**. Two seasonal exports matched on all ten outputs. Carried byte comparisons covered 50 public files and the pickup, time, stock and token sources. The live checks covered five shop records, 40 carried products, nine events, 117 movements, seven reservations with 11 lines, 180 ordinary pickup comparisons and A–D historical projections. A persisted M1 store upgraded twice and retained its edited account and wishlist. All **15 source audits**, **15 positive/negative control pairs** and **16 additional edge probes** passed. Both production language bundles contained all **1,573** strings for their locale. [Seed log](../setup/.cache/m3x-1/seed-close.log) · [Audit results](../setup/.cache/m3x-1/audits-close.log) · [Controls](../setup/.cache/m3x-1/controls-close.log)

The full customer sweep covered **33 route patterns and 189 visits per language per service mode**, or **756 visits**. Each run covered 80 products and 18 events, localized navigation, English fallback markings, account hems and a real reservation with stock restored after cancellation. On a separate built copy, staff changed a brand note and journal summary. All five services stopped. Fresh sessions after restart showed both edits in the office and on the public pages. [Language sweep](../setup/parity-test/customer-locales.md) · [Restart result](../setup/.cache/m3x-1/persistence-restart/office-verified.log)

All **219 carried parity rows** were rechecked. The inventory comparison covered 16 documents, 188 source-inventory strings and 139 further key mappings. Browser comparisons covered 62 carried cards, eight shop naming keys, scheduled Greenpoint hours, both receipt forms, ten help answers and three journal entries. All 21 carried reservation message instances matched the tag. The single-period reminder was suppressed. [Carried inventory](../setup/parity.md) · [Ledger results](../setup/.cache/m3x-1/ledger.log) · [Message results](../setup/.cache/m3x-1/message-copy.log)

| Historical clock | Desk prepare / rail / collected / overdue | Storefront visible at Red Hook / Fort Greene / Greenpoint |
| --- | --- | --- |
| A | 8 / 15 / 0 / 4 | 39 / 47 / 43 |
| B | 5 / 12 / 0 / 4 | 38 / 39 / 40 |
| C | 11 / 10 / 0 / 4 | 38 / 28 / 32 |
| D | 4 / 4 / 12 / 4 | 43 / 50 / 46 |

Both service modes matched all twelve shop/clock combinations, all Desk tabs and four guest lookup states. The copy comparison caught a lost cart quantity suffix during integration. The first integrated sign-in browser run exposed an ambiguous email label. Both fixes are in the final commit series and the complete suites passed on that tree. [Development matrix](../setup/.cache/m3x-1/sweep-dev/shop-screens.log) · [Built matrix](../setup/.cache/m3x-1/sweep-built/shop-screens.log)

The opening scan covered 472 working files and 600 historical versions in four commits. The post-commit tree/history audit covered **524 working files, 12 commits, 782 historical file versions and one ref**, local `main`. It found only the two permitted Red Hook instants and the inherited yearless examples on the verified brand-guide row. Git reported a clean worktree, no configured remote and a clean diff check. [Closing audit](../setup/.cache/m3x-1/scan-close.log)

Batch 2 is for planning to write into the instructions after this measurement. M4 remains gated on the user’s explicit go.
