# Shared staff frame for the desk and office

28 November 2026 · Note 22

V3’s `main` advanced by one commit. Its diff matches the supplied patch byte for byte. All 222 unit tests and all 61 browser tests passed. The strict count rose from 50,494 to 51,548, which clears the 50,000 floor by 1,548 lines.

## Commit and patch

| Item | Verified value |
| --- | --- |
| Patch SHA-256 | `99f96f6a8e0f8c963d6e5d8029bd7c8edb9392f2b66e75de2bf737682feba099` |
| New commit and tip of `main` | `c717479a10a4a1bcd715b18a300d56e2fd8c911f` |
| Tip tree | `bde92fba6920129bdc1462fa7f2fb82917a3a836` |
| Sole parent | `0b25731a1e91952b2b440eff17d4dc8502153202` |
| Message | Give the desk and office a shared staff frame |
| Author and committer | `Theo Marsh <theo@sorenandthorne.com>` |
| Author and committer dates | `2026-11-26 10:40:00 -0500` |
| `setup/base_commit.txt` | `0402b888b57af8f908ee6e76adb2784cb7577083` |

V3 started clean on `main` at `0b25731`. In the commands below, `$patch` names the supplied `2026-11-28-22-staff-frame.patch`.

| Command | Exit | Result |
| --- | ---: | --- |
| `shasum -a 256 "$patch"` | 0 | Matched the supplied SHA-256. |
| `git apply --check "$patch"` | 0 | Applied cleanly in the dry run. |
| `git apply --index "$patch"` | 0 | Staged exactly the 20 listed paths. |
| `git commit -m 'Give the desk and office a shared staff frame'` | 0 | Created the single commit with the identity and dates above. |
| `git diff --no-ext-diff --binary 0b25731 main` and byte comparison | 0 | The complete diff matched the original patch. |

## Changed files

`git diff --numstat 0b25731 main` exited 0. The two new files are `StaffShell.tsx` and `StaffShell.test.tsx`. All other entries are edits to existing files.

| Path | Added | Removed |
| --- | ---: | ---: |
| `apps/desk/src/DeskApp.tsx` | 70 | 74 |
| `apps/desk/src/DeskWorkspace.tsx` | 74 | 26 |
| `apps/desk/src/features/hems/hems.css` | 52 | 0 |
| `apps/desk/src/styles.css` | 155 | 57 |
| `apps/office/src/features/messages/DeliveryHistory.tsx` | 7 | 1 |
| `apps/office/src/features/work/NewsletterPage.tsx` | 7 | 1 |
| `apps/office/src/features/work/Retention.tsx` | 6 | 1 |
| `apps/office/src/features/work/RotaPage.tsx` | 17 | 4 |
| `apps/office/src/features/work/SystemPage.tsx` | 13 | 2 |
| `apps/office/src/features/work/work.css` | 1 | 1 |
| `apps/office/src/main.tsx` | 83 | 26 |
| `docs/engineering/STYLING.md` | 31 | 20 |
| `docs/pages/ui/work-controls.md` | 8 | 0 |
| `packages/ui/src/StaffEntry.tsx` | 53 | 29 |
| `packages/ui/src/StaffShell.test.tsx` | 45 | 0 |
| `packages/ui/src/StaffShell.tsx` | 99 | 0 |
| `packages/ui/src/index.ts` | 1 | 0 |
| `packages/ui/src/staff.css` | 699 | 5 |
| `packages/ui/src/styles.css` | 8 | 0 |
| `packages/ui/src/work.css` | 12 | 10 |
| **Total, 20 files** | **1,441** | **257** |

## Fresh-clone checks

`git clone --no-local --no-tags --single-branch` exited 0. The checkout in `setup/.cache/staff-frame.PMr0N2/checkout` matched V3’s commit and tree. The verification commands ran there with Node 22.16.0, npm 10.9.2, and the local npm package cache. In the commands below, `$S` is the setup folder, `$clone` is this checkout, `$run` is its parent directory, and `$V2` is the tagged V2 source repository.

| Command | Exit | Result |
| --- | ---: | --- |
| `npm ci` | 134 | The first shell invocation selected Homebrew Node 25.2.1, which aborted on a missing simdjson library before npm loaded. [Log](../setup/.cache/staff-frame.PMr0N2/ci-runtime.log) |
| `npm ci` | 0 | With the project’s supported Node 22 first on PATH, installed 355 packages from the lockfile. [Log](../setup/.cache/staff-frame.PMr0N2/ci.log) |
| `npm run build` | 0 | All nine workspaces built. [Log](../setup/.cache/staff-frame.PMr0N2/build.log) |
| `npm run typecheck` | 0 | All nine workspaces passed. [Log](../setup/.cache/staff-frame.PMr0N2/typecheck.log) |
| `npm run lint` | 0 | Prettier and ESLint passed. [Log](../setup/.cache/staff-frame.PMr0N2/lint.log) |
| `npm test` | 0 | 222 tests passed across 60 files. [Log](../setup/.cache/staff-frame.PMr0N2/test.log) |
| `npm run audit` | 0 | All 17 audits passed. [Log](../setup/.cache/staff-frame.PMr0N2/audit.log) |
| `npm run check:i18n` | 0 | English and Spanish have the same 1,889 keys, including 80 complete product records. [Log](../setup/.cache/staff-frame.PMr0N2/i18n.log) |
| `npm run start` | 0 | All six services answered on loopback. The supervisor shut down cleanly after the browser run. [Log](../setup/.cache/staff-frame.PMr0N2/start.log) |
| `npx --no-install playwright test tests/e2e/ --workers=1 --list` | 0 | Discovered 61 tests in 21 files. [Log](../setup/.cache/staff-frame.PMr0N2/e2e-list.log) |
| `npx --no-install playwright test tests/e2e/ --workers=1 --reporter=list,json` | 0 | 61 passed, 0 failed, 0 skipped, 0 flaky. The executed suite names matched all 21 spec files on disk. [Log](../setup/.cache/staff-frame.PMr0N2/e2e.log) |

