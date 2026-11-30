# Søren & Thorne M3x-f report

**The formatted baseline is 25,102 strict lines, 24,509 strict lines excluding mocks, and 31,203 raw lines including tests.** Formatting adds 11,936 strict lines to the measured size of batch 1. The remaining gap to the 50,000 end-of-M3x minimum is **24,898**. Planning can use this tree to size batch 2.

V3 opened clean at `7446cccf35c34966d7ed10e3d743ff5828409eb4`. The only new commit on local `main` is **`70b193c4db15ed7b5e7904cbcc15ebf477b63dc3`**, *Format the workspaces with Prettier*. The product behavior and acceptance cases are those of batch 1. [Batch 1 baseline](M3x-1_report.md)

## Formatting and parity

Prettier 3.10.1 uses semicolons, single quotes, trailing commas and a 100-column print width. Both npm formatting scripts load the SQL plugin with the PostgreSQL dialect. `npm run lint` runs `format:check` before ESLint. The ignore file contains only directory and file-type patterns for build output, public files, JSON and JSON Lines, Markdown and MDX. New product source goes through the same check. [Decisions](build_decisions.md)

An independent replay read every tracked file from the batch 1 commit. Of 257 formatter-supported source files, 234 changed and 23 were already formatted. All 265 other tracked files outside the root package manifest and lockfile retained their bytes. Three files needed a second Prettier pass to reach stable output. The replay matched their final contents, verified the two new root config files separately, and checked every SQL token and statement boundary across the 15 migrations. Existing lock entries and dependency versions were preserved. [Formatting replay](../setup/.cache/m3x-f/verify-format.log) · [Lint and format check](../setup/.cache/m3x-f/lint-final.log)

The revised parity check loads the three TypeScript originals and the token CSS section from V2 tag `release-2026-11-21`, formats those inputs with the pinned V3 formatter and config, and compares the results to the actual files on disk. All four matched. The original 50 public files also matched their tagged bytes. [Carried-source check](../setup/parity-test/carried.mjs) · [Results](../setup/.cache/m3x-f/seed-checks-final.log)

For all seven carried reservations, the English renderer produced the same 21 subjects, bodies, channels and send times as the original renderer. The single-period hold suppressed its reminder. In the live office preview, the six English reservations matched the original renderer for all 18 messages. The seventh reservation is stored in Spanish, and all three of its previews matched the Spanish renderer. Both service modes compared the DOM text, including line breaks, and the exact send instants. [Preview comparison](../setup/parity-test/message-copy.mjs) · [Development results](../setup/.cache/m3x-f/parity-dev/message-copy.log) · [Built results](../setup/.cache/m3x-f/persistence/message-copy.log)

## Workspace counts

The strict measure counts cloc code lines in TS, TSX, CSS and SQL, excluding tests, seed files, translations, generated files and lockfiles. The second measure also excludes the shop-system and future messaging mock. Raw counts physical lines in the same languages, including tests, blanks and comments. Shared end-to-end tests and root-level test configuration appear separately. [Counter](../setup/count_lines.sh) · [Committed-tree output](../setup/.cache/m3x-f/count-close.txt)

| Workspace | Strict | Strict excluding mocks | Raw including tests | End-of-M3x workspace floor | Gap |
| --- | ---: | ---: | ---: | ---: | ---: |
| apps/web | 9,070 | 9,070 | 9,659 | 17,000 | 7,930 |
| apps/desk | 4,530 | 4,530 | 5,273 | 7,000 | 2,470 |
| apps/office | 3,004 | 3,004 | 3,149 | 5,000 | 1,996 |
| packages/ui | 1,215 | 1,215 | 1,285 | 3,000 | 1,785 |
| packages/legacy-ui | 134 | 134 | 155 | 1,000 | 866 |
| packages/shared | 901 | 901 | 1,144 | 1,500 | 599 |
| server | 5,120 | 5,120 | 6,867 | 12,000 | 6,880 |
| shop-system | 593 | 0 | 780 | 3,000 | 2,407 |
| Messaging mock, due in batch 2 | 0 | 0 | 0 | 1,500 | 1,500 |
| scripts | 535 | 535 | 549 | 1,000 | 465 |
| tests | 0 | 0 | 2,327 | — | — |
| Root | 0 | 0 | 15 | — | — |
| **Total** | **25,102** | **24,509** | **31,203** | **52,000** | **26,898** |

