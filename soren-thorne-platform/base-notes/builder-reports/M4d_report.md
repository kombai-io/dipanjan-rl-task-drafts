# M4d · History replay and base

**Frozen.** The installed V3 and its base pointer both identify the verified M4d main.

| Artifact | Verified value |
| --- | --- |
| M4d candidate main | `99a41a7479523af212d7c9485f6f47d9f04f91bf` |
| Candidate and accepted tree | `25c4735a89cbb158f80bebb3eba2fdd5acf873a3` |
| Restored development main | `19b93f5a86a25a6612d3f24c528ad2ce60781f2e` |
| Superseded M4c main | `0499b5670724ad32871a3dee509087aa0b7c3b3f` |
| M4c recovery bundle | [setup/m4c-superseded.bundle](../setup/m4c-superseded.bundle), SHA-256 `b0382a324bada52a38a7795f6068e53e437174ef553bf3c9035704cc48b66412` |

The restoration from `pre-replay-m4c-2.bundle` and the replay have identical recursive tree entries for all 890 tracked files, including their modes and blob IDs. The restore was clean. Regenerating the candidate in a new object store from the development bundle produced the same 340 commit IDs, dates, messages and file lists. The tip is “README: use the local inbox address”. [Tree and bundle commands](../setup/m4d-evidence/checkout-and-bundle.txt) · [Tree comparison](../setup/m4d-evidence/history/tree.txt) · [Full rebuild](../setup/m4d-evidence/reproduction.log) · [Commit manifest](../setup/m4d-candidate/commits.json) · [Certificate](../setup/m4d-evidence/validation.json)

The seven pre-existing bundles matched their opening SHA-256 digests. The additional [scratch recovery bundle](../setup/m4d-scratch-recovery.bundle) preserves 322 distinct commits from earlier private working copies. Its SHA-256 is `2432da6cd6e720419cd91a1c000833c436455ebd4fa34008ba0a0488e0a61ba0`. It was restored and checked independently. [Original bundle checksums](../setup/m4d-evidence/prior-bundles.sha256) · [Recovery inventory](../setup/m4d-evidence/object-stores-prepare.json)

## History

340 commits span 5 February 2024 through 25 November 2026. Author and committer times agree at the New York offset for the date. No identity made more than five commits in a day. [Every identity, time and parent](../setup/m4d-evidence/history/identities.tsv)

| Identity | Email | Authored | Committed |
| --- | --- | ---: | ---: |
| Theo Marsh | theo@sorenandthorne.com | 104 | 104 |
| Sofie Thorne | sofie@sorenandthorne.com | 122 | 122 |
| Oskar Lund | oskar@sorenandthorne.com | 84 | 84 |
| Studio Kvist | the agency's address | 30 | 30 |

### Commits by local hour

| 00:00 | 01:00 | 02:00 | 03:00 | 04:00 | 05:00 | 06:00 | 07:00 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

| 08:00 | 09:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 51 | 29 | 31 | 20 | 36 | 30 | 29 |

| 16:00 | 17:00 | 18:00 | 19:00 | 20:00 | 21:00 | 22:00 | 23:00 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 39 | 33 | 34 | 5 | 2 | 0 | 0 | 0 |

### Commits by weekday

| Monday | Tuesday | Wednesday | Thursday | Friday | Saturday | Sunday |
| --- | --- | --- | --- | --- | --- | --- |
| 72 | 71 | 43 | 85 | 54 | 7 | 8 |

### Commits by day of the month

| 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 4 | 20 | 7 | 5 | 19 | 8 | 11 | 11 |

| 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 15 | 9 | 4 | 18 | 8 | 10 | 14 | 10 |

| 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 6 | 20 | 19 | 20 | 10 | 21 | 12 | 16 |

| 25 | 26 | 27 | 28 | 29 | 30 | 31 |
| --- | --- | --- | --- | --- | --- | --- |
| 8 | 14 | 3 | 2 | 7 | 9 | 0 |

Seven commits fall after 7 pm and 15 fall on weekends. Noon has 20 commits, compared with 31 at 11 am and 36 at 1 pm. The busiest day of the month has 21 commits, below the limit of 21.94. No hour-and-minute combination occurs more than three times.

### Repeated three-word openings

| Opening | Uses |
| --- | --- |
| check in the | 3 |
| catalog media library | 2 |
| compare trading periods | 2 |
| count the new | 2 |
| finding events from | 2 |
| notes from past | 2 |
| the letter archive | 2 |
| the shop letter | 2 |
| weekly wishlist digest | 2 |

