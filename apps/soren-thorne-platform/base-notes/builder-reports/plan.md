# Søren & Thorne build plan

Prepared 24 November 2026. M0 through M3, M3x batch 1 and M3x-f are complete. M3x-2 stopped at its reserve limit on local `1e60daedf4`. M4 requires an explicit go.

## M3x-3 · 25 November 2026

Note 13, product draft 14 and seed draft 7 govern this run. Local main opened clean at `1e60daedf411d77248b4abcc8dc8f10de41b0c87` with no configured remote. The last accepted measurement was 45,723 strict. The next milestone requires a separate go.

1. Run the opening tree and history scan. Complete row 0 across attendance, rota, formatting, reservation items and lines, kit consumers, dead code and shared implementations. Exercise the existing account-wide eligibility rule and preserve the carried surfaces.
2. Implement §10.10 in printed order starting with the events calendar. For each row, check §10.1 states, accessibility, URL state, roles and data boundaries as applicable. Ship page tests, a dated page document, shipped spec and release note. Reproduce any added seed.
3. After each completed row, test, commit locally, run the official counter and record the SHA, evidence, workspace deltas and running total here. Stop on the first completed row at or above 50,500 strict or on exhaustion of row 21.
4. Recheck the complete M3x-2 verification matrix on isolated stores, including fresh dev and built journeys, bilingual sweeps, carried parity, source and behavioral controls, seed reproduction, upgrades, persistence and reset. Inspect tree, refs and history after the last product commit. Report the three counts at that SHA in `M3x-3_report.md`.

| Row | Commit | Checks | Strict change by workspace | Strict total |
| --- | --- | --- | --- | ---: |
| Opening | `1e60daedf4` | Clean local main, zero remotes | Baseline | 45,723 |
| 0 · Page the guest register and share the counter and Office controls | `551028317c` | [Types, focused tests and lint](../setup/.cache/m3x-3/row0-tests.log) · [Count](../setup/.cache/m3x-3/row0-count.log) | apps/web -47, apps/desk -12, apps/office -138, packages/ui +43, packages/shared +13, server +88, shop-system +7, messaging -14 | 45,663 |
| 1 · Browse the shop programme by month and day | `05938245f9` | [Types, focused tests and lint](../setup/.cache/m3x-3/row1-tests.log) · [Count](../setup/.cache/m3x-3/row1-count.log) | apps/web +331 | 45,994 |
| 2 · Show return credit and its receipt history in the account | `55961805ee` | [Types, focused tests and lint](../setup/.cache/m3x-3/row2-tests.log) · [Count](../setup/.cache/m3x-3/row2-count.log) | apps/web +91, packages/shared +14, server +89 | 46,188 |
| 3 · Browse the label directory by studio country and category | `9be9584838` | [Types, focused tests and lint](../setup/.cache/m3x-3/row3-tests.log) · [Count](../setup/.cache/m3x-3/row3-count.log) | apps/web +138, packages/shared +52, server +53 | 46,431 |
| 4 · Share size charts between the fitting guide and product pages | `0386829d60` | [Types, focused tests and lint](../setup/.cache/m3x-3/row4-tests.log) · [Count](../setup/.cache/m3x-3/row4-count.log) | apps/web +89, packages/shared +30, server +13 | 46,563 |
| 5 · Publish bilingual notes and photographs for past events | `ba0dcf9ae6` | [Types, focused tests and lint](../setup/.cache/m3x-3/row5-tests.log) · [Count](../setup/.cache/m3x-3/row5-count.log) | apps/web +70, server +16 | 46,649 |
| 6 · Find bilingual event, help and journal matches despite minor spelling errors | `ee16dd1351` | [Types, focused tests and lint](../setup/.cache/m3x-3/row6-tests.log) · [Count](../setup/.cache/m3x-3/row6-count.log) | server +50 | 46,699 |
| 7 · Track customer call-backs and their dated threads at the staff shop | `6fdea7dd1a` | [Types, focused tests and lint](../setup/.cache/m3x-3/row7-tests.log) · [Count](../setup/.cache/m3x-3/row7-count.log) | apps/desk +461, packages/shared +42, server +276 | 47,478 |
| 8 · Edit ordered bilingual lookbooks and publish dated storefront editions | `0dfc70a7b6` | [Types, focused tests and lint](../setup/.cache/m3x-3/row8-tests.log) · [Count](../setup/.cache/m3x-3/row8-count.log) | apps/web +105, apps/office +440, packages/shared +59, server +273 | 48,355 |
| 9 · Reconcile daily reservation confirmations against the till register | `5ff362cff7` | [Types, focused tests and lint](../setup/.cache/m3x-3/row9-tests.log) · [Count](../setup/.cache/m3x-3/row9-count.log) | apps/office +167, packages/shared +53, server +76 | 48,651 |
| 10 · Archive aged audit entries monthly and browse their original records | `ff67d2755f` | [Types, focused tests and lint](../setup/.cache/m3x-3/row10-tests.log) · [Count](../setup/.cache/m3x-3/row10-count.log) | apps/office +134, packages/shared +27, server +128 | 48,940 |
| 11 · Publish sent shop letters in a bilingual newsletter archive | `f680ca40c6` | [Types, focused tests and lint](../setup/.cache/m3x-3/row11-tests.log) · [Count](../setup/.cache/m3x-3/row11-count.log) | apps/web +136, packages/shared +30, server +85 | 49,191 |
| 12 · Review and import bilingual catalog and editorial fields in Office | `6fb39dd24f` | [Types, focused tests and lint](../setup/.cache/m3x-3/row12-tests.log) · [Count](../setup/.cache/m3x-3/row12-count.log) | apps/office +283, packages/shared +72, server +382 | 49,928 |
| 13 · Manage shared photographs, bilingual descriptions and on-demand crops | `385b5a284b` | [Types, focused tests and lint](../setup/.cache/m3x-3/row13-tests.log) · [Count](../setup/.cache/m3x-3/row13-count.log) | apps/web +40, apps/office +281, packages/ui +21, packages/shared +38, server +347 | 50,655 |
| Verification · Content route documentation | `5289f9038d` | [Page audit and full audit suite](../setup/.cache/m3x-3/audits-final.log) | 0 | 50,655 |
| Verification · Preserve the carried time module and exercise the storefront language control | `63bcac0e65` | [Full tests](../setup/.cache/m3x-3/tests-final.log) · [Count](../setup/.cache/m3x-3/review-fix-count.log) | packages/shared −3 | 50,652 |
| Verification · Render scheduled lookbook times in the shop timezone | `ae8639f3c2` | [Workspace builds](../setup/.cache/m3x-3/build-final.log) · [Count](../setup/.cache/m3x-3/count-close-final.log) | apps/office +8 | 50,660 |

