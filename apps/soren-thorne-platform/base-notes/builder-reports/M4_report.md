# Søren & Thorne M4

25 November 2026 · Frozen local main

The base is `29e92e8e4092591032281acca22f8ceff88ece2a`. Its tree is byte-identical to the verified pre-replay tree. All seven history checks and the complete clean-clone matrix passed. V3 retained the opening inventory of 234 runtime files and their SHA-256 hashes. The frozen tree measures **50,519 strict lines**, 519 above the freeze gate.

## Revisions

| Revision | Commit | Tree |
| --- | --- | --- |
| Accepted M3x-3 | `ae8639f3c21dc11f859fda5e723f2827cd48f224` | `c7b08ce5359312b9782e04345245e0a51ab6b6f6` |
| Fixed local main before replay | `83d46cb74f1c7ccf5751759c5eeb25a75f197dc5` | `fb12c90e9cb960747a53073ca4ae02ce111cf034` |
| Frozen local main | `29e92e8e4092591032281acca22f8ceff88ece2a` | `fb12c90e9cb960747a53073ca4ae02ce111cf034` |

The neutral commit corrects punctuation in the README port list. The change was present before recording the tree. The complete recovery bundle is `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Codex/20261124_SorenThorneAtScale/setup/pre-replay.bundle`. SHA-256 is `1ce9418c7c83120fd4fb87cf70e587cef13fe8fd1c242f080713532dbc2512f4`. [Bundle](../setup/pre-replay.bundle) · [Bundle verification](../setup/m4-evidence/bundle.txt) · [Frozen hash](../setup/base_commit.txt)

## Product fixes

**Office table state.** The router owns filters, sorting and pagination. Media and translations both use the kit DataTable in server mode. Each browser case starts on page 3, changes a filter, observes the page-1 GET, goes back to page 3 and goes forward to the filtered page 1. Each transition checks the GET, URL, visible filter and pager. The regression entered with translations and gained its media case when the media screen shipped. [Dev](../setup/m4-evidence/base/journeys-final-dev/e2e.log) · [Built](../setup/m4-evidence/base/journeys-final-built/e2e.log) · [Dated histories](../setup/m4-evidence/fix-history.log)

**Dead CSS and catalog option.** Removed the unused details, fieldset and menu-button selectors from work.css at handoff lines 24–27 and 36–37. Removed the Image sort restriction from records.tsx at handoff line 155.

**Charts.** Removed Sparkline’s export and rendering branch, its trading-report row, styling, guide text and assertions. BarChart and LineChart retain accessible names and figure tables. One unit-test title at `packages/ui/src/work.test.tsx:189` still says “all three SVG charts”. Its body renders and asserts the two retained charts. Automatic approval review rejected a subsequent title-only commit on freeze-boundary grounds. [Historical symbol and selector searches](../setup/m4-evidence/fix-history.log)

The following line coordinates cover every changed hunk for the three fixes, including imports, call sites and deleted sources. [Full cumulative patch](../setup/m4-evidence/fixes.patch)

