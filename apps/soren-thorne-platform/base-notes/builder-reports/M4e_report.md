# M4e · Frozen base

V3 is frozen at `0402b888b57af8f908ee6e76adb2784cb7577083`. The installed checkout contains 339 commits from 2024-02-05 through 2026-11-25. Its tip is “README: use the local inbox address”.

The install-and-build sweep stopped at the requested cutoff. **233 of 339 commits have complete command results.** 9 were in progress and 97 were never started. All recorded npm exits were zero. The separate nine-workspace compiler check covered every commit. All other requested checks passed. [Per-commit exits and cutoff status](../setup/m4e-evidence/builds.tsv)

| Artifact | Verified value |
| --- | --- |
| Installed main and [base pointer](../setup/base_commit.txt) | `0402b888b57af8f908ee6e76adb2784cb7577083` |
| Tree of the base and of the restored development tip | `25c4735a89cbb158f80bebb3eba2fdd5acf873a3` |
| Restored main from [pre-replay-m4c-2.bundle](../setup/pre-replay-m4c-2.bundle) | `19b93f5a86a25a6612d3f24c528ad2ce60781f2e` |
| M4d main | `99a41a7479523af212d7c9485f6f47d9f04f91bf` |
| [setup/m4d-superseded.bundle](../setup/m4d-superseded.bundle) SHA-256 | `ba2b4cdbd0002b272468495fe409fb44ef17ba115a822a5d6f69df82f7a8ede4` |

All 890 tracked paths, modes and blobs match the restored source. A second replay from the development bundle produced the same commit manifest and tip. All nine older bundles matched their saved checksums. [Bundle inventory](../setup/m4e-evidence/archives/bundles.json) · [Independent replay](../setup/m4e-evidence/reproduction.log) · [Certificate](../setup/m4e-evidence/certificate.json)

The scaffold contains the lockfile, dependencies, workspace list and nine manifests. Each workspace gains its scripts with its first source. The root initially runs workspace commands with `--if-present`. Start and reset grow as services and their data directories arrive. Feature styles and translation keys grow with the code that consumes them.

A month-end boot exposed attendance seeding before its tables existed, a tailor seed reader before its ticket file arrived, and an empty October callback seed. The replay introduces the seed readers with their inputs and supports empty historical lists. The May 2024 change that only preloaded future attendance records folded into their later introduction. [Build decisions](build_decisions.md)

## History checks

| §9 check | Observed result | Evidence |
| --- | --- | --- |
| Tree | 890 entries match the bundle, including file modes. | [Tree IDs](../setup/m4e-evidence/history-final/tree.txt) |
| Reservation API | The per-item fields, API, example and tests arrive together on 19 March 2024. Five contract tests passed at that revision. The October per-line changes also land together. | [March symbols](../setup/m4e-evidence/history-final/reservation-api.tsv) · [Atomic tests](../setup/m4e-evidence/history-final/atomic-tests.log) · [October symbols](../setup/m4e-evidence/history-final/october-api.tsv) |
| Identities and dates | Four identities. Matching author and committer dates and New York offsets. All parents precede their children. | [Identity and date ledger](../setup/m4e-evidence/history-final/identities.tsv) |
| Install, build and typecheck | 233 root build exits and 237 root typecheck exits were recorded, all zero. Install ran at 9 of the 10 package or lockfile revisions during the sweep. All 3,051 workspace compiler checks passed. | [Command exit codes](../setup/m4e-evidence/builds.tsv) · [Workspace diagnostics](../setup/m4e-evidence/history-final/types.json) |
| File resolution | 648,787 references checked across the history. Zero misses. The scan checks npm commands and script arguments, HTML assets and entries, TypeScript and CSS imports, package exports, and generated entry files against their build scripts. | [Every revision](../setup/m4e-evidence/history-final/named-files.tsv) · [Misses](../setup/m4e-evidence/history-final/named-file-misses.tsv) |
| Month-end stack | 34 starts, 194 HTTP 200 responses. Each service returned its expected payload or app title. | [Month-end responses](../setup/m4e-evidence/month-end/months.json) |
| Dated features | Routes, symbols, source dates and supporting changes passed their date windows. | [All features](../setup/m4e-evidence/history-final/section-4-features.tsv) · [Symbols](../setup/m4e-evidence/history-final/features.tsv) · [Supporting changes](../setup/m4e-evidence/history-final/supporting-features.tsv) · [Windows](../setup/m4e-evidence/history-final/history-windows.tsv) |
| Routes and screens | Every historical route had a matching screen. All dated route introductions passed. | [Screens at each revision](../setup/m4e-evidence/history-final/route-screen.tsv) · [Dated introductions](../setup/m4e-evidence/history-final/dated-routes.tsv) |
| Files and their first users | All 415 non-exempt files passed. Drawer, session and search wiring arrived with their components and styles. | [First users](../setup/m4e-evidence/history-final/first-users.tsv) · [Shared component wiring](../setup/m4e-evidence/history-final/component-edges.tsv) |
| Tests and features | 272 test titles classified. All named feature tests fell in their windows. | [Test titles](../setup/m4e-evidence/history-final/test-first.tsv) |
| Bilingual copy | 1,889 keys. Both languages agreed in every revision. Each key arrived in the commit that introduced its source, record or owning feature. | [Complete table](../setup/m4e-evidence/history-final/copy-keys.tsv) · [Run-time families](../setup/m4e-evidence/history-final/runtime-families.tsv) |
| Commit subjects | All 73 document subjects matched. The random sample and the shell copy change appear below. | [Document titles](../setup/m4e-evidence/history-final/document-subjects.tsv) · [Random sample](../setup/m4e-evidence/history-final/sample-30.tsv) · [Shell](../setup/m4e-evidence/history-final/shell-copy.tsv) |
| Shop records and language | All four later openings passed. All 36 distinct seed and loader combinations loaded. The review covered 363 shop-language hits and 68 line pairs. | [Names](../setup/m4e-evidence/history-final/shops.tsv) · [Addresses](../setup/m4e-evidence/history-final/shop-locations.tsv) · [Red Hook](../setup/m4e-evidence/history-final/red-hook.tsv) · [Seed loads](../setup/m4e-evidence/history-final/seed-loads.json) · [Count phrases](../setup/m4e-evidence/history-final/shop-count-phrases.tsv) · [Wider phrases](../setup/m4e-evidence/history-final/shop-phrases-all.tsv) · [Substitutions](../setup/m4e-evidence/history-final/substitutions-reviewed.tsv) |
| Record dates | All 38 marked future dates have dated V2 sources. The home month filter arrived on 14 November 2026. | [Marked dates](../setup/m4e-evidence/history-final/dates-marked.tsv) · [Clock examples](../setup/m4e-evidence/history-final/clocks.tsv) · [Product records](../setup/m4e-evidence/history-final/products.tsv) |
| Doc dates and citations | 31 citations and 282 printed date and byline rows passed. | [Citations](../setup/m4e-evidence/history-final/document-citations.tsv) · [Dates and bylines](../setup/m4e-evidence/history-final/doc-dates.tsv) · [Specs and releases](../setup/m4e-evidence/history-final/spec-and-release-commits.tsv) |
| Rhythm | Author/day, minute, weekday, evening, lunch, calendar day and opening-word checks passed. | [Distribution](../setup/m4e-evidence/history-final/history.json) · [Days of month](../setup/m4e-evidence/history-final/month-days.tsv) · [Message openings](../setup/m4e-evidence/history-final/message-openings.tsv) |
| Milestone and planning searches | 339 messages and 1,776 historical file versions. All 78 listed hits were marked product. 17 SVG path matches were counted separately. Four permitted clock strings were traced to their sources. | [Search rows](../setup/m4e-evidence/history-final/planning-search.tsv) · [SVG counts](../setup/m4e-evidence/history-final/planning-summary.json) · [Protected terms](../setup/m4e-evidence/history-final/protected-terms.log) · [Protected strings](../setup/m4e-evidence/history-final/protected-hit-lines.tsv) |
| Historical formatting | 1078 distinct formattable path/blob versions checked. 0 differences. | [Formatter output](../setup/m4e-evidence/history-final/formatting.log) |
| Archive isolation | Only main exists in V3. Every commit is reachable from main. Zero overlaps with 4,722 commit objects recovered from all ten bundles. Reflog, stash, fsck and remote output were empty. Repository-local identity was unset. | [Installed probes](../setup/m4e-evidence/installed/repository-state.json) · [Setup-store census](../setup/m4e-evidence/stores-final.json) |

## Month-end service responses

Each cell gives the local port, HTTP status and returned value or title. A month without commits uses the last available revision. The tests used isolated runtime directories and port overrides. The API answered at `/api/clock`, the shop system at `/shops/red-hook`, messaging at `/health` and the three web apps at `/`.

| Month | Commit | server | shop-system | messaging | web | desk | office |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2024-02 | `080269a8f156` | 54043 · 200 · 2024-02-20T16:30:00.000Z | — | — | — | — | — |
| 2024-03 | `07f7f4ff5279` | 54088 · 200 · 2024-03-21T15:30:00.000Z | 54087 · 200 · red-hook | — | — | — | — |
| 2024-04 | `209e6316d348` | 54149 · 200 · 2024-04-26T15:30:00.000Z | 54147 · 200 · red-hook | 54148 · 200 · ready=true | 54150 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 54151 · 200 · Shop Desk · Søren & Thorne | — |
| 2024-05 | `5d7efd621f15` | 54289 · 200 · 2024-05-29T15:30:00.000Z | 54287 · 200 · red-hook | 54288 · 200 · ready=true | 54290 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 54291 · 200 · Shop Desk · Søren & Thorne | 54292 · 200 · Back office · Søren & Thorne |
| 2024-06 | `36f872109838` | 54416 · 200 · 2024-06-26T15:30:00.000Z | 54414 · 200 · red-hook | 54415 · 200 · ready=true | 54417 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 54418 · 200 · Shop Desk · Søren & Thorne | 54419 · 200 · Back office · Søren & Thorne |
| 2024-07 | `9b1890f6e888` | 54550 · 200 · 2024-07-26T15:30:00.000Z | 54548 · 200 · red-hook | 54549 · 200 · ready=true | 54551 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 54552 · 200 · Shop Desk · Søren & Thorne | 54553 · 200 · Back office · Søren & Thorne |
| 2024-08 | `2bf6f32eba8d` | 54673 · 200 · 2024-08-19T15:30:00.000Z | 54671 · 200 · red-hook | 54672 · 200 · ready=true | 54674 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 54675 · 200 · Shop Desk · Søren & Thorne | 54676 · 200 · Back office · Søren & Thorne |
| 2024-09 | `8edb9c211032` | 54807 · 200 · 2024-09-13T15:30:00.000Z | 54805 · 200 · red-hook | 54806 · 200 · ready=true | 54808 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 54809 · 200 · Shop Desk · Søren & Thorne | 54810 · 200 · Back office · Søren & Thorne |
| 2024-10 | `467a534aba04` | 54938 · 200 · 2024-10-11T15:30:00.000Z | 54936 · 200 · red-hook | 54937 · 200 · ready=true | 54939 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 54940 · 200 · Shop Desk · Søren & Thorne | 54941 · 200 · Back office · Søren & Thorne |
| 2024-11 | `467a534aba04` | 55072 · 200 · 2024-10-11T15:30:00.000Z | 55070 · 200 · red-hook | 55071 · 200 · ready=true | 55073 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 55074 · 200 · Shop Desk · Søren & Thorne | 55075 · 200 · Back office · Søren & Thorne |
| 2024-12 | `467a534aba04` | 55223 · 200 · 2024-10-11T15:30:00.000Z | 55221 · 200 · red-hook | 55222 · 200 · ready=true | 55224 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 55225 · 200 · Shop Desk · Søren & Thorne | 55226 · 200 · Back office · Søren & Thorne |
| 2025-01 | `467a534aba04` | 55354 · 200 · 2024-10-11T15:30:00.000Z | 55352 · 200 · red-hook | 55353 · 200 · ready=true | 55355 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 55356 · 200 · Shop Desk · Søren & Thorne | 55357 · 200 · Back office · Søren & Thorne |
| 2025-02 | `559bf689d223` | 55495 · 200 · 2025-02-25T16:30:00.000Z | 55493 · 200 · red-hook | 55494 · 200 · ready=true | 55496 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 55497 · 200 · Shop Desk · Søren & Thorne | 55498 · 200 · Back office · Søren & Thorne |
| 2025-03 | `3cabbcc4d511` | 55602 · 200 · 2025-03-25T15:30:00.000Z | 55600 · 200 · red-hook | 55601 · 200 · ready=true | 55603 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 55604 · 200 · Shop Desk · Søren & Thorne | 55605 · 200 · Back office · Søren & Thorne |
| 2025-04 | `648d38db06e0` | 55742 · 200 · 2025-04-29T15:30:00.000Z | 55740 · 200 · red-hook | 55741 · 200 · ready=true | 55743 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 55744 · 200 · Shop Desk · Søren & Thorne | 55745 · 200 · Back office · Søren & Thorne |
| 2025-05 | `0f07e53ec709` | 55866 · 200 · 2025-05-29T15:30:00.000Z | 55864 · 200 · red-hook | 55865 · 200 · ready=true | 55867 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 55868 · 200 · Shop Desk · Søren & Thorne | 55869 · 200 · Back office · Søren & Thorne |
| 2025-06 | `d6c4df96d32f` | 55980 · 200 · 2025-06-30T15:30:00.000Z | 55978 · 200 · red-hook | 55979 · 200 · ready=true | 55981 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 55982 · 200 · Shop Desk · Søren & Thorne | 55983 · 200 · Back office · Søren & Thorne |
| 2025-07 | `dc4d88acc91d` | 56140 · 200 · 2025-07-30T15:30:00.000Z | 56138 · 200 · red-hook | 56139 · 200 · ready=true | 56141 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 56142 · 200 · Shop Desk · Søren & Thorne | 56143 · 200 · Back office · Søren & Thorne |
| 2025-08 | `b0ebf9cf2193` | 56295 · 200 · 2025-08-30T15:30:00.000Z | 56293 · 200 · red-hook | 56294 · 200 · ready=true | 56296 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 56297 · 200 · Shop Desk · Søren & Thorne | 56298 · 200 · Back office · Søren & Thorne |
| 2025-09 | `63b163cd9352` | 56444 · 200 · 2025-09-30T15:30:00.000Z | 56442 · 200 · red-hook | 56443 · 200 · ready=true | 56445 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 56446 · 200 · Shop Desk · Søren & Thorne | 56447 · 200 · Back office · Søren & Thorne |
| 2025-10 | `1a789d97a46a` | 56587 · 200 · 2025-10-26T15:30:00.000Z | 56585 · 200 · red-hook | 56586 · 200 · ready=true | 56588 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 56589 · 200 · Shop Desk · Søren & Thorne | 56590 · 200 · Back office · Søren & Thorne |
| 2025-11 | `1bc07735112c` | 56721 · 200 · 2025-11-06T16:30:00.000Z | 56719 · 200 · red-hook | 56720 · 200 · ready=true | 56722 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 56723 · 200 · Shop Desk · Søren & Thorne | 56724 · 200 · Back office · Søren & Thorne |
| 2025-12 | `02bdb6c96966` | 56857 · 200 · 2025-12-22T16:30:00.000Z | 56855 · 200 · red-hook | 56856 · 200 · ready=true | 56858 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 56859 · 200 · Shop Desk · Søren & Thorne | 56860 · 200 · Back office · Søren & Thorne |
| 2026-01 | `02bdb6c96966` | 57086 · 200 · 2025-12-22T16:30:00.000Z | 57084 · 200 · red-hook | 57085 · 200 · ready=true | 57087 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 57088 · 200 · Shop Desk · Søren & Thorne | 57089 · 200 · Back office · Søren & Thorne |
| 2026-02 | `79eb748a6a71` | 57266 · 200 · 2026-02-24T16:30:00.000Z | 57264 · 200 · red-hook | 57265 · 200 · ready=true | 57267 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 57268 · 200 · Shop Desk · Søren & Thorne | 57269 · 200 · Back office · Søren & Thorne |
| 2026-03 | `238eb9921990` | 57449 · 200 · 2026-03-30T15:30:00.000Z | 57447 · 200 · red-hook | 57448 · 200 · ready=true | 57450 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 57451 · 200 · Shop Desk · Søren & Thorne | 57452 · 200 · Back office · Søren & Thorne |
| 2026-04 | `950b49a2cdb5` | 57577 · 200 · 2026-04-08T15:30:00.000Z | 57575 · 200 · red-hook | 57576 · 200 · ready=true | 57578 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 57579 · 200 · Shop Desk · Søren & Thorne | 57580 · 200 · Back office · Søren & Thorne |
| 2026-05 | `9d89301a0ffd` | 57719 · 200 · 2026-05-28T15:30:00.000Z | 57717 · 200 · red-hook | 57718 · 200 · ready=true | 57720 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 57721 · 200 · Shop Desk · Søren & Thorne | 57722 · 200 · Back office · Søren & Thorne |
| 2026-06 | `cecb4e18dcbe` | 57854 · 200 · 2026-06-22T15:30:00.000Z | 57852 · 200 · red-hook | 57853 · 200 · ready=true | 57855 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 57856 · 200 · Shop Desk · Søren & Thorne | 57857 · 200 · Back office · Søren & Thorne |
| 2026-07 | `fc2d37aefe60` | 58004 · 200 · 2026-07-27T15:30:00.000Z | 58002 · 200 · red-hook | 58003 · 200 · ready=true | 58005 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 58006 · 200 · Shop Desk · Søren & Thorne | 58007 · 200 · Back office · Søren & Thorne |
| 2026-08 | `fc2d37aefe60` | 58152 · 200 · 2026-07-27T15:30:00.000Z | 58150 · 200 · red-hook | 58151 · 200 · ready=true | 58153 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 58154 · 200 · Shop Desk · Søren & Thorne | 58155 · 200 · Back office · Søren & Thorne |
| 2026-09 | `d8712a9001b6` | 58294 · 200 · 2026-09-28T15:30:00.000Z | 58292 · 200 · red-hook | 58293 · 200 · ready=true | 58295 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 58296 · 200 · Shop Desk · Søren & Thorne | 58297 · 200 · Back office · Søren & Thorne |
| 2026-10 | `fbc2ca1f4d79` | 58860 · 200 · 2026-10-30T15:30:00.000Z | 58858 · 200 · red-hook | 58859 · 200 · ready=true | 58861 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 58862 · 200 · Shop Desk · Søren & Thorne | 58863 · 200 · Back office · Søren & Thorne |
| 2026-11 | `0402b888b57a` | 58995 · 200 · 2026-11-25T16:30:00.000Z | 58993 · 200 · red-hook | 58994 · 200 · ready=true | 58996 · 200 · Søren & Thorne · Womenswear & Wine Bar, Brooklyn | 58997 · 200 · Shop Desk · Søren & Thorne | 58998 · 200 · Back office · Søren & Thorne |

