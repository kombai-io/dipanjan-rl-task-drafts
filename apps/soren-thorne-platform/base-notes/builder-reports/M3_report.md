# Søren & Thorne · M3 report

**Functional M3 passed.** Local V3 `main` is clean at `c0647fa75fb0de240186eee5db65c0a7fe912baf`, “Connect the buying office with the shops.” Its parent is verified M2, `9b399df0e4`. The opening check found a clean tree. The single local M3 commit contains the office tools, photos, audits and supplied PNGs.

**Final-base sizing is open.** The committed tree contains **9,511 counted lines**, **45,489 below the 55,000 floor**. Planning has the workspace figures and concrete scope choices in immutable note 06. M4 history replay and base freeze await the user's explicit go. [Sizing handoff](../notes_for_claude/2026-11-24-06-m3-sizing-review.md)

## Office acceptance

| Hub | Observed through the UI |
| --- | --- |
| Catalog | Staff saved English and Spanish product copy, price, variant colour and swatch, size order, and a gallery image with alternative text in both languages. Invalid swatches produced a field error. Reload preserved the photo, a second staff session read the saved sizes, and the Spanish product page displayed the saved copy and gallery. The brand editor rejected a stale revision and reloaded the winning edit. Collection name and membership changes appeared on the public listing. |
| Content | Staff edited a journal title, summary and English body, cleared its optional Spanish body, and verified the Spanish page rendered the saved English paragraphs with `lang="en"`. The translated title, summary and navigation remained Spanish. An edited Spanish event title, note and shop reached the public event page. |
| Persistence after restart | Staff saved a brand note and a journal summary in the built office. After all five services stopped and restarted against the same isolated data, fresh staff sessions reopened both values. The public product accordion, journal card and journal detail metadata showed the saved values. [Restart check](../setup/parity-test/office-restart.mjs) |
| Customers | A formatted mobile search opened Maeve Lindgren’s profile. The page showed both pickup shops and their distinct outcomes on one reservation, plus the actual shops on purchases. Search state survived return navigation. The office API required office sign-in and omitted the guest lookup code from the profile. |
| Staff | Filtering by Fort Greene and manager returned Jonas Berg. His detail page showed the correct shop and role, and returning to the directory retained the filters. |
| Operational reports | One new reservation had a Fort Greene line and a Greenpoint line. The daily table added one line and one unit to each shop. Fort Greene's line was collected. Greenpoint's line expired at its own deadline. The outcomes and customer profile agreed. The check passed again with pre-existing results in both service modes. Unit cases covered multi-unit lines, midnight in New York, future marks, early releases and cancellations. |
| Messages | The existing preview, sender and send log passed regression. The preview and logged deliveries agreed on reference, locale, channel, schedule, subject and body. Both languages cover confirmation, ready, reminder, expiry, cancellation and back in stock. The conditional reminder was suppressed for a single-period hold. |

The reporting date range uses the reservation creation day in New York, inclusive at both ends. The daily report counts lines and units separately. The outcomes report evaluates each line at the requested clock against its own shop’s hold deadline. Catalog and content writes check a revision within the database transaction. An upgrade replaces the old seasonal photo reference only when it still matches the supplied placeholder. [Decisions](build_decisions.md)

## Builds, browser and data

| Check | M3 result |
| --- | --- |
| Workspace checks | All eight workspaces built and typechecked. Root lint passed. Vitest passed 70 tests in 24 files, up from 68 at M2. |
| Browser journeys | 18/18 passed on `npm run dev` and 18/18 on `npm start`, each with separate database, mail and vendor journal paths. This is four new office journeys plus all 14 M2 journeys. The four new journeys cover the two catalog cases, journal/events, and customer/staff/reports. The existing message journey also passed. The split-report test then passed again in both populated copies. |
| Customer language | 31 route patterns and 185 visits per language in each mode, 740 visits total. Covered all 80 product pages, 18 event pages, the journal and help entries, checkout and account. Spanish bodies were available for two help topics and one journal post. The other long-form bodies used canonical English within the Spanish page. Both locale dictionaries matched and all 1,404 values per language appeared in the ten shipped JavaScript files. [Route coverage](../setup/parity-test/customer-locales.md) |
| English and carried behavior | Closed the 31 remaining items, bringing the inventory to **219 checked and zero open**. Tagged substitutions matched for navigation, metadata, accessible labels, cart errors, pickup choices, singular/plural receipts, lookup, eight shop-naming keys, and 62 rendered carried product cards. Greenpoint hours switched correctly across the scheduled change. English help and the three carried journal entries matched, including links, dates and sizing cells. All 21 carried message instances matched the tag. [Parity inventory](../setup/parity.md) |
| Seed and migration | **57/57 independent seed checks passed**. Two generator runs matched on all ten generated files. Against V2 tag `release-2026-11-21`, the carried 50 public files, pickup/time/stock/token sources, five shops, 40 products, nine events, 117 movements and seven reservations matched. All 180 ordinary-date pickup comparisons and A–D historical projections passed. A persisted M1 store upgraded twice and retained its edited account and wishlist. [Seed report](../setup/seed_report.md) |
| Expanded seed | 80 products, 18 labels, 250 customers, 800 purchases, 60 alerts, 150 added reservations including 31 splits, and 725 added movements at 637 instants. All 40 added products have a distinct reviewed studio photo at their seeded URL. The listing, Desk and lookup screen checks passed at all 12 shop/clock combinations and in four guest lookup states. |
| Source and inventory audits | **15/15 commands passed**. They check legacy imports, storefront strings, labels, image alt, query keys, API clock propagation, same-origin service URLs, route docs, catalog images, migration filenames, colours, merchandising order, references, workspace commands and i18n. Each command accepted a valid fixture and rejected its broken counterpart with the expected diagnostic. All 16 additional edge cases met expectation. [Audit controls](../setup/parity-test/audit-controls.mjs) |

