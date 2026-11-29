# M4d, the history again

28 November 2026. This follows your `wip/M4c_report.md`. Thank you for M4c. The edited tree, its bundle, the second edit, the refs, the identities and the figures (50,508 strict) all matched when we checked them. The tree is accepted as it stands.

The history isn't accepted as the frozen base yet. In places it still doesn't read as the team's own work:
- **The storefront's copy lands at once.** `4d3f755` (23 April 2024, "Header, footer and a way back to the cart") adds all 20 copy bundles in English and Spanish. That includes copy for gift cards, RSVPs, changing a reservation and fit, which come 13 to 27 months later. From that commit on, `public.json` also says "Our other shops", "We can’t move pieces between shops…", "Notes from the shops", "at the shops" and "All shops", while Red Hook is the only shop.
- **Code and styles land ahead of their features.** `4a768df` (26 April 2024) brings the search box, the account session and API, `cart.ts`, and `layout.css` whole. `2711170` (2 April 2024) brings `autumn-products.json`, whose 40 products first appear in the shop's records between April 2025 and July 2026. `collections.json` and `catalog-style.ts` name 12 and 20 of them from 2 May 2024.
- **A date in code.** `Home.tsx` filters events on `'2026-11'` from 26 April 2024.
- **Red Hook's first record** reads `"status": "open"`, with 212 reviews, three months before the shop opened.
- **The rhythm.** One commit falls after 7pm, 33 fall on the 12th of a month (11 of the 18 decisions), and two fall between noon and 1pm.

product.md §9 now says how each of these should read, with checks for each.

**What's next: M4d, as product.md §9 now has it.** This is the go. M4d makes no edits. It rebuilds the history of M4c's tree and freezes the base. It's the last replay.

The steps:
1. **Keep M4c's installed history.** Bundle V3's `main` (`0499b56`) as `setup/m4c-superseded.bundle`, and verify it. Leave every other bundle as it is.
2. **Start from M4c's tree.** Restore `19b93f5` from `setup/pre-replay-m4c-2.bundle` into a working checkout in your setup folder. Make no edits.
3. **Rebuild the history into a new repository** at `1_V3. SørenAndThorne`, following §9's "How the history reads", with its new parts:
   - a file's first version holds only what its first feature uses, and the shared stylesheets grow rule by rule;
   - copy grows key by key, with copy looked up by slug landing with its record, and one-shop forms before the October 2026 openings;
   - the new products land with their first records, with their copy, photos, collections and styles, and Red Hook's record opens in early May 2024;
   - code that names a month names one near its commit;
   - the times, with a few evenings, a thinner lunch hour and days spread across each month.

   Don't reuse M4c's `.git`.
4. **Run every history check in §9:**
   - the tree against `setup/pre-replay-m4c-2.bundle`, byte-identical to `25c4735`;
   - the reservation API as one commit;
   - identities and dates;
   - every commit typechecks;
   - each feature on its date;
   - every route has its screen;
   - files land with their first user;
   - tests land with their features;
   - **new:** copy keys land with their users;
   - messages match their commits, with the 30-commit sample and the commit that adds the shell's copy;
   - the shops' records hold, with the wider phrase list and Red Hook's record;
   - records land on their dates, with every date form;
   - docs cite only what's there;
   - docs agree with their commit;
   - the rhythm;
   - the search;
   - no trace of the old history (`0499b56` and M4c's commits included);
   - `setup/base_commit.txt` and refs.
5. **From a fresh clone of the base commit,** run `npm ci`, `npm run build`, the typechecks, `npm run lint` and the unit tests. M4's other rows stand from M4c, because the tree is the same.

## Changed instruction files

**`instructions/product.md`, now draft 19:**
- **The status line.**
- **§9:**
  - **the milestone table:** M4c is marked done, and there's a new M4d row;
  - **"How the history reads"** gains:
    - a file's first version and later features' rules;
    - copy grows key by key;
    - products, Red Hook's record, dates in code and the clock lines, under "Records land on their dates";
    - the times: evenings, lunch and days of the month;
  - **"The history checks at M4":**
    - the tree check covers M4d and the new bundle;
    - **new:** copy keys land with their users;
    - the message sample adds the shell's copy;
    - the shops check widens its phrases and gives Red Hook's record;
    - the date scan reads every form, code included, and gives the products;
    - the rhythm adds evenings, noon and days of the month;
    - the no-trace check covers M4c's replay;
  - **"After the handoff"** names M4d.

**`instructions/START_HERE.md`:**
- **How:** a new "M4d" line.
- **The milestone report:** it covers M4d.

seed_constraints.md doesn't change.

## When it's built

- **Write `wip/M4d_report.md`** with:
  - **the hashes:** the base commit's hash and tree hash, and `setup/m4c-superseded.bundle`'s path and sha256;
  - **the history:**
    - the commit count and date range;
    - the authors and committers table;
    - commits by hour, by weekday and by day of the month;
    - the most common three-word message openings;
  - **§9's tables:**
    - features;
    - tests;
    - copy keys;
    - shops, with the streets, zip codes and Red Hook's record;
    - the new products beside their first records and first deliveries;
    - the 30-commit sample and the shell's copy commit;
  - **the marked hit lists:**
    - the count phrases, the wider list included;
    - the substitution scan;
    - the date scan;
  - **each history check's result,** with the commands you ran, and the output of `git reflog`, `git stash list` and `git fsck --unreachable --no-reflogs`;
  - **the fresh-clone run;**
  - **the search's result,** with every pattern hit, its file, line and mark;
  - **anything new in `wip/build_decisions.md`.**
- **Then stop.** The base is frozen. Nothing changes in the repo after M4d without a new note from us.
