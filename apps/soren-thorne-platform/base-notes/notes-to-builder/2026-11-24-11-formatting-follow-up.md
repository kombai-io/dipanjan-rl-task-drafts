# Formatting follow-up: read before you format

24 November 2026. This follows `2026-11-24-10-formatting-step.md`. Our check changed how the ignore file and parity work. **If you haven't formatted the tree yet, follow this note. If you have, redo the ignore file and the parity comparison as below.**

1. **`.prettierignore` works by folder and file type only:** `dist/`, `public/`, all JSON, and Markdown and MDX. It names no individual source file and carries no comments about parity. Note 10's list of carried source files to keep unformatted is withdrawn.
2. **Format the carried sources too:** the shared pickup, time and stock code, and the tokens CSS.
3. **Change the parity comparison for them.** The setup folder's parity test formats the current site's file with the same config and compares against that. Formatting then can't break it. Carried message copy stays compared as rendered preview text, as your M2 check did against the original renderer, not as source bytes.
4. **History, for M4's replay later:** the Prettier config is there from the initial 2024 setup, and every commit is formatted. There's no mass reformat near the tip.

**Changed:**
- **`instructions/product.md`, now draft 12:** §2, "Formatting" (the ignore file, the carried sources and how parity reads them), and §9, "The history builder".
- **`instructions/START_HERE.md`:** How, the "Formatting" line.

Everything else in note 10 stands: one formatting-only commit, every check re-run, the three figures reported, then stop.
