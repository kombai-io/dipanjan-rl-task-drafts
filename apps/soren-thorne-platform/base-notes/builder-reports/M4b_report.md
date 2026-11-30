# M4b · Frozen base

M4b replaces the previous local replay at `29e92e8`. The verified base on `main` is **`7f516cf823463600f395696ed4f0cb09200e9d19`**. The new replay and pre-replay bundle share tree `f51fa2d4c002be2dc14a14b393a732151fff4144`.

All 234 existing V3 runtime files matched their opening SHA-256 hashes. The install touched the changed tracked paths and exchanged Git metadata. All services used Builder stores, and all repositories stayed local. [Installed repository and runtime manifest](../setup/m4b-evidence/installed.txt)

## Commits and bundles

| Artifact | Commit | Tree or SHA-256 |
| --- | --- | --- |
| Restored on local main | `83d46cb74f1c7ccf5751759c5eeb25a75f197dc5` | `1ce9418c7c83120fd4fb87cf70e587cef13fe8fd1c242f080713532dbc2512f4` |
| Edited local main including the neutral README change | `f9150215a31873bb0ad63876ed498e6b9d047ed6` | `f51fa2d4c002be2dc14a14b393a732151fff4144` |
| Replayed neutral tip | `7f516cf823463600f395696ed4f0cb09200e9d19` | `f51fa2d4c002be2dc14a14b393a732151fff4144` |
| [Original bundle](../setup/pre-replay.bundle) | Original development history | `1ce9418c7c83120fd4fb87cf70e587cef13fe8fd1c242f080713532dbc2512f4` |
| [New bundle](../setup/pre-replay-m4b.bundle) | Edited development history | `e1d730ef7197bfece541b60d944d55466455d50583f2aca9173a70eb34249e5a` |
| [Prior M4 replay](../setup/m4-superseded.bundle) | `29e92e8e4092591032281acca22f8ceff88ece2a` | `d7ef2cf2059393e61d10dd5df6443de491702e1016d416d04ca2ab14b30947c2` |

The new bundle is at `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Codex/20261124_SorenThorneAtScale/setup/pre-replay-m4b.bundle`. Separate restores verified the head, tree and object integrity. Two independent runs of the history builder produced the same tip and commit manifest. [Bundle verification](../setup/m4b-evidence/bundle-verification.txt) · [Second build](../setup/m4b-evidence/history/reproduced.log)

The replay is reproducible with an installed local checkout of the recorded development tip, the new bundle, a new output directory under Builder and the tagged read-only V2 repository. [Current history builder](../setup/build_history_m4b.py)

`python3 -B setup/build_history_m4b.py "$edited" setup/pre-replay-m4b.bundle "$new_output" "$v2"`

## Edits on the restored checkout

### A. Names

Renamed customer services, platform routes and their registrations. Renamed the nine affected Playwright files by the journeys they exercise and updated the audit and upgrade vocabulary. [20 files with each exact before/after hunk](../setup/m4b-evidence/edits/edits-A.tsv)

### B. Page guides

Reworked the counter procedures, reservations, reports and Office guides. Checks follow one signed-in counter, except where a cross-shop return or gift-card use is the feature. Deleted three redundant guides and moved their distinct instructions into the screen guides. [66 files with each exact before/after hunk](../setup/m4b-evidence/edits/edits-B.tsv)

### C. Specs and releases

Reconciled the bylines, ship dates, shop vocabulary and dated updates. Removed the desk API release note. Moved webhook settings to the configuration example and README. The pop-up spec keeps its explicitly protected first nine lines and gains its closure entry in September. [62 files with each exact before/after hunk](../setup/m4b-evidence/edits/edits-C.tsv)

### D. Engineering and team documents

Revised the playbook, styling guide, nine new decisions, rota and tailor notes, support conversations, shop-floor export, README and indexes. Removed the additional analytics report. The shop-system reference describes its October change in the dated footer. [31 files with each exact before/after hunk](../setup/m4b-evidence/edits/edits-D.tsv)

### E. Tests

Rewrote single-counter, shop-credit, stock, alert and reservation scenarios around named staff and real counter behavior. Shortened titles, corrected fixtures and retained checks for operations that actually involve a second shop. [36 files with each exact before/after hunk](../setup/m4b-evidence/edits/edits-E.tsv)

### F. Code and comments

Hem intake records the signed-in shop. Updated the counter-history audit, removed the unused pending-state CSS, and revised the paths, notification comments and private-mode catches. The pickup comment carries the parity exception specified in product.md §10.12 F. [16 files with each exact before/after hunk](../setup/m4b-evidence/edits/edits-F.tsv)

### G. Generated seed

Varied the generated counter notes, customer contact data, retail messages, hem notes and times. Renamed seasonal files and merged the 122 digest movements with 557 existing counter movements. The generator preserves shared timestamps at ledger boundaries. Two complete regenerations matched all 35 files. [20 files with each exact before/after hunk](../setup/m4b-evidence/edits/edits-G.tsv)

### H. Interface copy

Updated English and Spanish shop-credit and tailoring terms, account and newsletter copy, units, journal summaries, retry text, Office confirmation labels, desk bulk actions and the receipt key. [21 files with each exact before/after hunk](../setup/m4b-evidence/edits/edits-H.tsv)

The 253 changed entries include renames counted once. They appear in the per-part inventory below. Files shared by two parts appear in each relevant section. Parent and edited line numbers refer to the two recorded product trees. [Complete path and rename index](../setup/m4b-evidence/edits/edits-all.tsv)

## Eleven history checks

Commands use the fresh verification checkout unless the row names installed V3. The scripts and bundles are in Builder’s `setup/`. Commands shown with variable names stand for the full paths recorded in the linked transcripts.

### 1. Tree equality

`git bundle verify "$bundle"; git rev-parse HEAD HEAD^{tree}`

Both trees equal `f51fa2d4c002be2dc14a14b393a732151fff4144`. [Evidence](../setup/m4b-evidence/history/tree.txt)

### 2. Reservation API

`git log --reverse -S<symbol> main -- <path>; vitest run shop-system/reservations.test.ts`

The rules, item pickup times, change times, contracts, example and tests first appear at `c01a7d52f5d4`. Five tests pass at that commit. The full contract document lands on 18 November 2026. The October line-mark, alert-scope and desk API changes first appear together at `bba278624b0e`. [Evidence](../setup/m4b-evidence/history/reservation-api.tsv)

### 3. Identities and dates

`git log --reverse --format='%H%x09%P%x09%an%x09%ae%x09%aI%x09%cn%x09%ce%x09%cI%x09%s' main`

299 linear commits, four identities, equal author and committer timestamps, New York offsets, monotonically increasing instants. [Evidence](../setup/m4b-evidence/history/identities.tsv)

### 4. Every commit typechecks

`python3 m4b_check_types.py "$build" "$checkout" "$types"`

299 commits × 9 workspace configurations = 2,691 passing compiler runs. Syntactic, semantic and option diagnostics were empty. [Evidence](../setup/m4b-evidence/history/typechecks.json)

### 5. Each feature on its date

`python3 m4b_feature_check.py "$clone" "$evidence"; python3 m4b_support_check.py "$clone" "$evidence"; python3 m4b_history_windows.py "$clone" "$build" "$evidence"`

90 main-symbol checks, 132 supporting checks (all within 0–11 days) and 55 spec/release first-commit dates pass. The year-only and carried-source probes follow below. [Evidence](../setup/m4b-evidence/history/supporting-features.tsv)

