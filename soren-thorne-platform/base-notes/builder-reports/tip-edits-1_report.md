# V3 tip edits, part 1

28 November 2026

V3’s `main` points to `0b25731a1e91952b2b440eff17d4dc8502153202`. Its tree is `7976747435f175e52aa50d9bb1d3d354b79252b0`. All four commits match note 21, including the five edits it authorizes in place of product.md §10.12. The strict source count is **50,494**. Both independent seed builds reproduced all 34 files, and every required acceptance check passed.

## Commits and edits

The first parent is `0402b888b57af8f908ee6e76adb2784cb7577083`. Each subsequent commit has the preceding row as its sole parent. Theo Marsh <theo@sorenandthorne.com> is both author and committer. The date in each row is the author and committer date.

| Commit | Message | Date |
| --- | --- | --- |
| `ebcd28eb3ff23c681bbdfffc2132c00918249391` | Tighten the page guides and specs | `2026-11-25 15:05:00 -0500` |
| `933d2aec65fd8419fd5e4643df80c80ed067915a` | Trim test fixtures and titles | `2026-11-25 15:40:00 -0500` |
| `4df51bded7e66a2a0823c38a018094c84aa111e5` | Drop an applied migration and tidy server types | `2026-11-25 16:20:00 -0500` |
| `0b25731a1e91952b2b440eff17d4dc8502153202` | Tidy seed records and the delivery contract | `2026-11-25 17:05:00 -0500` |

Every quoted replacement and deletion matched the line range at `0402b88`. The committed file lists and bytes matched the reconstructed edits. The support-note rename used `git mv` and retained its blob. The V3 edits required no substitutions.

### 1. Tighten the page guides and specs

- `docs/engineering/STYLING.md`
- `docs/pages/desk/events.md`
- `docs/pages/desk/hems.md`
- `docs/pages/desk/picklist.md`
- `docs/pages/desk/rail.md`
- `docs/pages/desk/reservation.md`
- `docs/pages/desk/returns.md`
- `docs/pages/desk/stock.md`
- `docs/pages/desk/today.md`
- `docs/pages/office/collection.md`
- `docs/pages/office/message-preview.md`
- `docs/pages/office/send-log.md`
- `docs/pages/web/account.md`
- `docs/pages/web/hems.md`
- `docs/pages/web/home.md`
- `docs/pages/web/listings.md`
- `docs/pages/web/reservation-lookup.md`
- `docs/specs/2025-05-12-online-gift-card-balance.md`
- `docs/specs/2025-08-05-wishlist-digest.md`
- `docs/specs/2025-09-09-merchandising-reports.md`
- Renamed `docs/support/2026-11-20-wishlist-digest.md` to `docs/support/2026-11-20-saved-jacket.md`.

### 2. Trim test fixtures and titles

- `apps/web/src/features/catalog/storefront.test.tsx`
- `packages/shared/contracts/customer-reservation.test.ts`
- `scripts/audit-counter-history.ts`
- `server/db/queries/office-operations.test.ts`
- `server/routes/desk/operations.test.ts`
- `server/routes/desk/today.test.ts`
- `server/routes/office/reports.test.ts`
- `server/routes/web/account.test.ts`
- `server/routes/web/catalog.test.ts`
- `tests/e2e/account-fit-preferences.spec.ts`
- `tests/e2e/office-operations.spec.ts`

### 3. Drop an applied migration and tidy server types

- `packages/shared/contracts/web.ts`
- Deleted `server/db/migrations/2026-11-12-editable-reservation-customer.sql`.
- `server/db/queries/customer-reservation.ts`
- `server/routes/desk/operations.ts`

### 4. Tidy seed records and the delivery contract

- `messaging/seed/history.json`
- `packages/shared/contracts/vendor-retail.ts`
- `server/db/seed/office-deliveries.json`
- `server/db/seed/office-subscribers.json`
- `server/db/seed/reservation-register.json`
- `shop-system/seed/movements-2026-q4.json`
- `shop-system/seed/movements-history.json`
- `shop-system/seed/purchases.json`
- `shop-system/seed/reservations-2026-q4.json`
- `shop-system/seed/retail.json`

## Setup tools

