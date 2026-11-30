# M4c last replay

## Edited tree

Note 17 resolves the receipt fixture, spec name and two scheduled dates. The commit directly above `3807c095619bd9ed5f17ec5e87fd3d729c52ad72` is `19b93f5a86a25a6612d3f24c528ad2ce60781f2e`. Its tree is `25c4735a89cbb158f80bebb3eba2fdd5acf873a3`. The earlier README inbox link is present. The receipt changed on line 38 and the January filter on line 202 is intact. The spec rename preserved every byte. The generator changed line 59 of the lookbook book and line 4088 of the subscribers book.

[New bundle](../setup/pre-replay-m4c-2.bundle) · [SHA-256 ed1196f8f1c592369d48fab4044b75f0c43bfcc26f19d46282b845a79a849417](../setup/m4c-evidence/second-edited/bundle.sha256) · [Checksums of the three earlier bundles](../setup/m4c-evidence/second-edited/earlier-bundles.sha256)

The complete original-to-edited hunk inventories give both filenames and line numbers. [Part A](../setup/m4c-evidence/second-edits/part-A.tsv) · [Part B](../setup/m4c-evidence/second-edits/part-B.tsv) · [Part C](../setup/m4c-evidence/second-edits/part-C.tsv) · [Part D](../setup/m4c-evidence/second-edits/part-D.tsv) · [Part E](../setup/m4c-evidence/second-edits/part-E.tsv) · [Part F](../setup/m4c-evidence/second-edits/part-F.tsv)

| Edited-tree check | Result |
|---|---|
| Build, types, lint and 17 audits | Passed. All 219 unit tests passed across 59 test files. [Static checks](../setup/m4c-evidence/second-edited/static.json) |
| Seed reproduction | Two independent builds matched all 34 seed files byte for byte. [Generator log](../setup/m4c-evidence/second-edited/checks/reproduction.log) |
| Seed state | All nine comparisons matched at each of the four clocks. All 679 movements preserved their order against 281 read instants and the daily cutoffs. [State checks](../setup/m4c-evidence/second-edited/states.log) |
| Season, seed report and parity | 59/59 season checks passed. Seed report SHA-256 is `68895da4035e667c73958565a92edaf2dc41ef11101a3254d8821dce888dda09`. Fifteen dev and built parity results and five audit comparisons matched M4b. [Comparison](../setup/m4c-evidence/second-edited/parity-comparison.json) |
| Browser journeys | 61/61 in development and 61/61 in the built platform. Both repeat and restart checks passed. [Live checks](../setup/m4c-evidence/second-edited/live.json) |
| Language | Both modes checked 48 route patterns, 207 browser visits per language and the production translation bundle. [Language sweep](../setup/m4c-evidence/second-edited/parity/built-customer-locales.log) |
| Docs and migrations | 127 playbook lines, 538 styling lines, 84 page guides, 18 decisions, 25 specs and 30 release notes. All 32 migrations replayed and reopening preserved both ledgers. [Docs](../setup/m4c-evidence/second-docs/docs.json) · [Migrations](../setup/m4c-evidence/second-edited/migrations.json) |
| Offline clones and overridden ports | Both clones installed, built and served all six services offline. Sign-in succeeded in all three apps on each clone and all six cross-copy session checks returned 401. [Offline log](../setup/m4c-evidence/second-edited/offline.log) |
| Measurement | 50,508 strict, 47,556 excluding mocks, 61,926 raw. [Per-workspace figures](../setup/m4c-evidence/second-edited/count.log) |
| Edited-tree scans | The tip has 50 marked product wording hits and ten SVG path tokens. Only the three carried lease ends exceed the 60-day horizon on 25 November. [Language hits](../setup/m4c-evidence/second-language/planning-search.tsv) · [Date hits](../setup/m4c-evidence/second-edited/dates.tsv) |

The pickup-comment attribution in M4b_report.md and build_decisions.md now cites product.md §10.12 F.

## Frozen base

The installed `main` is `0499b5670724ad32871a3dee509087aa0b7c3b3f`. Its tree is `25c4735a89cbb158f80bebb3eba2fdd5acf873a3`, identical to the second edited tip. Two independent runs of the history builder produced the same commit sequence. [Determinism check](../setup/m4c-evidence/determinism.txt) · [Base pointer](../setup/base_commit.txt) · [All 234 existing runtime files preserved](../setup/m4c-evidence/installed-data.json)

The history contains 330 commits from 2024-02-05 through 2026-11-25. Dates and times are New York local time.

| Identity | Author commits | Committer commits |
| --- | --- | --- |
| Theo Marsh | 105 | 105 |
| Sofie Thorne | 123 | 123 |
| Studio Kvist | 32 | 32 |
| Oskar Lund | 70 | 70 |