### 6. Shops and seed versions

`python3 m4b_shop_docs.py "$clone" "$v2" "$evidence"; python3 m4b_seed_history.py "$build/repository" "$seed_checkout" "$evidence"`

Opening dates and statuses agree with all five shop-book checkpoints. The committed reader loaded all ten distinct seed and reader states and checked shop references in movements, purchases and reservation items. [Evidence](../setup/m4b-evidence/history/seed-loads.json)

### 7. Document dates

`python3 m4b_shop_docs.py "$clone" "$v2" "$evidence"`

282 file-version/date checks passed. Every spec and release landed on its printed date. [Evidence](../setup/m4b-evidence/history/doc-dates.tsv)

### 8. Commit rhythm

`python3 m4b_history_gates.py "$clone" "$bundle" "$recorded_pair" "$evidence"`

Maxima were 6 commits per person per day, 3 commits at a shared hour and minute, and 2 subjects with the same first three words. [Evidence](../setup/m4b-evidence/history/history.json)

### 9. Classified search

`python3 m4b_planning_search.py "$fresh" "$evidence"`

299 messages and 1,359 path/blob versions examined. All 59 listed hits were classified as product. 10 SVG path occurrences were counted. Zero planning and zero unclassified. [Evidence](../setup/m4b-evidence/history/planning-search.tsv)

### 10. No old history

`git reflog; git stash list; git fsck --unreachable --no-reflogs; git config --local --get-regexp "^user[.](name|email)$"; python3 m4b_archive_history.py "$v3" "$setup" verify`

Reflog, stash and unreachable-object outputs are empty. Local identity and remotes are unset. Verified the old commits are absent across the final object-store inventory. Recovery bundles retain the histories. [Evidence](../setup/m4b-evidence/installed.txt)

### 11. Base record and refs

`cat setup/base_commit.txt; git for-each-ref --format="%(refname) %(objectname)"; git symbolic-ref HEAD`

The file names the neutral tip, main is checked out and refs/heads/main is the sole ref. [Evidence](../setup/m4b-evidence/installed.txt)

Installed V3 returned the following three empty outputs.

```text
$ git reflog
[exit 0, empty stdout and stderr]
$ git stash list
[exit 0, empty stdout and stderr]
$ git fsck --unreachable --no-reflogs
[exit 0, empty stdout and stderr]
```

The original pre-replay bundle, M4b pre-replay bundle and archived M4 replay were independently restored for the object inventory. [Retirement inventory](../setup/m4b-evidence/object-stores-retire.json) · [Final object inventory](../setup/m4b-evidence/object-stores-verify.json) · [Full Git command transcript](../setup/m4b-evidence/history/commands.log) · [Atomic tests](../setup/m4b-evidence/history/atomic-tests.log) · [October symbols](../setup/m4b-evidence/history/october-api.tsv) · [Historical formatting](../setup/m4b-evidence/history/format-check.log)

## Dates, people and messages

299 commits from 2024-02-05 through 2026-11-25.

| Identity | Email | Author | Committer | First date |
| --- | --- | --- | --- | --- |
| Theo Marsh | theo@sorenandthorne.com | 87 | 87 | 2024-02-05 |
| Sofie Thorne | sofie@sorenandthorne.com | 123 | 123 | 2024-02-12 |
| Oskar Lund | oskar@sorenandthorne.com | 57 | 57 | 2025-03-14 |
| Studio Kvist | the agency's address | 32 | 32 | 2025-03-03 |

| New York hour | 08 | 09 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Commits | 26 | 31 | 25 | 25 | 25 | 28 | 28 | 29 | 30 | 26 | 26 |

| Weekday | Monday | Tuesday | Wednesday | Thursday | Friday | Saturday | Sunday |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Commits | 65 | 64 | 28 | 101 | 34 | 5 | 2 |

| Most common three-word openings | Count |
| --- | --- |
| `how to read` | 2 |
| `compare trading periods` | 2 |
| `red hook workspace,` | 1 |
| `read the new` | 1 |
| `give the shop` | 1 |
| `choose the local` | 1 |
| `create a catalog` | 1 |
| `wire the workstation` | 1 |
| `agree the record` | 1 |
| `recognise a staff` | 1 |

[Every dated subject, identity and parent](../setup/m4b-evidence/history/identities.tsv)

## Feature dates

The first two columns of hashes are the first Git pickaxe results for the feature’s main symbols. The last column gives the range in calendar days for independently checked supporting symbols and guides. [Paths and pickaxe terms](../setup/m4b-evidence/history/features.tsv) · [Supporting symbols](../setup/m4b-evidence/history/supporting-features.tsv) · [Spec and release dates](../setup/m4b-evidence/history/spec-and-release-commits.tsv)

| Feature | Date | First symbol | Second symbol | Support days |
| --- | --- | --- | --- | --- |
| First shop letter | 2024-05-02 | `0e3b2b036f` | `0e3b2b036f` | 0–11 |
| Customer receipt | 2024-06-18 | `f6a0d43c73` | `f6a0d43c73` | 0 |
| Hold slips | 2024-07-02 | `88ad2eff43` | `88ad2eff43` | 0–9 |
| Deliveries | 2025-03-14 | `123317cbee` | `123317cbee` | 0–10 |
| Blind counts | 2025-03-14 | `8fa4434f05` | `8fa4434f05` | 0–10 |
| Label directory | 2025-04-24 | `d6105dc00e` | `d6105dc00e` | 0–11 |
| Trouser hems | 2025-05-12 | `faed7eaf0d` | `faed7eaf0d` | 0–9 |
| Newsletter preferences | 2025-05-19 | `4d29be0356` | `4d29be0356` | 0 |
| Check a card balance | 2025-05-22 | `8dea4dfc26` | `8dea4dfc26` | 0–11 |
| Event booking | 2025-06-05 | `1fe4001c73` | `1fe4001c73` | 0–11 |
| Newsletter archive | 2025-06-12 | `2107087350` | `2107087350` | 0–11 |
| Guest list | 2025-06-19 | `b620ee800c` | `b620ee800c` | 0–11 |
| Publication revisions | 2025-06-19 | `613dcac2ef` | `613dcac2ef` | 0–11 |
| Month programme | 2025-07-10 | `904149986d` | `904149986d` | 11 |
| Size guide | 2025-08-07 | `f47c055b45` | `f47c055b45` | 0–11 |
| Wishlist digest | 2025-08-21 | `1c41da628e` | `1c41da628e` | 11 |
| Past events | 2025-09-06 | `1216c0f233` | `1216c0f233` | 5–9 |
| Merchandising | 2025-09-09 | `a2ef52f33b` | `a2ef52f33b` | 0–9 |
| Trading comparisons | 2025-09-09 | `a2ef52f33b` | `a2ef52f33b` | 0–9 |
| Published lookbooks | 2025-09-18 | `4e9d06583e` | `4e9d06583e` | 0–11 |
| Lookbook studio | 2025-09-18 | `4e9d06583e` | `4e9d06583e` | 0–11 |
| Change a reservation | 2025-09-18 | `ac635e1296` | `ac635e1296` | 0–11 |
| Translations | 2025-09-25 | `f0881a92a8` | `f0881a92a8` | 0–11 |
| Media library | 2025-10-09 | `fdacd60f8a` | `fdacd60f8a` | 0–11 |
| Provider receipts | 2026-02-19 | `e5ac30bddc` | `e5ac30bddc` | 0–11 |
| Notification choices | 2026-03-19 | `4faa889062` | `4faa889062` | 0–11 |
| Privacy requests | 2026-03-19 | `4faa889062` | `4faa889062` | 0–11 |
| Summer rail selector | 2026-06-12 | `4cb77a729f` | `262600fbe0` | 0 |
| Events in search | 2026-07-09 | `a154bc1f7e` | `a154bc1f7e` | 11 |
| Fit preferences | 2026-07-16 | `7fd5e07051` | `7fd5e07051` | 0–11 |
| Till reconciliation | 2026-09-17 | `8442688d46` | `8442688d46` | 0–11 |
| Shop directory and visits | 2026-10-01 | `b618605ab3` | `b618605ab3` | 0–4 |
| Counter of intake | 2026-10-08 | `d3ed30247f` | `7a083d2aed` | 0 |
| Shop system line operations | 2026-10-14 | `bba278624b` | `bba278624b` | 0 |
| Staff rota | 2026-10-15 | `6c73e70e39` | `6c73e70e39` | 0–11 |
| Additional trading measures | 2026-10-15 | `8ad69a34ac` | `8ad69a34ac` | 0 |
| Handover | 2026-10-20 | `6a37b00152` | `6a37b00152` | 0–9 |
| Account receipt returns | 2026-10-20 | `c6b2cb2401` | `c6b2cb2401` | 0 |
| Counter returns | 2026-10-21 | `b8987a31fe` | `b8987a31fe` | 0–9 |
| Counter gift cards | 2026-10-21 | `7ac7206354` | `7ac7206354` | 0–9 |
| Customer requests | 2026-10-22 | `938d3e9ca8` | `938d3e9ca8` | 0–11 |
| Shop credit | 2026-10-22 | `f20c67799a` | `f20c67799a` | 0–11 |
| Door check-in | 2026-10-22 | `fd428cae87` | `fd428cae87` | 0–11 |
| Audit archive | 2026-10-29 | `30ed1d3409` | `30ed1d3409` | 0–11 |
| Signed shop receipts | 2026-11-24 | `09c9f0832b` | `09c9f0832b` | 0 |

