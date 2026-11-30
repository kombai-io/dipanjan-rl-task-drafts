# Tidy docs, copy and seed text

29 November 2026 · Note 23

V3’s `main` advanced by one commit. Its diff matches all 149 paths in the supplied patch byte for byte. The strict count is 51,538, which clears the 50,000 floor by 1,538 lines.

## Commit and patch

| Item | Verified value |
| --- | --- |
| Patch SHA-256 | `daa1eed87599de101a6938cda2a5d7436becd33275305310eb8c06f059c9cfd6` |
| New commit and tip of `main` | `dac23eb367d3a447768776c340eb9c651e68c4a9` |
| Tip tree | `64601e45dcb29dedcec0bfc61dfedf4a5a31f106` |
| Sole parent | `c717479a10a4a1bcd715b18a300d56e2fd8c911f` |
| Message | Tidy docs, copy and seed text |
| Author and committer | `Theo Marsh <theo@sorenandthorne.com>` |
| Author and committer dates | `2026-11-27 09:50:00 -0500` |

V3 started clean on `main` at `c717479`. `$patch` denotes the supplied `2026-11-28-23-tidy-docs-copy-seed.patch`.

| Command | Exit | Result |
| --- | ---: | --- |
| `shasum -a 256 "$patch"` | 0 | Matched the supplied digest. |
| `git apply --check "$patch"` | 0 | Applied cleanly in the dry run. |
| `git apply --index "$patch"` | 0 | Staged all 149 paths. |
| `git commit -m 'Tidy docs, copy and seed text'` | 0 | Created the single commit with the identity and dates above. |
| `git diff --no-renames --no-ext-diff --binary --abbrev=7 c717479 main` | 0 | Compared the resulting bytes with the patch. Both staged and committed comparisons matched exactly. |

## Fresh-clone checks

`git clone --no-local --no-tags --single-branch --branch main` exited 0. The fresh checkout in `setup/.cache/tidy-docs-copy-seed.m1UFMM/checkout` matched V3’s tip and tree and had a clean worktree. The commands ran from that checkout with Node 22.16.0, npm 10.9.2, and the setup folder’s npm cache. `$S` denotes the setup folder, `$clone` the checkout, `$run` its parent directory, and `$V2` the tagged V2 source repository.

| Command | Exit | Result |
| --- | ---: | --- |
| `npm ci` | 0 | Installed 355 packages from the lockfile. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/ci.log) |
| `npm run build` | 0 | Built all nine workspaces. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/build.log) |
| `npm run typecheck` | 0 | All nine workspace typechecks passed. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/typecheck.log) |
| `npm run lint` | 0 | Prettier and ESLint passed. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/lint.log) |
| `npm test` | 1 | 220 passed. Two sign-in tests timed out waiting for UI elements. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/test.log) |
| `npm test` | 0 | On the unchanged clone, the identical command run alone passed all 222 tests in 60 files. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/test-rerun.log) |
| `npm run audit` | 0 | All 17 repository audits passed, including the seeded counter and messaging histories. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/audit.log) |
| `npm run check:i18n` | 0 | English and Spanish have the same 1,842 keys, including 80 complete product records. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/i18n.log) |

The two initial unit failures were `opens the queue after a staff link signs in and returns to sign-in on logout` in `apps/desk/src/DeskApp.test.tsx`, and `signs a customer in from the account link and clears their session on sign-out` in `apps/web/src/features/catalog/storefront.test.tsx`. They timed out on “Today’s queue” and “Hello, Nora Berg” respectively during a run that overlapped the audit. The rerun used the same test settings.

## Browser specs

| Command | Exit | Result |
| --- | ---: | --- |
| `npm run start` | 0 | All six services answered on this run’s loopback ports using isolated data. The supervisor shut down cleanly. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/start.log) |
| `npx --no-install playwright test tests/e2e/ --workers=1 --list` | 0 | Discovered 61 tests in 21 spec files. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/e2e-list.log) |
| `npx --no-install playwright test tests/e2e/ --workers=1 --reporter=list,json` | 0 | All 61 passed on their first attempt, with 0 failed, 0 skipped and 0 flaky. The executed file list matched every spec in `tests/e2e/`. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/e2e.log) · [Playwright results](../setup/.cache/tidy-docs-copy-seed.m1UFMM/e2e.json) |

