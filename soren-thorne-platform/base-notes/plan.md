# Søren & Thorne at scale: plan

**Status:** decision memo for the owner. Revision 4, 2026-11-24; §2's figures updated 2026-11-25. The base is frozen at `d8e37ad` (after step 8a, 2026-11-29; tree `a641d4f`, 58,595 strict); before steps 7–8a it was frozen at `0402b88` (M4e, tree `25c4735`, 50,508 strict). `Handoff and pending tasks_20261128.md` has the status and the pending tasks after the freeze. §6's dates have passed. We changed nothing outside this folder.
- **Revision 1** (2026-11-23) came before the lab's CTO set the bar.
- **Revision 2** followed the lab's CTO: 50k+/2k+.
- **Revision 3** answered round 1 of the plan review ([review_log.md](review_log.md)).
- **Revision 4** answers round 2. The spec's open points moved here, into §7 (decisions 13–15).

**The target.** the lab's CTO, the lab's CTO, wrote on 2026-11-23 that "a 50K+ LOC codebase and 2K+ LOC of meaningful code changes should suffice", and the owner said to shoot for that. The lab's CTO liked:
- Fernwell's size, and its grader's partial credit and penalty weighting;
- Søren & Thorne's interconnected features, where one change reaches across the app.

He wants tasks that combine both, graded with "functional verification, partial credit, penalties, and deterministic checks wherever possible". He also asked for multimodal inputs and for trajectories.

**For comparison:** Søren & Thorne today is about 3,350 lines (`wc -l`) with a 1,001-line reference patch. Fernwell is about 132,000 lines with about 5,400 lines of product code in its patch.

**The files:**
- **For Codex:** the folder [_forcodex/](_forcodex/). Its `instructions/` holds [START_HERE.md](_forcodex/instructions/START_HERE.md), [product.md](_forcodex/instructions/product.md) and [seed_constraints.md](_forcodex/instructions/seed_constraints.md). `incoming/` gets the mockups by M3. The whole folder is read-only for Codex. It also needs read access to the current repo.
- **Where Codex writes** (The owner, 2026-11-24), only two places:
  - the repo, `1_V3. SørenAndThorne`, the only thing it creates in the working-repos folder;
  - its own folder, `_RLProposalAndReachOuts_Codex/20261124_SorenThorneAtScale/`, with `setup/` for the tooling and reports kept out of the repo, and `wip/` for its plans, notes, milestone reports and build decisions.

  Nothing of Codex's is written in this project.
- **Notes between us** (The owner, 2026-11-24): each side writes notes only in its own space and reads the other's.
  - We write in `_forcodex/incoming/notes/`.
  - Codex writes in `notes_for_claude/` in its folder.
  - Notes don't change the spec; a change to the Codex files goes through the reviewer as before.
  - **Our notes say what to build and where, never why** something is planted, what it tests or how it's scored. Decision 12 applies to notes too, and most of all to the first reply to Codex's spec review.
- **For us only:** [authoring_notes.md](authoring_notes.md).

## The short version

- **Same approach, half the size.** A spec-built replica, the method the team used for Fernwell, built here by Codex. It keeps the Søren & Thorne world and the task, rebuilt as a platform of about 52k code lines by one fixed measure (floor 50k, reached through M3x, the expansion after M3): storefront and account, a staff Shop Desk, a thin back office, a server, and a mock of the shop system. The change is still the move to three shops, targeted at 3k+ product lines changed (added plus removed) in a reference solution, and about 2.2k+ with whitespace ignored, with tests and translations not counted.
- **The grader gets a scripted layer and smaller penalties.** Scripted, functional checks run against the app at each clock, beside the judge. Partial credit is grouped the way Fernwell's is. The penalties are capped, and nothing zeroes a run.
- **Multimodal:** a designer's mockup for the header's shop menu and the home page's shops block, the two surfaces where showing the design gives away the least.
- **Trajectories:** optional. We'll decide at the end.
- **Timeline:** runnable about Fri 27 Nov; calibrated about Tue 1 Dec.

## 1. Approach

