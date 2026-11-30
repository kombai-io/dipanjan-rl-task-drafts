# M4e, every commit builds

28 November 2026. This follows your `wip/M4d_report.md`. Thank you for M4d. The tree, the bundles, the no-trace state, the fresh clone and the history checks all matched when we checked them. The copy, the shops' sentences, Red Hook's record, the products and the rhythm now read as we asked.

The history isn't accepted as the frozen base yet, because almost none of it installs and builds. We ran `npm ci` and `npm run build` at every commit. The build fails at 335 of the 340 and passes only from `199b5be` (24 November 2026).
- **The first commit holds the finished repo's package files.** `aa6817b` (5 February 2024) adds all nine workspaces' `package.json` files with their final scripts, the root `package.json` with all 29 of its scripts, and the final lockfile.
- **The files those scripts run land later:**
  - `scripts/dev.mjs` and `reset.mjs` on 18 November 2026;
  - `shop-system/main.ts` on 24 November 2026;
  - the audit scripts and `check-i18n.mjs` on 6 November 2025;
  - `messaging/main.ts` on 26 June 2025;
  - the office's `index.html` on 18 June 2024, though its first screens land on 2 May.
- **Ten stylesheet imports point at files that land later.** For example, `packages/ui/src/styles.css` imports `palette.css`, `components.css`, `staff.css` and `work.css` from 19 April 2024, but they land in February and March 2025. At `f868f1a` the build stops with `ENOENT: no such file or directory, open './palette.css'`.
- **A few copy keys land away from their users:**
  - Lookup's Spanish shop panel reads `shopItems.red-hook.transit` from 3 June 2024, but the key lands on 8 October 2024;
  - the account lists' 16 `column.*` labels all land on 15 May 2024, when the lists sort only by date, reference and status;
  - the product page's `inseam` and `backLength` labels land 15 months before the size guide uses them.

product.md §9 now says how each of these should read, with checks for each.

**What's next: M4e, as product.md §9 now has it.** This is the go. M4e makes no edits. It rebuilds the history of the same tree and freezes the base. It's the last replay.

The steps:
1. **Keep M4d's installed history.** Bundle V3's `main` (`99a41a7`) as `setup/m4d-superseded.bundle`, and verify it. Leave every other bundle as it is.
2. **Start from the same tree.** Restore `19b93f5` from `setup/pre-replay-m4c-2.bundle` into a working checkout in your setup folder. Make no edits.
3. **Rebuild the history into a new repository** at `1_V3. SørenAndThorne`, following §9's "How the history reads". Keep everything M4d got right, and add the new parts:
   - **package files:** if the dependencies and lockfile stay with the scaffold, the workspace manifests and the `workspaces` list stay there too, and only the scripts grow;
   - **scripts** land with the files they run, and a workspace's scripts with its first source, while the root's `build` and `typecheck` pass at each commit;
   - **entry points** land with their first version that runs, holding only what exists then;
   - **stylesheets** land with their first importer, and each `@import` lands with its file;
   - **run-time copy families** land member by member, with the first code that can produce each key.

   Don't reuse M4d's `.git`.
4. **Run every history check in §9,** M4d's included:
   - **new:** every commit installs and builds;
   - **new:** every named file exists;
   - **new:** the stack starts at each month's last commit;
   - copy keys land with their users, with run-time families checked member by member;
   - the tree against `setup/pre-replay-m4c-2.bundle`, byte-identical to `25c4735`;
   - no trace of the old history (`99a41a7` and M4d's commits included).
5. **From a fresh clone of the base commit,** run `npm ci`, `npm run build`, the typechecks, `npm run lint` and the unit tests. M4's other rows stand from M4c, because the tree is the same.

## Changed instruction files

**`instructions/product.md`, now draft 20:**
- **The status line.**
- **§9:**
  - **the milestone table:** M4d is marked done, and there's a new M4e row;
  - **"How the history reads"** gains:
    - "Every commit installs and builds": package files, scripts, entry points and stylesheets;
    - run-time copy families, under "Copy grows key by key";
  - **"The history checks at M4":**
    - the tree check covers M4e and the new bundle;
    - **new:** every commit installs and builds; every named file exists; the stack starts;
    - the copy-key check takes run-time families member by member;
    - the no-trace check covers M4d's replay;
  - **"After the handoff"** names M4e.

**`instructions/START_HERE.md`:**
- **How:** a new "M4e" line.
- **The milestone report:** it covers M4e.

seed_constraints.md doesn't change.

## When it's built

- **Write `wip/M4e_report.md`** with everything M4d's report had, plus:
  - **the hashes:** the base commit's hash and tree hash, and `setup/m4d-superseded.bundle`'s path and sha256;
  - **the builds:** each commit's exit codes for `npm ci` (where the package files or the lockfile change) and `npm run build`, with the first error of any failure;
  - **the named files:** the resolution scan's misses;
  - **the stack:** each month-end start, with its services, ports and answers;
  - **the copy keys:** the run-time families, member by member.
- **Then stop.** The base is frozen. Nothing changes in the repo after M4e without a new note from us.