| Tool in `setup/` | Change |
| --- | --- |
| `verify_desk_counter_seed.py` | Locates receipt `DL-8238` by ID and applies the original checks on its shop, channel, reversal and Greenpoint receipt. |
| `desk_counter_seed.py` | Omits `originDesk` when constructing the incident receipt. |
| `customer_change_seed.mjs` | Reads and writes the current period paths, regenerates CU7 as `ST-45AE` with code `vzkrqa` and line IDs `ST-45AE-1` and `ST-45AE-2`, and emits the specified key orders. It recognizes both the former and current reference when removing a previous overlay. |
| `season_seed.mjs` | Emits the year-end Q4 delivery with the specified key order. |
| `hem_seed.py` | Emits `phone` before `shopId` on the two hem purchases later joined to the purchase book. |
| `parity-test/season.mjs` | Checks the same CU7 conditions using the new reference. |
| `newsletter_seed.py` | Current edition of the newsletter generator. Rebuilds dated audience membership, Maren Holt’s subscriber record, newsletter envelopes and office delivery IDs. Preserves issued preference links and the original order of simultaneous sends. |
| `reproduce_seed.py` | New current-seed reproduction command. Runs the source generators and historical period transforms in isolated directories, orders the final historical movement keys, rebuilds the confirmation register, then compares both builds and the checkout file by file. |

### Tools retained

The direct current readers take the changed values from the seed. Their assertions still apply.

| Tool in `setup/` | Seed use |
| --- | --- |
| `reservation_register.py` | Builds the register from reservation facts, including the Q4 reference. Its byte check passed for all 159 entries. |
| `parity-test/hem-seed.mjs` | Reads purchase values and checks ticket, shop and receipt relationships. |
| `parity-test/office-batch2-seed.mjs` | Reconciles subscriber eligibility, provider envelopes, suppressions and digests. |
| `parity-test/office-provider-retry.mjs` | Selects envelopes by bounce class and uses their actual message IDs. |

The following setup tools reference a changed seed file or its generated stem as part of an earlier import, history build or milestone check. The history builders and M4b–M4e one-offs retain their original contents.

| Tools in `setup/` | Original use |
| --- | --- |
| `build_history.py`, `build_history_m4d.py`, `history_layout.py` | Assign fixture paths and records to their historical commits. |
| `m4b_seed.py`, `m4c_seed.py`, `m4c_holds.mjs` | Produce period books, historical movements and the purchase merge. Derive hold boundaries from the period reservations. The current driver still uses these historical stages. |
| `m4b_slices.py`, `m4c_edit_inventory.py`, `m4c_edits.py` | Identify paths for historical slices and account for purchase and movement file edits or renames. |
| `m4c_compare_seed.py`, `m4c_date_scan.py` | Compare historical fixture versions, dated subscriber rows and the old register of movements. |
| `m4d_common.py`, `m4d_verify_slices.py` | Inspect the contents and chronology of historical fixture slices. |
| `m4b_reproduce.py`, `m4c_reproduce.py` | Historical reproduction entry points for their respective milestone layouts. |
| `.cache/m3x-2/office-history.mjs`, `.cache/m3x-2/office-newsletter-history.py` | Original staged office history and newsletter builders. The maintained newsletter stage is now `newsletter_seed.py`. |
| `.cache/m3x-2/office-check-weeks.mjs`, `.cache/m3x-2/web-customer-domain-smoke.mjs` | Earlier digest and customer checks against staged data. |
| `.cache/m3x-2/office-install.py`, `.cache/m3x-2/office-inventory.py`, `.cache/m3x-2/final-reproduction/reproduce.sh` | Staged installation, inventory and the original reproduction run. |
| `.cache/m4/improve.py`, `.cache/m4b/date-counter-books-and-photographs.py`, `.cache/m4b/season-before.mjs` | Historical build inputs and source snapshots. |

The inventory covers Builder’s tools, including archived scripts. Dependency code, evidence logs, bundles and copies of the product inside scratch checkouts are outside that inventory.

### Reproduction and §5b

The two runs began with the archived source `83d46cb74f1c7ccf5751759c5eeb25a75f197dc5` and the V2 `release-2026-11-21` records. The installed checkout supplied executable code and the comparison target. Every generated seed file matched by bytes across both runs and against the new tip, including all nine JSON files in commit 4. The difference list is empty. [Reproduction output and SHA-256 by file](../setup/.cache/tip-edits-1.zZd1PH/final-reproduction.log)

- **The `#shop-floor` incident.** On 18 November 2026, PO `PO-2026-0528` recorded six size-L berry fisherman jumpers. Red Hook posted `DL-8238` by desk at 16:24 UTC and reversed all six by count at 17:08 UTC. Greenpoint received the same six on the till under `DL-8239` at 17:43 UTC. The combined stock ledger stayed nonnegative. [Desk counter checks](../setup/.cache/tip-edits-1.zZd1PH/verify.log)
- **CU7 at A.** At 14:00 New York time on 14 November, Elin Park’s `ST-45AE` held one chalk lambswool scarf at Red Hook and one size-L berry fisherman jumper at Greenpoint. Both lines were open and unprepared. The shops had 11 and 9 open lines respectively, inside the 6–14 range. On the signed-in change page, both **Collection option** and **Remove pieces** were visible. [Generated seed report](../setup/seed_report.md) · [Change-page check](../setup/.cache/tip-edits-1.zZd1PH/final-live/cu7.log)