| Period-dated feature | Screen date | Route date | First screen | First route |
| --- | --- | --- | --- | --- |
| Morning queue | 2024-04-02 | 2024-04-02 | `f2918bc007` | `f2918bc007` |
| Hold rail | 2024-04-16 | 2024-04-16 | `62acbf46a8` | `62acbf46a8` |
| Pick list | 2024-04-16 | 2024-04-16 | `62acbf46a8` | `62acbf46a8` |
| End of day | 2024-04-16 | 2024-04-16 | `62acbf46a8` | `62acbf46a8` |
| Stock lookup | 2024-04-10 | 2024-04-10 | `8418e7b33e` | `8418e7b33e` |
| Customer lookup | 2024-04-12 | 2024-04-12 | `22c346e62f` | `22c346e62f` |
| Purchase history | 2024-06-18 | 2024-06-18 | `f6a0d43c73` | `f6a0d43c73` |
| System audit browser | 2026-02-19 | 2026-02-19 | `e5ac30bddc` | `e5ac30bddc` |

The accepted feature inventory ends after §10.10 row 13. Rows 14 onward were outside the earlier stopping point. The history check also covers the first appearance of carried sources or, for split seed files, their final full bytes. [Period dates and carried-source probes](../setup/m4b-evidence/history/history-windows.tsv)

## Shop openings

| Shop | Required | First name in code, data, tests or docs | Commit |
| --- | --- | --- | --- |
| Fort Greene pop-up | 2026-06-12 | 2026-06-12 | `262600fbe01b` |
| Fort Greene | 2026-10-01 | 2026-10-01 | `b618605ab34e` |
| Greenpoint | 2026-10-01 | 2026-10-01 | `b618605ab34e` |
| Williamsburg | 2026-11-02 | 2026-11-02 | `e28e07003965` |

Red Hook appears in the root. The summer selector and pop-up open on 12 June, and the pop-up becomes closed on 9 September. Fort Greene and Greenpoint open together on 1 October. Williamsburg appears with opening status on 2 November. The November book adds the full scheduled changes. [Shop record snapshots](../setup/m4b-evidence/history/shop-versions.json)

## Fresh-clone verification

The fresh checkout was created from the recorded candidate at `7f516cf823463600f395696ed4f0cb09200e9d19`. It had no remotes and used isolated PGlite, vendor and messaging stores. [Static results](../setup/m4b-evidence/base/static.json) · [Live results](../setup/m4b-evidence/base/live.json) · [Pre-neutral static results](../setup/m4b-evidence/fixed/static.json) · [Pre-neutral live results](../setup/m4b-evidence/fixed/live.json)

| Check | Fresh-clone result | Evidence |
| --- | --- | --- |
| Build, types and lint | All nine workspace builds and typechecks passed. Lint and Prettier passed. | [Build](../setup/m4b-evidence/base/build.log) · [Types](../setup/m4b-evidence/base/types.log) · [Lint](../setup/m4b-evidence/base/lint.log) |
| Vitest and controls | 219 tests passed. The separate clock-zone checks and Office table URL-history regressions passed. | [Vitest](../setup/m4b-evidence/base/tests.log) · [Page and history controls](../setup/m4b-evidence/base/history-controls.log) · [Clock tests](../setup/m4b-evidence/base/clock-west.log) |
| Browser journeys | 61 in development and 61 in the built app, followed by one persistence replay in each mode. The full Office suite includes the media and translation page-3 filter and back/forward cases. | [Development](../setup/m4b-evidence/base/journeys-final-dev/e2e.log) · [Built](../setup/m4b-evidence/base/journeys-final-built/e2e.log) |
| Parity and audits | 219 ledger rows, 275 tagged references and 53 photographs verified. All 17 audits, 15 control pairs and 16 edge cases passed. | [Ledger](../setup/m4b-evidence/base/ledger.log) · [References and images](../setup/m4b-evidence/base/references-and-images.log) · [Audits](../setup/m4b-evidence/base/audits.log) · [Controls](../setup/m4b-evidence/base/controls.log) |
| Persisted data | Seed resets and twice-opened upgrades passed. The edited profile and wishlist survived restart. Office draft, filter, import and crop checks passed. | [Reset](../setup/m4b-evidence/base/reset.log) · [Upgrade](../setup/m4b-evidence/base/upgrade.log) · [Office workflows](../setup/m4b-evidence/base/personal-final/office-topup.log) |
| Final language rule | 48 route patterns and 207 visits per language per mode, 828 visits in total. Each run covered all 80 products and 18 events. All 1,889 values for each language appeared in the shipped JavaScript. Only the allowed long-form help/journal bodies used the English fallback. Staff interfaces were exercised in English and customer messages in their recorded language. | [Route sweep](../setup/m4b-evidence/base/parity-7f516cf823-built/customer-locales.log) · [Dictionary](../setup/m4b-evidence/base/parity-7f516cf823-built/locale-bundle.log) · [Messages](../setup/m4b-evidence/base/parity-7f516cf823-built/message-copy.log) |
| Documentation | 276 playbook lines, 538 styling lines, 84 page guides, 18 decisions, 25 specs, 30 release notes, the carried analytics note and two design mockups. | [Inventory](../setup/m4b-evidence/history/docs.json) |
| Migration replay | 32 committed SQL files matched the recorded ledger on an empty database and on reopening. Seed-version rows were identical. | [Applied SQL and seed versions](../setup/m4b-evidence/migrations.json) |
| Seed and parity | Two complete regenerations matched 35 seed files. All 59 season checks passed. Seed report SHA-256 `68895da4035e667c73958565a92edaf2dc41ef11101a3254d8821dce888dda09` matches the original and edited runs. Parity outcomes match the preceding baseline with the pickup comment specified in product.md §10.12 F and the expected dictionary-size change. | [Seed report](../setup/m4b-evidence/base/seed_report.md) · [Season](../setup/m4b-evidence/base/seed-services/season.log) · [Before and after](../setup/m4b-evidence/parity-comparison.json) |
| Offline clean clones | Both copies installed from the local cache, built and started under the loopback-only network profile. Customer, Desk and Office dev sign-in succeeded on each, with separate cookies and stores. | [Both copies](../setup/m4b-evidence/offline/verification.log) · [First install/build](../setup/m4b-evidence/offline/install-0.log) · [Second install/build](../setup/m4b-evidence/offline/install-1.log) |