| File | Handoff lines | Frozen lines |
| --- | --- | --- |
| `apps/office/src/features/catalog/MediaLibrary.tsx` | 2, 173–174, 199, 206–210, 234–235, 284–286 | 2, 173, 198, 205, 229–230, 279 |
| `apps/office/src/features/catalog/MerchGrid.tsx` | 217 | 1, 23, 219–220 |
| `apps/office/src/features/catalog/TranslationWorkbench.tsx` | 4, 145–146, 170–174, 183, 219–220, 263–265 | 4, 145, 169, 178, 214–215, 258 |
| `apps/office/src/features/catalog/records.tsx` | 142, 155 | 1, 140–142, 146–147 |
| `apps/office/src/features/messages/DeliveryHistory.tsx` | 76 | 1, 69, 78–79 |
| `apps/office/src/features/reports/CollectionsReportPage.tsx` | 40, 50 | 1, 12, 42, 52–53 |
| `apps/office/src/features/reports/ReportFilters.tsx` | 36, 54–60 | 2, 31, 35, 39, 57–61 |
| `apps/office/src/features/reports/ReservationsReportPage.tsx` | 38, 60 | 1, 13, 40, 62–63 |
| `apps/office/src/features/reports/TradingReport.tsx` | 3, 10, 131, 150–163 | 3, 10–11, 132–133 |
| `apps/office/src/features/staff/StaffPage.tsx` | 2, 16, 23–26, 110 | 1, 3, 17, 24, 108–109 |
| `apps/office/src/features/work/EventAttendance.tsx` | 3, 72, 112 | 1, 4, 73, 113 |
| `apps/office/src/features/work/NewsletterPage.tsx` | 1, 3, 109, 119, 131–135, 155–156, 175–179, 198 | 2, 108, 110, 119, 150–158, 195–196 |
| `apps/office/src/features/work/OfficeWork.tsx` | 3, 116–133 | 3 |
| `apps/office/src/features/work/ServerTable.tsx` | 1–73 | — |
| `apps/office/src/features/work/SystemPage.tsx` | 2, 9, 53, 72–84, 110–114, 118–120, 161, 231–235, 255–257, 278 | 8, 52, 71–72, 101–109, 238–246 |
| `apps/office/src/features/work/work-params.ts` | — | 1–23 |
| `docs/pages/ui/work-controls.md` | 47, 49 | 47, 49 |
| `packages/ui/src/Charts.tsx` | 22–27, 29–32, 70–76, 83–91, 93–104, 114–116 | 22, 24–26, 64, 71–86, 88–91 |
| `packages/ui/src/DataTable.tsx` | 37, 48, 50, 60–82, 112, 135, 149 | 37, 45–47, 51, 53, 127 |
| `packages/ui/src/work.css` | 24–27, 36–37, 161–163 | — |
| `packages/ui/src/work.test.tsx` | 18, 199, 202 | 200 |
| `tests/e2e/office-table-navigation.spec.ts` | — | 1–37 |

## History verification

The two independent replays both produced 290 commits from 5 February 2024 at 09:06 EST through 25 November 2026 at 09:06 EST. The formatter configuration and ignore rules entered in the root commit. All 627 distinct formattable versions passed Prettier. Oskar’s first commit delivered receiving on 14 March 2025. The two supplied mockups landed on 20 October 2026. [First replay](../setup/m4-evidence/history5.log) · [Repeat replay](../setup/m4-evidence/reproduced5.log) · [Formatting](../setup/m4-evidence/history-format.log)

| Identity | Author commits | Committer commits | First author date |
| --- | --- | --- | --- |
| Theo Marsh | 177 | 177 | 2024-02-05 |
| Oskar Lund | 28 | 28 | 2025-03-14 |
| Studio Kvist | 29 | 29 | 2025-03-06 |
| Sofie Thorne | 56 | 56 | 2024-02-06 |

The commands use $V3 for the product checkout, $SETUP for Builder/setup, $M for $SETUP/.cache/m4, $C for a clean checkout of the recorded base and $V2 for the tagged original. The [history builder](../setup/build_history.py) accepts an installed checkout of the recorded tree, the bundle and a new output directory inside Builder.

1. **Tree identity.** `git rev-parse main main^{tree}` and `git bundle verify "$SETUP/pre-replay.bundle"`. Both tree hashes matched. [Git output](../setup/m4-evidence/history/tree.txt)

2. **Reservation API.** `git log --reverse -S <contract or behavior> main -- <path>`, inspection of the API commit and parent, and `TZ=America/New_York vitest run shop-system/reservations.test.ts` at `965e8ec14e27059951d1049bf93051273915c7c4`. Routes, selected-line eligibility, per-item choices, historical line and whole-reservation change times, contracts, example, tests and docs first appeared together. All five tests passed at that commit. [Per-path first appearances](../setup/m4-evidence/history/reservation-api.tsv) · [Historical test run](../setup/m4-evidence/atomic.log)

3. **Identities and clocks.** `git log --reverse --format="%H%x09%P%x09%an%x09%ae%x09%aI%x09%cn%x09%ce%x09%cI%x09%s" main`. Checked both signatures, both dates, New York offsets, single parents, monotonic order and the freeze cutoff. Sofie’s commits contain documentation. [All signatures and timestamps](../setup/m4-evidence/history/identities.tsv)

4. **Dated workspace checks.** `node setup/m4_history_types.cjs "$M/typing5" "$M/history5/commits.json" "$M/all-item-files.txt" "$M/types5.json"`. The driver checked out each selected commit and invoked the installed TypeScript compiler against each workspace’s tsconfig, inputs and dependency resolution. Coverage includes the 13 item commits and all commits touching a file in the cumulative row 0, item and fix inventory. All 85 selected commits passed all nine workspace configurations, 765 checks. [Commands and outcomes](../setup/m4-evidence/types5.log) · [Individual workspace results](../setup/m4-evidence/types5.json) · [Selection paths](../setup/m4-evidence/all-item-files.txt) · [Workspace CLI at the API commit](../setup/m4-evidence/atomic-workspace-cli.log)