## Copy families

The account lists started with date, reference and status. Each later column followed the list that supplied it. The size guide introduced inseam and back length with label charts on 7 August 2025. The Spanish Red Hook transit lookup first appeared on 3 June 2024. Greenpoint’s scheduled-hours sentence arrived on 19 November 2026, when its record first contained a scheduled change. Both language files gained each member in the same commit.

| Namespace and key | First copy and user | Date | Producer or lookup |
| --- | --- | --- | --- |
| `account:column.activity` | `909946bd3fe6` | 2026-10-22 | ListControls.sort |
| `account:column.amount` | `909946bd3fe6` | 2026-10-22 | ListControls.sort |
| `account:column.brand` | `7eaa4f38b96c` | 2026-07-16 | ListControls.sort |
| `account:column.date` | `5cd7cabb5c84` | 2024-05-15 | ListControls.sort |
| `account:column.ending` | `909946bd3fe6` | 2026-10-22 | ListControls.sort |
| `account:column.event` | `7b3ab64a5c45` | 2025-06-05 | ListControls.sort |
| `account:column.from` | `5c3b8e8a6da6` | 2024-06-18 | purchase date filters |
| `account:column.guests` | `7b3ab64a5c45` | 2025-06-05 | ListControls.sort |
| `account:column.outcome` | `16db73233c91` | 2026-10-20 | ListControls.sort |
| `account:column.ref` | `5cd7cabb5c84` | 2024-05-15 | ListControls.sort |
| `account:column.shop` | `909946bd3fe6` | 2026-10-22 | ListControls.sort |
| `account:column.size` | `5c3b8e8a6da6` | 2024-06-18 | ListControls.sort |
| `account:column.slug` | `5c3b8e8a6da6` | 2024-06-18 | ListControls.sort |
| `account:column.status` | `5cd7cabb5c84` | 2024-05-15 | ListControls.sort |
| `account:column.to` | `5c3b8e8a6da6` | 2024-06-18 | purchase date filters |
| `account:column.total` | `5c3b8e8a6da6` | 2024-06-18 | ListControls.sort |
| `account:creditTypes.issued` | `909946bd3fe6` | 2026-10-22 | apps/web/src/features/account/StoreCredit.tsx / issued |
| `account:creditTypes.used` | `909946bd3fe6` | 2026-10-22 | apps/web/src/features/account/StoreCredit.tsx / used |
| `account:creditTypes.voided` | `909946bd3fe6` | 2026-10-22 | apps/web/src/features/account/StoreCredit.tsx / voided |
| `account:keepPiece` | `26da2349fcc2` | 2024-05-24 | namespaced literal |
| `account:remove` | `26da2349fcc2` | 2024-05-24 | namespaced literal |
| `account:removeTitle` | `26da2349fcc2` | 2024-05-24 | namespaced literal |
| `account:removeWishlistIntro` | `26da2349fcc2` | 2024-05-24 | namespaced literal |
| `account:status.cancelled` | `5cd7cabb5c84` | 2024-05-15 | apps/web/src/features/account/Reservations.tsx / cancelled |
| `account:status.collected` | `5cd7cabb5c84` | 2024-05-15 | apps/web/src/features/account/Reservations.tsx / collected |
| `account:status.ended` | `5cd7cabb5c84` | 2024-05-15 | apps/web/src/features/account/Reservations.tsx / ended |
| `account:status.getting` | `5cd7cabb5c84` | 2024-05-15 | apps/web/src/features/account/Reservations.tsx / getting |
| `account:status.ready` | `5cd7cabb5c84` | 2024-05-15 | apps/web/src/features/account/Reservations.tsx / ready |
| `cart:size` | `8add512dc4e1` | 2024-05-10 | namespaced literal |
| `catalog:group.brands` | `ffe2878c1cec` | 2026-07-09 | apps/web/src/layout/SearchBox.tsx / brands |
| `catalog:group.events` | `ffe2878c1cec` | 2026-07-09 | apps/web/src/layout/SearchBox.tsx / events |
| `catalog:group.help` | `ffe2878c1cec` | 2026-07-09 | apps/web/src/layout/SearchBox.tsx / help |
| `catalog:group.journal` | `ffe2878c1cec` | 2026-07-09 | apps/web/src/layout/SearchBox.tsx / journal |
| `catalog:group.products` | `ffe2878c1cec` | 2026-07-09 | apps/web/src/layout/SearchBox.tsx / products |
| `catalog:group.recent` | `ffe2878c1cec` | 2026-07-09 | apps/web/src/layout/SearchBox.tsx / recent |
| `catalog:overlayEmpty` | `ffe2878c1cec` | 2026-07-09 | namespaced literal |
| `catalog:searchResults` | `ffe2878c1cec` | 2026-07-09 | namespaced literal |
| `catalog:viewResults` | `ffe2878c1cec` | 2026-07-09 | namespaced literal |
| `fit:hint` | `7eaa4f38b96c` | 2026-07-16 | namespaced literal |
| `giftCards:crumb` | `7f4afe6c4cc3` | 2025-05-22 | namespaced literal |
| `giftCards:history.issued` | `7f4afe6c4cc3` | 2025-05-22 | packages/shared/contracts/vendor-retail.ts / issued |
| `giftCards:history.used` | `7f4afe6c4cc3` | 2025-05-22 | packages/shared/contracts/vendor-retail.ts / used |
| `giftCards:history.voided` | `7f4afe6c4cc3` | 2025-05-22 | packages/shared/contracts/vendor-retail.ts / voided |
| `home:loop` | `1eb54205eacf` | 2024-05-02 | namespaced literal |
| `notifications:description.digest` | `77a8c084d43c` | 2026-03-19 | packages/shared/contracts/customer-notifications.ts / digest |
| `notifications:description.events` | `77a8c084d43c` | 2026-03-19 | packages/shared/contracts/customer-notifications.ts / events |
| `notifications:description.newsletter` | `77a8c084d43c` | 2026-03-19 | packages/shared/contracts/customer-notifications.ts / newsletter |
| `notifications:description.reminders` | `77a8c084d43c` | 2026-03-19 | packages/shared/contracts/customer-notifications.ts / reminders |
| `notifications:exportStatus.failed` | `77a8c084d43c` | 2026-03-19 | packages/shared/contracts/customer-notifications.ts / failed |
| `notifications:exportStatus.queued` | `77a8c084d43c` | 2026-03-19 | packages/shared/contracts/customer-notifications.ts / queued |
| `notifications:exportStatus.ready` | `77a8c084d43c` | 2026-03-19 | packages/shared/contracts/customer-notifications.ts / ready |
| `notifications:kind.digest` | `77a8c084d43c` | 2026-03-19 | packages/shared/contracts/customer-notifications.ts / digest |
| `notifications:kind.events` | `77a8c084d43c` | 2026-03-19 | packages/shared/contracts/customer-notifications.ts / events |
| `notifications:kind.newsletter` | `77a8c084d43c` | 2026-03-19 | packages/shared/contracts/customer-notifications.ts / newsletter |
| `notifications:kind.reminders` | `77a8c084d43c` | 2026-03-19 | packages/shared/contracts/customer-notifications.ts / reminders |
| `notifications:topic.events` | `dad56bc4d197` | 2025-05-19 | packages/shared/contracts/customer-notifications.ts / events |
| `notifications:topic.journal` | `dad56bc4d197` | 2025-05-19 | packages/shared/contracts/customer-notifications.ts / journal |
| `notifications:topic.new-arrivals` | `dad56bc4d197` | 2025-05-19 | packages/shared/contracts/customer-notifications.ts / new-arrivals |
| `product:backLength` | `7248c82caea9` | 2025-08-07 | chart measure backLength |
| `product:backLengthIn` | `7248c82caea9` | 2025-08-07 | chart measure backLength |
| `product:bust` | `9d7c472a1165` | 2024-05-06 | chart measure bust |
| `product:bustIn` | `9d7c472a1165` | 2024-05-06 | chart measure bust |
| `product:foot` | `9d7c472a1165` | 2024-05-06 | chart measure foot |
| `product:footIn` | `9d7c472a1165` | 2024-05-06 | chart measure foot |
| `product:inseam` | `7248c82caea9` | 2025-08-07 | chart measure inseam |
| `product:inseamIn` | `7248c82caea9` | 2025-08-07 | chart measure inseam |
| `product:waist` | `9d7c472a1165` | 2024-05-06 | chart measure waist |
| `product:waistIn` | `9d7c472a1165` | 2024-05-06 | chart measure waist |
| `public:allEvents` | `209e6316d348` | 2024-04-26 | namespaced literal |
| `public:category.journal` | `59d2cc4d7d7c` | 2025-10-09 | apps/web/src/features/public/EditorialFilters.tsx / journal |
| `public:category.shop` | `59d2cc4d7d7c` | 2025-10-09 | apps/web/src/features/public/EditorialFilters.tsx / shop |
| `public:category.style` | `59d2cc4d7d7c` | 2025-10-09 | apps/web/src/features/public/EditorialFilters.tsx / style |
| `public:closureNotes.Thanksgiving` | `b49e4d8df950` | 2026-10-01 | shop record red-hook |
| `public:eventKinds.closures` | `5a9e79a14c87` | 2024-10-08 | apps/web/src/features/public/EditorialFilters.tsx / closures |
| `public:eventKinds.fittings` | `5a9e79a14c87` | 2024-10-08 | apps/web/src/features/public/EditorialFilters.tsx / fittings |
| `public:eventKinds.shop` | `5a9e79a14c87` | 2024-10-08 | apps/web/src/features/public/EditorialFilters.tsx / shop |
| `public:eventKinds.wine` | `5a9e79a14c87` | 2024-10-08 | apps/web/src/features/public/EditorialFilters.tsx / wine |
| `public:help` | `5cd7cabb5c84` | 2024-05-15 | namespaced literal |
| `public:hoursWords.Closed` | `07fde403a776` | 2024-04-23 | schedule token Closed |
| `public:hoursWords.Fri` | `07fde403a776` | 2024-04-23 | schedule token Fri |
| `public:hoursWords.Mon` | `07fde403a776` | 2024-04-23 | schedule token Mon |
| `public:hoursWords.Sat` | `07fde403a776` | 2024-04-23 | schedule token Sat |
| `public:hoursWords.Sun` | `07fde403a776` | 2024-04-23 | schedule token Sun |
| `public:hoursWords.Thu` | `07fde403a776` | 2024-04-23 | schedule token Thu |
| `public:hoursWords.Tue` | `07fde403a776` | 2024-04-23 | schedule token Tue |
| `public:hoursWords.Wed` | `07fde403a776` | 2024-04-23 | schedule token Wed |
| `public:hoursWords.am` | `07fde403a776` | 2024-04-23 | schedule token am |
| `public:hoursWords.from` | `07fde403a776` | 2024-04-23 | schedule token from |
| `public:hoursWords.pm` | `07fde403a776` | 2024-04-23 | schedule token pm |
| `public:missingIntro` | `5cd7cabb5c84` | 2024-05-15 | namespaced literal |
| `public:payment.Card` | `b49e4d8df950` | 2026-10-01 | shop record red-hook |
| `public:payment.Cash` | `b49e4d8df950` | 2026-10-01 | shop record red-hook |
| `public:sections.aboutIntro` | `5a9e79a14c87` | 2024-10-08 | apps/web/src/features/public/Visit.tsx / aboutIntro |
| `public:sections.aboutLabels` | `5a9e79a14c87` | 2024-10-08 | apps/web/src/features/public/Visit.tsx / aboutLabels |
| `public:sections.aboutVisit` | `5a9e79a14c87` | 2024-10-08 | apps/web/src/features/public/Visit.tsx / aboutVisit |
| `public:sections.privacyAccount` | `5a9e79a14c87` | 2024-10-08 | apps/web/src/features/public/Visit.tsx / privacyAccount |
| `public:sections.privacyContact` | `5a9e79a14c87` | 2024-10-08 | apps/web/src/features/public/Visit.tsx / privacyContact |
| `public:sections.privacyReservations` | `5a9e79a14c87` | 2024-10-08 | apps/web/src/features/public/Visit.tsx / privacyReservations |
| `public:sections.termsPayment` | `5a9e79a14c87` | 2024-10-08 | apps/web/src/features/public/Visit.tsx / termsPayment |
| `public:sections.termsPickup` | `5a9e79a14c87` | 2024-10-08 | apps/web/src/features/public/Visit.tsx / termsPickup |
| `public:sections.termsReturns` | `5a9e79a14c87` | 2024-10-08 | apps/web/src/features/public/Visit.tsx / termsReturns |
| `public:shopItems.fort-greene.about` | `b49e4d8df950` | 2026-10-01 | shop record and localized field about |
| `public:shopItems.fort-greene.access` | `b49e4d8df950` | 2026-10-01 | shop record and localized field access |
| `public:shopItems.fort-greene.ready` | `b49e4d8df950` | 2026-10-01 | shop record and localized field ready |
| `public:shopItems.fort-greene.transit` | `b49e4d8df950` | 2026-10-01 | shop record and localized field transit |
| `public:shopItems.greenpoint.about` | `b49e4d8df950` | 2026-10-01 | shop record and localized field about |
| `public:shopItems.greenpoint.access` | `b49e4d8df950` | 2026-10-01 | shop record and localized field access |
| `public:shopItems.greenpoint.late` | `b49e4d8df950` | 2026-10-01 | shop record and localized field late |
| `public:shopItems.greenpoint.ready` | `b49e4d8df950` | 2026-10-01 | shop record and localized field ready |
| `public:shopItems.greenpoint.scheduled` | `c10d567e8b98` | 2026-11-19 | shop record and localized field scheduled |
| `public:shopItems.greenpoint.transit` | `b49e4d8df950` | 2026-10-01 | shop record and localized field transit |
| `public:shopItems.red-hook.about` | `b49e4d8df950` | 2026-10-01 | shop record and localized field about |
| `public:shopItems.red-hook.access` | `b49e4d8df950` | 2026-10-01 | shop record and localized field access |
| `public:shopItems.red-hook.ready` | `b49e4d8df950` | 2026-10-01 | shop record and localized field ready |
| `public:shopItems.red-hook.transit` | `c4d2dbc21f4b` | 2024-06-03 | namespaced literal |
| `public:shops` | `5a9e79a14c87` | 2024-10-08 | namespaced literal |
| `public:wines.0` | `209e6316d348` | 2024-04-26 | byTheGlass index 0 |
| `public:wines.1` | `209e6316d348` | 2024-04-26 | byTheGlass index 1 |
| `public:wines.2` | `209e6316d348` | 2024-04-26 | byTheGlass index 2 |
| `public:wines.3` | `209e6316d348` | 2024-04-26 | byTheGlass index 3 |
| `public:wines.4` | `209e6316d348` | 2024-04-26 | byTheGlass index 4 |
| `public:wines.5` | `209e6316d348` | 2024-04-26 | byTheGlass index 5 |
| `receipt:condition.as-new` | `16db73233c91` | 2026-10-20 | packages/shared/contracts/vendor-retail.ts / as-new |
| `receipt:condition.damaged` | `16db73233c91` | 2026-10-20 | packages/shared/contracts/vendor-retail.ts / damaged |
| `receipt:condition.worn` | `16db73233c91` | 2026-10-20 | packages/shared/contracts/vendor-retail.ts / worn |
| `receipt:outcome.credit` | `16db73233c91` | 2026-10-20 | apps/web/src/features/account/PurchaseDetail.tsx / credit |
| `receipt:outcome.exchange` | `16db73233c91` | 2026-10-20 | apps/web/src/features/account/PurchaseDetail.tsx / exchange |
| `receipt:outcome.refund` | `16db73233c91` | 2026-10-20 | apps/web/src/features/account/PurchaseDetail.tsx / refund |
| `receipt:payment.apple-pay` | `5c3b8e8a6da6` | 2024-06-18 | packages/shared/contracts/vendor-retail.ts / apple-pay |
| `receipt:payment.card` | `5c3b8e8a6da6` | 2024-06-18 | packages/shared/contracts/vendor-retail.ts / card |
| `receipt:payment.cash` | `5c3b8e8a6da6` | 2024-06-18 | packages/shared/contracts/vendor-retail.ts / cash |
| `receipt:payment.gift-card` | `5c3b8e8a6da6` | 2024-06-18 | packages/shared/contracts/vendor-retail.ts / gift-card |
| `reservationChange:back` | `96e06f0c80ed` | 2025-09-18 | namespaced literal |
| `reservationChange:link` | `96e06f0c80ed` | 2025-09-18 | namespaced literal |
| `reservationChange:title` | `96e06f0c80ed` | 2025-09-18 | namespaced literal |
| `rsvp:status.cancelled` | `7b3ab64a5c45` | 2025-06-05 | packages/shared/contracts/office-work.ts / cancelled |
| `rsvp:status.confirmed` | `7b3ab64a5c45` | 2025-06-05 | packages/shared/contracts/office-work.ts / confirmed |
| `rsvp:status.waitlisted` | `7b3ab64a5c45` | 2025-06-05 | packages/shared/contracts/office-work.ts / waitlisted |

