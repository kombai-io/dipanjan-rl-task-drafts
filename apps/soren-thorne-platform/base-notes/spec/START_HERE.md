# Start here: build the Søren & Thorne platform base

You're building the base repo for a scaled-up version of an existing design task.

**What it is:**
- A retail platform for Søren & Thorne, a womenswear business with three Brooklyn shops.
- About 51k lines of code by the end of M3x, and at least 50k by the count in product.md §2.1.
- It has a storefront and customer account, a staff Shop Desk, a thin back office, a Fastify server, a local mock of the shop system (their point-of-sale vendor), and a local mock of the email and SMS provider.

**What it must do:** reproduce today's one-shop behaviour exactly. It's the starting point for a later change, not the change itself, so don't build any multi-shop features.

## This folder

| Path | What it is | You |
|---|---|---|
| `instructions/START_HERE.md` | This file: what to build, where, how, the rules, and what to report | Read |
| `instructions/product.md` | The spec, and the source for everything you build | Read |
| `instructions/seed_constraints.md` | The times the platform will be looked at later, and what the seed must make true at each | Read |
| `incoming/` | What we deliver during the build: the two mockups, in `incoming/design/`, by M3; and our notes to you, in `incoming/notes/` | Read |

This whole folder is read-only for you; you write nowhere in it. If something here looks wrong or contradictory, log it in `wip/build_decisions.md` in your own folder (below), leave us a note ("Notes between us"), and say so in your next report.

**The current site** means `<workspace>/20261108_Working Repos for RL Problems/1_V2. SørenAndThorne`, at tag `release-2026-11-21`. Read it; never change it.
- It's the source of truth for every fact, record, doc and customer-facing string you carry over.
- It's also the source for the tokens and components you port.

## Who does what

| Work | Who | When |
|---|---|---|
| The base repo: apps, server, sandbox, seeds, docs, and the `build` and `start` commands (no Docker image) | You | M0 to M4 |
| The seed generator, history builder, line counter, parity test and seed report, in your `setup/` folder | You | By M4; the line counter from M0 |
| New photos: product, colourway, editorial and the Red Hook shop photo (product.md §3.4) | You | `shops/red-hook.jpg` by M1; the rest by M3 |
| The two mockups, into `incoming/design/` | us | By M3 |
| M3x: batch 1, formatting, batch 2 and the top-up (M3x-3, product.md §10.10), all done | You build; we spec | Between M3 and M4 |
| A sizing check on the later change | us | At the end of M3x-2, before the freeze |
| A read of the repo for test cues, a copy pass, and a check against the current site's data | us | After M4 |

## Where

You write in exactly two places.

1. **The repo:** create a new git repo at `<workspace>/20261108_Working Repos for RL Problems/1_V3. SørenAndThorne/`, next to `1_V2`. It's the only thing you create in that folder; change nothing else there.
2. **Your own folder:** `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Codex/20261124_SorenThorneAtScale/`. Create it with three subfolders.
   - **`setup/`** holds everything that serves the repo but must never be in it:
     - the seed generator and the history builder;
     - the line counter (`count_lines.sh`);
     - the parity test and the seed report;
     - `parity.md`;
     - `images.md`, your image prompts and log;
     - `base_commit.txt`.

     The specs call this "the setup folder", and `setup/…` paths mean this folder. Its scripts work on the repo by path.
   - **`wip/`** holds your working notes:
     - plans and progress notes, as you need them;
     - one report per milestone (`M0_report.md` to `M4_report.md`);
     - `build_decisions.md`: every spec point you had to decide or found contradictory, and every image stand-in.
   - **`notes_for_claude/`** holds your notes to the planning side (below).

## Notes between us

Each side writes only in its own space and reads the other's.

| Direction | Where | Who writes |
|---|---|---|
| Our notes to you | `_forcodex/incoming/notes/` | us; read-only for you |
| Your notes to us | `notes_for_claude/` in your own folder | you |