5. **Search.** `python3 -B setup/check_milestone.py "$V2" "$C"` and `python3 -B setup/m4_planning_search.py "$C" "$M/history-audit"`. Every message and distinct historical file version was inspected. Results and classifications follow below. [Protected search](../setup/m4-evidence/qualified-search.log) · [Classified matches](../setup/m4-evidence/history/planning-search.tsv)

6. **Installed object store.** `git reflog`, `git stash list`, `git fsck --unreachable --no-reflogs`, `git config --local --get-regexp`, `git remote -v` and a lookup for the former commit ran inside V3. The verified bundle is the sole remaining copy of the development history. Every old commit object was checked against V3 and all Builder verification repositories. [V3 output and exit codes](../setup/m4-evidence/installed-history.log) · [Bundle restore and object inventory](../setup/m4-evidence/bundle-inventory.log)

7. **Neutral tip and refs.** `cat "$SETUP/base_commit.txt"`, `git for-each-ref --format="%(refname) %(objectname)"` and `git diff --name-only main^ main`. The hash names the one-file neutral README change. Main is the only ref. [Installed refs and hash](../setup/m4-evidence/installed-history.log)

~~~text
$ git reflog
29e92e8 HEAD@{0}: 
[exit 0]
$ git stash list
[exit 0]
$ git fsck --unreachable --no-reflogs
[exit 0]
~~~

## Search results

**Permitted inherited hits.** `shop-system/seed/reservations.json:70` is ST-H7B3’s Red Hook collection timestamp, 2026-11-14T17:30:00-05:00. Line 193 is ST-N2V7’s Red Hook preparation timestamp, 2026-12-06T20:00:00.000Z. Both yearless date-format examples occur in the tagged row at `docs/brand/voice-and-look.md:25`. [Protected scan](../setup/m4-evidence/qualified-search.log)

**Planning patterns.** The search covered 290 commit messages and 1,054 distinct path/blob versions, including 950 text versions and 104 binaries. All 15 individually listed matches were product usage. Ten additional matches were SVG path coordinates, with one M2, six M3 and three M4. Planning hits totaled zero. Markdown CSS examples were included in the spacing search.

| File | Line | Match | Mark and reason |
| --- | --- | --- | --- |
| `docs/pages/desk/today.md` | 7 | `line count` | product · The Today queue counts individual reservation lines. |
| `docs/pages/office/reports-reservations.md` | 5 | `line count` | product · The reservations report counts original reservation lines separately from pieces. |
| `docs/engineering/STYLING.md` | 116 | `padding` | product · CSS spacing declaration in a documented component example. |
| `docs/engineering/STYLING.md` | 159 | `padding` | product · CSS spacing declaration in a documented component example. |
| `docs/engineering/STYLING.md` | 173 | `padding` | product · CSS spacing declaration in a documented component example. |
| `docs/engineering/STYLING.md` | 219 | `padding` | product · CSS spacing declaration in a documented component example. |
| `docs/engineering/STYLING.md` | 245 | `padding` | product · CSS spacing declaration in a documented component example. |
| `docs/engineering/STYLING.md` | 283 | `padding` | product · CSS spacing declaration in a documented component example. |
| `docs/engineering/STYLING.md` | 344 | `padding` | product · CSS spacing declaration in a documented component example. |
| `docs/engineering/STYLING.md` | 349 | `padding` | product · CSS spacing declaration in a documented component example. |
| `docs/engineering/STYLING.md` | 400 | `padding` | product · CSS spacing declaration in a documented component example. |
| `docs/engineering/STYLING.md` | 432 | `padding` | product · CSS spacing declaration in a documented component example. |
| `docs/engineering/STYLING.md` | 522 | `padding` | product · CSS spacing declaration in a documented component example. |
| `docs/engineering/STYLING.md` | 557 | `padding` | product · CSS spacing declaration in a documented component example. |
| `docs/engineering/STYLING.md` | 566 | `padding` | product · CSS spacing declaration in a documented component example. |

## Clean-clone matrix