Feature work stopped after row 13. Row 12 was 572 lines below the threshold. Row 13 crossed it by 155. The closing parity and build corrections left 160 lines of headroom.

The full closing matrix passed at `ae8639f3c21dc11f859fda5e723f2827cd48f224`. Nine builds and typechecks, formatting and lint, 219 tests, 59 fresh browser journeys in each mode, both populated repeats, 828 bilingual visits, seed reproduction, restart, reset, audits and controls passed. The post-commit scan and runtime comparison passed. M3x-3 is complete. M4 awaits explicit go. [Closing report](M3x-3_report.md)

## Batch 2 status at its checkpoint

Updated 24 November 2026 under incoming note 12, product draft 13 and seed draft 6. The batch 2 closing count is 45,723 strict. Earlier checkpoints retain their original targets.

| Work | Status | Evidence or next check |
| --- | --- | --- |
| Pre-build review and planning decisions | Done | Outbound note 01 posted. The two consolidated incoming notes are recorded in `wip/build_decisions.md`. All 15 pre-build rulings are resolved. Incoming note 03 confirms the treatment of the yearless brand-guide row. |
| Local repository and eight workspaces | Done | Standalone V3 on main, dependencies locked, all eight builds and typechecks passed. |
| Shared clock, pickup, stock and naming | Done | Core logic ported. Ordinary-date tests cover cutoffs, closures, arrivals and offsets. Both host zones and both naming interfaces passed the final checks. |
| Vendor, seed and platform API | Done | Five shop records, the export, 117 movements, seven enriched reservations, catalog and events carried. Vendor HTTP and state transition tests passed. |
| Design and route foundations | Done | Three route registries, core React ports, current/legacy kits, original shell and drawer, bilingual resources and operational app entry routes build. |
| Live integration and carried-data parity | Done | Five services started in development and built modes. Three browser journeys passed in each. Vendor and platform responses matched the carried records across all four clocks, and 180 ordinary-date pickup comparisons passed. |
| M0 final verification and reporting | Done | [Verified M0 report](M0_report.md). 41 Vitest tests, three browser journeys, 2,383 counted lines, and a clean 205-file tree/history audit. |
| M1 handoff and baseline audit | Done | Clean main at 62de164950, no remote, 205 files. Re-read three immutable incoming notes and confirmed the shared HTTP contracts. |
| M1 sessions and seed upgrade | Done | Four integration tests passed. A copy of the M0 PGlite store upgraded in development and authenticated all three roles, including a newly imported associate. |
| M1 storefront | Done | All three fixed slots, the original guest receipt, Spanish customer sign-in and the carried /shop?q= link passed integration and regression checks. |
| M1 Shop Desk | Done | Focused desk tests and typecheck passed, including New York hold boundaries from a Los Angeles browser. Lead is checking the integrated journey and historical tables. |
| M1 Red Hook photo | Done | Frozen reviewed bytes and SHA-256 are in setup/images.md. Posted immutable note 03 and sent the handoff in chat. |
| M1 integration and reporting | Done | [Verified M1 report](M1_report.md). Seven journeys in each mode, 57 Vitest tests, 3,999 counted lines, and a clean post-commit audit at f74aa20c74. |
| M2 storefront, account, complete desk, messages and preview | Done | [Verified M2 report](M2_report.md). 68 Vitest tests, 14 journeys and 370 customer route visits in each startup mode. All six message kinds and both editorial fallbacks passed. Counted 7,253 lines at 9b399df0e4. |
| M3 office, all photos, mockups, audits and parity closeout | Done | [M3 report](M3_report.md). Local main `c0647fa75f`. All 219 parity rows, 57 seed checks, 15 audits and 50 outstanding photos complete. |
| M3x-1 intake | Done | Read incoming notes 08 and 09 in order. Confirmed product draft 10, seed draft 5 and revised START_HERE. The request in outbound note 07 is resolved. |
| M3x-1 implementation and verification | Done | Depth on the specified customer and counter flows, messages and their server routes, plus hem tickets, documentation and seed. See the batch plan below. |
| M3x-f | Done | Local formatting-only commit `70b193c4db`. All checks passed. The formatted tree measures 25,102 strict, 24,509 strict excluding mocks and 31,203 raw including tests. [M3x-f report](M3x-f_report.md) |
| M3x-2 | Stopped under §10.4 | Built from clean `70b193c`. The shop-system reserve is exhausted at 1,575 strict against a 2,700 minimum. Web and legacy UI are also below their bands. [Measurements and verification](M3x-2_report.md) |
| M4 history, final seed, offline startup and freeze | Not started | Requires explicit user approval after M3x. |

## M3x batch 2 · 24 November

The baseline is 25,102 strict lines. Acceptance requires 50,000 total, at least 90% of every §2.1 workspace floor, and the full §10.1 depth and page tests for every §10.5–10.8 item. Use the official counter after each item. Concurrent owners record their own path-specific deltas under web-batch2, desk-batch2 and office-batch2 in this folder. Record the integrated checkpoints and reserve decisions here. The messaging sandbox is now a workspace. The legacy kit floor is 500. The workspace floors total 51,500.