- **Format:** one file per note, named `YYYY-MM-DD-NN-topic.md`, never edited after it's written. A reply is a new note that cites the earlier one by file name.
- **When to read ours:** before you start each milestone, and whenever you're blocked on a question you've asked us.
- **When to write one:** a question only we can answer, a contradiction in the instructions, something you need from us (such as the mockups), or a heads-up we should know before your next report.
- **What a note doesn't do:** it doesn't change the spec. If our reply changes a file in `instructions/`, the note says which file changed and how, and that file is the one you follow.
- **While you wait for a ruling,** carry on with work that doesn't depend on it. Log what you're holding in `wip/build_decisions.md`.
- **Nobody is pinged automatically.** Mention a new note in chat, so it gets relayed.

## How

- **Order:** follow product.md §9: Phase 0, then the Customer and Shops-and-office tracks, then shared hardening, milestones M0 to M4.
- **Design system:** port the current site's tokens verbatim, and rebuild its components in React (product.md §3). No redesign, and no new colours or fonts.
- **One clock:**
  - in the browser, `?now=`, passed as `asOf` on every request;
  - on the server, `server/lib/clock.ts` (`asOf`, then `ST_CLOCK`, then the real time) for every route and job;
  - every write to the shop system carries `at` (product.md §5.1, §7);
  - the server, the sandbox and every job run with `TZ=America/New_York` (product.md §7).
- **Running it:** `npm run build` builds every workspace. `npm run start` serves the built platform, offline after `npm ci` (product.md §9). It runs on the default ports or the `WEB_PORT`, `DESK_PORT`, `OFFICE_PORT`, `API_PORT`, `SANDBOX_PORT` and `MESSAGING_PORT` overrides, read at start, so two copies can run side by side (§2). It sets `ST_DEV_LOGIN=1` so dev sign-in works, and seeds from the committed seed when there's no data. Don't build a Docker image; a container is made later, outside this work.
- **Formatting:** Prettier with the repo's config (product.md §2). Keep `npm run format:check` passing. The ignore file works by folder and file type only. Carried sources are formatted too, and parity compares them against the current site's files formatted the same way (product.md §2).
- **Real features end to end,** with no stubs. Every workspace builds, typechecks and passes its tests.
- **Tests for `pickup.ts` and `time.ts`:** write your own from the current site's code, which has no tests. Use ordinary dates.
- **Size:** count lines with `count_lines.sh` (product.md §2.1). Target at least 50k by the end of M3x. At every milestone, report three figures: the measure, the measure without the mocks (`shop-system/` and `messaging/`), and raw lines with tests (§2.1). Compare each workspace with §2.1's expected mix. A shortfall changes scope (more real features in the thinner areas), never padding.
- **Batch 2's acceptance** (M3x-2, done; product.md §10.4): the strict total is at least 50k, every workspace is at its floor or within 10% of it, and every item in §10.5–10.8 meets the depth bar. Measure after each item and log its lines. Build from the reserve (§10.9), in order, only for a workspace still short. If the reserve runs out first, stop and report.
- **The top-up's rule** (product.md §10.10), which replaces batch 2's for M3x-3. No workspace appears in it:
  1. do row 0's fixes first;
  2. build the list in order, whatever workspace each item is in;
  3. measure after each item. Finish the item in progress, then stop at 50,500 strict or more;
  4. if the list runs out first, stop and report.

  §2.1's figures are the expected mix. Nothing gates on a workspace.
- **Images:** generate the new photos yourself, as product.md §3.4 lists them. Carried images stay exactly as they are.
  - Use your own image model first, as cheaply as still holds the studio look.
  - Use Higgsfield (CLI) only for important or large pieces that need higher quality, such as the new editorial and the Red Hook shop photo.
  - If your own model isn't available, use Higgsfield. If neither is, use a stand-in (an existing studio shot) and log it in `build_decisions.md`.
  - Make `shops/red-hook.jpg` by M1, then don't change it: the mockups are drawn from it.
  - Strip all metadata (C2PA, EXIF, XMP) from every generated image before committing it, so nothing records how it was made.
  - Log each image's prompt and tool in `images.md`, and look at each one before it ships.