The start command used `SHOP_SYSTEM_MAX_PER_MINUTE=100000` and isolated data. The specs used `ST_WEB_URL=http://127.0.0.1:57248`, `ST_DESK_URL=http://127.0.0.1:57249`, `ST_OFFICE_URL=http://127.0.0.1:57250`, `MESSAGING_PORT=57253`, and `SANDBOX_PORT=57252`. The API listened on port 57251. [Port assignments](../setup/.cache/staff-frame.PMr0N2/ports.json) · [Playwright results](../setup/.cache/staff-frame.PMr0N2/e2e.json)

## Line counts

| Command | Exit | Result |
| --- | ---: | --- |
| `"$S/count_lines.sh" "$clone" 0b25731` | 0 | 50,494 strict lines. [Log](../setup/.cache/staff-frame.PMr0N2/lines-parent.log) |
| `"$S/count_lines.sh" "$clone" HEAD` | 0 | 51,548 strict lines. [Log](../setup/.cache/staff-frame.PMr0N2/lines-tip.log) |

| Workspace | Strict 0b25731 | Strict c717479 | Excluding mocks 0b25731 | Excluding mocks c717479 | Raw 0b25731 | Raw c717479 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| apps/web | 13,395 | 13,395 | 13,395 | 13,395 | 14,627 | 14,627 |
| apps/desk | 8,313 | 8,488 | 8,313 | 8,488 | 9,589 | 9,783 |
| apps/office | 6,245 | 6,339 | 6,245 | 6,339 | 6,856 | 6,954 |
| packages/ui | 2,803 | 3,588 | 2,803 | 3,588 | 3,110 | 3,983 |
| packages/legacy-ui | 409 | 409 | 409 | 409 | 530 | 530 |
| packages/shared | 2,335 | 2,335 | 2,335 | 2,335 | 2,707 | 2,707 |
| server | 13,041 | 13,041 | 13,041 | 13,041 | 16,302 | 16,302 |
| shop-system | 1,577 | 1,577 | 0 | 0 | 2,287 | 2,287 |
| messaging | 1,375 | 1,375 | 0 | 0 | 1,536 | 1,536 |
| scripts | 1,001 | 1,001 | 1,001 | 1,001 | 1,062 | 1,062 |
| tests | 0 | 0 | 0 | 0 | 3,285 | 3,285 |
| (root) | 0 | 0 | 0 | 0 | 15 | 15 |
| **total** | **50,494** | **51,548** | **47,542** | **48,596** | **61,906** | **63,071** |

Strict and excluding-mock counts each increased by 1,054. Raw lines, including tests, increased by 1,165.

## START_HERE.md search

| Command or review | Exit | Result |
| --- | ---: | --- |
| `python3 -B "$S/m4c_milestone_search.py" "$V2" "$clone"` | 0 | Scanned 891 tip files, 344 commits, 1,838 historical file versions, and the sole ref. Zero prohibited wording or unexpected protected times. [Log](../setup/.cache/staff-frame.PMr0N2/search.log) |
| `python3 -B "$S/m4c_planning_search.py" "$clone" "$run/planning" --tip-only` | 1 | Of 50 text matches, the catalogue classified 47 and returned three for contextual review. It identified 10 SVG path commands as geometry. [Log](../setup/.cache/staff-frame.PMr0N2/planning.log) |
| Review and comparison of the three flagged lines against committed source | 0 | All 50 text matches describe the product. Zero planning uses. [Reviewed matches](../setup/.cache/staff-frame.PMr0N2/planning/reviewed.tsv) |

The new `padding` match in `docs/engineering/STYLING.md:313` quotes the desk’s CSS declaration from `apps/desk/src/styles.css:61`. The other two matches were already present at `0b25731`. In `docs/pages/desk/today.md`, “line count” on line 7 counts reservation lines and “batch” on line 13 refers to reservations marked prepared together.

The search verified two permitted seed timestamps against the V2 release and the pickup calculation.

| Reservation | Red Hook field | Verified time | Source |
| --- | --- | --- | --- |
| `ST-H7B3` | `collectedAt` | `2026-11-14T17:30:00-05:00` | Carried collection time from V2. |
| `ST-N2V7` | `preparedAt` | `2026-12-06T20:00:00.000Z` | Derived from the tagged shop’s pickup window. |

The two yearless formatting examples in `docs/brand/voice-and-look.md:25` match the V2 brand-guide row byte for byte.

## Final V3 state

| Command | Exit | Result |
| --- | ---: | --- |
| `git symbolic-ref HEAD` and `git for-each-ref` | 0 | `refs/heads/main` is checked out and is V3’s sole ref. |
| `git status --porcelain=v1 --untracked-files=all` | 0 | Empty output. The worktree and index are clean. |
| `git remote` | 0 | Empty output. |
| `git rev-parse main 'main^{tree}'` and `git show -s` | 0 | Verified the tip, tree, single parent, identity, message, and both dates against the values above. |
| `cat setup/base_commit.txt` in the setup workspace, compared with `git rev-parse 0402b88` in V3 | 0 | Both yielded the full base hash recorded above. |

Work stopped at `c717479`. [Verified Git state](../setup/.cache/staff-frame.PMr0N2/state.json)