## Checks on the fresh clone

The clean checkout came from `git clone --no-local --no-tags --single-branch` in `setup/.cache/tip-edits-1.zZd1PH/checkout`. Its commit and tree matched V3. The commands used Node 22.16.0, the local npm package cache and isolated runtime data. In the commands below, `$clone` is that checkout, `$S` is the setup folder, `$V2` is the tagged V2 repository and `$run` is the evidence directory. Npm commands ran at the clone root.

| Command | Exit | Result |
| --- | ---: | --- |
| `npm ci` | 0 | Installed 355 packages from the lockfile. [Log](../setup/.cache/tip-edits-1.zZd1PH/ci.log) |
| `npm run build` | 0 | All nine workspaces built. [Log](../setup/.cache/tip-edits-1.zZd1PH/build.log) |
| `npm run typecheck` | 0 | All nine workspace typechecks passed. [Log](../setup/.cache/tip-edits-1.zZd1PH/types.log) |
| `npm run lint` | 0 | Prettier and ESLint passed. [Log](../setup/.cache/tip-edits-1.zZd1PH/lint.log) |
| `npm test` | 0 | 219 tests passed in 59 files. [Log](../setup/.cache/tip-edits-1.zZd1PH/test.log) |
| `npm run audit` | 0 | All 17 audits passed, including 126 deliveries, 40 returns, 60 cards and 14,873 provider envelopes. [Log](../setup/.cache/tip-edits-1.zZd1PH/audit.log) |
| `npm run check:i18n` | 0 | English and Spanish each have the same 1,889 keys, including 80 complete product records. [Log](../setup/.cache/tip-edits-1.zZd1PH/i18n.log) |
| `npm run start` | 0 | All six built services answered HTTP requests. The supervisor shut down cleanly after the tests. [Exit codes](../setup/.cache/tip-edits-1.zZd1PH/final-live/result.json) |
| `npx --no-install playwright test tests/e2e/office-operations.spec.ts tests/e2e/account-fit-preferences.spec.ts --workers=1` | 0 | Both specs passed against `npm run start`. [Log](../setup/.cache/tip-edits-1.zZd1PH/final-live/specs.log) |
| `python3 -B "$S/reproduce_seed.py" "$V2" "$clone" "$run/final-reproduction"` | 0 | 34 of 34 files matched both runs and the tip. [Log](../setup/.cache/tip-edits-1.zZd1PH/final-reproduction.log) |
| `python3 -B "$S/verify_desk_counter_seed.py" "$clone"` | 0 | All four clocks passed. Verified 120 received deliveries, 21 counts, 40 returns and 60 cards. [Log](../setup/.cache/tip-edits-1.zZd1PH/verify.log) |
| `python3 -B "$S/reservation_register.py" "$clone" --check` | 0 | 159 historical confirmations matched byte for byte. [Log](../setup/.cache/tip-edits-1.zZd1PH/register.log) |
| `node --import tsx "$S/parity-test/office-batch2-seed.mjs" "$clone"` | 0 | Reconciled 14,873 envelopes, 64 campaigns, 400 subscribers and dated digest recipients. [Log](../setup/.cache/tip-edits-1.zZd1PH/office-seed.log) |
| `node --import tsx "$S/parity-test/season.mjs" "$clone" --attach --report --browser` | 0 | 59 of 59 checks passed. Includes tagged V2 parity and comparison with the independently rebuilt seed. Wrote [setup/seed_report.md](../setup/seed_report.md). [Log](../setup/.cache/tip-edits-1.zZd1PH/final-live/season.log) |
| `node "$run/cu7.mjs"` | 0 | Signed in as Elin and verified both change actions at A. [Log](../setup/.cache/tip-edits-1.zZd1PH/final-live/cu7.log) |
| `"$S/count_lines.sh" "$clone" 0402b88` | 0 | Strict total 50,508. [Counter output](../setup/.cache/tip-edits-1.zZd1PH/lines-base.log) |
| `"$S/count_lines.sh" "$clone" HEAD` | 0 | Strict total 50,494. [Counter output](../setup/.cache/tip-edits-1.zZd1PH/lines-tip.log) |

### Built-app parity

Each row used `node --import tsx "$S/parity-test/<script>.mjs"` with the arguments shown, against the production build. The locale sweep visited 48 route patterns and 207 pages in each language. [All parity exit codes](../setup/.cache/tip-edits-1.zZd1PH/parity/result.json)