Slug-derived product, brand, help, event, journal and shop entries are listed individually with the originating record or feature, path, dates and both commit IDs. [Full member-level evidence](../setup/m4e-evidence/history-final/runtime-families.tsv) · [Every key in both languages](../setup/m4e-evidence/history-final/copy-keys.tsv)

<details>
<summary>All record-derived copy family members</summary>

| Namespace and key | First copy and user | Date | Source record or feature |
| --- | --- | --- | --- |
| `merchandise:brands.Atelier Holm` | `209e6316d348` | 2024-04-26 | `packages/shared/labels.ts` |
| `merchandise:brands.Brumm` | `209e6316d348` | 2024-04-26 | `packages/shared/labels.ts` |
| `merchandise:brands.Fjeld` | `209e6316d348` | 2024-04-26 | `packages/shared/labels.ts` |
| `merchandise:brands.Halden` | `209e6316d348` | 2024-04-26 | `packages/shared/labels.ts` |
| `merchandise:brands.Ingrid Moe` | `209e6316d348` | 2024-04-26 | `packages/shared/labels.ts` |
| `merchandise:brands.Kaare` | `209e6316d348` | 2024-04-26 | `packages/shared/labels.ts` |
| `merchandise:brands.Lykke Studio` | `209e6316d348` | 2024-04-26 | `packages/shared/labels.ts` |
| `merchandise:brands.Maren Aas` | `209e6316d348` | 2024-04-26 | `packages/shared/labels.ts` |
| `merchandise:brands.Nord & Vale` | `209e6316d348` | 2024-04-26 | `packages/shared/labels.ts` |
| `merchandise:brands.Oda Linnea` | `209e6316d348` | 2024-04-26 | `packages/shared/labels.ts` |
| `merchandise:brands.Studio Rønne` | `209e6316d348` | 2024-04-26 | `packages/shared/labels.ts` |
| `merchandise:brands.Sølvi` | `209e6316d348` | 2024-04-26 | `packages/shared/labels.ts` |
| `merchandise:brands.Tove Mira` | `209e6316d348` | 2024-04-26 | `packages/shared/labels.ts` |
| `merchandise:brands.Varde` | `209e6316d348` | 2024-04-26 | `packages/shared/labels.ts` |
| `merchandise:categories.Accessories` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:categories.Denim` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:categories.Dresses` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:categories.Knitwear` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:categories.Outerwear` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:categories.Shirts` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:categories.Shoes` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:categories.Skirts` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:categories.Tops` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:categories.Trousers` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.alpaca-beanie.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.alpaca-beanie.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.alpaca-beanie.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.alpaca-beanie.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.alpaca-beanie.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.alpaca-beanie.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.alpaca-beanie.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.alpaca-beanie.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.alpaca-beanie.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.alpaca-beanie.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.alpaca-beanie-chalk.care` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.alpaca-beanie-chalk.color` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.alpaca-beanie-chalk.description` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.alpaca-beanie-chalk.details.0` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.alpaca-beanie-chalk.details.1` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.alpaca-beanie-chalk.details.2` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.alpaca-beanie-chalk.details.3` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.alpaca-beanie-chalk.materials` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.alpaca-beanie-chalk.name` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.alpaca-beanie-chalk.origin` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-cut-silk-skirt.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-skirt.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-skirt.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-skirt.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-skirt.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-skirt.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-skirt.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-skirt.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-skirt.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-skirt.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress-slate.care` | `6929de074926` | 2025-09-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress-slate.color` | `6929de074926` | 2025-09-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress-slate.description` | `6929de074926` | 2025-09-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress-slate.details.0` | `6929de074926` | 2025-09-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress-slate.details.1` | `6929de074926` | 2025-09-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress-slate.details.2` | `6929de074926` | 2025-09-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress-slate.details.3` | `6929de074926` | 2025-09-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress-slate.materials` | `6929de074926` | 2025-09-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress-slate.name` | `6929de074926` | 2025-09-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-cut-silk-slip-dress-slate.origin` | `6929de074926` | 2025-09-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-panel-skirt.care` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-panel-skirt.color` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-panel-skirt.description` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-panel-skirt.details.0` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-panel-skirt.details.1` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-panel-skirt.materials` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-panel-skirt.name` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.bias-panel-skirt.origin` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.boxy-merino-cardigan.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.boxy-merino-cardigan.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.boxy-merino-cardigan.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.boxy-merino-cardigan.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.boxy-merino-cardigan.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.boxy-merino-cardigan.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.boxy-merino-cardigan.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.boxy-merino-cardigan.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.boxy-merino-cardigan.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.boxy-merino-cardigan.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.boxy-merino-cardigan-moss.care` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.boxy-merino-cardigan-moss.color` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.boxy-merino-cardigan-moss.description` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.boxy-merino-cardigan-moss.details.0` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.boxy-merino-cardigan-moss.details.1` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.boxy-merino-cardigan-moss.details.2` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.boxy-merino-cardigan-moss.details.3` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.boxy-merino-cardigan-moss.materials` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.boxy-merino-cardigan-moss.name` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.boxy-merino-cardigan-moss.origin` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.breton-long-sleeve.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.breton-long-sleeve.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.breton-long-sleeve.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.breton-long-sleeve.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.breton-long-sleeve.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.breton-long-sleeve.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.breton-long-sleeve.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.breton-long-sleeve.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.breton-long-sleeve.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.breton-long-sleeve.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.brushed-alpaca-crewneck.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.brushed-alpaca-crewneck.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.brushed-alpaca-crewneck.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.brushed-alpaca-crewneck.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.brushed-alpaca-crewneck.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.brushed-alpaca-crewneck.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.brushed-alpaca-crewneck.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.brushed-alpaca-crewneck.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.brushed-alpaca-crewneck.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.brushed-alpaca-crewneck.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.brushed-shoulder-stole.care` | `561874b8b833` | 2026-07-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.brushed-shoulder-stole.color` | `561874b8b833` | 2026-07-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.brushed-shoulder-stole.description` | `561874b8b833` | 2026-07-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.brushed-shoulder-stole.details.0` | `561874b8b833` | 2026-07-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.brushed-shoulder-stole.details.1` | `561874b8b833` | 2026-07-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.brushed-shoulder-stole.materials` | `561874b8b833` | 2026-07-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.brushed-shoulder-stole.name` | `561874b8b833` | 2026-07-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.brushed-shoulder-stole.origin` | `561874b8b833` | 2026-07-18 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cashmere-crewneck.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-crewneck.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-crewneck.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-crewneck.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-crewneck.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-crewneck.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-crewneck.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-crewneck.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-crewneck.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-crewneck.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-gloves.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-gloves.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-gloves.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-gloves.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-gloves.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-gloves.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-gloves.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-gloves.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-gloves.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-gloves.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-gloves-berry.care` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cashmere-gloves-berry.color` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cashmere-gloves-berry.description` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cashmere-gloves-berry.details.0` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cashmere-gloves-berry.details.1` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cashmere-gloves-berry.details.2` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cashmere-gloves-berry.details.3` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cashmere-gloves-berry.materials` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cashmere-gloves-berry.name` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cashmere-gloves-berry.origin` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cashmere-polo-jumper.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-polo-jumper.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-polo-jumper.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-polo-jumper.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-polo-jumper.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-polo-jumper.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-polo-jumper.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-polo-jumper.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-polo-jumper.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cashmere-polo-jumper.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-trousers.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-trousers.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-trousers.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-trousers.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-trousers.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-trousers.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-trousers.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-trousers.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-trousers.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-trousers.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-trousers-moss.care` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.check-wool-trousers-moss.color` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.check-wool-trousers-moss.description` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.check-wool-trousers-moss.details.0` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.check-wool-trousers-moss.details.1` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.check-wool-trousers-moss.details.2` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.check-wool-trousers-moss.details.3` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.check-wool-trousers-moss.materials` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.check-wool-trousers-moss.name` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.check-wool-trousers-moss.origin` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.check-wool-wrap-skirt.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-wrap-skirt.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-wrap-skirt.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-wrap-skirt.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-wrap-skirt.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-wrap-skirt.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-wrap-skirt.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-wrap-skirt.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-wrap-skirt.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.check-wool-wrap-skirt.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.collarless-wool-jacket.care` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.collarless-wool-jacket.color` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.collarless-wool-jacket.description` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.collarless-wool-jacket.details.0` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.collarless-wool-jacket.details.1` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.collarless-wool-jacket.materials` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.collarless-wool-jacket.name` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.collarless-wool-jacket.origin` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cord-collar-smock.care` | `74d6ca9cf653` | 2025-07-23 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cord-collar-smock.color` | `74d6ca9cf653` | 2025-07-23 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cord-collar-smock.description` | `74d6ca9cf653` | 2025-07-23 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cord-collar-smock.details.0` | `74d6ca9cf653` | 2025-07-23 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cord-collar-smock.details.1` | `74d6ca9cf653` | 2025-07-23 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cord-collar-smock.materials` | `74d6ca9cf653` | 2025-07-23 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cord-collar-smock.name` | `74d6ca9cf653` | 2025-07-23 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cord-collar-smock.origin` | `74d6ca9cf653` | 2025-07-23 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers-bark.care` | `02bdb6c96966` | 2025-12-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers-bark.color` | `02bdb6c96966` | 2025-12-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers-bark.description` | `02bdb6c96966` | 2025-12-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers-bark.details.0` | `02bdb6c96966` | 2025-12-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers-bark.details.1` | `02bdb6c96966` | 2025-12-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers-bark.details.2` | `02bdb6c96966` | 2025-12-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers-bark.details.3` | `02bdb6c96966` | 2025-12-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers-bark.materials` | `02bdb6c96966` | 2025-12-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers-bark.name` | `02bdb6c96966` | 2025-12-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cotton-drill-wide-trousers-bark.origin` | `02bdb6c96966` | 2025-12-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cropped-selvedge-jeans.care` | `f6bf5fac64c7` | 2025-04-13 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cropped-selvedge-jeans.color` | `f6bf5fac64c7` | 2025-04-13 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cropped-selvedge-jeans.description` | `f6bf5fac64c7` | 2025-04-13 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cropped-selvedge-jeans.details.0` | `f6bf5fac64c7` | 2025-04-13 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cropped-selvedge-jeans.details.1` | `f6bf5fac64c7` | 2025-04-13 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cropped-selvedge-jeans.materials` | `f6bf5fac64c7` | 2025-04-13 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cropped-selvedge-jeans.name` | `f6bf5fac64c7` | 2025-04-13 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.cropped-selvedge-jeans.origin` | `f6bf5fac64c7` | 2025-04-13 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.double-faced-wool-coat.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.double-faced-wool-coat.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.double-faced-wool-coat.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.double-faced-wool-coat.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.double-faced-wool-coat.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.double-faced-wool-coat.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.double-faced-wool-coat.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.double-faced-wool-coat.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.double-faced-wool-coat.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.double-faced-wool-coat.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.fine-knit-midi-dress.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.fine-knit-midi-dress.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.fine-knit-midi-dress.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.fine-knit-midi-dress.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.fine-knit-midi-dress.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.fine-knit-midi-dress.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.fine-knit-midi-dress.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.fine-knit-midi-dress.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.fine-knit-midi-dress.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.fine-knit-midi-dress.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.flannel-straight-trousers.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.flannel-straight-trousers.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.flannel-straight-trousers.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.flannel-straight-trousers.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.flannel-straight-trousers.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.flannel-straight-trousers.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.flannel-straight-trousers.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.flannel-straight-trousers.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.flannel-straight-trousers.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.flannel-straight-trousers.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.fold-top-pouch.care` | `d3b2d60a489b` | 2025-10-07 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.fold-top-pouch.color` | `d3b2d60a489b` | 2025-10-07 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.fold-top-pouch.description` | `d3b2d60a489b` | 2025-10-07 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.fold-top-pouch.details.0` | `d3b2d60a489b` | 2025-10-07 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.fold-top-pouch.details.1` | `d3b2d60a489b` | 2025-10-07 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.fold-top-pouch.materials` | `d3b2d60a489b` | 2025-10-07 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.fold-top-pouch.name` | `d3b2d60a489b` | 2025-10-07 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.fold-top-pouch.origin` | `d3b2d60a489b` | 2025-10-07 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.gathered-silk-blouse.care` | `9d89301a0ffd` | 2026-05-28 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.gathered-silk-blouse.color` | `9d89301a0ffd` | 2026-05-28 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.gathered-silk-blouse.description` | `9d89301a0ffd` | 2026-05-28 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.gathered-silk-blouse.details.0` | `9d89301a0ffd` | 2026-05-28 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.gathered-silk-blouse.details.1` | `9d89301a0ffd` | 2026-05-28 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.gathered-silk-blouse.materials` | `9d89301a0ffd` | 2026-05-28 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.gathered-silk-blouse.name` | `9d89301a0ffd` | 2026-05-28 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.gathered-silk-blouse.origin` | `9d89301a0ffd` | 2026-05-28 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.heavy-jersey-tee.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.heavy-jersey-tee.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.heavy-jersey-tee.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.heavy-jersey-tee.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.heavy-jersey-tee.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.heavy-jersey-tee.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.heavy-jersey-tee.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.heavy-jersey-tee.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.heavy-jersey-tee.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.heavy-jersey-tee.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.heavy-jersey-tee-chalk.care` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.heavy-jersey-tee-chalk.color` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.heavy-jersey-tee-chalk.description` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.heavy-jersey-tee-chalk.details.0` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.heavy-jersey-tee-chalk.details.1` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.heavy-jersey-tee-chalk.details.2` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.heavy-jersey-tee-chalk.details.3` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.heavy-jersey-tee-chalk.materials` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.heavy-jersey-tee-chalk.name` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.heavy-jersey-tee-chalk.origin` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.herringbone-wrap.care` | `a13b0ecacf99` | 2025-11-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.herringbone-wrap.color` | `a13b0ecacf99` | 2025-11-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.herringbone-wrap.description` | `a13b0ecacf99` | 2025-11-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.herringbone-wrap.details.0` | `a13b0ecacf99` | 2025-11-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.herringbone-wrap.details.1` | `a13b0ecacf99` | 2025-11-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.herringbone-wrap.materials` | `a13b0ecacf99` | 2025-11-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.herringbone-wrap.name` | `a13b0ecacf99` | 2025-11-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.herringbone-wrap.origin` | `a13b0ecacf99` | 2025-11-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper-berry.care` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper-berry.color` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper-berry.description` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper-berry.details.0` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper-berry.details.1` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper-berry.details.2` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper-berry.details.3` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper-berry.materials` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper-berry.name` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-fisherman-jumper-berry.origin` | `c44a62cb1742` | 2025-06-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-scarf.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-scarf.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-scarf.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-scarf.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-scarf.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-scarf.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-scarf.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-scarf.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-scarf.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-scarf.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.lambswool-scarf-chalk.care` | `db6461dca33c` | 2025-06-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-scarf-chalk.color` | `db6461dca33c` | 2025-06-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-scarf-chalk.description` | `db6461dca33c` | 2025-06-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-scarf-chalk.details.0` | `db6461dca33c` | 2025-06-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-scarf-chalk.details.1` | `db6461dca33c` | 2025-06-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-scarf-chalk.details.2` | `db6461dca33c` | 2025-06-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-scarf-chalk.details.3` | `db6461dca33c` | 2025-06-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-scarf-chalk.materials` | `db6461dca33c` | 2025-06-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-scarf-chalk.name` | `db6461dca33c` | 2025-06-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.lambswool-scarf-chalk.origin` | `db6461dca33c` | 2025-06-22 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-loafers.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-loafers.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-loafers.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-loafers.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-loafers.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-loafers.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-loafers.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-loafers.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-loafers.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-loafers.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-loafers-moss.care` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-loafers-moss.color` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-loafers-moss.description` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-loafers-moss.details.0` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-loafers-moss.details.1` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-loafers-moss.details.2` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-loafers-moss.details.3` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-loafers-moss.materials` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-loafers-moss.name` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-loafers-moss.origin` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-mary-janes.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-mary-janes.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-mary-janes.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-mary-janes.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-mary-janes.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-mary-janes.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-mary-janes.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-mary-janes.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-mary-janes.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-mary-janes.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-mary-janes-ink.care` | `1a789d97a46a` | 2025-10-26 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-mary-janes-ink.color` | `1a789d97a46a` | 2025-10-26 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-mary-janes-ink.description` | `1a789d97a46a` | 2025-10-26 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-mary-janes-ink.details.0` | `1a789d97a46a` | 2025-10-26 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-mary-janes-ink.details.1` | `1a789d97a46a` | 2025-10-26 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-mary-janes-ink.details.2` | `1a789d97a46a` | 2025-10-26 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-mary-janes-ink.details.3` | `1a789d97a46a` | 2025-10-26 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-mary-janes-ink.materials` | `1a789d97a46a` | 2025-10-26 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-mary-janes-ink.name` | `1a789d97a46a` | 2025-10-26 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-mary-janes-ink.origin` | `1a789d97a46a` | 2025-10-26 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-tote.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-tote.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-tote.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-tote.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-tote.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-tote.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-tote.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-tote.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-tote.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-tote.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.leather-tote-bark.care` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-tote-bark.color` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-tote-bark.description` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-tote-bark.details.0` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-tote-bark.details.1` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-tote-bark.details.2` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-tote-bark.details.3` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-tote-bark.materials` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-tote-bark.name` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.leather-tote-bark.origin` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.linen-camp-shirt.care` | `b0ebf9cf2193` | 2025-08-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.linen-camp-shirt.color` | `b0ebf9cf2193` | 2025-08-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.linen-camp-shirt.description` | `b0ebf9cf2193` | 2025-08-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.linen-camp-shirt.details.0` | `b0ebf9cf2193` | 2025-08-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.linen-camp-shirt.details.1` | `b0ebf9cf2193` | 2025-08-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.linen-camp-shirt.materials` | `b0ebf9cf2193` | 2025-08-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.linen-camp-shirt.name` | `b0ebf9cf2193` | 2025-08-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.linen-camp-shirt.origin` | `b0ebf9cf2193` | 2025-08-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.linen-overshirt.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.linen-overshirt.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.linen-overshirt.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.linen-overshirt.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.linen-overshirt.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.linen-overshirt.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.linen-overshirt.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.linen-overshirt.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.linen-overshirt.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.linen-overshirt.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-boatneck.care` | `acad3a8eb6fe` | 2025-05-09 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-boatneck.color` | `acad3a8eb6fe` | 2025-05-09 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-boatneck.description` | `acad3a8eb6fe` | 2025-05-09 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-boatneck.details.0` | `acad3a8eb6fe` | 2025-05-09 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-boatneck.details.1` | `acad3a8eb6fe` | 2025-05-09 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-boatneck.materials` | `acad3a8eb6fe` | 2025-05-09 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-boatneck.name` | `acad3a8eb6fe` | 2025-05-09 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-boatneck.origin` | `acad3a8eb6fe` | 2025-05-09 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-column-dress.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-column-dress.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-column-dress.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-column-dress.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-column-dress.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-column-dress.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-column-dress.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-column-dress.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-column-dress.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-column-dress.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-column-dress-ochre.care` | `19043ba2f8be` | 2025-05-02 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-column-dress-ochre.color` | `19043ba2f8be` | 2025-05-02 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-column-dress-ochre.description` | `19043ba2f8be` | 2025-05-02 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-column-dress-ochre.details.0` | `19043ba2f8be` | 2025-05-02 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-column-dress-ochre.details.1` | `19043ba2f8be` | 2025-05-02 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-column-dress-ochre.details.2` | `19043ba2f8be` | 2025-05-02 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-column-dress-ochre.details.3` | `19043ba2f8be` | 2025-05-02 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-column-dress-ochre.materials` | `19043ba2f8be` | 2025-05-02 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-column-dress-ochre.name` | `19043ba2f8be` | 2025-05-02 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-column-dress-ochre.origin` | `19043ba2f8be` | 2025-05-02 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-knit-vest.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-knit-vest.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-knit-vest.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-knit-vest.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-knit-vest.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-knit-vest.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-knit-vest.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-knit-vest.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-knit-vest.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-knit-vest.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.merino-knit-vest-slate.care` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-knit-vest-slate.color` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-knit-vest-slate.description` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-knit-vest-slate.details.0` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-knit-vest-slate.details.1` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-knit-vest-slate.details.2` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-knit-vest-slate.details.3` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-knit-vest-slate.materials` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-knit-vest-slate.name` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-knit-vest-slate.origin` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-pointelle-shell.care` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-pointelle-shell.color` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-pointelle-shell.description` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-pointelle-shell.details.0` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-pointelle-shell.details.1` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-pointelle-shell.materials` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-pointelle-shell.name` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.merino-pointelle-shell.origin` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.oversized-poplin-shirt.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.oversized-poplin-shirt.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.oversized-poplin-shirt.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.oversized-poplin-shirt.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.oversized-poplin-shirt.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.oversized-poplin-shirt.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.oversized-poplin-shirt.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.oversized-poplin-shirt.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.oversized-poplin-shirt.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.oversized-poplin-shirt.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.padded-gilet.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.padded-gilet.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.padded-gilet.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.padded-gilet.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.padded-gilet.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.padded-gilet.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.padded-gilet.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.padded-gilet.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.padded-gilet.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.padded-gilet.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleat-back-shirt.care` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.pleat-back-shirt.color` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.pleat-back-shirt.description` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.pleat-back-shirt.details.0` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.pleat-back-shirt.details.1` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.pleat-back-shirt.materials` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.pleat-back-shirt.name` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.pleat-back-shirt.origin` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.pleated-lambswool-skirt.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-lambswool-skirt.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-lambswool-skirt.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-lambswool-skirt.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-lambswool-skirt.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-lambswool-skirt.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-lambswool-skirt.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-lambswool-skirt.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-lambswool-skirt.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-lambswool-skirt.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-wool-trousers.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-wool-trousers.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-wool-trousers.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-wool-trousers.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-wool-trousers.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-wool-trousers.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-wool-trousers.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-wool-trousers.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-wool-trousers.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.pleated-wool-trousers.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.quilted-liner-jacket.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.quilted-liner-jacket.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.quilted-liner-jacket.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.quilted-liner-jacket.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.quilted-liner-jacket.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.quilted-liner-jacket.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.quilted-liner-jacket.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.quilted-liner-jacket.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.quilted-liner-jacket.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.quilted-liner-jacket.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.rib-cuff-column-dress.care` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.rib-cuff-column-dress.color` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.rib-cuff-column-dress.description` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.rib-cuff-column-dress.details.0` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.rib-cuff-column-dress.details.1` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.rib-cuff-column-dress.materials` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.rib-cuff-column-dress.name` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.rib-cuff-column-dress.origin` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.ribbed-cashmere-mitts.care` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.ribbed-cashmere-mitts.color` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.ribbed-cashmere-mitts.description` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.ribbed-cashmere-mitts.details.0` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.ribbed-cashmere-mitts.details.1` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.ribbed-cashmere-mitts.materials` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.ribbed-cashmere-mitts.name` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.ribbed-cashmere-mitts.origin` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.ribbed-merino-cardigan.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-cardigan.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-cardigan.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-cardigan.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-cardigan.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-cardigan.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-cardigan.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-cardigan.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-cardigan.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-cardigan.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-rollneck.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-rollneck.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-rollneck.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-rollneck.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-rollneck.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-rollneck.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-rollneck.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-rollneck.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-rollneck.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.ribbed-merino-rollneck.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.seed-stitch-jumper.care` | `950b49a2cdb5` | 2026-04-08 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.seed-stitch-jumper.color` | `950b49a2cdb5` | 2026-04-08 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.seed-stitch-jumper.description` | `950b49a2cdb5` | 2026-04-08 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.seed-stitch-jumper.details.0` | `950b49a2cdb5` | 2026-04-08 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.seed-stitch-jumper.details.1` | `950b49a2cdb5` | 2026-04-08 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.seed-stitch-jumper.materials` | `950b49a2cdb5` | 2026-04-08 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.seed-stitch-jumper.name` | `950b49a2cdb5` | 2026-04-08 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.seed-stitch-jumper.origin` | `950b49a2cdb5` | 2026-04-08 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.short-collar-coat.care` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.short-collar-coat.color` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.short-collar-coat.description` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.short-collar-coat.details.0` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.short-collar-coat.details.1` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.short-collar-coat.materials` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.short-collar-coat.name` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.short-collar-coat.origin` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.silk-camisole.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.silk-camisole.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.silk-camisole.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.silk-camisole.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.silk-camisole.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.silk-camisole.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.silk-camisole.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.silk-camisole.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.silk-camisole.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.silk-camisole.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.silk-camisole-berry.care` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.silk-camisole-berry.color` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.silk-camisole-berry.description` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.silk-camisole-berry.details.0` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.silk-camisole-berry.details.1` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.silk-camisole-berry.details.2` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.silk-camisole-berry.details.3` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.silk-camisole-berry.materials` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.silk-camisole-berry.name` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.silk-camisole-berry.origin` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.split-hem-merino-pullover.care` | `ef7ca88042ca` | 2026-03-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.split-hem-merino-pullover.color` | `ef7ca88042ca` | 2026-03-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.split-hem-merino-pullover.description` | `ef7ca88042ca` | 2026-03-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.split-hem-merino-pullover.details.0` | `ef7ca88042ca` | 2026-03-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.split-hem-merino-pullover.details.1` | `ef7ca88042ca` | 2026-03-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.split-hem-merino-pullover.materials` | `ef7ca88042ca` | 2026-03-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.split-hem-merino-pullover.name` | `ef7ca88042ca` | 2026-03-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.split-hem-merino-pullover.origin` | `ef7ca88042ca` | 2026-03-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans-pewter.care` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans-pewter.color` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans-pewter.description` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans-pewter.details.0` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans-pewter.details.1` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans-pewter.details.2` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans-pewter.details.3` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans-pewter.materials` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans-pewter.name` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.straight-raw-selvedge-jeans-pewter.origin` | `8a0d319a1b40` | 2025-08-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.strap-flat.care` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.strap-flat.color` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.strap-flat.description` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.strap-flat.details.0` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.strap-flat.details.1` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.strap-flat.materials` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.strap-flat.name` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.strap-flat.origin` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.striped-cotton-shirt.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.striped-cotton-shirt.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.striped-cotton-shirt.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.striped-cotton-shirt.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.striped-cotton-shirt.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.striped-cotton-shirt.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.striped-cotton-shirt.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.striped-cotton-shirt.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.striped-cotton-shirt.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.striped-cotton-shirt.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.striped-cotton-shirt-ink.care` | `7459411acdcd` | 2025-04-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.striped-cotton-shirt-ink.color` | `7459411acdcd` | 2025-04-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.striped-cotton-shirt-ink.description` | `7459411acdcd` | 2025-04-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.striped-cotton-shirt-ink.details.0` | `7459411acdcd` | 2025-04-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.striped-cotton-shirt-ink.details.1` | `7459411acdcd` | 2025-04-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.striped-cotton-shirt-ink.details.2` | `7459411acdcd` | 2025-04-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.striped-cotton-shirt-ink.details.3` | `7459411acdcd` | 2025-04-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.striped-cotton-shirt-ink.materials` | `7459411acdcd` | 2025-04-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.striped-cotton-shirt-ink.name` | `7459411acdcd` | 2025-04-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.striped-cotton-shirt-ink.origin` | `7459411acdcd` | 2025-04-20 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-ballet-flats.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-ballet-flats.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-ballet-flats.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-ballet-flats.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-ballet-flats.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-ballet-flats.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-ballet-flats.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-ballet-flats.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-ballet-flats.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-ballet-flats.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-ballet-flats-ink.care` | `effa14c00d95` | 2026-03-01 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-ballet-flats-ink.color` | `effa14c00d95` | 2026-03-01 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-ballet-flats-ink.description` | `effa14c00d95` | 2026-03-01 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-ballet-flats-ink.details.0` | `effa14c00d95` | 2026-03-01 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-ballet-flats-ink.details.1` | `effa14c00d95` | 2026-03-01 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-ballet-flats-ink.details.2` | `effa14c00d95` | 2026-03-01 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-ballet-flats-ink.details.3` | `effa14c00d95` | 2026-03-01 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-ballet-flats-ink.materials` | `effa14c00d95` | 2026-03-01 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-ballet-flats-ink.name` | `effa14c00d95` | 2026-03-01 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-ballet-flats-ink.origin` | `effa14c00d95` | 2026-03-01 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-card-holder.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-card-holder.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-card-holder.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-card-holder.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-card-holder.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-card-holder.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-card-holder.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-card-holder.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-card-holder.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-card-holder.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-card-holder-pewter.care` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-card-holder-pewter.color` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-card-holder-pewter.description` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-card-holder-pewter.details.0` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-card-holder-pewter.details.1` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-card-holder-pewter.details.2` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-card-holder-pewter.details.3` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-card-holder-pewter.materials` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-card-holder-pewter.name` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-card-holder-pewter.origin` | `4247258af8e2` | 2025-09-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.suede-shoulder-bag.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-shoulder-bag.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-shoulder-bag.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-shoulder-bag.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-shoulder-bag.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-shoulder-bag.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-shoulder-bag.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-shoulder-bag.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-shoulder-bag.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.suede-shoulder-bag.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.tapered-drill-trousers.care` | `dc4d88acc91d` | 2025-07-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.tapered-drill-trousers.color` | `dc4d88acc91d` | 2025-07-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.tapered-drill-trousers.description` | `dc4d88acc91d` | 2025-07-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.tapered-drill-trousers.details.0` | `dc4d88acc91d` | 2025-07-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.tapered-drill-trousers.details.1` | `dc4d88acc91d` | 2025-07-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.tapered-drill-trousers.materials` | `dc4d88acc91d` | 2025-07-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.tapered-drill-trousers.name` | `dc4d88acc91d` | 2025-07-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.tapered-drill-trousers.origin` | `dc4d88acc91d` | 2025-07-30 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat-ochre.care` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat-ochre.color` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat-ochre.description` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat-ochre.details.0` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat-ochre.details.1` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat-ochre.details.2` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat-ochre.details.3` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat-ochre.materials` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat-ochre.name` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.unlined-wool-wrap-coat-ochre.origin` | `fce3a0732f09` | 2025-07-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.waxed-cotton-field-jacket.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.waxed-cotton-field-jacket.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.waxed-cotton-field-jacket.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.waxed-cotton-field-jacket.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.waxed-cotton-field-jacket.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.waxed-cotton-field-jacket.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.waxed-cotton-field-jacket.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.waxed-cotton-field-jacket.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.waxed-cotton-field-jacket.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.waxed-cotton-field-jacket.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.wide-leg-selvedge-jeans.care` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.wide-leg-selvedge-jeans.color` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.wide-leg-selvedge-jeans.description` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.wide-leg-selvedge-jeans.details.0` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.wide-leg-selvedge-jeans.details.1` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.wide-leg-selvedge-jeans.details.2` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.wide-leg-selvedge-jeans.details.3` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.wide-leg-selvedge-jeans.materials` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.wide-leg-selvedge-jeans.name` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.wide-leg-selvedge-jeans.origin` | `667616d3f26b` | 2024-04-02 | `server/db/seed/products.json` |
| `merchandise:pieces.woven-neck-square.care` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.woven-neck-square.color` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.woven-neck-square.description` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.woven-neck-square.details.0` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.woven-neck-square.details.1` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.woven-neck-square.materials` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.woven-neck-square.name` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `merchandise:pieces.woven-neck-square.origin` | `4905a2d1901a` | 2025-10-05 | `server/db/seed/autumn-products.json` |
| `public:eventItems.a-first-look-at-oda-linnea.note` | `0f1e15651385` | 2026-11-24 | `server/db/seed/events.json` |
| `public:eventItems.a-first-look-at-oda-linnea.title` | `0f1e15651385` | 2026-11-24 | `server/db/seed/events.json` |
| `public:eventItems.an-evening-of-chilled-reds.note` | `c10d567e8b98` | 2026-11-19 | `server/db/seed/events.json` |
| `public:eventItems.an-evening-of-chilled-reds.title` | `c10d567e8b98` | 2026-11-19 | `server/db/seed/events.json` |
| `public:eventItems.closed-for-thanksgiving.note` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.closed-for-thanksgiving.title` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.halden-denim-fitting.note` | `c10d567e8b98` | 2026-11-19 | `server/db/seed/events.json` |
| `public:eventItems.halden-denim-fitting.title` | `c10d567e8b98` | 2026-11-19 | `server/db/seed/events.json` |
| `public:eventItems.jura-night-a-five-glass-flight.note` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.jura-night-a-five-glass-flight.title` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.kaare-leather-goods.note` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/events.json` |
| `public:eventItems.kaare-leather-goods.title` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/events.json` |
| `public:eventItems.late-opening-knitwear-repair-evening.note` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/events.json` |
| `public:eventItems.late-opening-knitwear-repair-evening.title` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/events.json` |
| `public:eventItems.loire-by-the-glass.note` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/events.json` |
| `public:eventItems.loire-by-the-glass.title` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/events.json` |
| `public:eventItems.mending-circle-w-ingrid-moe.note` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.mending-circle-w-ingrid-moe.title` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.mending-circle-with-ingrid-moe.note` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/events.json` |
| `public:eventItems.mending-circle-with-ingrid-moe.title` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/events.json` |
| `public:eventItems.natural-wine-101-skin-contact.note` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.natural-wine-101-skin-contact.title` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.records-at-the-bar-w-hanne-vik.note` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.records-at-the-bar-w-hanne-vik.title` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.records-with-hanne-vik.note` | `81d0d291a8e4` | 2026-11-22 | `server/db/seed/events.json` |
| `public:eventItems.records-with-hanne-vik.title` | `81d0d291a8e4` | 2026-11-22 | `server/db/seed/events.json` |
| `public:eventItems.small-business-saturday-first-glass-on-us.note` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.small-business-saturday-first-glass-on-us.title` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.styling-hour-w-maren-aas.note` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.styling-hour-w-maren-aas.title` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.trunk-show-fjeld-aw26.note` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.trunk-show-fjeld-aw26.title` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/events.json` |
| `public:eventItems.winter-coats-with-maren-aas.note` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/events.json` |
| `public:eventItems.winter-coats-with-maren-aas.title` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/events.json` |
| `public:eventItems.wool-and-water-with-ingrid-moe.note` | `c10d567e8b98` | 2026-11-19 | `server/db/seed/events.json` |
| `public:eventItems.wool-and-water-with-ingrid-moe.title` | `c10d567e8b98` | 2026-11-19 | `server/db/seed/events.json` |
| `public:helpItems.access.summary` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/access.mdx` |
| `public:helpItems.access.title` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/access.mdx` |
| `public:helpItems.accounts.summary` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/accounts.mdx` |
| `public:helpItems.accounts.title` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/accounts.mdx` |
| `public:helpItems.alerts.summary` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/alerts.mdx` |
| `public:helpItems.alerts.title` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/alerts.mdx` |
| `public:helpItems.alterations.summary` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/alterations.mdx` |
| `public:helpItems.alterations.title` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/alterations.mdx` |
| `public:helpItems.bar.summary` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/bar.mdx` |
| `public:helpItems.bar.title` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/bar.mdx` |
| `public:helpItems.care.summary` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/care.mdx` |
| `public:helpItems.care.title` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/care.mdx` |
| `public:helpItems.events.summary` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/events.mdx` |
| `public:helpItems.events.title` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/events.mdx` |
| `public:helpItems.gift-cards.summary` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/gift-cards.mdx` |
| `public:helpItems.gift-cards.title` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/gift-cards.mdx` |
| `public:helpItems.gift-wrapping.summary` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/gift-wrapping.mdx` |
| `public:helpItems.gift-wrapping.title` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/gift-wrapping.mdx` |
| `public:helpItems.paying.summary` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/paying.mdx` |
| `public:helpItems.paying.title` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/paying.mdx` |
| `public:helpItems.pickup.summary` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/pickup.mdx` |
| `public:helpItems.pickup.title` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/pickup.mdx` |
| `public:helpItems.returns.summary` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/returns.mdx` |
| `public:helpItems.returns.title` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/returns.mdx` |
| `public:helpItems.sizing.summary` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/sizing.mdx` |
| `public:helpItems.sizing.title` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/sizing.mdx` |
| `public:helpItems.trying-on.summary` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/trying-on.mdx` |
| `public:helpItems.trying-on.title` | `2fe3e3ad0cea` | 2024-07-02 | `apps/web/src/content/help/trying-on.mdx` |
| `public:journalItems.a-glass-before-dinner.alt` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.a-glass-before-dinner.summary` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.a-glass-before-dinner.title` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.an-evening-of-mending.alt` | `596d62b06cec` | 2026-09-09 | `server/db/seed/journal.json` |
| `public:journalItems.an-evening-of-mending.summary` | `596d62b06cec` | 2026-09-09 | `server/db/seed/journal.json` |
| `public:journalItems.an-evening-of-mending.title` | `596d62b06cec` | 2026-09-09 | `server/db/seed/journal.json` |
| `public:journalItems.dekalb-in-the-morning.alt` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/journal.json` |
| `public:journalItems.dekalb-in-the-morning.summary` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/journal.json` |
| `public:journalItems.dekalb-in-the-morning.title` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/journal.json` |
| `public:journalItems.folding-the-knitwear.alt` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.folding-the-knitwear.summary` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.folding-the-knitwear.title` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.inside-a-kaare-bag.alt` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.inside-a-kaare-bag.summary` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.inside-a-kaare-bag.title` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.linen-by-the-window.alt` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.linen-by-the-window.summary` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.linen-by-the-window.title` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.meet-fjeld.alt` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.meet-fjeld.summary` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.meet-fjeld.title` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.raw-denim-after-a-year.alt` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/journal.json` |
| `public:journalItems.raw-denim-after-a-year.summary` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/journal.json` |
| `public:journalItems.raw-denim-after-a-year.title` | `b49e4d8df950` | 2026-10-01 | `server/db/seed/journal.json` |
| `public:journalItems.silk-in-late-summer.alt` | `596d62b06cec` | 2026-09-09 | `server/db/seed/journal.json` |
| `public:journalItems.silk-in-late-summer.summary` | `596d62b06cec` | 2026-09-09 | `server/db/seed/journal.json` |
| `public:journalItems.silk-in-late-summer.title` | `596d62b06cec` | 2026-09-09 | `server/db/seed/journal.json` |
| `public:journalItems.the-coat-rail.alt` | `c10d567e8b98` | 2026-11-19 | `server/db/seed/journal.json` |
| `public:journalItems.the-coat-rail.summary` | `c10d567e8b98` | 2026-11-19 | `server/db/seed/journal.json` |
| `public:journalItems.the-coat-rail.title` | `c10d567e8b98` | 2026-11-19 | `server/db/seed/journal.json` |
| `public:journalItems.the-first-wash.alt` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.the-first-wash.summary` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.the-first-wash.title` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.the-window-in-june.alt` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.the-window-in-june.summary` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.the-window-in-june.title` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.two-more-shops.alt` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/journal.json` |
| `public:journalItems.two-more-shops.summary` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/journal.json` |
| `public:journalItems.two-more-shops.title` | `0f022b6fe727` | 2026-11-02 | `server/db/seed/journal.json` |
| `public:journalItems.two-years-on-van-brunt.alt` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.two-years-on-van-brunt.summary` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.two-years-on-van-brunt.title` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.we-are-open.alt` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.we-are-open.summary` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |
| `public:journalItems.we-are-open.title` | `af1345523c0e` | 2026-06-12 | `server/db/seed/journal.json` |