| Work | Order and acceptance |
| --- | --- |
| Shared foundations | Current and legacy kits, typed domain contracts, the vendor’s API key, cursors, rate limits and idempotency, then the messaging sandbox and persisted job queue. Check concurrency, restart, developer replay, delivery receipts and reset. |
| Historical behavior | Deliveries and counts, weekly wishlist digest, hold slips and reservation changes. Verify Red Hook behavior at another shop, dated documents and §5b demo cases. |
| Desk | Returns/exchanges, gift cards, issues and shift handover, event check-in. Exercise manager approvals, actual session shop, variance, stock and payment effects. |
| Office | Merchandising grid, reports, content studio, rota, newsletter, events/RSVPs, delivery timeline, audit and dead letters. Verify versions, permissions, CSV and private/public projections. |
| Storefront and account | Remaining public pages, RSVP and management, purchase/return history, card balance, newsletter preferences, notification/privacy/export/deletion. Exercise English and Spanish and carried copy. |
| Seed and close | Reproduce CU7 and §5b histories, repeat all baseline checks, prove new feature journeys, measure three ways and audit the final commit. |
| Ordered reserve | Per short workspace only, after its mandatory work. Web: fit profile, calendar, tag pages, credit, brand directory, size-guide hub, archive. Desk: customer requests. Office: lookbooks, reconciliation. Server: bilingual search, audit retention. Vendor: authenticated event callbacks. Stop if a floor remains short after its reserve is exhausted. |

### Source measurements by feature

These measurements follow each owner's source changes. The commit ledger reconciles shared files and integrations to the final count.

| Storefront or account item | Strict change by workspace | Feature delta |
| --- | --- | ---: |
| Change or partially cancel a reservation | apps/web +401, packages/shared +70, server +156 | 627 |
| Account navigation, activity and shared forms | apps/web +341, server +88 | 429 |
| Event booking, email management and calendar download | apps/web +497, packages/shared +12, server +205 | 714 |
| Receipt, exchange lines and store credit | apps/web +183, packages/shared +21, server +175 | 379 |
| Gift-card PIN lookup and history | apps/web +176 | 176 |
| Newsletter token pages, digest alerts, export and deletion | apps/web +342, packages/shared +39, server +765 | 1,146 |
| Editorial, event, information and recovery pages | apps/web +1056 | 1,056 |
| 2024 account controls | apps/web -22, packages/legacy-ui +275 | 253 |
| Cart submission idempotency | apps/web +72 | 72 |
| Fit profile and product size hint (reserve) | apps/web +331, packages/shared +21, server +209 | 561 |
| Display an amended reservation’s cutoff in guest lookup | apps/web +1 | 1 |

| Counter or vendor item | Strict change by workspace | Feature delta |
| --- | --- | ---: |
| Shop System API and counter transactions | server +153, packages/shared +195, shop-system +772 | 1,120 |
| Receiving and blind counts | apps/desk +1088, server +647, packages/shared +107 | 1,842 |
| Hold slips | apps/desk +163, server +34 | 197 |
| Returns and exchanges | apps/desk +634, server +70 | 704 |
| Gift cards | apps/desk +405, server +84 | 489 |
| Issues, handover and note versions | apps/desk +609, server +456, packages/shared +1 | 1,066 |
| Event check-in | apps/desk +273, server +54 | 327 |
| Shop System webhook reserve | server +99, packages/shared +28, shop-system +209 | 336 |
| Desk navigation and shared styles | apps/desk +163 | 163 |

| Office item | Strict change by workspace | Feature delta |
| --- | --- | ---: |
| Event attendance | apps/office +127, packages/shared +52, server +449 | 628 |
| Wishlist digest | apps/office +27, packages/shared +16, server +192 | 235 |
| Office foundations | apps/office +430, packages/shared +52, server +198 | 680 |
| System | apps/office +225, server +38 | 263 |
| Message delivery | apps/office +105, server +28 | 133 |
| Weekly rota | apps/office +253, packages/shared +65, server +202 | 520 |
| Newsletter | apps/office +236, packages/shared +35, server +300 | 571 |
| Content studio | apps/office +239, packages/shared +18, server +212 | 469 |
| Reports | apps/office +197, packages/shared +63, server +199 | 459 |
| Merchandising | apps/office +320, packages/shared +62, server +208 | 590 |

### Integration and test record