The first copy used web/desk/office/API/shop system/messaging ports 5173, 5174, 5175, 4000, 4100 and 4200. The simultaneous copy used 6280, 6281, 6282, 5280, 5281 and 5282. Both stacks stopped after the browser assertions.

During edited-tree verification the API watcher restarted and four development journeys lost the connection. A complete rerun on fresh stores passed, including its persistence replay. [Successful rerun](../setup/m4b-evidence/fixed/development-retry.log) · [First attempt](../setup/m4b-evidence/fixed/first-development-attempt)

On the fresh clone, the restart verifier twice timed out after the journal URL advanced while the visible page was still changing. The Builder browser check now waits for the current-page link and URL to agree before looking for the saved card. Against the same saved store, the card appeared on page 2 and the full restart group passed. [First timeout](../setup/m4b-evidence/base/first-office-restart/office-verify.log) · [Second timeout](../setup/m4b-evidence/base/first-office-restart/second-office-verify.log) · [Verified card and editors](../setup/m4b-evidence/base/personal-final/office-verify.log) · [Full restart group](../setup/m4b-evidence/base/personal-final-verify.log)

The seed comparison uses a newly generated report from the restored development tip as its control. Builder’s existing top-level seed report also contains handwritten material from earlier milestones. [Generated control](../setup/m4b-evidence/original-seed-report.md)

The recorded edited tree also passed a separate 32-migration replay, documentation inventory and two-copy offline launch. [Edited migrations](../setup/m4b-evidence/fixed/migrations.json) · [Edited documentation](../setup/m4b-evidence/fixed/docs.json) · [Edited offline sign-ins](../setup/m4b-evidence/fixed/offline/verification.log)

## Counts at the frozen base

| Workspace or path | Strict | Without both mocks | Raw |
| --- | --- | --- | --- |
| `apps/web` | 13,402 | 13,402 | 14,636 |
| `apps/desk` | 8,314 | 8,314 | 9,591 |
| `apps/office` | 6,245 | 6,245 | 6,856 |
| `packages/ui` | 2,803 | 2,803 | 3,110 |
| `packages/legacy-ui` | 409 | 409 | 530 |
| `packages/shared` | 2,331 | 2,331 | 2,700 |
| `server` | 13,059 | 13,059 | 16,329 |
| `shop-system` | 1,579 | 0 | 2,289 |
| `messaging` | 1,375 | 0 | 1,536 |
| `scripts` | 1,009 | 1,009 | 1,070 |
| `tests` | 0 | 0 | 3,293 |
| `(root)` | 0 | 0 | 15 |
| `total` | 50,526 | 47,572 | 61,955 |

[Count command and full output](../setup/m4b-evidence/base/count.log)

The general history scan also verified the two tagged reservation instants (ST-H7B3 collectedAt and ST-N2V7 preparedAt) and the original yearless time-format examples in the carried brand-guide row. It found no other protected instant or prohibited wording. [General history and protected-date scan](../setup/m4b-evidence/history/protected.log)

## Classified search

1,255 text versions, 104 binary versions and 299 commit messages. SVG path data counts were M2 1, M3 6, M4 3. All other hits appear below. [Full text, rationale, blob and commit](../setup/m4b-evidence/history/planning-search.tsv)

| Pattern | File or message | Line | First commit | Mark |
| --- | --- | --- | --- | --- |
| `line count` | `docs/pages/desk/today.md` | 7 | `f2918bc007` | product |
| `batch` | `docs/pages/desk/today.md` | 13 | `f2918bc007` | product |
| `track` | `packages/ui/src/collections.tsx` | 24 | `f2918bc007` | product |
| `track` | `packages/ui/src/collections.tsx` | 27 | `f2918bc007` | product |
| `track` | `packages/ui/src/collections.tsx` | 43 | `f2918bc007` | product |
| `track` | `packages/ui/src/collections.tsx` | 68 | `f2918bc007` | product |
| `batch` | `apps/web/src/i18n/en/merchandise.json` | 1095 | `a4995f9fd3` | product |
| `batch` | `server/jobs/customer-messages.ts` | 150 | `9888c9fb3e` | product |
| `batch` | `server/jobs/customer-messages.ts` | 153 | `9888c9fb3e` | product |
| `batch` | `server/jobs/customer-messages.ts` | 157 | `9888c9fb3e` | product |
| `line count` | `docs/pages/office/reports-reservations.md` | 5 | `e56601ed61` | product |
| `Track` | `<message>` | 1 | `faed7eaf0d` | product |
| `Batch` | `packages/shared/contracts/translation.ts` | 20 | `f0881a92a8` | product |
| `Batch` | `server/db/queries/translation-work.ts` | 6 | `f0881a92a8` | product |
| `Batch` | `server/db/queries/translation-work.ts` | 225 | `f0881a92a8` | product |
| `batch` | `server/jobs/customer-messages.ts` | 162 | `4faa889062` | product |
| `batch` | `server/jobs/customer-messages.ts` | 165 | `4faa889062` | product |
| `batch` | `server/jobs/customer-messages.ts` | 169 | `4faa889062` | product |
| `phase` | `apps/desk/src/features/returns/Returns.tsx` | 195 | `b8987a31fe` | product |
| `Phase` | `apps/desk/src/features/returns/Returns.tsx` | 195 | `b8987a31fe` | product |
| `Phase` | `apps/desk/src/features/returns/Returns.tsx` | 249 | `b8987a31fe` | product |
| `Phase` | `apps/desk/src/features/returns/Returns.tsx` | 250 | `b8987a31fe` | product |
| `phase` | `apps/desk/src/features/returns/Returns.tsx` | 322 | `b8987a31fe` | product |
| `phase` | `apps/desk/src/features/returns/Returns.tsx` | 325 | `b8987a31fe` | product |
| `Phase` | `apps/desk/src/features/returns/Returns.tsx` | 328 | `b8987a31fe` | product |
| `phase` | `apps/desk/src/features/returns/Returns.tsx` | 329 | `b8987a31fe` | product |
| `Phase` | `apps/desk/src/features/returns/Returns.tsx` | 329 | `b8987a31fe` | product |
| `phase` | `apps/desk/src/features/returns/Returns.tsx` | 356 | `b8987a31fe` | product |
| `Phase` | `apps/desk/src/features/returns/Returns.tsx` | 359 | `b8987a31fe` | product |
| `phase` | `apps/desk/src/features/returns/Returns.tsx` | 366 | `b8987a31fe` | product |
| `phase` | `apps/desk/src/features/returns/Returns.tsx` | 428 | `b8987a31fe` | product |
| `phase` | `apps/desk/src/features/returns/Returns.tsx` | 499 | `b8987a31fe` | product |
| `phase` | `apps/desk/src/features/returns/Returns.tsx` | 526 | `b8987a31fe` | product |
| `phase` | `apps/desk/src/features/returns/Returns.tsx` | 527 | `b8987a31fe` | product |
| `phase` | `apps/desk/src/features/returns/Returns.tsx` | 531 | `b8987a31fe` | product |
| `phase` | `apps/desk/src/features/returns/Returns.tsx` | 533 | `b8987a31fe` | product |
| `batch` | `server/db/queries/office-historical-mail.ts` | 79 | `8dd9093a51` | product |
| `batch` | `server/db/queries/office-historical-mail.ts` | 92 | `8dd9093a51` | product |
| `depth` | `server/db/seed/hem-tickets.json` | 94 | `8dd9093a51` | product |
| `depth` | `server/db/seed/hem-tickets.json` | 337 | `8dd9093a51` | product |
| `depth` | `server/db/seed/hem-tickets.json` | 580 | `8dd9093a51` | product |
| `depth` | `server/db/seed/hem-tickets.json` | 823 | `8dd9093a51` | product |
| `depth` | `server/db/seed/hem-tickets.json` | 1066 | `8dd9093a51` | product |
| `padding` | `docs/engineering/STYLING.md` | 76 | `6b1f51c09a` | product |
| `padding` | `docs/engineering/STYLING.md` | 111 | `6b1f51c09a` | product |
| `padding` | `docs/engineering/STYLING.md` | 125 | `6b1f51c09a` | product |
| `padding` | `docs/engineering/STYLING.md` | 161 | `6b1f51c09a` | product |
| `padding` | `docs/engineering/STYLING.md` | 184 | `6b1f51c09a` | product |
| `padding` | `docs/engineering/STYLING.md` | 219 | `6b1f51c09a` | product |
| `padding` | `docs/engineering/STYLING.md` | 265 | `6b1f51c09a` | product |
| `padding` | `docs/engineering/STYLING.md` | 270 | `6b1f51c09a` | product |
| `padding` | `docs/engineering/STYLING.md` | 312 | `6b1f51c09a` | product |
| `padding` | `docs/engineering/STYLING.md` | 340 | `6b1f51c09a` | product |
| `padding` | `docs/engineering/STYLING.md` | 420 | `6b1f51c09a` | product |
| `padding` | `docs/engineering/STYLING.md` | 451 | `6b1f51c09a` | product |
| `padding` | `docs/engineering/STYLING.md` | 460 | `6b1f51c09a` | product |
| `padding` | `docs/engineering/STYLING.md` | 532 | `6b1f51c09a` | product |
| `Batch` | `shop-system/webhooks.ts` | 16 | `09c9f0832b` | product |
| `Batch` | `shop-system/webhooks.ts` | 32 | `09c9f0832b` | product |