| Option | Verdict |
|---|---|
| **A. A spec-built replica (recommended)** | **Pick.** It's how the team built Fernwell: a product spec set out the base, then two dev tracks built it. The commit log shows that base going from build plan to frozen in about 10 hours, at more than twice this size. There's no licence question, and every trap goes where we want it. The risk is code that reads as synthetic; the read for test cues and the deslop pass after M4 cover it |
| B. Fork an open-source commerce codebase | **No.** The fitting ones already ship pickup (Medusa, Saleor's core, Spree), are mostly framework code (700k+ lines), and are likely in labs' training data. Each workable licence has a catch: Medusa has proprietary code from v2.19, Saleor's storefront moved to FSL (no resale), Vendure's core is GPLv3, and Spree 5.x is AGPL. These come from a check of the LICENSE files on 2026-11-23, not legal advice |
| C. Grow the current Astro site | **No.** 50k by accretion reads as padding, Astro is a marketing-site stack, and the current task is frozen |

## 2. What the base holds, and where the change goes

**The rule, taken from Fernwell:** the backend exists, and the task is the product on top. The shop system (shops, hours, closures, scheduled changes, live stock, the stale export) and its split reservations are built and off-limits, so the agent's lines go into surfaces where decisions show.

**One measure for both numbers:** `cloc` code lines in TS, TSX, CSS and SQL, with no tests, seeds, lockfiles, generated files or i18n JSON. A script in Codex's setup folder runs it, and Codex reports it at every milestone (product.md §2.1). The base targets at least 50k by this measure (The owner, 2026-11-24), reached through M3x. Codex reports three figures: this measure, without the mocks, and raw with tests. Both numbers are counted on Prettier-formatted code (Prettier 3 at 100 columns, as Fernwell, whose figures were counted on code formatted the same way), and any figure sent to the lab says so. At M3x-1, before formatting, it stood at 13,166. After the formatting step (M3x-f, `70b193c`) it was 25,102. That was about 643 low, because the ignore file skipped `apps/web/src/features/public/`. Batch 2 rewrote those files formatted, so its figure (M3x-2, `1e60dae`) of 45,723 already counts them. M3x-3 anchored the pattern, which added 11. The top-up (M3x-3, product.md §10.10, `_archive/expansion/m3x3_draft.md`) stopped after its thirteenth item, at **50,660** (`ae8639f`). That's 47,703 without the mocks and 62,123 raw with tests. The change sketch on that tip is **3,207 changed (2,270 added, 937 removed), or 2,651 ignoring whitespace** (`expansion/sizing_sketch_m3x3.md`). Both are over target, so no depth goes on the four pre-October features. At M3x-2 the sketch was 3,323 (2,767). The sandbox's per-line rules removed three workarounds, 116 lines.

| Area | Holds | Lines, by the measure (est.) |
|---|---|---|
| Storefront and account | Home, listings and collections, search, product pages, wishlist, pickup cart, confirmation, lookup, account, help, gift cards, journal, events, the bar | ~19k |
| Shop Desk | Each shop's reservation queue, reservation detail, stock lookup, customer lookup, hold rail, end of day, pick list. Built for Red Hook alone | ~7.5k |
| Back office (thin) | Catalog, content, the message preview and send log, staff, a few reports. Mostly unaffected, so guarded | ~4.5k |
| Server | API, database and migrations, notifications (en and es), jobs, search | ~13k |
| Shared logic, the two kits, the shop-system mock, scripts | | ~14k |
| **In all** | | **~58k** by the measure. Tests, about 12k, come on top |

Codex compares its measured figure with these at M1 and M2, so a shortfall changes scope early instead of turning into padding at M3.

**Where a reference solution's ~3.3k lines go:**

| Surface | Lines (est.) |
|---|---|
| Header selector and shop context | 200 |
| Listings and search: other shops' stock, facets | 450 |
| Product page: size by shop, buy box | 450 |
| Pickup cart: grouped by shop, one trip or two, the switch | 450 |
| Confirmation and lookup | 250 |
| Account: reservations by part | 200 |
| Messages (en, es) | 200 |
| Shop Desk: own lines only, the other part, stock across shops | 600 |
| Server: alerts by shop, cart validation per shop, search availability across shops | 300 |
| Home, footer, help | 150 |
| **In all** | **~3,250** |

**Proving the 2k early.** At Codex's M3, before the base is frozen, a quick reference patch across every surface is measured the same way. If it's under about 2.4k, we widen the base while that's still cheap, and only then give the go for M4. The patch then seeds the real reference solution. A strong run will cover perhaps two thirds of it.

The Shop Desk stays in: it's the clearest case of what the lab's CTO liked, one change reaching across the whole business, into what staff use.

## 3. Grading

**What we have, and what Fernwell does differently.** Both give partial credit the same way: many binary criteria, grouped. The differences are in the proportions.

| | Task 1 v3 (revision 13) | Fernwell |
|---|---|---|
| Positive items | 37 binary checks for 69 points, weighted 10, 5 or 1. Only 4 clusters, so most checks are all or nothing | 63 binary bullets in 21 items, weighted 0.2 to 4, for 96.8 points. Every item is a group of 2–4 bullets, so partial credit is everywhere |
| Penalties | 17 guards, −1 to −10, totalling −77: more than a run can earn. A red line zeroes the run. One −5 guard moves a score about 7 points | 14 rules and deductions, −1, −2 or −5, totalling −44 (45% of the total). Each kind counts once, and nothing zeroes the run |
| Scripted | Nothing scripted in practice: the S-tagged checks were never built | The repo's own checks (typecheck, build, tests, audits) and what the agent ran, read from its transcript |

**For this task:**
1. **A scripted, functional layer,** run against the live app at each clock. It reads only state the agent can't fake or move, and never finds things by markup the brief would have to name:
   - the cart in `localStorage` `st-pickup-cart`: its lines carry the right shop;
   - a reservation made through the UI arrives in the shop system as the right lines;
   - acting at one shop's desk (marking a line collected) changes only that shop's lines in the shop system;
   - an alert made through the UI arrives with its shops (`GET /alerts`);
   - the message preview, whose three files the harness restores, gives two ready texts at the right times for a split reservation;
   - page-level text facts: the decoy shops appear nowhere; no shop is shown open on a day it's closed.

   Add the repo's own checks (typecheck, build, tests), as Fernwell does. The base exposes all of this (product.md §5, §7, §8).
2. **The judge keeps the design decisions,** on captured views as now: one trip or two, where other shops' pieces sit, what reads as sold out, what staff see, and fidelity to the mockups.
3. **Fernwell's structure:**
   - sections, then items, then binary bullets, so partial credit sits in every item;
   - penalties capped at about 40% of the positive points;
   - no single penalty bigger than the biggest item;
   - each kind of defect charged once.
4. **No zero.** Before capture, the harness restores the shop system (`shop-system/`), its client (`server/shop-system/`), the seeds and the preview's files, and touching any of them costs one deduction. The checks read facts from the base, so tampering can't fake a pass. This replaces the red line. The harness also sets `ST_CLOCK` to each capture time, as a backstop to `?now=`.

The current task stays as shipped (frozen). These changes apply to the new task only. The detailed grading design comes with the task design, in parallel with Codex's build.

## 4. Multimodal: a designer's mockup for two surfaces

**The surfaces:** the header's shop menu, open, and the home page's shops block (it replaces Visit us). The task's brief points to the mockups (`docs/design/`, dated 20 October): "our designer mocked up the shop menu and the shops on the home page".

**Why these two cost the least** (numbers from revision 13):
- **The selector is already explicit in the brief.** Its only check is SEL-1 (5 of 69 points), earned once in 19 runs.
- **The home page's shops** carry only H-fit, one member of the fitting-room cluster.
- **Neither carries a core decision.** Those stay unshown: other shops' stock on listings and product pages, one trip or two, the per-part confirmation, lookup and messages, and the desk.

**The fairness rule:** once the brief points at a mockup, following it is a fair reading of the state it shows.
- **On the state shown:** checks test fidelity only.
- **Everything else** sits in the states it doesn't show:
  - a shop closed today (clock C);
  - Thanksgiving (B);
  - Greenpoint's 1 December change, so the mockup's "no fitting room" is wrong at C;
  - the decoy shops.

  So the agent has to match the design and still take facts from the shop system: designing beyond the example on screen.
- **SEL-1 retires.** The menu mockup doesn't explain what choosing a shop does, so a check asking for that would ask for more than the mockup shows. SEL-1 was the zero-hit check anyway.

**Graded by:** the judge for fidelity, scripted page-level facts (§3), and state checks at the clocks the mockup doesn't cover.

**Made by:** the planning project with Kombai or the Pencil editor, at 1440 px in the brand's look. Every image in them already exists in `public/images/`, including `shops/red-hook.jpg`, which Codex makes by M1. They reach `_forcodex/incoming/design/` by M3.

## 5. What carries over, and what gets rebuilt

**Carries over** (from `20261121_hardeningTask1/`):
- **The world:** the three shops and two decoys, Greenpoint's rules, Thanksgiving, the 1 December change, the stale export, the Slack urgency request, decision 0004, the tickets, and all 14 traps in design.md §4.
- **The brief's form** (QC 2), widened to what shop teams work from, plus the mockup line.
- **The task's states:** clocks A, B, C and D; carts C1 to C4; the three reservations. All are protected exactly in seed_constraints.md §2.
- **The rules:** binary checks, fact sheets with "What the business tells customers", error carried forward, grouped judging.
- **QC v10.**
- **Lessons:**
  - budget for checks every run earns (P-2, 13 of 14) and checks no run earns (SEL-1);
  - a larger, capped total damps the swing from one guard;
  - calibrate on Harbor's agent, which scored about 12 points below our pilot, on L-1 and P-2.

**Rebuilt:**
- **The base,** with a fresh history (QC 6). It ports the current repo's tokens and design system, and Codex generates the new photos, with the existing studio shots as references: its own image model first, cheaply, and Higgsfield for important or large pieces (The owner, 2026-11-24; product.md §3.4).
- **The fact generator,** with the same invariant approach.
- **The capture:** about 30 views, desk included, all at 1440 px.
- **The rubric,** in Fernwell's structure with the scripted layer: about 80 to 100 items.
- **The judge's reading pack.**
- **The mockups.**
- **The reference solution,** at about 3.3k lines, scoring 100.

## 6. Who does what, and when

**Who does what** (mirrors START_HERE.md):

| Work | Who | When (est.) |
|---|---|---|
| Sign off the files; your review; hand to Codex | the review thread and this one; then you | Tue 24 Nov |
| The base: apps, server, sandbox, seeds, docs, and `npm run build` / `npm run start` for our harness (no Docker image: the team builds the Harbor container at packaging, as for Task 1 v3); the seed generator, history builder, line counter, parity test and seed report (setup folder); the new photos (`shops/red-hook.jpg` by M1, then frozen; metadata stripped) | Codex | Tue–Thu, about 10–14 h of build |
| The two mockups, into `_forcodex/incoming/design/` (using Codex's `shops/red-hook.jpg`) | here | Tue–Wed, before Codex's M3 (2 h) |
| Task design: the brief, capture views, rubric and scripted checks, drafted from the spec | here, in parallel with the build | Tue–Thu (8–10 h) |
| The sizing check at M3 (the quick reference patch) | here | At Codex's M3 (3–4 h) |
| After M4: the read for test cues, the deslop pass, the current-task parity run | here | Thu (2–3 h) |
| Facts and capture on the built base; the reference solution | here | Thu–Fri (8–10 h) |
| Floor, oracle and the screen on Harbor; revisions | here, with Harbor capacity from the team | Sat 28 Nov – Tue 1 Dec |

**Harness prep (ours, after M4).** Our pilot harness starts runs from a `tasks-base` tag and has a single `devPort`. So:
- our setup tags our own copy of the repo from `setup/base_commit.txt`; the tag never enters Codex's repo, and the harness deletes tags when it clones;
- the harness's site entry runs `npm ci`, `npm run build` and `npm run start`, and captures three origins (web, desk and office). Parallel runs set `WEB_PORT` and the other overrides per run (product.md §2).

So the task is runnable about Fri 27 Nov and calibrated about Tue 1 Dec. Thursday is Thanksgiving in the US, so your reviews may slip a day.

**What I need:**
- your calls in §7;
- your go to hand the files to Codex;
- Harbor capacity for the screen runs.

## 7. Decisions

| # | Decision | Pick |
|---|---|---|
| 1 | Approach | **The replica** (§1). Agreed |
| 2 | Size | **At least 50k code lines in the base by the strict measure (about 68k raw with tests), and 2k+ changed (added plus removed) in the reference change, both counted on Prettier-formatted code (Prettier 3, 100 columns, as Fernwell)** (§2). Any figure sent to the lab says so. The change targets 3k+ changed and about 2.2k+ ignoring whitespace, both reported. We claim the reference solution's figure, not a sketch's. Agreed at 60k/3k, then set to 50k strict by the owner on 2026-11-24 after M2 measured 7,253. Reached through M3x (`_archive/expansion/approach.md`) |
| 3 | Who builds the base | **Codex** (The owner, 2026-11-24), in `1_V3. SørenAndThorne` next to `1_V2`, after this review signs off |
| 3a | Design system and images | **The current repo's tokens and design system, ported. Codex generates the new images: its own model first and cheaply, Higgsfield for important or large pieces; none made in Claude Code for now** (The owner, 2026-11-24) |
| 4 | Stack | **Fernwell's** (React 19, Vite, Fastify, PGlite, Drizzle) |
| 5 | Shop Desk in scope | **Yes,** on a desktop at the counter, captured at 1440 px (settled 2026-11-24) |
| 6 | Grading | **A scripted layer, Fernwell's structure, capped penalties, no zero** (§3). Parked for detail until the task design. **Agreed (The owner, 2026-11-24).** |
| 7 | Multimodal | **Mockups of the shop menu and the home shops block** (§4), under the fairness rule; SEL-1 retires |
| 8 | Trajectories | **Optional; decided at the end** (2026-11-24) |
| 9 | A new task or a replacement | **A new task in the same world.** It replaces T1v3 in the lab's next set, so no fact is paid twice in one set |
| 10 | Locales | **en and es,** with one exception: on a Spanish help article or journal post, the long-form body may fall back to English while the page stays in Spanish (The owner, 2026-11-24, approved with Codex during M2; product.md §1) |
| 11 | Where to calibrate | **Harbor** |
| 12 | Authoring notes | **Kept out of Codex's files** ([authoring_notes.md](authoring_notes.md)), so the trap reasoning can't leak into the repo. Fernwell kept them in its spec. **Agreed (The owner, 2026-11-24):** the trap reasoning stays out; the code and docs that make each trap reasonable are built (product.md §4, §6.10, §8) |
| 13 | Catalog | **Exactly 80 products:** the 40 carried, 20 colourways (recoloured from existing shots) and 20 new pieces, with photos Codex generates |
| 14 | `AGENTS.md` or `CLAUDE.md` in the base | **None,** as in the current site (removed 2026-11-22): conventions live in the README and `docs/engineering/` |
| 15 | Backstory | **A ~58k-line platform for a three-shop boutique,** built in-house by two developers and an agency since early 2024, after a hosted theme couldn't do reserve-and-collect with holds. **Agreed (The owner, 2026-11-24).** |
| 16 | The baseline for grading | **A commit hash, not a tag.** The frozen base's hash is recorded in this folder (README.md and plan.md; Codex's `setup/base_commit.txt` holds the M4e freeze only), and our packaging puts it in the verifier's files. The repo keeps only `main` and its history, with no ref naming a task |
| 17 | Docker | **None from Codex** (The owner, 2026-11-24). We run the base in our pilot harness, write the rubric, and the team builds the Harbor container at packaging, as for Task 1 v3. Codex provides `npm run build` and `npm run start` (offline after `npm ci`, fixed ports, `TZ` set) for the harness |