`SHOP_SYSTEM_MAX_PER_MINUTE` was unset in the launching shell and absent from the environment passed to both commands. `scripts/dev.mjs` supplied its own default of `10000`. Both commands used the following loopback ports. [Port assignments](../setup/.cache/tidy-docs-copy-seed.m1UFMM/ports.json)

| Service | Start variable | Spec destination |
| --- | --- | --- |
| Storefront | `WEB_PORT=60919` | `ST_WEB_URL=http://127.0.0.1:60919` |
| Desk | `DESK_PORT=60920` | `ST_DESK_URL=http://127.0.0.1:60920` |
| Office | `OFFICE_PORT=60921` | `ST_OFFICE_URL=http://127.0.0.1:60921` |
| API | `API_PORT=60922` | `http://127.0.0.1:60922` |
| Shop system | `SANDBOX_PORT=60923` | `SANDBOX_PORT=60923` |
| Messaging | `MESSAGING_PORT=60924` | `MESSAGING_PORT=60924` |

## Line counts

| Command | Exit | Result |
| --- | ---: | --- |
| `"$S/count_lines.sh" "$clone" c717479` | 0 | 51,548 strict lines. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/lines-parent.log) |
| `"$S/count_lines.sh" "$clone" HEAD` | 0 | 51,538 strict lines. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/lines-tip.log) |

| Workspace | Strict `c717479` | Strict `dac23eb` | Without mocks `c717479` | Without mocks `dac23eb` | Raw with tests `c717479` | Raw with tests `dac23eb` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| apps/web | 13,395 | 13,385 | 13,395 | 13,385 | 14,627 | 14,617 |
| apps/desk | 8,488 | 8,488 | 8,488 | 8,488 | 9,783 | 9,783 |
| apps/office | 6,339 | 6,341 | 6,339 | 6,341 | 6,954 | 6,956 |
| packages/ui | 3,588 | 3,586 | 3,588 | 3,586 | 3,983 | 3,981 |
| packages/legacy-ui | 409 | 409 | 409 | 409 | 530 | 530 |
| packages/shared | 2,335 | 2,335 | 2,335 | 2,335 | 2,707 | 2,707 |
| server | 13,041 | 13,041 | 13,041 | 13,041 | 16,302 | 16,302 |
| shop-system | 1,577 | 1,577 | 0 | 0 | 2,287 | 2,287 |
| messaging | 1,375 | 1,375 | 0 | 0 | 1,536 | 1,536 |
| scripts | 1,001 | 1,001 | 1,001 | 1,001 | 1,062 | 1,062 |
| tests | 0 | 0 | 0 | 0 | 3,285 | 3,285 |
| (root) | 0 | 0 | 0 | 0 | 15 | 15 |
| **total** | **51,548** | **51,538** | **48,596** | **48,586** | **63,071** | **63,061** |

## START_HERE.md search

| Command or review | Exit | Result |
| --- | ---: | --- |
| `python3 -B "$S/m4c_milestone_search.py" "$V2" "$clone"` | 0 | Scanned the 891 tip files, plus 345 commits and 1,978 historical file versions. Zero prohibited wording or unexpected protected times. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/search.log) |
| `python3 -B "$S/m4c_planning_search.py" "$clone" "$run/planning" --tip-only` | 1 | The scanner classified 47 of 49 text matches, flagged two for review, and identified 10 SVG path commands. [Log](../setup/.cache/tidy-docs-copy-seed.m1UFMM/planning.log) |
| Context review against `git show HEAD:<path>` and `git grep -nF` | 0 | Both flagged terms describe the product. All 49 matches are accounted for, with zero planning uses. [Reviewed matches](../setup/.cache/tidy-docs-copy-seed.m1UFMM/planning/reviewed.tsv) |

The `padding` at `docs/engineering/STYLING.md:293` is the CSS declaration for desk summary links in `apps/desk/src/styles.css:61`. The “line count” at `docs/pages/desk/today.md:7` counts reservation lines in each queue section.

