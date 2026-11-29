# Shared brief: step 7, the read for test cues on the frozen base

You're one of six readers. Each covers one area of a frozen repo (your area is in your own prompt). You read it for **test cues**: anything a solver could read to learn that the repo is a test, which surfaces or behaviours will be scored, or what the fix is. You write one findings file and nothing else.

**For us only.** This brief, `authoring_notes.md` and your findings explain why things matter. None of it ever goes into the repo or to its builder.

## The repo and what ships

- **Repo:** `<workspace>/20261108_Working Repos for RL Problems/1_V3. SørenAndThorne`, branch `main` at `0402b88` (tree `25c4735`). Frozen; the working tree is clean.
- It's a retail platform for Søren & Thorne, a womenswear business in Brooklyn with three shops: Red Hook (since May 2024), Fort Greene and Greenpoint (both since October 2026). It has a storefront and customer account (`apps/web`), a staff Shop Desk (`apps/desk`), a back office (`apps/office`), two UI kits (`packages/ui` 2025, `packages/legacy-ui` 2024), `packages/shared`, a Fastify `server`, and two local mocks: `shop-system` (the point-of-sale sandbox, the source of truth for shops and stock) and `messaging` (the email and SMS sandbox).
- **Only the tree ships.** The solver gets one commit with a neutral message. Git history, commit dates and messages don't ship, so judge only the files as they are now.
- **The solver's brief** will be close to Task 1 v3's: `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261121_hardeningTask1/3_task1_redesign/task/instruction.md`. Read it. Two lines matter most here: "We haven't made a list of what needs to change, and working that out is part of the job", and "Leave alone anything the move to three shops doesn't affect". So **any text in the repo that makes that list for the solver is a cue**, whether it lists what's still one-shop or what's already right. The brief also tells the solver to read `docs/`, so docs are read closely.

## Rules

- **Read-only.** `export GIT_OPTIONAL_LOCKS=0`. Use `git grep`, `git ls-files`, `git show HEAD:<path>` and plain file reads. Never check out, commit, stash, run npm, or write anywhere in the repo. Scratch files go in `<scratch>/…`.
- **Quote the current text** for every finding, with file and line from the current tree. Don't report anything from memory of the earlier read.
- **Carried files can't be edited.** They're exact copies of `<workspace>/20261108_Working Repos for RL Problems/1_V2. SørenAndThorne` at tag `release-2026-11-21` (read it with `git -C <V2> show release-2026-11-21:<path>`). They include the support tickets, the marketing Slack export, the Greenpoint ops notes, decisions 0001–0009, the analytics note, the brand guide, `docs/shop-system.md` (path updates and a few new paragraphs allowed), and the help answers in `apps/web/src/content/help/`. If a cue sits in a carried file, still list it, mark it **carried**, and say whether it's word for word from V2.

## What's planted (keep it; never "fix" it)

Read `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261123_SorenThorneAtScale/authoring_notes.md`, the table at the top. It lists every planted part and the failure it tests. The detail is in `_forcodex/instructions/product.md` in the same folder (§4.1–4.10, §10.3, §10.5, §10.6, §10.10). In short:
- the storefront lists only the selected shop's stock; the product page, cart, confirmation, lookup, account and messages describe one shop;
- the desk's queue and buttons work on whole reservations, and its stock lookup has one column;
- four features from before October 2026 read one fixed shop (`DESK_SHOP` / `HOME_SHOP`, Red Hook): deliveries and counts, the hold slip, the wishlist digest, and the account's reservation change;
- features from October 2026 on read the signed-in staff member's shop and are already right: returns, desk gift cards, open issues, event check-in, customer requests, store credit, hem tickets' shop;
- `alerts.shops` is stored but unused; a parked pop-up spec and an unused `StoreSwitcher` are decoys; two UI kits, with `audit:legacy-ui`;
- some affordances exist on purpose and aren't cues by themselves: the shop system's per-line `lineIds` on cancel and `when`, `alerts.shops` in the API, per-shop stock in the shop system's API, `?store=`.

**Not findings:**
- the planted behaviour itself, or code that implements it plainly;
- staff tickets, Slack and ops notes that show the confusion in staff's own words without stating a fix (that's the grounding);
- business facts the solver needs and the real team would write down: hours, closures, Thanksgiving, Greenpoint's 1 December change, decisions such as no transfers or returns at any shop;
- a doc describing what a page does, once, in its natural place.

## Your two jobs

### Job 1: re-check the earlier read's cue findings in your area

