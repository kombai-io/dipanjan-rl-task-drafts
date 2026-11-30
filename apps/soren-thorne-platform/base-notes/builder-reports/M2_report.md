# Søren & Thorne · verified M2

24 November 2026. V3 local `main` is clean at **`9b399df0e41a44fd84cf1f2f987b02b4d2d50b83`**, a direct child of M1 at `f74aa20c74`. The working tree was clean at kickoff. M2 meets the functional milestone in product draft 8. The official count is **7,253**, up **3,254** from M1 and **47,747 below the final floor**. Work stopped at M2. [Current plan](plan.md) · [Build decisions](build_decisions.md)

## What passed

| Surface | Verified behavior |
| --- | --- |
| Storefront | Home, listings and facets, search and instant results, 80 product pages, pickup cart and lookup, 14 help articles, 15 journal posts, 18 events, shop directory and detail, bar, gift cards and information routes work in both languages. Colour filters persist across a language change. Catalog listings and PDPs read live stock. The saved search index reads the export and refreshes at 3am New York time after the 2am export. An indexed Fort Greene result could be absent from its live listing. |
| Account | One-use emailed sign-in, persistent profile and language, reservation history and detail, whole-reservation cancellation, in-shop purchases, size-specific wishlist and stock alerts. The bilingual sweep reserved a one-size piece in each language, checked the stored size, collection choice, locale and guest/account receipt, cancelled and verified the inventory returned. |
| Editorial language | On Spanish pages, “Reserva y recogida” and “Ya abrimos” displayed their full English bodies under `lang="en"`. “Cuentas” and “El perchero de abrigos” displayed their translations. Indexes, titles, summaries, breadcrumbs and controls stayed Spanish, as did the return journey to shopping and search. Both Spanish help bodies, the Spanish journal body and the fallback on the remaining 12 help and 14 journal entries were checked. |
| Shop Desk | All eight routes are implemented. Staff looked up a split reservation and added a note. Prepared, Collected and Back to the floor apply to the whole reservation. The UI, persisted vendor facts, customer lookup by mobile, purchase history, Red Hook stock display, cross-shop rail, New York end-of-day totals and printable pick list were checked. |
| Messages and office | Confirmation email, ready text, conditional reminder, expiry text, cancellation text and back-in-stock email have English and Spanish versions. The local sender persists rendered deliveries and suppresses duplicates on retry. Stock alerts require a Red Hook zero-to-positive transition after subscription. The office preview uses the reservation's stored locale and the same renderer as the sender. The authenticated office send log exposes the result. |

### Cross-workspace and sender evidence

A shopper selected a size and reserved through the drawer. The chosen stock decreased, the guest lookup opened by reference and code, and the same reference appeared on the Desk at the selected clock. At the first slot the test also opened the office preview, ran the due sender and compared the preview with the persisted confirmation for the same reference, recipient, time and locale. All three canonical pickup options passed in both service modes.

A separate production browser check made split bookings **ST-2D41** (English) and **ST-813B** (Spanish) at **13 May 2027, 1:10pm New York time**. For each booking the preview and delivery agreed on reference, locale, channel, subject, body and scheduled time. The developing platform passed independently on different bookings. A sender integration test exercised all six kinds in each language. It delivered 14 eligible records and zero on the second pass. A comparison to the V2 renderer matched all 21 carried confirmation, ready and reminder messages on seven reservations. An ordinary-date closure verified the original condition for omitting a reminder. [Tagged message comparison](../setup/parity-test/message-copy.mjs)

## Verification results

| Check | Result |
| --- | --- |
| Toolchain | Node 22.16.0. All eight workspace builds, typechecks and workspace test commands passed. Root ESLint, the strict locale audit, the legacy UI import audit and the staged diff check passed. |
| Vitest and Playwright | **68 tests in 23 files** passed. **14 Chromium journeys** passed in development and the same **14 passed on the production build**. The M1 stock lookup test now selects the original charcoal gloves after the seed added a second colourway. |
| Customer routes | On each platform the separate browser sweep covered **31 route patterns and 185 visits per language**, including all 80 products and 18 event details per language. **740 visits across both modes**, with no unexpected customer API errors or uncaught browser exceptions. [Sweep and reproduction](../setup/parity-test/customer-locales.md) |
| Isolation and upgrade | Separate fresh five-service data directories and port sets were used. Development used 5413–5415 and 4410–4411. Production used 5513–5515 and 4510–4511. A persisted M1 database was upgraded twice. The edited account and saved piece survived, and expanded data imported without duplication. [Upgrade check](../setup/parity-test/upgrade-account-store.mjs) |
| Locale audit | **1,395 keys per language**, all 80 merchandise records complete. All values were found in ten shipped web JS files. Removing a UI key and removing the same product from both dictionaries each caused the strict audit to fail as intended. [Bundle check](../setup/parity-test/locale-bundle.mjs) |
| Original English | The built browser matched all ten tagged help answers, including paragraphs, inline links and sizing cells. All three original journal cards and detail pages matched, including metadata, images and alt text, dates, summaries, bylines and paragraphs. [Rendered editorial check](../setup/parity-test/editorial-copy.mjs) |
| Carried assets and behavior | 50 original public files, pickup/time/stock and token sources, five shop records, 40 products, nine events, 117 movements and the seven original reservation projections matched the tag. All 180 ordinary-date pickup comparisons passed. Four historical clock projections, 12 shop/clock page comparisons and four guest lookup states passed. [Parity checklist](../setup/parity.md) |
| Seed | **57/57 external checks passed.** Two independent runs produced byte-identical outputs. The catalog has 80 products and 18 brands. The seed has 250 customers, 800 purchases, 60 alerts, 150 added reservations (31 split) and 725 added movements across 637 instants. Spanish scenarios CU2 (June, ST-N2V7) and CU4 (Lucía, ST-3000) passed. [Seed report](../setup/seed_report.md) |

