# Søren & Thorne M3x-2 report

**Stopped under product §10.4.** V3 reached **45,723 strict lines**, 4,277 below 50,000. Seven of ten workspaces reached their 90% band. The shop system reached 1,575 after its sole reserve item, leaving 1,125 to its 2,700 minimum. The storefront and account are 2,852 below their band and the legacy kit is 41 below. The milestone remains unaccepted.

Local `main` opened clean at `70b193c4db` and closed clean at `1e60daedf411d77248b4abcc8dc8f10de41b0c87`, after 36 local commits. The change from the formatted baseline is **+20,621 strict**, **+18,250 strict excluding mocks**, and **+24,447 raw**. The §10.9 work delivered the web fit profile with brand size hints and the shop system’s authenticated sale and delivery webhooks. Later web reserve entries were still available when the shop-system stop condition was reached.

## Counts at local main

The first column counts code lines in TS, TSX, CSS and SQL using cloc 2.06. The second removes both local service mocks. Raw includes tests, blank lines and comments in the same file types. Seed data, translations, lockfiles, generated files and build output are excluded. Tests inside a workspace contribute to its raw count. The 51,500 sum of workspace floors and the independent 50,000 acceptance threshold both come from draft 13. [Committed count](../setup/.cache/m3x-2/count-close.txt) · [Identical working-tree count](../setup/.cache/m3x-2/count-working-close.txt)

| Workspace | Strict | Strict excluding mocks | Raw including tests | Full floor | Minimum under §10.4 | Missing for acceptance |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| apps/web | 12,448 | 12,448 | 13,125 | 17,000 | 15,300 | 2,852 |
| apps/desk | 7,865 | 7,865 | 9,047 | 7,000 | 6,300 | 0 |
| apps/office | 5,163 | 5,163 | 5,562 | 5,000 | 4,500 | 0 |
| packages/ui | 2,787 | 2,787 | 3,094 | 3,000 | 2,700 | 0 |
| packages/legacy-ui | 409 | 409 | 530 | 500 | 450 | 41 |
| packages/shared | 1,904 | 1,904 | 2,269 | 1,500 | 1,350 | 0 |
| server | 11,177 | 11,177 | 13,921 | 12,000 | 10,800 | 0 |
| shop-system | 1,575 | 0 | 2,245 | 3,000 | 2,700 | 1,125 |
| messaging | 1,389 | 0 | 1,550 | 1,500 | 1,350 | 0 |
| scripts | 1,006 | 1,006 | 1,067 | 1,000 | 900 | 0 |
| tests | 0 | 0 | 3,225 | — | — | — |
| Root test configuration | 0 | 0 | 15 | — | — | — |
| **Total** | **45,723** | **42,759** | **55,650** | **51,500** | **50,000 overall** | **4,277** |

The overall shortfall to the sum of full floors is 5,777 after surpluses in other workspaces. Desk, Office, shared contracts and scripts exceed their full floors. The current UI kit, server and messaging are inside the permitted band. The legacy kit has no listed reserve of its own.

## Product and acceptance

- **Storefront and account.** Customers can change an unprepared reservation, manage an RSVP by link or account, retrieve receipts and returns, check a gift card by PIN, manage newsletter consent, request an export and confirm deletion. Public journal and event navigation preserve language and linking across pages. The fit profile is the first web reserve. Later approved web scope starts with the event calendar and journal tag pages.
- **Desk.** Receiving and blind counts use Red Hook at every counter. Hold slips show all reservation lines with Red Hook details. October returns and exchanges, gift cards, issues, handover and event check-in use the session’s shop wherever the operation is shop-specific. Staff and managers have separate approval paths.
- **Office.** The catalog supports bulk edits, CSV preview and undo. The reports compare shop activity over time. The studio handles revisions and scheduled publishing, and the rota supports cover requests. The newsletter, guest lists, delivery timeline, audit and queue views exercise the corresponding services.
- **Services and controls.** Both sandboxes run locally. The vendor handles keyed, paged reads and idempotent counter writes. Its reserve callbacks log signed sale and delivery events. The messaging provider supplies dated delivery events, suppression, retry and an inbox. The job queue persists retries, leases, explicit replay and missed work. Historical screens use their request clock. The current and legacy kits serve the new pages.
- **Depth still open.** The passing tests cover real writes and page states. Two §10.1 gaps are visible in the stopped tree. Event attendance pages and sorts the fetched guest list in the browser, and its Office endpoint still returns the full list. The rota shift editor shows server rejection in its feedback area, while its date, time and duty inputs bind their inline errors only to client validation. The full per-endpoint and per-form depth gate remains open alongside the line gates.