## §9 checks on the candidate

| Check | Result and supporting tables |
| --- | --- |
| Restored tree | Matched the bundle commit, the full tree ID and all recursive entries. [Tree record](../setup/m4d-evidence/history/tree.txt) |
| Reservation API | `9556803d3de6` on 19 March 2024 introduces the 20 per-line and per-item probes together. The five historical contract tests pass at that commit. [Symbols](../setup/m4d-evidence/history/reservation-api.tsv) · [Tests](../setup/m4d-evidence/history/atomic-tests.log) |
| Identities and dates | All 340 commits use the four listed identities with matching author and committer times in chronological order. [Results](../setup/m4d-evidence/history/history.json) |
| Every commit typechecks | 340 checkouts × nine workspace configurations, 3,060 results with zero compiler errors. [Per-workspace results](../setup/m4d-evidence/history/types.json) · [Full compiler log](../setup/m4d-evidence/history/all-commit-typechecks.log) |
| Feature dates | The feature table includes 119 routes across three apps, the additional features and the eight office rows outside the approved build. All 90 period probes and 132 support probes passed. [Features](../setup/m4d-evidence/history/section-4-features.tsv) · [Symbols and dates](../setup/m4d-evidence/history/features.tsv) · [Support](../setup/m4d-evidence/history/supporting-features.tsv) · [Windows](../setup/m4d-evidence/history/history-windows.tsv) |
| Route to screen | Every historical route had a matching screen. All 15 dated web and desk route probes met their launch dates. [Routes and screens](../setup/m4d-evidence/history/route-screen.tsv) · [Launches](../setup/m4d-evidence/history/dated-routes.tsv) |
| Files and first versions | 415 non-exempt file entries passed their first-consumer window. The shell adds its drawer, session and search integrations on 10 May, 15 May and 12 July 2024 respectively. Each associated style first appears with its component. [First consumers](../setup/m4d-evidence/history/first-users.tsv) · [Component changes](../setup/m4d-evidence/history/component-edges.tsv) |
| Tests and features | All 265 named feature tests met their date windows. The table identifies seven additional unit tests of utility contracts. [All 272 cases](../setup/m4d-evidence/history/test-first.tsv) |
| Copy keys | The 1,889 keys in 16 English/Spanish namespace pairs landed in the same commit as their identified source, record or feature. The table distinguishes 903 record keys and 59 feature keys without a literal lookup. The language keysets matched at every revision. [Complete key table](../setup/m4d-evidence/history/copy-keys.tsv) |
| Commit subjects | All 73 decision, spec and release subjects match their documents. The 30 sampled commits and the shell commit appear below. [Document subjects](../setup/m4d-evidence/history/document-subjects.tsv) |
| Shop names, records and language | All four later shops passed the name, street and ZIP checks. All 36 distinct historical seed/loader combinations loaded. The wider scan marked 359 occurrences. Of 68 substitution pairs, 39 were coexisting lines and 29 were reviewed test fixtures. [Openings](../setup/m4d-evidence/history/shops.tsv) · [Addresses](../setup/m4d-evidence/history/shop-locations.tsv) · [Red Hook versions](../setup/m4d-evidence/history/red-hook.tsv) · [Loads](../setup/m4d-evidence/history/seed-loads.json) · [Original phrases](../setup/m4d-evidence/history/shop-count-phrases.tsv) · [Widened list](../setup/m4d-evidence/history/shop-phrases-all.tsv) · [Reviewed substitutions](../setup/m4d-evidence/history/substitutions-reviewed.tsv) |
| Dates in records and code | The widened scan marked 38 dates more than 60 days ahead. Each has a V2 source on or before its commit, with its file and line. The November 2026 home filter first appears on 14 November 2026. [Full marked scan](../setup/m4d-evidence/history/dates-marked.tsv) · [Clock examples](../setup/m4d-evidence/history/clocks.tsv) |
| Document citations and bylines | All 31 citation checks and 282 document-date rows passed. [Citations](../setup/m4d-evidence/history/document-citations.tsv) · [Printed dates and bylines](../setup/m4d-evidence/history/doc-dates.tsv) · [Spec and release dates](../setup/m4d-evidence/history/spec-and-release-commits.tsv) |
| Rhythm | Author/day, minute, opening, weekday, evening, lunch and day-of-month limits passed. [Full opening frequencies](../setup/m4d-evidence/history/message-openings.tsv) · [Month days](../setup/m4d-evidence/history/month-days.tsv) |
| Milestone and planning searches | Covered 340 commit messages and 1,733 historical file versions. All 78 listed hits were marked product. The 17 SVG path-data hits were counted separately. Four permitted clock strings were traced to file and line. [Every planning-pattern hit](../setup/m4d-evidence/history/planning-search.tsv) · [SVG counts](../setup/m4d-evidence/history/planning-summary.json) · [Clock hits](../setup/m4d-evidence/history/protected-hit-lines.tsv) · [Protected search](../setup/m4d-evidence/history/protected-terms.log) |
| Formatting | 1,053 distinct formattable path and blob combinations matched the formatter. [Log](../setup/m4d-evidence/history/formatting.log) |
| Object store and refs | The candidate has only `refs/heads/main`. All 340 commit objects are reachable from main. None of the 4,382 distinct archived commit objects is present, including M4c’s entire replay and `19b93f5`. Its local config sets no Git identity. [All archives and object comparison](../setup/m4d-evidence/candidate-all-archives/archive-check.json) · [Git commands](../setup/m4d-evidence/history/repository-state.txt) |