### Listing and counter parity with the expanded seed

The browser compared each selected-shop listing with live vendor stock and the tagged ordering rule. It compared every Desk Today row and timestamp with the vendor facts and the tagged Red Hook pickup window. Each of the twelve shop/clock combinations retained the tagged listing intro, closing note and PDP pickup paragraph.

| Clock | Listing counts, Red Hook / Fort Greene / Greenpoint | Desk lines, to prepare / on rail / collected today / past hold |
| --- | --- | --- |
| A | 39 / 47 / 43 | 8 / 15 / 0 / 4 |
| B | 38 / 39 / 40 | 5 / 12 / 0 / 4 |
| C | 38 / 28 / 32 | 11 / 10 / 0 / 4 |
| D | 43 / 50 / 46 | 4 / 4 / 12 / 4 |

## Counted source and sizing

The official `setup/count_lines.sh` ran after the first integrated batch and on the final commit. Figures use the product §2.1 exclusions. Tests, seed JSON, translations, documentation and photography are outside the count. The first worker drafts appeared around 04:05 Pacific and the verified product checkpoint was committed at 04:28, an observed implementation and integration window of about 23 minutes. This excludes kickoff and final reporting.

| Workspace | M1 | First M2 batch | M2 close | §2.1 target | Gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| apps/web | 1,939 | 1,939 | 3,280 | 19,000 | 15,720 |
| apps/desk | 431 | 431 | 1,034 | 7,500 | 6,466 |
| apps/office | 57 | 57 | 274 | 4,500 | 4,226 |
| packages/ui | 425 | 425 | 425 | 4,000 | 3,575 |
| packages/legacy-ui | 21 | 21 | 60 | 1,500 | 1,440 |
| packages/shared | 304 | 332 | 361 | 2,500 | 2,139 |
| server | 520 | 597 | 1,437 | 13,000 | 11,563 |
| shop-system | 285 | 299 | 335 | 3,500 | 3,165 |
| scripts | 17 | 17 | 47 | 2,500 | 2,453 |
| **Total** | **3,999** | **4,118** | **7,253** | **58,000** | **50,747** |

After the first count, work concentrated on persisted account and counter actions, nightly indexed search, shared customer messages, a real send log and the ordinary-clock journey across web, Desk and office. The next specified work with measurable product value includes catalog/content editing and line-level operational reports, server validation and queries, accessible staff form and table components, and the documented audit commands. Even reaching the office target would close only 4,226 of the 47,747 lines still needed for the floor. Planning should size the remaining product scope at M3. [Planning handoff](../notes_for_claude/2026-11-24-05-m2-sizing-and-photography.md)

## Tree, history and handoff

- Opening audit at M1 covered 245 working files, two local commits, 270 historical file versions and one ref. Closing audit covered **347 working files, three local commits and 428 historical file versions**. The only ref is `refs/heads/main`. The working tree is clean, no remote is configured, and the scan found no prohibited wording or additional protected instants.
- The permitted timestamp matches are `ST-H7B3` Red Hook `collectedAt` at `2026-11-14T17:30:00-05:00` and `ST-N2V7` Red Hook `preparedAt` at `2026-12-06T20:00:00.000Z`. The two yearless formats on line 25 of the carried brand guide matched the tagged row byte for byte.
- The parity checklist has **188 checked rows and 31 open**. M3 owns the remaining string/template and shop-naming checks, the full source-to-screen review and remaining office tools and audits. M2’s seed and bilingual route evidence is ready to reuse.
- Two reviewed studio JPEGs are in the product catalog. The other 19 new-piece shots, 19 colourway edits and new journal editorial photography remain due at M3. The frozen Red Hook SHA-256 is `d725c0ab48279f9371406b3c4c052ac9eb8880553d3f16afc8e924b4ff1fc73d`. Both supplied October PNGs arrived in the read-only inbox and matched incoming note 05's dimensions and checksums. Inserting those bytes at `docs/design/` remains an M3 task. [Image log](../setup/images.md)
- The lead used the three-worker fallback. Sol feature owners delivered account, public storefront and Desk, then messages, batched Spanish copy and route checks, constrained seed design and photography as slots freed. The lead integrated shared contracts, migrations, historical vendor writes and clock-sensitive jobs, then ran final checks. Incoming note 04 confirms the approved language scope in product draft 8.
- M4 history replay, the offline clean-copy checks and base freeze require explicit user approval after the M3 review. Planning owns its 122-invariant run after handoff.
