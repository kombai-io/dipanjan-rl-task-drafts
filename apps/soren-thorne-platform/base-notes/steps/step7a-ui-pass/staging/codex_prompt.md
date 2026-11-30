# Codex prompt for note 22 (for the owner to paste)

Paste only after the author thread confirms that the note and its patch are copied into `_forcodex/incoming/notes/` and signed off. Until then, the path below doesn't exist.

> Read and follow note 22: `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261123_SorenThorneAtScale/_forcodex/incoming/notes/2026-11-28-22-staff-frame.md`. The change is the patch beside it, `2026-11-28-22-staff-frame.patch`, SHA-256 `99f96f6a8e0f8c963d6e5d8029bd7c8edb9392f2b66e75de2bf737682feba099`. It changes 20 files: the staff kit (`packages/ui/src/`), the desk (`apps/desk/src/`), the office (`apps/office/src/`), and `docs/engineering/STYLING.md` and `docs/pages/ui/work-controls.md`. The note lists each one.
>
> 1. Start from V3's `main` at `0b25731` with a clean worktree. `setup/base_commit.txt` stays at `0402b88`.
> 2. Check the patch's hash, run `git apply --check`, then `git apply --index`. Apply it exactly as it is and change nothing else. If the hash differs, it doesn't apply cleanly, or a check fails because of it, stop and report.
> 3. Make one commit on `main`: "Give the desk and office a shared staff frame". Author and committer are Theo Marsh <theo@sorenandthorne.com>, and both dates are 2026-11-26 10:40:00 -0500. No tags, branches, remote or push.
> 4. From a fresh clone at the new tip, run the note's checks:
>    - `npm ci`, the build, typecheck, lint, `npm test`, `npm run audit` and `npm run check:i18n`;
>    - every spec in `tests/e2e/`, with one worker, against `npm run start`, using `SHOP_SYSTEM_MAX_PER_MINUTE=100000` and your own ports;
>    - `setup/count_lines.sh` beside `0b25731`'s figures;
>    - START_HERE.md's search;
>    - V3's state.
> 5. Write `wip/staff-frame_report.md` as the note says.
>
> Then stop. `setup/base_commit.txt` stays at `0402b88`, and nothing else changes until our next note, which brings more edits on top of this tip.
