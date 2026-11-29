# Note 21's trial run (2026-11-28, author)

For us only. I applied note 21's edits to a scratch clone of V3 at `0402b88`, committed them as the note says, and generated the note's listings from those commits, so the text in the note is what ran.

- `edits.py <checkout> <docs|tests|code|seed>` applies each commit's edits. Each step checks the text it replaces.
- `gen.py <checkout> <commit> [paths]` renders a commit's diff as the note's "Line N. Replace: … with: …" listings.
- `build_note.py <scratchpad> <output>` puts `note21_template.md` and the listings together into the note.
- `trial_commits.txt`: the four trial commits with their trees. The tip's tree is `7976747435f175e52aa50d9bb1d3d354b79252b0`. If Codex makes every edit exactly as written, its tip has this tree.
- `count_0402b88.txt` and `count_trial_tip.txt`: `count_lines.sh` at both. Strict goes from 50,508 to 50,494.
- `unit_tests.log` and `audit_tail.log`: the unit tests (219 in 59 files) and the end of `npm run audit`.

Also run at the trial tip, all exit 0: `npm ci`, `npm run build`, `npm run typecheck`, `npm run lint` and `npm run check:i18n` (1,889 keys). The two browser specs passed against `npm run start` on spare ports, with the local Chromium 1254 set through `ST_CHROMIUM`.
