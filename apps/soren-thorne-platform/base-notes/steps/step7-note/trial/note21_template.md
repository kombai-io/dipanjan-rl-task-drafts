# Edits at the tip, part 1

28 November 2026. This follows note 20. It's the go for a set of exact edits to the base, in docs, tests, code and seed. They land as four new commits at the tip of V3's `main`. Nothing earlier in the history changes, and nothing is replayed.

## The rules

1. **Start from `0402b88`,** V3's `main`, with a clean worktree. `setup/base_commit.txt` stays at `0402b88`.
2. **Each edit is exact.** Make it as written and change nothing else.
3. **Line numbers are at `0402b88`.** Each old text is quoted in full, so find it by its text and use the number to confirm the place. Each file changes in one commit only.
4. **Four commits, in this order,** each on top of the last, on `main`. Theo Marsh <theo@sorenandthorne.com> is the author and committer of all four, and each commit's author date and committer date are the same.

   | Commit | What | Message | Date |
   |---|---|---|---|
   | 1 | Docs | Tighten the page guides and specs | 2026-11-25 15:05:00 -0500 |
   | 2 | Tests | Trim test fixtures and titles | 2026-11-25 15:40:00 -0500 |
   | 3 | Code | Drop an applied migration and tidy server types | 2026-11-25 16:20:00 -0500 |
   | 4 | Seed and its contract | Tidy seed records and the delivery contract | 2026-11-25 17:05:00 -0500 |

5. **No other refs.** No tags, branches or remote, and no push. START_HERE.md's rules on what the repo may mention still hold.

## What this note replaces

Five of these edits change text that product.md §10.12 asked for at M4b. For those five, this note replaces §10.12. No file in `instructions/` changes.
- **§10.12 B, `desk/today.md:5`:** "Keep the counter-block sentence." The sentence stays, with "uses" changed to "shows".
- **§10.12 B, `office/collection.md`:** "The storefront shows only pieces in stock at the selected shop." The sentence goes.
- **§10.12 C, `specs/2025-05-12-online-gift-card-balance.md`:** "The shop parts go in a dated October 2026 update line." The dated line goes.
- **§10.12 C, `specs/2025-09-09-merchandising-reports.md`:** "The shop and October parts go in a dated update line." The dated line goes.
- **§10.12 A and E, the title at `packages/shared/contracts/customer-reservation.test.ts:74`:** "admits only the three collection options and no line ids". It gets the new title below.

## Docs (commit 1)

**Rename** `docs/support/2026-11-20-wishlist-digest.md` to `docs/support/2026-11-20-saved-jacket.md` with `git mv`. Its content doesn't change.

{{DOCS}}
## Tests (commit 2)

{{TESTS}}
## Code (commit 3)

**Delete** `server/db/migrations/2026-11-12-editable-reservation-customer.sql`. Nothing else names it.

{{CODE}}
## Seed and its contract (commit 4)

Values stay as they are unless an edit says otherwise. Where an edit changes key order, it moves whole lines within a record, and every record keeps its place in its file. Keep each file's formatting.

Make these edits through your seed generators or by hand. Either way, the generators then reproduce commit 4's seed files byte for byte ("Your setup tools", below).

{{SEED}}
## Your setup tools

Update the tools in your setup folder that generate or check the current seed, so that they match commit 4. Leave the history builders and the one-off scripts from M4b to M4e as they are. Three of the tools need these changes:
- **`setup/verify_desk_counter_seed.py`** finds the Red Hook receipt by `originDesk` (line 39). Find it by its id, `DL-8238`, and keep the checks that follow.
- **`setup/desk_counter_seed.py`** sets `originDesk` on that receipt (line 121). Stop writing the key.
- **`setup/customer_change_seed.mjs`** writes CU7's reservation as `ST-5H1M`, with the code `xubpea`, in its own key order. Make it write `ST-45AE`, the code `vzkrqa` and the line ids `ST-45AE-1` and `ST-45AE-2`, with commit 4's key orders, to the seed files' current paths.

Any other tool that generates or checks one of commit 4's seed files gets the same treatment.

Then:
1. Run the generators' reproduction check. Regenerating from them gives commit 4's seed files byte for byte. If a file differs, list it with the difference.
2. Re-run `setup/verify_desk_counter_seed.py`, the parity test and the seed report (`setup/seed_report.md`).
3. Confirm that two states in seed_constraints.md §5b still hold: the `#shop-floor` incident in the movements, and CU7's split reservation at A, now `ST-45AE`.

## The checks, on the fourth commit

From a fresh clone of V3 at the new tip, in your setup folder:
1. `npm ci`, `npm run build`, `npm run typecheck`, `npm run lint` and `npm test`.
2. `npm run audit` and `npm run check:i18n`. English and Spanish keep the same keys.
3. The two browser specs this note changes, against `npm run start`: `tests/e2e/office-operations.spec.ts` and `tests/e2e/account-fit-preferences.spec.ts`.
4. `setup/count_lines.sh` on the new tip: the three figures, per workspace and in total, beside `0402b88`'s. The floor is 50k strict. A figure under it is a stop. The counter's "M3x-3 stopping total" line doesn't apply here.
5. START_HERE.md's search for those words and times, on the new tip's tree.
6. V3's state: `main` is its only ref, the worktree is clean, the four commits sit on `0402b88` in order, and `setup/base_commit.txt` still holds `0402b88`.

## The report

Write `wip/tip-edits-1_report.md` with:
- **the hashes:** the four commits' hashes, messages and dates, and the new tip's commit hash and tree hash. The new tip is `main`'s tip;
- **the edits:** each commit's changed files, and any edit you couldn't make exactly as written, with what you did instead;
- **the setup tools:** each tool you changed and what changed, each tool that names one of commit 4's seed files and was left as it is, the reproduction check's result, the re-runs' results and the two §5b states;
- **the checks:** each command with its exit code and a short result, and the three figures beside `0402b88`'s;
- **the search:** its result.

**Then stop.** `setup/base_commit.txt` stays at `0402b88`, and nothing else changes in the repo until our next note. More edits follow in later notes, on top of this tip.