</details>

## Shops and stock

| Shop | Street | ZIP | Opening commit | Date | First source |
| --- | --- | --- | --- | --- | --- |
| Fort Greene pop-up | Lafayette Avenue | 11217 | `af1345523c0e` | 2026-06-12 | `README.md` |
| Fort Greene | DeKalb Avenue | 11205 | `b49e4d8df950` | 2026-10-01 | `README.md` |
| Greenpoint | Franklin Street | 11222 | `b49e4d8df950` | 2026-10-01 | `README.md` |
| Williamsburg | Wythe Avenue | 11249 | `0f022b6fe727` | 2026-11-02 | `README.md` |

Red Hook starts with opening status, a null opening date and no reviews. Its 2 May 2024 record says open. The rating of 4.8 from 212 reviews arrives on 12 June 2026. The 40 carried products arrive with their database reader on 2 April 2024. [Red Hook versions](../setup/m4e-evidence/history-final/red-hook.tsv) · [Record-reader checks](../setup/m4e-evidence/history-final/extended.json)

| New product | First commit | First stock record | First delivery |
| --- | --- | --- | --- |
| cropped-selvedge-jeans | `f6bf5fac64c7` | 2025-04-13 · DL-8126 | 2025-04-13 · DL-8126 |
| striped-cotton-shirt-ink | `7459411acdcd` | 2025-04-20 · DL-8127 | 2025-04-20 · DL-8127 |
| merino-column-dress-ochre | `19043ba2f8be` | 2025-05-02 · DL-8129 | 2025-05-02 · DL-8129 |
| merino-boatneck | `acad3a8eb6fe` | 2025-05-09 · DL-8130 | 2025-05-09 · DL-8130 |
| boxy-merino-cardigan-moss | `c44a62cb1742` | 2025-06-05 · CC-603 | 2025-11-14 · DL-8160 |
| lambswool-fisherman-jumper-berry | `c44a62cb1742` | 2025-06-05 · CC-603 | 2025-12-03 · DL-8163 |
| lambswool-scarf-chalk | `db6461dca33c` | 2025-06-22 · DL-8137 | 2025-06-22 · DL-8137 |
| check-wool-trousers-moss | `fce3a0732f09` | 2025-07-05 · CC-604 | 2025-08-18 · DL-8146 |
| leather-tote-bark | `fce3a0732f09` | 2025-07-05 · CC-604 | 2026-02-10 · DL-8174 |
| silk-camisole-berry | `fce3a0732f09` | 2025-07-05 · CC-604 | 2025-09-12 · DL-8150 |
| unlined-wool-wrap-coat-ochre | `fce3a0732f09` | 2025-07-05 · CC-604 | 2025-12-15 · DL-8165 |
| cord-collar-smock | `74d6ca9cf653` | 2025-07-23 · DL-8142 | 2025-07-23 · DL-8142 |
| tapered-drill-trousers | `dc4d88acc91d` | 2025-07-30 · DL-8143 | 2025-07-30 · DL-8143 |
| cashmere-gloves-berry | `8a0d319a1b40` | 2025-08-05 · CC-605 | 2026-03-14 · DL-8179 |
| collarless-wool-jacket | `8a0d319a1b40` | 2025-08-05 · CC-605 | 2026-04-21 · DL-8185 |
| heavy-jersey-tee-chalk | `8a0d319a1b40` | 2025-08-05 · CC-605 | 2026-01-16 · DL-8170 |
| leather-loafers-moss | `8a0d319a1b40` | 2025-08-05 · CC-605 | 2026-02-23 · DL-8176 |
| merino-knit-vest-slate | `8a0d319a1b40` | 2025-08-05 · CC-605 | 2025-12-09 · DL-8164 |
| merino-pointelle-shell | `8a0d319a1b40` | 2025-08-05 · CC-605 | 2026-04-02 · DL-8182 |
| straight-raw-selvedge-jeans-pewter | `8a0d319a1b40` | 2025-08-05 · CC-605 | 2025-08-11 · DL-8145 |
| linen-camp-shirt | `b0ebf9cf2193` | 2025-08-30 · DL-8148 | 2025-08-30 · DL-8148 |
| alpaca-beanie-chalk | `4247258af8e2` | 2025-09-05 · CC-606 | 2026-03-07 · DL-8178 |
| rib-cuff-column-dress | `4247258af8e2` | 2025-09-05 · CC-606 | 2026-06-10 · DL-8193 |
| ribbed-cashmere-mitts | `4247258af8e2` | 2025-09-05 · CC-606 | 2026-06-29 · DL-8196 |
| short-collar-coat | `4247258af8e2` | 2025-09-05 · CC-606 | 2026-04-14 · DL-8184 |
| suede-card-holder-pewter | `4247258af8e2` | 2025-09-05 · CC-606 | 2026-02-17 · DL-8175 |
| bias-cut-silk-slip-dress-slate | `6929de074926` | 2025-09-18 · DL-8151 | 2025-09-18 · DL-8151 |
| bias-panel-skirt | `4905a2d1901a` | 2025-10-05 · CC-607 | 2026-06-04 · DL-8192 |
| pleat-back-shirt | `4905a2d1901a` | 2025-10-05 · CC-607 | 2026-05-16 · DL-8189 |
| strap-flat | `4905a2d1901a` | 2025-10-05 · CC-607 | 2026-06-23 · DL-8195 |
| woven-neck-square | `4905a2d1901a` | 2025-10-05 · CC-607 | 2026-07-12 · DL-8198 |
| fold-top-pouch | `d3b2d60a489b` | 2025-10-07 · DL-8154 | 2025-10-07 · DL-8154 |
| leather-mary-janes-ink | `1a789d97a46a` | 2025-10-26 · DL-8157 | 2025-10-26 · DL-8157 |
| herringbone-wrap | `a13b0ecacf99` | 2025-11-05 · CC-608 | 2026-07-05 · DL-8197 |
| cotton-drill-wide-trousers-bark | `02bdb6c96966` | 2025-12-22 · DL-8166 | 2025-12-22 · DL-8166 |
| suede-ballet-flats-ink | `effa14c00d95` | 2026-03-01 · DL-8177 | 2026-03-01 · DL-8177 |
| split-hem-merino-pullover | `ef7ca88042ca` | 2026-03-20 · DL-8180 | 2026-03-20 · DL-8180 |
| seed-stitch-jumper | `950b49a2cdb5` | 2026-04-08 · DL-8183 | 2026-04-08 · DL-8183 |
| gathered-silk-blouse | `9d89301a0ffd` | 2026-05-28 · DL-8191 | 2026-05-28 · DL-8191 |
| brushed-shoulder-stole | `561874b8b833` | 2026-07-18 · DL-8199 | 2026-07-18 · DL-8199 |