### Shops

| Shop | Street | ZIP | First appearance |
| --- | --- | --- | --- |
| Fort Greene pop-up | Lafayette Avenue | 11217 | 12 June 2026 · `c0de65dcebdc` |
| Fort Greene | DeKalb Avenue | 11205 | 1 October 2026 · `71ff67a84ddf` |
| Greenpoint | Franklin Street | 11222 | 1 October 2026 · `71ff67a84ddf` |
| Williamsburg | Wythe Avenue | 11249 | 2 November 2026 · `6713f45a1220` |

Red Hook’s 5 February 2024 record says `opening` and has null opening and reviews fields. On 2 May 2024 the record becomes `open` and names May 2024 as its opening. The 4.8 rating from 212 reviews first appears on 12 June 2026. The location table links each introduction to a file and line. [All eight Red Hook versions](../setup/m4d-evidence/history/red-hook.tsv)

### New products and the carried rail

All 40 carried products land together with the database reader on 2 April 2024 at `3809804a8e17`. The 40 new products land on 23 stock dates. Seventeen first appear on a delivery and 23 on a count. Each arrives with its photograph, bilingual merchandise copy, and any applicable collection and style entries. [Full record IDs, delivery IDs, asset paths and collection memberships](../setup/m4d-evidence/history/products.tsv)