## File and line inventory

The ranges below span the first and last changed line for each file in that part. The linked hunk lists give each individual range, including insertions, deletions and renames. A dash means there are no lines on that side.

### A. Names

[Every exact range](../setup/m4b-evidence/edits/edits-A.tsv)

| Path at the edited tip, or prior path if removed | Change | Before | After |
| --- | --- | --- | --- |
| `docs/engineering/PLAYBOOK.md` | M | 159–816 | 78–270 |
| `docs/specs/2025-04-24-brand-directory.md` | D | 1–5 | — |
| `scripts/audit-counter-history.ts` | M | 173–174 | 168–169 |
| `server/db/queries/copy-sources.ts` | M | 11 | 11 |
| `server/main.ts` | M | 5–15 | 5–15 |
| `server/routes/desk/operations.test.ts` | M | 10–87 | 10–87 |
| `server/routes/desk/operations.ts` | M | 83 | 83–87 |
| `server/routes/desk/today.test.ts` | M | 5–215 | 5–214 |
| `server/routes/platform.ts` ← `server/routes/foundation.ts` | R088 | 2–34 | 2–38 |
| `server/routes/sessions.test.ts` | M | 4–23 | 4–23 |
| `server/routes/web/customer-services.ts` ← `server/routes/web/batch2.ts` | R094 | 10 | 10 |
| `tests/e2e/account-fit-preferences.spec.ts` ← `tests/e2e/web-batch2-fit.spec.ts` | R097 | 14 | 14 |
| `tests/e2e/account-receipts-and-gift-cards.spec.ts` ← `tests/e2e/web-batch2-customer.spec.ts` | R096 | 6–121 | 6–114 |
| `tests/e2e/customer-reservation-changes.spec.ts` ← `tests/e2e/web-batch2-reservation.spec.ts` | R095 | 8–122 | 8–64 |
| `tests/e2e/desk-queue-actions.spec.ts` ← `tests/e2e/desk-depth.spec.ts` | R085 | 10–82 | 10–83 |
| `tests/e2e/desk-receiving-and-till.spec.ts` ← `tests/e2e/desk-batch2.spec.ts` | R079 | 6–168 | 6–155 |
| `tests/e2e/office-trading-and-studio.spec.ts` ← `tests/e2e/office-batch-two.spec.ts` | R100 | — | — |
| `tests/e2e/shop-programme-and-letters.spec.ts` ← `tests/e2e/web-batch2-editorial.spec.ts` | R096 | 39–41 | 39 |
| `tests/e2e/shop-selection.spec.ts` ← `tests/e2e/foundation.spec.ts` | R092 | 11–76 | 11–73 |
| `tests/e2e/storefront-shopping.spec.ts` ← `tests/e2e/web-depth.spec.ts` | R098 | 78–326 | 78–328 |

### B. Page guides

[Every exact range](../setup/m4b-evidence/edits/edits-B.tsv)