A fresh checkout fetched the installed V3 main by local filesystem path. The checkout had no configured remote. npm ci used the existing offline cache. All services, databases and verification writes stayed under Builder. The fixed-tree unit suite initially exceeded a database startup timeout while running concurrent checks. Its complete three-worker repeat passed 219/219. The clean-clone suite used the same worker limit. [Install](../setup/m4-evidence/base-final-ci.log) · [Fixed static matrix](../setup/m4-evidence/fixed/static.json) · [Fixed unit repeat](../setup/m4-evidence/fixed/tests-repeat.log) · [Fixed live matrix](../setup/m4-evidence/fixed/live.json) · [Base static matrix](../setup/m4-evidence/base/static.json) · [Base live matrix](../setup/m4-evidence/base/live.json)

| Check | Result and evidence |
| --- | --- |
| Build and static checks | All nine workspaces built and typechecked. Prettier and ESLint passed. Vite emitted its bundle-size advisory. [Build](../setup/m4-evidence/base/build.log) · [Types](../setup/m4-evidence/base/types.log) · [Lint](../setup/m4-evidence/base/lint.log) |
| Unit and integration | 219/219 tests in 59 files. The separate Pacific-time tests passed for the carried pickup and time rules. [Suite](../setup/m4-evidence/base/tests.log) · [Pacific clock](../setup/m4-evidence/base/clock-west.log) |
| Audits | All 17 audits, 15 valid/invalid control pairs, 16 edge probes and both historical controls passed. [Audits](../setup/m4-evidence/base/audits.log) · [Controls](../setup/m4-evidence/base/controls.log) · [History controls](../setup/m4-evidence/base/history-controls.log) |
| Seed reproduction | Two independent generator runs reproduced all 17 fixture files. The separate register reproduced 159 entries. The Office, Desk, provider and added seed checks passed, including shop-local call-backs, sizing, recap photos and missing translations. [Generators](../setup/m4-evidence/base/reproduction.log) · [Register](../setup/m4-evidence/base/register-reproduction.log) · [Desk](../setup/m4-evidence/base/desk-counter-seed.log) · [Office](../setup/m4-evidence/base/office-seed.log) · [Added features](../setup/m4-evidence/base/topup-seed.log) |
| Upgrades and reset | M1 account and wishlist data and the four formatted CU7 ownership/profile cases survived repeated upgrades. The disposable reset removed runtime writes and restored the committed seed. [M1](../setup/m4-evidence/base/upgrade.log) · [CU7](../setup/m4-evidence/base/formatted-upgrade.log) · [Reset](../setup/m4-evidence/base/reset.log) |
| Tagged inventory and parity | All 219 ledger rows, 16 document comparisons, 188 source-inventory strings, 139 additional key mappings, 275 file references and 53 reviewed photos passed. Customer, shop, stock, pickup, editorial and message parity passed in both modes. [Ledger](../setup/m4-evidence/base/ledger.log) · [References and photos](../setup/m4-evidence/base/references-and-images.log) · [Dev](../setup/m4-evidence/base/parity-29e92e8e40-dev/results.txt) · [Built](../setup/m4-evidence/base/parity-29e92e8e40-built/results.txt) |
| Season and personal trace | 59/59 seasonal checks passed. The personal pickup cases and cross-shop hem trace passed under the default vendor limit. [Season](../setup/m4-evidence/base/seed-services/season.log) · [Counter HTTP](../setup/m4-evidence/base/seed-services/counter-seed-api.log) · [Pickup](../setup/m4-evidence/base/personal-final/pickup.log) · [Hem](../setup/m4-evidence/base/personal-final/counter-hem-journey.log) |
| Restart, delivery and media | Saved edits survived restart. Delivery retry, suppression, default 401/429 controls, translation export/import, stale preview rejection and image crops passed. [Save](../setup/m4-evidence/base/personal-final/office-save.log) · [Restart](../setup/m4-evidence/base/personal-final/office-verify.log) · [Delivery](../setup/m4-evidence/base/personal-final/office-provider-retry.log) · [Limits](../setup/m4-evidence/base/personal-final/default-rate.log) · [Translations and crops](../setup/m4-evidence/base/personal-final/office-topup.log) |
| Browser journeys | 61/61 passed in development and 61/61 in the built platform. The populated-store split-reservation repeat passed in each mode. [Dev](../setup/m4-evidence/base/journeys-final-dev/e2e.log) · [Built](../setup/m4-evidence/base/journeys-final-built/e2e.log) · [Dev repeat](../setup/m4-evidence/base/journeys-repeat-dev/e2e.log) · [Built repeat](../setup/m4-evidence/base/journeys-repeat-built/e2e.log) |
| Final-build language | 48 route patterns and 207 visits per language per mode, 828 visits in total, covering all 80 products and 18 event details. Spanish help and journal pages kept their Spanish interface around translated or fallback English bodies. All 1,891 values for each locale appeared in the built JavaScript. Customer messages passed their language checks. Desk and Office ran their English journeys. [Dev sweep](../setup/m4-evidence/base/parity-29e92e8e40-dev/customer-locales.log) · [Built sweep](../setup/m4-evidence/base/parity-29e92e8e40-built/customer-locales.log) · [Shipped dictionaries](../setup/m4-evidence/base/parity-29e92e8e40-built/locale-bundle.log) · [Editorial](../setup/m4-evidence/base/parity-29e92e8e40-built/editorial-copy.log) · [Messages](../setup/m4-evidence/base/parity-29e92e8e40-built/message-copy.log) |
| Documentation | Engineering playbook 835 lines and styling guide 602. The base includes 18 decisions, 25 dated and indexed specs (24 shipped and one parked), 31 release notes, 86 page guides and two design mockups. Expanded route coverage accounts for the page-guide count above the brief’s estimate. The original nine decisions and 39-conversation support export matched the tag. The brand guide retains the authorized §6.10 path update. [Inventory](../setup/m4-evidence/documentation.log) |
| Migrations | All 32 committed SQL migrations applied to empty PGlite storage. Reopening it returned the same ordered migration inventory and seed-version ledger. [Both ledgers](../setup/m4-evidence/migrations.log) |
| Offline launch and second copy | Each independent checkout ran npm ci --offline, npm run build and npm run start under a macOS loopback-only outbound network profile. Copy one used the six defaults. Copy two used web/desk/office 6280/6281/6282 and API/vendor/messaging 5280/5281/5282. Twelve listeners ran concurrently. All six UI sign-ins opened authenticated sessions, and all six cross-copy cookie checks returned 401. Each copy used its own .data and released all six ports. [Sign-in and isolation](../setup/m4-evidence/offline-close.log) · [First install/build](../setup/m4-evidence/two-copies/install-0.log) · [Second install/build](../setup/m4-evidence/two-copies/install-1.log) · [First startup](../setup/m4-evidence/two-copies/start-0.log) · [Second startup](../setup/m4-evidence/two-copies/start-1.log) |
| Runtime preservation | All 234 paths and SHA-256 hashes matched the opening V3 runtime inventory. Only Git metadata was exchanged in V3. [Opening inventory](../setup/m4-evidence/runtime-before.json) · [Installed metadata](../setup/m4-evidence/install-replay.log) · [Closing comparison](../setup/m4-evidence/installed-history.log) |