| Product | Commit | First record | First delivery |
| --- | --- | --- | --- |
| cropped-selvedge-jeans | 7e0bbdfda2f4 | 2025-04-13 · DL-8126 | 2025-04-13 · DL-8126 |
| striped-cotton-shirt-ink | 039e66913c8b | 2025-04-20 · DL-8127 | 2025-04-20 · DL-8127 |
| merino-column-dress-ochre | 24f63becbaa9 | 2025-05-02 · DL-8129 | 2025-05-02 · DL-8129 |
| merino-boatneck | 21f53437c251 | 2025-05-09 · DL-8130 | 2025-05-09 · DL-8130 |
| boxy-merino-cardigan-moss | b2b172735ad1 | 2025-06-05 · CC-603 | 2025-11-14 · DL-8160 |
| lambswool-fisherman-jumper-berry | b2b172735ad1 | 2025-06-05 · CC-603 | 2025-12-03 · DL-8163 |
| lambswool-scarf-chalk | 79d00646c71d | 2025-06-22 · DL-8137 | 2025-06-22 · DL-8137 |
| check-wool-trousers-moss | e3a4f36dbe26 | 2025-07-05 · CC-604 | 2025-08-18 · DL-8146 |
| leather-tote-bark | e3a4f36dbe26 | 2025-07-05 · CC-604 | 2026-02-10 · DL-8174 |
| silk-camisole-berry | e3a4f36dbe26 | 2025-07-05 · CC-604 | 2025-09-12 · DL-8150 |
| unlined-wool-wrap-coat-ochre | e3a4f36dbe26 | 2025-07-05 · CC-604 | 2025-12-15 · DL-8165 |
| cord-collar-smock | 7dfbf9a7936c | 2025-07-23 · DL-8142 | 2025-07-23 · DL-8142 |
| tapered-drill-trousers | 5aa449bbc620 | 2025-07-30 · DL-8143 | 2025-07-30 · DL-8143 |
| cashmere-gloves-berry | c9bfbae1f27c | 2025-08-05 · CC-605 | 2026-03-14 · DL-8179 |
| collarless-wool-jacket | c9bfbae1f27c | 2025-08-05 · CC-605 | 2026-04-21 · DL-8185 |
| heavy-jersey-tee-chalk | c9bfbae1f27c | 2025-08-05 · CC-605 | 2026-01-16 · DL-8170 |
| leather-loafers-moss | c9bfbae1f27c | 2025-08-05 · CC-605 | 2026-02-23 · DL-8176 |
| merino-knit-vest-slate | c9bfbae1f27c | 2025-08-05 · CC-605 | 2025-12-09 · DL-8164 |
| merino-pointelle-shell | c9bfbae1f27c | 2025-08-05 · CC-605 | 2026-04-02 · DL-8182 |
| straight-raw-selvedge-jeans-pewter | c9bfbae1f27c | 2025-08-05 · CC-605 | 2025-08-11 · DL-8145 |
| linen-camp-shirt | afb3a533f400 | 2025-08-30 · DL-8148 | 2025-08-30 · DL-8148 |
| alpaca-beanie-chalk | eef04393f891 | 2025-09-05 · CC-606 | 2026-03-07 · DL-8178 |
| rib-cuff-column-dress | eef04393f891 | 2025-09-05 · CC-606 | 2026-06-10 · DL-8193 |
| ribbed-cashmere-mitts | eef04393f891 | 2025-09-05 · CC-606 | 2026-06-29 · DL-8196 |
| short-collar-coat | eef04393f891 | 2025-09-05 · CC-606 | 2026-04-14 · DL-8184 |
| suede-card-holder-pewter | eef04393f891 | 2025-09-05 · CC-606 | 2026-02-17 · DL-8175 |
| bias-cut-silk-slip-dress-slate | c54e6a831553 | 2025-09-18 · DL-8151 | 2025-09-18 · DL-8151 |
| bias-panel-skirt | c153a4ad3e3e | 2025-10-05 · CC-607 | 2026-06-04 · DL-8192 |
| pleat-back-shirt | c153a4ad3e3e | 2025-10-05 · CC-607 | 2026-05-16 · DL-8189 |
| strap-flat | c153a4ad3e3e | 2025-10-05 · CC-607 | 2026-06-23 · DL-8195 |
| woven-neck-square | c153a4ad3e3e | 2025-10-05 · CC-607 | 2026-07-12 · DL-8198 |
| fold-top-pouch | 73786d85d642 | 2025-10-07 · DL-8154 | 2025-10-07 · DL-8154 |
| leather-mary-janes-ink | 3d44be4a341b | 2025-10-26 · DL-8157 | 2025-10-26 · DL-8157 |
| herringbone-wrap | 8985d0413663 | 2025-11-05 · CC-608 | 2026-07-05 · DL-8197 |
| cotton-drill-wide-trousers-bark | e0fcefb2e86c | 2025-12-22 · DL-8166 | 2025-12-22 · DL-8166 |
| suede-ballet-flats-ink | 4ec50fdcdb6e | 2026-03-01 · DL-8177 | 2026-03-01 · DL-8177 |
| split-hem-merino-pullover | 703b5c3e6b4b | 2026-03-20 · DL-8180 | 2026-03-20 · DL-8180 |
| seed-stitch-jumper | f2f7f525f3f7 | 2026-04-08 · DL-8183 | 2026-04-08 · DL-8183 |
| gathered-silk-blouse | aad3d45acdbd | 2026-05-28 · DL-8191 | 2026-05-28 · DL-8191 |
| brushed-shoulder-stole | a3bc628350b5 | 2026-07-18 · DL-8199 | 2026-07-18 · DL-8199 |

### Thirty sampled commits

