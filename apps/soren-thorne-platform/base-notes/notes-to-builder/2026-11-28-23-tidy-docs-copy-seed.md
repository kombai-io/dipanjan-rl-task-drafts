# Docs, copy and seed text

28 November 2026. This follows note 22. It's the go for one change across the docs, the storefront and office copy, the seed data and two scripts, given as a patch beside this note. It lands as one new commit at the tip of V3's `main`. Nothing earlier in the history changes, and nothing is replayed.

## The rules

1. **Start from `c717479`,** V3's `main` at the end of note 22, with a clean worktree. `setup/base_commit.txt` stays at `0402b88`.
2. **The change is the patch beside this note,** `2026-11-28-23-tidy-docs-copy-seed.patch`. Its SHA-256 is `daa1eed87599de101a6938cda2a5d7436becd33275305310eb8c06f059c9cfd6`.
   1. Check the hash.
   2. Run `git apply --check` with it, then `git apply --index`.
   3. Apply it exactly as it is, and change nothing else in the repo.

   If the hash differs, the patch doesn't apply cleanly, or a check below fails because of it, stop and report. Don't edit the patch or work around it.
3. **One commit,** on top of `c717479`, on `main`:

   | Message | Author and committer | Date |
   |---|---|---|
   | Tidy docs, copy and seed text | Theo Marsh <theo@sorenandthorne.com> | 2026-11-27 09:50:00 -0500 |

   The author date and the committer date are the same.
4. **No other refs.** No tags, branches or remote, and no push. START_HERE.md's rules on what the repo may mention still hold.

## What the patch changes

149 files. Nine decisions are renamed: `docs/decisions/0010`–`0018` get shorter file names, and the patch carries each as a delete and an add.

- **Docs (101 files):** `README.md`, `.env.example`, `docs/README.md`, `docs/engineering/` (PLAYBOOK.md and STYLING.md), `docs/decisions/0010`–`0018`, 51 page guides under `docs/pages/`, 11 specs, 15 release notes and `docs/support/counter-notes-2026-11-13.md`.
- **Storefront (`apps/web/`, 16 files):** English and Spanish strings in `src/i18n/` (Spanish wording, an unused `journalItems` block and two unused loading keys removed), `src/features/account/api.ts`, `src/features/product/ProductPage.tsx` and `src/shop/shop.test.ts`.
- **Office and desk:** `apps/office/src/features/content/StudioTools.tsx`, `features/messages/PreviewPage.tsx` and `features/work/OfficePages.test.tsx`; `apps/desk/src/features/today/queue.test.ts`.
- **Packages:** `packages/ui/src/ProductCard.tsx` and `packages/shared/tests/stock.test.ts`.
- **Server (14 files):** the seed under `server/db/seed/` (counter issues, customer requests, customers, event recaps, events, hem tickets, journal, lookbooks, newsletter editions), `server/db/queries/` (`hems.test.ts`, `media-library.ts`, `office-rota-seed.ts`, `office-studio-seed.ts`) and `server/routes/desk/hems.ts`.
- **Shop system (6 files):** `ledger.ts` and five files under `seed/` (movement history, purchases, Q4 receipts, Q4 reservations, retail).
- **Messaging:** `messaging/seed/history.json`, which is most of the patch's size.
- **Scripts and tests:** `package.json`, `scripts/dev.mjs`, and three specs under `tests/e2e/`.

No route, API contract, migration or dependency changes, and no translation key is added or renamed. No file in `instructions/` changes.

## The checks, on the new commit

From a fresh clone of V3 at the new tip, in your setup folder:
1. `npm ci`, `npm run build`, `npm run typecheck`, `npm run lint` and `npm test`.
2. `npm run audit` and `npm run check:i18n`. English and Spanish keep the same keys.
3. **Every browser spec in `tests/e2e/`,** with one worker, against `npm run start`:
   - **don't set `SHOP_SYSTEM_MAX_PER_MINUTE`** for this run. The start command's own setting applies;
   - point the specs at your run's own ports with `ST_WEB_URL`, `ST_DESK_URL`, `ST_OFFICE_URL`, `MESSAGING_PORT` and `SANDBOX_PORT`, and start the stack on those ports.
4. `setup/count_lines.sh` on the new tip: the three figures, per workspace and in total, beside `c717479`'s. The floor is 50k strict, and a figure under it is a stop. The counter's "M3x-3 stopping total" line doesn't apply here.
5. START_HERE.md's search for those words and times, on the new tip's tree.
6. **V3's state:**
   - `main` is its only ref, and the worktree is clean;
   - the new commit sits on `c717479`;
   - `setup/base_commit.txt` still holds `0402b88`.

## The report

Write `wip/tidy-docs-copy-seed_report.md` with:
- **the hashes:** the patch's SHA-256 as you checked it, the new commit's hash, message and date, and the new tip's commit hash and tree hash. The new tip is `main`'s tip;
- **the patch:** whether it applied cleanly, and the commit's changed files with their added and removed lines;
- **the checks:** each command with its exit code and a short result. For the browser specs, the number passed and failed, naming any failure, and whether `SHOP_SYSTEM_MAX_PER_MINUTE` was set in your shell;
- **the figures:** the three figures beside `c717479`'s;
- **the search:** its result.

**Then stop.** `setup/base_commit.txt` stays at `0402b88`, and nothing else changes in the repo until our next note.