| Path at the edited tip, or prior path if removed | Change | Before | After |
| --- | --- | --- | --- |
| `docs/pages/desk/counts.md` | M | 7 | 7 |
| `docs/pages/desk/customer-requests.md` | M | 1–11 | 1–7 |
| `docs/pages/desk/customer.md` | M | 5–15 | 5–11 |
| `docs/pages/desk/customers.md` | M | 3–15 | 3–11 |
| `docs/pages/desk/day.md` | M | 3–12 | 3–15 |
| `docs/pages/desk/deliveries.md` | M | 7–11 | 7–10 |
| `docs/pages/desk/events.md` | M | 7–10 | 7–10 |
| `docs/pages/desk/gift-cards.md` | M | 7 | 7 |
| `docs/pages/desk/hold-slip.md` | M | 5–11 | 5–11 |
| `docs/pages/desk/issues.md` | M | 5–10 | 5–11 |
| `docs/pages/desk/picklist.md` | M | 3–13 | 3–11 |
| `docs/pages/desk/rail.md` | M | 3–17 | 3–17 |
| `docs/pages/desk/reservation.md` | M | 5–19 | 5–21 |
| `docs/pages/desk/returns.md` | M | 9 | 9 |
| `docs/pages/desk/sign-in.md` | M | 5–9 | 5–9 |
| `docs/pages/desk/stock.md` | M | 3–15 | 3–12 |
| `docs/pages/desk/today.md` | M | 5–21 | 5–21 |
| `docs/pages/office/audit-retention.md` | M | 3–7 | 3–5 |
| `docs/pages/office/brands.md` | M | 5 | 5 |
| `docs/pages/office/collection.md` | M | 5 | 5 |
| `docs/pages/office/customers.md` | M | 5 | 5 |
| `docs/pages/office/entry.md` | M | 3–5 | 3–5 |
| `docs/pages/office/event-attendance.md` | M | 3 | 3 |
| `docs/pages/office/images.md` | D | 1–5 | — |
| `docs/pages/office/journal-post.md` | M | 5 | 5 |
| `docs/pages/office/lookbook-studio.md` | M | 3–11 | 3–5 |
| `docs/pages/office/media-library.md` | M | 3–7 | 3–5 |
| `docs/pages/office/message-preview.md` | M | 3–5 | 3 |
| `docs/pages/office/product.md` | M | 3 | 3 |
| `docs/pages/office/reports-collections.md` | M | 5 | 5 |
| `docs/pages/office/reports-reservations.md` | M | 5–9 | 5–9 |
| `docs/pages/office/reservation-reconciliation.md` | M | 3–7 | 3–5 |
| `docs/pages/office/send-log.md` | M | 3–5 | 3 |
| `docs/pages/office/sizes.md` | M | 5 | 5 |
| `docs/pages/office/staff-member.md` | M | 5 | 5 |
| `docs/pages/office/staff-rota.md` | M | 3 | 3 |
| `docs/pages/office/trading-reports.md` | M | 5 | 5 |
| `docs/pages/office/translation-workbench.md` | M | 3–7 | 3–5 |
| `docs/pages/office/variants.md` | M | 5 | 5 |
| `docs/pages/ui/work-controls.md` | M | 5–57 | 5–57 |
| `docs/pages/web/account.md` | M | 3–23 | 3–25 |
| `docs/pages/web/brand-directory.md` | M | 3–7 | 3–5 |
| `docs/pages/web/company.md` | M | 5 | 5–7 |
| `docs/pages/web/editorial-navigation.md` | D | 1–7 | — |
| `docs/pages/web/events-calendar.md` | M | 3–7 | 3–5 |
| `docs/pages/web/events.md` | M | 5 | 5–7 |
| `docs/pages/web/gift-cards.md` | M | 5 | 5 |
| `docs/pages/web/home.md` | M | 3–5 | 3–5 |
| `docs/pages/web/journal.md` | A | — | 1–9 |
| `docs/pages/web/legacy-account-kit.md` | M | 5–7 | 5–7 |
| `docs/pages/web/listings.md` | M | 5 | 5–7 |
| `docs/pages/web/lookbooks.md` | M | 3–11 | 3–5 |
| `docs/pages/web/newsletter-archive.md` | M | 3–7 | 3–5 |
| `docs/pages/web/past-events.md` | M | 3–9 | 5–7 |
| `docs/pages/web/product.md` | M | 3–5 | 3–7 |
| `docs/pages/web/public.md` | M | 1–13 | 1–5 |
| `docs/pages/web/purchase-receipt.md` | M | 5 | 5 |
| `docs/pages/web/reservation-change.md` | M | 3 | 3 |
| `docs/pages/web/reservation-lookup.md` | M | 5 | 5 |
| `docs/pages/web/search-events.md` | M | 3–9 | 3–7 |
| `docs/pages/web/search.md` | M | 11 | 11 |
| `docs/pages/web/shop-visits.md` | M | 3–5 | 3–5 |
| `docs/pages/web/sign-in.md` | M | 5 | 5–7 |
| `docs/pages/web/size-guide.md` | M | 3–7 | 3–5 |
| `docs/pages/web/store-credit.md` | M | 1–9 | 1–7 |
| `docs/pages/web/storefront-interactions.md` | D | 1–25 | — |

### C. Specs and releases

[Every exact range](../setup/m4b-evidence/edits/edits-C.tsv)

| Path at the edited tip, or prior path if removed | Change | Before | After |
| --- | --- | --- | --- |
| `.env.example` | M | — | 13–15 |
| `README.md` | M | 114 | 114 |
| `docs/releases/2024-05-02-first-shop-letter.md` | M | 3 | 3 |
| `docs/releases/2024-07-02-rail-and-bag-slips.md` ← `docs/releases/2024-04-23-rail-and-bag-slips.md` | R094 | 3 | 3 |
| `docs/releases/2025-04-24-brand-directory.md` | M | 3 | 3 |
| `docs/releases/2025-06-12-newsletter-archive.md` | M | 3 | 3 |
| `docs/releases/2025-06-19-studio-and-guest-lists.md` | M | 3 | 3 |
| `docs/releases/2025-07-10-events-calendar.md` | M | 3 | 3 |
| `docs/releases/2025-08-07-size-guide.md` | M | 3 | 3 |
| `docs/releases/2025-08-21-weekly-wishlist-digest.md` | M | 5 | 5 |
| `docs/releases/2025-09-06-past-events.md` | M | 3 | 3 |
| `docs/releases/2025-09-18-lookbook-studio.md` | M | 3 | 3 |
| `docs/releases/2025-09-18-lookbooks.md` | M | 3 | 3 |
| `docs/releases/2025-09-25-translation-workbench.md` | M | 3 | 3 |
| `docs/releases/2025-10-09-media-library.md` | M | 3 | 3 |
| `docs/releases/2026-07-09-search-events.md` | M | 3 | 3 |
| `docs/releases/2026-09-17-reservation-reconciliation.md` | M | 3 | 3 |
| `docs/releases/2026-10-06-hem-intake.md` | D | 1–5 | — |
| `docs/releases/2026-10-08-hem-intake.md` | A | — | 1–5 |
| `docs/releases/2026-10-14-desk-api.md` | D | 1–7 | — |
| `docs/releases/2026-10-15-office-operations.md` | M | 3–5 | 3–5 |
| `docs/releases/2026-10-20-counter-handover.md` | M | 5 | 5 |
| `docs/releases/2026-10-21-counter-returns-and-gift-cards.md` | M | 5 | 5 |
| `docs/releases/2026-10-22-customer-requests.md` | M | 3 | 3 |
| `docs/releases/2026-10-22-store-credit.md` | M | 1–3 | 1–3 |
| `docs/releases/2026-10-29-audit-retention.md` | M | 3–5 | 3–5 |
| `docs/releases/2026-11-24-shop-webhook-receipts.md` | M | 5–13 | 5–7 |
| `docs/specs/2024-04-18-shop-letter.md` ← `docs/specs/2024-05-01-shop-letter.md` | R087 | 3 | 3 |
| `docs/specs/2025-03-03-receiving-in-the-back-room.md` ← `docs/specs/2025-03-10-receiving-in-the-back-room.md` | R087 | 3–7 | 3 |
| `docs/specs/2025-04-10-brand-directory.md` | A | — | 1–5 |
| `docs/specs/2025-04-24-brand-directory.md` | D | 1–5 | — |
| `docs/specs/2025-05-12-online-gift-card-balance.md` | M | 5 | 5–7 |
| `docs/specs/2025-05-29-guest-list.md` ← `docs/specs/2025-04-08-guest-list.md` | R054 | 3–5 | 3–5 |
| `docs/specs/2025-05-29-newsletter-archive.md` | A | — | 1–5 |
| `docs/specs/2025-06-10-editing-and-publishing.md` | M | 3 | 3 |
| `docs/specs/2025-06-12-newsletter-archive.md` | D | 1–5 | — |
| `docs/specs/2025-06-26-events-calendar.md` ← `docs/specs/2025-07-10-events-calendar.md` | R067 | 3–5 | 3–5 |
| `docs/specs/2025-07-24-size-guide.md` ← `docs/specs/2025-08-07-size-guide.md` | R084 | 3 | 3 |
| `docs/specs/2025-08-22-past-events.md` | A | — | 1–5 |
| `docs/specs/2025-09-03-lookbook-studio.md` | A | — | 1–5 |
| `docs/specs/2025-09-05-lookbooks.md` | A | — | 1–5 |
| `docs/specs/2025-09-06-past-events.md` | D | 1–5 | — |
| `docs/specs/2025-09-09-merchandising-reports.md` | M | 3–7 | 3–9 |
| `docs/specs/2025-09-11-translation-workbench.md` | A | — | 1–5 |
| `docs/specs/2025-09-18-lookbook-studio.md` | D | 1–5 | — |
| `docs/specs/2025-09-18-lookbooks.md` | D | 1–5 | — |
| `docs/specs/2025-09-25-translation-workbench.md` | D | 1–5 | — |
| `docs/specs/2025-09-26-media-library.md` | A | — | 1–5 |
| `docs/specs/2025-10-09-media-library.md` | D | 1–5 | — |
| `docs/specs/2026-02-19-delivery-trail.md` | M | 1–3 | 1–3 |
| `docs/specs/2026-06-12-pop-up-store-switcher.md` | M | 11 | 11 |
| `docs/specs/2026-06-25-search-events.md` | A | — | 1–5 |
| `docs/specs/2026-07-09-search-events.md` | D | 1–5 | — |
| `docs/specs/2026-09-03-reservation-reconciliation.md` | A | — | 1–5 |
| `docs/specs/2026-09-17-reservation-reconciliation.md` | D | 1–5 | — |
| `docs/specs/2026-10-05-rota.md` | M | 3 | 3 |
| `docs/specs/2026-10-08-customer-requests.md` | A | — | 1–5 |
| `docs/specs/2026-10-09-store-credit.md` | A | — | 1–5 |
| `docs/specs/2026-10-15-audit-retention.md` | A | — | 1–5 |
| `docs/specs/2026-10-22-customer-requests.md` | D | 1–5 | — |
| `docs/specs/2026-10-22-store-credit.md` | D | 1–5 | — |
| `docs/specs/2026-10-29-audit-retention.md` | D | 1–5 | — |