## Lines added by item

The following tables preserve the owners’ feature measurements. A cross-cutting file can contribute to more than one workflow over time. The commit table below gives a separate, additive reconciliation to the closing total. Documentation, seed JSON, translations and test files contribute zero strict lines. [Storefront measurements and paths](web-batch2.md) · [Desk measurements and paths](desk-batch2.md) · [Office measurements and paths](office-batch2.md)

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

### Committed checkpoints

Each row compares a commit against its own parent and counts each code change once. Shared registrations land with their integrations. For example, the fit profile measurement includes its additions to the account router and privacy paths, which landed across several commits. The opening total is 25,102. [Plan with commands and focused checks](plan.md)

| Item | Local SHA | Strict change by workspace | Cumulative strict |
| --- | --- | --- | ---: |
| Messaging provider and development inbox | `c26d9eb191` | packages/shared +71, messaging +760 | 25,933 |
| Add tested counter and office controls | `ec39a76f2d` | packages/ui +1572 | 27,505 |
| Extend the shop system for counter transactions | `0edf4f0548` | packages/shared +195, server +160, shop-system +772 | 28,632 |
| Let customers change an unprepared reservation | `cff13ff14e` | apps/web +401, packages/shared +70, server +158 | 29,261 |
| Deliver customer email and texts through the provider | `808751880e` | packages/shared +9, server +157, messaging +570 | 29,997 |
| Let inbox readers sort and recover from invalid links | `9ebd192b2f` | packages/shared +1, messaging +47 | 30,045 |
| Seed Elin Park’s editable split reservation | `863bbf1c7b` | 0 (seed data) | 30,045 |
| Add the account pager, lists and dates | `7829f2a0b4` | apps/web -22, packages/legacy-ui +275 | 30,298 |
| Persist customer notification choices and newsletter consent | `f9e7b536ab` | packages/shared +39, server +101 | 30,438 |
| Record event capacity, waitlists and office edit versions | `d4b9dbde6b` | packages/shared +52, server +479 | 30,969 |
| Run scheduled mail and catalog work on a durable queue | `17174bf20c` | packages/shared +54, server +590 | 31,613 |
| Preserve transient bounce history and retry webhooks at fixed clocks | `bd13175b2d` | messaging +12 | 31,625 |
| Log signed vendor sale and delivery webhooks | `a2c6c28b6a` | packages/shared +30, server +99, shop-system +210 | 31,964 |
| Replay identical cart submissions safely and retain amended pickup cutoffs | `380042da4d` | apps/web +73, packages/shared +4, server +11 | 32,052 |
| Show receipt returns, store credit and PIN-protected card balances | `15a5f95416` | apps/web +359, packages/shared +21, server +175 | 32,607 |
| Receive deliveries and reconcile blind cycle counts at the counter | `5d058f5b8f` | apps/desk +1088, packages/shared +107, server +357 | 34,159 |
| Print rail and bag hold slips | `98e1733c34` | apps/desk +124 | 34,283 |
| Process returns, exchanges and gift cards at the staff shop | `0aca43a4ef` | apps/desk +1039 | 35,322 |
| Keep shop handovers, issue threads and note revisions | `f802c0da55` | apps/desk +608, packages/shared +1, server +373 | 36,304 |
| Wire counter workflows and check in event guests at their shop | `7603733a6f` | apps/desk +476, server +619 | 37,399 |
| Derive each seeded hold release from the pickup shop hours | `7943eb18ad` | 0 (seed data) | 37,399 |
| Compose multilingual shop letters and reconcile historical deliveries | `6accab8d8e` | apps/office +236, packages/shared +35, server +328 | 37,998 |
| Preview and send weekly wishlist digests from live stock | `97d70814ae` | apps/office +27, packages/shared +16, server +192 | 38,233 |
| Manage guest lists and weekly shop rotas | `daeba854fc` | apps/office +380, packages/shared +65, server +202 | 38,880 |
| Edit and schedule bilingual journal and event content | `3d30897bff` | apps/office +239, packages/shared +18, server +212 | 39,349 |
| Merchandise the catalog and compare shop trading periods | `871e10a17d` | apps/office +517, packages/shared +125, server +407 | 40,398 |
| Inspect deliveries, audit changes and manage failed work in Office | `e0c5e3f011` | apps/office +760, packages/shared +52, server +206 | 41,416 |
| Let customers book and manage event places | `a408565177` | apps/web +497, packages/shared +12, server +205 | 42,130 |
| Manage newsletter consent, privacy requests and notification preferences | `67a4cafee9` | apps/web +342, server +763 | 43,235 |
| Browse and filter bilingual journals, events and store information | `b969d9c699` | apps/web +1056 | 44,291 |
| Save customer sizes and show brand hints on product pages | `79e4619656` | apps/web +308, packages/shared +21, server +194 | 44,814 |
| Connect account navigation to customer activity and privacy actions | `92ff0adde1` | apps/web +364, server +4 | 45,182 |
| Check dated counter records and mail history against their sources | `5e48c63133` | scripts +471 | 45,653 |
| Connect the shop workflows to their routes, seeded history and scheduled jobs | `aa03c8d33f` | packages/shared +1, server +34 | 45,688 |
| Upgrade the editable reservation example on existing customer stores | `1ae0b4e06e` | server +18 | 45,706 |
| Allow retry after a temporary bounce and audit the operator request | `1e60daedf4` | packages/shared +4, server +13 | 45,723 |