## Commit rhythm

| Identity | Email | Author | Committer |
| --- | --- | --- | --- |
| Theo Marsh | theo@sorenandthorne.com | 103 | 103 |
| Sofie Thorne | sofie@sorenandthorne.com | 122 | 122 |
| Studio Kvist | the agency's address | 30 | 30 |
| Oskar Lund | oskar@sorenandthorne.com | 84 | 84 |

| New York hour | Commits |
| --- | --- |
| 00 | 0 |
| 01 | 0 |
| 02 | 0 |
| 03 | 0 |
| 04 | 0 |
| 05 | 0 |
| 06 | 0 |
| 07 | 0 |
| 08 | 1 |
| 09 | 51 |
| 10 | 29 |
| 11 | 31 |
| 12 | 19 |
| 13 | 36 |
| 14 | 30 |
| 15 | 29 |
| 16 | 39 |
| 17 | 33 |
| 18 | 34 |
| 19 | 5 |
| 20 | 2 |
| 21 | 0 |
| 22 | 0 |
| 23 | 0 |

| Weekday | Commits |
| --- | --- |
| Monday | 72 |
| Tuesday | 71 |
| Wednesday | 43 |
| Thursday | 84 |
| Friday | 54 |
| Saturday | 7 |
| Sunday | 8 |

