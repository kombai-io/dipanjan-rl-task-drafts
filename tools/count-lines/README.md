# count-lines

Counts a base's strict size (QUALITY.md A8) and a change's size (A9).

```bash
tools/count-lines/count-lines base soren-thorne-platform/base-1
tools/count-lines/count-lines change soren-thorne-platform/base-1 path/to/solution.patch
```

## What it counts

- **Files:** TS, TSX, CSS and SQL. Not tests (`tests/`, `test/`, `__tests__/`, fixtures, `*.test.*`, `*.spec.*`, the Playwright and Vitest configs), seeds (`seed/`, `seeds/`), generated or minified files, or anything in `node_modules/`, `dist/`, `build/` or `coverage/`. Lockfiles and i18n JSON aren't counted, since JSON isn't counted at all.
- **Formatting:** every counted file is formatted first, with Prettier 3 at 100 columns, the tree's own Prettier config otherwise, and `prettier-plugin-sql` for SQL, as the base's `format` script does.
- **A base:** cloc's code lines, by workspace (the workspaces in the tree's `package.json`) and in total.
- **A change:** lines added plus removed on the formatted trees (git's numstat, with a rename counted as a removal and an addition), as is and ignoring whitespace (`-w`), by workspace. Tests, translations and other files the patch touches are listed as not counted.

## The base and the patch

- `<base>` is a folder, or a tree-ish of this repo: `<rev>:<path>`, or a base tag such as `soren-thorne-platform/base-1`. For a tag, the base is `apps/<app>/base`, or `<app>/base` in tags from before the move to `apps/`.
- `<patch>` is a git diff that applies with `git apply` from the base's root.
- Nothing is written in the repo. Exports and formatted copies go to a temporary folder, which is deleted at the end unless you pass `--keep`.

## cloc

cloc isn't in the repo: its credits carry real people's addresses, which `tools/check-public` keeps out. The counter never downloads it. It looks for cloc 2.06 in this order:
1. `$CLOC`, the path to cloc's release script, `cloc-2.06.pl`;
2. `tools/count-lines/.cache/cloc-2.06.pl`, which git ignores;
3. `cloc` on PATH, if `cloc --version` says 2.06.

A script from 1 or 2 must match the SHA-256 pinned in the counter, so counts stay comparable with base-1's 58,595. Otherwise the counter stops and prints these steps. Only `base` needs cloc.

## Prettier

The counter needs Prettier 3 and `prettier-plugin-sql`, and never installs them itself. It looks for them in:
1. `$COUNT_LINES_NODE_MODULES`, a `node_modules` folder that has both, such as an installed export of the base (`npm ci`);
2. `tools/count-lines/.cache/node_modules`. To fill it with the base's pinned versions:

   ```bash
   npm install --prefix tools/count-lines/.cache prettier@3.10.1 prettier-plugin-sql@0.20.0
   ```

## Checks

- `base soren-thorne-platform/base-1` gives 58,595, the freeze record's strict count.
- In `change` mode, the totals match `git diff --numstat` over the same files, both ways.