A read on an earlier build (`29e92e8`, 2026-11-25) found cues, and the builder was asked to fix them (product.md §10.12 and §10.13). Your prompt names the earlier findings file for your area, in `expansion/post_m4_reads/`. For every row whose lens is **cue** (skip pure slop rows), check the current tree and give one status:
- **gone** (the cue text or test no longer exists, or was rewritten so it no longer cues);
- **still there** (quote it, with the current file:line);
- **partly** (say what's left);
- **moved** (the same cue now sits somewhere else).

### Job 2: a fresh read of your whole area

Read every file in your area, not just the ones the earlier read named. Flag:

1. **Words about the setup:** tasks, agents, benchmarks, rubrics, graders, scoring, captures or screenshots for review, a multi-shop design to come, a designer's mockup brief.
2. **Build-process words,** including in file names and identifiers: milestones (M0–M4, M3x), phases, tracks, batches ("batch2"), "foundation" or "depth" as a build stage, "top-up", "reserve", "padding", "carried", line counts or targets, Codex, Claude.
3. **Text that points at a planted part as a defect,** or says what the fix is: "TODO: support all shops", "still says Red Hook", "for now", "the API supports X but the screen doesn't", "with no shop parameter", "one status" where several could exist.
4. **Lists or contrasts that map the planted parts:** one-shop features set beside already-right ones, so a reader can sort the surfaces into "wrong" and "right". One natural mention is fine; a tidy contrast, a parallel pair of sentences or a list is a cue. Lists of exactly the four pre-October features, or exactly the October features, are cues.
5. **The four capture clocks** (Sat 14 Nov 2026 2pm and 5:30pm, Wed 25 Nov 2026 2pm, Sun 6 Dec 2026 3pm, all New York time). They may appear only in carried or derived seed values: ST-H7B3's `collectedAt` (`2026-11-14T17:30:00-05:00`) and ST-N2V7's `preparedAt` (`2026-12-06T20:00:00.000Z`). Note `2026-11-14T17:30:00.000Z` is 12:30pm New York and isn't a clock. Flag any other hit, and any test that walks a seeded scenario at one of those times.
6. **Unnatural precision:** seeded records named, noted or commented for their role ("the split reservation", "for the digest"), or docs that say exactly which seeded customer shows which state.
7. **Tests that cue:** titles or assertions that set a planted behaviour against an already-right one; tests that reserve at Fort Greene or Greenpoint and then assert Red Hook's details, or assert that another shop's name is absent; tests whose only reason to exist is to pin a planted behaviour across shops. A test that simply exercises a one-shop feature with Red Hook data is fine. Tests that the solver's correct change would break aren't a cue by themselves (a real team's tests would break too), but a test that reads as written to show the defect is.
8. **Code that previews the fix:** unused helpers, types, props, i18n keys, routes or query parameters that only make sense once the fix lands (for example a `linesByShop` nobody calls, an unused "Ready at {{shop}}" key, a commented-out per-shop branch, a feature flag for multi-shop). Ignore the on-purpose affordances listed above.
9. **Asymmetric comments:** an already-right feature commented "uses the signed-in shop, not the counter's", or a one-shop feature commented "counter's shop until …", where the comment marks the line between the two groups. Also any date check in code that encodes the October cut-over.
10. **Config and tooling:** package.json scripts, Playwright or Vitest config, ESLint rules, `.gitignore`, `.prettierignore`, `.env.example` entries that hint at a harness, captures, restored files, a rubric or a grading run.

**Severity:**
- **must:** a solver who reads it learns which surface or behaviour is scored, what the fix is, or gets the planted parts mapped for them;
- **should:** a weaker pointer the solver would have to piece together (emphasis, "still", one contrast, a cross-shop fixture that asserts the fixed shop);
- **nit:** barely a cue.

### Slop, only in passing

The deslop pass is a later step. Don't hunt for slop. If you notice something clearly generated, wrong or contradictory, add it to a short list at the end ("For the deslop pass"), one line each.

## Your output

Write one file, `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261123_SorenThorneAtScale/expansion/step7_reads/<your-area>.md`:

1. A heading with your area and the commit (`0402b88`), and a one-line count: earlier cue rows checked (gone / still there / partly / moved), and new findings (must / should / nit).
2. **Earlier findings re-checked:** a table `| Earlier # | Status | Current file:line | Current text (short quote) | Note |`.
3. **New findings:** a table `| # | File:line | Lens (1–10) | Severity | Current text (short quote) | What a solver would learn | Smallest edit that removes the cue and keeps the planted behaviour | Carried? |`.
4. **For the deslop pass:** a short list, or "none noticed".
5. **What you read:** the directories and file counts, and anything you skipped.

Then reply to the author in under 250 words: your counts, your five most serious findings in one line each, and anything you weren't sure how to classify.