| Script and arguments | Exit | Result |
| --- | ---: | --- |
| `carried "$V2" "$clone"` | 0 | 5 shops, 40 products, 9 events, 117 movements, 50 assets and 180 ordinary-date pickup comparisons matched the tagged source. Carried stock and reservation facts matched at A–D. |
| `hem-seed "$clone"` | 0 | 40 ticket histories, 802 original purchases and 40 counter receipts passed. |
| `shop-screens "$V2" "$clone"` | 0 | Desk queues, lookup states and all 12 shop/clock combinations passed. |
| `storefront-copy "$V2" "$clone"` | 0 | Navigation, checkout, lookup and 62 rendered cards matched the tagged source. |
| `editorial-copy "$V2" "$clone"` | 0 | Ten help answers and three journal entries matched. |
| `message-copy "$V2" "$clone" --office` | 0 | All carried English messages and the English/Spanish Office previews matched. |
| `customer-locales "$clone"` | 0 | English and Spanish browser journeys passed. |
| `locale-bundle "$clone"` | 0 | All 1,889 values per locale appeared in the shipped JavaScript. |

### Line counts

| Workspace | Strict base | Strict tip | No mocks base | No mocks tip | Raw base | Raw tip |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| apps/web | 13,395 | 13,395 | 13,395 | 13,395 | 14,628 | 14,627 |
| apps/desk | 8,313 | 8,313 | 8,313 | 8,313 | 9,589 | 9,589 |
| apps/office | 6,245 | 6,245 | 6,245 | 6,245 | 6,856 | 6,856 |
| packages/ui | 2,803 | 2,803 | 2,803 | 2,803 | 3,110 | 3,110 |
| packages/legacy-ui | 409 | 409 | 409 | 409 | 530 | 530 |
| packages/shared | 2,331 | 2,335 | 2,331 | 2,335 | 2,700 | 2,707 |
| server | 13,059 | 13,041 | 13,059 | 13,041 | 16,325 | 16,302 |
| shop-system | 1,577 | 1,577 | 0 | 0 | 2,287 | 2,287 |
| messaging | 1,375 | 1,375 | 0 | 0 | 1,536 | 1,536 |
| scripts | 1,001 | 1,001 | 1,001 | 1,001 | 1,062 | 1,062 |
| tests | 0 | 0 | 0 | 0 | 3,288 | 3,285 |
| (root) | 0 | 0 | 0 | 0 | 15 | 15 |
| total | 50,508 | 50,494 | 47,556 | 47,542 | 61,926 | 61,906 |

The strict total fell by 14 lines. It clears the 50,000 floor by 494. The counter also prints a historical 50,500 M3x-3 threshold, which note 21 supersedes for this check.

## Search and repository state

| Command or review | Exit | Result |
| --- | ---: | --- |
| `python3 -B "$S/m4c_milestone_search.py" "$V2" "$clone"` | 0 | Scanned 889 tip files, 343 commits, 1,818 historical file versions and the sole ref. Zero prohibited wording or additional protected instants. [Search output](../setup/.cache/tip-edits-1.zZd1PH/scan.log) |
| `python3 -B "$S/m4c_planning_search.py" "$clone" "$run/planning" --tip-only` | 1 | The historical catalogue recognized 48 of 50 context matches. It flagged two edited lines for review. Ten SVG path commands were geometry. [Scanner output](../setup/.cache/tip-edits-1.zZd1PH/planning-retry.log) |
| Review of the two exact lines against the tip | 0 | `docs/pages/desk/today.md:7` uses “line count” for open reservation lines. Line 13 uses “batch” for the reservations marked prepared together. All 50 matches describe the product. Zero planning uses. [Reviewed matches](../setup/.cache/tip-edits-1.zZd1PH/planning/reviewed.tsv) |
| `git grep -nF closed-letter HEAD --` | 1 | Zero matches in the committed tree. |
| `git grep -nE 'ST-5H1M\|xubpea\|originDesk' HEAD --` | 1 | Zero matches in the committed tree. |
| `git status --porcelain --untracked-files=all`, `git for-each-ref`, `git remote`, `git rev-list --reverse 0402b88..HEAD`, `git log`, `git rev-parse`, and the base-file comparison | 0 | V3 was clean. Its sole ref was `refs/heads/main`, with zero remotes. Verified all four parent links, messages, identities and timestamps, the tip tree, and the base pointer. [Verified commit and tree inventory](../setup/.cache/tip-edits-1.zZd1PH/state.json) |

The two allowed seed instants are Red Hook’s `ST-H7B3.items[].collectedAt` (D, `2026-11-14T17:30:00-05:00`, carried from the V2 release) and `ST-N2V7.items[].preparedAt` (C, `2026-12-06T20:00:00.000Z`, derived from the tagged shop’s pickup window). The brand guide’s yearless formatting example at line 25 matches the V2 source byte for byte. An initial planning-scanner invocation passed a relative checkout path and exited 1 during TypeScript resolution. The absolute-path rerun and completed context review are recorded above.

`setup/base_commit.txt` still contains `0402b888b57af8f908ee6e76adb2784cb7577083`. The `instructions/` diff is empty. Work stopped at the four-commit tip without a freeze.