The search verified two permitted Red Hook reservation times against V2’s `release-2026-11-21`. `ST-H7B3.items[].collectedAt` is the carried collection time `2026-11-14T17:30:00-05:00`. `ST-N2V7.items[].preparedAt` is `2026-12-06T20:00:00.000Z`, derived from the tagged shop’s pickup window. The two yearless formatting examples in `docs/brand/voice-and-look.md:25` match the V2 brand-guide row byte for byte.

## Final V3 state

| Command | Exit | Result |
| --- | ---: | --- |
| `git symbolic-ref HEAD` | 0 | `refs/heads/main` is checked out. |
| `git for-each-ref --format='%(refname)'` | 0 | V3 has exactly one ref, `refs/heads/main`. |
| `git status --porcelain=v1 --untracked-files=all` | 0 | Empty output. Worktree and index are clean. |
| `git remote` | 0 | Empty output. V3 has no remote. |
| `git rev-list --count c717479..main` | 0 | One commit. |
| `git rev-parse main 'main^{tree}'` | 0 | Returned the tip and tree recorded above. The fresh clone matched both. |
| `git show -s main` | 0 | Verified the sole parent, subject, author, committer and both timestamps. |
| `cat "$S/base_commit.txt"` and `git rev-parse 0402b88` | 0 | Both returned `0402b888b57af8f908ee6e76adb2784cb7577083`. |

All Git state checks were read from V3. [Verified state](../setup/.cache/tidy-docs-copy-seed.m1UFMM/state.json)

## Changed files

`git diff --no-renames --numstat c717479 main` exited 0. The nine decision renames appear as separate old and new paths, matching the supplied patch.

