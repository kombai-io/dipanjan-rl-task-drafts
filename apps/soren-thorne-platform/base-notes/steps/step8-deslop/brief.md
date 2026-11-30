# Shared brief: step 8, the deslop pass on V3's tip

You're one of five editors. Each takes one area of a repo (your area is in your own prompt). You find text that reads as machine-written, wrong or contradictory, fix it in your own scratch clone, and write one findings file. The author then merges the five diffs, runs every check and sends the result to the builder as a patch.

**For us only.** This brief, `authoring_notes.md` and your findings file explain why things matter. None of that reasoning goes into the repo. Your edits do go into the repo, so they must read as a real team's ordinary tidy-up.

## The repo

- **Source:** `<workspace>/20261108_Working Repos for RL Problems/1_V3. SørenAndThorne`, branch `main` at `c717479` (tree `bde92fb`). **Read-only.** Never write, check out, commit or run npm there. Use `export GIT_OPTIONAL_LOCKS=0`.
- **Your clone:** make it with `git clone -q --no-local --no-tags --single-branch "<source>" "<your dir>/clone"` under `<scratch>/…`. Edit files there only. Don't commit. Don't run `npm ci`; the author builds and tests the merged result.
- **What it is:** a retail platform for Søren & Thorne, a womenswear business in Brooklyn with three shops: Red Hook (since May 2024), Fort Greene and Greenpoint (both since October 2026). It has a storefront and customer account (`apps/web`), a staff Shop Desk (`apps/desk`), a back office (`apps/office`), two UI kits, `packages/shared`, a Fastify `server`, and two local mocks: `shop-system` (point of sale) and `messaging` (email and SMS).
- **Only the tree ships,** as one commit. History doesn't matter; judge the files as they are.
- **Who reads it:** a capable engineer given a brief close to `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261121_hardeningTask1/3_task1_redesign/task/instruction.md` (read it). It sends them to `docs/`. Staff-facing screens are also judged from screenshots, so seed text that shows on the desk and office counts as copy.

## The goal

The repo should read like a small, competent team's repo: uneven, plain, specific, sometimes terse. Fix what gives it away as generated or careless:
- **Machine tells:** stock phrases ("seamlessly", "robust", "ensures", "leverages", "comprehensive"), not-X-but-Y contrasts, forced threes, a one-line summary closing every section, "Open… Check…" endings, every file in an area following one template, headings that don't match their content, emphasis everywhere. If the Skill tool lists `humanizer:humanizer`, load it once for its list of tells; don't run it over whole files.
- **Uniformity is itself a tell.** Ten page guides with identical skeletons, or seed rows whose times step in lock-step, read as generated. Vary shape and length where a real team would. Don't flatten everything into one new house style.
- **Wrong or contradictory:** a fact stated two ways, a dead path or name, a person not on the staff list, a number that doesn't match the code, Spanish that drops or changes meaning, an unused key or helper, copy that belongs to another feature.
- **Smallest edit that fixes it.** Keep what's fine. A guide that's plain and accurate stays as it is, even if you'd write it differently.

## What you must not change