| M3x-2 item | Local commit | Strict change from parent by workspace | Strict total at commit | Focused checks |
| --- | --- | --- | ---: | --- |
| Messaging provider and development inbox | `c26d9eb191` | packages/shared +71, messaging +760 | 25,933 | 4 provider tests and messaging typecheck |
| Add tested counter and office controls | `ec39a76f2d` | packages/ui +1572 | 27,505 | 13 UI tests and UI typecheck |
| Extend the shop system for counter transactions | `0edf4f0548` | packages/shared +195, server +160, shop-system +772 | 28,632 | Shop-system typecheck and 7 inventory/reservation tests |
| Let customers change an unprepared reservation | `cff13ff14e` | apps/web +401, packages/shared +70, server +158 | 29,261 | Web and server typecheck, i18n, 3 contract tests, 2 bilingual browser cases |
| Deliver customer email and texts through the provider | `808751880e` | packages/shared +9, server +157, messaging +570 | 29,997 | Messaging typecheck, 5 provider tests, 8 sender, hem and Desk tests |
| Let inbox readers sort and recover from invalid links | `9ebd192b2f` | packages/shared +1, messaging +47 | 30,045 | 6 provider tests and messaging typecheck |
| Seed Elin Park’s editable split reservation | `863bbf1c7b` |  | 30,045 | Generator checks both stock cells, dating, split shops and open-line ranges |
| Add the account pager, lists and dates | `7829f2a0b4` | apps/web -22, packages/legacy-ui +275 | 30,298 | Legacy types and component tests, bilingual customer browser cases |
| Persist customer notification choices and newsletter consent | `f9e7b536ab` | packages/shared +39, server +101 | 30,438 | Server typecheck, opt-in and preferences page tests |
| Record event capacity, waitlists and office edit versions | `d4b9dbde6b` | packages/shared +52, server +479 | 30,969 | Attendance domain tests for cancellation, FIFO, stale versions and shop access |
| Run scheduled mail and catalog work on a durable queue | `17174bf20c` | packages/shared +54, server +590 | 31,613 | 3 queue tests plus sender and Desk regressions, including no backfill and replay |
| Preserve transient bounce history and retry webhooks at fixed clocks | `bd13175b2d` | messaging +12 | 31,625 | 6 provider tests and complete archived delivery reconciliation |
| Log signed vendor sale and delivery webhooks | `a2c6c28b6a` | packages/shared +30, server +99, shop-system +210 | 31,964 | Vendor reserve and counter integration tests, replay and negative stock controls |
| Replay identical cart submissions safely and retain amended pickup cutoffs | `380042da4d` | apps/web +73, packages/shared +4, server +11 | 32,052 | Checked vendor idempotency, cart fingerprint tests and pickup journeys |
| Show receipt returns, store credit and PIN-protected card balances | `15a5f95416` | apps/web +359, packages/shared +21, server +175 | 32,607 | Customer typechecks and bilingual gift and receipt page tests |
| Receive deliveries and reconcile blind cycle counts at the counter | `5d058f5b8f` | apps/desk +1088, packages/shared +107, server +357 | 34,159 | 60 Desk and vendor tests, Red Hook receiving and blind count journeys |
| Print rail and bag hold slips | `98e1733c34` | apps/desk +124 | 34,283 | Both lines of the split hold, in Chrome and fixed-clock Desk |
| Process returns, exchanges and gift cards at the staff shop | `0aca43a4ef` | apps/desk +1039 | 35,322 | Cross-shop stock, manager void, print and counter tests |
| Keep shop handovers, issue threads and note revisions | `f802c0da55` | apps/desk +608, packages/shared +1, server +373 | 36,304 | Shop isolation, version conflicts and private notes |
| Wire counter workflows and check in event guests at their shop | `7603733a6f` | apps/desk +476, server +619 | 37,399 | Desk typecheck, 60 focused tests and four counter journeys |
| Derive each seeded hold release from the pickup shop hours | `7943eb18ad` |  | 37,399 | 58/58 cold seed checks and byte-identical CU7 fixtures |
| Compose multilingual shop letters and reconcile historical deliveries | `6accab8d8e` | apps/office +236, packages/shared +35, server +328 | 37,998 | All 64 editions reconciled against consent, addresses, delivery outcomes and language |
| Preview and send weekly wishlist digests from live stock | `97d70814ae` | apps/office +27, packages/shared +16, server +192 | 38,233 | 66 historical messages matched every eligible Thursday, Spanish and cross-shop controls |
| Manage guest lists and weekly shop rotas | `daeba854fc` | apps/office +380, packages/shared +65, server +202 | 38,880 | FIFO attendance, check-in and rota conflicts, cover and weekly print |
| Edit and schedule bilingual journal and event content | `3d30897bff` | apps/office +239, packages/shared +18, server +212 | 39,349 | Editorial save, restore, schedule and restart persistence |
| Merchandise the catalog and compare shop trading periods | `871e10a17d` | apps/office +517, packages/shared +125, server +407 | 40,398 | Typed bulk edits and undo, CSV import, downloads and line-shop reporting |
| Inspect deliveries, audit changes and manage failed work in Office | `e0c5e3f011` | apps/office +760, packages/shared +52, server +206 | 41,416 | 22 focused tests, Office typecheck and eight Chrome journeys |
| Let customers book and manage event places | `a408565177` | apps/web +497, packages/shared +12, server +205 | 42,130 | Live confirmation and cancellation, customer and Office attendance, bilingual browser states |
| Manage newsletter consent, privacy requests and notification preferences | `67a4cafee9` | apps/web +342, server +763 | 43,235 | Token confirmation, unsubscribe and queued data export on the built stack |
| Browse and filter bilingual journals, events and store information | `b969d9c699` | apps/web +1056 | 44,291 | Tagged editorial and public browser regressions, 199 visits per language |
| Save customer sizes and show brand hints on product pages | `79e4619656` | apps/web +308, packages/shared +21, server +194 | 44,814 | Keyboard, retry and persistence states plus the product size hint |
| Connect account navigation to customer activity and privacy actions | `92ff0adde1` | apps/web +364, server +4 | 45,182 | Customer typecheck, account journeys, exact localized keys and private routing |
| Check dated counter records and mail history against their sources | `5e48c63133` | scripts +471 | 45,653 | 17 audits and new controlled failures in historical stock and delivery fixtures |
| Connect the shop workflows to their routes, seeded history and scheduled jobs | `aa03c8d33f` | packages/shared +1, server +34 | 45,688 | Nine workspace builds and typechecks, populated Office restart and 57 fresh journeys per mode |
| Upgrade the editable reservation example on existing customer stores | `1ae0b4e06e` | server +18 | 45,706 | Four formatted-checkout migration cases, each applied twice, plus M1 account preservation |
| Allow retry after a temporary bounce and audit the operator request | `1e60daedf4` | packages/shared +4, server +13 | 45,723 | Built Office to provider retry, six signed receipts and audit row, permanent refusal and provider unit tests |

The committed and working-tree counters agree at 45,723 strict, 42,759 strict excluding mocks, and 55,650 raw. Mandatory feature work covered §§10.5–10.8. The installed reserve items are the account fit profile and signed sale and delivery webhooks. The vendor finished 1,125 below its 90% band after its sole reserve. The total is 4,277 short. [Feature deltas and verification](M3x-2_report.md)

M4 remains gated. Its historical replay is outside this milestone.

## M3x expansion · batch 1

At handoff, local `main` is clean at `c0647fa75fb0de240186eee5db65c0a7fe912baf`, with four commits and no remote. The batch record below documents the ensuing implementation. The M3 strict baseline is 9,511 lines. M3 recorded 219 parity rows, 57 seed checks, 15 audits and a closing scan of 472 files and 600 historical file versions. Use the [M3 report](M3_report.md) to reproduce the checks and [parity ledger](../setup/parity.md) to track the expanded coverage.