| Date | Commit | Message | Files |
| --- | --- | --- | --- |
| 2024-02-13 | 4d13f1726723 | Wire the workstation database to the API | packages/shared/contracts/catalog.ts, packages/shared/counter-hours.ts, server/db/index.ts, server/db/schema.ts, server/lib/timezone.test.ts |
| 2024-05-15 | 9cf291433529 | Subscribing to the shop letter | docs/pages/office/newsletter.md |
| 2024-06-10 | 3bc39c680e2c | Send the confirmation and collection texts | apps/office/src/features/messages/PreviewPage.tsx, apps/office/src/features/messages/message-display.tsx, apps/office/src/features/work/OfficePages.test.tsx, apps/office/src/main.tsx, apps/office/src/routes.ts, server/jobs/customer-messages.test.ts, server/jobs/customer-messages.ts, server/notifications/index.test.ts, server/routes/office/messages-preview.ts, server/routes/platform.ts |
| 2024-07-02 | d385a1c3fbdf | Publish the shop help desk | apps/web/src/content/help/access.mdx, apps/web/src/content/help/accounts.mdx, apps/web/src/content/help/alerts.mdx, apps/web/src/content/help/alterations.mdx, apps/web/src/content/help/bar.mdx, apps/web/src/content/help/care.mdx, apps/web/src/content/help/es/accounts.mdx, apps/web/src/content/help/es/bar.mdx, apps/web/src/content/help/events.mdx, apps/web/src/content/help/gift-cards.mdx, apps/web/src/content/help/gift-wrapping.mdx, apps/web/src/content/help/paying.mdx, apps/web/src/content/help/pickup.mdx, apps/web/src/content/help/returns.mdx, apps/web/src/content/help/sizing.mdx, apps/web/src/content/help/trying-on.mdx, apps/web/src/features/help/HelpContact.tsx, apps/web/src/features/public/Editorial.tsx, apps/web/src/features/public/page.tsx, apps/web/src/i18n/en/public.json, apps/web/src/i18n/en/shell.json, apps/web/src/i18n/es/public.json, apps/web/src/i18n/es/shell.json, apps/web/src/layout/Shell.tsx, apps/web/src/main.tsx, apps/web/src/routes.ts, docs/pages/web/public.md |
| 2024-07-08 | 89c8bcb94c36 | Give outbound messages a durable queue | server/db/migrations/2024-07-08-message-outbox.sql |
| 2025-03-18 | f1e2c0f935cb | Spring photographs for the programme | public/images/editorial/editorial-window.jpg, public/images/editorial/hero-coat.jpg, public/images/editorial/inside-a-kaare-bag.jpg, public/images/editorial/the-coat-rail.jpg, public/images/editorial/the-first-wash.jpg, public/images/editorial/visit-shop.jpg |
| 2025-03-20 | bcc699d0ed15 | Post an associate's count from a manager session | tests/e2e/desk-counter-work.spec.ts |
| 2025-04-24 | bd28b28b4d9a | Browse labels by studio country and category | apps/web/src/features/public/BrandDirectory.tsx, apps/web/src/features/public/public.css, apps/web/src/i18n/en/public.json, apps/web/src/i18n/es/public.json, apps/web/src/main.tsx, apps/web/src/routes.ts, packages/shared/contracts/directory.ts, server/db/queries/brand-directory.ts, server/routes/web/editorial.ts |
| 2025-05-19 | b90f5f3efe2b | Send the ready text when the pinned pair returns | server/db/queries/hems.test.ts, tests/e2e/hem-states.spec.ts, tests/e2e/hem-workflow.spec.ts |
| 2025-06-17 | fab326bbbcbd | Read a sent issue in the language of the email | apps/web/src/features/public/Letters.test.tsx, server/db/queries/letter-archive.test.ts, server/db/seed/office-campaigns.json |
| 2025-08-07 | d3e9be657256 | Share label measurements with the size guide | apps/web/src/features/product/size-guide.tsx, apps/web/src/features/public/SizeGuideHub.tsx, apps/web/src/i18n/en/public.json, apps/web/src/i18n/es/public.json, apps/web/src/main.tsx, apps/web/src/routes.ts, packages/shared/contracts/sizing.ts, server/db/queries/sizing.ts, server/db/seed/size-guides.json, server/routes/web/editorial.ts |
| 2025-09-06 | 7d4e066f40d2 | Notes from past events | docs/releases/2025-09-06-past-events.md |
| 2025-09-18 | 810f3d48bf26 | Let customers amend an unprepared reservation | apps/web/src/features/account/Account.tsx, apps/web/src/features/account/Activities.tsx, apps/web/src/features/account/ChangeReservation.tsx, apps/web/src/features/account/Reservations.tsx, apps/web/src/features/account/change-form.ts, apps/web/src/features/account/presentation.ts, apps/web/src/i18n/en/reservationChange.json, apps/web/src/i18n/es/reservationChange.json, apps/web/src/routes.ts, apps/web/src/shop/cart.ts, packages/shared/contracts/customer-reservation.ts, server/db/queries/customer-reservation.ts, server/routes/platform.ts, server/routes/web/customer-reservation.ts, server/routes/web/reservations.ts |
| 2025-09-23 | a0a152b8d333 | Lock the pickup choice when preparation starts | packages/shared/contracts/customer-reservation.test.ts, tests/e2e/customer-reservation-changes.spec.ts |
| 2025-09-26 | df22d3264904 | Catalog media library | docs/specs/2025-09-26-media-library.md |
| 2025-10-14 | b587e96b7cb5 | Replace a photograph without losing its alt text | server/db/queries/media-library.test.ts, tests/e2e/media-library.spec.ts, tests/e2e/office-table-navigation.spec.ts |
| 2026-03-19 | 3707319dc388 | Notifications and privacy | docs/releases/2026-03-19-notifications-and-privacy.md |
| 2026-07-14 | 399bcabb4499 | Find an event from a misspelt word | apps/web/src/layout/SearchBox.test.tsx |
| 2026-07-16 | 8073a4a58788 | Remember customer sizes and label fit preferences | apps/web/src/features/account/Account.tsx, apps/web/src/features/account/FitProfile.tsx, apps/web/src/features/fit/hint.ts, apps/web/src/features/product/ProductPage.tsx, apps/web/src/i18n/en/account.json, apps/web/src/i18n/en/fit.json, apps/web/src/i18n/es/account.json, apps/web/src/i18n/es/fit.json, apps/web/src/routes.ts, packages/shared/contracts/customer-fit.ts, server/db/migrations/2026-07-16-customer-fit-profile.sql, server/db/queries/customer-fit.ts, server/db/queries/customer-privacy.ts, server/routes/web/customer-fit.ts, server/routes/web/customer-services.ts |
| 2026-09-03 | c45e862aeb9b | Reservation reconciliation | docs/specs/2026-09-03-reservation-reconciliation.md |
| 2026-10-15 | 459c5f094868 | Returns at any shop | docs/decisions/0009-returns-any-shop.md |
| 2026-10-15 | cd50d40aaf8a | Update the shop notes after opening week | docs/specs/2025-05-12-online-gift-card-balance.md, docs/specs/2025-09-09-merchandising-reports.md |
| 2026-10-16 | aecdc88c6929 | Ines on opening the Franklin Street counter | docs/ops/2026-10-greenpoint-opening.md |
| 2026-10-16 | c2499bcad4ac | The October run to the tailor | docs/ops/2026-10-tailor-round.md |
| 2026-10-23 | 5f525c517cf5 | Trace returned credit to the shop that took it | tests/e2e/account-receipts-and-gift-cards.spec.ts |
| 2026-10-27 | 30ae46484f19 | Keep the customer’s thread when the owner changes | apps/desk/src/DeskOperationsPages.test.tsx, server/db/queries/customer-requests.test.ts, tests/e2e/customer-callback.spec.ts |
| 2026-11-02 | 1f8f26e3b082 | Reading the balance after a return | docs/pages/web/store-credit.md |
| 2026-11-12 | 466e44f609da | Link the editable bag to its customer | server/db/migrations/2026-11-12-editable-reservation-customer.sql |
| 2026-11-18 | 05f1bc83ea07 | Plan December staffing on Franklin Street | docs/ops/2026-11-18-greenpoint-december.md |
| 2026-11-24 | 199b5bed50b6 | Reconcile signed till and delivery receipts | packages/shared/contracts/shop-webhooks.ts, server/db/queries/office-mail.test.ts, server/db/queries/shop-webhooks.ts, server/routes/hooks/shop-system.test.ts, server/routes/hooks/shop-system.ts, server/routes/platform.ts, shop-system/app.ts, shop-system/ledger.ts, shop-system/main.ts, shop-system/webhook-outbox.ts, shop-system/webhooks.test.ts, shop-system/webhooks.ts |