| Day of month | Commits |
| --- | --- |
| 1 | 4 |
| 2 | 20 |
| 3 | 7 |
| 4 | 5 |
| 5 | 19 |
| 6 | 8 |
| 7 | 11 |
| 8 | 11 |
| 9 | 15 |
| 10 | 9 |
| 11 | 4 |
| 12 | 18 |
| 13 | 8 |
| 14 | 10 |
| 15 | 14 |
| 16 | 9 |
| 17 | 6 |
| 18 | 20 |
| 19 | 19 |
| 20 | 20 |
| 21 | 10 |
| 22 | 21 |
| 23 | 12 |
| 24 | 16 |
| 25 | 8 |
| 26 | 14 |
| 27 | 3 |
| 28 | 2 |
| 29 | 7 |
| 30 | 9 |
| 31 | 0 |

| Repeated three-word opening | Uses |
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

## Thirty sampled commits

| Date | Commit | Subject | Files |
| --- | --- | --- | --- |
| 2024-02-13 | `bbcaf6c6fab7` | Wire the workstation database to the API | package.json, packages/shared/contracts/catalog.ts, packages/shared/counter-hours.ts, scripts/reset.mjs, server/db/index.ts, server/db/schema.ts, server/lib/timezone.test.ts, server/main.ts |
| 2024-05-15 | `98f0e813f3f3` | Subscribing to the shop letter | docs/pages/office/newsletter.md |
| 2024-06-18 | `ee7de2a3158b` | How reserving works | docs/decisions/0004-reservation-flow.md |
| 2024-07-05 | `0f41bbb7a4dd` | Print the held bag from a manager session | tests/e2e/desk-counter-work.spec.ts |
| 2024-07-10 | `c5dbec594609` | Store local mail and text receipts | messaging/provider.test.ts |
| 2025-03-19 | `79803bee9154` | Keep count approval behind the manager review | apps/desk/src/DeskOperationsPages.test.tsx |
| 2025-03-21 | `86f386c6bfb2` | A second receipt attempt uses the original adjustment | apps/desk/src/DeskOperationsPages.test.tsx, server/routes/desk/operations.test.ts |
| 2025-04-29 | `648d38db06e0` | Compare the directory filters with the label notes | apps/web/src/features/public/BrandDirectory.test.tsx |
| 2025-05-21 | `6e52d8a3dcb7` | The Wednesday tailor round | docs/pages/desk/hems.md, docs/pages/web/hems.md |
| 2025-06-19 | `6c2ee34f1d3b` | Keep an ordered register for event attendance | apps/office/src/features/work/EventAttendance.tsx, apps/office/src/features/work/OfficePages.test.tsx, apps/office/src/main.tsx, apps/office/src/routes.ts, server/db/queries/office-events.ts, server/routes/desk/operations.ts, server/routes/office/work.ts |
| 2025-08-07 | `18bd442054bf` | Size guide | docs/releases/2025-08-07-size-guide.md |
| 2025-09-08 | `93e72c6fedf3` | Changing your reservation | docs/specs/2025-09-08-changing-your-reservation.md |
| 2025-09-18 | `8ccfd01804da` | Lookbook studio | docs/releases/2025-09-18-lookbook-studio.md |
| 2025-09-23 | `acb7f1d3ef78` | Restore an earlier lookbook without publishing it | apps/office/src/features/work/OfficePages.test.tsx, apps/web/src/features/public/Lookbooks.test.tsx, server/db/queries/lookbooks.test.ts |
| 2025-09-29 | `6b8e7a0916e1` | Changing a collection time online | docs/pages/web/reservation-change.md |
| 2025-10-20 | `581d043d1be9` | Finding every use of a photograph | docs/pages/office/media-library.md |
| 2026-03-20 | `ef7ca88042ca` | Unpack the split hem merino pullover | apps/web/src/i18n/en/merchandise.json, apps/web/src/i18n/es/merchandise.json, public/images/products/split-hem-merino-pullover.jpg, server/db/seed/autumn-products.json, shop-system/seed/retail.json |
| 2026-07-16 | `7eaa4f38b96c` | Remember customer sizes and label fit preferences | apps/web/src/features/account/Account.tsx, apps/web/src/features/account/FitProfile.tsx, apps/web/src/features/fit/hint.ts, apps/web/src/features/product/ProductPage.tsx, apps/web/src/i18n/en/account.json, apps/web/src/i18n/en/fit.json, apps/web/src/i18n/es/account.json, apps/web/src/i18n/es/fit.json, apps/web/src/routes.ts, packages/shared/contracts/customer-fit.ts, server/db/migrations/2026-07-16-customer-fit-profile.sql, server/db/queries/customer-fit.ts, server/db/queries/customer-privacy.ts, server/routes/web/customer-fit.ts, server/routes/web/customer-services.ts |
| 2026-07-18 | `561874b8b833` | Receive the brushed shoulder stole | apps/web/src/i18n/en/merchandise.json, apps/web/src/i18n/es/merchandise.json, public/images/products/brushed-shoulder-stole.jpg, server/db/seed/autumn-products.json, shop-system/seed/retail.json |
| 2026-09-09 | `596d62b06cec` | Park the stock selector after the pop-up closes | .env.example, README.md, apps/web/src/i18n/en/public.json, apps/web/src/i18n/es/public.json, apps/web/src/shop/opening-records.test.ts, apps/web/src/shop/shop.test.ts, docs/specs/2026-06-12-pop-up-store-switcher.md, server/db/seed/journal.json, server/db/seed/office-campaigns.json, server/db/seed/office-subscribers.json, shop-system/seed/shops.json |
| 2026-10-15 | `6958b0c07c18` | Schedule shifts and review shop cover requests | apps/office/src/features/work/OfficePages.test.tsx, apps/office/src/features/work/RotaPage.tsx, apps/office/src/main.tsx, apps/office/src/routes.ts, packages/shared/contracts/office-rota.ts, server/db/index.ts, server/db/queries/office-operations.test.ts, server/db/queries/office-rota-seed.ts, server/db/queries/office-rota.ts, server/routes/office/work.ts |
| 2026-10-16 | `013d8d985e5f` | Agree next week’s cover at the counter | docs/ops/2026-10-weekly-rota.md |
| 2026-10-16 | `abbdef693c98` | The October run to the tailor | docs/ops/2026-10-tailor-round.md |
| 2026-10-16 | `c9578620de37` | Carry the counter shop in the staff session | docs/decisions/0018-carry-the-counter-shop-in-the-staff-session.md |
| 2026-10-26 | `159ed3e7e8b7` | Check in today's guests from the door list | tests/e2e/desk-counter-work.spec.ts |
| 2026-10-29 | `9518f06e5c13` | Archive dated audit entries and browse their original records | apps/office/src/features/work/OfficePages.test.tsx, apps/office/src/features/work/Retention.tsx, apps/office/src/features/work/SystemPage.tsx, packages/shared/contracts/retention.ts, server/db/migrations/2026-10-29-audit-retention.sql, server/db/queries/audit-retention.ts, server/db/queries/office-mail.test.ts, server/db/queries/office-system.ts, server/db/retention-schema.ts, server/main.ts, server/routes/office/office-jobs.ts, server/routes/system.ts, server/routes/web/customer-privacy-jobs.ts |
| 2026-11-03 | `9ff7b9af700b` | Browse an archived change under its original record | apps/office/src/features/work/OfficePages.test.tsx, server/db/queries/audit-retention.test.ts |
| 2026-11-13 | `b1de79e926b9` | Notes from the autumn counters | docs/support/counter-notes-2026-11-13.md |
| 2026-11-19 | `518266bbcf5c` | November conversations on the shop floor | docs/slack/2026-11-shop-floor.md |
| 2026-11-24 | `9efc44eb8611` | Shop system webhook receipts | docs/releases/2026-11-24-shop-webhook-receipts.md |

### Shell copy commit

| Date | Commit | Subject | Files |
| --- | --- | --- | --- |
| 2024-04-23 | `07fde403a776` | Mount the Red Hook header and footer | apps/web/index.html, apps/web/package.json, apps/web/src/features/public/schedule.ts, apps/web/src/i18n/en/public.json, apps/web/src/i18n/en/shell.json, apps/web/src/i18n/es/public.json, apps/web/src/i18n/es/shell.json, apps/web/src/i18n/index.ts, apps/web/src/layout/Shell.tsx, apps/web/src/layout/layout.css, apps/web/src/main.tsx, apps/web/src/routes.ts, apps/web/src/shop/index.ts, apps/web/src/tests/page.tsx, scripts/dev.mjs |

## Per-commit install and build sweep

