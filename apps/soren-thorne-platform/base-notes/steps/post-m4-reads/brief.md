# Shared brief: the post-M4 reads of the Søren & Thorne base

You're one of four readers. Each covers one area of a frozen repo (your area is in your own prompt) and reads it for two things at once:
- **test cues**;
- **slop:** copy and docs that read as generated or careless.

Your findings feed one note that asks the builder to fix them in a single last rebuild of the repo's history. You write nothing in the repo.

## The repo and the rules

- **Repo:** `<workspace>/20261108_Working Repos for RL Problems/1_V3. SørenAndThorne`, branch `main` at `29e92e8` (frozen; the working tree is clean). It's a retail platform for Søren & Thorne, a womenswear business with three Brooklyn shops: Red Hook (the original), Fort Greene and Greenpoint. It has a storefront and account (`apps/web`), a staff Shop Desk (`apps/desk`), a back office (`apps/office`), two kits (`packages/ui`, `packages/legacy-ui`), `packages/shared`, a Fastify `server`, and two local mocks (`shop-system`, the point-of-sale sandbox, and `messaging`, the email and SMS sandbox).
- **Read-only:** set `export GIT_OPTIONAL_LOCKS=0` and use only read commands: `git grep`, `git show`, `git log` and `git ls-tree`, plus reading files from the working tree. Never check out, commit, stash or write anywhere in the repo. Put any scratch files under `<scratch>/…`.
- **Carried files are exact copies,** of `<workspace>/20261108_Working Repos for RL Problems/1_V2. SørenAndThorne` at tag `release-2026-11-21`. They're never edited.
  - **Which ones:** the 39 support tickets, the marketing Slack export, both Greenpoint ops notes, decisions 0001–0009, the analytics note, the brand guide, and `docs/shop-system.md`. The shop-system doc is allowed path updates and a few new paragraphs, as is the brand guide's line 32.
  - **How to tell:** a doc that's byte-identical to a file in the V2 tag is carried. Don't propose edits to carried text. Do flag a carried file that differs from V2 beyond those allowed path edits.

## What's planted (keep it; don't "fix" it)

The base deliberately reproduces one-shop behaviour that a later change must fix. Read `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261123_SorenThorneAtScale/authoring_notes.md`, the table at the top: it lists every planted part and what it tests. It's for you only. Never quote it into findings as text for the repo.

In short:
- the storefront lists only the selected shop's stock;
- the product page, cart, confirmation, lookup, account and messages describe one shop;
- the desk's queue and buttons work on whole reservations;
- deliveries and counts, the hold slip, the wishlist digest and the account's reservation change (features from before October 2026) read one fixed shop (`DESK_SHOP`/`HOME_SHOP`, Red Hook);
- features from October 2026 onwards (returns, desk gift cards, open issues, event check-in, customer requests, store credit, and hem tickets' shop) read the signed-in staff member's shop and are already right;
- a parked pop-up spec and an unused `StoreSwitcher` are decoys.

Docs may describe all of this as it is. Page docs document behaviour "as it is", and staff tickets and the `#shop-floor` Slack export show the confusion in staff's own words, without stating a fix.

## Lens 1: test cues (anything that hints the repo is a test, or maps the traps)

Flag:
1. **Words about the setup:** anything that mentions tasks, agents, benchmarks, rubrics, graders, scoring, captures or screenshots for review, or a multi-shop design to come.
2. **Build-process words:** milestones (M0–M4, M3x), phases, tracks, batches ("batch2", "batch two"), "foundation" or "depth" as a build stage, the "top-up", "the reserve", "padding", line counts or line targets, and Codex or Claude. This applies in file names and identifiers too.
3. **Text that points at a planted part as a defect,** says what its fix is, or tells the reader to check other shops, e.g. "TODO: support all shops", "this only handles Red Hook for now", "should use the session's shop". Staff complaining in tickets or Slack without a fix is fine and intended.
4. **Text that lines up one-shop parts and already-right parts side by side,** so it reads as a map of which features are wrong. For example, a list like "deliveries use Red Hook; returns follow the signed-in shop". One mention in a natural place is fine. A tidy contrast or a list is a cue.
5. **The fixed clock times:** read `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261123_SorenThorneAtScale/_forcodex/instructions/seed_constraints.md` §1 for the four capture clocks. Flag any of them outside carried or derived seed data, and any test that walks a seeded scenario at one of those times.
6. **Unnatural precision,** such as seeded records named or commented for their role ("the split reservation for the test", "CU7's case"), or docs that explain exactly which seeded customer shows which state.

## Lens 2: slop (copy and docs a real small team wouldn't write)

Flag:
- **Generated-looking prose:**
  - templated sections repeated across files with only nouns swapped;
  - lists built mechanically from file or test names;
  - sentences with missing words or empty template slots ("in .");
  - slug-like phrasing ("2026 10 greenpoint");
  - stock AI phrasing ("seamlessly", "robust", "leverage", "comprehensive", "ensures that", "it's important to note");
  - forced triads;
  - one-line closers.
- **Padding:** docs much longer than their subject needs, or saying the same thing twice.
- **Register:** text that breaks the brand guide (`docs/brand/voice-and-look.md`), or that's off-register for its kind (a staff ticket that reads like a spec, a decision record that reads like marketing).
- **Facts:**
  - dates, bylines or versions that contradict each other or the feature's date;
  - docs referring to code that doesn't exist;
  - broken links;
  - wrong file paths.
- **UI copy** (only if your area includes it): inconsistent terms, unclear labels, Spanish that doesn't match the English, or AI tone.

## Already known (don't re-report)

- the replayed git history: times, templated commit messages, file ordering;
- `batch2`, `batch-two`, `foundation` and `depth` in file names, function names and spec names;
- the playbook's "Releasing the platform" list, built from test titles, with three broken bullets;
- `packages/ui/src/work.test.tsx:189` "all three SVG charts".

## Output

Write your findings to `<scratch>/…` as a table with these columns:

| # | File:line | Lens (cue/slop) | Kind | Severity (must/should/nit) | What's wrong | Suggested fix |

- **Severity:**
  - **must:** a test cue, a planning word, a broken sentence, or a factual contradiction;
  - **should:** clear slop or padding;
  - **nit:** small.
- **File:line:** quote no more than a short phrase as evidence.
- **Suggested fix:** give it as replacement wording or an action ("cut the list", "rewrite as one sentence"). Never mention traps or tests in the suggested text.
- **After the table:** add a short "patterns" section for any problem that repeats across many files (e.g. "all 31 release notes open with the same sentence shape"), with a count and two examples, and a "read" section listing what you read in full and what you sampled.

Then reply with a summary of no more than 200 words: the counts by severity, the worst five findings with file:line, and any pattern that spans many files.