- **Mockups:** two arrive from us in `incoming/design/` by M3. Commit them to `docs/design/` through the history builder.
- **After M3, M3x** (product.md §10): build batch 1 (M3x-1), re-run M3's checks, measure, then stop and report. Then adopt the formatting in product.md §2 as its own step (M3x-f): one formatting-only commit, all checks re-run, the three figures reported, then stop. Batch 2 (product.md §10.4–10.9) is written in, sized from the formatted tree's figures. Build it (M3x-2) to §10.4's acceptance, then stop and report again for the sizing check. Then the top-up (M3x-3, §10.10) to its threshold, then stop and report. Wait for the go before freezing the base at M4.
- **M4** (product.md §9 and §10.11): on the go, make the three fixes first and re-run every check. Then replay the history, run the history checks and freeze the base.
- **M4b** (product.md §9 and §10.12): on the go, make §10.12's edits on top of the pre-replay tip and re-run every check. Then rebuild the history by §9's rules, run every history check and freeze the base again.
- **M4c** (product.md §9 and §10.13): on the go, make §10.13's exact edits on top of M4b's edited tip, re-run every check and measure. Then rebuild the history by §9's rules and run every history check.
- **M4d** (product.md §9): on the go, no edits. Keep M4c's installed history as a new bundle, then rebuild the history from the tip of `setup/pre-replay-m4c-2.bundle` by §9's rules and run every history check.
- **M4e** (product.md §9): on the go, no edits. Keep M4d's installed history as a new bundle, then rebuild the history from the tip of `setup/pre-replay-m4c-2.bundle` by §9's rules, so that every commit installs and builds. Run every history check and freeze the base. It's the last replay.

## Rules

- **Writing:** you write only in the new repo and your own folder (`<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Codex/20261124_SorenThorneAtScale/`), which includes `notes_for_claude/`. Everything else is read-only, including this `_forcodex/` folder and the current site. No remote and no push.
- **Nothing in the repo may mention** tasks, agents being tested, rubrics, graders, captures, a multi-shop design to come, these notes, the notes folders, or the planning side. That covers files, comments, data, tests, commit messages, and branch or tag names.
- **Tests inside the repo** never use the times in seed_constraints.md §1 and never walk its scenarios. Tests that check the seed against seed_constraints.md live in the setup folder only.
- **Before each milestone,** search the repo and its history for those words and those times, and report the result. The times may appear only where seed_constraints.md §1 allows them (in carried or derived seed data, each verified against its source). Report those hits separately; any other hit fails. At M4 the search also covers planning terms (product.md §9, "The history checks at M4").
- **Commit messages** read like the shop's own developers wrote them. At the base commit, examples in the README and `.env.example` use `2026-11-19T11:30`; earlier versions follow product.md §9, "Records land on their dates".
- **Exactness:** the "must match exactly" parts of product.md §8 are exact. Where it says "may invent", invent within seed_constraints.md.

## Report at each milestone

Write it to `wip/M<n>_report.md` in your own folder, and give the same summary in chat:
- what's done;
- `count_lines.sh`'s three figures (the measure, without the mocks, raw with tests), per workspace and in total, against product.md §2.1's expected mix; at M3x-2 and M3x-3, also each item's lines (product.md §10.4, §10.10); at M4, M4b and M4c, the fixes' or edits' lines and each history check's result (product.md §9, §10.11–§10.13); at M4d and M4e, each history check's result (product.md §9);
- build and test status;
- the parity checklist's progress;
- the result of the search for those words and times;
- anything new in `wip/build_decisions.md`.