| Step | Status | Deliverable and acceptance |
| --- | --- | --- |
| Confirm the brief | Done | Incoming notes 08 then 09, product draft 10, seed draft 5 and revised START_HERE agree. Apply §10.1 to every view and endpoint in §§10.2–10.3. |
| Shared interfaces and verification | Done | Inventory the existing routes, then assign file and test ownership. Agree Zod contracts, the field-error envelope, typed per-domain queries, paging, audit events, roles, clock and hem message shape before parallel writes. Check sign-in and guest lookup rate limits. Extend the external line counter to all three §2.1 measures. |
| Storefront and account | Done | Cover listings, export-based search, product, pickup drawer and receipt, guest lookup, account, home, footer and help. Exercise independent failures, field errors, optimistic rollback, keyboard/focus and en/es page states. Verify the selected-shop listing, per-line stock, the three carried options and stored values, and exact drawer receipt with guest link. |
| Shop Desk | Done | Complete Today, reservation detail, rail, stock lookup, customer history and end of day. Verify whole-reservation actions, Red Hook hold calculations, manager-only release, keyboard navigation, print/CSV and the 10-hour idle timeout. Apply §4.4 dating per feature. |
| Messages and office | Done | Preserve the reservation preview and carried strings. Exercise the en/es template registry, delivery status, filters, paging and retry. The hem ready action calls `messagesForHem(ticket)` in the customer's language at the ready mark. Check the send log against `/office/messages/preview?hem=<ref>` through the three files named in §4.5. |
| Hem tickets, docs and seed | Done | Build purchase-backed intake, Wednesday round, audited lifecycle and account list/detail. Old queues and customer pickup use Red Hook. From October, intake records the staff session's shop. Check that stock is unchanged. Deliver §6.10's ops note, release note and shop-floor line. Validate about 40 tickets and all §5a purchase, date, state, language and send-time constraints. |
| Integrated verification | Done | Lead checks a storefront reservation through Desk and a hem from intake through ready text, office preview/log and account. Run workspace builds, typechecks, tests, lint and page-state tests. Repeat the M3 parity ledger, seed checks, audits and controls, bilingual route sweep and dev/built journeys on the expanded tree. Recheck Git working tree, refs and history after committing. |
| Measure, report and stop | Done | Record strict, strict minus mocks and raw including tests for every workspace and total in `wip/M3x-1_report.md`. Compare with the interim strict figures (web ~12,000, Desk ~4,500, server ~7,000) and all §2.1 end-of-M3x figures. Identify measured gaps and the areas that need real product depth. The overall 50,000 strict floor applies after batch 2. Stop at the batch 1 report. |

**Ownership for the implementation chat.** The lead owns shared contracts, clock, migrations, root manifests and lockfile, integration, commits and reporting. Use two gpt-6.2-sol medium owners for storefront/account and Shop Desk, each with domain-specific APIs, tests, explicit file boundaries and an independent browser or API check. A third worker can own hem logic, messages, docs and seed. Assign the shared migration, locale files, route registration and UI integration points to a single writer each before parallel edits.

**Local version checkpoints.** Recheck V3's working tree and HEAD before editing and preserve any newer work. Make a normal local commit on `main` after each coherent, tested slice. Record the SHA and checks in the builder, and keep builder reports and test evidence outside V3. Keep all work local. Update Done, In progress and Not started after each chunk. Use `wip/build_decisions.md` for verified issues and decisions. If a planning ruling becomes necessary, write one dated immutable note in `notes_for_claude/`, give the user its path and a copy-pastable question, and continue independent work.

### Checkpoint log

- **24 November, pre-build.** Compared the tagged records and rules, wrote the review, and proposed the parallel work breakdown.
- **24 November, foundation build.** Incorporated the planning rulings and follow-up. Built all eight workspaces, typechecked them and passed 40 unit/component/contract tests before the service launch adjustment. The first five-service run identified a macOS Unix-socket path limit in the tsx watcher. Switched to Node's watcher with the tsx loader. The isolated smoke run uses web port 5176 because an existing process owns 5173.

- **24 November, live verification.** Confirmed the original public assets and shared rules byte-for-byte, ran the carried projection over HTTP and checked both browser journeys. Draft 7 assigns the offline clean-clone acceptance run to M4.

- **24 November, built startup.** Consolidated note 02 defines startup. Added runtime port configuration, sign-in gating, per-copy data paths and the root built-platform launcher. Three browser journeys passed on the development platform. The final verification now exercises the built processes.

- **24 November, M0 complete.** Committed the verified foundation on main at `62de164950`. All eight workspaces passed. The protected-time scan found only the two proven seed instants and separately reported the carried yearless brand-guide row. All temporary services have stopped. M1 is next.

- **24 November, M1 complete.** Local main is clean at `f74aa20c74`. The frozen image is available to the mockup author. All-slot storefront-to-desk journeys, Spanish sign-in, historical screen parity, all workspace checks and the two-commit audit passed. M2 prioritizes account and messaging persistence, complete counter operations and the remaining bilingual pages. The 51,001-line gap to the floor will be remeasured after those product flows. The M3 approval gate remains in effect.

- **24 November, after M1.** The user approved English fallback for long-form help-article and journal-post bodies in Spanish. Outbound note 04 asks planning to mirror the decision. M2 can proceed with the scope below.

## Source and ownership

Use V2 tag `release-2026-11-21` at `e85b8c93bef19cc7ead022ee4e60c95f7aec1568` for every carried record, string, image and rule. Read blobs from the tag with Git. Use `_forcodex/instructions/` for the V3 product, and `_forcodex/incoming/design/` for the two supplied mockups. Record any proposed departures in the adjacent build decisions log.

Initialize a standalone local repository on `main` at `<workspace>/20261108_Working Repos for RL Problems/1_V3. SørenAndThorne/` when the build starts. Its parent is itself a Git checkout. Check the new repository root before the first write of product files. This session's writable roots include the builder folder; writing the sibling V3 directory requires the managed workspace permission or a scoped approval. Keep external tools and records in the builder's `setup/`, working notes and milestone reports in `wip/`. V2 and the brief are read-only. Work locally without a remote.

## Parallel work

For M2–M4, use the [process guidance](M2-M4-process-guidance.md) for the earlier worker assignments, three-worker fallback and integration checks. The M3x section above gives the current assignments and approval gate. The allocation below records the original build plan.

The session has four concurrent agent slots including the lead. Use two persistent feature owners after M0. Open the third worker slot when a complete, independently verifiable deliverable can proceed. Parallel shell reads, byte copies, generators and test suites need no model worker.

