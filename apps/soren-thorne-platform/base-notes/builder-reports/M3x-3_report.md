# Søren & Thorne M3x-3

25 November 2026 · Local main · `ae8639f3c21dc11f859fda5e723f2827cd48f224`

**Feature work stopped after §10.10 row 13, Catalog media library.** Row 12 closed at 49,928 strict. Row 13 added 727 and closed at 50,655. Closing checks removed three shared lines and added eight Office lines to preserve tagged time code and the New York schedule display. The final tree has **50,660 strict**, 160 above the 50,500 gate and 4,937 above the opening SHA. Row 14 was the first unbuilt item. M4 awaits explicit authorization.

## Final line counts

The counter read the final Git tree. Its raw column includes tests. The strict column excluding mocks drops shop-system and messaging. The expected mix is from §2.1. [Counter output](../setup/.cache/m3x-3/count-close-final.log)

| Workspace | Strict | Strict excluding both mocks | Raw including tests | Expected strict mix | Strict less expected |
| --- | ---: | ---: | ---: | ---: | ---: |
| apps/web | 13,401 | 13,401 | 14,637 | 14,000 | -599 |
| apps/desk | 8,314 | 8,314 | 9,594 | 8,200 | +114 |
| apps/office | 6,338 | 6,338 | 6,947 | 7,000 | -662 |
| packages/ui | 2,851 | 2,851 | 3,159 | 2,800 | +51 |
| packages/legacy-ui | 409 | 409 | 530 | 400 | +9 |
| packages/shared | 2,331 | 2,331 | 2,700 | 2,000 | +331 |
| server | 13,053 | 13,053 | 16,335 | 12,500 | +553 |
| shop-system | 1,582 | 0 | 2,292 | 1,600 | -18 |
| messaging | 1,375 | 0 | 1,536 | 1,400 | -25 |
| scripts | 1,006 | 1,006 | 1,067 | 1,000 | +6 |
| tests | 0 | 0 | 3,311 | 0 | +0 |
| (root) | 0 | 0 | 15 | 0 | +0 |
| total | 50,660 | 47,703 | 62,123 | 50,900 | -240 |

## Each completed item

The starting commit was `1e60daedf411d77248b4abcc8dc8f10de41b0c87` at 45,723 strict. The plan records each workspace delta and its focused checks. [Plan](plan.md) · [Implementation decisions](build_decisions.md)

| Row | Completed work | Checkpoint and official count | Strict change | Cumulative strict |
| ---: | --- | --- | ---: | ---: |
| 0 | Attendance, rota, sandbox rules, kit and duplicate cleanup | [`551028317c`](../setup/.cache/m3x-3/row0-count.log) | -60 | 45,663 |
| 1 | Events calendar | [`05938245f9`](../setup/.cache/m3x-3/row1-count.log) | +331 | 45,994 |
| 2 | Account store credit | [`55961805ee`](../setup/.cache/m3x-3/row2-count.log) | +194 | 46,188 |
| 3 | Brand directory | [`9be9584838`](../setup/.cache/m3x-3/row3-count.log) | +243 | 46,431 |
| 4 | Size guide | [`0386829d60`](../setup/.cache/m3x-3/row4-count.log) | +132 | 46,563 |
| 5 | Past event archive | [`ba0dcf9ae6`](../setup/.cache/m3x-3/row5-count.log) | +86 | 46,649 |
| 6 | Editorial search | [`ee16dd1351`](../setup/.cache/m3x-3/row6-count.log) | +50 | 46,699 |
| 7 | Customer requests and call-backs | [`6fdea7dd1a`](../setup/.cache/m3x-3/row7-count.log) | +779 | 47,478 |
| 8 | Lookbook studio and published lookbooks | [`0dfc70a7b6`](../setup/.cache/m3x-3/row8-count.log) | +877 | 48,355 |
| 9 | Reservation reconciliation | [`5ff362cff7`](../setup/.cache/m3x-3/row9-count.log) | +296 | 48,651 |
| 10 | Audit retention | [`ff67d2755f`](../setup/.cache/m3x-3/row10-count.log) | +289 | 48,940 |
| 11 | Sent newsletter archive | [`f680ca40c6`](../setup/.cache/m3x-3/row11-count.log) | +251 | 49,191 |
| 12 | Translation workbench | [`6fb39dd24f`](../setup/.cache/m3x-3/row12-count.log) | +737 | 49,928 |
| 13 | Catalog media library | [`385b5a284b`](../setup/.cache/m3x-3/row13-count.log) | +727 | 50,655 |
| | Restore the tagged time source | [`63bcac0e65`](../setup/.cache/m3x-3/review-fix-count.log) | −3 | 50,652 |
| | Lookbook schedule clock | [`ae8639f3c2`](../setup/.cache/m3x-3/count-close-final.log) | +8 | 50,660 |