### D. Engineering and team documents

[Every exact range](../setup/m4b-evidence/edits/edits-D.tsv)

| Path at the edited tip, or prior path if removed | Change | Before | After |
| --- | --- | --- | --- |
| `README.md` | M | 3–114 | 3–114 |
| `docs/README.md` | M | 3–39 | 3–35 |
| `docs/analytics/2026-11-desk-usage.md` | D | 1–13 | — |
| `docs/decisions/0010-keep-the-three-applications-in-one-workspace.md` | A | — | 1–17 |
| `docs/decisions/0010-workspace-packages.md` | D | 1–18 | — |
| `docs/decisions/0011-local-shop-clock.md` | D | 1–18 | — |
| `docs/decisions/0011-pass-the-shop-clock-with-a-request.md` | A | — | 1–17 |
| `docs/decisions/0012-local-database.md` | D | 1–18 | — |
| `docs/decisions/0012-run-the-embedded-database-on-workstations.md` | A | — | 1–17 |
| `docs/decisions/0013-dated-vendor-reads.md` | D | 1–17 | — |
| `docs/decisions/0013-keep-inventory-movements-in-the-shop-system.md` | A | — | 1–17 |
| `docs/decisions/0014-keep-customer-language-with-the-transaction.md` | A | — | 1–17 |
| `docs/decisions/0014-locale-ownership.md` | D | 1–19 | — |
| `docs/decisions/0015-dated-search-export.md` | D | 1–17 | — |
| `docs/decisions/0015-index-the-imported-export.md` | A | — | 1–17 |
| `docs/decisions/0016-keep-a-dated-edition-when-publishing.md` | A | — | 1–17 |
| `docs/decisions/0016-versioned-studio.md` | D | 1–17 | — |
| `docs/decisions/0017-provider-receipts.md` | D | 1–17 | — |
| `docs/decisions/0017-record-delivery-separately-from-a-send-request.md` | A | — | 1–17 |
| `docs/decisions/0018-carry-the-counter-shop-in-the-staff-session.md` | A | — | 1–17 |
| `docs/decisions/0018-staff-shop-sessions.md` | D | 1–17 | — |
| `docs/engineering/PLAYBOOK.md` | M | 3–835 | 3–276 |
| `docs/engineering/STYLING.md` | M | 3–602 | 5–538 |
| `docs/ops/2026-10-fort-greene-opening.md` | M | 1 | 1 |
| `docs/ops/2026-10-tailor-round.md` | M | 3 | 3 |
| `docs/ops/2026-10-weekly-rota.md` | M | 3–10 | 3–7 |
| `docs/shop-system.md` | M | 29–49 | 29–49 |
| `docs/slack/2026-11-shop-floor.md` | M | 29–49 | 29–53 |
| `docs/support/2026-10-18-hold-slip-hours.md` | M | 1–5 | 1–5 |
| `docs/support/2026-11-20-wishlist-digest.md` | M | 5 | 5 |
| `docs/support/counter-notes-2026-10-11.md` | M | 3–35 | 3–35 |

### E. Tests

[Every exact range](../setup/m4b-evidence/edits/edits-E.tsv)

| Path at the edited tip, or prior path if removed | Change | Before | After |
| --- | --- | --- | --- |
| `apps/desk/src/DeskApp.test.tsx` | M | 9–92 | 9–91 |
| `apps/desk/src/DeskPages.test.tsx` | M | 42–215 | 42–207 |
| `apps/desk/src/features/today/queue.test.ts` | M | 41–79 | 41–78 |
| `apps/office/src/features/work/OfficePages.test.tsx` | M | 393 | 393 |
| `apps/web/src/features/account/StoreCredit.test.tsx` | M | 49 | 49 |
| `apps/web/src/features/catalog/storefront.test.tsx` | M | 180 | 180 |
| `apps/web/src/features/public/EventArchive.test.tsx` | M | 17 | 17 |
| `apps/web/src/shop/reservation-attempt.test.ts` | M | 13 | 13 |
| `packages/shared/contracts/customer-reservation.test.ts` | M | 38–74 | 38–74 |
| `packages/ui/src/work.test.tsx` | M | 189 | 189 |
| `scripts/audit-history.test.ts` | M | 13 | 13 |
| `server/db/queries/customer-requests.test.ts` | M | 12–34 | 12–34 |
| `server/db/queries/hems.test.ts` | M | 37–58 | 37–56 |
| `server/jobs/customer-messages.test.ts` | M | 16–134 | 16–124 |
| `server/notifications/digest.test.ts` | M | 5–26 | 5–26 |
| `server/notifications/index.test.ts` | M | 25–39 | 25–39 |
| `server/routes/desk/operations.test.ts` | M | 10–144 | 10–138 |
| `server/routes/desk/today.test.ts` | M | 5–215 | 5–214 |
| `server/routes/sessions.test.ts` | M | 4–23 | 4–23 |
| `server/routes/web/account.test.ts` | M | 176 | 176 |
| `server/routes/web/catalog.test.ts` | M | 74–186 | 74–186 |
| `tests/e2e/account-fit-preferences.spec.ts` ← `tests/e2e/web-batch2-fit.spec.ts` | R097 | 14 | 14 |
| `tests/e2e/account-receipts-and-gift-cards.spec.ts` ← `tests/e2e/web-batch2-customer.spec.ts` | R096 | 6–121 | 6–114 |
| `tests/e2e/account.spec.ts` | M | 3–146 | 70–125 |
| `tests/e2e/customer-reservation-changes.spec.ts` ← `tests/e2e/web-batch2-reservation.spec.ts` | R095 | 8–122 | 8–64 |
| `tests/e2e/desk-operations.spec.ts` | M | 14–178 | 14–66 |
| `tests/e2e/desk-queue-actions.spec.ts` ← `tests/e2e/desk-depth.spec.ts` | R085 | 10–82 | 10–83 |
| `tests/e2e/desk-receiving-and-till.spec.ts` ← `tests/e2e/desk-batch2.spec.ts` | R079 | 6–168 | 6–155 |
| `tests/e2e/hem-workflow.spec.ts` | M | 8–66 | 8–66 |
| `tests/e2e/office-catalog-content.spec.ts` | M | 79–83 | 79 |
| `tests/e2e/office-messages.spec.ts` | M | 25–31 | 25–32 |
| `tests/e2e/office-trading-and-studio.spec.ts` ← `tests/e2e/office-batch-two.spec.ts` | R100 | — | — |
| `tests/e2e/pickup.spec.ts` | M | 135–143 | 135–143 |
| `tests/e2e/shop-programme-and-letters.spec.ts` ← `tests/e2e/web-batch2-editorial.spec.ts` | R096 | 39–41 | 39 |
| `tests/e2e/shop-selection.spec.ts` ← `tests/e2e/foundation.spec.ts` | R092 | 11–76 | 11–73 |
| `tests/e2e/storefront-shopping.spec.ts` ← `tests/e2e/web-depth.spec.ts` | R098 | 78–326 | 78–328 |