The ledger lists all 339 commits. “Checked” means the runner saved a completed result. Every remaining commit is marked “not run.” The cutoff column identifies the checkouts that had started when the sweep stopped. Completed workers reused an installed dependency set when the lockfile stayed the same. An exit is shown only when the worker or npm recorded it. The independent fresh-clone check at the base appears below. [Full commit and tree IDs with exit codes](../setup/m4e-evidence/builds.tsv) · [Cutoff evidence](../setup/m4e-evidence/sweep-cutoff.json)

| Date | Commit | Sweep status | Cutoff | Package change | Install exit | Build exit | Typecheck exit | First error |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2024-02-05 | `9592a468b6e7` | checked | — | yes | 0 | 0 | 0 | — |
| 2024-02-06 | `73f4472df170` | checked | — | yes | 0 | 0 | 0 | — |
| 2024-02-07 | `af5ddce0cbeb` | checked | — | no | 0 | 0 | 0 | — |
| 2024-02-12 | `85708e033d99` | checked | — | no | 0 | 0 | 0 | — |
| 2024-02-13 | `bbcaf6c6fab7` | checked | — | yes | 0 | 0 | 0 | — |
| 2024-02-20 | `080269a8f156` | checked | — | yes | 0 | 0 | 0 | — |
| 2024-03-06 | `fdf93d51cb4d` | checked | — | no | not run | 0 | 0 | — |
| 2024-03-19 | `f9d24d6d4030` | checked | — | yes | 0 | 0 | 0 | — |
| 2024-03-21 | `07f7f4ff5279` | checked | — | no | not run | 0 | 0 | — |
| 2024-04-02 | `667616d3f26b` | checked | — | yes | 0 | 0 | 0 | — |
| 2024-04-04 | `21eb21e644a2` | checked | — | no | not run | 0 | 0 | — |
| 2024-04-05 | `9dfb4a386477` | checked | — | no | not run | 0 | 0 | — |
| 2024-04-09 | `2c3c11df67f5` | checked | — | no | not run | 0 | 0 | — |
| 2024-04-10 | `5eed1e3b09ad` | checked | — | no | not run | 0 | 0 | — |
| 2024-04-12 | `85d2531b7602` | checked | — | no | not run | 0 | 0 | — |
| 2024-04-16 | `7a918f0a7c80` | checked | — | no | not run | 0 | 0 | — |
| 2024-04-17 | `67577abf03e6` | checked | — | no | not run | 0 | 0 | — |
| 2024-04-19 | `07a1c171427a` | checked | — | no | not run | 0 | 0 | — |
| 2024-04-19 | `0f8f6d9147a6` | checked | — | no | not run | 0 | 0 | — |
| 2024-04-20 | `61ef76d422e1` | checked | — | no | not run | 0 | 0 | — |
| 2024-04-22 | `67c89582bdbf` | checked | — | no | not run | 0 | 0 | — |
| 2024-04-23 | `07fde403a776` | checked | — | yes | 0 | 0 | 0 | — |
| 2024-04-24 | `d28351b0ee1a` | checked | — | no | not run | 0 | 0 | — |
| 2024-04-26 | `209e6316d348` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-01 | `962b059a38c0` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-02 | `0631d970c70b` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-02 | `ec183e7edff2` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-02 | `1eb54205eacf` | checked | — | yes | 0 | 0 | 0 | — |
| 2024-05-02 | `5d08eb8d6de4` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-02 | `bf573a2fadfe` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-06 | `9d7c472a1165` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-07 | `882f3eae762c` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-08 | `425fa81bdc2a` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-08 | `107a9f12842a` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-10 | `2ffbb64344eb` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-10 | `8add512dc4e1` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-13 | `c2cde8be3206` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-14 | `736f7c30c45c` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-15 | `16db0eb03829` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-15 | `98f0e813f3f3` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-15 | `5cd7cabb5c84` | checked | — | yes | 0 | 0 | 0 | — |
| 2024-05-22 | `b617dfa266fb` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-23 | `7f1b41326b74` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-24 | `26da2349fcc2` | checked | — | no | not run | 0 | 0 | — |
| 2024-05-29 | `5d7efd621f15` | checked | — | no | not run | 0 | 0 | — |
| 2024-06-03 | `c4d2dbc21f4b` | checked | — | no | not run | 0 | 0 | — |
| 2024-06-04 | `5f547a4297d4` | checked | — | no | not run | 0 | 0 | — |
| 2024-06-07 | `e4930516dc18` | checked | — | no | not run | 0 | 0 | — |
| 2024-06-10 | `72ad32ec5458` | checked | — | no | not run | 0 | 0 | — |
| 2024-06-18 | `ee7de2a3158b` | checked | — | no | not run | 0 | 0 | — |
| 2024-06-18 | `cc931fe16991` | checked | — | no | not run | 0 | 0 | — |
| 2024-06-18 | `5c3b8e8a6da6` | checked | — | no | not run | 0 | 0 | — |
| 2024-06-20 | `6d2c2361557e` | checked | — | no | not run | 0 | 0 | — |
| 2024-06-21 | `4369f6d7744f` | checked | — | no | not run | 0 | 0 | — |
| 2024-06-25 | `ec5f0bd9be8c` | checked | — | no | not run | 0 | 0 | — |
| 2024-06-26 | `36f872109838` | checked | — | no | not run | 0 | 0 | — |
| 2024-07-02 | `6b33b746755c` | checked | — | no | not run | 0 | 0 | — |
| 2024-07-02 | `7154a70790f4` | checked | — | no | not run | 0 | 0 | — |
| 2024-07-02 | `2fe3e3ad0cea` | checked | — | no | not run | 0 | 0 | — |
| 2024-07-05 | `0f41bbb7a4dd` | checked | — | no | not run | 0 | 0 | — |
| 2024-07-05 | `d1e60f893471` | checked | — | no | not run | 0 | 0 | — |
| 2024-07-08 | `7e15574f370c` | checked | — | no | not run | 0 | 0 | — |
| 2024-07-10 | `c5dbec594609` | checked | — | no | not run | 0 | 0 | — |
| 2024-07-11 | `9e70566544e0` | checked | — | no | not run | 0 | 0 | — |
| 2024-07-12 | `baf114781413` | checked | — | no | not run | 0 | 0 | — |
| 2024-07-17 | `51eef299a7f9` | checked | — | no | not run | 0 | 0 | — |
| 2024-07-23 | `e618af299a21` | checked | — | no | not run | 0 | 0 | — |
| 2024-07-26 | `9b1890f6e888` | checked | — | no | not run | 0 | 0 | — |
| 2024-08-12 | `0171ed96e877` | checked | — | no | not run | 0 | 0 | — |
| 2024-08-19 | `2bf6f32eba8d` | checked | — | no | not run | 0 | 0 | — |
| 2024-09-09 | `14cb2f3c511e` | checked | — | no | not run | 0 | 0 | — |
| 2024-09-12 | `e9348ae35d29` | checked | — | no | not run | 0 | 0 | — |
| 2024-09-13 | `8edb9c211032` | checked | — | no | not run | 0 | 0 | — |
| 2024-10-08 | `5a9e79a14c87` | checked | — | no | not run | 0 | 0 | — |
| 2024-10-11 | `467a534aba04` | checked | — | no | not run | 0 | 0 | — |
| 2025-02-03 | `e0965f5f2642` | checked | — | no | not run | 0 | 0 | — |
| 2025-02-12 | `ff0708a82f14` | checked | — | no | not run | 0 | 0 | — |
| 2025-02-25 | `559bf689d223` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-03 | `51503cbdf1f2` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-03 | `73a6f3a23be8` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-04 | `a09c8f2bb9f5` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-07 | `e57379a73534` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-12 | `d5998ac70a86` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-14 | `3e528f399111` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-14 | `c4bc158af056` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-14 | `a6a906492da2` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-18 | `17bffe804c64` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-18 | `f018253bcb86` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-19 | `79803bee9154` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-20 | `018719a2604a` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-21 | `86f386c6bfb2` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-24 | `4548605bd101` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-24 | `7eec3d119f14` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-25 | `e8117ffcf2f9` | checked | — | no | not run | 0 | 0 | — |
| 2025-03-25 | `3cabbcc4d511` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-02 | `aae16b1fbf76` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-04 | `a0fc96fed8e4` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-07 | `7af487709e66` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-08 | `046b630bf7bc` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-11 | `f299ea33330e` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-13 | `f6bf5fac64c7` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-14 | `a9122215245d` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-16 | `b72cf2d78a95` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-17 | `bc3051b94212` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-18 | `a3c0ec66a126` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-18 | `d9f75d563802` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-20 | `7459411acdcd` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-22 | `bf6555fa2a74` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-24 | `45f3ca5fc611` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-24 | `5142995c4f02` | checked | — | no | not run | 0 | 0 | — |
| 2025-04-29 | `648d38db06e0` | checked | — | no | not run | 0 | 0 | — |
| 2025-05-02 | `19043ba2f8be` | checked | — | no | not run | 0 | 0 | — |
| 2025-05-05 | `d500e7b8fd2a` | checked | — | no | not run | 0 | 0 | — |
| 2025-05-06 | `d42e44ea1b43` | checked | — | no | not run | 0 | 0 | — |
| 2025-05-07 | `a98600af960a` | checked | — | no | not run | 0 | 0 | — |
| 2025-05-08 | `c008c1d4c2e5` | checked | — | no | not run | 0 | 0 | — |
| 2025-05-09 | `acad3a8eb6fe` | checked | — | no | not run | 0 | 0 | — |
| 2025-05-12 | `3147f427d60f` | checked | — | no | 0 | 0 | 0 | — |
| 2025-05-12 | `89b0fb7e3248` | checked | — | no | 0 | 0 | 0 | — |
| 2025-05-15 | `72c711027684` | checked | — | no | 0 | 0 | 0 | — |
| 2025-05-19 | `dad56bc4d197` | checked | — | no | not run | 0 | 0 | — |
| 2025-05-19 | `972ff9afe70a` | checked | — | no | not run | 0 | 0 | — |
| 2025-05-21 | `6e52d8a3dcb7` | checked | — | no | not run | 0 | 0 | — |
| 2025-05-22 | `7f4afe6c4cc3` | checked | — | no | 0 | 0 | 0 | — |
| 2025-05-22 | `6e5e852b480e` | checked | — | no | 0 | 0 | 0 | — |
| 2025-05-23 | `8f7340b092aa` | checked | — | no | 0 | 0 | 0 | — |
| 2025-05-29 | `0f07e53ec709` | checked | — | no | 0 | 0 | 0 | — |
| 2025-06-02 | `7d7c35a796b0` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-02 | `8262e6de01cc` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-05 | `5e23ff8d573c` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-05 | `7b3ab64a5c45` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-05 | `6ad2c5962185` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-05 | `c44a62cb1742` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-09 | `1ca8d84bbc4c` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-10 | `b53d0ab5586e` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-12 | `8e00e1f937b1` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-12 | `90a58224b427` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-16 | `613c3c32a489` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-17 | `c1d72cdd35a7` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-19 | `6c2ee34f1d3b` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-19 | `ca9cddb0ba22` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-19 | `b5f0c0bcfb56` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-22 | `db6461dca33c` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-23 | `8a639cbe47c0` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-24 | `08e97f3a76c9` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-24 | `73b77d29a84b` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-26 | `91f67ee9c027` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-26 | `514a38166f29` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-30 | `51f75ad89eb0` | checked | — | no | not run | 0 | 0 | — |
| 2025-06-30 | `d6c4df96d32f` | checked | — | no | not run | 0 | 0 | — |
| 2025-07-05 | `fce3a0732f09` | checked | — | no | not run | 0 | 0 | — |
| 2025-07-10 | `fda1ac9ece0c` | checked | — | no | not run | 0 | 0 | — |
| 2025-07-10 | `53d621383a50` | checked | — | no | not run | 0 | 0 | — |
| 2025-07-15 | `0ab34a7be12d` | checked | — | no | not run | 0 | 0 | — |
| 2025-07-15 | `10503aae59da` | checked | — | no | not run | 0 | 0 | — |
| 2025-07-21 | `b1d73e12485c` | checked | — | no | not run | 0 | 0 | — |
| 2025-07-22 | `1d83691b5044` | checked | — | no | not run | 0 | 0 | — |
| 2025-07-23 | `74d6ca9cf653` | checked | — | no | not run | 0 | 0 | — |
| 2025-07-30 | `dc4d88acc91d` | checked | — | no | not run | 0 | 0 | — |
| 2025-08-05 | `c66b8e62376d` | checked | — | no | not run | 0 | 0 | — |
| 2025-08-05 | `8a0d319a1b40` | checked | — | no | not run | 0 | 0 | — |
| 2025-08-07 | `7248c82caea9` | checked | — | no | not run | 0 | 0 | — |
| 2025-08-07 | `18bd442054bf` | checked | — | no | not run | 0 | 0 | — |
| 2025-08-13 | `0a55ec353d67` | checked | — | no | not run | 0 | 0 | — |
| 2025-08-18 | `e2175c41b146` | checked | — | no | not run | 0 | 0 | — |
| 2025-08-21 | `8383ed63fa14` | checked | — | no | not run | 0 | 0 | — |
| 2025-08-21 | `03c7a5388955` | checked | — | no | not run | 0 | 0 | — |
| 2025-08-22 | `f733572ced0a` | checked | — | no | not run | 0 | 0 | — |
| 2025-08-25 | `484aab5b6559` | checked | — | no | not run | 0 | 0 | — |
| 2025-08-26 | `b9ad15f12d3f` | checked | — | no | not run | 0 | 0 | — |
| 2025-08-30 | `b0ebf9cf2193` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-01 | `0a69892d04f1` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-03 | `b324d1a5d54f` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-05 | `d8bc33ed55f6` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-05 | `4247258af8e2` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-06 | `188c4113d786` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-06 | `75abf38ceb6f` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-08 | `93e72c6fedf3` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-08 | `cf697a8453c7` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-09 | `0611095e837a` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-09 | `afd54f489e57` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-11 | `8ca20a9f2f25` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-12 | `49aaaca16169` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-12 | `82f7633e2e2e` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-15 | `19c8aa8e7cdd` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-15 | `72703fdf1fe0` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-18 | `a77b5edcda54` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-18 | `8aae81e1c90f` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-18 | `96e06f0c80ed` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-18 | `8ccfd01804da` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-18 | `9fba8703d1a3` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-18 | `6929de074926` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-19 | `8bfe257c7ee7` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-23 | `0f3735a0a174` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-23 | `acb7f1d3ef78` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-25 | `3cbab4b2e361` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-25 | `077a9ecedd80` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-26 | `db1b0581e3a1` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-29 | `6b8e7a0916e1` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-29 | `0fb0ecbef6d2` | checked | — | no | not run | 0 | 0 | — |
| 2025-09-30 | `63b163cd9352` | checked | — | no | not run | 0 | 0 | — |
| 2025-10-05 | `4905a2d1901a` | checked | — | no | not run | 0 | 0 | — |
| 2025-10-06 | `969cc2cf7208` | checked | — | no | not run | 0 | 0 | — |
| 2025-10-07 | `d3b2d60a489b` | not run | stopped in progress | no | not run | exit not recorded | 0 | — |
| 2025-10-09 | `bc1dafcaebc6` | not run | stopped in progress | no | not run | exit not recorded | 0 | — |
| 2025-10-09 | `59d2cc4d7d7c` | not run | stopped in progress | no | not run | exit not recorded | 0 | — |
| 2025-10-14 | `e1a33bc09c2f` | not run | stopped in progress | no | not run | exit not recorded | 0 | — |
| 2025-10-20 | `581d043d1be9` | not run | — | no | not run | not run | not run | — |
| 2025-10-26 | `1a789d97a46a` | not run | — | no | not run | not run | not run | — |
| 2025-11-05 | `a13b0ecacf99` | not run | — | no | not run | not run | not run | — |
| 2025-11-06 | `1bc07735112c` | not run | — | yes | not run | not run | not run | — |
| 2025-12-22 | `02bdb6c96966` | not run | — | no | not run | not run | not run | — |
| 2026-02-04 | `7a4a094ab94b` | not run | — | no | not run | not run | not run | — |
| 2026-02-19 | `269ab4037e39` | not run | — | no | not run | not run | not run | — |
| 2026-02-19 | `1828b9890645` | not run | — | no | not run | not run | not run | — |
| 2026-02-24 | `79eb748a6a71` | not run | — | no | not run | not run | not run | — |
| 2026-03-01 | `effa14c00d95` | not run | — | no | not run | not run | not run | — |
| 2026-03-02 | `5ec201bb266e` | not run | — | no | not run | not run | not run | — |
| 2026-03-12 | `fdc9dbc4a08d` | not run | — | no | not run | not run | not run | — |
| 2026-03-19 | `77a8c084d43c` | not run | — | no | not run | not run | not run | — |
| 2026-03-19 | `cec5bd16af31` | not run | — | no | not run | not run | not run | — |
| 2026-03-20 | `ef7ca88042ca` | not run | — | no | not run | not run | not run | — |
| 2026-03-23 | `e2e298d602a1` | not run | — | no | not run | not run | not run | — |
| 2026-03-30 | `238eb9921990` | not run | — | no | not run | not run | not run | — |
| 2026-04-08 | `950b49a2cdb5` | not run | — | no | not run | not run | not run | — |
| 2026-05-28 | `9d89301a0ffd` | not run | — | no | not run | not run | not run | — |
| 2026-06-12 | `af1345523c0e` | not run | — | no | not run | not run | not run | — |
| 2026-06-12 | `4e0244c561b3` | not run | — | no | not run | not run | not run | — |
| 2026-06-15 | `e10b34076d33` | not run | — | no | not run | not run | not run | — |
| 2026-06-22 | `cecb4e18dcbe` | not run | — | no | not run | not run | not run | — |
| 2026-07-09 | `ffe2878c1cec` | not run | — | no | not run | not run | not run | — |
| 2026-07-09 | `a041aa69ee1a` | not run | — | no | not run | not run | not run | — |
| 2026-07-13 | `d2bc5407b4b3` | not run | — | no | not run | not run | not run | — |
| 2026-07-14 | `d51d912137d4` | not run | — | no | not run | not run | not run | — |
| 2026-07-16 | `7eaa4f38b96c` | not run | — | no | not run | not run | not run | — |
| 2026-07-18 | `561874b8b833` | not run | — | no | not run | not run | not run | — |
| 2026-07-20 | `e871e86c9c85` | not run | — | no | not run | not run | not run | — |
| 2026-07-20 | `66bca72d1773` | not run | — | no | not run | not run | not run | — |
| 2026-07-27 | `fc2d37aefe60` | not run | — | no | not run | not run | not run | — |
| 2026-09-03 | `6611474343d6` | not run | — | no | not run | not run | not run | — |
| 2026-09-09 | `596d62b06cec` | not run | — | no | not run | not run | not run | — |
| 2026-09-17 | `53f35e6ccfae` | not run | — | no | not run | not run | not run | — |
| 2026-09-17 | `bd2f857aec86` | not run | — | no | not run | not run | not run | — |
| 2026-09-22 | `e89271b19396` | not run | — | no | not run | not run | not run | — |
| 2026-09-28 | `d8712a9001b6` | not run | — | no | not run | not run | not run | — |
| 2026-10-01 | `b49e4d8df950` | not run | — | no | not run | not run | not run | — |
| 2026-10-02 | `20e4ba0f24d4` | not run | — | no | not run | not run | not run | — |
| 2026-10-05 | `1868d6a0fa21` | checked | — | no | 0 | 0 | 0 | — |
| 2026-10-05 | `1f802804ead6` | checked | — | no | 0 | 0 | 0 | — |
| 2026-10-05 | `b65a427ec9cb` | checked | — | no | 0 | 0 | 0 | — |
| 2026-10-07 | `137dde2b0095` | checked | — | no | 0 | 0 | 0 | — |
| 2026-10-07 | `152cc5cf4ba7` | checked | — | no | 0 | 0 | 0 | — |
| 2026-10-08 | `ab7a24a6310b` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-08 | `48c1d56d9ba4` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-09 | `6ba3d14b14fe` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-09 | `51b1e5d23792` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-12 | `d2840c1593a3` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-13 | `574f5e7012b6` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-14 | `5d80a846b6a0` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-14 | `b54d7964a35f` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-15 | `9a0ab267cfb5` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-15 | `fd045cb737fd` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-15 | `b1c52fb335d0` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-15 | `6958b0c07c18` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-15 | `504f5474e633` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-16 | `013d8d985e5f` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-16 | `64db0bef2f25` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-16 | `abbdef693c98` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-16 | `c9578620de37` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-16 | `faa15f993964` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-18 | `9df48e3f3d78` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-19 | `df56fa164ce1` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-20 | `9e3d04a15b31` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-20 | `eb3133b57e58` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-20 | `4d4b2c4a60d3` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-20 | `ebab294e514b` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-20 | `d3da9350980a` | checked | — | no | not run | 0 | 0 | — |
| 2026-10-20 | `e64b1b98030e` | not run | stopped in progress | no | not run | exit not recorded | exit not recorded | — |
| 2026-10-20 | `3c961ab551d7` | not run | stopped in progress | no | not run | exit not recorded | exit not recorded | — |
| 2026-10-20 | `f447188c1629` | not run | stopped in progress | no | not run | exit not recorded | exit not recorded | — |
| 2026-10-20 | `16db73233c91` | not run | stopped in progress | no | not run | exit not recorded | exit not recorded | — |
| 2026-10-21 | `e556c8a75946` | not run | stopped in progress | no | not run | exit not recorded | exit not recorded | — |
| 2026-10-21 | `4bbcc85e58e1` | not run | — | no | not run | not run | not run | — |
| 2026-10-21 | `30ff9a4604a6` | not run | — | no | not run | not run | not run | — |
| 2026-10-22 | `38e66e4dfa67` | not run | — | no | not run | not run | not run | — |
| 2026-10-22 | `5bcab82a5df3` | not run | — | no | not run | not run | not run | — |
| 2026-10-22 | `a29805cb94bf` | not run | — | no | not run | not run | not run | — |
| 2026-10-22 | `a6369d154dd6` | not run | — | no | not run | not run | not run | — |
| 2026-10-22 | `0e155569644a` | not run | — | no | not run | not run | not run | — |
| 2026-10-22 | `845e65596cd3` | not run | — | no | not run | not run | not run | — |
| 2026-10-22 | `2099a57fb5df` | not run | — | no | not run | not run | not run | — |
| 2026-10-22 | `145221470004` | not run | — | no | not run | not run | not run | — |
| 2026-10-22 | `909946bd3fe6` | not run | — | no | not run | not run | not run | — |
| 2026-10-23 | `6aed7d6bd0ec` | not run | — | no | not run | not run | not run | — |
| 2026-10-23 | `bdc1d8e20ac3` | not run | — | no | not run | not run | not run | — |
| 2026-10-26 | `159ed3e7e8b7` | not run | — | no | not run | not run | not run | — |
| 2026-10-26 | `1431164c0f44` | not run | — | no | not run | not run | not run | — |
| 2026-10-26 | `40dd4399d1e2` | not run | — | no | not run | not run | not run | — |
| 2026-10-26 | `7aed421ff501` | not run | — | no | not run | not run | not run | — |
| 2026-10-26 | `edd4fc0c23bd` | not run | — | no | not run | not run | not run | — |
| 2026-10-26 | `7eea2e6b4974` | not run | — | no | not run | not run | not run | — |
| 2026-10-27 | `34f1fcf35a06` | not run | — | no | not run | not run | not run | — |
| 2026-10-27 | `724be2c84258` | not run | — | no | not run | not run | not run | — |
| 2026-10-29 | `9518f06e5c13` | not run | — | no | not run | not run | not run | — |
| 2026-10-29 | `c0ad13c57a94` | not run | — | no | not run | not run | not run | — |
| 2026-10-30 | `11ca7b9bd8ed` | not run | — | no | not run | not run | not run | — |
| 2026-10-30 | `f227a19b670f` | not run | — | no | not run | not run | not run | — |
| 2026-10-30 | `fbc2ca1f4d79` | not run | — | no | not run | not run | not run | — |
| 2026-11-02 | `00f63b799b25` | not run | — | no | not run | not run | not run | — |
| 2026-11-02 | `6765e3266869` | not run | — | no | not run | not run | not run | — |
| 2026-11-02 | `0f022b6fe727` | not run | — | no | not run | not run | not run | — |
| 2026-11-02 | `6d98ce0c2f91` | not run | — | no | not run | not run | not run | — |
| 2026-11-02 | `60dedd330ff4` | not run | — | no | not run | not run | not run | — |
| 2026-11-03 | `9ff7b9af700b` | not run | — | no | not run | not run | not run | — |
| 2026-11-09 | `a404d3ceecb1` | not run | — | no | not run | not run | not run | — |
| 2026-11-09 | `66090351df30` | not run | — | no | not run | not run | not run | — |
| 2026-11-10 | `767ee7920bf3` | not run | — | no | not run | not run | not run | — |
| 2026-11-12 | `b43fed3905b9` | not run | — | no | not run | not run | not run | — |
| 2026-11-13 | `b1de79e926b9` | not run | — | no | not run | not run | not run | — |
| 2026-11-14 | `bcd1cf19d93d` | not run | — | no | not run | not run | not run | — |
| 2026-11-18 | `99d695f25bed` | not run | — | no | not run | not run | not run | — |
| 2026-11-18 | `feddb896e612` | not run | — | no | not run | not run | not run | — |
| 2026-11-18 | `56a0e1e7ed71` | not run | — | no | not run | not run | not run | — |
| 2026-11-18 | `0ae425fac5a3` | not run | — | no | not run | not run | not run | — |
| 2026-11-19 | `518266bbcf5c` | not run | — | no | not run | not run | not run | — |
| 2026-11-19 | `c10d567e8b98` | not run | — | no | not run | not run | not run | — |
| 2026-11-19 | `ae87f95180bc` | not run | — | no | not run | not run | not run | — |
| 2026-11-20 | `1f4413256935` | not run | — | no | not run | not run | not run | — |
| 2026-11-20 | `734729970de2` | not run | — | no | not run | not run | not run | — |
| 2026-11-22 | `81d0d291a8e4` | not run | — | no | not run | not run | not run | — |
| 2026-11-23 | `91122bf36b8d` | not run | — | no | not run | not run | not run | — |
| 2026-11-24 | `536e7635bcde` | not run | — | no | not run | not run | not run | — |
| 2026-11-24 | `7a48c1b748f3` | not run | — | no | not run | not run | not run | — |
| 2026-11-24 | `0f1e15651385` | not run | — | no | not run | not run | not run | — |
| 2026-11-24 | `34f26d14841e` | not run | — | no | not run | not run | not run | — |
| 2026-11-24 | `9efc44eb8611` | not run | — | no | not run | not run | not run | — |
| 2026-11-24 | `ddf95c45b561` | not run | — | no | not run | not run | not run | — |
| 2026-11-24 | `a6b68f2f1946` | not run | — | no | not run | not run | not run | — |
| 2026-11-25 | `0402b888b57a` | not run | — | no | not run | not run | not run | — |