## Verification

| Check | Outcome |
| --- | --- |
| Workspace builds, types, formatting and lint | All nine workspaces built and typechecked. The repository’s pinned Prettier and ESLint checks passed. Vite emitted a bundle-size advisory for the Office build. [Build](../setup/.cache/m3x-2/build-final.log) · [Types](../setup/.cache/m3x-2/types-final.log) · [Lint](../setup/.cache/m3x-2/lint-final.log) |
| Unit, integration and page states | **173/173** in 43 files. Includes separate source failures, empty/retry states, field errors, stock, session scope, roles, idempotency, leases and concurrency. The carried time and pickup tests also passed all 20 cases with a Pacific host timezone. [Full suite](../setup/.cache/m3x-2/tests-final.log) · [Pacific clock](../setup/.cache/m3x-2/clock-west.log) |
| Browser journeys | On the final SHA, **57/57** passed on fresh development stores and **57/57** on fresh built stores. The split-reservation report also passed on previously populated stores in both modes. All four runs released their service ports. [Development](../setup/.cache/m3x-2/journeys-close-dev/e2e.log) · [Built](../setup/.cache/m3x-2/journeys-close-built/e2e.log) · [Populated development](../setup/.cache/m3x-2/journeys-repeat-dev/e2e.log) · [Populated built](../setup/.cache/m3x-2/journeys-repeat-built/e2e.log) |
| Parity | 219 ledger rows, 16 tagged documents, 188 source-inventory values, 139 key mappings and 275 resolved source references. A–D cover twelve shop/clock combinations and four guest cases. The tagged shell, drawer, receipt, guest link, 62 product cards, ten help answers and three paged journal items match. Rendered previews preserve all 21 message instances and the conditional reminder. [Parity ledger and browser evidence](../setup/parity.md) |
| Bilingual sweep | 41 patterns and 199 visits per language per mode, 796 visits across both modes. The route set includes all 80 products and 18 event details. Both compiled dictionaries contain all 1,821 values. [Bilingual evidence](../setup/parity.md) |
| Personal cross-surface trace | At the same fixed clock, all three pickup choices produced their carried value and receipt and appeared on Desk. On the final built platform, ticket HM-0DD5 traced a Red Hook purchase through Fort Greene staff intake, Wednesday tailor round, ready action, Spanish preview and send log, account and collection. Stock matched at five clocks. The CU4 and CU6 fixtures also agreed across those surfaces. [Hem trace](../setup/.cache/m3x-2/personal-final/counter-hem-journey.log) · [Pickup journeys](../setup/.cache/m3x-2/personal-final/pickup.log) |
| Historical data | 58/58 seasonal constraints, 180 ordinary-date pickup comparisons, 40 hems and 842 purchase receipts. Two independent generator runs reproduced all 17 outputs. At A the mending circle has 13 booked and two waiting. Every shop has 11 rota weeks and pending cover at A. [Seed report](../setup/seed_report.md) · [Generator reproduction](../setup/.cache/m3x-2/final-reproduction/reproduction.log) |
| Historical mail and fixed-clock retry | The platform and provider agree on all 14,873 envelopes. These comprise 14,769 sends across 64 newsletter editions to eligible members of 400 subscription histories, 66 weekly digests and 38 hem ready texts. Every Thursday's recipients and message text reconcile to the dated live stock ledger. An actual soft bounce retried through Office produced six signed receipts and an operator audit entry. The later hard bounce remained suppressed. [Archive reconciliation](../setup/.cache/m3x-2/office-seed-close.log) · [Provider retry](../setup/.cache/m3x-2/persistence/office-provider-retry.log) |
| Persistence, upgrades and reset | Saved brand and journal edits survived a six-service restart on the final build in staff and customer views. An M1 profile and wishlist survived two upgraded starts. The formatted-store CU7 migration passed the original profile, renamed profile, changed address and existing target owner cases, applied twice each. The reset probe cleared jobs and both local runtime stores, and verified the existing V3 runtime data by hash. [Restart](../setup/.cache/m3x-2/personal-final/office-verify.log) · [M1 upgrade](../setup/.cache/m3x-2/upgrade.log) · [Formatted upgrade](../setup/.cache/m3x-2/formatted-upgrade.log) · [Reset](../setup/.cache/m3x-2/final-reproduction/reset.log) |
| Audits, controls and images | All 17 source, inventory and history audits passed. The original 15 control pairs and 16 edge probes passed, plus two new history control tests. All 53 reviewed product and shop photos matched their recorded SHA-256, dimensions and JPEG marker requirements. [Audits](../setup/.cache/m3x-2/audits-final.log) · [Controls](../setup/.cache/m3x-2/controls-final.log) · [History controls](../setup/.cache/m3x-2/history-controls.log) · [Images](../setup/.cache/m3x-2/images-close.log) |
| Git and product tree | Post-commit scan passed across 767 working files, 49 commits and 1,406 historical file versions, with one local ref. Git reported a clean main, zero configured remotes and a clean cumulative whitespace check. The history scan found only the two permitted protected instants and the inherited brand-guide example. [Closing scan](../setup/.cache/m3x-2/scan-close.log) |

The high-volume browser suites used an increased vendor rate allowance on isolated stores. The final personal pickup and hem traces ran at the default 300 requests per minute. A separate signed and unsigned HTTP probe confirmed 401, 429 and a finite Retry-After at that default. [Default-limit check](../setup/.cache/m3x-2/personal-final/default-rate.log)

Earlier verification exposed a Greenpoint release before opening, a stock change affecting the April digest, and old browser assertions that assumed every journal entry or catalog piece appeared on the first page. Those were corrected. During heavy parallel runs, the initial mail seeding exceeded fixture deadlines. The final loader batches rows in PostgreSQL, and the complete unit suite passed in 38.82 seconds with browser stacks stopped. The timeouts were retained at their existing values.

One built editorial parity run timed out as the journal pagination link re-rendered. The comparison followed the link’s rendered destination and rechecked titles, dates, images, metadata and body text in both modes. The browser journey that clicks the page control also passed. [Development replay](../setup/.cache/m3x-2/parity-1e60daedf4-dev-editorial-recheck/editorial-copy.log) · [Built replay](../setup/.cache/m3x-2/parity-1e60daedf4-built-editorial-recheck/editorial-copy.log)

M3x-2 ends at this local checkpoint. M4 requires explicit authorization.