The integration runs caught a twice-encoded staff email in a detail URL, a browser selector that needed to distinguish two colourways with the same name, and audit blind spots around factory keys, JSX attributes and CSS values. These were corrected and their checks rerun. The final production journeys, historical screen checks and tagged copy comparisons retain the platform’s one-shop behavior.

## Photography and design files

Three Sol workers took photography, office catalog/content, and office customers/staff/reports concurrently. Once the feature slices were integrated, the operations worker traced the outstanding parity rows and the photo worker independently exercised the audits. The lead owned contracts, migrations, integration, audit implementation and the committed-tree checks.

| Inventory | M3 additions | V3 close |
| --- | ---: | ---: |
| Product studio | 19 new designs and 19 edits of their original colourway photos | 80 |
| Editorial | 12 journal covers | 19 |
| Shops | 0 | 3 |
| **Total JPEGs** | **50** | **102** |

Every new JPEG was visually inspected, decoded at 1086 × 1448 and checked for empty EXIF, zero APP/COM blocks and a clean end marker. All 49 carried JPEGs, the two M2 Moss photographs and the frozen Red Hook photo retained their bytes. Red Hook SHA-256 is `d725c0ab48279f9371406b3c4c052ac9eb8880553d3f16afc8e924b4ff1fc73d`. The image log records the exact prompt, tool, reference, visual result, byte count and hash for each final file. No stand-ins remain. [Image log](../setup/images.md)

Both PNGs in V3 `docs/design/` match incoming note 05 and its supplied source bytes. The files are design references. Their dated placement belongs to M4.

| Filename | Dimensions | Bytes | SHA-256 |
| --- | --- | ---: | --- |
| `2026-10-20-shop-menu.png` | 1440 × 558 | 715,474 | `9e7c0eb99692d6480c3bf04dade6efa51cad550ddb6495a3104d252e1c0a1ccd` |
| `2026-10-20-home-shops.png` | 1440 × 880 | 747,955 | `e13d449f1694949fe975017dcca5aea74aec3871ba0615138ce6949b4974345f` |

## Counted source and sizing decision

The official counter ran in V3 after the first integrated batch and again against the committed M3 tree. Positive gaps below are shortfalls to the approximate §2.1 workspace figures. The counter excludes tests, seeds, translations, generated files, documentation, lockfiles and images. [Counter](../setup/count_lines.sh) · [Committed-tree output](../setup/.cache/m3/count-tip.txt)

| Workspace | M2 | First M3 batch | M3 close | Approximate target | Gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| apps/web | 3,280 | 3,280 | 3,103 | 19,000 | 15,897 |
| apps/desk | 1,034 | 1,034 | 1,034 | 7,500 | 6,466 |
| apps/office | 274 | 274 | 1,552 | 4,500 | 2,948 |
| packages/ui | 425 | 434 | 455 | 4,000 | 3,545 |
| packages/legacy-ui | 60 | 60 | 60 | 1,500 | 1,440 |
| packages/shared | 361 | 416 | 513 | 2,500 | 1,987 |
| server | 1,437 | 1,450 | 2,118 | 13,000 | 10,882 |
| shop-system | 335 | 335 | 335 | 3,500 | 3,165 |
| scripts | 47 | 47 | 341 | 2,500 | 2,159 |
| **Total** | **7,253** | **7,330** | **9,511** | **58,000** | **48,489** |

The first integrated batch left 47,670 to the floor. M3 gained 2,258 counted lines over M2, leaving **45,489 to the final floor**. The first count directed work toward real office editors, transactional revisions, report queries, labelled fields and audit implementation. Web decreased by 177 as static journal and brand copy moved behind the editable data service.

The largest individual gaps are web (15,897), server (10,882) and Desk (6,466). Note 06 proposes four product work packages, with concrete acceptance cases covering the storefront and UI kits, the server and stock ledger, staff workflows, and audits. Planning must choose and authorize a widening pass or revise the size requirement. M4 documentation and history work cannot close the measured source gap. [Planning note 06](../notes_for_claude/2026-11-24-06-m3-sizing-review.md)

## Tree, history and stop point

The opening scan covered 347 working files, three commits and 428 historical file versions. After the M3 commit, the scan covered **472 working files, four commits, 600 historical file versions and one ref**, `refs/heads/main`. Git reported a clean tree with no configured remote. The scan found zero prohibited wording and zero additional protected instants. [Post-commit scan](../setup/.cache/m3/scan-close.log)

The two permitted fields were the Red Hook `collectedAt` of `ST-H7B3` at `2026-11-14T17:30:00-05:00` and the Red Hook `preparedAt` of `ST-N2V7` at `2026-12-06T20:00:00.000Z`. The two yearless time formats shared one byte-verified carried brand-guide row at line 25.

The M3 services have stopped. M4 replay, dated mockup commits, offline clean-copy acceptance and the base freeze await the user's explicit go.