### F. Code and comments

[Every exact range](../setup/m4b-evidence/edits/edits-F.tsv)

| Path at the edited tip, or prior path if removed | Change | Before | After |
| --- | --- | --- | --- |
| `apps/desk/src/features/stock/StockPage.tsx` | M | 77 | 77 |
| `apps/desk/src/features/today/TodayPage.tsx` | M | 371 | 371 |
| `apps/web/src/features/account/Account.tsx` | M | 73–112 | 73–112 |
| `apps/web/src/features/account/PurchaseDetail.tsx` | M | 158 | 158–165 |
| `apps/web/src/features/product/ProductPage.tsx` | M | 35–42 | 35–42 |
| `apps/web/src/layout/SearchBox.tsx` | M | 107 | 107 |
| `apps/web/src/layout/layout.css` | M | 207–214 | — |
| `apps/web/src/shop/cart.ts` | M | 24 | 24 |
| `apps/web/src/shop/index.ts` | M | 34 | 34 |
| `apps/web/src/shop/reservation-attempt.ts` | M | 26–63 | 26–63 |
| `packages/shared/pickup.ts` | M | 3 | 3 |
| `packages/shared/types.ts` | M | 1 | 1 |
| `scripts/audit-counter-history.ts` | M | 17–228 | 17–231 |
| `server/db/queries/hems.ts` | M | 10–222 | 220 |
| `server/jobs/customer-messages.ts` | M | 53 | 53 |
| `server/notifications/index.ts` | M | 1–2 | 1 |

### G. Generated seed

[Every exact range](../setup/m4b-evidence/edits/edits-G.tsv)

| Path at the edited tip, or prior path if removed | Change | Before | After |
| --- | --- | --- | --- |
| `messaging/seed/history.json` | M | 3–148728 | 3–148728 |
| `scripts/audit-counter-history.ts` | M | 227–228 | 230–231 |
| `server/db/index.ts` | M | 103 | 103 |
| `server/db/seed/autumn-customers.json` | D | 1–2198 | — |
| `server/db/seed/counter-issues.json` | M | 6–384 | 6–384 |
| `server/db/seed/customers-2024-26.json` | A | — | 1–2198 |
| `server/db/seed/hem-tickets.json` | M | 6–1071 | 6–1071 |
| `server/db/seed/office-deliveries.json` | M | 333–73188 | 333–73188 |
| `server/db/seed/office-subscribers.json` | M | 3–2192 | 3–2192 |
| `shop-system/seed.ts` | M | 55–115 | 55–112 |
| `shop-system/seed/alerts.json` | M | 24–537 | 24–537 |
| `shop-system/seed/digest-movements.json` | D | 1–978 | — |
| `shop-system/seed/movements-2025-26.json` ← `shop-system/seed/counter-movements.json` | R068 | 3–5007 | 3–5983 |
| `shop-system/seed/movements-2026-q4.json` ← `shop-system/seed/autumn-movements.json` | R100 | — | — |
| `shop-system/seed/purchases-2026-oct-nov.json` ← `shop-system/seed/hem-purchases.json` | R100 | — | — |
| `shop-system/seed/purchases.json` | M | 89–11191 | 89–11191 |
| `shop-system/seed/receipts-2026-q4.json` ← `shop-system/seed/counter-purchases.json` | R082 | 4–863 | 4–863 |
| `shop-system/seed/reservations-2026-q4.json` ← `shop-system/seed/autumn-reservations.json` | R088 | 41–3776 | 41–3776 |
| `shop-system/seed/retail.json` | M | 9–7229 | 9–7229 |
| `shop-system/seed/stock-2026-11.json` ← `shop-system/seed/autumn-stock.json` | R100 | — | — |

### H. Interface copy

[Every exact range](../setup/m4b-evidence/edits/edits-H.tsv)

| Path at the edited tip, or prior path if removed | Change | Before | After |
| --- | --- | --- | --- |
| `.env.example` | M | 11 | 11–15 |
| `apps/desk/src/features/returns/Returns.tsx` | M | 34–600 | 34–600 |
| `apps/desk/src/features/today/TodayPage.tsx` | M | 281 | 281 |
| `apps/office/src/features/catalog/pages.tsx` | M | 229 | 229 |
| `apps/office/src/features/reports/Reconciliation.tsx` | M | 76–101 | 76–101 |
| `apps/web/src/i18n/en/account.json` | M | 153–161 | 153–161 |
| `apps/web/src/i18n/en/catalog.json` | M | 79 | 79 |
| `apps/web/src/i18n/en/giftCards.json` | M | 19 | 19 |
| `apps/web/src/i18n/en/lookup.json` | M | 28 | 28 |
| `apps/web/src/i18n/en/product.json` | M | 82 | 82 |
| `apps/web/src/i18n/en/receipt.json` | M | 15–20 | 15 |
| `apps/web/src/i18n/es/account.json` | M | 20–89 | 20–89 |
| `apps/web/src/i18n/es/lookup.json` | M | 28 | 28 |
| `apps/web/src/i18n/es/notifications.json` | M | 54 | 54 |
| `apps/web/src/i18n/es/product.json` | M | 69–72 | 69–72 |
| `apps/web/src/i18n/es/public.json` | M | 175–245 | 175–245 |
| `apps/web/src/i18n/es/receipt.json` | M | 15–20 | 15 |
| `apps/web/src/i18n/es/shell.json` | M | 45 | 45 |
| `server/notifications/digest.ts` | M | 70 | 70 |
| `server/routes/web/account-sign-in.ts` | M | 44–54 | 44–46 |
| `shop-system/retail.ts` | M | 295 | 295 |