1. **The planted parts.** Read the table at the top of `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261123_SorenThorneAtScale/authoring_notes.md`, and `_forcodex/instructions/product.md` §4.1–4.10 in the same folder. In short: the storefront shows one shop's stock and describes one shop on the product page, cart, confirmation, lookup, account and messages; the desk's queue and buttons work on whole reservations, and its stock lookup has one column; deliveries and counts, the hold slip, the wishlist digest and the account's reservation change read one fixed shop (Red Hook); the October 2026 features read the signed-in staff member's shop; `alerts.shops` is stored but unused; a parked pop-up spec and an unused `StoreSwitcher` are decoys; two UI kits. **Never make any of these more or less one-shop, and never reword the text that describes them in a way that changes what it says.**
2. **No new cues.** The step 7 read removed text that hints at what's tested. Don't add any back. In particular, never write: anything about tasks, agents, tests-to-come, rubrics, scoring, captures or a multi-shop design to come; "for now", "still", "TODO", "not yet", "the API supports X but the screen doesn't"; lists or contrasts that sort features into one-shop and per-shop groups; build words (milestones, batches, phases, "carried", "padding", "top-up", Codex, Claude); notes on what a seeded record is for. The brief at `expansion/step7_reads/brief.md` (same folder) has the full list of lenses; read its "Your two jobs" section.
3. **Carried files and strings.** These are exact copies of V2 (`<workspace>/20261108_Working Repos for RL Problems/1_V2. SørenAndThorne`, tag `release-2026-11-21`; read with `git -C <V2> show release-2026-11-21:<path>`): the support tickets, the Slack export, the Greenpoint ops notes, decisions 0001–0009, the analytics note, the brand guide, `docs/shop-system.md`, and the help answers in `apps/web/src/content/help/`. Storefront UI strings that match V2 word for word are carried too. Don't edit any of them. If one has a real problem, list it.
4. **The date rule.** Nothing dated before October 2026 names Fort Greene or Greenpoint, and nothing dated before June 2026 names the pop-up, in code, data, tests or docs. The four pre-October features and the October features keep their dates.
5. **The four clocks:** Sat 14 Nov 2026 2pm and 5:30pm, Wed 25 Nov 2026 2pm, Sun 6 Dec 2026 3pm (New York). Never add one. Seeded states at those times must not move.
6. **Copy, not look.** Step 7a just restyled the desk and office; any further UI work comes after this pass, on top of it. So you may fix copy anywhere, including in files step 7a touched (`git -C <source> diff --stat 0b25731 c717479` lists them), but don't change layout, styling or components: no CSS edits, nothing under `packages/legacy-ui/`, and in `packages/ui/` only copy. A look or layout problem goes under "For the UI thread".
7. **Off-limits for edits here:** IDs, refs, SKUs, quantities, prices, stock, dates and times that a test, a fact or a seeded state depends on; route paths; i18n key names (unless you're deleting an unused key in both languages); exported names that other code imports.

## Seed text

Seed records show on screens, so templated seed text is slop. Rules:
- Text fields (notes, reasons, messages, names, phone numbers, email local parts) may change if no test, audit or doc asserts the exact value. Grep the clone for each value before you change it.
- Times may change only within the same day, never across one of the four clocks on that date, and only where nothing asserts them.
- Never change refs, IDs, quantities, stock, prices, or which shop a record belongs to. Never touch the 40 carried products or the seven carried reservations (seed_constraints.md §8, same folder's `_forcodex/instructions/`).
- If a seed fix needs more than that, list it; don't do it.

## i18n and tests

- English and Spanish must keep the same keys (`npm run check:i18n`). Edit both languages together. Spanish should say what the English says, in a natural register.
- The e2e tests find elements by role and visible text. If you change a string a test matches on, update the test in the same edit and list it.
- `npm run audit:*` scripts check page docs exist for each page, raw strings, labels and more (`scripts/audit-source.ts`). Don't delete or rename a page guide.

## What to do

1. **Start from the known items** for your area (your prompt lists them, from `expansion/step7_reads/README.md`'s deslop list, the earlier reads in `expansion/post_m4_reads/`, and review rounds). Check each on the tip: fixed already, still there, or changed. Fix the ones still there.
2. **Then read your whole area** for anything else under "The goal". Read every file, not a sample.
3. **Edit in your clone.** Keep each file's existing format (line wrapping, list style, quotes). Prettier skips `.md`, `.mdx` and `.json`; TS and TSX must stay Prettier-clean (100 columns).
4. **Produce your diff:** `git -C <clone> diff --stat` and `git -C <clone> diff > <your dir>/<your-area>.patch`.

## Your output

Write one file, `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261123_SorenThorneAtScale/expansion/step8_deslop/<your-area>.md`:
1. A heading with your area and `c717479`, the patch path, `git diff --shortstat`, and a one-line count: known items (fixed here / already fixed / left), new edits.
2. **Known items:** `| Item | Status on the tip | File:line | What you did |`.
3. **Edits:** `| # | File:line | Kind (tell / wrong / contradiction / unused / uniform) | Before (short quote) | After (short quote) | Why it read as slop |`. Group repeated edits ("12 guides: dropped the closing summary line").
4. **Listed, not edited:** carried-file problems, seed fixes beyond the rules, anything that would touch a planted part, anything for the UI thread. One line each, with why.
5. **Cross-area:** any file outside your area you had to touch (for example a test asserting a string you changed), so the author can merge cleanly.
6. **Self-check:** confirm you grepped your diff's added lines for the words in "No new cues" and for Fort Greene, Greenpoint, Red Hook and pop-up, and say what each hit is.

Then reply to the author in under 250 words: the counts, the five biggest changes, anything you weren't sure was safe, and the patch path.