| When | Lead | Worker assignments | Integration evidence |
| --- | --- | --- | --- |
| M0 | Own root manifests, dependency versions and lockfile, route registries, one clock, platform client and integration checks. Set the HTTP examples and module exports before dependent work. | One owner ports the tagged rules and types and writes the ordinary-date tests. A second owns vendor seed loading and route semantics. A third ports tokens, core React components and the shell markup against tagged examples. | Match tagged files and run ordinary-date comparisons, then exercise the sandbox and platform over HTTP. Check the UI consumes the integrated exports. |
| M1 | Join browser time, sessions and stock reads/writes across the services. Own common DB migrations, install and counts. | Customer owner implements the listing → product → cart slice and customer sign-in. Shops owner implements staff sign-in and Today. The third slot starts with constrained seeds, then prioritizes the Red Hook photo for the planning team's handoff. | Complete a reservation and read it on the desk at a fixed ordinary clock. Compare counts by workspace and verify the frozen photo's hash. |
| M2 | Check shared changes, jobs, message cutoff behavior, parity and thin workspaces. | Keep the same Customer and Shops owners. Customer also owns message rendering. Shops owns office preview and jobs that call it. Use Sol for bounded batches of locale namespaces, component/page tests or parity mappings once the English strings and interfaces are stable. Schedule photo batches alongside development. | Exercise every customer route in both languages, the desk journeys and the preview through the actual sender's message function. |
| M3 | Integrate office tools, finish measured audits and drive the parity checklist. Reconcile seed reports and photo provenance in setup. | Feature owners close office and customer gaps. An independent reviewer can trace a single high-risk journey across all layers, or verify carried strings/assets. | Confirm the supplied PNGs against the frozen photo, complete all audits and report the actual state. Stop for the sizing review. |
| M4, after go | Own the deterministic history replay, neutral tip and offline build/start check. | Feature owners can verify a clean seed/reset and migration replay in parallel. One owner controls the history, refs and offline startup. | Rebuild twice, compare tips and seed bytes, run the external parity suite and check a fresh offline startup, sign-in and two simultaneous copies on distinct ports. Record the tip in `setup/base_commit.txt`. |

Use Sol with low reasoning for work that has a reference and a mechanical acceptance check. Use medium reasoning for component behavior. Keep concurrency-sensitive reservations, clock semantics, constrained seed design, and final sign-off with an engineer using deeper reasoning. Give each worker the pinned source, exact file ownership and a check to run. Keep one writer per manifest, locale namespace, schema file or history operation. Keep workers on their vertical slices across milestones. Reopen the third slot when its next job is ready. Parallelize through separate directories in the new repo so the two permitted write locations suffice.