### Shell copy commit

| Date | Commit | Message | Files |
| --- | --- | --- | --- |
| 2024-04-23 | fcfbc6f2ac61 | Mount the Red Hook header and footer | apps/web/index.html, apps/web/src/features/public/schedule.ts, apps/web/src/i18n/en/public.json, apps/web/src/i18n/en/shell.json, apps/web/src/i18n/es/public.json, apps/web/src/i18n/es/shell.json, apps/web/src/i18n/index.ts, apps/web/src/layout/Shell.tsx, apps/web/src/layout/layout.css, apps/web/src/main.tsx, apps/web/src/routes.ts, apps/web/src/shop/index.ts, apps/web/src/tests/page.tsx |

The shell introduced 33 shell keys and 11 public schedule keys in each language. [Full sample commit IDs](../setup/m4d-evidence/history/sample-30.tsv) · [Shell diff inventory](../setup/m4d-evidence/history/shell-copy.tsv)

## Fresh clone

The independent clone at `99a41a747952` used Node 22.16.0 and npm 10.9.2. Each command below exited zero. npm used the local package cache.

| Command | Result |
| --- | --- |
| `npm ci` | [Install passed](../setup/m4d-evidence/history/fresh/ci.log) |
| `npm run build` | [Production build passed](../setup/m4d-evidence/history/fresh/build.log) |
| `npm run typecheck` | [All nine workspaces passed](../setup/m4d-evidence/history/fresh/typecheck.log) |
| `npm run lint` | [Lint passed](../setup/m4d-evidence/history/fresh/lint.log) |
| `npm test -- --maxWorkers=1` | [219 tests passed in 59 files](../setup/m4d-evidence/history/fresh/unit.log) |