| Distribution | Result |
|---|---|
| Commits by hour | 08h 2, 09h 40, 10h 29, 11h 43, 12h 2, 13h 42, 14h 23, 15h 38, 16h 34, 17h 35, 18h 41, 19h 1 |
| Commits by weekday | Mon 82, Tue 67, Wed 37, Thu 82, Fri 54, Sat 5, Sun 3 |
| Most frequent three-word openings | “the shop letter” (2), “the letter archive” (2), “weekly wishlist digest” (2), “notes from past” (2), “compare trading periods” (2), “catalog media library” (2), “finding events from” (2) |

## History checks

| Check | Result | Evidence |
| --- | --- | --- |
| Tree and identities | Passed. Author and committer agree on every commit. No time reversal. | [Bundle and tree](../setup/m4c-evidence/history-j/tree.txt) · [Full log](../setup/m4c-evidence/history-j/identities.tsv) |
| Reservation API | Contract, implementation, example and tests land together in 195084ca30b5. The October per-line update is 29b51e4f1ede. | [API symbols](../setup/m4c-evidence/history-j/reservation-api.tsv) · [October symbols](../setup/m4c-evidence/history-j/october-api.tsv) |
| Historical TypeScript | 330 commits × 9 workspaces. All passed. | [Compiler results](../setup/m4c-evidence/history-j/types.json) |
| Features | 90 main-symbol probes, 132 supporting probes. The §4 inventory includes built routes, features without a route and the agreed unbuilt rows after §10.10 row 13. | [§4 inventory](../setup/m4c-evidence/history-j/section-4-features.tsv) · [Dated features](../setup/m4c-evidence/history-j/features.tsv) · [Supporting changes](../setup/m4c-evidence/history-j/supporting-features.tsv) · [Historical windows](../setup/m4c-evidence/history-j/history-windows.tsv) |
| Route and screen | All 119 routes checked across all three apps in each commit. The dated storefront and Desk routes also meet their assigned calendar dates. | [First route and screen](../setup/m4c-evidence/history-j/all-app-routes.tsv) · [Per-commit maps](../setup/m4c-evidence/history-j/route-screen.tsv) · [Dated routes](../setup/m4c-evidence/history-j/dated-routes.tsv) |
| First users | 415 non-exempt files checked. | [First importing or loading commit](../setup/m4c-evidence/history-j/first-users.tsv) |
| Tests | 272 historical test titles including all 61 final browser journeys. 265 dated scenarios pass. The table identifies utility checks separately. | [Test dates and first commits](../setup/m4c-evidence/history-j/test-first.tsv) |
| Messages and documents | Thirty reproducibly sampled commits list their files. Specs, decisions and release notes carry their subjects. | [30-commit sample](../setup/m4c-evidence/history-j/sample-30.tsv) · [Doc and commit subjects](../setup/m4c-evidence/history-j/document-subjects.tsv) · [Specs and releases](../setup/m4c-evidence/history-j/spec-and-release-commits.tsv) |
| Shops | 12 later name, street and ZIP forms checked. 0 pre-October count-phrase hits. 70 line matches reviewed with their original contexts. | [First Red Hook record](../setup/m4c-evidence/history-j/initial-shop.txt) · [Shop openings](../setup/m4c-evidence/history-j/shops.tsv) · [Addresses](../setup/m4c-evidence/history-j/shop-locations.tsv) · [Count-phrase hits](../setup/m4c-evidence/history-j/shop-count-phrases.tsv) · [Marked substitutions](../setup/m4c-evidence/history-j/substitutions-reviewed.tsv) |
| Record dates | 12 version-specific hits, all carried lease ends. January events first appear on 22 and 24 November. | [Marked dates](../setup/m4c-evidence/history-j/dates.tsv) · [Historical seed reads](../setup/m4c-evidence/history-j/seed-loads.json) |
| Document dates and citations | Every cited document exists when cited. Byline and printed-date checks passed. | [Citations](../setup/m4c-evidence/history-j/document-citations.tsv) · [Bylines](../setup/m4c-evidence/history-j/doc-dates.tsv) |
| Rhythm | Maximum 5 commits per author per day, 3 at one clock minute, 2 per three-word opening. Evening and weekend commits are present. | [Distributions](../setup/m4c-evidence/history-j/history.json) · [All three-word openings](../setup/m4c-evidence/history-j/message-openings.tsv) |
| Formatting and search | 330 messages and 1491 file versions. 54 listed product hits and 17 SVG path tokens. Zero planning or unclassified hits. | [Every marked search hit](../setup/m4c-evidence/history-j/planning-search.tsv) · [Protected times and carried words](../setup/m4c-evidence/history-j/protected-terms.log) · [All formatted versions](../setup/m4c-evidence/history-j/formatting.log) |
| No trace, pointer and refs | Only main. The private old object stores were retired after verifying their bundles. | [Installed repository](../setup/m4c-evidence/installed-state.txt) · [Private object inventory](../setup/m4c-evidence/object-stores-verify.json) |

The Git inspection commands and exact outputs are available in [the command log](../setup/m4c-evidence/history-j/commands.log) and [the fresh clone transcript](../setup/m4c-evidence/history-j/repository-state.txt). The installed checkout returned the following.