Row 0 includes the item-and-line reservation API commit `bc9ec05` and the Office and shared-code checkpoint `5510283`. Per-line changes check the selected open, unprepared lines. The account change page continues to check every line. Office attendance now pages and sorts on the server, and rota fields show their server errors beside the inputs. The formatting rules include the storefront public-feature source. The plan records the kit adoptions, removals and shared implementations. The incremental commits remain on local main. The approved history sequence places the sandbox rules with the original reservation API when the dated history is assembled.

The cache-key correction `dec838e` and route-documentation corrections `23f1782` and `5289f90` added zero strict lines. The closing code correction reuses the server’s existing New York shop-day helper in reconciliation and retention, restoring the complete tagged time module.

## Verification

| Check | Outcome and evidence |
| --- | --- |
| Workspace build, typing and style | All nine workspaces built and typechecked. Pinned Prettier and ESLint passed. Vite emitted a bundle-size advisory. [Build](../setup/.cache/m3x-3/build-final.log) · [Types](../setup/.cache/m3x-3/types-final.log) · [Formatting and lint](../setup/.cache/m3x-3/lint-final.log) |
| Unit, integration and page states | 219/219 tests in 59 files. The separate Pacific-time run passed the carried time and pickup cases. [Full suite](../setup/.cache/m3x-3/tests-final.log) · [Pacific run](../setup/.cache/m3x-3/clock-west-final.log) |
| Source audits and controls | All 17 audits passed. All 15 valid/invalid control pairs and all 16 edge probes produced their expected results. Both history controls passed. [Audits](../setup/.cache/m3x-3/audits-final.log) · [Control pairs and probes](../setup/.cache/m3x-3/controls-final.log) · [History controls](../setup/.cache/m3x-3/history-controls-final.log) |
| Historical and added fixtures | Two independent generator runs reproduced all 17 carried outputs byte for byte. The separate confirmation-register generator reproduced 159 entries. Two fresh platform databases agreed at all four clocks on the new seed and missing-Spanish fields. All 18 recap photos resolve, all three label charts and the general fallback match, and each shop has three local call-backs. Each database began with zero jobs. [Generator](../setup/.cache/m3x-3/reproduction-final.log) · [Register](../setup/.cache/m3x-3/register-reproduction-final.log) · [Added fixtures](../setup/.cache/m3x-3/topup-seed-final.log) |
| Carried fixtures, Office and mail | All 14,873 provider envelopes reconcile with platform history, including 14,769 sends across 64 newsletter editions, 66 weekly digests and 38 hem ready texts. At A, the mending circle has 13 booked and two waiting. All three shops have eleven rota weeks and pending cover. [Mail audit](../setup/.cache/m3x-3/audits-final.log) · [Office seed](../setup/.cache/m3x-3/office-seed-final.log) · [Desk seed](../setup/.cache/m3x-3/desk-counter-seed-final.log) |
| Existing-store upgrades and reset | The M1 account and wishlist survived two upgraded starts. The formatted CU7 store passed all four ownership and profile variants on two applications. A disposable reset cleared runtime jobs, attempts, a provider message and a local reservation, then restored the committed seed. [M1 upgrade](../setup/.cache/m3x-3/upgrade-final.log) · [CU7 upgrade](../setup/.cache/m3x-3/formatted-upgrade-final.log) · [Reset](../setup/.cache/m3x-3/reset-final.log) |
| Tagged inventory and photography | Rechecked all 219 ledger rows, 16 documents, 188 source-inventory values, 139 key mappings and 275 tagged file references. All 53 reviewed photographs matched their recorded SHA-256, decoded dimensions and JPEG marker requirements. [Ledger](../setup/.cache/m3x-3/ledger-final.log) · [References and photos](../setup/.cache/m3x-3/references-and-images-final.log) |
| Seasonal acceptance | 59/59 checks passed against the built services, with both the tagged V2 source and an independently regenerated fixture set supplied. The Desk HTTP probe also verified the shop-local deliveries and the printable split hold. [Seasonal run](../setup/.cache/m3x-3/seed-services/season.log) · [Desk HTTP probe](../setup/.cache/m3x-3/seed-services/counter-seed-api.log) |
| Personal pickup and hem trace | At the default vendor rate, all three pickup choices matched their receipt and Desk projections. HM-3FAB traced purchase P-8503 from Red Hook through Fort Greene intake, the Wednesday round, the ready text, Spanish preview, send log, account and collection. Stock matched at five clocks. The two seeded customer traces also matched. [Pickup](../setup/.cache/m3x-3/personal-final/pickup.log) · [Hem](../setup/.cache/m3x-3/personal-final/counter-hem-journey.log) |
| Restart, delivery retry and rate limit | Saved brand and journal edits survived a six-service restart in staff and customer views. Retrying a soft bounce produced six signed receipts and an operator audit entry. The hard bounce remained suppressed. The unsigned HTTP control returned 401 and the default rate limit returned 429 with a 54-second Retry-After. [Save](../setup/.cache/m3x-3/personal-final/office-save.log) · [Restart](../setup/.cache/m3x-3/personal-final/office-verify.log) · [Retry](../setup/.cache/m3x-3/personal-final/office-provider-retry.log) · [Default limit](../setup/.cache/m3x-3/personal-final/default-rate.log) |
| Translation import and media crops | A real Office CSV export contained only the filtered journal rows. The preview preserved the public title until confirmation. Confirmation updated its Spanish text and review state, and a stale reimport was rejected. The original title was restored. Portrait and landscape crops decoded to the requested sizes. The media browser journey also exercises the 600 × 600 square crop, both language descriptions and original bytes. [Office import and crops](../setup/.cache/m3x-3/personal-final/office-topup.log) |
| Browser journeys | Fresh development **59/59**, fresh built **59/59**. The split-reservation report then passed on each populated store. Each verification stack released all six ports. [Development](../setup/.cache/m3x-3/journeys-final-dev/e2e.log) · [Built](../setup/.cache/m3x-3/journeys-final-built/e2e.log) · [Development repeat](../setup/.cache/m3x-3/journeys-repeat-dev/e2e.log) · [Built repeat](../setup/.cache/m3x-3/journeys-repeat-built/e2e.log) |
| Carried browser and HTTP parity | The tagged pickup, time, stock and token sources matched; all 50 tagged public assets matched byte for byte. The carried five shop records, 40 products, nine events and 117 movements matched over HTTP. All 180 ordinary-date pickup comparisons, twelve shop/clock combinations, four guest cases, 62 rendered product cards, ten help answers, three journal entries and 21 message instances passed in both modes. [Development replay](../setup/.cache/m3x-3/parity-ae8639f3c2-dev/results.txt) · [Built replay](../setup/.cache/m3x-3/parity-ae8639f3c2-built/results.txt) · [Parity ledger](../setup/parity.md) |
| Bilingual routes | 48 route patterns and 207 visits per language per mode, **828 visits** in total. Each sweep covered all 80 products and 18 event details. The built bundle contained all 1,891 values in each dictionary. [Development](../setup/.cache/m3x-3/parity-ae8639f3c2-dev/customer-locales.log) · [Built](../setup/.cache/m3x-3/parity-ae8639f3c2-built/customer-locales.log) · [Bundle](../setup/.cache/m3x-3/parity-ae8639f3c2-built/locale-bundle.log) |
| Local tree, history and runtime data | Clean local main, zero configured remotes, clean cumulative whitespace check. The post-commit scan covered 881 working files, 69 commits, 1,704 historical file versions and one ref. The 234 files present in V3’s runtime store at opening retained their SHA-256 hashes and the file inventory matched after shutdown. [Closing tree and history scan](../setup/.cache/m3x-3/scan-close-final.log) · [Runtime comparison](../setup/.cache/m3x-3/runtime-final.log) |

The history scan found the two permitted carried seed instants, the collection of ST-H7B3 in Red Hook on 14 November and the preparation of ST-N2V7 in Red Hook on 6 December. It also identified the inherited yearless time examples in the verified brand guide. All matched the tagged sources.

The high-volume browser suites used the isolated vendor rate allowance from M3x-2. The personal trace and its explicit 401/429 controls ran at the normal limit. Media crops were generated on demand with the local ffmpeg executable inside the verification stores. The checked-in originals retained their bytes.

Verification also caught the Content workbench address missing from the page-doc audit, an extra export in the carried time source, and a media journey that selected Spanish through an unsupported home-page query parameter. The final suite exercised the documented route, the tagged time source, the scheduled lookbook’s New York time and the storefront’s language selector.

M3x-3 closes here. M4 requires explicit go.