The accepted tree carries forward M4c’s other results, including 50,508 strict lines, 47,556 excluding mocks and 61,926 raw. [M4c checks](M4c_report.md) · [M4d build decisions](build_decisions.md)

## Commands and Git output

The rebuild, history scans and product checks ran from the setup directory. The suite log headers record the full commands and arguments. [Git probes and their output](../setup/m4d-evidence/history/commands.log) · [Suite exit codes](../setup/m4d-evidence/history/suite.json) · [Fresh clone exit codes](../setup/m4d-evidence/history/fresh/results.json)

```sh
export PATH="$HOME/.nvm/versions/node/v22.16.0/bin:$PATH"
export npm_config_cache="$PWD/.cache/npm" npm_config_offline=true PYTHONDONTWRITEBYTECODE=1
v2="$HOME/_code/202611/20261108_Working Repos for RL Problems/1_V2. SørenAndThorne"
build=.cache/m4d-f
clone=.cache/m4d-fresh-f
out=.cache/m4d-f-check
python3 -B m4d_rebuild.py .cache/m4d-reproduced
python3 -B m4d_history_suite.py "$clone" "$v2" "$build" "$out"
python3 -B m4b_check_types.py "$PWD/$build" "$PWD/.cache/m4d-types-f" "$PWD/$out/types.json"
python3 -B m4b_seed_history.py "$build/repository" .cache/m4d-seeds-f "$out"
python3 -B m4d_inspect.py "$build/repository" "$out"
python3 -B m4d_verify_slices.py "$clone" "$out"
python3 -B m4d_marked_hits.py "$clone" "$out"
python3 -B m4d_review_tables.py "$clone" "$out"
python3 -B m4d_protected_lines.py "$clone" "$out"
python3 -B m4d_fresh.py "$build" .cache/m4d-product-f "$out/fresh"
python3 -B m4d_archive_check.py m4d-candidate/repository m4d-evidence
python3 -B m4d_retire.py prepare
python3 -B m4d_archive_check.py m4d-candidate/repository m4d-evidence/candidate-all-archives
python3 -B m4d_install.py rehearse
python3 -B m4d_install.py check
python3 -B m4d_certify.py
```

The candidate gave the following output. All three commands exited zero.

```text
$ git reflog
(empty)
$ git stash list
(empty)
$ git fsck --unreachable --no-reflogs
(empty)
```

## Installed verification

The installed checkout has only `main` at `99a41a7479523af212d7c9485f6f47d9f04f91bf`. All 234 runtime files matched their pre-install SHA-256 hashes. The final inventory found zero superseded commits in 72 inspected Git stores. The installer retired 19 archived sets of private Git metadata.

[Base pointer](../setup/base_commit.txt) · [Installed Git commands and output](../setup/m4d-evidence/installed/installed-state.txt) · [Archive and object comparison](../setup/m4d-evidence/installed/archive-check.json) · [Runtime inventory](../setup/m4d-evidence/installed/runtime.json) · [Retired metadata](../setup/m4d-evidence/object-stores-retire.json) · [Final store inventory](../setup/m4d-evidence/object-stores-verify.json)
