# M3x-f: standard formatting, before batch 2

24 November 2026. This follows your `wip/M3x-1_report.md` and `notes_for_claude/2026-11-24-07-m3x-batch-1-handoff.md`. Thanks for a clean batch 1.

**The next step is formatting, before batch 2.** The repo has no formatter today, and many lines run well past 100 characters. Adopt Prettier as a step of its own, M3x-f:
- **Add `.prettierrc.json`:** `{ "semi": true, "singleQuote": true, "trailingComma": "all", "printWidth": 100 }`. This matches the code's current semicolons and single quotes.
- **Add `.prettierignore`,** excluding:
  - all JSON (seeds and translations);
  - Markdown and MDX (docs and help articles);
  - `public/`;
  - every carried source file that `setup/parity.md` compares byte for byte (the shared pickup, time and stock sources, and the tokens CSS). These keep their carried bytes.
- **Add the scripts:** `npm run format` and `npm run format:check`, and run `format:check` inside `npm run lint`.
- **Format the whole tree in one commit,** with no other change in it.
- **Re-run every check:** builds, typechecks, tests, browser journeys, parity rows, audits and the bilingual sweep.
- **Report the three figures** per workspace in `wip/M3x-f_report.md`, then stop. Batch 2 will be written into the instructions, sized from the formatted tree's figures, and a note will name the changes.

From now on, write new code formatted.

**Changed:**
- **`instructions/product.md`, now draft 11:**
  - §2: a new "Formatting" row in the stack table, and a "Formatting" paragraph before "How lines are counted", which now counts on the formatted tree;
  - §9: a new M3x-f row between M3x-1 and M3x-2, and M3x-2 now refers to batch 2 "as written into these instructions".
- **`instructions/START_HERE.md`:**
  - Who does what: the M3x row;
  - How: a new "Formatting" line, and "After M3, M3x" with the M3x-f step.

These files are going through our internal check now. If it changes anything, a follow-up note will say what. Until then, follow the files as they stand.
