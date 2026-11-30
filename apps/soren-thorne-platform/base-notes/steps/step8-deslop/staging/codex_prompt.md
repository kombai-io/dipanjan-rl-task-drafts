# Codex prompt for note 23 (for the owner to paste)

Paste only after the author thread confirms that the note and its patch are copied into `_forcodex/incoming/notes/` and checked. Until then, the path below doesn't exist.

> Read and follow note 23: `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261123_SorenThorneAtScale/_forcodex/incoming/notes/2026-11-28-23-tidy-docs-copy-seed.md`. The change is the patch beside it, `2026-11-28-23-tidy-docs-copy-seed.patch`, SHA-256 `daa1eed87599de101a6938cda2a5d7436becd33275305310eb8c06f059c9cfd6`. It changes 149 files across the docs, the storefront, office and desk copy, the seed data, `package.json`, `scripts/dev.mjs` and three browser specs. The note lists them.
>
> 1. Start from V3's `main` at `c717479` with a clean worktree. `setup/base_commit.txt` stays at `0402b88`.
> 2. Check the patch's hash, run `git apply --check`, then `git apply --index`. Apply it exactly as it is and change nothing else. If the hash differs, it doesn't apply cleanly, or a check fails because of it, stop and report.
> 3. Make one commit on `main`: "Tidy docs, copy and seed text". Author and committer are Theo Marsh <theo@sorenandthorne.com>, and both dates are 2026-11-27 09:50:00 -0500. No tags, branches, remote or push.
> 4. From a fresh clone at the new tip, run the note's checks:
>    - `npm ci`, the build, typecheck, lint, `npm test`, `npm run audit` and `npm run check:i18n`;
>    - every spec in `tests/e2e/`, with one worker, against `npm run start` on your own ports. This time don't set `SHOP_SYSTEM_MAX_PER_MINUTE`;
>    - `setup/count_lines.sh` beside `c717479`'s figures;
>    - START_HERE.md's search;
>    - V3's state.
> 5. Write `wip/tidy-docs-copy-seed_report.md` as the note says.
>
> Then stop. `setup/base_commit.txt` stays at `0402b88`, and nothing else changes until our next note.
