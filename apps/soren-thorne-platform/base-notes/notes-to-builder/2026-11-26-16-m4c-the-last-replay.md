# M4c, the last replay

26 November 2026. This follows your `wip/M4b_report.md`. Thank you for M4b. The tree, the bundle, the no-trace state, the identities and the figures (50,526 strict) all matched when we checked them. Most of §10.12's edits are as written.

The history isn't accepted as the frozen base. In places it doesn't read as the team's own work:
- **Earlier versions of shared files rename the later shops** instead of leaving them out. From 2024 they carry October 2026 text, such as "two more shops: a small one on DeKalb Avenue in Red Hook …" and "Red Hook · 212 DeKalb Ave".
- **Data files land whole, years early.** Journal posts, events, letters and holiday hours from 2026 appear in 2024 commits.
- **Screens and tests land away from their features.** `ProductPage.tsx` arrives in July 2026, two years after its route, and 28 browser tests arrive in one November 2026 commit.
- **Some messages describe a different change.** For example, decision 0003 lands under "Keep the bar for walk-ins".

product.md §9 now says how each of these should read, with checks for each.

**What's next: M4c, as product.md §9 now has it.** This is the go. M4c makes a last set of exact edits to the tree (§10.13), then rebuilds the history. It's the last replay.

The steps:
1. **Start from M4b's edited tip, `f915021`.** Restore it from `setup/pre-replay-m4b.bundle` into a working checkout in your setup folder. Keep its neutral README change. Leave both earlier bundles as they are.
2. **Make §10.13's edits** on top of `f915021`, in parts A to F.
   - Each edit is exact: make it as written, and change nothing else.
   - Seed changes go through the generator. The seed report, the season audit and the parity results must come out identical apart from the changed text and times, and the seeded states at the four clocks mustn't move.

   Then re-run every check on the edited tree and measure. A strict figure under 50k is a stop.
3. **Record the new pre-replay tip:** its commit hash and tree hash. Keep it as a new bundle in the setup folder, for example `setup/pre-replay-m4c.bundle`.
4. **Rebuild the history into a new repository** at `1_V3. SørenAndThorne`, following §9's "How the history reads". Don't reuse M4b's `.git`.
5. **Run every history check in §9:**
   - the tree against the new bundle;
   - the reservation API as one commit;
   - identities and dates;
   - every commit typechecks;
   - each feature on its date, with every §4 feature in the table;
   - every route has its screen;
   - files land with their first user;
   - tests land with their features;
   - messages match their commits, with the 30-commit sample;
   - the shops' records hold, with the streets, zip codes, count phrases and the substitution scan;
   - records land on their dates;
   - docs cite only what's there;
   - docs agree with their commit;
   - the rhythm;
   - the search;
   - no trace of the old history (M4's `29e92e8` and M4b's `7f516cf` included);
   - `setup/base_commit.txt` and refs.
6. **Then M4's other rows:**
   - §1's language rule in the final build;
   - docs at §2.1's sizes;
   - the migrations replay;
   - the seed report and the parity test pass;
   - from a clean clone, `npm ci`, `npm run build` and `npm run start` run offline with dev sign-in;
   - a second copy runs alongside on overridden ports.

## Changed instruction files

**`instructions/product.md`, now draft 17:**
- **The status line.**
- **§2.1:** the playbook is about 150 lines.
- **§9:**
  - **the milestone table:** M4b is marked done, and there's a new M4c row;
  - **"How the history reads"** gains:
    - every file and hunk belongs to one feature;
    - a screen lands with its route, and a file with its first user;
    - tests land with their features;
    - leave out, never rename;
    - records land on their dates;
    - the storefront features' dates;
    - docs cite only what's there;
    - the shape of a working day;
    - messages written from their own diff;
  - **"The history checks at M4":**
    - the tree check covers M4c's bundle;
    - the feature table covers every §4 feature;
    - **new:** every route has its screen; files land with their first user; tests land with their features; messages match their commits; records land on their dates; docs cite only what's there;
    - the shops check adds streets, zip codes, count phrases and a substitution scan;
    - the rhythm adds weekdays and evenings;
    - the no-trace check covers M4b's replay.
- **§10:**
  - the opening names §10.13;
  - **new:** §10.13, "Before M4c: the last edits", in parts A to F.

**`instructions/START_HERE.md`:**
- **How:** a new "M4c" line.
- **Rules:** the example clock applies at the base commit.
- **The milestone report:** it covers M4c.

## When it's built

- **Every check re-runs** on a fresh clone of the base commit and passes:
  - builds, typechecks and tests;
  - browser journeys in both modes;
  - parity rows, audits and the bilingual sweep;
  - the seed report and the parity test.
- **Write `wip/M4c_report.md`** with:
  - **the edits:** per part of §10.13, the files changed and their lines, and any item you couldn't make as written, with the reason;
  - **the hashes:** the new pre-replay tip's commit and tree hashes, the new bundle's path and sha256, and the base commit's hash and tree hash;
  - **the history:**
    - the commit count and date range;
    - the authors and committers table;
    - commits by hour and by weekday;
    - the most common three-word message openings;
  - **§9's tables:**
    - features;
    - tests;
    - shops, with the streets and zip codes;
    - the 30-commit sample;
  - **the marked hit lists:**
    - the count phrases;
    - the substitution scan;
    - the date scan;
  - **each history check's result,** with the commands you ran, and the output of `git reflog`, `git stash list` and `git fsck --unreachable --no-reflogs`;
  - **the clean-clone run and the second copy;**
  - **the three figures** at the base commit, per workspace and in total;
  - **the search's result,** with every pattern hit, its file, line and mark;
  - **anything new in `wip/build_decisions.md`.**
- **One correction:** in `wip/M4b_report.md` and `wip/build_decisions.md`, the pickup comment's change comes from product.md §10.12 F, not from a chat. Please say so in both.
- **Then stop.** The base is frozen. Nothing changes in the repo after M4c without a new note from us.