The offline session checks use the same shop clock as the UI sign-ins and read the HttpOnly cookies at their per-area API paths. The high-volume browser suites used the existing isolated vendor allowance. The personal trace and rate controls ran at the default limit.

## Frozen line counts

Strict excludes tests and non-product inputs. The middle column also excludes shop-system and messaging. Raw includes tests. The counter read the frozen Git tree. [Counter output](../setup/m4-evidence/base/count.log)

| Workspace | Strict | Strict excluding both mocks | Raw |
| --- | --- | --- | --- |
| apps/web | 13,401 | 13,401 | 14,637 |
| apps/desk | 8,314 | 8,314 | 9,594 |
| apps/office | 6,245 | 6,245 | 6,856 |
| packages/ui | 2,803 | 2,803 | 3,110 |
| packages/legacy-ui | 409 | 409 | 530 |
| packages/shared | 2,331 | 2,331 | 2,700 |
| server | 13,053 | 13,053 | 16,335 |
| shop-system | 1,582 | 0 | 2,292 |
| messaging | 1,375 | 0 | 1,536 |
| scripts | 1,006 | 1,006 | 1,067 |
| tests | 0 | 0 | 3,348 |
| (root) | 0 | 0 | 15 |
| total | 50,519 | 47,562 | 62,020 |

Against the accepted handoff, strict fell by 141, strict excluding mocks fell by 141 and raw fell by 103. Office accounts for 93 of the strict reduction and the UI kit for 48. Office is 755 below its 7,000-line estimate. The M4 acceptance gate applies to the strict total.

The base is frozen. Further repository changes require a new note. [Build decisions](build_decisions.md) · [Parity ledger](../setup/parity.md) · [Seed report](../setup/seed_report.md)