```text
$ git rev-parse HEAD HEAD^{tree}
0499b5670724ad32871a3dee509087aa0b7c3b3f
25c4735a89cbb158f80bebb3eba2fdd5acf873a3
$ git for-each-ref --format=%(refname)
refs/heads/main
$ git reflog
(empty)
$ git stash list
(empty)
$ git fsck --unreachable --no-reflogs
(empty)
$ git remote
(empty)
$ git status --porcelain
(empty)
```

## Fresh clone and second copy

The fresh base clone passed the production build, all nine workspace typechecks, lint, 219 unit tests, 17 audits and the upgrade, reset and reproduction checks. The browser journeys passed 61/61 plus one repeat in development and 61/61 plus one repeat in the built app. The language sweep covered 48 route patterns and 207 visits per language in each mode. [Static checks](../setup/m4c-evidence/base-j/static.json) · [Live checks](../setup/m4c-evidence/base-j/live.json) · [Language sweep](../setup/m4c-evidence/base-j/parity/built-customer-locales.log)

The two generator runs matched all 34 files. Each of the four clocks matched all nine seeded states. The 59 season checks passed, and the seed report, 15 parity outputs and five audit outputs matched M4b. The seed report's SHA-256 is `68895da4035e667c73958565a92edaf2dc41ef11101a3254d8821dce888dda09`. All 32 migrations replayed. The documentation inventory includes the 127-line playbook, 538-line styling guide, 84 page guides and 18 decisions. [Four clocks and movement comparisons](../setup/m4c-evidence/base-j/states.log) · [Seed report](../setup/m4c-evidence/base-j/seed_report.md) · [Parity and audit comparison](../setup/m4c-evidence/base-j/parity-comparison.json) · [Migrations](../setup/m4c-evidence/base-j/migrations.json) · [Documentation sizes](../setup/m4c-evidence/history-j/docs/docs.json)

Two further clean clones installed, built and started under the loopback-only network profile. Dev sign-in worked for the web, Desk and Office in each stack. All six cross-copy session requests returned 401. The second stack used ports 6280–6282 and 5280–5282. All twelve ports were released. [Both offline stacks](../setup/m4c-evidence/base-j/offline.log) · [Default copy](../setup/m4c-evidence/base-j/offline-install-0.log) · [Override copy](../setup/m4c-evidence/base-j/offline-install-1.log)

| Workspace | Strict | Without mocks | Raw with tests |
|---|---:|---:|---:|
| apps/web | 13,395 | 13,395 | 14,628 |
| apps/desk | 8,313 | 8,313 | 9,589 |
| apps/office | 6,245 | 6,245 | 6,856 |
| packages/ui | 2,803 | 2,803 | 3,110 |
| packages/legacy-ui | 409 | 409 | 530 |
| packages/shared | 2,331 | 2,331 | 2,700 |
| server | 13,059 | 13,059 | 16,325 |
| shop-system | 1,577 | 0 | 2,287 |
| messaging | 1,375 | 0 | 1,536 |
| scripts | 1,001 | 1,001 | 1,062 |
| tests | 0 | 0 | 3,288 |
| (root) | 0 | 0 | 15 |
| total | 50,508 | 47,556 | 61,926 |

[Exact counting command and expected mix](../setup/m4c-evidence/base-j/count.log) · [Final gate results](../setup/m4c-evidence/verification.json)

[Build decisions](build_decisions.md) records note 17’s receipt, filename and seed dates and the split January programme.

The first fresh-clone parallel unit run timed out in three setup hooks and one test. The same checkout subsequently passed all 219 tests with one Vitest worker and the original timeouts. [Initial run](../setup/m4c-evidence/base-j/checks/tests-initial.log) · [Full serial rerun](../setup/m4c-evidence/base-j/checks/tests-serial.log)

## Verification commands

From the setup folder, using Node 22.16.0 and the offline npm cache, the base checkout groups were run with these arguments. Each group retains its underlying commands in the linked evidence.

```sh
python3 -B m4c_check_base.py j prepare "$V2"
python3 -B m4c_check_base.py j static "$V2"
python3 -B m4c_check_base.py j history "$V2"
python3 -B m4c_check_base.py j types "$V2"
python3 -B m4c_check_base.py j seeds "$V2"
python3 -B m4c_check_base.py j records "$V2"
python3 -B m4c_check_base.py j measure "$V2"
python3 -B m4c_check_base.py j offline "$V2"
python3 -B m4c_check_base.py j live "$V2"
python3 -B m4c_check_base.py j evidence "$V2"
python3 -B m4c_retry_unit.py j
python3 -B m4c_review_tables.py j
python3 -B m4c_seal_verification.py j
```

The two-stack harness ran npm under the loopback-only macOS sandbox profile. The browser and parity runs used the same profile. [Superseded history recovery check](../setup/m4c-evidence/m4b-backup.log) · [Exact Git queries](../setup/m4c-evidence/history-j/commands.log)
