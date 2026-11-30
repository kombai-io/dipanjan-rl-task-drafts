# M0 report

**Phase 0 passed on 24 November 2026.** V3 is a standalone local repository on `main`. The development checkpoint is `62de16495083c4a7447ab8cd89b5d8e466caed19`. The source for carried material was V2 tag `release-2026-11-21` at `e85b8c93bef19cc7ead022ee4e60c95f7aec1568`. The V3 working tree was clean after verification.

## What works

- Eight locked npm workspaces build. The three apps have route registries. The foundation includes the shared clock, pickup and naming interfaces, vendor contracts and client, seed loader, PGlite startup, carried design tokens, React shell, core components and legacy kit.
- The sandbox serves the five shop records, original stock export, 117 movements and seven carried reservations with 11 enriched lines. The platform serves all 40 catalog records and nine events. Writes persist and reads respect their as-of time.
- The storefront has the selected-shop header and rail, Red Hook home/footer, pickup drawer, receipt, guest lookup and gift-card page. The desk and office have working, separately authenticated entry views. Full customer sign-in and the listing-to-product journey belong to M1.
- `npm run dev` and `npm run start` launch five services with New York time and the dev-login switch. Each deployed app uses its same-origin API proxy. Both launchers seed fresh data, and the built platform accepts all five runtime port overrides.

## Verification

| Check | Result |
| --- | --- |
| Workspace commands | All eight builds, typechecks and workspace test commands passed. Root lint passed. |
| Vitest | 41 tests passed in 14 files. Includes ordinary-date clock and pickup rules, eight exact naming values through both signatures, history-sensitive stock and reservation writes, and consistent service results from UTC and New York host zones. |
| Browser | Three Chromium journeys passed on the built platform. They cover selected-shop persistence and Spanish gift-card copy, Fort Greene reservation → original drawer receipt → Red Hook lookup, and independent desk/office sign-in. The three journeys also passed on the development platform. |
| Built startup | Started with `NODE_ENV=production`, an empty `.data/`, and web/desk/office/API/sandbox on 5176/5274/5275/4400/4410. Verified seeding, all three proxies, and the vendor connection. An independent in-memory API check returned 404 on both staff dev-login routes with the switch off and 200 with it on. |
| Locales and bundles | 188 keys in each locale. All 188 English values were found in the final web JavaScript. Eight JS bundles across the three apps contained no fixed service URL for the configured ports. |
| Carried parity | The full original stock maps and historical reservation facts matched at A, B, C and D over real HTTP. All 180 ordinary-date pickup comparisons against V2 passed. Pickup, time, stock, token source, all 49 photographs and the favicon match the tag byte-for-byte. |
| Working tree and history | Scanned 205 working files, 205 historical file versions, the commit and its metadata, and the sole ref, `refs/heads/main`. No prohibited wording or unauthorized protected instant was found. |

The development run used web port 5176 because another process owned 5173. The built run exercised overrides for all five ports. The smoke processes have stopped. Their generated database and vendor journal were moved into the builder's smoke cache so V3 will seed afresh on its next launch.

## Counted source

Measured with `setup/count_lines.sh` and cloc 2.06 using product §2.1. Gap is the number of additional counted lines to the indicated final target.

| Workspace or directory | M0 | Final target | Gap |
| --- | ---: | ---: | ---: |
| apps/web | 986 | 19,000 | 18,014 |
| apps/desk | 51 | 7,500 | 7,449 |
| apps/office | 56 | 4,500 | 4,444 |
| packages/ui | 425 | 4,000 | 3,575 |
| packages/legacy-ui | 21 | 1,500 | 1,479 |
| packages/shared | 287 | 2,500 | 2,213 |
| server | 272 | 13,000 | 12,728 |
| shop-system | 285 | 3,500 | 3,215 |
| scripts | 0 | 2,500 | 2,500 |
| **Total** | **2,383** | **58,000** | **55,617** |

The gap to the final floor of 55,000 is 52,617. The current root launch, reset and locale scripts are JavaScript modules and contribute zero under the specified TS/TSX/CSS/SQL measure. The M1 and M2 reports will use the same counter to review feature scope and workspace gaps.

## Clock and copy audit

| Finding | Source proof |
| --- | --- |
| Inherited instant D | `shop-system/seed/reservations.json`, ST-H7B3, Red Hook, `collectedAt` = `2026-11-14T17:30:00-05:00`. It is the exact value in the original reservation. |
| Derived instant C | Same file, ST-N2V7, Red Hook, `preparedAt` = `2026-12-06T20:00:00.000Z`. Recomputed from the tagged reservation creation time and its line shop with the verbatim pickup function. |
| Inherited yearless text | The two spellings in the date-format example on line 25 of the brand guide are one byte-verified row. The guide's sole edit is the §6.10 path update on line 32. Planning confirmed this treatment in incoming note 03. |

The [parity checklist](../setup/parity.md) maps 160 literal English entries to both tagged source and compiled output. The other 28 compiled entries include interpolated and new interface copy. Fourteen carried documents are byte-identical. The full diffs of the brand guide and shop-system document use §6.10's path, stack and API allowances. M1–M3 still own the full source-to-screen inventory, dynamic template checks and the remaining pages. The planning team's 122-invariant run is due after M4.

## Decisions and next milestone

All 15 pre-build holds are released. The [plan](plan.md) assigns each ruling to the milestone it affects. The [decision log](build_decisions.md) records the three current incoming notes, the original filenames observed during review, the Node watcher fix, the smoke port selection and the yearless date proof. Port configuration and built startup are in Phase 0. M4 owns clean-clone offline startup, sign-in and a simultaneous second copy with separate ports and data.

The next milestone is M1, covering the listing/product/cart journey, desk Today, real staff/customer sign-in, the Red Hook photo handoff and measured workspace sizing. M3 remains the approval gate before the history replay and freeze. Phase 0 ran with one implementation owner and parallel independent checks. Implementation and verification took roughly 47 minutes from the outbound review to the local checkpoint. Per-agent token costs were unavailable.