The batch 1 interim references were approximately 12,000 for web, 4,500 for Desk and 7,000 for server. After formatting, web is 2,930 below that figure, Desk is 30 above and server is 1,880 below. Web and server together account for 14,810 of the remaining 26,898 lines against the workspace floors.

## Verification

| Check | Result |
| --- | --- |
| Workspace commands | All eight builds and typechecks passed. Root formatting and lint passed. Vitest passed 91 tests in 26 files, including page states. [Build](../setup/.cache/m3x-f/build-final.log) · [Types](../setup/.cache/m3x-f/types-final.log) · [Tests](../setup/.cache/m3x-f/tests-final.log) |
| Development and built journeys | 39/39 in each mode, with distinct databases, outboxes and vendor journals. The populated split-reservation report passed again in each mode. [Development](../setup/.cache/m3x-f/journeys-dev/e2e.log) · [Built](../setup/.cache/m3x-f/journeys-built/e2e.log) |
| Bilingual sweep | 33 route patterns and 189 visits per language per mode, 756 visits in total. Each run included 80 product and 18 event pages. Both production dictionaries contained all 1,573 values in the shipped JavaScript. [Development](../setup/.cache/m3x-f/parity-dev/customer-locales.log) · [Built](../setup/.cache/m3x-f/parity-built/customer-locales.log) · [Bundle](../setup/.cache/m3x-f/bundle.log) |
| Carried parity | Replayed the 219-row ledger, including 16 documents, 188 source-inventory strings and 139 further key mappings. A–D Desk, storefront and guest views agreed at all twelve shop/clock combinations. Shell, both drawer receipt forms, the guest link, 62 carried cards, ten help answers and three journal entries matched. [Ledger](../setup/.cache/m3x-f/ledger.log) · [Historical screens](../setup/.cache/m3x-f/parity-built/shop-screens.log) · [Carried copy](../setup/.cache/m3x-f/parity-built/storefront-copy.log) · [Editorial](../setup/.cache/m3x-f/parity-built/editorial-copy.log) |
| Seed and upgrade | 57/57 seed checks passed, including 180 ordinary-date pickup comparisons, the carried HTTP records and A–D projections. Two independent seasonal and hem generator runs reproduced the tracked outputs. Both service modes passed all 40 hem histories and 802 receipt checks. An edited M1 account and wishlist survived two schema upgrades. [Seed results](../setup/.cache/m3x-f/seed-checks-final.log) · [Hem seed](../setup/.cache/m3x-f/parity-dev/hem-seed.log) · [Upgrade](../setup/.cache/m3x-f/upgrade.log) |
| Cross-surface behavior and restart | The storefront reservation appeared on Desk at the same fixed clock for each carried pickup option. October hem HM-808C went from a Red Hook receipt to Fort Greene intake, the Wednesday round, the Spanish ready text, preview, send log and Red Hook account collection. Stock matched at five clocks. The brand note and journal summary survived a five-service restart and appeared in both staff and customer views. [Hem trace](../setup/.cache/m3x-f/persistence/counter-hem-journey.log) · [Restart](../setup/.cache/m3x-f/persistence/office-verify.log) |
| Audits and history | All 15 audits, 15 positive/negative control pairs and 16 additional probes passed. The post-commit audit covered 526 working files, 13 commits, 1,020 historical file versions and one local ref. Only the permitted protected instants were found. Git reported a clean worktree and no configured remote. [Audits](../setup/.cache/m3x-f/audits-final.log) · [Controls](../setup/.cache/m3x-f/controls-final.log) · [Tree and history](../setup/.cache/m3x-f/scan-close.log) |

One standalone seed check reached the API while its initial search export was still loading and received a 503. The successful fresh-store replay waited for search readiness before running the same assertions. All verification services were local.

M3x-f is the stop point. Planning owns the batch 2 instructions. The initial-2024 formatter setup and formatted historical commits belong to the later M4 replay, subject to explicit approval.