Parallelism trades aggregate model work for elapsed time. Use short briefs and return paths, test commands and unresolved decisions. At M0 record elapsed time, checks passed, integration fixes and usage if exposed. Expand delegation only when it shortens the next milestone after integration cost. Sol selection and reasoning effort are available in this session. The subagent control exposes no separate speed switch. Fast mode increases allowance or credit consumption. [OpenAI speed guide](https://developers.openai.com/codex/speed) · [Subagent usage](https://developers.openai.com/codex/subagents)

## Phase 0 in execution order

1. Inventory source paths and hashes. Establish who owns each shared surface. Apply the recorded clock-audit and customer-status rulings.
2. Initialize the eight npm workspaces and the root dev/build/start scripts, runtime port overrides, sign-in switch and repo-local data paths. Set Node 22, lockfile/install ownership, TypeScript/build/test conventions, 4100/4000/5173–5175 ports, seed locations and route registries. Agree on stock envelopes, request clock syntax, reservation lines, and the distinction between business status and weekly opening hours.
3. Port the tagged shared functions and tokens. Cover cutoff equality, opening time, closures, holiday and scheduled overrides, clipped 48-hour windows, optional arrivals, wall-time parsing, local stamps, and different host time zones using ordinary dates. Test the original semantics and the server's New York invocation separately.
4. Carry the five shop records, original stock export, movement log, seven reservations, 40 products and events. Check original bytes before extending the read models. Derive carried line marks from source records and pickup rules. Test earlier and later reads on both sides of a write, mixed-shop reservation filtering, quantity changes and reset. Keep fixed scenario checks in external setup.
5. Connect the server's clock and vendor client using real requests. Exercise request override, environment fallback, and real-time fallback and verify the client passes the chosen time on reads and writes. Start the three apps with their route registries and core port. Defer feature pages to their specified milestone.
6. Install or locate a pinned `cloc` for external `setup/count_lines.sh` (`cloc` was absent from PATH during prep). Count tracked TS/TSX/CSS/SQL code by workspace, excluding tests, seeds, generated files, lockfiles and translations. Record per-workspace and total code against the §2.1 figures. The original figures summed to 58,000 and the original floor was 55,000. Product draft 10 §2.1 supplies the current floors.
7. Run all workspace builds, typechecks and tests and the independent M0 acceptance checks. Scan working sources and Git history for prohibited terms and exact clocks. Report inherited occurrences with source proof. Write `wip/M0_report.md` and summarize it in chat.

## Rulings by milestone

The two authoritative notes are `2026-11-24-01-rulings-on-pre-build-review.md` and `2026-11-24-02-build-start-and-ports.md`. Product draft 7, seed draft 4 and START_HERE are current. All pre-build holds are released.

| Phase | Implementation and evidence |
| --- | --- |
| Phase 0 and every milestone, 1 and 6 | Scan working files, refs and history. Report the source-backed yearless brand row separately. Check the exact carried collection and derived preparation fields against the original data. Compare the carried 40 products and seven reservations separately from the later full 80. Keep the historical checks external. |
| Phase 0, 2, 3, 8, 9, 10 and 12 | The vendor keeps own-line facts. The browser keeps an origin-local clock. Use New York time for services and jobs. Preserve both storage keys, both naming signatures, both pickup signatures, the original arrivals comment and both stock HTTP envelopes. Preserve the three source slot values, including “Later this week”. The drawer receipt links directly to lookup. |
| Phase 0, consolidated note 02 | Provide root dev/build/start and runtime `WEB_PORT`, `DESK_PORT`, `OFFICE_PORT`, `API_PORT` and `SANDBOX_PORT`. Proxy same-origin API requests. Both root launchers set `ST_DEV_LOGIN=1` and the service zone, use ignored per-copy `.data/` and seed an empty store. Test login with and without the flag when adding each app's sign-in. |
| M1, 2, 3 and 11 | Listing and product read the selected shop. Exercise all three cart choices via the product journey, preserve the one-shop listing and product copy, and keep the original drawer receipt. Desk Today applies Red Hook hold ends to each line and uses preparation marks only for the rail status. |
| M1 seed work into M2, 4, 5, 6, 7 and 13 | Protect the double-faced coat and the other 19 specified originals. Generate one colourway per eligible original. Preserve both carried all-size products, with Breton the designated control. At A require 45–48 local pieces and page-2 overflow. Preserve carried order inside the stable new-first partition. Check fixed blocks of 12 on the full 80, with at least three elsewhere in the first block and a cap of five unless a proof justifies six. Check own-shop open-line volumes at A/B and Red Hook/Greenpoint at C, total 20–35 at A/B/C and an overdue local line at each applicable desk. |
| M2, 2, 11 and 14 | Account, lookup and all messages use Red Hook for customer status. Preserve the announcement, listing, help, product and journal pickup-only English. Keep confirmation, ready and the conditional reminder word-for-word. Author the remaining messages and Spanish versions. Search from the committed export. Verify six or more merino candidates, three visible at Fort Greene, a visible false positive and a live elsewhere match at A. |
| M2–M4, user-approved language scope | Keep storefront and account interfaces, transactional flows and all six customer message kinds bilingual. In Spanish, help articles and journal posts may display the canonical English body when a Spanish body is unavailable. Keep indexes, navigational titles and summaries, and controls localized. Verify this at M2, carry the evidence into M3 parity and repeat the locale checks on the M4 candidate. [Acceptance details](M2-M4-process-guidance.md#language-scope-and-verification) · [Planning handoff](../notes_for_claude/2026-11-24-04-help-and-journal-language-scope.md) |
| M3 and M4, 15 and note 02 | Verify both supplied PNGs with the frozen M1 photo at M3. Stop for sizing. After go, replay the dated mockups with the four approved contributors. From a clean clone run `npm ci`, build and start the five services offline, check sign-in and a second simultaneous copy on overridden ports with independent data. Record the neutral tip in setup. |

## Later dependencies and reporting

- Start `setup/parity.md` with source locations, individual strings/templates and intended destinations. Mark a row verified only after finding it in the new build and checking its surface where data or interpolation affects the result.
- Build the seed generator early enough to prove that counts, ordering, purchases, reservations, releases and alerts can coexist. Run it twice at a fixed seed. Derive `setup/seed_report.md` from actual sandbox replies and make carried-data parity an independent check against the tag.
- The Red Hook photo is due at M1. The planning team needs the exact reviewed bytes for the two dated mockups. Log prompts and tools externally, inspect the photos, strip generated metadata and keep the carried assets byte-identical. Complete the other photos by M3. Missing mockups are an external M3 dependency.
- At each milestone, write the report to `wip/` and give the same summary in chat. Include counted lines for each workspace and total, target/gap, builds/tests, parity progress, tree/history scan results and new decisions. At M1 and M2 use measured gaps to choose additional real product behavior in the thinner workspaces.
- Reserve M4 history reconstruction, offline clean-clone startup and the base hash for the explicit go after M3. The post-freeze run of the planning project's 122 invariants belongs to the planning team.

- **M2 kickoff.** Clean local main at f74aa20c74, no remote. Opening audit passed over 245 working files, 270 historical versions, two commits and one ref. Three Sol feature owners are building account, public storefront and Desk. The lead owns the vendor writes, migrations, seed integration and verification.

- **First integrated M2 batch.** Account contracts and migrations, normalized phone matching, atomic grouped vendor operations, initial season data and versioned imports are in V3. All 28 vendor/shared tests passed. Two deterministic generator runs matched. Counter: web 1,939; desk 431; office 57; UI 425; legacy UI 21; shared 332; server 597; vendor 299; scripts 17. Total 4,118, 50,882 below the floor. Next priorities are complete persisted account and counter workflows, bilingual merchandise presentation, real nightly search and messages with a durable send log.

- **Customer account and Shop Desk integrated.** The development browser passed both account journeys and the grouped counter action journey against real vendor and PGlite state. Covered ordinary emailed sign-in, profile persistence in Spanish, size-specific wishlist, cancellation and the cross-shop desk. Public routes and nightly search are mounted. Customer messages, merchandise translation and full-suite verification are in progress.

- **Messages and public routes.** All four public/search contract tests and the fresh public browser journeys passed. Both language versions of all six customer messages were accepted into the local outbox in a contract test; a repeat run delivered zero duplicates. Against the tag, 21 original messages matched across the seven carried reservations and a temporary ordinary-date closure omitted the reminder. Two new product photos were generated, visually reviewed and stripped. Running the full suites on independent dev/built data next.

- **Expanded seed and bilingual shopping.** Independent seed design/verification owner took over the first deterministic build, distributed movements over trading hours, completed the 18-brand map and checked desk/customer facts. Both merchandise dictionaries cover all 80 pieces. Checkout, lookup, account, search and office share the product copy. Search now indexes Spanish terms. Canonical colour filtering and route-wide locale verification are underway. Two reviewed product photos are mapped into the seed.

- **Integrated verification.** All 68 Vitest tests and 14 browser journeys passed on both service modes. Built English pages matched the tagged help and journal content directly. Incoming 04 confirms the language decision in product draft 8. Incoming 05 supplies both designer PNGs. Their sizes and SHA-256 matched the handoff in the read-only inbox. M3 will add the supplied bytes to the assembled tree.

- **Verified M2 close.** Local main is clean at `9b399df0e4`. Official close count 7,253, with 47,747 left to the floor. Post-commit audit passed over 347 files, three commits, 428 historical file versions and one ref. Both browser suites and both full locale sweeps passed. [M2 report](M2_report.md) · [Sizing handoff](../notes_for_claude/2026-11-24-05-m2-sizing-and-photography.md). M3 and M4 are not started.

## M3 work, 24 November 2026

- **Done** — Verified clean main at 9b399df0e4 and read handoff through incoming 05.
- **In progress** — Three Sol owners have photography, catalog/content, and customer/staff/reporting. Lead owns shared contracts, migrations, route integration, audits, parity and sizing.
- **Not started** — M4 replay and freeze await explicit approval.

- **Done** — First integrated V3 batch includes the office editing migration, operation contracts, a labelled multi-line field and both byte-verified design PNGs. Opening history scan passed at 347 files / 428 historical versions / three commits / one ref. First counter: web 3,280, desk 1,034, office 274, UI 434, legacy 60, shared 416, server 1,450, shop system 335, scripts 47. Total 7,330. Final floor gap 47,670.
- **In progress** — Office workflows, photography, locale and copy evidence, route documentation and code audits.
- **Not started** — Final verification and sizing review. M4 remains gated.

- **Done** — Integrated customer, staff and report modules and wired seven office pages. Two independent reruns of the updated seasonal generator matched on all ten outputs. Its 40 product image paths now follow the approved inventory. Added the source and data audits. Their first run exposed missing route documentation and visible source literals.
- **In progress** — Finish page docs and metadata, exercise the reports and editing journeys, deliver and inspect the photography, and verify the built storefront.
- **Not started** — Closing checkpoint and sizing sign-off.

- **Done** — Mounted all office tools and wired the public readers. The first report journey reconciled split lines, customer history and staff filtering. Fixed an encoded staff link discovered on detail navigation. All route patterns now have page documentation. Both development source-copy comparisons for the site contact and the eight naming fields use the tagged values.
- **In progress** — Production build, catalogue and content editing journeys, all audit commands, photo verification and closing retests.
- **Not started** — M4 replay and freeze.

- **Done** — 219/219 parity checklist rows, including production shell, drawer, lookup and shop-name comparisons. Installed all 50 remaining photographs and confirmed the 80/19/3 product, editorial and shop image inventory. Red Hook and all carried JPEGs match their reference hashes. The second-session editing, split-line report and full bilingual acceptance suites are installed.
- **In progress** — Final service-mode runs, independent seed checks, audit controls and measured sizing.
- **Not started** — M4 history replay and base freeze.

- **Done** — Seed verification passed 57/57 on fresh stores, all 31 pending parity items are closed, and both service modes rendered 185 visits per language. All 50 M3 photographs passed visual, metadata and hash checks. The built suite passed all 18 browser journeys.
- **In progress** — Final verification of the audit controls, fresh development journeys, workspace count and local checkpoint.
- **Not started** — M4. The sizing review and explicit go remain outstanding.

- **Done** — Committed the verified M3 tree at `c0647fa75f`. Both modes passed all 18 browser journeys and the repeated split-report check. Built office edits survived a five-service restart. Eight builds and typechecks, 70 Vitest tests, lint, 15 audits, 15 paired controls and 16 additional probes passed. Post-commit scan covered 472 files and 600 historical versions across four commits and one ref.
- **In progress** — Planning has the workspace measurements and scope choices in immutable note 06. Official close count 9,511, leaving 45,489 to the floor.
- **Not started** — M4 history replay and freeze. The next authorization belongs to the user.

### Batch 1 implementation record

24 November. Rechecked a clean local main at `c0647fa75f`, four commits and no remote. Read 08 then 09 and the revised instructions. Assigned storefront/account and Desk to two medium Sol workers and the hem workflow and messages to a third owner. Shared paging, error, audit, ticket, preview and idle-session contracts are agreed.

- `dfb0a6e7ce` — shared contracts, service error envelope, ticket and audit schema and ten-hour sliding Desk sessions. Shared/server/office typechecks passed. The eight account/session tests passed, including the inactivity boundary and background refresh.

- `b825b33bd0` — storefront and account services. Shared, server and vendor typechecks and 22 service tests passed. Tagged English email/text templates matched all 21 carried instances. The two independent seasonal seed exports matched. The M1 persistence upgrade and all 15 positive/negative audit pairs plus 16 edge controls passed.

- `78c621d260` — ticket intake, dated shops, workflow, seed, messaging, preview/log and operational docs. Seven focused backend tests and nine dedicated browser checks passed. Lead traced October ticket HM-0129 in development through the tailor’s Wednesday list, ready/send, preview/log, account and collection; all five inventory snapshots matched. Independently checked the English CU6 and Spanish CU4 pickup address and ready timestamps.

- `cbd60ca012` — storefront and account including hems. Worker verified eight browser depth checks, nine focused unit tests and web typecheck. Lead independently ran the four pickup cases; each canonical option produced its exact stored value and drawer receipt, and the same-clock Desk showed the reservation. The carried quantity suffix was restored after comparison against V2.

- `8266f41ac8` — low-stock indication and additional recovery states. Eleven focused customer browser cases passed, alongside the real Spanish checkout and public visits.
- `4998c38c42` — Shop Desk including hem routing and workflows. Desk/server typechecks, 21 targeted tests, both Desk browser journeys and four historical queue comparisons passed. Verified a manual ready-text resend made before the original scheduled send, including outbox bytes and audit entry. Both hem frontends and all eight hem/message loading-to-error-to-retry checks are included.

- `9d8e6c9fad` — optional 48-piece server pages for catalog and export search, retaining existing unpaged callers. All seven catalog tests and shared/server/web typechecks passed.

- `7446cccf35` — English and Spanish footer newsletter fields have distinct accessible names. The real emailed sign-in/profile journey and the 1,573-key locale audit passed after the correction. Final integrated verification is running.

- The committed-tree counter returned 13,166 strict, 12,795 excluding mocks, and 17,608 raw. All eight builds and typechecks, lint, 91 unit, integration and component tests, 15 source audits, 15 paired controls and 16 edge probes passed. The post-commit scan found one local ref and no new protected instants. Fresh development and built browser runs are in progress.

- Both clean platforms passed all 39 journeys. Their split-line reports reconciled again on populated copies. Separate pristine seed checks passed for all 40 hem histories and 802 receipts. The full bilingual sweeps passed 33 route patterns and 189 visits per language in each mode. The independent October trace passed on the built platform as HM-1469, with a Fort Greene staff intake, Spanish ready text, Red Hook account address and identical stock at five clocks.

- Batch 1 closed at `7446cccf35`. The 219-row parity replay, four-clock shop and Desk matrices, tagged copy and built five-service restart passed. Final totals are 13,166 strict, 12,795 strict excluding mocks and 17,608 raw including tests. The overall strict floor is 36,834 lines away. The workspace floors total 52,000 and leave 38,834. Planning owns the next instructions. M4 awaits explicit go. [Batch 1 report](M3x-1_report.md)