| Path | Added | Removed |
| --- | ---: | ---: |
| `.env.example` | 1 | 1 |
| `README.md` | 5 | 5 |
| `apps/desk/src/features/today/queue.test.ts` | 5 | 5 |
| `apps/office/src/features/content/StudioTools.tsx` | 1 | 1 |
| `apps/office/src/features/messages/PreviewPage.tsx` | 3 | 1 |
| `apps/office/src/features/work/OfficePages.test.tsx` | 1 | 1 |
| `apps/web/src/features/account/api.ts` | 1 | 8 |
| `apps/web/src/features/product/ProductPage.tsx` | 3 | 6 |
| `apps/web/src/i18n/en/catalog.json` | 1 | 1 |
| `apps/web/src/i18n/en/home.json` | 1 | 1 |
| `apps/web/src/i18n/en/public.json` | 4 | 83 |
| `apps/web/src/i18n/es/account.json` | 7 | 7 |
| `apps/web/src/i18n/es/catalog.json` | 4 | 4 |
| `apps/web/src/i18n/es/hems.json` | 1 | 1 |
| `apps/web/src/i18n/es/home.json` | 4 | 4 |
| `apps/web/src/i18n/es/lookup.json` | 5 | 5 |
| `apps/web/src/i18n/es/notifications.json` | 2 | 2 |
| `apps/web/src/i18n/es/product.json` | 4 | 4 |
| `apps/web/src/i18n/es/public.json` | 13 | 92 |
| `apps/web/src/i18n/es/reservationChange.json` | 1 | 1 |
| `apps/web/src/i18n/es/shell.json` | 3 | 3 |
| `apps/web/src/shop/shop.test.ts` | 1 | 1 |
| `docs/README.md` | 2 | 2 |
| `docs/decisions/0010-keep-the-three-applications-in-one-workspace.md` | 0 | 17 |
| `docs/decisions/0010-one-workspace.md` | 21 | 0 |
| `docs/decisions/0011-pass-the-shop-clock-with-a-request.md` | 0 | 17 |
| `docs/decisions/0011-request-clock.md` | 19 | 0 |
| `docs/decisions/0012-pglite.md` | 17 | 0 |
| `docs/decisions/0012-run-the-embedded-database-on-workstations.md` | 0 | 17 |
| `docs/decisions/0013-keep-inventory-movements-in-the-shop-system.md` | 0 | 17 |
| `docs/decisions/0013-stock-in-the-shop-system.md` | 18 | 0 |
| `docs/decisions/0014-keep-customer-language-with-the-transaction.md` | 0 | 17 |
| `docs/decisions/0014-reservation-language.md` | 17 | 0 |
| `docs/decisions/0015-index-the-imported-export.md` | 0 | 17 |
| `docs/decisions/0015-search-from-the-export.md` | 17 | 0 |
| `docs/decisions/0016-dated-editions.md` | 17 | 0 |
| `docs/decisions/0016-keep-a-dated-edition-when-publishing.md` | 0 | 17 |
| `docs/decisions/0017-delivery-receipts.md` | 19 | 0 |
| `docs/decisions/0017-record-delivery-separately-from-a-send-request.md` | 0 | 17 |
| `docs/decisions/0018-carry-the-counter-shop-in-the-staff-session.md` | 0 | 17 |
| `docs/decisions/0018-staff-sign-in.md` | 17 | 0 |
| `docs/engineering/PLAYBOOK.md` | 12 | 12 |
| `docs/engineering/STYLING.md` | 20 | 85 |
| `docs/pages/desk/counts.md` | 3 | 3 |
| `docs/pages/desk/customer-requests.md` | 1 | 3 |
| `docs/pages/desk/customer.md` | 2 | 4 |
| `docs/pages/desk/day.md` | 1 | 3 |
| `docs/pages/desk/events.md` | 1 | 3 |
| `docs/pages/desk/gift-cards.md` | 1 | 3 |
| `docs/pages/desk/hold-slip.md` | 1 | 2 |
| `docs/pages/desk/issues.md` | 1 | 1 |
| `docs/pages/desk/picklist.md` | 2 | 4 |
| `docs/pages/desk/rail.md` | 0 | 2 |
| `docs/pages/desk/reservation.md` | 1 | 1 |
| `docs/pages/desk/sign-in.md` | 2 | 2 |
| `docs/pages/desk/stock.md` | 1 | 1 |
| `docs/pages/desk/today.md` | 3 | 3 |
| `docs/pages/office/audit-retention.md` | 2 | 2 |
| `docs/pages/office/brand.md` | 1 | 1 |
| `docs/pages/office/brands.md` | 1 | 3 |
| `docs/pages/office/catalog.md` | 1 | 1 |
| `docs/pages/office/collection.md` | 1 | 1 |
| `docs/pages/office/collections.md` | 1 | 1 |
| `docs/pages/office/customers.md` | 1 | 1 |
| `docs/pages/office/entry.md` | 5 | 2 |
| `docs/pages/office/events.md` | 1 | 1 |
| `docs/pages/office/journal-post.md` | 1 | 1 |
| `docs/pages/office/journal.md` | 1 | 1 |
| `docs/pages/office/lookbook-studio.md` | 1 | 3 |
| `docs/pages/office/media-library.md` | 3 | 2 |
| `docs/pages/office/reports-collections.md` | 1 | 1 |
| `docs/pages/office/reports-reservations.md` | 1 | 2 |
| `docs/pages/office/reports.md` | 1 | 1 |
| `docs/pages/office/send-log.md` | 3 | 3 |
| `docs/pages/office/sizes.md` | 1 | 1 |
| `docs/pages/office/staff-member.md` | 1 | 1 |
| `docs/pages/office/staff-rota.md` | 1 | 1 |
| `docs/pages/office/staff.md` | 1 | 1 |
| `docs/pages/office/translation-workbench.md` | 3 | 3 |
| `docs/pages/office/variants.md` | 1 | 1 |
| `docs/pages/ui/work-controls.md` | 2 | 2 |
| `docs/pages/web/events-calendar.md` | 3 | 1 |
| `docs/pages/web/fit-profile.md` | 1 | 1 |
| `docs/pages/web/gift-cards.md` | 1 | 5 |
| `docs/pages/web/legacy-account-kit.md` | 2 | 2 |
| `docs/pages/web/lookbooks.md` | 2 | 2 |
| `docs/pages/web/past-events.md` | 2 | 4 |
| `docs/pages/web/public.md` | 1 | 1 |
| `docs/pages/web/search-events.md` | 2 | 4 |
| `docs/pages/web/search.md` | 1 | 1 |
| `docs/pages/web/shop-visits.md` | 1 | 1 |
| `docs/pages/web/sign-in.md` | 1 | 3 |
| `docs/pages/web/size-guide.md` | 4 | 2 |
| `docs/pages/web/store-credit.md` | 3 | 2 |
| `docs/releases/2024-05-02-first-shop-letter.md` | 1 | 1 |
| `docs/releases/2025-04-24-brand-directory.md` | 1 | 1 |
| `docs/releases/2025-06-05-book-a-shop-event.md` | 1 | 1 |
| `docs/releases/2025-07-10-events-calendar.md` | 1 | 1 |
| `docs/releases/2025-08-07-size-guide.md` | 2 | 2 |
| `docs/releases/2025-09-06-past-events.md` | 2 | 2 |
| `docs/releases/2025-09-18-lookbook-studio.md` | 2 | 2 |
| `docs/releases/2025-10-09-media-library.md` | 1 | 1 |
| `docs/releases/2026-03-19-notifications-and-privacy.md` | 1 | 1 |
| `docs/releases/2026-09-17-reservation-reconciliation.md` | 1 | 1 |
| `docs/releases/2026-10-21-counter-returns-and-gift-cards.md` | 1 | 1 |
| `docs/releases/2026-10-22-counter-event-check-in.md` | 1 | 1 |
| `docs/releases/2026-10-22-customer-requests.md` | 1 | 1 |
| `docs/releases/2026-10-29-audit-retention.md` | 1 | 1 |
| `docs/releases/2026-11-24-shop-webhook-receipts.md` | 2 | 2 |
| `docs/specs/2025-03-03-receiving-in-the-back-room.md` | 1 | 1 |
| `docs/specs/2025-05-12-online-gift-card-balance.md` | 1 | 1 |
| `docs/specs/2025-05-29-guest-list.md` | 1 | 1 |
| `docs/specs/2025-07-22-size-guide.md` | 1 | 1 |
| `docs/specs/2025-09-03-lookbook-studio.md` | 1 | 1 |
| `docs/specs/2025-09-09-merchandising-reports.md` | 2 | 2 |
| `docs/specs/2025-09-26-media-library.md` | 3 | 1 |
| `docs/specs/2026-02-19-delivery-trail.md` | 1 | 1 |
| `docs/specs/2026-09-03-reservation-reconciliation.md` | 1 | 1 |
| `docs/specs/2026-10-13-customer-requests.md` | 1 | 1 |
| `docs/specs/2026-10-19-audit-retention.md` | 2 | 2 |
| `docs/support/counter-notes-2026-11-13.md` | 2 | 2 |
| `messaging/seed/history.json` | 29,476 | 29,476 |
| `package.json` | 3 | 3 |
| `packages/shared/tests/stock.test.ts` | 4 | 4 |
| `packages/ui/src/ProductCard.tsx` | 1 | 3 |
| `scripts/dev.mjs` | 1 | 0 |
| `server/db/queries/hems.test.ts` | 2 | 2 |
| `server/db/queries/media-library.ts` | 1 | 1 |
| `server/db/queries/office-rota-seed.ts` | 1 | 1 |
| `server/db/queries/office-studio-seed.ts` | 2 | 2 |
| `server/db/seed/counter-issues.json` | 16 | 16 |
| `server/db/seed/customer-requests.json` | 18 | 18 |
| `server/db/seed/customers-2024-26.json` | 244 | 244 |
| `server/db/seed/event-recaps.json` | 8 | 8 |
| `server/db/seed/events.json` | 1 | 1 |
| `server/db/seed/hem-tickets.json` | 191 | 191 |
| `server/db/seed/journal.json` | 3 | 3 |
| `server/db/seed/lookbooks.json` | 4 | 4 |
| `server/db/seed/office-campaigns.json` | 305 | 305 |
| `server/routes/desk/hems.ts` | 1 | 1 |
| `shop-system/ledger.ts` | 2 | 2 |
| `shop-system/seed/movements-history.json` | 129 | 129 |
| `shop-system/seed/purchases.json` | 794 | 794 |
| `shop-system/seed/receipts-2026-q4.json` | 40 | 40 |
| `shop-system/seed/reservations-2026-q4.json` | 148 | 148 |
| `shop-system/seed/retail.json` | 52 | 52 |
| `tests/e2e/account.spec.ts` | 1 | 1 |
| `tests/e2e/public-storefront.spec.ts` | 2 | 2 |
| `tests/e2e/storefront-shopping.spec.ts` | 1 | 1 |
| **Total, 149 paths** | **31,834** | **32,076** |