## Fresh clone and parity

Node 22.16.0 and npm 10.9.2. The fresh clone used the local npm cache. All five commands exited zero, including 219 unit tests in 59 files.

| Command | Log |
| --- | --- |
| `npm ci` | [Output](../setup/m4e-evidence/fresh-final/ci.log) |
| `npm run build` | [Output](../setup/m4e-evidence/fresh-final/build.log) |
| `npm run typecheck` | [Output](../setup/m4e-evidence/fresh-final/typecheck.log) |
| `npm run lint` | [Output](../setup/m4e-evidence/fresh-final/lint.log) |
| `npm test -- --maxWorkers=1` | [Output](../setup/m4e-evidence/fresh-final/unit.log) |

M4c’s remaining acceptance and parity rows stand on the identical tree, including migration replay, the seed and parity checks, offline sign-in and two simultaneous stacks. [M4c results](M4c_report.md) · [Parity checklist](../setup/parity.md)

### Workspace measurements

| Workspace | Strict | Without mocks | Raw with tests | Expected strict | Difference |
| --- | --- | --- | --- | --- | --- |
| apps/web | 13395 | 13395 | 14628 | 14000 | -605 |
| apps/desk | 8313 | 8313 | 9589 | 8200 | +113 |
| apps/office | 6245 | 6245 | 6856 | 7000 | -755 |
| packages/ui | 2803 | 2803 | 3110 | 2800 | +3 |
| packages/legacy-ui | 409 | 409 | 530 | 400 | +9 |
| packages/shared | 2331 | 2331 | 2700 | 2000 | +331 |
| server | 13059 | 13059 | 16325 | 12500 | +559 |
| shop-system | 1577 | 0 | 2287 | 1600 | -23 |
| messaging | 1375 | 0 | 1536 | 1400 | -25 |
| scripts | 1001 | 1001 | 1062 | 1000 | +1 |
| tests | 0 | 0 | 3288 | 0 | +0 |
| (root) | 0 | 0 | 15 | 0 | +0 |
| total | 50508 | 47556 | 61926 | 50900 | -392 |

[Count command and output](../setup/m4e-evidence/history-final/counts.log)

## Reproduction and installation

The installed V3 has 339 reachable commits and 234 runtime files with matching before-and-after SHA-256 digests. The installer retired 16 private Git stores after verifying their recovery data. Objects unique to earlier private trials are retained in separate verified Git packs. Each pack excludes every object already held by the ten bundles. The new repository has its own object database. [Installed result](../setup/m4e-evidence/installed/freeze.json) · [Bundle verification](../setup/m4e-evidence/archives/bundle-verify.log) · [All checks](../setup/m4e-evidence/certificate.json)

The builder takes a new directory under setup. From the setup directory with Node 22 on PATH, run `python3 -B m4e_rebuild.py .cache/m4e-independent`. The verification logs include the Git and npm invocations. [Builder](../setup/m4e_rebuild.py) · [Commit manifest](../setup/m4e-final/commits.json) · [Git commands and output](../setup/m4e-evidence/history-final/commands.log) · [Historical check exits](../setup/m4e-evidence/history-final/gates.json)

### Installed Git output

| Command | Output |
| --- | --- |
| `git for-each-ref --format=%(refname)` | `refs/heads/main` |
| `git reflog` | (empty) |
| `git stash list` | (empty) |
| `git fsck --full --unreachable --no-reflogs` | (empty) |
| `git remote` | (empty) |
| `git config --local --list` | `core.repositoryformatversion=0 core.filemode=true core.bare=false core.logallrefupdates=true core.ignorecase=true core.precomposeunicode=true` |
| `git status --porcelain --untracked-files=all` | (empty) |

[Runtime file digests](../setup/m4e-evidence/installed/runtime-before.json) · [Private checkout recovery inventory](../setup/m4e-evidence/stores-retire.json)
