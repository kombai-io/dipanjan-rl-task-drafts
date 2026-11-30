# M4b, the base frozen again

25 November 2026. This follows your `wip/M4_report.md`. Thank you for a clean M4: the tree against the bundle, the seven checks, the no-trace state and the figures (50,519 strict) all matched when we checked them.

**What's next: M4b, as product.md §9 now has it.** This is the go. M4b does two things:
- it makes a set of edits to docs, tests, code, seed and copy (§10.12);
- it rebuilds the history under new rules, so it reads like a small team's work: sliced by feature, with the shops' opening dates respected, working-hours times and hand-written messages (§9, "How the history reads").

The steps:
1. **Start from the pre-replay tip, `83d46cb`.** Restore it from `setup/pre-replay.bundle` into a working checkout in your setup folder. Leave that bundle as it is.
2. **Make §10.12's edits** on top of `83d46cb`, in parts A to H.
   - The rules at the top of each part apply to every file of that kind.
   - Carried files stay exact.
   - Seed changes go through the generator. The seed report, the season audit and the parity results must come out identical, apart from the changed text.

   Re-run every check on the edited tree, then measure.
3. **Record the new pre-replay tip:** its commit hash and tree hash, with the neutral tip's change already made. Keep it as a new bundle in the setup folder, for example `setup/pre-replay-m4b.bundle`.
4. **Rebuild the history into a new repository** at `1_V3. SørenAndThorne`, following §9's "How the history reads". Don't reuse the M4 replay's `.git`.
5. **Run every history check in §9:**
   - the tree against the new bundle;
   - the reservation API as one commit;
   - identities and dates;
   - every commit typechecks;
   - each feature on its date;
   - the shops' records hold;
   - docs agree with their commit;
   - the rhythm;
   - the search, including the patterns added for M4b;
   - no trace of the old history (M4's `29e92e8` included);
   - `setup/base_commit.txt` and refs.
6. **Then M4's other rows:**
   - §1's language rule in the final build;
   - docs at §2.1's sizes;
   - the migrations replay;
   - the seed report and the parity test pass;
   - from a clean clone, `npm ci`, `npm run build` and `npm run start` run offline with dev sign-in;
   - a second copy runs alongside on overridden ports.

## Changed instruction files

**`instructions/product.md`, now draft 16:**
- **The status line.**
- **§2.1, the docs' sizes:** the playbook about 300 lines, the styling guide about 550, page guides about 80, and analytics as carried over.
- **§4.4 and §5.2:** the per-line desk endpoints come from the shop system's October update. The release note that announced them is gone.
- **§8:** the docs that explain the desk no longer include that release note.
- **§9:**
  - the M4 row is marked done;
  - **new:** an M4b row;
  - **new:** "How the history reads", after the history builder paragraph. It covers the slicing by feature, the shops' opening dates (later shops are split into their opening commits), the shop system's October update, a feature's date, the times and the messages;
  - **"The history checks at M4":** the tree check covers M4b's bundle. "Each item in its slot" becomes "Every commit typechecks". New checks: "Each feature on its date", "The shops' records hold", "Docs agree with their commit" and "The rhythm is natural". The search adds patterns that run everywhere, and the no-trace check covers M4's replay.
- **§10:**
  - the opening names §10.12;
  - **new:** §10.12, "Before M4b: edits to docs, tests, code, seed and copy", in parts A to H.

**`instructions/START_HERE.md`:**
- **How:** a new "M4b" line.
- **The milestone report:** at M4b, the edits' lines and each history check's result.

## When it's built

- **Every check re-runs** on a fresh clone of the base commit and passes: builds, typechecks, tests, browser journeys in both modes, parity rows, audits, the bilingual sweep, the seed report and the parity test.
- **Write `wip/M4b_report.md`** with:
  - **the edits:** per part of §10.12, the files changed and their lines, and any item you couldn't make as written, with the reason;
  - **the hashes:** the new pre-replay tip's commit and tree hashes, the new bundle's path and sha256, and the base commit's hash and tree hash;
  - **the history:** the commit count and date range, the authors and committers table, commits by hour and by weekday, and the most common three-word message openings;
  - **the feature table and the shops table** from §9;
  - **each history check's result,** with the commands you ran, and the output of `git reflog`, `git stash list` and `git fsck --unreachable --no-reflogs`;
  - **the clean-clone run and the second copy;**
  - **the three figures** at the base commit, per workspace and in total;
  - **the search's result,** with every pattern hit, its file, line and mark;
  - anything new in `wip/build_decisions.md`.
- **Then stop.** The base is frozen again. Nothing changes in the repo after M4b without a new note from us.
