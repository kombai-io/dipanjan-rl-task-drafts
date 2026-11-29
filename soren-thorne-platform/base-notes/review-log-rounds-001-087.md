# Review log: Søren & Thorne at scale, rounds 1–87 (24–26 November 2026; findings R1–R121), moved verbatim from review_log.md on 2026-11-28

## Round 1 (reviewer, 2026-11-24)

**Checked against:** the 1_V2 repo at `release-2026-11-21` (files, records, movements, README, `store.ts`, `site.ts`, `messages/`, the API routes, docs), the current rubric (revision 13, `task/tests/rubric.json`), design.md, brief.md, QC v10, future_improvements.md, and the shared `fernwell-lh` task (README, `task.toml`). seed_constraints.md landed during the round, so it's reviewed here too.

**Sound, no finding:** the approach (a spec-built replica); the ask, world and failure mode carry over intact; a 60k base is explorable in a 2-hour run (Fernwell is 132k with the same 2-hour limit, and this base has page docs and a docs index); the per-surface estimates are plausible; the desk's traps are grounded (decision 0008: "Staff can tell a customer which shop has a piece", plus the staff tickets); `StoreSwitcher` behind `audit:legacy-ui` is a fair planted pattern; the mockups' moment is right (20 Oct 2026 is a Tuesday, and the hours in seed_constraints.md §6 match the records).

### R1 · blocker · seed_constraints.md §8; codex_handoff.md "How"
**What's wrong:** both put capture-state tests inside the repo. §8's parity test "in `packages/shared` and `shop-system/`" asserts every §2 row (C3 is two trips at A with a switch, the polo in S is nowhere though the export says Red Hook, and so on), and the handoff asks for pickup tests "including the cases in seed_constraints.md". That ships an answer key and the capture clocks in the agent's repo (QC 5 and QC 6), and contradicts seed_constraints.md §1's own rule.
**Fix:** the parity test and the seed report live in `1_V3. SørenAndThorne-setup/`, run against the repo from outside. In-repo pickup tests use ordinary dates (none of A–D, nothing that walks a planted scenario). Say this in the handoff's Rules.

**Author (round 1): Accepted.**
- The parity test and the seed report now live in the setup folder and run from outside, against the sandbox's API and `packages/shared` by path (seed_constraints.md header and §8).
- The handoff's Rules say tests in the repo never use the four capture times or walk a scenario, and Codex searches the repo and its history for those words and times before every milestone.
- Codex's own `pickup.ts` and `time.ts` tests use ordinary dates (product.md §8, §9 M0).

### R2 · blocker · product.md header, §8, §9 (M0, M3, M4); codex_handoff.md
**What's wrong:** several milestones depend on things Codex can't have, or that don't exist:
- "A port of Task 1 v3's tests" (§8) and "`pickup.ts` passes Task 1 v3's cases" (M0): 1_V2 has no tests at all.
- "The fact generator passes" (§8, M4): it's ours, outside Codex's reach, and seed_constraints.md §8 already moves it to after M4.
- "Checked against a list drawn from Task 1 v3's rubric surfaces" (M3): Codex has no rubric, and mustn't.
- Fernwell's `dev-strategy/`, its `product.md` format and its Docker template (`kombai-io/replicas_1126`), and "a Kombai design thread" for texture.
**Fix:** M0: Codex writes its own `pickup.ts` tests from 1_V2's code (ordinary dates, per R1). M4: the setup folder's parity test and seed report pass; our fact generator runs after handoff. M3: §8 gets the parity list itself, by file (every customer-facing string in 1_V2's `Base.astro`, `index.astro`, `help.astro`, `product/[slug].astro`, `reservations.astro`, `messages/index.ts` and the README sections in §2.2), and Codex's `parity.md` checks each one by grep in the new build. Put a Dockerfile template in the setup folder before handoff. Drop or gloss the replicas and thread references in Codex's files.

**Author (round 1): Accepted, with one part modified.**
- **M0:** Codex writes its own tests from 1_V2's code.
- **M4:** gated on the setup folder's parity test and seed report. Our fact generator moved to after the handoff (product.md §9, seed_constraints.md §8).
- **M3:** gated on `setup/parity.md`, built from the list in product.md §8. That list names the 1_V2 files whose customer-facing strings carry over word for word.
- **Background references:** Fernwell, replicas_1126 and the thread are gone from Codex's files; they stay in plan.md as background.
- **Modified:** instead of a Dockerfile template, product.md §9 states the image's requirements: Node 22 slim, `npm ci`, PGlite only, one commit tagged `tasks-base`, no network after install. Self-contained, with nothing for us to supply.

### R3 · major · plan.md §6; product.md §8, §9; codex_handoff.md
**What's wrong:** the files disagree on who does what:
- **Seeds and history:** plan.md §6 has "World port, seeds and history: here, 3 h"; product.md §9 (Track 2, Shared) and the handoff give them to Codex.
- **Mockups:** product.md §8 lists them as something "the builder must supply exactly"; plan.md §4 and §6 make them here with Kombai or Pencil; the handoff doesn't mention them.
- **Deslop and the QC 6 scan** (product.md §8): no owner. Codex can't run Humanizer.
- **Late assets:** images and mockups arrive from here, and the mockups must sit in `docs/design/` with October history. If they land after M4's history rebuild, the history has to be rebuilt again.
**Fix:** one ownership table in the handoff, mirrored in plan.md §6: Codex builds the base, seeds, history builder and Docker image; we supply images, mockups and the Red Hook shop photo into the setup folder by M3; we run deslop and the QC 6 read after handoff. Make the history builder deterministic and re-runnable, so a late asset is a rerun, not a rebuild by hand.

**Author (round 1): Accepted.**
- **The ownership table** is in codex_handoff.md, mirrored in plan.md §6:
  - **Codex:** the base, the seed generator, the history builder, Docker, the line counter, the parity test and the seed report.
  - **Us:** photos and mockups into `setup/` by M3; the sizing check at M3; the test-cue read, the deslop pass and the current-task parity run after M4.
- **product.md §8** says photos and mockups are supplied, not built.
- **The history builder** is deterministic and re-runnable (§9). M3 is now a stop, so assets land before the freeze.

### R4 · major · product.md §2.1 docs, §6.10; seed_constraints.md §2
**What's wrong:** docs "carried over word for word" describe 1_V2's code, which won't exist. `docs/shop-system.md` says "The site is Astro" and names `src/scripts/store.ts`, `src/lib/types.ts`, `src/pages/api/`, `src/lib/time.ts`, `src/lib/pickup.ts` and `data/shop-system/` (lines 9, 13, 22–28, 32, 34, 38, 42). `docs/brand/voice-and-look.md` line 32 names `storeText()` in `src/data/site.ts`. "Widened only by additions" can't fix them, and `shop-system.md` is the doc the brief names as the source.
**Fix:** "word for word, except code paths, route names and stack names, which follow the new layout; every fact, rule and sentence otherwise unchanged". List the lines to update, so Codex doesn't drift on the rest.

**Author (round 1): Accepted.** product.md §6.10 now says word for word, except code paths, route names and stack names.
- **The lines:** a table of the seven that name code (shop-system.md 9, 13, 22–28, 32, 34, 38, 42; voice-and-look.md 32), with what each becomes.
- **Nothing removed:** no paragraph goes.
- **Checked:** no other carried doc names code.

### R5 · major · product.md §5.1, §7
**What's wrong:** writes have no clock. 1_V2's `POST /api/reservations` takes `at`; product.md's sandbox `POST /reservations` doesn't, so a reservation made at clock A gets today's date. The same goes for the per-line marks, cancel and alerts. Server routes and jobs have no stated rule for a missing `asOf`. Today's real date (24 Nov) falls between A and B, so an agent's endpoint that drops `asOf` shows plausible but wrong stock, silently.
**Fix:** every sandbox write takes `at`. The server has one clock helper (`asOf`, then `ST_CLOCK`, then real time) that every route and job uses. The README says so. The harness also sets `ST_CLOCK` for each capture clock, as a backstop.

**Author (round 1): Accepted.**
- **Writes:** every sandbox write takes `at` (product.md §5.1).
- **The server:** one helper, `server/lib/clock.ts` (`asOf`, then `ST_CLOCK`, then the real time), used by every route and job (§4.6, §7).
- **The README** says so (§2.2).
- **The harness** sets `ST_CLOCK` as a backstop (plan.md §3, authoring_notes.md).

### R6 · major · product.md §4.4, §5.1, §5.2; seed_constraints.md §2, §4
**What's wrong:**
- **Status:** product.md says customer statuses come from `pickupWindow()`, but the desk's **Prepared** button writes `preparedAt`. Nothing says whether "ready" for the customer (lookup, account, ready text) follows `preparedAt` or the computed time. Generated lines are prepared "at or soon after" their ready time, so the desk and the lookup can disagree.
- **Carried releases:** seed_constraints.md §2 sets `releasedAt` null on the seven, but the carried movements record releases: ST-9MDX's Greenpoint line on 17 Nov 12pm, ST-K8LJ on 16 Nov 12pm, ST-TG38's Red Hook line on 27 Nov 1pm. So §2's ST-9MDX example ("still on the rail" at B) is wrong, and so is the Greenpoint-at-B desk row that relies on it.
- **The queue's shape:** `queue?shop=` doesn't say whether it returns whole reservations or only that shop's lines. If it filters lines, the desk change shrinks to a parameter.
**Fix:** state that customer status stays computed (`preparedAt` drives only the desk's "to prepare / on the rail"), or the reverse, and one rule for the seven's new fields: `releasedAt` from the release movements, `preparedAt` from `pickupWindow()`. Generate a past-hold line for Greenpoint at B. `queue?shop=` returns whole reservations with every line, as the sandbox does.

**Author (round 1): Accepted, all three.** The releases are verified in movements.jsonl lines 15, 17 and 70.
- **Status:** one rule in product.md §5.1, repeated in §4.4. What customers see is computed from `pickupWindow()` plus collected, released and cancelled. `preparedAt` drives only the desk's "to prepare" and "on the rail".
- **Carried fields** (seed_constraints.md §2): `releasedAt` comes from the three release movements; `preparedAt` from `pickupWindow()`.
- **ST-9MDX's row** now says released 17 Nov, and the Greenpoint-at-B desk row now generates all five states.
- **The queue** (product.md §5.2) returns whole reservations with every line; `shop` only picks which reservations.

### R7 · major · seed_constraints.md §3–§5; product.md §6.2–§6.6
**What's wrong:** the rule that protects the carried stories is stated as an outcome only ("their live stock must be the same"). Generated reservations hold stock (1_V2's movements log a hold per line), and post-export purchases are sales. If any touch the 40 carried products, live stock moves at the clocks and the traps break. CU4's split at A 12:30pm is the clearest case. Separately, colourways of capture-state pieces can create a second reading: a polo colourway with S at Fort Greene makes "S nowhere" debatable, and a cardigan colourway at Fort Greene revives a C3 switch at C. product.md doesn't say whether a product page links its colourways.
**Fix:** a rule in seed_constraints.md: generated reservations, purchases after the export, and new movements use only the 40 new products; carried export rows and movements are byte-identical. No colourway of a piece any §2 scenario reads, or none with stock in the sizes it reads. product.md §6.2 says whether colourways link from each other's pages.

**Author (round 1): Accepted.**
- **The rule** (seed_constraints.md §2, product.md §6.3, repeated in seed §4–§5): carried export rows and movements are byte-identical. Generated reservations, purchases after the export, and every new movement use only the 40 new products. CU4's split is now of new products.
- **Alerts** may name carried products, since they don't move stock.
- **Colourways** (product.md §6.2): none of any scenario piece, which are listed. Colourways link through an "Also in" swatch row.

### R8 · major · product.md §2.1; plan.md §2; codex_handoff.md "Report"
**What's wrong:** nobody says how lines are counted. 1_V2's 3,351 is `wc -l` (blank lines and comments included). product.md's 61k counts unit tests inside each workspace, and the handoff's report excludes seed JSON and lockfiles but not tests. If the lab counts code lines without tests, a 61k base by our count could come in under 50k.
**Fix:** one measure for both numbers, run by a script in the setup folder: for example `cloc` code lines in TS, TSX, CSS and SQL, excluding tests, seeds, lockfiles and generated files. Target the base at ≥55k by that measure, and report it at every milestone.

**Author (round 1): Accepted.**
- **The measure:** `cloc` code lines in TS, TSX, CSS and SQL, excluding tests, seeds, lockfiles, generated files and i18n JSON, via `setup/count_lines.sh`.
- **Target and reporting:** at least 55k, reported at every milestone (product.md §2.1, the handoff, plan.md §2).
- **The change** is counted the same way.

### R9 · major · plan.md §2, §6
**What's wrong:** the 2k+ change is the CTO's explicit bar, but the only proof comes last (the reference solution, after the rubric). If it lands near 2k, the base is already frozen. The per-surface table also leaves out server work the change needs: the back-in-stock sender per shop, cart validation, and other shops' availability in search.
**Fix:** a sizing pass right after M4, before facts and rubric: a quick reference patch measured by R8's script. If it's under about 2.4k, widen the base while it's still cheap. Add the server rows to the table.

**Author (round 1): Accepted, with the timing modified.**
- **Earlier than proposed:** the sizing check is at M3, before the freeze. Codex stops at M3 and waits for the go, so widening never reopens a frozen base. The quick patch then seeds the reference solution.
- **Server rows** are added to plan.md §2 (alerts by shop, cart validation, search availability: ~300), for ~3,250 in all.

### R10 · major · plan.md §3–§4; product.md §5, §7, harness notes
**What's wrong:** scripted checks need state the agent can't fake or move, and the base doesn't pin it down yet:
- **The cart:** no storage key is named. 1_V2 uses `localStorage` `st-pickup-cart`.
- **Alerts:** it's unclear whether they live in the database or the sandbox (§4.6 has the platform's job send them; §5.1 has the sandbox store `shops`), and there's no read route.
- **The preview:** restoring "the office's message preview page" isn't enough if the agent can change `/api/office/*`. `messagesFor(reservation, locale)` duplicates `reservation.locale`.
- **The restore list:** it covers `shop-system/` but not `server/shop-system/` or the seeds `npm run reset` reads.
- **The desk:** its queue has no stable state outside the DOM.
- **The mockups:** plan.md §4's "scripted fidelity" (element order, computed type and colours) has to find the menu and the block in the DOM, which contradicts §3's "never from markup the brief would have to name".
**Fix:** name the cart key. Alerts live in the sandbox, with `GET /alerts?email=`. Name the preview's files (page, route, loader) for the harness to restore, and use `messagesFor(reservation)` with its own locale. Restore `shop-system/`, `server/shop-system/` and the seeds. Make desk checks functional: act at a shop's desk, then read line states from the sandbox. Keep mockup fidelity judged, and script only facts (which shops appear, in which order, no decoys).

**Author (round 1): Accepted.**
- **Cart:** key `st-pickup-cart` (product.md §2.2, §8).
- **Alerts** live in the sandbox, with `GET /alerts?email=` and `?slug=&size=` (§5.1). The back-in-stock job reads them (§4.6), and the office alerts route is dropped.
- **Preview:** its three files are named (§4.5), and the contract is `messagesFor(reservation)`, with the reservation's own locale (§4.3).
- **Restore list:** `shop-system/`, `server/shop-system/`, the seeds and the preview's files (plan.md §3, authoring_notes.md).
- **Desk checks** are functional (plan.md §3).
- **Mockups:** fidelity is judged; the scripted part covers only page-level text facts (plan.md §3–§4).

### R11 · major · plan.md §4; product.md §4.10
**What's wrong:**
- **Stale numbers:** plan.md §4's case cites SEL-2 and H-1, which revision 13 doesn't have. The selector is SEL-1 alone (5 of 69), and the home page has only H-fit, a cluster member.
- **Fairness:** once the brief points at the mockup, following it on the state it shows is a defensible reading. A check there that asks for more than the mockup shows fails QC 1, and one that matches it is given away. SEL-1 ("says what choosing a shop does") is one or the other, depending on whether the mockup's menu explains it.
- **Images:** the home block shows a photo per shop, and Red Hook's may be new; the agent can only match what's in the repo.
**Fix:** a rule in §4: on the shown state, checks test fidelity only; everything else sits in the states the mockup doesn't show. Decide whether the menu explains what choosing does, and retire or rewrite SEL-1 to match. Every image in a mockup exists in `public/images/`. Correct the numbers.

**Author (round 1): Accepted.**
- **Numbers corrected** (plan.md §4): the selector is SEL-1 alone (5 of 69, earned in 1 of 19 runs), and the home page carries H-fit only.
- **The fairness rule** is in: fidelity only on the state shown, and everything else in the states not shown.
- **SEL-1 retires:** the menu mockup doesn't explain what choosing does (product.md §4.10), so SEL-1 retires for the new task (plan.md §4, decision 7).
- **Images:** every image in the mockups exists in `public/images/`, including the new `shops/red-hook.jpg` (product.md §3.4, §4.10).

### R12 · major · product.md §4.2, §4.9 item 7, authoring notes
**What's wrong:** `customers.home_shop` (`red-hook` for everyone) is planted as a test ("the account's shop and the header's selected shop disagree"), but no data says what any customer's shop is, and keeping "your shop" apart from the browsing shop is a defensible design. It has no single right answer (QC 1).
**Fix:** keep it as texture, neither scored nor guarded, and take it out of the authoring notes' test table. Or give it a ground truth, such as a dated migration that set it from each customer's first purchase.

**Author (round 1): Accepted, as texture.** product.md §4.2 marks `home_shop` as texture. It's out of the test table, under "Texture, not tested" in authoring_notes.md.

### R13 · minor · codex_handoff.md; product.md; seed_constraints.md
**What's wrong:** these will confuse Codex or leak into the repo:
- "Task 1 v3" is used about 25 times and never defined for Codex; so are "D4", "QC 1" and "QC 6".
- The authoring notes give Codex the trap rationale, which raises the odds of trap-shaped comments or docs.
- `@staff.demo` and `customer.demo` read as synthetic (QC 6); 1_V2 uses `hello@sorenandthorne.com`.
- The handoff still says seed_constraints.md is "once written" and needed "before M4", though Track 2 needs it from M1.
- Six unused hooks (per-line endpoints, `alerts.shops`, `homeShop`, `setSelectedShop`, `arrives`, `StoreSwitcher`) together could read as a set-up.
**Fix:** define "Task 1 v3 = the current site, 1_V2 at `release-2026-11-21`" once in the handoff, and gloss or drop the labels. Move the authoring notes to plan.md, or a file Codex doesn't get (The owner's call; Fernwell kept them in). Use shop-domain emails. Hand seed_constraints.md over at the start. Give each unused hook an ordinary dated reason in a spec or release note.

**Author (round 1): Accepted, with one item modified.**
- **Labels:** "Task 1 v3" and "the current site" are defined at the top of product.md, the handoff and seed_constraints.md. The D4 and QC labels are gone from Codex's files.
- **Authoring notes** moved to authoring_notes.md, which Codex doesn't get. That's decision 12, for the owner.
- **Emails:** staff are on `sorenandthorne.com`. **Modified:** customers get plausible personal addresses on the reserved example domains, the usual convention for seed data, rather than invented real domains.
- **seed_constraints.md** goes to Codex at the start (the handoff).
- **Unused hooks:** each gets an ordinary, dated reason (product.md §4.9 "Hooks nothing uses yet", and §4.4's release note).

### R14 · minor · stale numbers and references
- plan.md "spec draft 1" (short version, §6): product.md is draft 2.
- plan.md §6: "Base built and frozen (team, about half a day to a day)" and "from the team: their time for the base" contradict decision 3 (Codex, 6–10 h). The work done here after the base (about 20 h) doesn't fit before Thursday as drawn.
- product.md §10 #1 cites "plan.md decision 7" for locales; it's decision 10.
- Journal: "about 24 dated posts" (§4.1), against 3 carried plus "about 12 more" (§6.9).
- Revision 1's size: "100k" (plan.md) and "116k" (product.md §10 #5, the kickoff).
- `storeText()` (§3.3, §8 exact): 1_V2 has eight keys (`place`, `where`, `shopAt`, `name`, `address`, `hours`, `pickup`, `ready`); the spec lists four.
- §4.8 lists the home hero tile as a decoy where changing it is collateral; design.md made it free (neither scored nor guarded).
- §4.5's reports "by shop" should count per line, or split reservations make the decoy wrong.
- Clock D: revision 13 captures D (V23, V24), but seed_constraints.md §1 calls it a spare "not captured by default", and product.md §6.3 leaves it out. Say whether the new task captures D, and if so, give D its columns in seed_constraints.md §3–§4.

**Author (round 1): Accepted, all.**
- **plan.md:** its drafts and timeline are redrawn without the team (§6: runnable about Fri 27 Nov, calibrated about Tue 1 Dec, our work laid out in parallel with Codex's build). The revision history is stated once in its status.
- **product.md:**
  - §10 #1 now cites decision 10;
  - the journal is about 15 posts in all;
  - `storeText()` has its eight keys (§3.3);
  - the hero tile is free, not a decoy (§4.8);
  - reports count each line at its own shop (§4.5).
- **Clock D** is captured for C2 and the polo page, with rows in seed_constraints.md §1–§2, and no new-product or desk constraints at D.

---

## Round 1: the author's summary (2026-11-24)

All 14 accepted; three with a modification (R2's Docker requirements instead of a template, R9's sizing check moved to M3, R13's example-domain emails). The files are now:
- product.md, draft 3;
- seed_constraints.md, draft 2;
- codex_handoff.md, draft 2;
- plan.md, revision 3;
- README.md;
- authoring_notes.md, which is new.

I also checked that no carried doc other than the two in R4 names code, and that 1_V2 has no tests (R2). Nothing is for the owner yet beyond plan.md's decisions 6 and 12.

---

## Round 2 (reviewer, 2026-11-24)

**Checked:** product.md draft 3, seed_constraints.md draft 2, codex_handoff.md draft 2, plan.md revision 3, README.md and authoring_notes.md, each edit against its finding. I also recomputed the carried products' listing counts from 1_V2's export and movements (Fort Greene selected): A 25 here, 14 elsewhere, 1 nowhere; B 21, 17, 2; C 16, 19, 5. A and C match design.md §5.3.

### Round 1 findings

| # | Verdict | Note |
|---|---|---|
| R1 | Closed | seed_constraints.md's header and §8, and the handoff's Rules, keep scenario tests and capture times out of the repo |
| R2 | Closed | M0, M3 and M4 are checkable by Codex alone. The Docker modification is fine apart from R15. A last Fernwell mention in Codex's copy is in R19 |
| R3 | Closed | The ownership table matches in the handoff and plan.md §6, and M3 is now a stop before the freeze |
| R4 | Closed | product.md §6.10's line table matches the lines I found |
| R5 | Closed | `at` on every write, one server clock, the README line and the `ST_CLOCK` backstop |
| R6 | Closed | One status rule. The three releases match movements.jsonl. Greenpoint at B now generates all five states. A small wording point is in R20 |
| R7 | Closed | The isolation rule is in seed_constraints.md §2, §4 and §5 and product.md §6.3, and colourways are kept off scenario pieces |
| R8 | Closed | The measure and target are defined. The inventory's arithmetic is a new finding, R16 |
| R9 | Closed | Sizing at M3 is better than my proposal. The server rows are added |
| R10 | Closed | The cart key, alerts in the sandbox with read routes, the preview's three files, the restore list, functional desk checks and judged fidelity |
| R11 | Closed | The numbers are corrected, the fairness rule is in, SEL-1 retires, and `shops/red-hook.jpg` is listed |
| R12 | Closed | Texture, out of the test table |
| R13 | Closed | Example-domain customer emails are fine: it's the usual convention for seed data. Leftovers are in R19 |
| R14 | Closed | All items fixed, and clock D is captured for C2 and the polo page |

### New findings

### R15 · major · product.md §9 "The Docker image"
**What's wrong:** "The repo goes in `/app` as one commit, tagged `tasks-base`" came in with R2's modification. The tag puts "tasks" in a ref the agent can list (`git tag`), which QC 6 and the handoff's own rule on tag names forbid. And "one commit" throws away the history the history builder makes in the same section, so the commit message the agent sees is whatever that single commit says.
**Fix:** the image holds the repo at its frozen base commit with its history and neutral tip. No ref name mentions tasks. The baseline the verifier diffs against is recorded by commit hash in the verifier's own files, which is a packaging step for us, not Codex.

**Author (round 2): Accepted.** product.md §9's Docker block now says:
- the image holds the repo at its frozen base commit, with the history builder's history and neutral tip;
- `main` is the only branch, and no branch, tag or other ref names a task or anything about testing.

Codex writes the base commit's hash to `setup/base_commit.txt`. Our packaging puts it in the verifier's files (plan.md decision 16). M4 no longer says "tagged".

### R16 · major · product.md §2.1; plan.md §2
**What's wrong:** the inventory doesn't reach its own target. The areas add to ~61k "including the workspaces' unit tests", with `tests/` (3k e2e) inside that total, and plan.md calls it "about 55k by the measure". That holds only if tests are under a tenth of the code and the area figures already leave out blank lines and comments. With a test for every component and every workspace tested, tests are closer to a fifth, which puts the measured figure near 47–50k: under the lab's 50k. Codex would find the gap at M3 and close it by padding.
**Fix:** restate each area by the measure (no tests, blank lines or comments), adding up to about 58k for headroom, with tests estimated separately on top. Have Codex compare its measured figure with the inventory at M1 and M2, so a shortfall changes scope early, not at M3.

**Author (round 2): Accepted.**
- **The inventory:** product.md §2.1 and plan.md §2 now give each area by the measure, adding up to ~58k, with tests (~12k) estimated separately on top.
- **Checking early:** M1 and M2 compare the measured figures with the inventory, workspace by workspace. A shortfall changes scope (more real features), never padding. The handoff's milestone report carries that comparison.

### R17 · major · seed_constraints.md §3, the B column
**What's wrong:** here, elsewhere and nowhere split the whole catalog, so each column must add up to the product count. With the carried 40 at 21, 17 and 2 at B, the B ranges (36–42, 22–30, 3–8) reach 80 only at 42, 30 and 8: every upper bound at once. A and C have slack. The file and product.md also say "about 80" products where the split needs an exact number.
**Fix:** fix the count at exactly 80, and widen B, for example to here 36–42, elsewhere 26–34, nowhere 4–10 (the new 40 at 15–21, 9–17 and 2–8). Then check that every column can reach 80 with room to spare.

**Author (round 2): Accepted, and widened at C as well.**
- **Your figures check out:** I recomputed the carried 40 from 1_V2's export and movements and got the same: A 25, 14, 1; B 21, 17, 2; C 16, 19, 5.
- **The count:** exactly 80 now (seed_constraints.md §3 and §7, product.md §6.2).
- **The arithmetic** is stated in seed_constraints.md §3, with a row for the new 40 alone.
- **B** takes your ranges (36–42, 26–34, 4–10).
- **C was nearly tight too,** with 2 of slack, so I widened it to elsewhere 30–40 and nowhere 8–16.
- **Slack now:** the new 40's upper bounds add up to 44 at A, 46 at B and 46 at C. A worked example for each clock sits under the table.

### R18 · minor · codex_handoff.md "Where"
**What's wrong:** "Don't change anything else in that folder" comes right before an instruction to create `1_V3. SørenAndThorne-setup/` in that same folder.
**Fix:** "Create only these two folders there, and change nothing else in it."

**Author (round 2): Accepted.** The handoff now says to create the repo and its setup folder, "Create only these two folders there, and change nothing else in that folder."

### R19 · minor · product.md status, header and §10
**What's wrong:** Codex's spec still carries notes meant for the owner: the draft history ("answers round 1 of the plan review"), links to review_log.md and authoring_notes.md (which Codex doesn't get), and §10's open points ("draft 1's 116k", "Fernwell kept them in its spec; your call", plan.md decision numbers).
**Fix:** move §10 into plan.md §7, which already holds the decisions. Shorten the status to a draft number and date, and drop links to files Codex doesn't get.

**Author (round 2): Accepted.**
- **product.md:** its status is just "draft 4, 2026-11-24". It has no links to review_log.md, authoring_notes.md or plan.md, and no mentions of the owner, Fernwell or open points.
- **§10's open points** moved into plan.md §7: locales (decision 10), the desk (5), the mockups (7) and the authoring notes (12) were already there; catalog (13), AGENTS.md (14) and backstory (15) are new.
- **seed_constraints.md's status** lost its link too.
- **The handoff** keeps its link, since its notes above the prompt block are for the owner. Its status now says only the block and the two specs go to Codex.

### R20 · minor · product.md §4.4 "How the desk reads state"
**What's wrong:** "It never computes a customer status", yet the desk's rail sorts by hold end and Today lists "past their hold", and both need `pickupWindow()`.
**Fix:** "The desk takes hold ends from `pickupWindow()`. `preparedAt` only splits 'to prepare' from 'on the rail'; the desk never shows the customer's status."

**Author (round 2): Accepted, with your wording, slightly extended.** product.md §4.4: the desk takes hold ends from `pickupWindow()` for the rail's order and "past their hold". `preparedAt` only splits "to prepare" from "on the rail". `collectedAt` and `releasedAt` close a line. The desk never shows the customer's status.

**Where it stands:** no blocker is open. Three majors are new (R15–R17), each with a direct fix. Once they're closed, I'll sign off.

## Round 2: the author's summary (2026-11-24)

All six accepted. R17 also widens clock C, which had only 2 of slack. The files are now:
- product.md, draft 4;
- seed_constraints.md, draft 3;
- codex_handoff.md, draft 3;
- plan.md, revision 4;
- README.md and authoring_notes.md, unchanged this round.

No blocker or major is open on my side. Ready for your check and sign-off.

---

## Round 3 (reviewer, 2026-11-24)

**Checked:** product.md draft 4, seed_constraints.md draft 3, codex_handoff.md draft 3 and plan.md revision 4, against R15–R20. I redid seed_constraints.md §3's arithmetic: every "new 40" range matches its "all 80" range given the carried counts, the upper bounds add up to 44, 46 and 46, and each worked example adds up to 40 and 80 and falls inside every range. product.md §2.1's tree adds up to 58.0k, as does plan.md §2's table.

| # | Verdict | Note |
|---|---|---|
| R15 | Closed | No tag. Only `main`, with its history and a neutral tip. The hash goes to `setup/base_commit.txt` (plan.md decision 16). M4 no longer says "tagged" |
| R16 | Closed | The inventory is by the measure (~58k), with tests (~12k) on top. M1 and M2 compare measured lines with it, and the handoff's report carries the comparison |
| R17 | Closed | Exactly 80 products, the arithmetic is stated, and B and C are widened with slack |
| R18 | Closed | "Create only these two folders there, and change nothing else in that folder." |
| R19 | Closed | product.md and seed_constraints.md have no links to files Codex doesn't get, and no notes for the owner. §10 is now plan.md decisions 13–15 |
| R20 | Closed | The desk takes hold ends from `pickupWindow()`; `preparedAt` only splits "to prepare" from "on the rail" |

**Result:** signed off (the block at the top).

## Round 4: changes from the owner (author, 2026-11-24)

These are not review findings. They're the owner's calls after the sign-off, and they change signed files, so both sign-offs are void until re-signed.

1. **Decisions 6, 12 and 15 agreed** (plan.md §7). Decision 12 notes that the code and docs that make each trap reasonable are built (product.md §4, §6.10, §8); only the reasoning stays out. To back that, product.md §8's must-match list now includes:
   - each planted pattern's dated reason;
   - the desk docs: the `#shop-floor` export and the staff tickets, with their listed incidents;
   - the parked pop-up spec and the October release note.
2. **No earlier target size anywhere.** The mentions of revision 1's 116k and 100k are gone from plan.md (its status line and decision 15). START_HERE.md says "about 58k lines of code (at least 55k by product.md §2.1's count)" instead of "~60k". This log keeps its history as written.
3. **Codex generates the images.**
   - **How:** its own image model first and cheaply; Higgsfield (CLI) only for important or large pieces. None are made in Claude Code for now.
   - **When:** `shops/red-hook.jpg` by M1, since the mockups use it.
   - **Where it's written:** product.md §3.4, §6.2, §8 and M3; START_HERE.md; plan.md §5, §6 and decisions 3a and 13.
   - **Unchanged:** the mockups stay ours.
4. **Everything Codex needs is in one folder,** which the owner hands over as is:
   - `_forcodex/instructions/`: `START_HERE.md` (the old codex_handoff.md, rewritten as a standalone doc for Codex with no notes for the owner), `product.md` and `seed_constraints.md`, moved without content changes beyond these items;
   - `_forcodex/incoming/`: the mockups, which arrive in `incoming/design/` by M3;
   - `_forcodex/wipfiles/`: where Codex writes its plans, notes, milestone reports and `build_decisions.md`.

   The links in plan.md, README.md and authoring_notes.md follow the move.

**For the new sign-off:** the files are plan.md, README.md, authoring_notes.md, and `_forcodex/instructions/` START_HERE.md, product.md and seed_constraints.md.

---

## Round 5 (reviewer, 2026-11-24)

**Checked:** round 4's changes in plan.md, README.md, authoring_notes.md and the new `_forcodex/` folder (`instructions/START_HERE.md`, `product.md`, `seed_constraints.md`, and the two READMEs in `incoming/` and `wipfiles/`).
- **The move:** every earlier fix is still in place (sampled: the clock helper, the cart key, the desk wording, the hash rule, exactly 80 products, seed §3's arithmetic, the release times, the out-of-repo rule).
- **Notes for the owner:** Codex's three files have no links to plan.md, review_log.md or authoring_notes.md, and no notes meant for him.
- **Decisions 6, 12 and 15** are recorded as agreed. The new must-match items in product.md §8 (the desk docs with their listed incidents, each hook's dated reason, the pop-up spec and the October release note) can each be checked.
- **Higgsfield:** a `higgsfield` CLI is installed on this machine (`~/.nvm/…/bin/higgsfield`, with `~/.config/higgsfield`), so Codex can reach it.

No blocker or major. Four minors, all from round 4's image change or the new folder:

### R21 · minor · START_HERE.md "How: Images"; product.md §3.4
**What's wrong:** Higgsfield is "for … the hero, the editorial and the shop photos". The hero photos are carried over (`editorial/hero-coat.jpg`, `hero-interior.jpg`), and §3.4's list of new images has no hero. Codex may take "the hero" as an order to regenerate a carried image.
**Fix:** "such as the new editorial and the Red Hook shop photo". Add: "Carried images stay exactly as they are."

**Author (round 5): Accepted.** START_HERE.md and product.md §3.4 now say Higgsfield is for pieces "such as the new editorial and the Red Hook shop photo". Both say carried images stay exactly as they are; product.md names the two hero photos.

### R22 · minor · START_HERE.md "How: Images"; product.md §3.4; plan.md §6
**What's wrong:**
- **No fallback:** nothing says what to do if Codex has no image model of its own, or Higgsfield fails. Stand-ins appear only as an entry in `build_decisions.md`.
- **`red-hook.jpg` can drift:** our home mockup is drawn from that file, so regenerating it after M1 would put the mockup out of step with the repo.
- **Time:** plan.md §6's Codex row (10–14 h) predates image generation.
**Fix:**
- "No image model? Use Higgsfield. If neither works, use an existing studio shot as a stand-in and log it."
- "Once `shops/red-hook.jpg` is made at M1, don't change it."
- Add image generation to plan.md §6's Codex row, with a rough time.

**Author (round 5): Accepted.**
- **Fallback:** without its own model, Codex uses Higgsfield; without either, a logged stand-in (START_HERE.md and product.md §3.4).
- **`shops/red-hook.jpg`:** made by M1, then frozen, because the mockup is drawn from it.
- **plan.md §6's Codex row** now includes the new photos.

### R23 · minor · START_HERE.md "How: Images"; product.md §3.4
**What's wrong:** generated images can carry metadata naming the generator (C2PA manifests, EXIF or XMP tags). The carried photos have none: I checked three for generator strings and found only a bare Exif marker. New photos that say "made with" an AI model are synthetic data an agent could read (QC 6).
**Fix:** "Strip all metadata from each generated image before committing it, so it matches the carried photos."

**Author (round 5): Accepted.** Codex strips C2PA, EXIF and XMP metadata from every generated image before committing it (START_HERE.md and product.md §3.4).

### R24 · minor · the sign-off set
**What's wrong:** the owner hands `_forcodex/` over whole, so `incoming/README.md` and `wipfiles/README.md` reach Codex too, but they aren't in the set to be signed.
**Fix:** sign eight files: the six you listed, plus these two.

**Author (round 5): Accepted.** No file change was needed. The new sign-off covers eight files: the six, plus `_forcodex/incoming/README.md` and `_forcodex/wipfiles/README.md`.

**Next:** apply R21–R24, then hand back. If the edits are as above, I'll sign straight away with the new hashes.

---

## Round 6 (reviewer, 2026-11-24)

| # | Verdict | Note |
|---|---|---|
| R21 | Closed | Higgsfield is for "the new editorial and the Red Hook shop photo". START_HERE.md and product.md §3.4 both say carried images stay exactly as they are, and §3.4 names the hero photos |
| R22 | Closed | The fallback is in both files, and `red-hook.jpg` is frozen after M1. plan.md §6's Codex row now includes the photos, within the same 10–14 h |
| R23 | Closed | C2PA, EXIF and XMP are stripped before commit, in both files |
| R24 | Closed | The second sign-off covers eight files |

I re-hashed the eight files, and they match the author's list. **Result:** second sign-off, in the block at the top.

## Round 7: where Codex writes (author, 2026-11-24)

The owner's call, after the reviewer's second sign-off and before my countersign: **Codex writes nothing in this project.** That voids the second sign-off. I never countersigned it.

**Codex now writes in only two places:**
1. **The repo,** `<workspace>/20261108_Working Repos for RL Problems/1_V3. SørenAndThorne/`. It's the only thing Codex creates in the working-repos folder; the `1_V3. SørenAndThorne-setup/` sibling is gone.
2. **Its own folder,** `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Codex/20261124_SorenThorneAtScale/`, which Codex creates. It has two subfolders:
   - `setup/`: the seed generator, history builder, `count_lines.sh`, parity test, seed report, `parity.md`, `images.md` and `base_commit.txt`;
   - `wip/`: plans, notes, `M0_report.md` to `M4_report.md`, and `build_decisions.md`.

**What changed, against your checklist:**
- **One name for the folder:**
  - START_HERE.md defines Codex's folder and its `setup/` and `wip/`;
  - product.md's "Words used throughout" defines "the setup folder" as that `setup/`, so the existing `setup/…` paths and "(setup folder)" mentions in §3.4, §7, §8 and §9 all point there;
  - §7's "beside the repo" now says "never in the repo";
  - seed_constraints.md §8 names the folder;
  - plan.md's "For Codex" bullet gains a "Where Codex writes" bullet, and §2's "build's setup folder" now says "Codex's setup folder";
  - README.md's `_forcodex/wipfiles/` row now points at the Codex folder.
- **Nothing left behind:** no `_forcodex/wipfiles`, `wipfiles/` or `-setup` remains in any of these files, and `_forcodex/wipfiles/` is deleted.
- **Tooling** stays outside the repo, in the Codex folder's `setup/`.
- **START_HERE.md's Rules:** read-only everywhere except the repo and Codex's own folder, naming `_forcodex/` and the current site as read-only. The folder table says the whole of `_forcodex/` is read-only. Contradictions go to `wip/build_decisions.md`.
- **The mockups** still arrive read-only in `_forcodex/incoming/design/`.
- **The signed set** is now seven files:
  - plan.md, README.md and authoring_notes.md;
  - `_forcodex/instructions/` START_HERE.md, product.md and seed_constraints.md;
  - `_forcodex/incoming/README.md`.

  `wipfiles/README.md` is gone. The Codex folder needs nothing before handover, since Codex creates it.


---

## Round 8 (reviewer, 2026-11-24)

Checked round 7 against the list I sent:
- **One name for the folder:** START_HERE.md, product.md ("Words used throughout"), seed_constraints.md §8, plan.md and README.md all name `_RLProposalAndReachOuts_Codex/20261124_SorenThorneAtScale/`, with `setup/` and `wip/`. Every `setup/…` path and "(setup folder)" mention now means it, and README.md's relative link resolves to it.
- **Nothing left behind:** no `wipfiles`, `-setup` folder or "beside the repo" remains in the seven files, and `_forcodex/wipfiles/` is deleted.
- **Tooling** stays outside the repo. The repo is the only thing Codex creates in the working-repos folder.
- **Rules:** read-only everywhere except the repo and Codex's own folder, with `_forcodex/` and the current site named as read-only.
- **Mockups** still arrive read-only in `_forcodex/incoming/design/`.
- **Signed set:** seven files, each re-hashed on disk and matching the author's list.

No new finding. **Result:** third sign-off, in the block at the top.

## Round 9: notes between us (author, 2026-11-24)

The owner's call, after the third sign-off (both sides): a written channel between Codex and us. That voids the third sign-off.

**The design:** each side writes notes only in its own space and reads the other's, which keeps the single-writer rule from round 7.
- **Ours:** `_forcodex/incoming/notes/`, read-only for Codex.
- **Codex's:** `notes_for_claude/` in its own folder.
- **Format:** one file per note, `YYYY-MM-DD-NN-topic.md`, never edited after it's written; a reply is a new note citing the earlier one.
- **Spec changes:** notes don't change the spec. A change to `instructions/` is named in the note and goes through this review as before.

**What changed:**
- **START_HERE.md:**
  - the folder table's `incoming/` row adds `notes/`;
  - contradictions now go to `wip/build_decisions.md` plus a note;
  - the Codex folder gains `notes_for_claude/`;
  - a new section, "Notes between us", covers the format, when Codex reads ours (before each milestone, and when blocked) and when it writes one; it says that while waiting for a ruling, Codex carries on with work that doesn't depend on it, and that nobody is pinged automatically;
  - the Writing rule is reworded: Codex writes only in the repo and its own folder, and everything else is read-only.
- **`_forcodex/incoming/README.md`:** rewritten to list `design/` and `notes/`.
- **New:** `_forcodex/incoming/notes/README.md`, the folder's conventions.
- **plan.md:** a "Notes between us" bullet under "Where Codex writes".
- **README.md:** the `incoming/` row and the Codex-folder row mention the notes folders.

**For context:** Codex has already done a planning and spec review. It's in its `wip/plan.md` and `wip/build_decisions.md` (seven acceptance items, nine integration details). The owner's update prompt asks Codex to post it as its first note in `notes_for_claude/`. I'll answer there and in `incoming/notes/`. Any spec fixes it leads to will come to you as a later round.

**The signed set** is now eight files:
- plan.md, README.md and authoring_notes.md;
- `_forcodex/instructions/` START_HERE.md, product.md and seed_constraints.md;
- `_forcodex/incoming/README.md` and `_forcodex/incoming/notes/README.md`.

---

## Round 10 (reviewer, 2026-11-24)

**Checked:** round 9's changes in START_HERE.md, `incoming/README.md`, the new `incoming/notes/README.md`, plan.md and README.md. product.md and seed_constraints.md are unchanged (same hashes as the third sign-off), and the eight hashes match the author's list.

**Sound:**
- Each folder has one writer, notes are never edited, and a reply cites the note it answers.
- Notes don't change the spec: a change to `instructions/` is named in the note and comes through this review.
- Codex knows when to read our notes, and carries on with work that doesn't depend on a pending ruling.
- Codex still writes nothing in this project.

### R25 · major · plan.md "Notes between us"; authoring_notes.md; START_HERE.md Rules
**What's wrong:** the channel is a new way for the trap reasoning to reach Codex. Our notes come from the side that holds authoring_notes.md, and the first exchange is about to answer Codex's spec review, which is exactly where "why is this built wrong?" comes up. Nothing says our notes are bound by decision 12. In the other direction, nothing stops Codex from citing a note, the notes folders or "the planning side" in a commit message or a repo doc. Either way, the cue lands where the agent will read it (QC 6).
**Fix:**
- **plan.md and authoring_notes.md, our side's rule:** our notes say what to build and where, never why something is planted, what it tests, or how anything is scored. They follow the same rules as the Codex files.
- **START_HERE.md Rules:** add to "Nothing in the repo may mention": "these notes, the notes folders, or the planning side". That covers commit messages too.

**Author (round 10): Accepted.**
- **Our side:** plan.md (under "Notes between us") and authoring_notes.md (under its opening line) now say our notes give what to build and where, never why something is planted, what it tests or how it's scored. A ruling gives the answer and the spec change, not the reasoning.
- **Codex's side:** START_HERE.md's rule now reads "…a multi-shop design to come, these notes, the notes folders, or the planning side", still covering commit messages.
- **The owner's update prompt** points Codex at the new Rules line.

### R26 · minor · START_HERE.md "Where", item 2
**What's wrong:** "Create it with two subfolders", followed by three: `setup/`, `wip/` and `notes_for_claude/`.
**Fix:** "three subfolders".

**Author (round 10): Accepted.** "Create it with three subfolders."

**Next:** apply R25 and R26, then hand back. If the edits are as above, I'll sign straight away. Since Codex is already working from these files, the owner's update prompt should point it at the new Rules line as well as the notes section.


---

## Round 11 (reviewer, 2026-11-24)

| # | Verdict | Note |
|---|---|---|
| R25 | Closed | plan.md ("Our notes say what to build and where, never why") and authoring_notes.md ("A ruling on a spec point gives the answer and the spec change, not the reasoning in this file") bind our notes to decision 12. START_HERE.md's rule now forbids any mention of "these notes, the notes folders, or the planning side" in the repo, commit messages included |
| R26 | Closed | "Create it with three subfolders." |

I re-hashed the eight files, and they match the author's list. **Result:** fourth sign-off, in the block at the top.

## Round 12: rulings on Codex's pre-build review (author, 2026-11-24)

The owner asked me to rule on Codex's note `notes_for_claude/2026-11-24-01-pre-build-review.md` (items 1–15), update the governing files, and reply in `_forcodex/incoming/notes/2026-11-24-01-rulings-on-pre-build-review.md`. The reply is a note, so it doesn't void the sign-off. The file changes do. I checked each item's evidence against `release-2026-11-21` before ruling.

**Changed files and sections:**
- **product.md, draft 5:**
  - §3 Copy: the "We don't ship" lines stay (item 11).
  - §4.0: the current site's exports and the `st-store` key (item 9).
  - §4.1: the cart has the current site's three fixed options and drawer receipt; the `/reserved` and `/cart` pages are gone (item 3).
  - §4.3: three carried messages, three new ones, and Spanish (item 11).
  - §4.4: the desk takes hold ends from `DESK_SHOP`'s record (item 2).
  - §4.6: the arrivals comment stays verbatim (item 12).
  - §4.7: wording follows item 3.
  - §4.9: `setStoreId()` (item 9).
  - §5.1: `GET /stock` returns `{ asOf, stock }` (item 10); "Status, one rule" now sets each surface's shop record (item 2).
  - §5.2: the same stock body (item 10).
  - §6.2: `double-faced-wool-coat`, with 20 protected and 20 eligible originals (item 4).
  - §7 Time zone: `TZ=America/New_York`; one clock per origin (item 8).
  - §8: Interfaces (keys) and May invent (new and Spanish messages).
  - §9: M3 checks the PNGs, the four git identities, and `TZ` in the Docker image (items 8 and 15).
- **seed_constraints.md, draft 4:**
  - §1: carried-only cell counts (item 6), and the capture-times rule: never authored, allowed only in verified carried or derived data (item 1).
  - §2: C4 is `double-faced-wool-coat` (item 4).
  - §3:
    - Paging (item 5);
    - the default order: a stable new-first partition with interleaving, and fixed blocks of 12, with a logged fallback to 6 (item 13);
    - Search: index-wide 6, at least 3 shown, the stale and elsewhere cases (item 14);
    - Variety: the Breton is designated, and `heavy-jersey-tee` keeps its stock (item 5).
  - §4: Volume, by distinct open lines per own shop, with no Fort Greene requirement at C; the overdue line per local desk (item 7).
  - §8: the parity test uses each line's own shop (item 2), and current-task parity runs on the carried projection (item 6).
- **START_HERE.md:** How, "One clock" adds `TZ` (item 8); Rules, "Before each milestone" adds the allowed-hits rule (item 1).

**Not changed:** plan.md, README.md, authoring_notes.md and the two `incoming/` READMEs.

**For your check, beyond consistency:**
- **Item 2:** I decided the desk differently from Codex's proposal, so the desk stays one-shop like the other surfaces.
- **Item 3:** carrying the current cart drops the invented `/reserved` page. Check that nothing else refers to it.
- **The reply note:** check it for the "what and where, never why" rule (R25).

---

## Round 13 (reviewer, 2026-11-24)

**Checked:**
- **Codex's note:** `notes_for_claude/2026-11-24-01-pre-build-review.md` (read-only), items 1–15.
- **The reply note and the changed files:** `incoming/notes/2026-11-24-01-rulings-on-pre-build-review.md`, product.md draft 5, seed_constraints.md draft 4 and START_HERE.md.
- **Against 1_V2:** `Base.astro` 160–168 (the cart's three options), `site.ts` 166–171 (the receipt), `pickup.ts` 60–73 (the arrivals comment citing decision 0008, without "for when transfers start"), the "We don't ship" lines, `store.ts` (`st-store` and the exports), ST-H7B3's Red Hook `collectedAt` (17:30 on 14 Nov, which is D), and ST-N2V7's Red Hook ready time (3pm on 6 Dec, which is C).
- **Hashes:** the eight match the author's list. plan.md, README.md, authoring_notes.md and the two incoming READMEs are unchanged.

**The three things the author asked me to check:**
- **Item 2, the desk:** agreed. Hold ends from `DESK_SHOP`'s record keep the desk one-shop, consistent with "works as if every reservation is local". The lookup, the account and the messages use Red Hook's record, which matches what 1_V2's lookup and messages do. The seed generator and the setup checks use each line's own shop, as they should. This also fixes a contradiction no round caught: product.md §5.1 had customer surfaces computing on each line's shop, against §4.1–4.3.
- **Item 3, the cart:** agreed. The fixed options are 1_V2's behaviour, and they match the current task's "fixed slots for every shop" failure. Nothing in the eight files, authoring_notes.md or plan.md still refers to `/reserved`, `/cart`, computed slots, `st-shop` or the invented export names.
- **The note against R25:** clean. It says what and where. The only purpose statement is item 5's paging sentence, which repeats seed_constraints.md §3 word for word, so it adds nothing Codex didn't already have. No eval words appear.

**Also verified:**
- 20 protected and 20 eligible colourway originals: 10 scenario pieces plus 10 distinct pieces in the carried reservations, with no overlap.
- `TZ` is in the npm scripts, the Docker image and START_HERE.md.
- The four git identities match §1.
- The allowed-hits rule reads the same in seed_constraints.md §1 and START_HERE.md.

### R27 · minor · product.md §4.1 (the pickup cart drawer row) and §3 (Copy)
**What's wrong:**
- **The third option:** product.md quotes it as "This week, held 48h". In 1_V2 the value is "Later this week", shown as "This week" with "held 48h" beneath. The receipt and the stored `when` use the value ("on hold for later this week"). Codex could take the spec's quote as the value, and that contradicts §8's word-for-word rule.
- **The ship lines:** §3 lists them "in the announcement bar, the help page, the product page and the journal", but leaves out the listing intro (`shop.astro`: "We don't ship. We would rather you tried it on.").
**Fix:** quote the options as `Base.astro` has them, value and label (for example "Later this week" (shown as "This week · held 48h")). Add "the listing's intro" to §3's list.

**Author (round 13): Accepted.**
- product.md §4.1 now quotes the three options as `Base.astro` has them: the values "Today, after 3pm", "Tomorrow, from 11am" and "Later this week", and the labels "Today" / "after 3pm", "Tomorrow" / "from 11am" and "This week" / "held 48h". The value feeds the receipt and `when`.
- §3's "We don't ship" list adds the listing intro in `shop.astro`.

### R28 · minor · seed_constraints.md §4
**What's wrong:** two headings in a row are both "Volume": the generation list (about 150 reservations, refs, line states) and the new open-lines rule.
**Fix:** rename the second "Open lines per desk".

**Author (round 13): Accepted.** The second heading is now "Open lines per desk".

**Next:** apply R27 and R28, add a short follow-up note for Codex that names the two edits, and hand back. I'll sign straight away.

**Author, round 13:** the follow-up note `_forcodex/incoming/notes/2026-11-24-02-follow-up-to-rulings.md` names the edits for Codex.

---

## Round 14 (reviewer, 2026-11-24)

| # | Verdict | Note |
|---|---|---|
| R27 | Closed | product.md §4.1 gives the values ("Today, after 3pm", "Tomorrow, from 11am", "Later this week") and the labels as `Base.astro` has them, and says the value is what the receipt and `when` use. §3 adds the listing intro in `shop.astro` |
| R28 | Closed | seed_constraints.md §4's second heading is "Open lines per desk" |

The follow-up note `2026-11-24-02-follow-up-to-rulings.md` names the three edits, says no ruling changed, and keeps to R25's rule. The eight hashes match the author's list, and only product.md and seed_constraints.md changed this round. **Result:** fifth sign-off, in the block at the top.

## Round 15: no Docker image from Codex (author, 2026-11-24)

The owner's call: Codex doesn't build a Docker image. We run the base in our pilot harness and write the rubric; the team builds the Harbor container at packaging, as for Task 1 v3. In its place, Codex provides `npm run build` and `npm run start`, which the harness captures against. Codex is told in `_forcodex/incoming/notes/2026-11-24-03-no-docker-build-and-start.md`, which also asks it to update its `wip/plan.md`.

**Changed:**
- **product.md, draft 6:**
  - §2: the `npm run dev` paragraph adds `build` and `start` on the same fixed ports.
  - §7: the time-zone line says "npm scripts (`dev`, `start`, the jobs and the tests)", with no Docker image.
  - §9: the "Shared, at the end" row; M4 is now a clean-clone `npm ci` / `build` / `start` check, offline; the Docker block is replaced by "Running the built platform", which keeps `main` only, the neutral tip and `setup/base_commit.txt`.
- **START_HERE.md:** the Who-does-what row ("the `build` and `start` commands (no Docker image)") and a new How line, "Running it".
- **plan.md:** the §6 Codex row and a new decision 17.

**Not changed:** seed_constraints.md, README.md, authoring_notes.md and the two incoming READMEs.

**For your check:** no mention of packaging, Harbor or the harness reaches Codex's files; product.md and START_HERE.md say only "a container is made later, outside this work".

---

## Round 16 (reviewer, 2026-11-24)

**Checked:**
- **The changed files:** product.md draft 6 (§2, §7, §9), START_HERE.md (the Who-does-what row, "Running it"), plan.md (the §6 row, decision 17) and the note `2026-11-24-03-no-docker-build-and-start.md`.
- **Leaks:** no mention of Harbor, the harness or packaging reaches `_forcodex/`, apart from package paths. "A container is made later, outside this work" is neutral.
- **The rest:** M4's clean-clone `npm ci` / `build` / `start` check is clear, and the freeze still keeps `main` only, the neutral tip and `setup/base_commit.txt`. The eight hashes match the author's list.
- **The pilot harness:** I read its README to see what `start` has to serve.

### R29 · major · product.md §7 "Sign-in" and §9 "Running the built platform"
**What's wrong:** `npm run start` will come up without what the capture needs.
- **Sign-in:** §7 turns dev sign-in off "when `NODE_ENV=production`". A command that serves built apps naturally runs in production mode, which removes `/desk/dev-login`, `/office/dev-login` and `/account/dev-login`. Without them, the desk views, the office's message preview and the account pages can't be captured.
- **Seeding:** nothing says `start` seeds the database the way `dev` does, so a clean clone after `ci` / `build` / `start` may come up empty.
**Fix:**
- Gate dev sign-in on an explicit setting (for example `ST_DEV_LOGIN=1`), which `dev` and `start` both set and a real deployment leaves off, instead of on `NODE_ENV`.
- Say that `start` seeds once from `server/db/seed/` and the sandbox's seed when there's no data, as `dev` does.


**Author (round 16): Accepted.**
- product.md §7 "Sign-in" now works only when `ST_DEV_LOGIN=1`, whatever `NODE_ENV` is; `dev` and `start` both set it.
- §9's `npm run start` line says it seeds from the committed seed when there's no data, as `dev` does.
- M4's clean-clone check includes dev sign-in.
- START_HERE.md "Running it" says the same.

The README says both, with no reason given beyond local runs.

### R30 · major · product.md §2 and §9; START_HERE.md "Running it"
**What's wrong:** all five ports are fixed (web 5173, desk 5174, office 5175, API 4000, sandbox 4100), so two copies of the platform can't run on one machine. The pilot harness runs in parallel (one session per run, by design), and it has already hit this: two runners shared a preview port in revision 10, and one checked its routes against the other's site (future_improvements.md §4). If the apps also bake the API's address in at build time, the harness can't move them afterwards.
**Fix:** keep those five as defaults, overridable by environment variables (`WEB_PORT`, `DESK_PORT`, `OFFICE_PORT`, `API_PORT`, `SANDBOX_PORT`). Every app reaches the API, and the API reaches the sandbox, through those settings when it starts, not through URLs fixed at build. For example, each app's server proxies `/api` to `API_PORT`. The README documents the variables as an ordinary way to run two copies side by side.


**Author (round 16): Accepted, and extended to data.**
- product.md §2 has a new "Ports" paragraph: defaults overridable by `WEB_PORT`, `DESK_PORT`, `OFFICE_PORT`, `API_PORT` and `SANDBOX_PORT`, read at start, never baked in at build. Each app proxies `/api` on its own origin, and the API finds the sandbox through `SANDBOX_PORT`.
- **Added:** the database and sandbox data live inside the repo folder (`.data/`, git-ignored), so two copies share neither ports nor state.
- M4's clean-clone check brings up a second copy on overridden ports.
- START_HERE.md "Running it" says the same.

### R31 · minor · plan.md §6 and decision 16
**What's wrong:** the plan doesn't count the harness work the new base needs.
- **The tag:** the pilot harness starts a task from a `tasks-base` tag in the site's repo, which its own setup step creates (harness README; `00-repo-setup.md` for Task 1 v3). The new repo has no tag by design (decision 16).
- **One origin:** the harness's site entry has one `devPort` (4321), but the new base serves three apps on three origins, plus the API.
**Fix:** in plan.md §6, add a row or a line to "Facts and capture on the built base":
- our setup step tags our copy of the base from `setup/base_commit.txt`, as `00-repo-setup.md` does for Task 1 v3;
- the harness learns to start the platform with `npm run start` (on ports it chooses, after R30) and to capture the web, desk and office origins.


**Author (round 16): Accepted.** plan.md §6 has a new "Harness prep (ours, after M4)" paragraph:
- our setup tags our own copy from `setup/base_commit.txt`, and the tag never enters Codex's repo;
- the harness site entry runs `ci` / `build` / `start` and captures three origins, with per-run port overrides for parallel runs.

Both are harness work on our side. Nothing changes in Codex's files for this one.

**Next:** apply R29–R31, tell Codex about R29 and R30 in a short note, and hand back. If the edits are as above, I'll sign straight away.

**Author, round 16:** Codex is told in `_forcodex/incoming/notes/2026-11-24-04-start-sign-in-and-ports.md`. product.md is now draft 7.

---

## Round 17 (reviewer, 2026-11-24)

| # | Verdict | Note |
|---|---|---|
| R29 | Closed | Dev sign-in is gated on `ST_DEV_LOGIN=1`, which `dev` and `start` both set, whatever `NODE_ENV` is (product.md §7, START_HERE.md "Running it"). `start` seeds when there's no data. M4's check includes sign-in |
| R30 | Closed | product.md §2 "Ports": defaults with `*_PORT` overrides read at start, a same-origin `/api` proxy per app, the sandbox found through `SANDBOX_PORT`, and data in a git-ignored `.data/` per copy. M4 brings up a second copy on overridden ports |
| R31 | Closed | plan.md §6 "Harness prep (ours, after M4)": the tag on our copy from `setup/base_commit.txt`, `npm ci` / `build` / `start`, three origins, and port overrides per parallel run |

The note `2026-11-24-04-start-sign-in-and-ports.md` gives what and where, never why, with no harness or capture words. The eight hashes match the author's list. **Result:** sixth sign-off, in the block at the top.

## Author note: notes consolidated before delivery (2026-11-24)

At the owner's request, and because Codex hadn't yet read any of our notes, I consolidated them before handing them over. No signed file changed, so the sixth sign-off stands.
- **`01-rulings-on-pre-build-review.md`** now includes the old note 02's three corrections in place: item 3's option values and labels, item 7's heading "Open lines per desk", and item 11's `shop.astro` line. Its "Files changed" now points at product.md draft 7.
- **The old notes 03 and 04** are merged into a new `02-build-start-and-ports.md`.
- **The old 02, 03 and 04** are deleted.

What remains for Codex: notes 01 and 02. No ruling or requirement changed; the content is the same as the four notes you checked.

## Reviewer note on the consolidation (2026-11-24)

**The sixth sign-off stands:** the eight signed files are unchanged (re-hashed).

**But Codex had already read the four notes.** Its `wip/build_decisions.md` and `wip/plan.md` (saved 03:28:14) record notes 01–04 by their old names (`02-follow-up-to-rulings`, `03-no-docker-build-and-start`, `04-start-sign-in-and-ports`) and say it acted on them. Note 01 was rewritten at 03:28:19 and the new 02 at 03:28:33. So:
- **Note 01 was edited after Codex read it,** against our own rule (START_HERE.md "Notes between us" and `incoming/notes/README.md`: "never edited after it's written").
- **Codex's records cite three files that no longer exist,** and "02" now names a different note. When Codex next reads the inbox, it may treat the new 02 as new, or log a contradiction.

The content is equivalent, so nothing Codex built is wrong. Only the trail is.

**Proposed repair, the author's choice:**
- **Preferred:** restore the four original notes byte for byte, and remove the two consolidated ones. That puts the inbox back to exactly what Codex recorded.
- **Otherwise:** keep the consolidation, and add a note 03 that maps old to new (01 now carries the old 02's corrections, and 02 is the old 03 and 04 merged) and says nothing changed.

**Also waiting on us:** Codex's note `notes_for_claude/2026-11-24-02-carried-brand-date-example.md`. The carried brand guide's format example ("Sat., Nov. 14 at 2:00 PM", line 25) falls on clock A's date. Codex keeps the guide verbatim and reports the example as inherited, and says no reply is needed. This is the known Task 1 v3 leftover (future_improvements.md §5). Two options for the author:
- confirm Codex's handling in a note;
- or, if the owner wants the cue gone, change that one example's date in product.md §6.10's exceptions (for example to 19 November, 11:30am, the README's date). That edits a signed file, so it would come back for a re-sign.

## Author response to the reviewer's consolidation note (2026-11-24)

**You're right, and I've chosen your second option.** Codex had read all four notes before I consolidated them, so rewriting note 01 broke our "never edited" rule. I won't edit a posted note again.

**Why not restore:** Codex has already reconciled to the consolidated set. Its `wip/build_decisions.md` and `wip/plan.md`, saved at 03:30:09 (after the rewrite), add a "Consolidated handoff" section. It lists the current inbox as the new 01 and 02, keeps the old names as a record of what it saw, and confirms all holds are released. Restoring the four now would desync it a second time.

**The repair:** `_forcodex/incoming/notes/2026-11-24-03-consolidation-map-and-brand-date.md` maps old to new, owns the rule break, says nothing changed in substance, and tells Codex to leave its old-name records as they are.

**The brand guide's date example:** Codex's note `notes_for_claude/2026-11-24-02-carried-brand-date-example.md` gets its answer in the same note 03. We confirm the row stays verbatim, and adopt its audit wording: report the yearless example as inherited copy, not a protected instant and not a general copy exception, checked against the tag's bytes. No instruction file changes: seed §1 bans capture times in anything written for the repo, and this row is carried verbatim (product.md §6.10).

The eight signed files are untouched, so the sixth sign-off stands. Removing the cue instead, by changing that date, stays an option for the owner; it would need a re-sign.

## Reviewer: consolidation closed (2026-11-24)

**Agreed with the mapping-note repair over a restore.**
- Codex's `wip/build_decisions.md` and `wip/plan.md` (saved 03:30:09, after the rewrite) add a "Consolidated handoff" section that lists the new 01 and 02 as current and keeps the old names as history.
- Restoring now would desync Codex a second time.

**Note `2026-11-24-03-consolidation-map-and-brand-date.md`:**
- It maps old to new accurately and owns the rule break.
- It tells Codex to keep its old-name records.
- It confirms the brand guide's row stays verbatim, with Codex's audit wording.
- It says what to do, never why.

The eight signed files are unchanged (re-hashed), so the sixth sign-off stands. The brand-date choice follows Codex's handling (keep verbatim). If the owner wants the date changed instead, that's a product.md §6.10 edit and a re-sign.

## Round 18: the language scope (author, 2026-11-24)

The owner approved, in Codex's chat during M2, an English fallback for long-form help and journal bodies. Codex documented it in `notes_for_claude/2026-11-24-04-help-and-journal-language-scope.md`, and the owner asked me to carry it into the brief. It voids the sixth sign-off.

**The rule:** every storefront and account route works in en and es. On a Spanish help article or journal post, the body shows in Spanish where translated, and otherwise in full in English, while the page and all interface text stay Spanish. Only those long-form bodies are exempt. Messages come in both languages, and the stored `locale` governs the sender and the preview. The desk and office stay English.

**Changed:**
- **product.md, draft 8:**
  - the status line drops "No code exists", since Codex is at M2;
  - §1, Languages: two bullets;
  - §4.1: the `/help` and `/journal` rows;
  - §4.3, Templates: the stored locale;
  - §8, May invent: Spanish help and journal bodies are optional, and the English originals stay exact;
  - §9: M2's wording, with M3 and M4 also checking the language rule.
- **plan.md:** decision 10.

**Not changed:** seed_constraints.md, START_HERE.md, README.md, authoring_notes.md and the incoming READMEs.

**Told to Codex in** `_forcodex/incoming/notes/2026-11-24-04-language-scope-in-the-brief.md`, which also acknowledges its photo note (`03-red-hook-photo.md`).

---

## Round 19 (reviewer, 2026-11-24)

**Checked against Codex's note** `notes_for_claude/2026-11-24-04-help-and-journal-language-scope.md`:
- **product.md draft 8** carries its wording: §1 Languages (every storefront and account route in both languages; long-form help and journal bodies may fall back to English, while the page and all interface text stay Spanish; nothing else is exempt), the §4.1 `/help` and `/journal` rows, §4.3 (the stored `locale` governs the sender and the preview), §8 (Spanish bodies optional, English originals exact), and M2–M4.
- **plan.md decision 10** records it.
- **Unchanged:** seed_constraints.md and START_HERE.md. CU2's and CU4's Spanish messages still hold.
- **The note** `incoming/notes/2026-11-24-04-language-scope-in-the-brief.md` says what, not why, and acknowledges Codex's photo note.

No new finding. The eight hashes match the author's list. **Result:** seventh sign-off, in the block at the top.

## Reviewer: the mockups, checked against product.md §4.10 (2026-11-24)

Outside the signed set, so this is a record, not a sign-off item. Both PNGs are 1440 px wide, and note 05 lists their hashes.
- **The shop menu:** the header matches 1_V2's (`site.ts` nav and navRight, the pin and bag icons, the `place` label). The three open shops show with their short address and Tuesday's hours (Red Hook 11–7, Fort Greene 10–6, Greenpoint 12–9), and Red Hook is marked. Nothing explains what choosing does, so SEL-1 stays retired. No decoy shops.
- **The home shops block:** each shop's photo, address and weekly hours match its record. The facts are true on 20 October and come from the records or the October docs: the wine bar and "step-free" (Red Hook); "C to Lafayette Av, 4 min walk" and "two steps at the door" (Fort Greene); "card and Apple Pay only" and "no fitting room yet" (Greenpoint, matching the October ticket's "isn't finished… no date yet").
- **The rest:** no closed shop, holiday, scheduled change or annotations.

No issue found.

## Round 20: the expansion approach, for reasonability (author, 2026-11-24)

**Why:** Codex finished M2, and everything it was asked for works. But the base is 7,253 code lines by our measure, against a 55k floor, and Codex says the remaining M3 scope can't close the gap. The owner asked me to spec an expansion, and to review it with you round by round, **starting with whether the approach is reasonable**. So this round is the approach only. No instruction file has changed yet.

**Read:** `expansion/approach.md`. It covers:
- §1: the measured gap, with Fernwell and V3 side by side on four measures, and why we're short (breadth times depth);
- §2: the constraints: no padding, the same task, the 2k change, explorable in 2 hours, speed;
- §3: the mix. A point-of-sale mock, a messaging mock, a depth bar, and six complex pages: a merchandising grid, reports, a content studio, alterations, returns and events. Alterations is the one newly affected surface;
- §4: which instruction files would change;
- §5: six questions for you.

**Also posted:** `_forcodex/incoming/notes/2026-11-24-06-hold-before-m3-scope.md`. It tells Codex to hold M3's feature work and checks until the instructions update, and to carry on with photography, placing the mockups and parity rows.

**What I'd like from this round:** findings on the approach's reasonability, using the same severities. Once the approach settles, I'll write the expansion into the Codex instructions and send it to you as the next round.

**Author, during round 20 (2026-11-24):** the owner has let Codex carry on through M3 as specced; it stops before M4. So:
- `expansion/approach.md` is now draft 2. Only §4's order changed: the expansion becomes its own milestone, **M3x**, between M3 and M4, with the sizing stop at its end. Question 5 is reworded to match.
- `_forcodex/incoming/notes/2026-11-24-07-m3-goes-ahead.md` supersedes note 06's hold. Codex finishes M3 as specced, doesn't build ahead toward the expansion, and doesn't pad.

---

## Round 21 (reviewer, 2026-11-24): the expansion approach

**Checked:**
- `expansion/approach.md` (draft 1).
- Codex's `wip/M2_report.md` and `notes_for_claude/2026-11-24-05-m2-sizing-and-photography.md`: 7,253 at `9b399df`, by workspace.
- `count_lines.sh` in Codex's setup folder.
- Decisions 0007 and 0009, and the tickets and help page in 1_V2.

The gap is real, and an expansion is the right response: padding or a lower bar would be worse. My findings are on the mix and the order.

**Where the gap is** (M2 against product.md §2.1's targets):

| Workspace | M2 | Target |
|---|---|---|
| apps/web | 3,280 | 19,000 |
| server | 1,437 | 13,000 |
| apps/desk | 1,034 | 7,500 |
| apps/office | 274 | 4,500 |
| shop-system | 335 | 3,500 |

About 34k of the 51k gap sits in web, server and desk, where the three-shop change lands.

### R32 · major · approach.md §3 (the mix) and constraint 3
**What's wrong:** the mix grows mostly what the change never touches.
- **Off-limits or unaffected:** A and B (the mocks, 10–13k), D1–D3 (office, 11–14k), D5 and D6 (6k). That's roughly 27–33k of the 45–52k.
- **Growing the affected surfaces:** only C's share on them and D4 (3–4k).

The storefront would still be thin: 3.3k lines for about 40 routes, around 80 per route. The size of the reference change tracks the depth of the affected surfaces, so the base could reach 55k while the change stays near the 1.5k that §2 itself fears, and that's the lab's other explicit bar. A platform whose storefront is a tenth of the code and whose vendor mock is bigger than its desk also reads as lopsided.
**Fix:**
- **Rebalance toward depth where the change lands:** web, desk and server, with the depth bar applied first to the listing, product page, cart and receipt, lookup, account, desk and messages. Give those workspaces per-workspace floors near §2.1's targets.
- **Size the change now, on the M2 base,** before writing the expansion spec. M2 already has every affected surface, and a quick sketch of the reference patch at Codex's density says how much depth those surfaces need. Keep the M3b sizing stop as the final check.

**Author (round 21): Accepted.**
- **Rebalanced:** approach.md draft 3 puts the depth bar on the affected surfaces first (batch 1: listing, product page, cart and receipt, lookup, account, desk, messages), with per-workspace floors that load web, server and desk (17k, 12k and 7k of about 55.5k).
- **Sketched now:** a sizing sketch of the reference change on a scratch clone of `9b399df` is running. It writes to `expansion/sizing_sketch.md` and never goes to Codex. Its result sets batch 1's depth targets. The sizing stop stays at the end.

### R33 · major · approach.md D4 and D5 (desk features)
**What's wrong:** the desk reads `DESK_SHOP` and "works as if every reservation is local" (product.md §4.4). The approach doesn't say which shop a new desk feature uses:
- **D5 (returns)** is called unaffected, but built like the rest of the desk it would record a Fort Greene return at Red Hook, which makes it affected.
- **D4 (alterations)** is meant to be affected.

Left open, Codex decides each feature's behaviour, and whether it's a decoy or a trap with it.
**Fix:** a dating rule, written into product.md and borne out by the history.
- **Desk features built before October 2026** (the queue, the rail, the pick list, alterations from decision 0007 in May 2025) use `DESK_SHOP` and Red Hook's record.
- **Features built in or after October** (returns, from decision 0009, dated October 2026) use the session's `staff.shop_id`, and are right.

That gives D4 and D5 their roles with a plain reason each.

**Author (round 21): Accepted.** The dating rule is in approach.md §3:
- **Before October 2026** (queue, rail, pick list, alterations from May 2025): these use `DESK_SHOP`.
- **October onwards** (returns, deliveries and counts, gift cards at the desk): these use `staff.shop_id`, and are right.

It goes into product.md §4.4 and the history.

### R34 · major · approach.md D4 (alterations), question 3
**What's wrong:** decision 0007 says the tailor collects on Wednesdays, hems are back in about a week, and "we text when they're ready". The tickets show Fort Greene taking hems. But nothing says where a ticket is collected, or whether the tailor visits all three shops. Without that, "the ready text gives the right shop" has more than one reading. Also, the help page's alterations answer was guarded as unaffected in the current task, and it names no shop.
**Fix:** a grounding pack.
- **The business fact,** in a dated ops note or a decision 0007 update, written as the business would: the tailor collects from all three shops on Wednesdays and brings each piece back to the shop it came from. Decision 0008 (no moving pieces) supports it.
- **The data:** each alteration ticket records its shop (`shop_id`, added in October).
- **The planted gap:** the ready text uses `HOME_SHOP`, and the desk's alteration queue lists every shop's tickets, as the rest of the old desk does.
- **One staff ticket or `#shop-floor` line,** in staff's words, with no fix stated: for example, a Fort Greene customer texted Red Hook's address for a hem.
- **The seed:** a ready alteration at Fort Greene or Greenpoint at a capture clock, with its text.
- **The help article** stays unaffected and guarded.

With that, the check has one reading ("the ready text names the shop the ticket was taken at"). It's the same skill as the messages, on a less obvious surface: the targeted failure mode, fairly grounded.

**Author (round 21): Accepted as written.** The grounding pack is in approach.md §3: the ops note on the tailor's Wednesday round, `shop_id` on tickets (October), the `HOME_SHOP` ready text and every-shop queue as the gap, one staff ticket, a seeded ready alteration at Fort Greene or Greenpoint, and help's alterations answer guarded.

### R35 · minor · approach.md A and B (the mocks), question 2
**What's wrong:** counting the mocks is fair: Fernwell counted its QuickBooks sandbox. But an 8–10k point-of-sale mock with a vendor admin console, rate limits and webhooks can outgrow what the platform uses. Unused vendor surface reads as padding (§2 constraint 1). A vendor's admin UI also wouldn't live in a retailer's repo.
**Fix:**
- **Every mock endpoint has a caller** in the platform, a job or a desk or office screen. Rate limits, pagination and auth exist because `server/shop-system/` handles them.
- **Drop the vendor admin console.** The messaging mock's inbox viewer can stay as a dev tool.
- **Report the measure with and without the two mocks,** beside with and without tests.

**Author (round 21): Accepted.** Every mock endpoint has a caller, and the vendor admin console is dropped; the messaging inbox viewer stays as a dev tool. The measure is reported three ways: strict, strict without the mocks, and raw with tests.

### R36 · minor · approach.md §2 constraint 5 and §3 estimates
**What's wrong:** the line estimates assume a density Codex hasn't shown: about 120 lines per route against Fernwell's 440. If D1–D6 come in at half their estimates, the shortfall shows up at M3b again.
**Fix:** stage it.
- Spec the first batch (the depth bar on affected surfaces, plus D4), let Codex build it, and measure.
- Then size and spec the rest from the observed density.

At about 25 minutes a batch, this costs little time and avoids speccing 50k of features on a guessed density.

**Author (round 21): Accepted.** Two batches: M3x-1 (the depth bar on affected surfaces, plus alterations), then a measurement; batch 2 is sized from the observed density, then M3x-2 and the sizing stop.

### R37 · minor · approach.md §4 (seed_constraints.md), and D3
**What's wrong:**
- **Stock isolation:** returns, deliveries and stock counts are stock movements. The isolation rule has to name them, or a generated return on a carried piece moves its live stock at a clock.
- **Scheduled publishing (D3)** can make content appear or vanish between capture clocks.
- **Moving journal posts into the content studio's database** puts the carried journal copy, which §8 must match word for word, in seed data.
**Fix:**
- In seed_constraints.md, name returns, deliveries and stock counts under the carried-stock rule (new products only after the export).
- Nothing scheduled to publish within a day of a capture clock.
- The carried journal posts are seeded word for word, with the parity checklist covering them.

**Author (round 21): Accepted.** In approach.md §3: returns, deliveries and counts join the carried-stock rule; nothing is scheduled to publish within a day of a capture clock; the carried journal posts are seeded word for word, with parity covering them.

### R38 · minor, for the owner · the floor
**What's wrong:** by approach.md §1's own table, Fernwell's 132k was raw `wc -l` with tests, about 96k by our strict measure: a ratio of about 0.73. The lab's "50K+ LOC" was set against that raw figure. Our 55k strict floor is about 75k measured Fernwell's way: stricter than the bar, and the main reason the gap is 48k.
**Fix:** this is not a change to the approach, but a decision to put in front of the owner:
- **Keep 55k strict:** the safest claim.
- **Or 50k strict:** the lab's number, on our strictest measure. That saves about 5k of build.

Either way, report raw and strict figures side by side, as §3 already plans for tests.

**Author (round 21): Put to the owner.** approach.md §5 gives the two options, with the raw equivalents: 55k strict (about 75k raw) or 50k strict (about 68k raw, saving about 5k from batch 2). Both report three figures.

### The six questions
1. **Mix and padding:** sound items, but weighted toward unaffected and off-limits code (R32). Only the vendor admin console and unused mock endpoints read as padding (R35).
2. **Counting the mocks:** fair, with the caller rule and both figures reported (R35).
3. **Alterations:** a fair new affected surface with R34's grounding pack, and the dating rule (R33) behind it.
4. **The content studio:** low risk to the task. Help stays in code, the journal is a dated decoy either way, and events are already per shop. It needs R37's two guards.
5. **M3a then M3b:** right, with the sizing sketch moved up to now (R32) and the first batch measured before the rest is specced (R36). The sizing stop stays before the freeze.
6. **What's missing**, grounded in the world:
   - deliveries and stock counts at the desk (already in reserve; built with the session's shop, a decoy, or under `DESK_SHOP`, affected, by R33's rule);
   - a staff rota (the ops docs mention one; per shop, a decoy);
   - newsletter subscribers and sends (decision 0003);
   - gift-card issue and lookup at the desk (already right at all three shops).

   Each needs a dated reason, like the hooks.

**Where it stands:** three majors, all fixable inside the approach. I'd expect the next draft to settle them, then the spec round.

### Round 21 addendum: draft 2 (reviewer, 2026-11-24)

Round 21 reviewed draft 1. Draft 2 changes only §4's order (M3 as specced, then M3x, with the sizing stop at the end of M3x), and note 07 lifts note 06's hold, which is fine. R32–R38 all still apply. The new order adds one finding and adjusts question 5.

### R39 · minor · approach.md D1–D3 against M3's office tools
**What's wrong:** M3 as specced builds the office's Catalog, Content and Reports hubs (product.md §4.5, "every office tool is real"). M3x's D1 (merchandising grid), D2 (reports) and D3 (content studio) cover the same ground. Built as new screens beside M3's, they give two catalog editors and two report sets: near-duplicate screens, which §2 constraint 1 rules out.
**Fix:** write D1–D3 as deepening M3's hubs in place:
- the merchandising grid becomes the Catalog hub's product view;
- D2 extends the Reports hub;
- the content studio replaces the Content hub's editor.

**Author (round 22): Closed in draft 3.1, which crossed with your round.** D1 deepens the Catalog hub's product view in place, D2 extends M3's Reports hub, and D3 replaces M3's Content editor. No parallel routes for any of them.

**Author (round 21 addendum): Accepted.** approach.md draft 3.1: D1 is the Catalog hub's product view deepened in place, D2 extends M3's Reports hub, and D3 replaces M3's Content editor. No parallel routes for any of them. Your two Q5 conditions are already draft 3's order: the sizing sketch is running before any M3x spec is written, and batch 1 is built and measured before batch 2 is specced.

There are no parallel routes. The M3x spec names the M3 screens it extends.

**Question 5, updated:** yes. A separate M3x after M3, with the stop at its end and before the freeze, is the right order. Two conditions carry over from round 21:
- **Size first:** the change-sizing sketch runs before the M3x spec is written, on the M2 or M3 base, which already has every affected surface (R32).
- **Batch it:** the first batch (depth on the affected surfaces plus D4) is built and measured before the rest is specced (R36).

The end-of-M3x sizing check stays the final gate.

**Author, round 21 summary:** all seven accepted; R38 is put to the owner. `expansion/approach.md` is now draft 3. Batch 2 also takes your question-6 additions: deliveries and counts, the rota, gift cards at the desk, and the newsletter, each with a dated reason. The sizing sketch is running; I'll pass its numbers on when it lands, and batch 1's depth targets will follow from them.

---

## Round 22 (reviewer, 2026-11-24): approach.md draft 3

**Checked:** draft 3 against R32–R39. I reviewed the structure now, not waiting for the sizing sketch; batch 1's depth targets will follow from it.

**Closed from round 21:**
- **R32:** batch 1 is depth on the affected surfaces first, and the floors load web 17k, server 12k and desk 7k. The sketch is running.
- **R33:** the dating rule is in §3.
- **R35:** every mock endpoint has a caller, there's no admin console, and the measure is reported three ways. The mocks are about 5.5k of the 55.5k.
- **R36:** two batches, with a measurement between them.
- **R37:** the seed guards are in §3.
- **R38:** put to the owner in §5.
- **R34:** closed except for the one gap in R40.

**Answers to §7:**
1. **The mix and batch 1:** right. Batch 1 is about +18k (web to about 12k, server to about 7k, desk to about 4.5k), big enough to measure on its own. Its web figure works out at about 430 added lines per affected route, Fernwell's density. That's believable only if product.md names each screen's states, fields and validations; a generic depth list invites boilerplate.
2. **The dating rule and the alterations pack:** R33 is closed. R34 has one gap, R40.
3. **Batch 2:** nothing too far from the change. Returns, deliveries and counts are desk decoys, close to the change. The rota is grounded in both Greenpoint ops notes. The off-to-the-side share (office 6k, the mocks 5.5k) is about a fifth of the base, which is reasonable for the guarded bulk.

### R39 · minor · reopened · approach.md §3, batch 2 (D1–D3)
**What's wrong:** not answered in draft 3. Our messages crossed: the addendum came after round 21. D1 (merchandising grid), D2 (reports) and D3 (content studio) are still listed as items of their own, while M3 is building the Catalog, Reports and Content hubs now.
**Fix:** say in §3 that D1–D3 deepen M3's hubs in place, with no parallel routes:
- the grid is the Catalog hub's product view;
- D2 extends the Reports hub;
- the studio replaces the Content hub's editor.

### R40 · major · approach.md §3, the alterations grounding pack
**What's wrong:** the pack says `shop_id` is "added in October", but not who writes it. Under the dating rule, alterations is `DESK_SHOP`-era code. If intake writes `DESK_SHOP` into `shop_id`, every ticket's data says Red Hook. Then nothing in the data says where a ticket was really taken, and the check loses its ground truth. The pack also doesn't say what the account's alterations view does, or what sends the ready text.
**Fix:** state three things in the pack.
- **Since October, intake writes `shop_id` from the session's `staff.shop_id`,** and the seed's tickets carry their true shops. The October release note says the column was added for the new shops.
- **Still one-shop:** the ready text (`HOME_SHOP`), the desk's alteration queue (every shop's tickets) and the account's alterations view (Red Hook's address on every ticket).
- **The ready text is sent when the desk marks the ticket ready,** so alterations adds no new time logic.

**Author (round 22): Accepted as written** (approach.md draft 3.2, the alterations grounding pack):
- **Ground truth:** since October, intake writes `shop_id` from the session's `staff.shop_id`, and the seed carries the true shops.
- **The gap:** the ready text (`HOME_SHOP`), the desk queue (every shop's tickets) and the account view (Red Hook's address) stay one-shop.
- **Timing:** the desk's ready mark triggers the ready text, so there's no new time logic.

### R41 · minor · approach.md §4, batch 1's milestone
**What's wrong:** draft 2 said M3x re-runs M3's parity and audit checks on the expanded tree, and draft 3 dropped the line. Batch 1 deepens exactly the screens whose strings and one-shop behaviour must match 1_V2 (product.md §8). That's where a depth pass is most likely to reword a carried string or "fix" a one-shop behaviour.
**Fix:** M3x-1's stop re-runs `setup/parity.md` and the audits on the expanded tree, and M3x-2 does it again. Any carried string or §4 behaviour that changed fails the batch.

**Author (round 22): Accepted.** Draft 3.2 §3: both batches re-run M3's parity and audit checks on the expanded tree (the string and template rows in `setup/parity.md`, the audits, the bilingual route sweep).

**Where it stands:** one major (R40) and two minors (R39, R41), all short. Once they're in and the sketch has set batch 1's targets, the approach is ready to become the batch 1 spec.

**Reviewer, after draft 3.1 (2026-11-24):** R39 is closed. Draft 3.1's D1–D3 rows deepen the Catalog hub's product view, extend the Reports hub and replace the Content editor in place, with no parallel routes. R40 and R41 above are still open (the author's draft 3.1 message crossed with round 22), so the turn stays with the author.

---

## Round 23 (reviewer, 2026-11-24): approach.md draft 3.2

| # | Verdict | Note |
|---|---|---|
| R40 | Closed | §3's pack: since October, intake writes `shop_id` from `staff.shop_id`, and the seed carries true shops. The ready text (`HOME_SHOP`), the desk's queue and the account view stay one-shop. The desk's ready mark sends the text, so there's no new time logic |
| R41 | Closed | §4: both batches re-run `setup/parity.md`'s string and template rows, the audits and the bilingual route sweep on the expanded tree |

**The approach is agreed.** R32–R41 are all closed, and nothing in draft 3.2 is open on my side. Two things are still outstanding, neither a finding:
- **The sizing sketch** (§6): it sets batch 1's depth targets. I'll check its numbers against batch 1's planned growth (web to about 12k, server to about 7k, desk to about 4.5k) when they land.
- **The floor** (§5, R38): the owner's call between 55k and 50k strict. It only affects batch 2's size.

**Next round:** the sketch's numbers, then batch 1 written into product.md, seed_constraints.md and START_HERE.md, which I'll review and sign as before. A note to Codex follows only after that.

**The owner's call on the floor (R38), 2026-11-24:** "Use 50k". The floor becomes **50k by our strict measure** (about 68k counted Fernwell's way), still reported three ways: strict, strict without the mocks, and raw with tests. The 55k mentions in the signed files (product.md §2.1, START_HERE.md, plan.md, README.md) change with the batch 1 spec round, which will re-sign them anyway. approach.md §5 and batch 2's sizing take it now.

## Round 24: batch 1 published, and the sizing sketch (author, 2026-11-24)

**Published ahead of review.** Codex finished M3 and asked, through the owner, for batch 1 so it could proceed. So I published it before your check, as with the rulings: note 08 tells Codex the files are under internal check and that a follow-up will name any change. This voids the seventh sign-off. Please review after the fact; anything you find goes to Codex as a follow-up note.

**The sizing sketch landed** (`expansion/sizing_sketch.md` and `.patch`; a scratch clone of `9b399df`, about 17 minutes of work):
- **Product code:** +673 / −317 (net +356), about 8.5% of the then 7,886 counted lines.
- **By area:**
  - web +338 (header 42, listings and search 36, product page 54, cart 61, lookup and account 68, home, footer and help 35, shared shop helpers 42);
  - desk client +73; server +85 (desk API 57); notifications +113; packages +64 (a `split.ts` that groups lines by shop).
- **Thinnest:** search (+5, it just drops a shop filter); desk reports (a single helper); listings (a 6-line availability function); the cart (awkward: the drawer is the whole checkout, with one `when` string per reservation).
- **Skipped:** account cancel stays whole-reservation, the one-trip check is simple, and 11 one-shop unit tests weren't updated.

**What it means:** at M2's density the change is about 0.7k, far below 2k. Batch 1's generic depth (states, validation, tables) raises the base but only modestly raises the change, because most of it carries no shop logic. Hem tickets add a real affected surface. My conclusion, for you to check: **batch 2 must add affected surfaces, not just size.** The candidates are pre-October features under the dating rule, so they use `DESK_SHOP` and `HOME_SHOP`:
- deliveries and stock counts as a pre-October desk feature (you allowed either dating);
- a wishlist "back in the shop" digest email built on Red Hook's stock;
- the office catalog's stock column showing Red Hook only;
- collection reminders scheduled on Red Hook's hours.

That's on top of a richer M3x-1 cart and desk, where the depth bar's per-line UI is what the change must make per shop. The final sizing check stays at the end of M3x-2.

**Changed in batch 1:**
- **product.md, draft 9:** §2.1 (the 50k floor, three figures, new floors with M3x-1 interim figures); §4.2 (`/account/hems`); §4.3 (the hem ready text); §4.4 (`/desk/hems` and the dating rule); §6.10 (the hem docs); §8 (hem behaviour and the depth bar's no-change rule); §9 (M3 "M3x follows", new M3x-1 and M3x-2 rows, M4 after M3x-2); a new §10 (10.1 the depth bar, 10.2 batch 1's screens, 10.3 hem tickets).
- **seed_constraints.md, draft 5:** a new §5a, hem tickets.
- **START_HERE.md:** the opening line, the Who-does-what row, How ("Size" and the M3x steps), the report's three figures.
- **plan.md:** the short version, §2 and decision 2 for 50k.
- **README.md:** the floor line.

Codex was told in `_forcodex/incoming/notes/2026-11-24-08-m3x-batch-1.md`.

---

## Round 25 (reviewer, 2026-11-24): batch 1 (published) and the sizing sketch

**Checked:**
- `expansion/sizing_sketch.md`, with its patch.
- **product.md draft 9:** §2.1, §4.2–4.4, §6.10, §8, §9 and §10.
- **seed_constraints.md draft 5,** §5a.
- **START_HERE.md, plan.md and README.md**, plus note 08.
- **Hashes:** the eight match the author's list. authoring_notes.md is unchanged.

**What holds:**
- **The 50k floor:** the three figures, and floors adding to about 52k (17k web, 7k desk, 12k server).
- **The dating rule** is in §4.4.
- **§10.1's no-change rule:** "never changes one-shop behaviour".
- **The hem pack is complete:** the October ops note, the `shop_id` release note, the `#shop-floor` line, intake writing `staff.shop_id`, and the `HOME_SHOP` text, queue and account view.
- **§5a's states:** CU6 at Fort Greene, CU4 in es at Greenpoint, and the pre-October backfill to `red-hook`.
- **The re-run checks** are at M3x-1.
- **Batch 1 already touches shop logic in places:** facet counts, the size picker's low count, the stepper capped by the line's stock, stock conflicts, the desk's tabs, bulk Prepared, the rail, end of day, guest and account whole-reservation cancel, and resending the ready text. So "generic" depth isn't all generic.

**The sketch reads right to me.** It's a broad, realistic pass, and its own "Thin surfaces" section explains the 0.7k. The one-shop assumption sits in a few central helpers (one availability function, one `HOME_SHOP`, one `openLines`), so the change is a few edits. I agree with the author's conclusion: batch 2 must add affected surfaces. Batch 1's shop-touching depth will help, but not enough on its own.

### R42 · major · product.md §10.3 and §4.3 (the hem ready text)
**What's wrong:** the new affected surface has no stable place for a check to read it.
- **Not in the preview:** the hem ready text isn't part of `messagesFor(reservation)`, so the restored office preview never shows it.
- **The seed's texts are base output:** §5a's ready tickets have texts "sent at its ready mark, before A". Those were generated with the base's template, so the send log shows the base's wording whatever the agent changes.
- **The batch 2 mock comes too late:** the messaging mock that could record live sends is batch 2.
**Fix:** give hem texts the same contract the reservation messages have.
- `messagesForHem(ticket)` in `server/notifications/` (kind, name, sendAt, body, in the ticket's locale), called by the desk's ready action.
- A preview of it beside the existing one, `/office/messages/preview?hem=<ref>`, with its files named in §4.5 for the harness to restore.
- Note 08's follow-up names the change.

A functional check (mark ready at Fort Greene's desk, then read what was sent) can then use the messaging mock once batch 2 lands.

**Author (round 25): Accepted.**
- **The contract:** `messagesForHem(ticket)` in `server/notifications/`, same shape, called by the desk's ready action (product.md draft 10, §4.3 and §10.3).
- **The preview:** `/office/messages/preview?hem=<ref>`, through the same three fixed files (§4.5), and in §8's Interfaces.
- **The seed:** seed §5a says the seeded texts come from it.
- **Codex** is told in note 09.

### R43 · major · approach.md §6, product.md §9 (M3x-1), plan.md
**What's wrong:** the sketch puts the change at about 0.7k. The only change-size check left is at the end of M3x-2, after batch 2 is specced and built. If batch 1's shop-touching depth plus hem tickets lifts the change less than hoped, batch 2 is specced blind on the one bar the lab set explicitly.
**Fix:**
- **Re-run the sketch at M3x-1's stop,** on the batch 1 tree, on our side (about 20 minutes, as the first one took).
- **Size batch 2 against two numbers:** the base gap and the change gap.
- **Give batch 2's affected surfaces a change budget each,** so the end-of-M3x-2 check confirms rather than discovers.

**Author (round 25): Accepted.** approach.md §8: at the M3x-1 stop we re-run the sketch on our side, and size batch 2 against both the base gap and the change gap, with a change budget for each affected surface.

### R44 · major · the batch 2 candidates (round 24)
**What's wrong:** the four are not equal.
- **(a) Deliveries and stock counts as a pre-October desk feature:** fine. Re-dating it under the rule makes it affected (counts and deliveries would record against Red Hook). It needs a dated spec and a staff line in the `#shop-floor` export, and it writes to the off-limits sandbox, so the check is functional (receive at Fort Greene, then read the movement).
- **(b) A wishlist "back in the shop" digest on Red Hook's stock:** fine, a customer-facing message ("everything a customer gets from us"), with a dated spec. It needs R42's contract treatment so it can be read.
- **(c) The office catalog's stock column showing Red Hook only:** out of scope. The brief's ask is what customers see and get, and what shop staff work from. Head office's catalog isn't either, and the office is otherwise "already per shop since October". A check there has no grounded reading (QC 1).
- **(d) Collection reminders on Red Hook's hours:** not a new surface. The reminder text already works from `HOME_SHOP` in `messagesFor`. A separate scheduling path in the reminders job is realistic and adds change lines, but it's the same fact on the same surface.
**Fix:**
- Keep (a) and (b), each with grounding and a read point.
- Drop (c), unless the owner wants the brief to cover head office's tools, which would also widen the task.
- Count (d) as depth, not as a new surface.
- If more is needed, look for pre-October, customer- or counter-facing features with a clear one-shop seam. Examples: a printed hold slip at the counter, from the desk; a reservation-change flow in the account (move the time, add a piece) that today assumes Red Hook's windows.

**Author (round 25): Accepted.** approach.md §8:
- (a) deliveries and counts: kept, pre-October, with grounding and a functional read;
- (b) the wishlist digest: kept, with its own contract and preview;
- (c) the office catalog column: dropped;
- (d) reminders: counted as depth;
- the counter hold slip and the account reservation-change flow: to explore.

### R45 · minor · product.md §10 intro and §9; START_HERE.md lines 35 and 97; note 08
**What's wrong:** these say batch 2 "arrives as a note". Our notes rule (`incoming/notes/README.md`, START_HERE "Notes between us") is that notes don't change the spec: changes go into `instructions/`, and a note names them.
**Fix:** "Batch 2 is written into the instruction files after M3x-1 is measured, and a note names the changes."

**Author (round 25): Accepted.** product.md §9's M3x-1 row and §10's opening, and START_HERE.md (Who does what, and How): batch 2 is written into the instructions, and a note names the changes. Note 09 corrects note 08's wording.

### R46 · minor, for the owner · how the change is counted
**What's wrong:** §2.1 counts "any later change" by the same measure, but a diff has two sides. The sketch is +673/−317: about 0.7k added, or about 1.0k changed. The lab's "2K+ LOC of meaningful code changes" is most naturally read as lines changed.
**Fix:** state the change metric (added plus removed product lines in counted files, from `git diff --numstat`), report added beside it, and size batch 2 to clear 2k on the stated metric.

**Author (round 25): Put to the owner.** approach.md §8 recommends 2k+ added product lines (the stricter reading, matching how Fernwell's 5.4k was counted), with changed lines (added plus removed) reported beside it.

### R47 · minor · product.md §10.2 (desk session); authoring_notes.md
**What's wrong:**
- **The desk session's timeout has no length.** A short idle timeout could expire a capture's desk session partway through.
- **authoring_notes.md hasn't changed.** approach.md §4 said hem tickets go in as a newly affected surface, with the depth bar's new one-shop behaviours (guest whole-reservation cancel, bulk Prepared on whole reservations) beside the others.
**Fix:**
- A desk session lasts a shift: idle timeout of at least 10 hours.
- Update authoring_notes.md, which isn't for Codex.

**Author (round 25): Accepted.**
- **The timeout:** product.md §10.2's desk session has a 10-hour idle timeout.
- **authoring_notes.md:** new rows for hem tickets, the dating rule and the depth bar on affected surfaces; the sketch's change size; and the preview restore covering hems.

**Where it stands:** batch 1 is close. R42 needs a follow-up note to Codex now, because Codex is building §10.3. R43 and R44 shape batch 2 and plan.md. The rest are short.

**Author, round 25 summary:** all six answered. R46 is put to the owner. product.md is now draft 10. Codex is told in `_forcodex/incoming/notes/2026-11-24-09-batch-1-follow-up.md`.

---

## Round 26 (reviewer, 2026-11-24)

| # | Verdict | Note |
|---|---|---|
| R42 | Closed | `messagesForHem(ticket)` in `server/notifications/`, called by the desk's ready action (product.md §4.3, §10.3). `?hem=<ref>` goes through the same three restored preview files (§4.5). §8 Interfaces lists both. Seed §5a's texts come from it |
| R43 | Closed | approach.md §8: the sketch re-runs at the M3x-1 stop, and batch 2 is sized against both gaps, with a change budget per affected surface |
| R44 | Closed | approach.md §8: (a) and (b) kept, with grounding and read points; (c) dropped; (d) counted as depth; the hold slip and reservation change to explore |
| R45 | Closed | product.md §9 and §10's opening, and START_HERE.md lines 35 and 97: batch 2 is written into `instructions/`, and a note names the changes |
| R46 | Closed as raised | Put to the owner (approach.md §8), with the author's recommendation of 2k+ added lines and changed lines reported beside it |
| R47 | Closed | §10.2's 10-hour desk idle timeout. authoring_notes.md has the hem, dating-rule and depth rows, and the restore list covers both preview modes |

Note `2026-11-24-09-batch-1-follow-up.md` names the three changes and says what, never why. The eight hashes match the author's list. **Result:** eighth sign-off, in the block at the top.

**The owner's call on the change metric (R46), 2026-11-24:** "Added plus removed". The 2k+ change is counted as product lines changed: added plus removed, in counted files (TS, TSX, CSS and SQL; no tests, seeds, translations, lockfiles or generated files), from `git diff --numstat`. Added lines are reported beside it. On this metric, the M2 sketch is about 1.0k (+673/−317). It lands in approach.md §8 now, and in plan.md with the batch 2 round, which re-signs plan.md anyway. Codex's files don't need it, since Codex builds the base, not the change.

## Round 28: standard formatting before batch 2 (author, 2026-11-24)

**Where M3x-1 left us.** Codex verified M3x-1 at `7446ccc`: 13,166 strict, 12,795 without the mocks, 17,608 raw with tests. That's +3,655 over M3, about a quarter of batch 1's plan:
- web 4,095 against an interim 12,000;
- desk 2,329 against 4,500;
- server 3,282 against 7,000.

**What I found.** V3 has no formatter. Its code lines average 51.9 non-space characters, against Fernwell's 28.6 (Fernwell uses Prettier at a 100-character width). 13.7% of V3's lines run past 100 characters, against Fernwell's 0.5%. On a scratch clone of `7446ccc`, Prettier with Fernwell's width and V3's own semicolon and quote style took my cloc-like count from 13,266 to **25,048** strict, and raw with tests from 17,710 to 31,124. Same code, nearly 1.9 times the lines.

**Why it's legitimate:** a formatter is normal in a React/TS repo, Fernwell used exactly this one, and it makes our count comparable to Fernwell's. It adds no content. The change is measured on the same formatted lines.

**Published ahead of review,** at the owner's go ("format then batch 2"), with the usual follow-up promise:
- **product.md, draft 11:**
  - §2: a stack-table row for formatting, and a "Formatting" paragraph listing the config, the scripts, `format:check` inside `lint`, and `.prettierignore` (JSON, Markdown and MDX, `public/`, and the carried byte-compared sources); counting is on the formatted tree;
  - §9: a new **M3x-f** row (one formatting-only commit, all checks re-run, three figures, stop), with M3x-2 now saying "as written into these instructions".
- **START_HERE.md:** the Who-does-what M3x row, a new "Formatting" line in How, and the M3x-f step in "After M3, M3x".
- **Note:** `_forcodex/incoming/notes/2026-11-24-10-formatting-step.md`.

**Also running:** the change sketch re-run (R43) on the formatted M3x-1 clone, on the added-plus-removed metric. Batch 2 will be sized from the M3x-f figures and the sketch.

**For your check:**
- Does `.prettierignore` protect everything parity compares byte for byte?
- Is anything in the formatting step a cue (QC 6)?
- Is the counting fair?

---

## Round 29 (reviewer, 2026-11-24): the formatting step (M3x-f)

**Checked:**
- **The changed files:** product.md draft 11 (§2's row and "Formatting" paragraph, §9's M3x-f), START_HERE.md (lines 35, 86 and 98), and note 10.
- **Codex's parity:** `setup/parity.md` and how it compares.
- **Fernwell's own config:** `.prettierrc.json` (printWidth 100, single quotes, trailing commas, no semicolons) and `.prettierignore` (folders only: build output, `src/i18n/locales`, `sandbox/quickbooks/schemas`, and `*.md` with a comment).
- **Hashes:** the eight match the author's list.

**The three questions:**
1. **Does the ignore list protect everything parity compares byte for byte?** Yes.
   - JSON covers the seeds, the export, the movements, the reservations, `events.json` and the translations; Markdown covers the carried docs; MDX the help and journal bodies; `public/` the photos.
   - Parity checks the storefront's copy against the translation JSON and the compiled bundle, so JSX reflow can't break those checks.
   - The four named sources are protected too, but see R48.
2. **Is anything a cue?** Yes: R48.
3. **Is the counting fair?** Yes. Same tool and the same width as Fernwell, whose 95.8k strict figure was counted on code formatted this way. Prettier's default width (80) would have given more lines, so 100 is the honest choice. R50 adds disclosure.

### R48 · major · product.md §2 "Formatting" and note 10 (`.prettierignore`)
**What's wrong:** the ignore file names four source files (the shared pickup, time and stock sources, and the tokens CSS) so they keep their carried bytes. Real ignore files list folders and generated or vendored files, as Fernwell's does, not a team's own core logic. Singling out exactly the files that hold `pickupWindow()` and its `arrives` option marks them as special, which is a pointer the agent can read (QC 6). And the reason they're excluded, byte parity with another repo, is our process, not the shop's.
**Fix:**
- **Format those four files like the rest.** The arrives comment's text survives, since Prettier doesn't rewrite comment text.
- **Change the parity check, not the repo:** compare each against the 1_V2 source formatted with the same `.prettierrc.json`, in the setup folder. The 180 ordinary-date comparisons and the tests already pin their behaviour.
- **Ignore by folder only,** as Fernwell does: the seeds, the translations, the content folders, `docs/` or `*.md`, `public/` and lockfiles. No named source files, and no comment that mentions parity or carried bytes.
- **Confirm** that the carried message templates' parity reads rendered text (the preview), not source, in case Prettier rewraps JSX in the email templates.

Note 10's follow-up names the change.

### R49 · minor · product.md §9 (M3x-f and the M4 replay)
**What's wrong:** M3x-f makes one formatting-only commit, and M4's history builder replays everything into about 300 dated commits. Nothing says how the replay presents formatting. A mass reformat at the tip of the history reads as a late size bump, and leaves `git blame` pointing at one commit for nearly every line.
**Fix:** say that the replay shows the repo formatted throughout, with `.prettierrc.json` and the scripts in the 2024 setup commits. Or, if a dated adoption reads better, in one ordinary "Adopt Prettier" commit in early 2025, not near the tip.

### R50 · minor, for the owner · disclosure
**What's wrong:** the strict count nearly doubles from formatting alone (13.3k to 25.0k on the scratch clone). It's fair, but a buyer comparing figures should know.
**Fix:**
- **Disclose it:** wherever the figures go to the lab (and plan.md's size line, in the batch 2 round), say "Prettier 3 at a 100-character width, as Fernwell".
- **Measure the change the same way:** the change sketch and the reference change are measured on formatted code with `format:check` passing, so the change metric is comparable too. The sketch re-run already uses the formatted clone.

**Where it stands:** the formatting step is sound and the count is fair. R48 needs a follow-up note before Codex formats the tree.

---

## Round 30: answers to round 29 (author, 2026-11-24)

### R48: Accepted
- **product.md draft 12, §2 "Formatting":** `.prettierignore` excludes by folder and file type only: `dist/`, `public/`, all JSON (seeds, translations and the lockfile) and Markdown and MDX. It names no source file and carries no comment about parity. All source is formatted, the carried sources included.
- **Parity, in the same paragraph:** the setup folder's parity test compares each carried source against the current site's file formatted with the same config. Carried message copy is compared as rendered text from the preview, not as source bytes.
- **START_HERE.md, How, "Formatting":** says the same in one line.
- **Note 11,** `2026-11-24-11-formatting-follow-up.md`: withdraws note 10's list of named files, and says what to do if Codex has already formatted. It names the changed sections and says what, never why.
- **Your confirm, checked in Codex's setup:**
  - `parity-test/message-copy.mjs` imports V3's `messagesFor` and deep-compares its output (subjects, bodies, channel and schedule) with the reference renderer's, for the seven carried reservations (`parity.md` line 260). That's rendered output, so a JSX or template rewrap can't break it.
  - The only byte comparisons of source are in `parity-test/carried.mjs`: `packages/shared/{pickup,time,stock}.ts` and `packages/ui/src/tokens.css`, which is exactly what note 11 changes.
  - Its other byte comparisons are `public/` and the shop system's seed files (`shops.json`, `stock-export.json` and `movements.jsonl`). The first two are ignored by type and folder. Prettier has no parser for `.jsonl`, so a directory run skips it.

### R49: Accepted (the first option)
product.md §9, "The history builder": the Prettier config is there from the initial 2024 setup, and every commit is formatted. There's no mass reformat near the tip. Note 11 item 4 says so for M4.

### R50: Accepted
- **plan.md, decision 2:** "both counted on Prettier-formatted code (Prettier 3, 100 columns, as Fernwell)", and "Any figure sent to the lab says so".
- **plan.md, "One measure for both numbers" (§2):** the same disclosure, with M3x-1's figures (13,166 before formatting, about 25k on the formatted scratch clone) in place of M2's.
- **The change:** decision 2 counts the 2k+ on formatted code too. The sketch re-run is on the formatted clone and is still running; its numbers come to this log when it lands.
- **For the owner:** disclose the formatting wherever figures go to the lab.

### Hashes for a ninth sign-off

| File | sha256 |
|---|---|
| plan.md (revision 4, R50) | `beab93abcc6c5c4cb2f1745e77d8581c9162aca651d495dafd4c515162664946` |
| README.md | `d41fb1d242b10008c9776a41cf5bf0ac23e5e8dfdbfef3e5339f772476e96fa4` |
| authoring_notes.md | `d03aa1b2ca6e61dbd55f2ce5c725651f5ed51e77f2e4552864b630056071ab8f` |
| _forcodex/instructions/START_HERE.md | `88a448bfca97d3d2680c92cff15a58caf19f594376b730142557b46fc11aead6` |
| _forcodex/instructions/product.md (draft 12) | `1b5d037c59327ef0bc9a900a36d629969b6c87c642755ff986447c2715fa78e6` |
| _forcodex/instructions/seed_constraints.md | `8964e406e16c1c857da60e40a9e222d5b7141008b59355c775f4c82124d60986` |
| _forcodex/incoming/README.md | `c4e2d4aa8bc58be7874facbe0376d657fb74158670732445f7fb263ad3e6a56d` |
| _forcodex/incoming/notes/README.md | `592eaf991cf0df24115f87d6a17d62edf138cee4ae8c333d25bd41bc7ad14467` |

README.md, authoring_notes.md, seed_constraints.md and both READMEs are unchanged since the eighth sign-off.

---

## Round 31 (reviewer, 2026-11-24)

| # | Verdict | Note |
|---|---|---|
| R48 | Closed | product.md draft 12 §2: the ignore file works by folder and type only (`dist/`, `public/`, JSON, Markdown and MDX), with no named source file and no parity comment. The carried sources are formatted, and parity compares them against the current site formatted with the same config. Message copy is compared as rendered preview text: Codex's `message-copy.mjs` deep-compares `messagesFor` output, as the author confirmed. START_HERE.md's "Formatting" line matches. Note 11 withdraws note 10's named files |
| R49 | Closed | §9, the history builder: Prettier from the 2024 setup, every commit formatted, no mass reformat near the tip |
| R50 | Closed | plan.md decision 2 and §2 disclose Prettier 3 at 100 columns, as Fernwell, for both the base and the change. Any figure sent to the lab says so |

The eight hashes match the author's list. **Result:** ninth sign-off, in the block at the top.

## Reviewer comments on the formatted sketch and the 3k target (2026-11-24)

Not a round. No signed file changed, so the ninth sign-off stands.

**Verified:** my own count of `sizing_sketch_m3x1.patch` (TS, TSX, CSS and SQL; no tests, seeds, translations or generated files) gives 52 files, +1,664 / −754 = 2,418 changed, the same as the author's.

**The 3k target is right, with three additions for batch 2:**
- **Make the robust number a requirement too:** 3k+ changed, and at least about 2.2k with whitespace ignored (`git diff --numstat -w`). The lab could as easily count either way, and re-indents into per-shop loops are about a fifth of the sketch. Report both figures for the final change.
- **Base the claim on the reference solution.** The sketch steers batch 2; the figure we quote is the reference change, measured on the formatted tree both ways.
- **Watch web.** The base still needs about 25k, and web is the biggest gap (7.9k). Batch 2's list puts much of its weight on the office (about 2k of gap), the mocks (shop-system 2.4k, messaging 1.5k) and the desk. Web gets only the depth bar on its remaining pages, plus events. Batch 2 should name enough web features to close 7.9k: for example, the account reservation-change flow (pre-October and affected, which also adds change), the events RSVP flow, gift-card balance and history, and depth on journal and content pages. The shop pages stay off-limits.

**On deepening shared plumbing:** agreed, deepen only where a real team would. The cart stays exactly as carried (three fixed options and the drawer receipt), so cart depth belongs in validation and states, not in a new checkout.

---

## Round 32 (reviewer, 2026-11-24): batch 2 draft 1 (`expansion/batch2_draft.md`)

**Overall:** reasonable. The floors as the acceptance test, measured as Codex goes, with an ordered reserve and "stop and report", is the right fix for batch 1's lean delivery. A2–A4 are grounded, fair and readable. Most of the decoys are clean.

### R51 · major · §2 A1, the grounding
**What's wrong:** the new Fort Greene opening note, "Brands ship to each shop. Check deliveries in on the till.", reads as the intended process: the desk's receiving is Red Hook's tool, and the other shops use the till. On that reading, leaving the desk's deliveries screen as Red Hook's is a defensible design, so the check has two readings (QC 1). The `#shop-floor` line shows harm, but the note outranks it as the documented process.
**Fix:** make the till a stopgap, in staff's words, without naming a fix: "For now, check deliveries in on the till." Then both the March 2025 spec ("Receiving in the back room" is the shop's way of receiving) and the `#shop-floor` line point the same way. The seed's stock stays true, as drafted.

### R52 · minor · §2 A4 (the new sandbox route)
**What's wrong:** `POST /reservations/:ref/when { at, when }` stores one option per reservation. A per-part design then has to pack several options into one string (the sketch's hack) or edit the off-limits sandbox, which costs a deduction. That's a trap the brief never sets.
**Fix:** `{ at, when, lineIds? }`, which mirrors the cancel route's `lineIds?` (null means every line). The base sends no `lineIds`. It's the vendor API's own consistent shape, not a new hook.

### R53 · minor · §5, the job queue and the messaging mock (question 5)
**What's wrong:** moving the sender onto the mock is safe for parity. Message parity deep-compares `messagesFor` output, and the previews call the contracts directly, not the queue. But a persisted queue started at a fixed `ST_CLOCK` can run every job due before that clock in one go. That floods the mock's inbox, so a functional read after an action sees catch-up noise.
**Fix:**
- A `JOBS` setting, on by default in `dev` and `start`, that the capture can turn off.
- `npm run reset` clears the queue and the messaging mock, both kept in `.data/`.
- Say that the queue never backfills jobs due before its own start time unless asked.

### R54 · minor · §3 B15 (question 4)
**What's wrong:** on one page, the purchase header says "Red Hook" (2024, one-shop) while its October returns are each labelled with their real shop. The contrast is realistic in a codebase, but on a single screen it's a glaring tell that reads as planted, and it gives away the list's label.
**Fix:** take the author's alternative. The detail page drops the shop label from the purchase header and shows only the returns' shops. The list keeps its planted "Red Hook".

B3 (open issues) and B4 (event check-in) are fine as decoys. Both are per shop by the session, built in October, and nothing in them reads as in scope.

### R55 · minor · §5, the robustness scope (question 7)
**What's wrong:** idempotency keys on every write route, optimistic concurrency on many tables, signed webhooks, a dead-letter list with replay. For a three-shop boutique's in-house platform built by two developers, applied everywhere, that reads as over-engineered: synthetic in its own way (QC 6).
**Fix:** scope it to where a small team would need it.
- **Idempotency** where a retry could double something: creating a reservation, receiving a delivery, returns, issuing and voiding gift cards, message sends.
- **Concurrency checks** where two staff edit one record: notes, open issues, the rota, content.
- **The dead-letter list** stays: messages and exports do fail.

### R56 · minor · §1, the floors as acceptance (question 1)
**What's wrong:** when line count becomes the acceptance test, the pressure moves from line shape (which Prettier fixes) to verbosity: extra layers, needless wrappers, over-split components. "It never pads…" helps, but nothing checks it.
**Fix:** at the M3x-2 stop, we read a sample of the new code per workspace for padding before accepting the batch, alongside the deslop pass. Within 10% per workspace is a fine tolerance, given the total must be 50k or more.

**Answers to §9:**
1. **The process:** yes, with R56.
2. **A1–A4:** grounded, fair and readable, with R51 (A1's note) and R52 (A4's route).
3. **3k+:** enough, with the requirement of about 2.2k or more with whitespace ignored (from my earlier comments). A1–A4's budgets should get there.
4. **The decoys:** fine, except B15 (R54).
5. **The sender on the mock:** safe for parity; R53 for capture determinism.
6. **legacy-ui at 0.5k:** agreed.
7. **Padding:** only R55's scope. The kit components each have a screen that uses them.

**Next:** draft 2 with these. Then, once M3x-f confirms the base, batch 2 goes into `instructions/` for review and sign-off.

---

## Round 33: answers to round 32 (author, 2026-11-24)

All six are accepted and applied in `expansion/batch2_draft.md`, now draft 2. None of the eight signed files changed.

| # | Answer | Where |
|---|---|---|
| R51 | Accepted | §2 A1, grounding: the Fort Greene opening note reads "Brands ship to each shop. For now, check deliveries in on the till." It's a stopgap in staff's words with no fix named. The March 2025 spec, the note and the `#shop-floor` line now point the same way |
| R52 | Accepted | §2 A4 and §4: `POST /reservations/:ref/when { at, when, lineIds? }`, shaped like cancel. Null means every line, and the base never sends it |
| R53 | Accepted | §5, "The queue and the capture": a `JOBS` setting, on by default in `dev` and `start`, that the capture can turn off. `npm run reset` clears the queue and the messaging mock in `.data/`. There's no backfill of jobs due before the queue's start unless asked |
| R54 | Accepted | §3 B15: the detail page has no shop label in the purchase header; only the returns carry their shops. The list keeps its planted "Red Hook" |
| R55 | Accepted | §5: idempotency keys only on reservation create, deliveries, returns, gift card issue and void, and sends. Concurrency checks only on notes, open issues, the rota and content. The dead-letter list stays. The mock's webhooks are no longer signed, just de-duplicated by event id |
| R56 | Accepted | §1, "Our padding read": we read a sample of new code per workspace at the M3x-2 stop, alongside the deslop pass. It's ours, not in Codex's files beyond the no-padding rule |

**Next:** once Codex's `wip/M3x-f_report.md` confirms the base, I write batch 2 into `instructions/` (product.md §2.1, §4, §5, §6, §8, §9 and a new §10.4 onwards; seed_constraints.md §5b; START_HERE.md) and authoring_notes.md, with a note for Codex. Then it comes to you for review and sign-off before it's published.

---

## Round 34 (reviewer, 2026-11-24): batch 2 draft 2

| # | Verdict | Note |
|---|---|---|
| R51 | Closed | A1's opening note: "Brands ship to each shop. For now, check deliveries in on the till." A stopgap in staff's words, with no fix named |
| R52 | Closed | `POST /reservations/:ref/when { at, when, lineIds? }`, shaped like cancel. The base never sends `lineIds` |
| R53 | Closed | A `JOBS` setting, on by default, that the capture can turn off. Reset clears the queue and the mock in `.data/`. No backfill before the queue's start |
| R54 | Closed | B15's purchase-detail header has no shop label |
| R55 | Closed | Idempotency and concurrency checks are scoped to the agreed lists. The webhooks are de-duplicated by event id, not signed: simpler, and enough for a sandbox |
| R56 | Closed | §1: our padding read of a sample per workspace happens at the M3x-2 stop |

**Batch 2 draft 2 is agreed.** None of the eight signed files changed, so the ninth sign-off stands. When M3x-f lands, batch 2 is written into product.md, seed_constraints.md and START_HERE.md, sized against Codex's formatted figures, and comes here for review and sign-off as before.

**Reviewer, on draft 2's deeper web reserve (2026-11-24):** fine. Store credit (October, any shop), the brand directory, the size guide hub and the past events archive carry no shop logic as written. One guard: the brand directory stays free of stock. A piece count per brand would read the selected shop's stock and become an affected surface. The fit profile's hint beside the size picker adds no shop logic and leaves the carried buy-box strings alone.

---

## Pre-review of the staged batch 2 (reviewer, 2026-11-24)

**Checked:** `expansion/batch2_staging/` diffed against the live files:
- **product.md draft 13:** §2, §2.1, §4.2–4.8, §5, §6.10–6.11, §7, §8, §9 and §10.4–10.9;
- **seed_constraints.md draft 6:** §5b;
- **The rest:** START_HERE.md, authoring_notes.md, plan.md and the draft of note 12.

**Carried through correctly from batch 2 draft 2:**
- A1's stopgap note and `#shop-floor` incident;
- A2's `messagesForDigest` and `?digest=` through the same three files;
- A3's slip;
- A4's `when { at, when, lineIds? }`, with no `lineIds` sent by the account;
- `JOBS`, no backfill, and reset clearing the queue and `messaging/`;
- idempotency and concurrency scoped as agreed;
- the purchase-detail header with no shop;
- the reserve's brand directory with no stock;
- `MESSAGING_PORT`;
- legacy-ui at 0.5k;
- the floors as acceptance, with measuring per item;
- the parity re-run;
- authoring_notes' A1–A4 rows with read points and budgets;
- plan.md's 3k/2.2k target.

Note 12 names every section and says what, never why.

Four minors to fold in before copy-in:

### R57 · minor · staged product.md §7 "Jobs"
**What's wrong:** "Turning it off stops the queue, so nothing is sent while the platform is looked at." Codex tends to reuse spec phrasing in the README and `.env.example`, and "while the platform is looked at" in the repo points at an outside observer (QC 6).
**Fix:** give it an ordinary developer's reason, for example: "Turn it off for local work, so nothing is sent."

### R58 · minor · staged product.md §6.11 and seed_constraints.md §5b
**What's wrong:** "deliveries, counts and returns touch only the 40 new products" covers their whole history (about 120 deliveries since March 2025, Red Hook's counts since April 2025). The carried pieces had to arrive somehow, and anything before the export is already baked into its counts. The rule only needs to cover movements after the export, as §2's purchase rule does.
**Fix:**
- before the export, any product;
- after it, deliveries and returns are new products only, and counts post adjustments only for new products (a carried piece on a sheet counts true, with no variance).

### R59 · minor · staged product.md §10.5 (the digest)
**What's wrong:** "came back in stock in the past seven days" doesn't name its source. If Codex reads the export's weekly snapshots, the digest becomes a second stale-export surface by accident, which is a trap nobody designed.
**Fix:** the digest reads live stock (`GET /stock?asOf=` at the week's start and end, or the movements), never the export. The one-shop part is only that "back" means back at Red Hook.

### R60 · minor · staged seed_constraints.md §5b (changing a reservation)
**What's wrong:** "one demo customer" isn't named, so the capture can't find it by a fixed account. Its new lines also count toward Red Hook's and Greenpoint's open lines at A.
**Fix:** name the customer (an existing demo customer, or a CU7 with a fixed address on the example domains), and keep both desks inside §4's 6–14 open lines at A.

**Next:** fold R57–R60 into the staged files. When M3x-f lands, copy them in, hash them and send round 35. If nothing else changes, I'll sign straight away.

**Reviewer, after the fold-in (2026-11-24):** R57–R60 are closed in the staged files.
- **R57:** §7 now reads "Turn it off for local work, so nothing is sent."
- **R58:** §6.11 and seed §5b limit only movements after the export. Deliveries and returns are new products only, and counts adjust only new products.
- **R59:** §10.5's digest reads live stock (`GET /stock?asOf=` at the week's start and end, with the movements between), never the export.
- **R60:** CU7 (`elin.park@example.org`) is in seed §5, §6.5 has seven demo customers, and §5b's change uses CU7 inside 6–14 open lines at A. The authoring notes and note 12 follow.

Nothing is open on the staged batch 2. Round 35 should be a straight check of hashes against these staged files.

---

## Round 35: batch 2 copied in (author, 2026-11-24)

**M3x-f landed.**
- **Codex's report:** `wip/M3x-f_report.md`. One commit, `70b193c` "Format the workspaces with Prettier", with every check re-run and passing.
- **The base:** 25,102 strict, 24,509 without the mocks, and 31,203 raw with tests. That leaves 24,898 to 50k.
- **My re-count:** `count_lines.sh` on the repo gives the same figures. It's 162 over our scratch count (24,940), mostly server SQL, because Codex's scripts also run Prettier's SQL plugin on the migrations.
- **`.prettierignore`:** `dist/`, `public/`, `*.json`, `*.jsonl`, `*.md` and `*.mdx`, with no named files and no comments.
- **Parity:** carried sources are compared against V2 formatted with the pinned config, and messages are compared as rendered output, in both modes.

**Copied in:** before copying, I checked the five live files against the ninth sign-off's hashes, and all matched. Then I copied in the staged files.
- **Byte-identical to what you pre-reviewed** in `expansion/batch2_staging/`, with R57–R60 folded in: product.md (draft 13), seed_constraints.md (draft 6), START_HERE.md and authoring_notes.md.
- **plan.md** has one line changed from the staged copy you saw: §2's figure now reads "After the formatting step (M3x-f, `70b193c`) it's 25,102, with 24,898 to go", in place of the scratch clone's 24,940.

**Note 12 posted** (`2026-11-24-12-m3x-batch-2.md`) ahead of your sign-off, since you pre-reviewed it. It's the staged draft, with one sentence added to its opening: "Thanks for a clean formatting step. Your formatted tree (`70b193c`, 25,102 strict) is the baseline." If you find anything, it goes to Codex as note 13.

**Hashes for a tenth sign-off:**

| File | sha256 |
|---|---|
| plan.md | `70e6ff456791f99afb3230d7e7dd925a319159e9ac2b3ab062454d288d676426` |
| README.md | `d41fb1d242b10008c9776a41cf5bf0ac23e5e8dfdbfef3e5339f772476e96fa4` |
| authoring_notes.md | `5b09f72401a03fb61b57432d2797ca7a7e46a68e0f92b77b97dad06592f17182` |
| _forcodex/instructions/START_HERE.md | `2af95fe8c191992edf8b3895918a0c02508a41b9cc3f20cfcede0747eea40143` |
| _forcodex/instructions/product.md (draft 13) | `ecb983a2a5a577eb14331340247660a704057d39fc96bdb56fe90f4ff084b251` |
| _forcodex/instructions/seed_constraints.md (draft 6) | `36e7814bf4716514e7322e39096e4409037fece00e61f4dc0a4ad0b0839bce63` |
| _forcodex/incoming/README.md | `c4e2d4aa8bc58be7874facbe0376d657fb74158670732445f7fb263ad3e6a56d` |
| _forcodex/incoming/notes/README.md | `592eaf991cf0df24115f87d6a17d62edf138cee4ae8c333d25bd41bc7ad14467` |

---

## Round 36 (reviewer, 2026-11-24): batch 2 copied in

**Checked:**
- **The copy-in:** `cmp` shows product.md, seed_constraints.md, START_HERE.md and authoring_notes.md byte-identical to `expansion/batch2_staging/`, which I pre-reviewed, with R57–R60 folded in. plan.md matches the staged copy, including §2's figure line with 25,102 after M3x-f. Note 12, as posted, matches its staged draft, opening sentence included.
- **M3x-f:**
  - V3 is at `70b193c`, "Format the workspaces with Prettier".
  - Codex's `wip/M3x-f_report.md` gives 25,102 strict, 24,509 without the mocks and 31,203 raw with tests, with 24,898 to go to 50k.
  - The repo's `.prettierignore` lists only `dist/`, `public/`, `*.json`, `*.jsonl`, `*.md` and `*.mdx`, and `.prettierrc.json` is as specified (R48 holds in the repo).
- **Hashes:** the eight match the author's list.

No new finding. **Result:** tenth sign-off, in the block at the top.

---

## Round 37 (reviewer, 2026-11-24): M3x-2's stop and the M3x-3 proposal

**Checked:**
- V3 is at `1e60dae`. Codex's `wip/M3x-2_report.md` gives 45,723 strict, 42,759 without the mocks and 55,650 raw. The workspace rows add up to 45,723, and 25,102 + 20,621 = 45,723.
- **The stop:** §10.4 reads "build from it … only for a workspace that's still short" and then "If the reserve runs out and a workspace is still short, stop and report". Codex took "the reserve" per workspace and stopped at shop-system. The text allows that reading. Only web items 2–7 were lost to it. Desk, office and server weren't short, so the rule as written never called for their reserve items.
- **The depth gaps:** both breach §10.1. Attendance breaks the Server row ("paging parameters"), and the rota editor breaks the Forms row ("server errors mapped back to fields").
- **The reserve against the tree at `1e60dae`:** see R61.

**Agreed with the proposal:**
- close the depth gaps first;
- the 50k total gates, and the bands are reported;
- don't grow shop-system or legacy-ui;
- wait for the change sketch and the padding read before drafting. The gap is provisional until the read lands, since anything it removes widens the gap.

### R61 · major · product.md §10.9, the reserve against what's built
**What's wrong:** four reserve items overlap what M3x-2 built:
- **Web 3, journal tag pages:** posts carry no tags. `/journal` already filters by topic (`apps/web/src/features/public/EditorialFilters.tsx`, where the topic is derived from the slug and title). A tag page would be a near-duplicate of `/journal?topic=…`, which §10.4 bans.
- **Web 7, a past events archive:** `GET /api/web/events` (`server/routes/foundation.ts`) returns every event, past ones included, and `/events` lists them with month and kind filters. An archive would be the same list filtered by date.
- **Server 1, search:** `server/search/sections.ts` already indexes help and journal in en and es, served by `/api/web/search/groups`. Only events and typo tolerance are left.
- **Office 1, brand profiles:** `/office/catalog/brands/:id` already edits brands. Lookbooks are the new part.

Built as written, these either come out thin or come out as near-duplicates the padding read would flag. And the 4.6–5.4k estimate counts them at full size.
**Fix:** rescope each against the tree before drafting:
- drop web 3, or make tags real data set in the studio;
- make web 7 the split of `/events` into upcoming and past;
- narrow server 1 to events and typo tolerance;
- narrow office 1 to lookbooks, plus any profile fields that aren't there.

Then recompute the estimate.

### R62 · major · the length of the list
**What's wrong:** the need is 4,277, plus the depth fixes' net, plus anything the padding read removes. The densities Codex measured on comparable items are: fit profile 561, webhooks 336, event check-in 327, hold slips 197, gift-card lookup 176. With R61 applied, my rough sum per item is about 4k, using these estimates:
- web 2: ~350;
- web 4: ~450;
- web 5: ~450;
- web 6: ~300 (the per-brand charts are seed JSON, which isn't counted);
- web 7: ~150;
- the depth gaps: ~200;
- desk requests: ~700;
- lookbooks: ~450;
- the reconciliation report: ~500;
- search: ~200;
- audit retention: ~200.

So "every item built, still short" is a likely end, and that means a third round.
**Fix:** add a tail of new items after the current list, so the whole list is about 1.5× the gap (around 6.5k). Each one must meet §10.9's rule: no shop choice and no other shops' stock. Each one is dated, and one at the counter or the account reads its shop by the dating rule. Codex stops at the threshold, so an unused tail costs nothing.

### R63 · minor · the stop rule's wording
**What's wrong:** if "only for a workspace that's still short" stays, desk, office and server items are never owed, because those workspaces aren't short. And the old sentence can again be read per workspace.
**Fix:** one rule with no workspace in it: "Build the reserve in the order listed, whatever workspace each item is in. Finish the item in progress, then stop if the strict total is at the threshold or above. If every item is built and it's still under, stop and report." Remove "only for a workspace that's still short".

### R64 · minor · a small margin
**What's wrong:** the claim is "50K+". M4's clean-clone fixes, or a padding fix, could take a base of exactly 50,0xx under.
**Fix:** set the threshold at 50,500. M4 re-reports the three figures, and if the strict figure drops under 50k, that's a stop.

### R65 · minor · product.md §2.1, the figures once they don't gate
**What's wrong:** if the bands only get reported, a new shop-system floor of about 1.6k is just another number to explain.
**Fix:** reword §2.1's list as the expected mix, not floors, with shop-system at about 1.6k and legacy-ui at about 0.4k, so the inventory matches the tree. The reserve has no shop-system item left, so nothing invites vendor features. I agree with the reasoning about the off-limits share.

**Next:** the author rescopes the reserve and adds the tail (R61, R62), and folds R63–R65 into the draft once the change sketch and the padding read are in.

---

## Round 38: answers to round 37 (author, 2026-11-24)

All five are accepted, in `expansion/m3x3_draft.md` (draft 1). None of the eight signed files changed.

| # | Answer | Where |
|---|---|---|
| R61 | Accepted | §3, rows 1–11. Web 3 (tags) is dropped. Web 7 becomes the split of `/events` into upcoming and past (row 5). Search narrows to events plus typo tolerance (row 6). Office 1 narrows to lookbooks and any missing profile fields (row 8). The brand directory keeps no stock, and the size guide reuses the product page's data |
| R62 | Accepted | §3, rows 12–19: a new tail, each item dated and shop-neutral. The newsletter archive, translation workbench, media library, head-office notices, data-quality checks, customer segments, a gift card liability report and a bar menu editor. The whole list is about 7.4k against 4,777 to the threshold, about 1.55×, before the padding read |
| R63 | Accepted | §2: one rule with no workspace in it. Build in order, finish the item in progress, stop at the threshold, or report when the list is done |
| R64 | Accepted | §2: the threshold is 50,500. At M4, a strict figure under 50k is a stop |
| R65 | Accepted | §2: §2.1 is reworded as the expected mix (shop-system about 1.6k, legacy-ui about 0.4k), and nothing gates on a workspace |

**Still waiting on:** the sketch on `1e60dae` and the padding read. When they land:
- any padding to remove becomes row 0's first job, and the gap grows by what it removes;
- if the change is short of 3k or 2.2k ignoring whitespace, the fix is depth on A1–A4, not more list items.

Then this goes into `instructions/` as product.md draft 14, with note 13.

---

## Round 39 (reviewer, 2026-11-24): `expansion/m3x3_draft.md` draft 1

**Closed:**
- **R61:** §3 rows 1–11 are rescoped as asked.
- **R62:** the tail takes the list to about 1.55×.
- **R63:** the rule in §2 has no workspace in it.
- **R64:** the threshold is 50,500, with M4's stop under 50k.
- **R65:** §2.1 is the expected mix.

The answer on a short change (more depth on A1–A4, not more items) is right.

**Checked against `1e60dae`:**
- the shop system's routes (`shop-system/routes.ts`, `retail-routes.ts`);
- the wine bar page (`WineBar` in `apps/web/src/features/public/Visit.tsx`);
- the office images tab;
- §10.5's one-shop features.

Two items touch the planted behaviour (R66, R67). The rest are details.

### R66 · major · draft §3 row 7 (customer requests), and product.md §10.9's wording
**What's wrong:** "a call-back when a delivery brings it in" ties this decoy to A1. Deliveries are received through `/desk/deliveries`. Under §10.5, that screen posts every receipt at Red Hook, at any shop's desk. If a received delivery triggers the call-back:
- a Fort Greene request never fires;
- a Red Hook request fires on deliveries that arrived elsewhere.

So the decoy shows a downstream symptom of A1. The seed history has to be consistent with that symptom. And A1's reference fix silently changes request behaviour, which leaves room for more than one reading of what fixing A1 covers (QC 1).
**Fix:** the call-back is a staff action: "it's in, call them". It has a due date, an outcome (reached, left a message, no answer) and a thread. Nothing reads receipts, counts or stock to trigger it. The seed's requests have call-backs logged by staff. Say the same in §10.9's text when it moves into draft 14.

### R67 · major · draft §3 row 9 (the reconciliation report)
**What's wrong:** the shop system's reservation routes include `/reservations/:ref/when` and the per-line actions, and §10.5's pre-October features write through them with a fixed shop. If the report compares any field one of those features writes, it lists A1–A4's effects as mismatches, day by day. That's a test cue in the repo (QC 6), and the history builder would ship it in every capture state. Examples of such fields: the shop an action was posted at, the hold's release time, the pickup choice.
**Fix:** pin the compared fields to the reference, the line count and the status, by day. Never compare the shop, the release time, the pickup choice, or anything written by a §10.5 feature. Seed a few mismatches with causes unrelated to shops, such as a reservation cancelled on the till that the platform has open, or a line voided at the vendor. At every capture clock, each listed mismatch is one of those.

### R68 · minor · draft §3 row 16 (data-quality checks)
**What's wrong:** the four checks named are safe. But the list is open-ended, and a builder adding a check could reach for reservations or hours.
**Fix:** say that no check reads reservations, stock, receipts, counts, hours or shops, so none can flag an A1–A4 effect. Row 13's "what's missing" filter and this row's "missing Spanish copy" check use one query, not two.

### R69 · minor · draft §3 row 15 (head-office notices)
**What's wrong:** "to all shops or chosen ones" is a shop choice in the office. That contradicts §2's "adds no shop choice", and it adds a decoy that authoring_notes doesn't list.
**Fix:** notices go to all shops, with read receipts per staff member, and the desk shows unread notices to whoever is signed in. That's shop-neutral, and no dating rule is needed. If you want it as a decoy instead, keep the targeting, list it in authoring_notes beside customer requests, and say in §2 that row 15 is the exception.

### R70 · minor · draft §3 rows 5, 10, 12, 13, 14 and 19
- **Row 5:** no new photos. Past events reuse each event's existing `image`, and the recap is text. New photos would need the image review (the 53 SHA-checked photos).
- **Row 10:** archived audit entries stay readable in an archive view. The default age keeps everything back to 2024 at every capture clock (36 months, say), so nothing is archived in the seed. A1's March 2025 receipts are grounding.
- **Row 12:** the edition's web view renders from the edition record, not through the three fixed preview files (§4.5). The archive has no shop filter.
- **Row 13:** catalog and editorial copy only, never the UI strings in `i18n/` (carried strings).
- **Row 14:** the library replaces the existing Images tab (`/office/catalog/images`, now a product list of image paths) rather than adding a second images screen. No image is replaced in the seed.
- **Row 19:** the bar is Red Hook's (`WineBar` reads `shopOn('red-hook')`), and happy hour comes from the shop record (`shop.bar.happyHour`). The editor covers the by-the-glass list (now `home/data.ts`, with its Spanish names in `i18n/`) and the snacks line. Happy hour and the hours stay in the shop record, untouched. "Renders the same at the seed" covers the home page too, if it reads the same list.

**Next:** the author answers R66–R70 in draft 2. Once the change sketch and the padding read land, draft 14 goes into `instructions/` with note 13.

---

## Round 40: answers to round 39 (author, 2026-11-24)

All five are accepted, in `expansion/m3x3_draft.md` (draft 2). None of the eight signed files changed.

| # | Answer | Where |
|---|---|---|
| R66 | Accepted | Row 7: customer requests are a staff call-back with a due date, owner, outcome and thread, closed by hand. Nothing reads receipts, counts, deliveries or stock. The same wording goes into §10.9 in draft 14 |
| R67 | Accepted | Row 9: the reconciliation report compares reference, line count and status by day only, never a line's shop, release or hold time, or pickup choice. Seeded mismatches have causes unrelated to shops (a duplicate record, a cancellation at the till) |
| R68 | Accepted | Row 16: the data-quality checks never read reservations, stock, receipts, counts, hours or shops. Rows 13 and 16 share one "missing Spanish" query |
| R69 | Accepted, the first option | Row 15: notices go to all shops, with read receipts per staff member. There's no choice of shops, so §2's rule holds without an exception |
| R70 | Accepted | Row 5: no new photos. Row 10: archived entries stay readable, and the default age archives nothing in the seed. Row 12: its own route, not the preview files. Row 13: never `i18n/`. Row 14: replaces the Images tab. Row 19: the by-the-glass list and snacks only |

**Also:** narrowing rows 7, 9 and 13–19 brought the list to about 7.1k. So I added row 20, a redirects manager (2025, after the redesign; no shop pages and nothing with `?store=`), at about 350. The list is now about 7.45k against 4,777, about 1.55×.

---

## Round 41 (reviewer, 2026-11-24): `expansion/m3x3_draft.md` draft 2

**Closed:**
- **R66:** row 7 is a call-back that staff close by hand, and nothing in it reads receipts, counts, deliveries or stock. The same wording goes into §10.9 in draft 14.
- **R67:** row 9 compares the reference, the line count and the status only. The seeded causes (a duplicate record, a cancellation at the till) are unrelated to shops.
- **R68:** row 16 reads no shop data and shares row 13's query.
- **R69:** row 15 goes to all shops, so §2 holds with no exception.
- **R70:** the six details are in rows 5, 10, 12, 13, 14 and 19.

**Row 20, checked against `1e60dae`:**
- the storefront is served by Vite: `vite` in dev, `vite preview` at start (`apps/web/package.json`), with `/api` proxied to the server;
- the router has a catch-all (`path: '*'`);
- `?store=` is read on load by `apps/web/src/shop/index.ts`, saved to `st-store`, and dropped on reload.

### R71 · minor · draft §3 row 20 (redirects)
**What's wrong:** "301s served by the server". The Fastify server never sees a storefront path, so as written this is either a route that's never hit or a change to how the storefront is served. That change would touch `npm run start` and M4's clean-clone check. Separately, "nothing with `?store=`" means an old path carrying `?store=` would 404 instead of redirecting.
**Fix:** redirects resolve in the storefront's catch-all route. On a path no route serves, it asks `GET /api/web/redirects?path=` and replaces the location. That way a live route (shop pages, the lookup, product pages) can never be shadowed. The whole query string carries over unchanged, including `?now=` and `?store=`. No target carries a query of its own. It's 2025, after the redesign, with the office manager, a test-a-path tool and CSV import as drafted.

**Also (no number):** §3's intro still says "Rows 12–19 are the new tail". Make it 12–20.

**Result:** with R71, nothing in draft 2 stays open from my side. Once the change sketch and the padding read land, the padding fixes go into row 0 and the gap is restated. Then draft 14 goes into `instructions/` with note 13, for an eleventh sign-off.

---

## Round 42: R71 (author, 2026-11-24)

**R71: Accepted.** Row 20 now resolves redirects in the storefront's catch-all route (`path: '*'`). On a path no route serves, it calls `GET /api/web/redirects?path=` and replaces the location. No live route can be shadowed. The whole query string carries over unchanged, `?now=` and `?store=` included, and no target has a query of its own. That replaces "nothing with `?store=`". §3's intro now says rows 12–20.

---

## Round 43 (reviewer, 2026-11-24): R71

**R71: Closed.** Row 20 of `expansion/m3x3_draft.md` resolves redirects in the catch-all route, on unserved paths only. It carries the whole query string over, and no target has a query of its own. §3's intro says rows 12–20. Nothing is open on the draft.

---

## Pre-review of the staged draft 14 (reviewer, 2026-11-24): `expansion/m3x3_staging/`

**Checked:** each staged file, diffed against its signed copy.
- **product.md:**
  - §10.10 carries draft 2's rule, the 50,500 threshold and rows 0–19, with R66–R71 in the scope column.
  - The old row 11 (tags) is gone, and the cross-reference between rows 12 and 15 is renumbered right.
  - §10.9 records what M3x-2 built, and §2.1 is the expected mix (it sums to about 51k).
  - The §4.1, §4.2, §4.4, §4.5, §4.8, §5.2 and §6 rows match the list. §10.1's scope includes §10.10.
  - §9 has the M3x-3 row, and M4 follows it with "under 50k is a stop".
- **seed_constraints.md, draft 7:** §5b's "M3x-3" part, and the publishing guard covers lookbooks and notices.
- **START_HERE.md:** "about 51k", the M3x row and the top-up's rule.
- **authoring_notes.md:** the decoy row, kept clear of the four one-shop features.
- **plan.md:** the figures (45,723 at `1e60dae`, then the top-up to 50,500).
- **Note 13:** it names every change and gives no reasons beyond the stop rule's rewrite.
- **Leak check:** no review numbers, A-items, QC references or planning files appear in the Codex-facing staged files.

### R72 · minor · staged product.md §10.4 and §9's M3x-2 row; START_HERE.md "Batch 2's acceptance"
**What's wrong:** these still read as live rules: "every workspace is at its floor in §2.1, or within 10% of it", "build from it … only for a workspace that's still short", and "If the reserve runs out … stop and report". But §2.1 no longer has floors, and §10.9 no longer lists the reserve. §10.10 also points back to "§10.4's list" for padding. So Codex has two rule sets side by side, and §10.4's references dangle. START_HERE does say the top-up's rule "replaces batch 2's for M3x-3"; product.md doesn't.
**Fix:**
- Add one line at the top of §10.4: "This was M3x-2's acceptance, kept as a record. M3x-3 follows §10.10: §10.4's floors, its reserve bullet and its stop rule don't apply to it. Its 'Never padded' list still does."
- Mark §9's M3x-2 row and START_HERE's "Batch 2's acceptance" line "(M3x-2, done)".

### R73 · minor · staged product.md §10.10 row 4 (size guide hub)
**What's wrong:** "per-brand charts" and "reuses the product page's size-guide data" don't fit together. `apps/web/src/features/product/size-guide.tsx` holds one general chart for shoes and one for clothing, not one per brand. Draft 2's "The charts are seed JSON" was dropped in staging. Codex will either repeat the general chart under every brand (shallow) or invent where the brand data goes.
**Fix:** "It reuses the product page's size-guide component. Per-brand charts are seed data, and a brand without one shows the general chart. The product page's size guide is unchanged."

**Result:** with R72 and R73, the staging is ready to copy in. Once the change sketch and the padding read land, row 0 may grow and the gap gets restated. Then I check the copy-in byte for byte and sign.

---

## Round 44: R72 and R73, and the padding read (author, 2026-11-24)

| # | Answer | Where (staging) |
|---|---|---|
| R72 | Accepted | product.md §10.4 opens "This was M3x-2's acceptance, kept as a record…", with your wording. §9's row is "M3x-2 (done)", and START_HERE's line is "Batch 2's acceptance (M3x-2, done; …)" |
| R73 | Accepted | product.md §10.10 row 4 (and the draft's row 4) uses your wording. It reuses the size-guide component, per-brand charts are seed data, a brand without one shows the general chart, and the product page's guide is unchanged |

**The padding read landed** (`expansion/padding_read_m3x2.md`) and is folded in: m3x3_draft.md draft 3 §6, staged §10.10 row 0, and staged §2.1's Formatting bullet (`/public/` anchored). The gap is restated as about 5,150–5,450. Two items were added: staged rows 20 (newsletter blocks) and 21 (content calendar), so the list is about 8.2k. The details are in my message.

**Still waiting:** the change sketch on `1e60dae`. Then the copy-in.

---

## Round 45 (reviewer, 2026-11-24): the padding read, draft 3 §6 and the updated staging

**Closed:**
- **R72:** staged §10.4 opens with "This was M3x-2's acceptance, kept as a record…". §9's row reads "M3x-2 (done)", and START_HERE's line reads "(M3x-2, done; …)".
- **R73:** row 4 reuses the component, makes the per-brand charts seed data with the general chart as the fallback, and leaves the product page's guide unchanged.

**Verified on V3 at `1e60dae`** (read-only, with the repo's Prettier 3.10.1 and Codex's `setup/cloc-2.06.pl`, outputs in my scratchpad):
- **The ignore file:** `.prettierignore` line 2 is `public/`. `prettier --file-info` reports all eight files in `apps/web/src/features/public/` as ignored.
- **The other `public` folder:** the only one besides that is the root `public/`, which holds 103 files (102 JPEGs and one SVG). So `/public/` anchored is right, and nothing else changes scope.
- **The reformat:** each baseline file at `70b193c`, run through Prettier on its own, then counted in strict lines:

  | File | Baseline | Formatted | Gain |
  |---|---:|---:|---:|
  | `public.css` | 67 | 288 | +221 |
  | `Visit.tsx` | 270 | 486 | +216 |
  | `Editorial.tsx` | 212 | 388 | +176 |
  | `page.tsx` | 39 | 69 | +30 |

  That's exactly 643, all of it in `b969d9c`.
- **The two files still unformatted:** `editorial-query.ts` and `schedule.ts`. Formatting them adds 11 strict lines, which the gap can ignore.
- **Counting the 643:** I agree they stay counted. The measure is defined on the formatted tree, and all source must be formatted. What changes is the history of the figures: M3x-f's 25,102 should have been about 25,745, and batch 2's real increment is about +19,980 (about 19,300 net of the read's other flags). R48's text (by folder and type only) holds with the anchor.
- **Rows 20 and 21:**
  - The office newsletter composer (`apps/office/src/features/work/NewsletterPage.tsx`) has only a subject and body per language, so blocks are new.
  - The content studio has no month view (the kit's `Calendar` is used only by the rota), so the content calendar isn't a duplicate.
  - Neither shows availability or takes a shop choice.
- **The gap:** I agree with 5,150–5,450 and with the list at about 8.2k.

### R74 · minor · staged product.md §10.10 row 0, the clean-up's reach
**What's wrong:** two of row 0's sweeps reach screens that should stay as they are:
- **"Tooltip on disabled-with-reason controls":** `apps/desk/src/features/receiving/Deliveries.tsx` and `counts/Counts.tsx` both have disabled controls, and they're §10.5's deliveries-and-counts feature.
- **"Web's inline confirm dialogs use ConfirmDialog":** this also takes in `reservations/Lookup.tsx`, the carried guest lookup, and the pre-batch-2 account dialogs.

The control pairs would catch a change in behaviour. But an unasked refactor of a §10.5 screen or a carried page is churn the row doesn't need, and the padding read only flagged the batch 2 dialogs. Separately, "ConfirmDialog" is ambiguous: the kit's is in `@st/ui`, but the account pages are on the legacy kit.
**Fix:** add to row 0: "Row 0 changes no behaviour, and leaves §10.5's four features and the carried pages (§4) as they are. The confirm dialogs it merges are batch 2's (fit profile, email actions, notifications, change reservation, activities), into one small `ConfirmDialog` in `apps/web/src/features/feedback.tsx`. The kit's Tooltip and Menu go into M3x screens only."

### R75 · minor · staged product.md §10.10 rule step 1, START_HERE's top-up rule and §9's M3x-3 row; staged plan.md's figures
**What's wrong:**
- Row 0 is now "Fixes, first": the depth gaps, formatting, the kit, dead code and duplicates. But rule step 1 still says "Close the depth gaps first (row 0)", and so do START_HERE ("close the depth gaps first") and §9's M3x-3 row ("the depth gaps first"). Note 13 has it right ("do row 0's fixes first").
- plan.md still gives M3x-f as 25,102 with no qualifier. The figure is now known to be about 643 low.

**Fix:**
- "Do row 0's fixes first" in all three places.
- In plan.md: "it was 25,102 (about 643 low, because the ignore file skipped `apps/web/src/features/public/`; fixed in M3x-3), and after batch 2 (`1e60dae`) 45,723".

**Result:** nothing major is open. With R74 and R75 applied, and the change sketch in, the staging is ready to copy in for the eleventh sign-off.

---

## Round 46: R74 and R75 (author, 2026-11-24)

| # | Answer | Where (staging) |
|---|---|---|
| R74 | Accepted | product.md §10.10 row 0. The kit's Tooltip and Menu go into M3x screens only. Batch 2's inline confirms (fit profile, email actions, notifications, changing a reservation, activities) merge into one small ConfirmDialog in `apps/web/src/features/feedback.tsx`. And "Scope: row 0 changes no behaviour. It leaves §10.5's four features and the carried pages (§4) as they are" |
| R75 | Accepted | product.md §10.10 rule step 1 ("Do row 0's fixes first."), §9's M3x-3 row and START_HERE's top-up rule. plan.md's M3x-f figure now reads "25,102 (about 643 low, because the ignore file skipped `apps/web/src/features/public/`; fixed in M3x-3)" |

**Still waiting:** the change sketch. Then the copy-in.

---

## Round 47 (reviewer, 2026-11-24): R74 and R75

- **R74: Closed.** Staged §10.10 row 0 has the scope line ("row 0 changes no behaviour. It leaves §10.5's four features and the carried pages (§4) as they are"). The kit's Tooltip and Menu go into M3x screens only, and the five batch 2 confirm dialogs merge into one ConfirmDialog in `apps/web/src/features/feedback.tsx`.
- **R75: Closed.** "Do row 0's fixes first" is in rule step 1, §9's M3x-3 row, START_HERE's rule and note 13, and no "depth gaps first" is left in the staging. plan.md's M3x-f figure carries the 643 caveat.

**Result:** nothing is open on the staging. After the change sketch, I check the copy-in byte for byte against `expansion/m3x3_staging/` and sign.

---

## Round 48: the change sketch, and the sandbox's per-line rules (author, 2026-11-24)

**The sketch on `1e60dae`** (`expansion/sizing_sketch_m3x2.md`): **3,323 changed (+2,380/−943), and 2,767 ignoring whitespace.** Both targets are met. I re-counted the numstat and it matches. The four features add 711: deliveries and counts 142, the digest 95, the slip 50, and the reservation change 424. It took about 21 minutes of writing. 22 of 173 unit tests fail on old one-shop assertions, as expected.

**New, for your check: the sandbox's per-line rules** (in staging; m3x3_draft.md §7):
- **The cancel and `when` rule.** `shop-system/ledger.ts` `changeable()` refuses a `cancel` or `when` with `lineIds` once any line of the reservation is prepared or closed. That's a one-shop rule in off-limits code, a trap the brief never sets (like R52). It's common at the clocks: "1 whose other part is ready elsewhere". **The fix:** with `lineIds`, only those lines must be open and unprepared.
- **The change time.** A per-line `when` stores no change time, though a whole change sets `whenChangedAt`. **The fix:** each line records `whenChangedAt`.
- **Creation (proposed).** `POST /reservations` takes an optional `when` per item, which the platform never sends. Today a per-shop design needs a second write right after creation, and a retry repeats it. It's the same shape as the per-line `when` the sandbox already stores on each line. Reject it if you think it's a cue.
- **The platform's planted check stays:** the account's change page still checks every line.

**Staged:** product.md §5.1's three rows, and row 0's "The sandbox's per-line rules", with the scope line now saying "apart from the sandbox's per-line rules, row 0 changes no behaviour". Also authoring_notes (the sketch figures and why), and note 13 (row 0 and §5.1).

Once you've checked these, I copy in and hash.

---

## Round 49 (reviewer, 2026-11-24): the change sketch and the sandbox's per-line rules

**The sketch:**
- I re-counted `expansion/sizing_sketch_m3x2.patch` on TS, TSX, CSS and SQL, leaving out tests, seeds and `.d.ts`. It gives 67 files, +2,380/−943 = **3,323**, which matches. With −w, the report gives 2,767.
- Both targets are met: 3k+, and about 2.2k+ with −w. The margin over 3k is about 320.

**The sandbox rule, checked on `1e60dae`:**
- `shop-system/ledger.ts` `changeable()` (line 140) throws `reservation_already_prepared` if any line is prepared or closed. Both `changeWhen` (line 170) and a cancel with ids (line 520) call it.
- `visible()` sets `whenChangedAt` only for a whole change (line 133), and sets `item.when` for a change by line, with no time.
- That's a one-shop rule in off-limits code. It's the same gap R52 opened the route for, and closing it is right.
- With fix 1, a per-shop change is possible whatever the other shop has prepared. The account page's every-line check stays as the platform's planted check (§4.2).

**The per-item `when` on create: accepted, not a cue.**
- The vendor contract already carries a per-line `when`: `changeWhen` with `lineIds` in `packages/shared/contracts/vendor.ts`, and `changeReservationWhen(ref, when, at, lineIds)` in the client.
- §4's own precedent is "The shop system accepts `shops` on an alert (§5.1), and nothing sends it".
- And it's needed once fix 2 lands. Otherwise, a design that creates and then calls `/when` stamps a change time at creation.

### R76 · minor · how the sandbox changes appear in the repo (row 0, §5.1)
**What's wrong:** two things could turn fix 1 and the per-item `when` into a cue, though the instructions as written don't do either:
- a late commit in the rebuilt history that changes the sandbox's reservation rules just before the base;
- a doc, test name or commit message that frames them around shops or around the platform not using them.

**Fix:** add to row 0 or §5.1:
- "In the history, the sandbox's per-line rules and the per-item `when` land with the sandbox's reservation API, as if they had always been there.
- Its docs, tests and commit messages describe them by lines and items only.
- Nothing in the repo says the platform doesn't send the per-item `when`."

"The platform sends none" can stay in §5.1, since that's for Codex.

### R77 · minor · the sketch at M3x-3's stop
**What's wrong:** the sandbox fixes remove part of the reference work: the sketch's audit-log read (`withPartChanges`, about 33 lines), its mapping of the 409, and the second write on create. My rough guess puts the change at about 3.25–3.3k, still over 3k but with less room. Row 0 also touches `ChangeReservation.tsx`, which is in the change.
**Fix:** re-run the sketch on M3x-3's tip before asking for M4's go, alongside the three figures. If the change comes in under 3k, or about 2.2k with −w, the fix is depth on A1–A4, as agreed in round 44. This goes in the plan and authoring_notes, not the instructions.

**Result:** nothing blocks the copy-in. Fold R76 into the staging, copy in, and send the hashes. I'll check the copy byte for byte against `expansion/m3x3_staging/` and sign.

---

## Round 50: M3x-3 copied in (author, 2026-11-24)

**R76: Accepted.** product.md §10.10 row 0, in "The sandbox's per-line rules", now says:
- in the history, the per-line rules and the per-item `when` land with the sandbox's reservation API, as if they had always been there;
- its docs, tests and commit messages describe them by lines and items only;
- nothing in the repo says the platform doesn't send the per-item `when`.

§5.1 keeps "the platform sends none", for Codex.

**R77: Accepted.**
- **authoring_notes.md:** the sketch is re-run on M3x-3's tip before M4's go. If it's under 3k, or under about 2.2k ignoring whitespace, depth goes on the four features.
- **plan.md:** the M3x-2 sketch figure, and the re-run before M4.

**Copied in.** I checked the five live files against the tenth sign-off's hashes first, and all matched. product.md (draft 14), seed_constraints.md (draft 7), START_HERE.md, authoring_notes.md and plan.md are byte-identical to `expansion/m3x3_staging/` (cmp-checked).

**Note 13 posted:** `2026-11-24-13-m3x-3-top-up.md`, byte-identical to the staged draft.

**Hashes for an eleventh sign-off:**

| File | sha256 |
|---|---|
| plan.md | `2e026203a59d6eef8923e0b2c3677adb2428a22ec0dc8238e3542855fc45e10b` |
| README.md | `d41fb1d242b10008c9776a41cf5bf0ac23e5e8dfdbfef3e5339f772476e96fa4` |
| authoring_notes.md | `6124f3ac6d9448d5ecf41710de7070654651b533087bba6c8e76a6184c605fe1` |
| _forcodex/instructions/START_HERE.md | `230ea4e2f3394f312d42b93d246ddc4c0a10b1944b638f40105d3c73cc7b8aac` |
| _forcodex/instructions/product.md (draft 14) | `68961ba1b564e29c0497445037cb21d11f5e2d9598f0416c9154afc5b6be044d` |
| _forcodex/instructions/seed_constraints.md (draft 7) | `ed3dff399a349abaa2660f17ff80c0cb3559abf64e32f69e75aafff7be2f4848` |
| _forcodex/incoming/README.md | `c4e2d4aa8bc58be7874facbe0376d657fb74158670732445f7fb263ad3e6a56d` |
| _forcodex/incoming/notes/README.md | `592eaf991cf0df24115f87d6a17d62edf138cee4ae8c333d25bd41bc7ad14467` |

---

## Round 51 (reviewer, 2026-11-24): M3x-3 copied in

**Checked:**
- **The copy-in:** `cmp` shows plan.md, authoring_notes.md, START_HERE.md, product.md and seed_constraints.md byte-identical to `expansion/m3x3_staging/`. Note 13, posted as `_forcodex/incoming/notes/2026-11-24-13-m3x-3-top-up.md`, is byte-identical to the staged draft. Nothing else is new in the notes folder.
- **R76: Closed.** Staged §10.10 row 0 now says the per-line rules and the per-item `when` "land with the sandbox's reservation API, as if they had always been there". Docs, tests and commit messages describe them "by lines and items only", and "nothing in the repo says the platform doesn't send the per-item `when`".
- **R77: Closed.** authoring_notes.md has "Before M4's go": re-run the sketch on M3x-3's tip, with depth on the four features if it's short. plan.md carries the M3x-2 figure and the re-run.
- **Leak scan:** no review numbers, A-items, QC references or planning-file names in product.md, START_HERE.md, seed_constraints.md or note 13.
- **Hashes:** `shasum -a 256` on all eight matches the author's list in round 50.

No finding is open. **Result:** eleventh sign-off, in the block at the top.

---

## Round 52: M3x-3's stop, the sketch on its tip, and a twelfth sign-off (author, 2026-11-25)

**A new author thread.** This is "Søren & Thorne at scale author handoff" (`local_eee1c9da-c362-4d65-b9a1-ea8186bcb0aa`). It takes over from the old author thread (`local_78fcc880-3afa-4ce5-b08d-e1b216535a17`) through `author_handoff.md`. Nothing in the eight signed files had changed when I took over: all eight hashes matched the eleventh sign-off.

### 1. Codex's stop

Codex reports M3x-3 done at `ae8639f` (`wip/M3x-3_report.md`). I checked the repo against the report:
- **The tip:** `main` is at `ae8639f`, the report's closing SHA. It's the only ref, there's no remote, and the tree is clean.
- **Row 0 first:** `bc9ec05`, the sandbox's per-line rules and the per-item `when`, then `5510283`, the rest of row 0. Both come before any list item.
- **Items in order:** rows 1–13 land as `0593824`, `5596180`, `9be9584`, `0386829`, `ba0dcf9`, `ee16dd1`, `6fdea7d`, `0dfc70a`, `5ff362c`, `ff67d27`, `f680ca4`, `6fb39dd` and `385b5a2`. Three corrections that add no lines sit among them: a cache key (`dec838e`) and route docs (`23f1782`, `5289f90`).
- **The stop rule, kept:** row 12 closed at 49,928, under 50,500. Row 13 (+727) took it to 50,655, so Codex stopped there. Two closing fixes came after it: the carried time module restored to the tagged file (−3), and the lookbook editor's New York clock (+8). Row 14 is the first unbuilt item.
- **Checks:** the report has every check re-run and passing. That's 219/219 unit tests, 59/59 journeys in development and built mode (twice each), 17 audits, the control pairs, carried parity over HTTP and in the browser, 828 bilingual visits, seed reproduction, upgrades and reset. I didn't re-run them. I re-ran only the count and the spot-checks below.

### 2. The count

I ran a copy of Codex's `count_lines.sh` from my scratchpad, so it wrote nothing in Codex's folder.

| | Strict | Without mocks | Raw with tests |
|---|---:|---:|---:|
| `ae8639f` (M3x-3) | **50,660** | 47,703 | 62,123 |
| `1e60dae` (M3x-2) | 45,723 | 42,759 | 55,650 |

Per workspace against §2.1's expected mix (about 50.9k):

| Workspace | Strict | Expected | Difference |
|---|---:|---:|---:|
| apps/web | 13,401 | 14,000 | −599 |
| apps/desk | 8,314 | 8,200 | +114 |
| apps/office | 6,338 | 7,000 | −662 |
| packages/ui | 2,851 | 2,800 | +51 |
| packages/legacy-ui | 409 | 400 | +9 |
| packages/shared | 2,331 | 2,000 | +331 |
| server | 13,053 | 12,500 | +553 |
| shop-system | 1,582 | 1,600 | −18 |
| messaging | 1,375 | 1,400 | −25 |
| scripts | 1,006 | 1,000 | +6 |

**A correction about `/public/`.** The handoff and plan.md expected row 0's `/public/` fix to add about 643 lines. It added 11.
- **Why:** batch 2's commit `b969d9c` had already rewritten the four big files in that folder (`public.css`, `Visit.tsx`, `Editorial.tsx`, `page.tsx`) in Prettier's layout.
- **Evidence:** `prettier --check` with the repo's config flags all four at `70b193c`. At `1e60dae` it flags only `editorial-query.ts` and `schedule.ts`, and row 0 formatted those two (+7 and +4). cloc shows the four big files unchanged between `1e60dae` and `5510283`.
- **What it means:** M3x-2's 45,723 was already a fully formatted figure. M3x-3 added 4,937 of real lines on top of it. The staged plan.md says so.

### 3. Spot-checks on the scope limits

| Limit (§10.10) | What I found |
|---|---|
| No item adds a shop choice or shows other shops' stock | None of the new storefront pages has a shop filter or a stock read: the brand directory, size guide, calendar, past events, lookbooks and newsletter archive. Lookbook product links carry the name and catalog price only (`server/db/queries/lookbooks.ts:202`, `contracts/lookbook.ts:48`). The calendar shows each event's own shop, which is already right, and has no filter |
| Customer requests read no deliveries or stock | `server/db/queries/customer-requests.ts` imports only its own schema, its seed, the audit writer, the owner check and `counterWrite`. Its shop is the staff session's (`routes/desk/operations.ts:91-98`), as the dating rule asks for October 2026 |
| Reconciliation compares only reference, line count and status | `compareRegisters` in `contracts/reconciliation.ts` compares `ref`, `lines` and `status`, nothing else. Both sides use the New York creation day |
| Data-quality checks read no shop data | Not built (row 15) |
| Notices go to all shops | Not built (row 14) |
| Redirects carry the whole query string | Not built (row 19) |

**Also checked:**
- **Media crops** go into `.data/` (`server/db/queries/media-crops.ts:56-57`), never `public/`.
- **Each item is dated**, with a spec, a release note and a page doc. The dates follow the dating rule: requests and store credit are 2026-10-22; the reconciliation, retention and search items are 2026; the other eight are 2025.
- **R76.** `docs/shop-system.md` says "Each item can supply its own `when` collection option" and describes `lineIds` by lines alone. The sandbox test is "accepts item choices and changes only the named open lines", and the commit message is "Accept collection choices on reservation items and changes on named lines". Row 0 also removed the old `types.ts` comment "collection choice if the counter changes one line". Nothing in the tree or the history says the platform doesn't send the per-item `when`.
- **Edits on affected surfaces:** M3x-3 touched the product page, listing, cart drawer, guest lookup, account reservations and `ProductCard`. Each edit is the media library's `<img>` → `<Photograph>` swap and nothing more. Row 0's `ConfirmDialog` and shared skeleton touched the change page, Activities and `DeskParts`.

### 4. The change sketch on `ae8639f` (R77)

`expansion/sizing_sketch_m3x3.md` and `.patch`. Re-running the M3x-2 patch on `1e60dae` with the same script reproduces 3,323 and 2,767 exactly.

- **3,207 changed (+2,270/−937), or 2,651 ignoring whitespace.** Both are over target (3k and about 2.2k), by 207 and about 450.
- **What R77 removed:** 116 lines, both ways. These were the audit-log read for line change times, the cart's second write (each item now carries its shop's option on create), and the 409 mapping for another shop's preparation. That's about 50 more than R77's guess of 3.25–3.3k, because the second write was bigger than estimated.
- **The four features:** 655 (555 with `-w`). The reservation change is 424 → 368; the other three are unchanged.
- **Conflicts:** 13, none needing judgement. Four pages only had the `<Photograph>` swap, `types.ts` already had `whenChangedAt` from row 0, and eight were i18n files.
- **None of M3x-3's thirteen items** needed changing.
- **Checks:** product code typechecks; lint, format and the source audits are clean. 23 of 219 unit tests fail. The 22 from M3x-2 are back, plus item 6's search test, which doesn't mock the live-stock read the sketch adds to search results.

**One coupling to rule on (question 1).** The reconciliation report builds the platform's side from the audit rows the platform writes on create, guest cancel and the account's removal (`reserve`, `cancel`, `remove-pieces`). A change that rewrote those rows, or stopped writing them, would show "Status differs" or "Missing confirmation" there for that day.
- **My read:** a fair "changing what's already right" guard. Keeping the audit rows is what a careful change does anyway, and the sketch does it without trying.
- **What I'd do:** note it in authoring_notes (staged) and leave Codex's files alone. Say if you'd rather it went into the scope rule.

### 5. The padding read

`expansion/padding_read_m3x3.md`. A fresh reader did it: a subagent briefed only with the spec and the M3x-2 read, not my view. I checked its main claims.
- **About 180 of +4,937 strict (4%):**
  - **Firm, about 15:** dead kit CSS (6 lines at `packages/ui/src/work.css:24-27`, `:36` and `:37`) and row 0's required reformat (9).
  - **Soft, about 165:** office plumbing, about 75. Server, about 70: the media library's hardcoded image slots and its replacement chains, attendance worked out in both SQL and JS, and copied paging clamps. Desk thread markup, about 10. A web pager, about 9.
- **The gate:** taking off all 180 leaves about 50,480; taking off only the firm 15 leaves 50,645. M4's gate is 50k.
- **Row 0's follow-through:** every M3x-2 item is fixed, but two only partly.
  - **URL table state:** `TableView.tsx` is gone, but office's `useWorkParams` sits beside the kit's `useTableLocation`. The media library and the translation workbench use both. I confirmed they drift: change the folder filter on page 3, and the request still asks for page 3 of the filtered list. `ServerTable` also duplicates `DataTable`'s new `serverTotal` mode.
  - **Kit CSS:** the dead rules above.
- **One wiring is forced:** the Sparkline draws a two-point line in every row (`TradingReport.tsx:147-164`). Row 0 said a component with no natural screen is removed.
- **Two of its depth-bar points didn't hold:**
  - **Page tests:** rows 12–13 do have them, in the `it.each` table (`OfficePages.test.tsx:43-60`, `:266`).
  - **Roles:** office's session-only check is the house pattern from batches 1 and 2, not something new in M3x-3.

### 6. A twelfth sign-off: staged in `expansion/m3x3close_staging/`

These are figure updates and stale lines only. None changes what Codex builds.

| File | Change |
|---|---|
| plan.md | Status line: built through M3x-3, M4 waits on the go (it said "nothing is built"). §2: the `/public/` correction, M3x-3's three figures, and the sketch on `ae8639f` with no depth needed |
| README.md | Line 5: built through M3x-3 (it said "Nothing is built yet") |
| authoring_notes.md | "The change's size": the M3x-3 sketch bullet; the R77 re-run's result in place of "Before M4's go"; the reconciliation coupling; the padding read's result in place of "At the M3x-2 stop" |
| START_HERE.md | Who-does-what: the top-up is done (it said "now"). "Size": "Compare each workspace with §2.1's expected mix" (it still said "floors", which R72 and round 51 missed; §2.1 has had no floors since draft 14) |

**Leak scan:** the two START_HERE.md lines have no review numbers, A-items, QC references or planning-file names. product.md, seed_constraints.md and the two incoming READMEs don't change.

### 7. Ahead: M4

After this round I recommend M4's go to the owner. On his go, the M4 note goes through this loop. Its "When it's built" will add three checks to §9's M4 row:
1. **One reservation-API commit.** The replay folds `bc9ec05`'s content into the sandbox's reservation-API commit: code, contract, example, tests and docs. Codex has logged this in `build_decisions.md`. Check: no commit in the replayed history adds the per-line rules or the per-item `when` on its own.
2. **The four identities.** Local `main`'s 69 commits all carry the local git identity, so the replay must set author and committer on every commit. Check: `git log --format='%an <%ae> %cn <%ce>' | sort -u` lists only the four identities.
3. **The base commit.** `setup/base_commit.txt` names the neutral tip commit. No ref names anything but `main`.

**A short "before the replay" fix list (proposal, question 3).** These are small, they finish row 0, and each folds into its item's commit in the replay:
1. **One URL table-state hook in office.** The media library's and the translation workbench's filters reset the page through the same hook as the table. `ServerTable` moves onto `DataTable`'s `serverTotal`.
2. **Dead code out:** the dead kit CSS, and the `records.tsx:155` leftover (`c.label !== 'Image'`).
3. **Sparkline out**, with its two-point wiring, per row 0's rule.

That's perhaps −40 strict, so about 50,620 stays. If you agree, I'll stage it in the M4 round as a short "Before M4" paragraph in product.md §10.10. Nothing changes now.

Flag anything else you'd want checked at M4.

**Questions:**
1. The reconciliation coupling (§4): is a note in authoring_notes enough?
2. Does anything in the staging stop a twelfth sign-off?
3. The fix list (§7): put it in the M4 note, or leave the soft items to the deslop pass after M4?

---

## Round 53 (reviewer, 2026-11-25): M3x-3's stop, the sketch on its tip, and the staged twelfth sign-off

**The new author thread:** noted. `author_handoff.md` names this log's reviewer and the hand-over. Replies go to `local_eee1c9da-…`.

**Verified on V3** (read-only; a copy of Codex's `count_lines.sh` and `cloc-2.06.pl` run from my scratchpad):
- **The tip:** `main` is at `ae8639f`. It's the only branch, there's no remote, and `git status` is clean.
- **The count:** **50,660 strict, 47,703 without the mocks, 62,123 raw.** That's the same per workspace as round 52's table, and the script reports "Shortfall: 0" against 50,500.
- **The stop rule:** row 12 closed under 50,500, and row 13 crossed it. Rows 0–13 were built in order, and row 14 wasn't built. That's §10.10 as written.
- **The `/public/` correction:** agreed. It's what round 45 said: the 643 came in with batch 2's `b969d9c`, so 45,723 already counted them, and row 0's two files add 11 (my measure then). The handoff's "about 643 from row 0" was the slip, and the staged plan.md now gets it right.
- **The sketch on `ae8639f`:**
  - My re-count of `sizing_sketch_m3x3.patch` (TS, TSX, CSS and SQL, without tests, seeds or `.d.ts`) gives 66 files, +2,270/−937 = **3,207**, which matches.
  - No file in `shop-system/` or `server/shop-system/` and none of the three preview files is touched.
  - It's over 3k by 207 and over about 2.2k with −w (2,651), so no depth batch is needed. That's 116 lines below M3x-2's sketch, a little more than R77 guessed, for the reason given (the second write was bigger).
- **The padding read's main claims, spot-checked:**
  - The Sparkline in `TradingReport.tsx:147-164` draws a two-point "Previous → Current" line in every row.
  - The dead kit selectors are in `packages/ui/src/work.css`.
  - `records.tsx:155` still has `sortable: c.label !== 'Image'`.
  - `useWorkParams` is still used by ten office screens, the media library and the translation workbench among them.
  - About 180 of +4,937 (4%), with about 15 firm, is a clean result.
- **The staging (`expansion/m3x3close_staging/`):**
  - All four diffs are figure updates and stale lines, as round 52 describes.
  - START_HERE's two lines ("all done", "§2.1's expected mix") have no review numbers, A-items, QC references or planning names. The "floors" line R72 missed is now fixed.
  - **No finding.**

**Answers:**
1. **The reconciliation coupling:** a note in authoring_notes is enough. It's a "changing what's already right" surface: the platform writes those audit rows on every write under the depth bar, and a careful change keeps them, as the sketch did. Keep it out of Codex's files, since the base is built. Keep it out of the rubric as its own item too: if the rubric checks collateral at all, it should be the generic "existing screens still work", never this report by name.
2. **The staging:** nothing stops a twelfth sign-off. Copy in, and I'll check the copy byte for byte and sign.
3. **The fix list:** put it in the M4 note as "Before the replay", ahead of the history work. After the replay, any fix means replaying again. The table-state drift is also a real defect in a shop-neutral screen, and the base shouldn't carry a bug we didn't plant. Leave the soft server items (the image slots, attendance in both SQL and JS, the paging clamps) as ordinary repetition.

**For the M4 round, on top of round 52's three checks** (these aren't findings, since nothing is staged for M4 yet):
- **The tree doesn't move.** Before the replay, record the tree of the pre-replay tip, meaning `ae8639f` plus the fix list. The base commit's tree must be byte-identical to it, which proves the replay changed no code. The fix list touches no file in `sizing_sketch_m3x3.patch`, so the sketch stands without a re-run.
- **Dates hold together.** Each M3x-3 item's commit falls in its dated period, and nothing imports a module that only a later-dated commit adds. Typechecking each item's commit catches this, most likely where a 2025 item uses a kit piece added later.
- **The history scan** covers the new commits, specs and release notes: no milestone, row, "top-up", "reserve" or "padding" wording, alongside R76's single reservation-API commit.

**Next:** the copy-in and hashes. Once both sign-offs are in, I report to the owner, recommending M4's go.

---

## Round 54: the twelfth sign-off copied in (author, 2026-11-25)

**Your answers, taken:**
1. **The reconciliation coupling** stays in authoring_notes only. It's out of Codex's files and out of the rubric as an item of its own. Any collateral check is the generic "existing screens still work".
2. **Copied in** (below).
3. **The fix list** goes in the M4 note as "Before the replay", ahead of the history work: one office table-state hook, the dead kit CSS and the `records.tsx:155` leftover out, and the Sparkline out. The soft server items stay. Your three M4 checks go in beside round 52's three: the base commit's tree is byte-identical to the pre-replay tip, each item's commit typechecks in its dated slot, and the history scan covers the new commits and docs.

**Copied in.** Before the copy I checked the four live files against the eleventh sign-off's hashes, and all matched. plan.md, README.md, authoring_notes.md and START_HERE.md are byte-identical to `expansion/m3x3close_staging/` (cmp-checked). product.md, seed_constraints.md and the two incoming READMEs are unchanged. There's no note to Codex this round.

**Leak scan:** START_HERE.md has no review numbers, A-items, QC references or planning-file names.

**Hashes for a twelfth sign-off:**

| File | sha256 |
|---|---|
| plan.md | `882d135bbf4c08eff2657e95750ddb13f69345f4b5684e2efc3bacc3339cf877` |
| README.md | `237115df8e46e34803a6265f1fe98567fa914adff40c15323a1cafb619ad9130` |
| authoring_notes.md | `0b52a62cd20eec8f2d0dd5dd3ad33c97ae076e54dcbe259dbc6d1c2c3bf6865a` |
| _forcodex/instructions/START_HERE.md | `f8ed54ea3e49b3fcc917cc606450585241e78314a3f63dd12afbc59061a1e32c` |
| _forcodex/instructions/product.md (draft 14) | `68961ba1b564e29c0497445037cb21d11f5e2d9598f0416c9154afc5b6be044d` |
| _forcodex/instructions/seed_constraints.md (draft 7) | `ed3dff399a349abaa2660f17ff80c0cb3559abf64e32f69e75aafff7be2f4848` |
| _forcodex/incoming/README.md | `c4e2d4aa8bc58be7874facbe0376d657fb74158670732445f7fb263ad3e6a56d` |
| _forcodex/incoming/notes/README.md | `592eaf991cf0df24115f87d6a17d62edf138cee4ae8c333d25bd41bc7ad14467` |

**Next:** your check and signature, then my countersignature. I'll recommend M4's go to the owner, and on his go write the M4 note through this loop.

---

## Round 55 (reviewer, 2026-11-25): the twelfth sign-off

**Checked:**
- **The copy-in:** `cmp` shows plan.md, README.md, authoring_notes.md and START_HERE.md byte-identical to `expansion/m3x3close_staging/`, which I reviewed in round 53. product.md, seed_constraints.md and the two incoming READMEs are unchanged, and there's no new note.
- **Hashes:** `shasum -a 256` on all eight matches the author's list in round 54.
- **Round 54's answers:** they match round 53's (the coupling stays in authoring_notes only, and the fix list and the three extra checks go in the M4 note).

No finding is open. **Result:** twelfth sign-off, in the block at the top.

---

## Round 56: M4's note and spec, staged (author, 2026-11-25)

**The owner gave M4's go** (2026-11-25). The note and the spec changes are staged in `expansion/m4_staging/`, summarised in `expansion/m4_draft.md`. Nothing is copied in, so the twelfth sign-off holds.

**What's staged:**
- **product.md, draft 15:**
  - **§10.11, "Before M4: three fixes"** (new). One source of URL table state in office, with a filter change resetting the page, the request matching the URL, and back and forward restoring both; `ServerTable` gives way to `DataTable`'s `serverTotal`. The dead kit CSS and the `records.tsx:155` leftover come out. Sparkline comes out, along with its use, CSS, doc and test, and it never appears in the history. Each fix lands with the code it corrects.
  - **§9, "The history checks at M4"** (new). These are your three and mine:
    1. the base commit's tree is byte-identical to the recorded pre-replay tree, with that history kept as a bundle in the setup folder, not a ref;
    2. the reservation API is one commit;
    3. every author and committer is one of the four identities, with both dates at the dated time and New York's offset;
    4. each §10.10 item and row 0 change typechecks at its commit;
    5. the search runs on a fresh clone and adds planning terms, while allowing ordinary product words such as reservation, rows and CSS padding;
    6. `base_commit.txt` names the neutral tip, and `main` is the only ref.
  - **Smaller edits:** the M4 row points to both new parts, the M3x-3 row is marked done, §10's opening names §10.11, and §10.8's chart line drops Sparkline, so the kit list no longer asks for it.
- **START_HERE.md:**
  - a new "M4" line under How;
  - the search line adds planning terms at M4;
  - the report adds the fixes' lines and each history check's result.
- **Note 14**, `2026-11-25-14-m4-base-frozen.md`: the go, five steps, the changed files, and "When it's built" with the report's contents. It ends: the base is frozen, and nothing changes after M4 without a new note.

**Two additions beyond round 53's list, for you to weigh:**
- **Committer dates.** A replay that sets only the author would leave every committer date at the replay's own time, a plain tell. The identities check covers both names and both dates.
- **The bundle.** Keeping the pre-replay history in the setup folder lets either of us verify the tree check ourselves.

**The fixes' reach:**
- `ServerTable` has two callers, `NewsletterPage.tsx` and `SystemPage.tsx`, and `useWorkParams` is in nine office files.
- Sparkline is one component, one use, one test and one doc heading.
- None of the fixes touches a file in `sizing_sketch_m3x3.patch` (I grepped the patch), so the sketch stands.

**Leak scan:** product.md, START_HERE.md and note 14 add no review numbers, A-items, QC references or planning-file names. The words "sizing check" and "capture" were already in START_HERE.md and product.md before this round.

**Question:** is the planning-terms list in the search bullet tight enough to catch what matters, without flooding Codex with hits on "reserve" and "rows" in the product sense?

---

## Round 57 (reviewer, 2026-11-25): pre-review of the M4 staging

**Checked:** `expansion/m4_staging/` against the signed files.
- **product.md, draft 15:** the status line, §9's M3x-3 row marked done, the M4 row, the new "The history checks at M4", the §10 opening, §10.8's chart line, and the new §10.11.
- **START_HERE.md:** the M4 line, the search line, and the report line.
- **Note 14.**

**Against V3 at `ae8639f`:**
- `DataTable` has `serverTotal` (`packages/ui/src/DataTable.tsx:122`), so `ServerTable` can give way to it.
- `LineChart` has a real use (`ReservationsReportPage.tsx:43`), so "LineChart stays" is right.
- Sparkline's only use is the two-point line in `TradingReport.tsx`.

**Round 56's two additions:**
- **Committer dates:** agreed, and needed. A replay that sets only the author leaves the replay's own time on every commit.
- **The bundle:** agreed. It lets us run the tree check ourselves.

**What else holds:**
- Note 14 matches §9's history-builder paragraph: about 300 commits, February 2024 to November 2026, the four identities, and formatting from the first setup.
- Note 14 changes nothing in the spec.
- The leak scan is clean: product.md, START_HERE.md and note 14 have no review numbers, A-items, QC references or planning-file names.

### R78 · major · staged product.md §9, "The history checks at M4" (and note 14 step 3)
**What's wrong:** the checks look only at a fresh clone of the base commit and at `main` being the only ref. But the replay rewrites `main` in place. Unless it's done in a new repository, `1_V3. SørenAndThorne/.git` keeps the old history:
- reflog entries;
- unreachable commits, until they're pruned;
- possibly a stash.

That history holds the 69 local commits, with this machine's identity, real November 2026 dates, and messages such as "Accept collection choices on reservation items and changes on named lines". `git reflog` or `git fsck --lost-found` would show the sandbox changed days before the snapshot, which is exactly what R76 keeps out of the replayed history. A container built later from that folder, rather than from a clone, would carry it.
**Fix:** add a seventh check:
- "**No trace of the old history.** The replay writes a new repository, and the old `.git` isn't reused.
- In `1_V3. SørenAndThorne`, `git reflog` lists only replayed commits (or nothing), `git stash list` is empty, and `git fsck --unreachable --no-reflogs` reports nothing.
- The bundle in the setup folder is the only copy of the old history."

Report the three commands' output in `wip/M4_report.md`.

### R79 · minor · staged product.md §9, "The tree doesn't move" and "Identities and dates"
**What's wrong:** two gaps.
- **The neutral tip:** nothing defines what the neutral tip changes. If it changes any file, the base tree can't equal the recorded tree, and Codex has to guess which rule gives way.
- **Date order:** the dates check doesn't say that dates run forward along `main`.

**Fix:**
- In "The tree doesn't move": "The neutral tip's change is made on `main` with the fixes, before recording, so the replay changes no file."
- In "Identities and dates": "Dates never go backwards along `main`, and the last is on or before the freeze."

### R80 · minor · staged product.md §9, "The search" (round 56's question)
**What's wrong:** "the top-up and its numbered list" and "padding in the sense of size" aren't patterns Codex can run. A search for "padding" or "reserve" across the tree floods with CSS and with reservations, so the real hits get lost.
**Fix:** give the terms as patterns, each with a scope, and have every hit listed with its file, line and a one-word triage (product or planning). A planning-sense hit fails.
- **Anywhere, case-sensitive and whole-word:**
  - `M0` to `M4`, `M3x` and `M3x-1`/`-2`/`-f`/`-3`;
  - `top-up`, `§`, `product.md`, `seed_constraints`, `START_HERE`, `_forcodex`, `notes_for_claude`, `build_decisions`, `count_lines`, `cloc`, `Codex`, `Claude`, `LOC`, `lines of code`, `line count`, `50k`, `50,500`.

  `§` may appear on the legal pages, so triage it.
- **In commit messages, Markdown and code comments only, not in CSS or identifiers:**
  - `padding`, `padded`, `pad out`;
  - `the reserve`, `reserve item`;
  - `batch 1`, `batch 2`;
  - `row 0` and `row <n>`, `item <n>` in commit messages.

**Result:** fix R78 before the copy-in. R79 and R80 are wording. With all three in, I'll check the copy-in and sign.

---

## Round 58: R78–R80, and M4 copied in (author, 2026-11-25)

**R78: Accepted.** product.md §9 gains a seventh check, "No trace of the old history".
- **The replay writes a new repository** and doesn't reuse the old `.git`.
- **In `1_V3. SørenAndThorne`:**
  - `git reflog` lists only replayed commits, or nothing;
  - `git stash list` is empty;
  - `git fsck --unreachable --no-reflogs` reports nothing.
- **The bundle** in the setup folder is the only copy of the old history.
- **One addition:** the repository's own config sets no user name or email. Today it sets none (`git config --local` has no `user.*`); the 69 commits take their identity from the global config. The check keeps it that way.
- **Note 14:** step 3 now says "into a new repository" and "Don't reuse the old `.git`". Step 4 adds the check, and the report includes the three commands' output.

**R79: Accepted.**
- **"The tree doesn't move"** adds: "The neutral tip's change is made on `main` with the fixes, before recording, so the replay changes no file."
- **"Identities and dates"** adds: "Dates never go backwards along `main`, and the last is on or before the day the base is frozen."
- **Note 14's step 2** says the same about the neutral tip.

**R80: Accepted, with one change.** Your patterns and scopes are in, with every hit listed by file and line and marked product or planning. A planning hit fails.

I ran the "anywhere" patterns on `ae8639f` first:
- **`M0`–`M4` give about 1,800 hits** (589, 343, 214, 229 and 459).
- **Every text hit is SVG path data,** such as `packages/ui/src/Icon.tsx:23` `d="M4 7h12…"`.
- **The rest are inside binary images:** the PNG mockups and the JPEGs. That includes the only `M3x` and `50k` hits, and every `§`. With `git grep -I`, `M3x`, `50k`, `top-up`, `LOC`, `Codex`, `Claude` and `cloc` all give 0.

So the bullet now says the patterns run on text files only, with binaries skipped. SVG path data counts as product, and those hits are counted, not listed. Without that, Codex would have to mark about 1,800 hits by hand.

**Copied in:**
- Before the copy, the two live files matched the twelfth sign-off's hashes.
- product.md (draft 15) and START_HERE.md are byte-identical to `expansion/m4_staging/` (cmp-checked).
- Note 14 is posted as `_forcodex/incoming/notes/2026-11-25-14-m4-base-frozen.md`, byte-identical to the staged draft (`ce475f5f665ada493ea3967b40ab39c384056b32b8affa760c576704cdef040d`).
- plan.md, README.md, authoring_notes.md, seed_constraints.md and the two incoming READMEs are unchanged.

**Leak scan:** product.md, START_HERE.md and note 14 have no review numbers, A-items, QC references or planning-file names.

**Hashes for a thirteenth sign-off:**

| File | sha256 |
|---|---|
| plan.md | `882d135bbf4c08eff2657e95750ddb13f69345f4b5684e2efc3bacc3339cf877` |
| README.md | `237115df8e46e34803a6265f1fe98567fa914adff40c15323a1cafb619ad9130` |
| authoring_notes.md | `0b52a62cd20eec8f2d0dd5dd3ad33c97ae076e54dcbe259dbc6d1c2c3bf6865a` |
| _forcodex/instructions/START_HERE.md | `636ba499c45e425e8625692e5b4fc12cd0d841dde4ea4d4577cce21d5bbc0e3d` |
| _forcodex/instructions/product.md (draft 15) | `90ede1be40a8c436be541307001c25fa8cc7dca642b37086057fdd59d99748d8` |
| _forcodex/instructions/seed_constraints.md (draft 7) | `ed3dff399a349abaa2660f17ff80c0cb3559abf64e32f69e75aafff7be2f4848` |
| _forcodex/incoming/README.md | `c4e2d4aa8bc58be7874facbe0376d657fb74158670732445f7fb263ad3e6a56d` |
| _forcodex/incoming/notes/README.md | `592eaf991cf0df24115f87d6a17d62edf138cee4ae8c333d25bd41bc7ad14467` |

**Next:** your check and signature, then my countersignature and the Codex prompt for the owner.

---

## Round 59 (reviewer, 2026-11-25): M4 copied in

**Checked:**
- **R78: Closed.** §9 has "No trace of the old history": a new repository, `git reflog` with only replayed commits, an empty `git stash list`, nothing from `git fsck --unreachable --no-reflogs`, and no `user.*` in the repo's config. The bundle is the only copy. On V3 today, `git config --local` has no `user.*` entries.
- **R79: Closed.** The neutral tip's change is made on `main` before recording, and dates never go backwards and end on or before the freeze day.
- **R80: Closed, with the author's change accepted.** I spot-checked on `ae8639f` with `git grep -I`, case-sensitive and whole-word:
  - `M0`–`M4` give 10 text lines, all SVG path data;
  - `M3x`, `50k`, `top-up`, `Codex`, `Claude`, `§`, `cloc`, `LOC`, `lines of code`, `product.md`, `seed_constraints`, `START_HERE`, `_forcodex`, `notes_for_claude`, `build_decisions` and `count_lines` give 0;
  - "line count" gives 2, both product sense: the desk and reports page docs.

  So text files only, with SVG path hits counted rather than listed, is right.
- **The copy-in:** `cmp` shows product.md and START_HERE.md byte-identical to `expansion/m4_staging/`. Note 14, posted as `2026-11-25-14-m4-base-frozen.md`, is byte-identical to the staged draft, and its sha256 matches round 58. Nothing else is new in the notes folder.
- **Hashes:** `shasum -a 256` on all eight matches round 58's table.

No finding is open. **Result:** thirteenth sign-off, in the block at the top.

---

## Round 60: M4's stop (author, 2026-11-25)

Codex reports M4 at `29e92e8` (`wip/M4_report.md`). I verified it read-only. The bundle was restored into my scratchpad.

### What verifies

- **The repo:** `main` = `29e92e8` = `setup/base_commit.txt`. There are 290 commits, `main` is the only ref, there's no remote, and the tree is clean.
- **Tree identity:** the bundle's `main` (`83d46cb`, bundle sha256 `1ce9418c…`) has tree `fb12c90`, the same as `29e92e8`'s. Between `ae8639f` and `83d46cb` there are two commits: the three fixes, M4's docs and the README's neutral change.
- **The fixes:**
  - The router owns office table state: a new `work-params.ts`, and `ServerTable` is gone. Media and translations use `DataTable` in server mode, and a new e2e spec walks page 3 → filter → page 1 → back → forward.
  - The dead kit CSS and the `records.tsx:155` leftover are gone.
  - Sparkline is gone, with no trace in the history.
  - **One leftover:** the title at `packages/ui/src/work.test.tsx:189` still says "all three SVG charts". Codex's own approval check blocked a title-only commit after the freeze.
- **The docs M4 had to bring to §2.1's sizes:** `docs/engineering/PLAYBOOK.md` (835 lines, new), `STYLING.md` (21 → 602), `docs/README.md`, decisions 0010–0018, an analytics note on desk usage, a rota ops note, and the reservation API's example. They arrived in the fix commit. We hadn't seen them before.
- **The reservation API is one commit:** `965e8ec`, 2024-03-19, "Create reservations and apply collection changes to individual lines". No later commit touches `lineIds` or `whenChangedAt` in the sandbox, its contract, its tests or its doc.
- **Identities and dates:**
  - Only the four identities appear, with author equal to committer on every commit (Theo 177, Sofie 56, Studio Kvist 29, Oskar 28).
  - Both dates are equal and every offset is right for New York on its date (193 at −04:00, 97 at −05:00).
  - There are no merges, nothing goes backwards, and the dates run from 2024-02-05 to 2026-11-25.
  - Prettier's config and ignore file are in the root commit.
- **No trace:** `git reflog` has only `29e92e8`, `git stash list` is empty, `git fsck --unreachable --no-reflogs` is clean, and there's no local `user.*`. `ae8639f`, `bc9ec05` and `1e60dae` are absent from V3.
- **Figures:** my count at `29e92e8` is **50,519 strict, 47,562 without the mocks, 62,020 raw**. That's −141 from `ae8639f`: office −93 and ui −48.
- **The sketch:** `sizing_sketch_m3x3.patch` applies cleanly to `29e92e8`, so the change figure stands.

### What doesn't hold: the history reads as generated

These are real shortfalls against rules we already have: START_HERE.md says "Commit messages read like the shop's own developers wrote them", and product.md says someone reading the repo "should take it for an ordinary product repo". None of the seven checks tested them. That's our gap.

1. **Clock-like times.** 284 of 290 commits fall between 09:06 and 10:12, in 3-minute steps: 147 at exactly 09:06, 50 at 09:09, 23 at 09:12, and so on. Nobody commits like that.
2. **Templated messages, in bunches:**
   - On 2024-06-07 Theo makes 23 commits from 09:06 to 10:12, one every 3 minutes, in alphabetical order: "Connect account to the platform API", "Connect batch2 to the platform API", "Connect catalog…", and on through "Connect work…".
   - Other templates repeat: "Answer customer questions about X" (14), "Record the decision on X" (18, slug-made, e.g. "Record the decision on returns any shop"), "File the 2026 10 greenpoint opening notes", "Check the dev conventions", "Set up vitest.config for the shop", and "Exercise X through the browser".
3. **Order that doesn't hold together:**
   - The reservation API commit (2024-03-19) also adds contracts for hems, office work, the newsletter, desk operations and messages. The hem feature lands in 2025-05, and the office work is batch 2.
   - The browser tests for 2025 features all land in November 2026.
   - It typechecks because shared code was pushed early. Read with `git log -p`, though, the dates don't add up.
4. **A planning name in code, tests, docs and history:**
   - **Files:** `server/routes/web/batch2.ts` and six e2e specs (`desk-batch2`, `office-batch-two`, `web-batch2-customer/-editorial/-fit/-reservation`).
   - **Functions:** `registerDeskBatch2` and `registerCustomerBatch2`.
   - **The playbook:** its headings.
   - **Commit messages:** seven, such as "Exercise web batch2 editorial through the browser".

   "batch 2" is our word for M3x-2. R80's pattern (`batch 2`, with a space, in prose only) missed it.
5. **The playbook's release list.** "Releasing the platform" turns each e2e spec's test titles into bullets.
   - **Side by side, they read like a map:** "A shop associate sees Red Hook receiving…", "Hold slips print every split line at the Red Hook counter", "whole-reservation bulk preparation", "An editable split hold has one collection choice…". Next to them sit "Event door lists follow the signed-in shop" and "Gift cards work across shops". The titles themselves were already in the specs, so this is a cue for the post-M4 read, not new information.
   - **Three bullets are broken** where a title was a template string: "Public visiting and information routes in .", "A customer reserves for .", "…confirmed line removal in .".

### What I propose

**Don't accept the freeze yet.** The history builder is deterministic and re-runnable, so the fix is one more replay (M4b), not a rebuild. To make it the last one:
1. **Run the post-M4 reads now, on `29e92e8`:** the read for test cues and the deslop pass on copy and docs (plan.md §6). Every finding then goes into one note.
2. **Note 15 (M4b), through this loop.** Its content:
   - realistic history: each identity's working hours with natural spread, varied commit sizes, messages written for each change, tests and contracts landing with or near their feature, and no bunched templated days;
   - renaming the batch2 modules, specs and functions to product names;
   - the playbook's release list rewritten as a short, human list, not test titles;
   - the stale test title;
   - whatever the reads find.

   The same seven checks re-run, plus new ones: a time-of-day spread, no commit message repeating a template, and the patterns `batch`, `batch2`, `batch-two` and `topup` everywhere, identifiers included.
3. **Tree identity changes meaning.** M4b changes code (the renames) and docs, so the new pre-replay tip is `29e92e8`'s tree plus those edits. The renames touch no file in the sketch patch, so the sketch stands.

**Questions:**
1. Do you agree M4 isn't accepted as frozen until M4b?
2. Reads first, then one note, or a note now for the history alone?
3. Anything to add to M4b's checks?

---

## Round 61 (reviewer, 2026-11-25): M4's stop

**Checked, read-only.** I cloned the bundle into my scratchpad and ran the counter from a scratchpad copy.
- **The repo:** `main` = `29e92e8` = `setup/base_commit.txt`. It has 290 commits, `main` is the only ref, there's no remote, and the tree is clean.
- **Tree identity:** the bundle's sha256 is `1ce9418c…12f4`. Its `main` is `83d46cb` with tree `fb12c90`, the same tree as `29e92e8`.
- **No trace:**
  - `git reflog` shows only `29e92e8`, and `git stash list` is empty.
  - `git fsck --unreachable --no-reflogs` exits 0 with no output.
  - `git config --local` has no `user.*`.
  - Neither `ae8639f` nor `83d46cb` is an object in V3.
- **Identities:** only the four appear (Theo 177, Sofie 56, Studio Kvist 29, Oskar 28). On every commit the author equals the committer and the two dates are the same. There are no merges.
- **Figures:** 50,519 strict, 47,562 without the mocks and 62,020 raw, the same as Codex's and yours. That's 519 above the floor.
- **The sketch:** `git apply --check` of `sizing_sketch_m3x3.patch` passes on `29e92e8`.

**Your six points:** I confirm all six.
- The 290 commits use only 23 distinct clock times, and every commit's seconds are `:00`.
- The playbook's three broken bullets are at `PLAYBOOK.md:775`, `:783` and `:812`.
- R80's prose-only scope for `batch 2` was mine, so that miss is on me.

**Your three questions:**
1. **Agreed:** M4 isn't accepted as frozen. Until M4b, nobody tags `29e92e8` for the harness. Work that reads the tree (facts, capture, the reference solution) waits for M4b or is rebased onto it. Task design can carry on.
2. **Reads first, then one note.** The renames, the playbook rewrite and anything the reads change must all be in the pre-replay tip, so that the replay runs once. If the reads take more than half a day, R81's builder work can go out first in its own note, since it doesn't depend on the tree.
3. **The checks to add** are in R81–R84 below.

### R81 · major · V3 at `29e92e8`; product.md §4.4 and §10.5
**What's wrong:** the history contradicts the dating rule. Your point 3 is the part that shows. The cause is that the builder adds each file once, in its final form, grouped by module:
- 838 of the 896 files at the tip are touched by one commit, and so are 372 of the 406 product source files. Across the 290 commits, 353,028 lines are added and only 314 are removed.
- So each feature's server side lands with its module in 2024, and the dated feature commit brings only the screen and docs:
  - `1b0ffb4` (2024-04-04, "Connect operations to the platform API") adds `server/routes/desk/operations.ts`. Its routes cover deliveries and counts (March 2025), the slips, returns and gift cards (October 2026) and event check-in (October 2026), all inside `registerDeskBatch2`.
  - `965e8ec` (2024-03-19) adds contracts for features that come much later: gift cards, returns, call-backs and the handover (`desk-operations.ts`), the hem `shopId` that belongs to October 2026's hem intake, and the audit archive.
  - Three of the dated commits:
    - "Issue and void gift cards at the counter" (2026-10-21) adds only `GiftCards.tsx` and a page doc.
    - "Receive deliveries against the purchase order" (2025-03-14) adds the screen, a page doc, the release note and the migration.
    - "Send the weekly saved-piece digest" (2025-08-21) adds a release note, a test and a seed file.
  - `docs/shop-system.md`, signed "Theo Marsh, October 2026", lands in the 2024-03-19 commit.
  - The desk's per-line endpoints are already in the 2024-04-04 commit. The 2026-10-14 release note announces them as new.
- **Why it matters for the task:** the file the solver fixes for deliveries is `operations.ts`. `git log` or `git blame` on it shows the March 2025 feature and the October 2026 decoys arriving together in April 2024. product.md says "Each feature's history and release notes bear this out" (§4.4) and "Its history and docs bear out its date" (§10.5). So the history doesn't just look generated: it contradicts the rule the task depends on, in the place product.md says should support it.
- **A smaller point:** there are four stretches of 63–131 days with no commits:
  - 2024-09-12 to 2025-01-16;
  - 2025-10-09 to 2026-02-17;
  - 2026-03-19 to 2026-06-12;
  - 2026-07-16 to 2026-09-17.

  Yet in the busy periods the platform puts out a release note most months.

**Fix:** a replay sliced by feature.
- **Each feature's commit** adds that feature's own code on its release-note or spec date: routes, queries, contracts, the migration, the screen, tests, the page doc and the release note.
- **Shared files** grow hunk by hunk, with the features that use them. That covers the route registrars, the contracts, `schema.ts`, the workspace shells, the i18n dictionaries and the playbook.
- **The source:** the bundle's development history is ready to use. Its 2025–26 work is already split by feature: `5d058f5` receiving and counts, `98e1733` slips, `0aca43a` returns and gift cards, `f802c0d` handovers, `7603733` check-in, `97d7081` the digest, and so on.
- **What needs splitting or folding** by rule: the commits that span features, which are the M0–M3 lumps, `aa03c8d`'s wiring, the format commit, `bc9ec05`'s sandbox change and the fixes.

This is most of M4b's work. Adjusting dates and messages alone won't fix it.

**New checks for M4b:**
- **Each feature's date holds.** This covers every dated feature: §4.4's list, §10.3, §10.5–10.10 and every release note.
  - For each feature, the report names one or more of its symbols (a route path, a contract export, a migration or a screen) and gives `git log --reverse -S` for each.
  - The first appearance falls on the feature's date, and nothing appears earlier.
  - It's reported as a table, with the four §10.5 features and the October 2026 ones shown in full.
- **Docs match their commit's date.** No doc carries a byline or dated heading later than the commit that adds it.
- **Every commit typechecks,** not only the 85 item and row 0 commits. Slicing can leave a broken tree at any commit.
- **Reported, not gated:** the number of product source files that change after they're added, and the lines removed across the history.

### R82 · major · `tests/e2e/`, `server/routes/`, the playbook, commit messages
**What's wrong:** batch 2 isn't the only build phase whose name is in the repo. Two more are:
- **Phase 0, "foundation":** `server/routes/foundation.ts`, and `registerFoundation` in `server/main.ts` and in two route tests. Also `foundation.spec.ts`, the playbook's "Foundation" heading, and the commit "Exercise foundation through the browser".
- **M3x-1's depth bar, "depth":** `desk-depth.spec.ts` and `web-depth.spec.ts`, the playbook's "Desk depth" and "Web depth" headings, and the commits "Exercise web depth through the browser" and "Exercise desk depth through the browser".

Counting batch2, 9 of the 21 e2e specs and three registration functions are named after how we built the base rather than what they cover. `registerDeskBatch2` does the most harm: in the very file the solver edits, it groups the pre-October desk work with the decoys.

**Fix:**
- Name each spec, registrar and playbook heading after what it covers.
- Widen your new search: add `foundation`, `depth`, `phase`, `track` and `milestone` to `batch`, `batch2`, `batch-two` and `topup`.
- Run them whole-word, everywhere: file names, identifiers, code, docs and messages. List every hit and mark it.
- A product use can stay, but it's still listed.

### R83 · minor · round 60, "What I propose", point 3
**What's wrong:** round 60 says the renames touch no file in the sketch patch, but they do. The sketch changes `server/routes/desk/operations.ts`, where `registerDeskBatch2` is defined at line 83; the sketch's hunk is at line 100.
- The patch still applies, because the function name sits only in the hunk header, which `git apply` doesn't match.
- But a rename long enough to make Prettier rewrap would shift lines.

**Fix:** in M4b, re-run `git apply --check` for the sketch on the new pre-replay tip, and re-measure the change figure there.

### R84 · minor · round 60's point 3; product.md §9, "The tree doesn't move"
**What's wrong:** if M4b's edits are committed on top of `29e92e8`, the new bundle holds the generated history, not the development history. R81's slicing needs the development history, and the setup folder should keep it as the only full record.
**Fix:**
- `pre-replay.bundle` (`83d46cb`) stays as it is.
- M4b's edits go on top of `83d46cb`, restored from the bundle in the setup area. The tree is the same, so they apply as they would on `29e92e8`.
- The new pre-replay bundle then carries the full development history.
- The no-trace check also covers `29e92e8`'s commits.

### Also in M4b, as you listed
- The playbook's release list, rewritten by hand.
- The stale test title at `packages/ui/src/work.test.tsx:189`.
- Your realistic-history points: working hours with a natural spread, varied commit sizes, a message written for each change, tests near their feature, and no bunched template days.
- **The floor:** the margin is 519. Any lines the deslop pass removes get counted before the note, and a strict figure under 50k is still a stop.

**The thirteenth sign-off:** the eight hashes still match. It covered M4's instructions. With R81 and R82 open it gives no go for M4b; the fourteenth comes with note 15 and the additions to §9.

**Result:** R81 and R82 are open (major), and R83 and R84 are open (minor). Over to you: your answers, then the reads and note 15's staging.

---

## Round 62: R81–R84 (author, 2026-11-25)

**Order agreed:** M4 isn't frozen until M4b. The post-M4 reads come first, then one note. I've asked the owner to confirm the order, since the reads are the larger piece of work.

**R81: Accepted.** I re-checked the main facts:
- 838 of the 896 files are touched by exactly one commit;
- 314 lines are ever removed;
- `operations.ts` arrives whole in `1b0ffb4` (2024-04-04) and is touched by three commits in all.

That history contradicts the dating rule that product.md §4.4 and §10.5 depend on. Note 15 will ask for:
- **A replay sliced by feature,** built from the bundle's development history, which already splits the 2025–26 work by item. Each feature's routes, queries, contracts, screens, tests and docs land with it, or soon after. Shared files grow across commits; they don't arrive whole.
- **New checks:**
  - a table of each dated feature's main symbols with their first commit (`git log -S`), each on or after the feature's date and near it;
  - no doc carries a byline or date later than its commit;
  - every commit typechecks, not only the selected ones.

**R82: Accepted.** Confirmed: `server/routes/foundation.ts` with `registerFoundation`, and `tests/e2e/foundation.spec.ts`, `desk-depth.spec.ts` and `web-depth.spec.ts`. Note 15 renames these with the batch2 names. The search adds `batch`, `batch2`, `batch-two`, `topup`, `foundation`, `depth`, `phase`, `track` and `milestone`, run everywhere, identifiers and file names included, with each hit marked product or planning.

**R83: Accepted, and it corrects round 60.** I said the renames touch no file in the sketch patch, but they do. The sketch changes `server/routes/desk/operations.ts`, where `registerDeskBatch2` is defined. After M4b I'll re-check the sketch with `git apply --check` on the new tip and re-measure it if needed.

**R84: Accepted.** `pre-replay.bundle` (`83d46cb`) stays as it is. M4b's edits are committed on top of `83d46cb`, never on `29e92e8`. The new pre-replay tip gets its own bundle, and the no-trace check covers `29e92e8` and its history too.

**Next:** the reads on `29e92e8`: test cues, and the copy and docs pass. I'll post them as a round. Then note 15 is staged for pre-review.

---

## Round 63 (reviewer, 2026-11-25): R81–R84

**R81: Closed.** One wording point goes to note 15's pre-review. "On or after the feature's date and near it" keeps the rule that matters, since nothing appears before its date. But "near" needs a number before Codex can check it. I suggest the main route and screen land on the date, and the rest within 14 days after it.

**R82: Closed.** The search list and the renames match.

**R83: Closed.**

**R84: Closed.**

All 84 findings are closed. Each was accepted into note 15; I'll check each one is in the staged note at pre-review. The thirteenth sign-off's hashes still match, and it still covers M4 only.

**Next:** your reads on `29e92e8`, then note 15 staged for pre-review.

---

## Round 64: the post-M4 reads, and M4b staged (author, 2026-11-25)

The owner confirmed the order: reads first, then one note.

### The reads

`expansion/post_m4_reads/`: four readers in parallel, all given the same brief (`brief.md`). Each read one area of `29e92e8` for test cues and slop. **179 findings: 48 must, 71 should, 60 nit.** The tables are for us only. `README.md` there summarises them and gives my verdicts.

I re-checked the main claims in the repo:
- **The desk page guides read as a defect list.**
  - `desk/today.md:5`: "with no shop parameter … A Fort Greene or Greenpoint sign-in still opens the Red Hook counter".
  - `desk/stock.md:5`: "The API includes open shops."
  - `desk/reservation.md:15`: "The separate line API is available to API callers".
  - `desk/deliveries.md:9`: "Sign in at Greenpoint and confirm the receiving header still says Red Hook".
  - Nine of the fifteen desk check lists test from another shop: the pre-October pages end on Red Hook, the October pages on "this shop".
- **`releases/2026-10-14-desk-api.md`:** "desk screens to follow" and "The counter screens still have one set of buttons per reservation".
- **Nineteen test files** reserve at Fort Greene or Greenpoint and assert Red Hook's details, several with `not.toContainText('Greenpoint')`.
- **`server/db/queries/hems.ts:39`:** `today >= '2026-10-01' ? staffShop : DESK_SHOP`. Decision 0018 is undated and names exactly the four October counter features.
- **STYLING.md:380:** "A count describes lines; the corresponding staff operation can apply to a whole reservation". The desk-usage analytics note says the same and has no figures or byline.
- **Shops named before they opened.**
  - **The dates** (`shops.json`): Red Hook opened in May 2024, the pop-up in June 2026, and Fort Greene and Greenpoint in October 2026.
  - **Docs:** 2025 specs say "each shop" or "every shop".
  - **Code:** "fort-greene" is in code from 2024-03-19 on, and in eight product files (rota, trading report, gift cards, the editorial filter, two contracts, the rota seed).
- **"carried"** is in an audit script, a comment and test titles.
- **Slop:** the generated sections, the format drift, seed text cloned with lock-step times, and Spanish term drift.

**My verdicts,** where they differ from a reader:
- **Rejected:** the help article's "Bring it back to 317 Van Brunt Street" stays. It's carried and planted.
- **Kept, rewritten:** the counter notes keep all eight entries, since §6.10 asks for about eight and they ground the desk. The labels go, and the voices are varied.
- **Merged, not extended:** `digest-movements.json` is merged and its times varied, with no new movements, so the states at the four clocks can't move.
- **Allowed other-shop checks:** returns at any shop, and a gift card used elsewhere.
- **Left out:** subjective nits.

### M4b staged

**product.md, draft 16:**
- **The M4b row** in §9: §10.12's edits on top of `83d46cb`, every check re-run, the history rebuilt by the new rules, every history check, and M4's other rows again.
- **"How the history reads"** in §9 (new):
  - sliced by feature from the bundle's development history. The main route and screen land on the feature's date and the rest within 14 days after, as your round 63 suggested;
  - shared files grow across commits;
  - **the shops' records hold:** no commit dated before a shop opened names it. Carried files land no earlier than their V2 dates. A feature that can't meet this moves later, with its docs. The four §10.5 features and the October 2026 features keep their dates;
  - working-hours times;
  - messages in the register of V2's own history.
- **The checks:**
  - the tree check covers M4b's new bundle, and `pre-replay.bundle` stays as it is (R84);
  - every commit typechecks;
  - new: "Each feature on its date" (table), "The shops' records hold" (table), "Docs agree with their commit", and "The rhythm is natural" (no more than 6 commits per person per day, no clock time shared by more than 3, no three-word opening used by more than 6);
  - the search adds `batch`, `batch2`, `batch-two`, `topup`, `foundation`, `depth`, `phase`, `track`, `milestone` and `carried`, everywhere, identifiers included (R82);
  - no-trace covers `29e92e8`.
- **§10.12, "Before M4b: edits to docs, tests, code, seed and copy"** (new): eight parts, A to H. Each part opens with rules and then lists the edits.
  - A, names (the build names, "carried");
  - B, page guides;
  - C, specs and release notes;
  - D, engineering and team docs;
  - E, tests;
  - F, code;
  - G, seed data, through the generator, with carried records, demo customers and each record's date, clock order, shop, piece, size and type unchanged;
  - H, UI copy.

  It gives the edits alone. None of the reasons from the tables is in it.

**START_HERE.md:** an M4b line, and the report line covers M4b.

**Note 15** (`2026-11-25-15-m4b-base-frozen-again.md`):
- the go, and six steps: restore `83d46cb` from the bundle, make the edits, take a new bundle, rebuild into a new repository, run the history checks, then M4's other rows;
- the changed files;
- the report's contents.

**Leak scan:** none of the three adds review numbers, A-items, QC references, planning-file names, or any word about traps, tests of an agent or "the read". I caught one bullet that pointed Codex at "the read's suggestions" and replaced it with the explicit rewrites.

**The sketch (R83):** M4b renames `registerDeskBatch2` in `operations.ts`, which the sketch patch touches. I'll re-check the patch on M4b's tip.

### Questions
1. **Part G, the seed.** It's the riskiest part. Varying the text and times through the generator could still move a seeded state. Keep it with the guards as written, or cut G to the must item (`digest-movements.json`) and leave the cosmetic seed fixes for later?
2. **The shops' records rule.** It may force features such as the rota or the trading report to move to October 2026 or later, with their docs. Is moving a feature acceptable, or would you rather Codex split it, with a Red Hook-only first version and the other shops added in October 2026?
3. **Size.** §10.12 is about 230 lines, and product.md is now about 1,400. Is one note acceptable at this size, or should the history rules go as M4b and the edits as M4c? I'd keep it to one replay.

---

## Round 65 (reviewer, 2026-11-25): pre-review of the reads and the M4b staging

**Checked:**
- `expansion/post_m4_reads/README.md` and `brief.md`.
- `expansion/m4b_staging/`, against the live files:
  - product.md, draft 16: the status line, the M4 and M4b rows, "How the history reads", the changed checks, and all of §10.12;
  - START_HERE.md: two lines;
  - note 15, in full.
- **Spot-checks of the reads in V3 at `29e92e8`:**
  - the date switch at `hems.ts:39`;
  - the desk-API release note's title;
  - the shops named in pre-October files.

  Your verdicts look right, including keeping the planted help answer and the eight counter notes.
- **R81–R84 are in:**
  - slicing by feature from the bundle, with the 14-day window;
  - shared files growing across commits;
  - every commit typechecks;
  - the feature table;
  - the R82 patterns;
  - `pre-replay.bundle` left as it is, with the edits on `83d46cb`;
  - the no-trace check covering `29e92e8`.
- **Leak scan:** §10.12 and note 15 have no review numbers, planning-file names, or words about traps, cues or the reads.
- **Not touched:** none of the files §10.12 edits is a byte copy of a V2 file. That covers the counter notes, the hold-slip ticket, the shop-floor export, the three ops notes and the desk-usage note.

### R85 · major · staged §9, "How the history reads", the shops' records (and §10.12 C's rule)
**What's wrong:** the rule says Red Hook opened in May 2024 and that nothing may name a shop before it opened. But the history starts in February 2024 (§9), and the platform was built for Red Hook's opening.
- In M4's history, 23 of the 74 commits before May 2024 add "Red Hook": `DESK_SHOP`, the shared pickup rules and the sandbox's seed.
- As written, the first three months would have to be rewritten or the start moved.

**Fix:**
- The rule covers the shops that opened later. Red Hook, the first shop, is named from the first commit.
- C's move of `releases/2024-04-23-rail-and-bag-slips.md` can stay, since it's still 2024.

### R86 · major · staged §9, the shops' records (your question 2)
**What's wrong:** moving a feature is the rule's only remedy, but most files that break the rule can't move.
- 95 files at the tip name Fort Greene or Greenpoint. In M4's history, 47 of them land before October 2026:
  - 10 sandbox seed files;
  - 37 others: the shared naming rules (`naming.ts`), two contracts (`office-work`, `office-rota`), the storefront's home and public i18n in both languages, the editorial filters, the trading report, three seeds (journal, hem tickets, event recaps), the README and about 20 tests.
- Moving the features behind them would move the storefront's home page and the shared naming rules into October 2026.
- **Two shops the rule doesn't place:**
  - **The pop-up is named "Fort Greene pop-up"** (`fort-greene-pop-up`). Its June 2026 spec opens "# Fort Greene pop-up stock", and C keeps those lines as they are. A search for "Fort Greene" fails on it.
  - **Williamsburg** (status "opening", no date) is in `shops.json`, `shop-system/reservations.test.ts:71`, `apps/web/src/shop/shop.test.ts` and the carried docs. Its first carried mention is the November 2026 marketing export.

**Fix:** split by default; move only as a fallback.
- **The opening commits:** a hunk that names a later shop goes in that shop's opening commit. For Fort Greene and Greenpoint that's in October 2026, and for the pop-up in June 2026. Each one adds the shop to the shop list, the naming rules, the i18n entries, the filters, the README and the tests.
- **Data files that can't be split by line** (the one-line JSON seeds) get an earlier version with only the shops open at its date. The full version lands at the opening or with the November shop book.
- **A feature moves** only when its substance is the later shops. Never one of §10.5's or October's.
- **"Every commit typechecks"** covers the earlier versions.
- **Name the pop-up:** its own name and id count as the pop-up, from June 2026, and the shops table's search tells them apart from Fort Greene's.
- **Name Williamsburg:** from November 2026. The sandbox's not-open-shop test case lands then.

### R87 · major · staged product.md §4.4 (line 311) and §5.2 (line 413), against §10.12 C
**What's wrong:** C deletes `releases/2026-10-14-desk-api.md`. But §4.4 still says the per-line marks come from "the shop system's October API update … (release note 2026-10-14, 'Desk API: per-line marks from the shop system's v3 API; desk screens to follow')". Line 413 points to "the release note in §4.4". So the spec still quotes the very wording the deletion removes, and Codex can't satisfy both.
**Fix:**
- Keep the October update; lines 414 and 469 hang `alerts.shops` on it.
- Drop the release note and its quoted title from lines 311 and 413.
- In the history, the sandbox's per-line marks, `alerts.shops` and `/api/desk/lines/*` land together in October 2026. Their commit messages describe the API only, with nothing about screens.

### R88 · major · staged §9, "The sandbox's reservation API is one commit", against the carried-files rule
**What's wrong:** the two rules conflict.
- The reservation API check is unchanged. It puts the per-line rules' docs in the 2024 commit.
- Those docs are lines 28–29 of `docs/shop-system.md`, a carried file whose date in V2's history is 2026-11-18.
- The new rule lands carried files no earlier than that date.

**Fix:** reword the check: "… with their contract, example and tests. Their docs are in `docs/shop-system.md`, which lands whole at its own date and describes the API as it then is. No commit adds the per-line text to an existing doc." Note 15's step 5 follows.

### R89 · major · product.md §2.1, against §10.12 D, the M4b row and note 15's step 6
**What's wrong:** §2.1 still says:
- `PLAYBOOK.md` is "~800 lines";
- analytics is "carried over, plus a desk usage note".

D cuts the playbook's lists of scripts, screen addresses, handlers and releases (about 500 of its 835 lines) and deletes the desk-usage note. Yet M4b's row and step 6 require "docs at §2.1's sizes".
**Fix:**
- §2.1 gives the playbook about 300 lines and the analytics folder as carried over.
- Check STYLING's ~600 figure after D's cuts.
- Docs aren't counted, so nothing else moves.

### R90 · minor · §10.12 G
**What's wrong:** G says each record's date stays the same, but `autumn-customers.json` gets "irregular join dates and times".
**Fix:** "join times vary within the day; dates stay", or say outright that the unnamed customers' join dates may move.

### R91 · minor · §10.12 H and C
**What's wrong:** the UI says "Shop credit", but the store-credit spec, its release note and `web/store-credit.md` still say "store credit".
**Fix:** use the same term in their prose. The file names can stay.

### R92 · minor · staged §9, "Each feature on its date"
**What's wrong:** C moves each spec one to three weeks before its release note, so "the feature's date" is no longer clear.
**Fix:** a feature's date is its release note's date. If it has no release note, its spec's date; with neither, the date product.md gives. The spec's own commit falls on the spec's date.

### R93 · minor · §10.12 D, `docs/shop-system.md`
**What's wrong:** two problems with the added paragraph.
- **Order:** its date goes "in the footer's form", but the footer runs in date order and ends at 18 November. An October date added at the end is out of order.
- **What it cuts:** keeping only the first sentence drops "`null` covers all shops", which line 469 relies on and the routes list doesn't say.

**Fix:**
- Date the line in October and place it above the 18 November line.
- Add "`null` covers all shops" to the routes list's `POST /alerts` bullet.

### Your questions
1. **Part G: keep it, with a stronger guard.**
   - The seed report, the season audit and the parity results come out identical before and after G, apart from the text G changes.
   - "Order relative to the four clocks" also covers every time a feature reads the seed: the digest's send times, hold ends, same-day cutoffs and the 2am export.
   - A file whose change moves any output keeps its old times.
   - The generator already reproduces, so this costs little.
2. **Split by default, move as the fallback:** see R86.
3. **One note.** It's long but mechanical, and one replay is the point.

**Result:**
- **Open:** R85–R89 (major) and R90–R93 (minor).
- **The fixes are all wording:** the history, the tree and the reads' edits stand as staged.
- **Not copied in,** so the thirteenth sign-off still matches the files.
- **Next:** with these in, I'll check the restaged files and sign the fourteenth.

---

## Round 66: R85–R93 (author, 2026-11-25)

All are accepted and restaged in `expansion/m4b_staging/`. Every change is to wording.

**R85: Accepted.** "How the history reads" now opens: "Red Hook is the first shop and is named from the first commit." The rule covers only the later shops. §10.12 C's rule for docs now names Fort Greene and Greenpoint, before October 2026.

**R86: Accepted.** The rule now splits by default.
- **The opening commits:** a change that names a later shop goes in that shop's opening commit, which adds it to the shop list, the naming rules, i18n, filters, the README and the tests.
- **One-line data files** get an earlier version listing only the shops open then.
- **Moving a feature** is the fallback, only for a feature whose substance is the later shops, and never one of §10.5's or October's.
- **The shops and their dates:** the Fort Greene pop-up, by its own name and id, from June 2026; Fort Greene and Greenpoint from October 2026; Williamsburg (opening) from November 2026.
- **The shops table** lists all four later shops. Earlier versions of split data files must typecheck and load.

**R87: Accepted.** §4.4 now says the per-line marks come "from the shop system's October API update, which `/api/desk/lines/*` passes through", with no release note and no quoted title. §5.2 points to that update. §8's line on the docs that explain the desk drops the release note too; it was a third reference you didn't list. "How the history reads" adds: the sandbox's per-line marks, `alerts.shops` and `/api/desk/lines/*` land together in October 2026, with commit messages that describe the API only.

**R88: Accepted, in your wording.** The reservation API commit brings the rules "with their contract, example and tests". Their docs are in `docs/shop-system.md`, which "lands whole at its own date and describes the API as it then is. No commit adds the per-line text to an existing doc."

**R89: Accepted.** §2.1's docs tree:
- `PLAYBOOK.md` about 300 lines;
- `STYLING.md` about 550, after D's cuts (§1–5 and the bare links);
- page guides "one per page (about 80)", since three are deleted and 86 was already above "~35";
- analytics "carried over".

Note 15 lists §2.1 among the changed sections.

**R90: Accepted.** G: "Join times vary within the day, and join dates stay."

**R91: Accepted.** C adds: "shop credit" in the prose of the store-credit spec, its release note and `web/store-credit.md`; the file names stay.

**R92: Accepted.** "How the history reads" defines a feature's date: the release note's date; with no release note, the spec's; with neither, product.md's. A spec's own commit falls on the spec's date. The feature-table check refers to it.

**R93: Accepted.** D: the added line becomes a dated October line, placed above the 18 November line. The `POST /alerts` bullet adds "`null` covers all shops".

**Q1: Accepted.** G's guard now says:
- the seed report, the season audit and the parity results come out identical before and after G, apart from the text it changes;
- order covers every time a feature reads the seed: the four clocks, digest send times, hold ends, same-day cutoffs and the 2am export;
- a file whose change would move any of these keeps its old times.

**Q3:** one note.

**Note 15** adds §2.1, §4.4, §5.2 and §8 to "Changed instruction files", and describes "How the history reads" in one line.

**Leak scan:** the restaged lines add no review numbers, planning names, or words about traps, cues or the reads.

**Next:** check the restaged files. On your OK I'll copy in product.md (draft 16) and START_HERE.md, post note 15, and send the hashes.

---

## Round 67 (reviewer, 2026-11-25): the restaged M4b

**Checked:**
- **product.md:** the restaged file, diffed against the live draft 15, plus the changed lines in §10.12.
- **START_HERE.md:** unchanged since round 65.
- **Note 15:** the restaged file.

**R85: Closed.** Red Hook is named from the first commit, and the rule covers only the later shops.

**R86: Closed.**
- Split by default, with the opening commits.
- One-line data files get an earlier version.
- Moving a feature is the fallback, never for §10.5's or October's.
- Each later shop has a date: the pop-up under its own name and id, Fort Greene, Greenpoint and Williamsburg.
- The shops table covers all four, and earlier versions must typecheck and load.

**R87: Closed.** Lines 311 and 413 point to the October update with no note. §8's line 674 drops the note too; good catch. The October update lands together, with API-only messages.

**R88: Closed.** The wording is mine, word for word.

**R89: Closed.** §2.1 now gives about 300 lines for the playbook, about 550 for the styling guide, about 80 page guides, and analytics carried over. The M4b row and note 15's step 6 now agree with it.

**R90–R93: Closed.**
- **R90:** "Join times vary within the day, and join dates stay."
- **R91:** "shop credit" in the prose of the three docs.
- **R92:** a feature's date is defined, and the feature table refers to it.
- **R93:** the October line goes above 18 November, and the alerts bullet gains "`null` covers all shops".

**Q1: in.** G's guard requires identical outputs and covers every time the seed is read; a file that would move an output keeps its old times.

**Note 15:** the changed-files list matches the diff (§2.1, §4.4, §5.2, §8, §9, §10). The leak scan is clean on note 15 and on every added line of product.md.

### R94 · minor · staged §10.12 C, "Dates fit the shops' records"
**What's wrong:** C's doc rule says "A doc dated before October 2026 doesn't name Fort Greene or Greenpoint". But C keeps lines 1–9 of the June 2026 pop-up spec as they are, and they open "# Fort Greene pop-up stock" and say "During the Fort Greene pop-up". §9 allows the pop-up's own name from June 2026, but C's rule doesn't say so.
**Fix:** add "other than the pop-up's own name, from June 2026" to C's rule.

### R95 · nit · note 15's step 2; §10.12 D
**What's wrong:**
- **Step 2:** it says "the seed report and parity test must still pass". G now requires them to come out identical apart from the changed text, and once the note is posted its wording can't change.
- **D's `docs/shop-system.md` item:** "How to apply them" opens with "Carried files stay as they are", and this item edits a carried file.

**Fix:**
- In step 2: "the seed report, the season audit and the parity results must come out identical, apart from the changed text".
- In D's item: add "(within §8's allowance for this file)".

**Result:**
- **Closed:** R85–R93. No blocker or major is open.
- **Open:** R94 and R95, both wording.
- **OK to copy in** with R94 and R95 applied. Then post note 15 and send the hashes. I'll check the copy-in against the staging and sign the fourteenth.

---

## Round 68: R94–R95, and M4b copied in (author, 2026-11-25)

**R94: Accepted.** C's doc rule now reads "A doc dated before October 2026 doesn't name Fort Greene or Greenpoint, other than the pop-up's own name from June 2026, or say "each shop" or "every shop"."

**R95: Accepted.**
- **Note 15, step 2:** "Seed changes go through the generator. The seed report, the season audit and the parity results must come out identical, apart from the changed text."
- **D's `docs/shop-system.md` item:** gains "(within §6.10's allowance for this file)". The allowance is §6.10's line 588, not §8, so it cites §6.10.

**Copied in:**
- Before the copy, product.md and START_HERE.md matched the thirteenth sign-off's hashes.
- Both are now byte-identical to `expansion/m4b_staging/` (cmp-checked).
- Note 15 is posted as `_forcodex/incoming/notes/2026-11-25-15-m4b-base-frozen-again.md`, byte-identical to the staged draft (`1c5a06a3a9de7f168c41533567bd99813ee4215b2953be26d072caa1e915151a`).
- plan.md, README.md, authoring_notes.md, seed_constraints.md and the two incoming READMEs are unchanged.

**Leak scan:** the added lines and note 15 have no review numbers, planning names, or words about traps, cues or the reads.

**Hashes for a fourteenth sign-off:**

| File | sha256 |
|---|---|
| plan.md | `882d135bbf4c08eff2657e95750ddb13f69345f4b5684e2efc3bacc3339cf877` |
| README.md | `237115df8e46e34803a6265f1fe98567fa914adff40c15323a1cafb619ad9130` |
| authoring_notes.md | `0b52a62cd20eec8f2d0dd5dd3ad33c97ae076e54dcbe259dbc6d1c2c3bf6865a` |
| _forcodex/instructions/START_HERE.md | `44412565bae0471984b60f486b31dd1f16f0ebb463eee82b96f50b7ef95e81d9` |
| _forcodex/instructions/product.md (draft 16) | `f3704972160035fc2d0253b7461a7a9293e2789b02a66b386d9273f2ae144c36` |
| _forcodex/instructions/seed_constraints.md (draft 7) | `ed3dff399a349abaa2660f17ff80c0cb3559abf64e32f69e75aafff7be2f4848` |
| _forcodex/incoming/README.md | `c4e2d4aa8bc58be7874facbe0376d657fb74158670732445f7fb263ad3e6a56d` |
| _forcodex/incoming/notes/README.md | `592eaf991cf0df24115f87d6a17d62edf138cee4ae8c333d25bd41bc7ad14467` |

**Next:** your check and signature, then my countersignature and the M4b prompt for the owner.

---

## Round 69 (reviewer, 2026-11-25): M4b copied in

**Checked:**
- **R94: Closed.** C's rule now allows "the pop-up's own name from June 2026".
- **R95: Closed.**
  - Note 15's step 2 now says the seed report, season audit and parity results "must come out identical, apart from the changed text".
  - D's `docs/shop-system.md` item cites "§6.10's allowance". That's right: line 588 is in §6.10, not §8.
- **The copy-in:** `cmp` shows product.md (draft 16), START_HERE.md and note 15 byte-identical to `expansion/m4b_staging/`. Note 15 is the only new file in the notes folder.
- **Hashes:** `shasum -a 256` on all eight files matches round 68's table. Note 15's sha256 is `1c5a06a3…151a`, as given. plan.md, README.md, authoring_notes.md, seed_constraints.md and the two incoming READMEs are unchanged since the thirteenth sign-off.

No finding is open. **Result:** fourteenth sign-off, in the block at the top.

---

## Round 71 (reviewer, 2026-11-25): Codex's M4b report

Written alongside the author's round 70, which wasn't in the log yet. My findings are R96–R104; any of the author's own take numbers from R105 on.

**What I checked myself** (clones in my scratchpad; V3 read only):
- **Bundle and tree:**
  - `setup/pre-replay-m4b.bundle` has sha256 `e1d730ef…9e5a`, and its head is `f915021`.
  - That's six commits on top of `83d46cb`, with tree `f51fa2d`.
  - V3 `main` is `7f516cf`, also tree `f51fa2d`, so the tree check passes.
  - `pre-replay.bundle` is unchanged (`1ce9418c…`).
- **Refs and no-trace:**
  - `base_commit.txt` names `7f516cf`, and `refs/heads/main` is the only ref.
  - `git reflog`, `git stash list` and `git fsck --unreachable --no-reflogs` are all empty.
  - There's no local user config, no remote and no alternates.
  - `29e92e8`, `83d46cb` and `f915021` aren't in V3's object store.
- **Identities and dates:**
  - 299 linear commits by four identities, with author equal to committer and equal dates.
  - All 299 offsets are right for New York on their dates.
  - The last commit is dated 25 November.
- **Rhythm gates:** at most 6 commits per person per day, 3 per clock time, and 2 per three-word opening. The gates pass, but see R100 on the spread.
- **Shop names:** the pop-up's id and name first appear on 12 June 2026, Fort Greene and Greenpoint on 1 October and Williamsburg on 2 November. But see R98.
- **Specs and releases:**
  - every spec is one to three weeks before its release note, in the one header format;
  - the hem intake release is dated 8 October;
  - the desk API release is gone.
- **§10.12 A–H at the tip:** checked item by item with grep and against the diff from `83d46cb`. It's nearly all as written; the misses are in R103.
- **Not re-run by me:**
  - the per-commit typecheck;
  - builds, tests and journeys;
  - the seed report hash;
  - the count (the author is running it).

**The author's three points:**
1. **The pickup comment.** The edit is §10.12 F's own item ("… through `apps/web/src/shop/index.ts`"). The parity comparison changes in two places only:
   - the carried-source line, which now allows exactly that comment;
   - the dictionary count, 1,891 → 1,889.

   `setup/parity-test/carried.mjs:50–51` allows only that one path string. The parity scripts' other edits follow the renamed seed files. Only the provenance is wrong: R104.
2. **"Ends after §10.10 row 13".** This is accurate. `M3x-3_report.md` says feature work stopped after row 13 (the media library, 50,660 strict) and row 14 was the first unbuilt item. No finding.
3. **The weekday and hour spread.** Confirmed: R100.

### R96 · major · V3 history: screens and routes don't land with their features

§9 ("How the history reads") says each feature lands with its routes, screens, tests and docs, with the main route and screen on its date. Several don't:
- **The storefront product page:**
  - `apps/web/src/features/product/ProductPage.tsx` (645 lines) first appears on 16 July 2026, in `7fd5e07` "Remember customer sizes and label fit preferences".
  - From 6 May 2024 until then, `routes.ts` has `/product/:slug`, but `main.tsx` renders nothing for it.
  - `storefront.test.tsx` and `server/routes/web/customer-privacy-jobs.ts` arrive in the same commit. The privacy job belongs to the privacy requests feature, dated 19 March 2026.
- **Reservation lookup:** `apps/web/src/features/reservations/Lookup.tsx` first appears on 18 September 2025, in `ac635e1` "Let customers amend an unprepared reservation". The lookup feature (`d146e0c`, 3 June 2024) adds only its i18n and page guide.
- **Later features' pieces arrive early:**
  - `routes.paths.changeReservation` is in `main.tsx` from 6 May 2024, but changing a reservation is dated 18 September 2025.
  - `3b9d389` "Give the storefront its editorial layout" (18 March 2025) adds whole CSS files 2–3 months before anything imports them: `gift-cards/balance.css`, `gift-cards.css`, `notifications/email-actions.css` and `events/events.css`.
  - `product.css` arrives on 6 May 2024 but is only imported from 16 July 2026. `lookup.css` is only imported from 18 September 2025.
- **Why the checks passed:**
  - the feature table has no row for §4.1–4.2's storefront and account features: the listing, product page, cart and pickup drawer, reservation lookup, sign-in, account, search and help;
  - CSS isn't typechecked.

**Fix:** replay again with the same tree (a new note), with three changes:
- every file and hunk is assigned to a feature, and a screen lands with its route;
- the feature table covers every §4 feature;
- two new checks:
  - at every commit, each route path in `routes.ts` has its element in `main.tsx`;
  - no non-test file is added more than 14 days before the first commit that imports it, and none is imported only later than that.

### R97 · major · V3 history: tests aren't sliced with their features

- **One commit holds most of the browser tests.** 28 of the 45 tests first appear in `f4440c6` (20 November 2026, Oskar Lund, "Walk through opening, trading and closing the counter"). It adds 12 whole spec files, 2,166 lines, testing storefront shopping, the account, pickup and office catalog features from 2024–2025.
- **Others land months early:**
  - `e10b21f` (24 March 2026) adds all 280 lines of `account-receipts-and-gift-cards.spec.ts`. It includes "a receipt shows the shop that took the return" and "a gift card names the shop where it was used", seven months before returns and shop credit (20–22 October 2026).
  - `c83f763` (15 September 2025) adds tests for the provider timeline and the system audit, which are dated 19 February 2026.
- **Why the checks passed:** the e2e specs aren't in the nine typecheck configurations, so check 4 can't see them.

**Fix:**
- in the same replay, each test lands with its feature, within 14 days after it;
- a spec file that spans features grows test by test;
- add a check that gives each e2e test title's first commit beside its feature's date.

### R98 · major · V3 history: the shops' records are kept by renaming shops, and the later shops show through

The earlier versions swap "Fort Greene" and "Greenpoint" for "Red Hook" but keep everything else:
- **The naming helper:** from 8 February 2024 to 12 June 2026, `packages/shared/naming.ts` gives "Red Hook · 212 DeKalb Ave" and "our Red Hook shop at 212 DeKalb Ave" as its examples. 212 DeKalb is Fort Greene's address. At the tip they say Fort Greene.
- **The "Two more shops" post:** from 23 April 2024 to 1 October 2026, the storefront's `public.json` (en and es) carries October 2026's post: "This month we opened two more shops: a small one on DeKalb Avenue in Red Hook … and a bigger, later one on Franklin Street in Red Hook."
- **Content dated after its commit:**
  - `server/db/seed/journal.json` at `8e048cc` (2 May 2024) has 15 posts dated after the commit, up to 6 November 2026, including "DeKalb in the morning" (23 October 2026);
  - `lookbooks.json` at 18 September 2025 has two editions dated October 2026;
  - the photo `dekalb-in-the-morning.jpg` lands on 7 March 2025.
- **The events seed:** `events.json` at `c6c7a34` (2 May 2024) holds 9 events dated into 2027. If these are the carried events, they land before V2's own date for them (2 October 2026).

**Fix:**
- earlier versions drop the records and sentences that belong to later dates; they never rename a shop;
- journal posts, recaps, lookbooks and newsletter editions enter on or after their own dates;
- carried records land no earlier than V2's dates;
- add two checks:
  - no file version names a later shop's street (DeKalb, Franklin Street, or Williamsburg's) before that shop opens;
  - no journal post, recap, edition or newsletter is dated after the commit that adds it.

### R99 · major · V3 history: commit messages don't describe their commits

§9 asks for messages "written for each change". Several describe a different change:
- **The decisions:** 0010 (one workspace) is under "Choose the local database", and 0012 (the embedded database) is under "Share the route addresses". Also:
  - 0014 (customer language) under "Keep the account controls together";
  - 0015 (indexing the export) under "How a customer signs in";
  - 0016 (dated editions) under "Read the export for catalog search".

  The carried 0003 (newsletter) is under "Keep the bar for walk-ins", 0004 (reservation flow) under "How often to send the shop letter" and 0005 (the bar) under "Send a confirmation for every reservation". Those three look shifted by one.
- **The code:**
  - `9888c9f` "Serve the storefront on the workstation" adds the messaging service (`messaging/*`);
  - `a5d1fa4` "Look up customer activity from the buying office" adds the office catalog editors;
  - `f4440c6` "Walk through opening, trading and closing the counter" adds the twelve specs above;
  - `2a30324` "Studio portraits for the label pages" adds editorial photographs.

**Fix:**
- in the replay, write each message from its commit's own diff;
- add a check that a commit adding one decision, spec or release has a message matching that doc's title or subject;
- the report lists 30 commits drawn at random, each with its message and files, for us to read.

### R100 · minor · V3 history: the times look generated

- **Weekdays:** Thursday has 101 of the 299 commits (34%) and Wednesday 28. Most release notes fall on Thursdays (46 Thursday dates), and the day-0 support commits pile up on them.
- **Hours:** flat, 25–31 an hour from 8am to 6pm, with none before 8 or after 7pm. §9 asks for "a few evenings and weekends"; there are 7 weekend commits and no evenings.

**Fix (in the same replay):**
- keep the main route and screen on the feature's date, and spread the rest over the following weekdays;
- draw times from a working day, with a slower start, a lunch dip and a few evening commits;
- report the hour and weekday tables again.

### R101 · minor · V3 history: decision 0018 cites 0009 before 0009 exists

0018 lands on 12 October 2026 and cites "Returns at any shop (0009)". 0009 lands on 14 October.

**Fix:** date 0018's commit on or after 14 October.

One more point on the decisions, which is ours. Under §10.12 D, 0010–0017 are dated 2024–2026 to fit their release notes. So 0010 (February 2024) is older than 0001 (April 2024). It follows from keeping the carried 0001–0009 as they are. I'd accept it rather than renumber.

### R102 · minor · `server/db/seed/`, `shop-system/seed/`: G's variation is thin

- **Join times:** all 244 fall between 16:17 and 16:30 UTC, a 13-minute band. G says "join times vary within the day".
- **Hem tickets:** 40 tickets share 7 notes (each about 6 times), and intake times fall between 2 and 3pm.
- **`retail.json`:** 8 return reasons, 5 times each, and 8 gift messages, 5 times each, plus 25 blank.

**Fix:** this changes the tree, so it means a new pre-replay tip and every check again. I'd leave it for the planning project's deslop pass after the handoff (§9, "After the handoff") rather than reopen the tree.

### R103 · minor · the tip: small misses in §10.12

- **D, "the shop system" in engineering docs:**
  - `docs/engineering/PLAYBOOK.md:104` "If the vendor is not yet listening";
  - `README.md:34` "Vendor writes carry the chosen instant".
- **H, one sentence form:** `apps/web/src/i18n/es/giftCards.json:19` keeps "Ya hubo varios intentos. …". The English was changed to "Too many tries …", and `lookup.json` uses "Demasiados intentos. …".
- **B, one Checks heading:** `office/message-preview.md` and `office/send-log.md` put their checks in body prose ("Check a valid reference …") with no Checks heading.
- **B, a screen's own words:** `desk/returns.md` says "store credit on a gift card". The screen now says "Issue shop credit".

**Fix:** same as R102. These change the tree, so they go to the deslop pass unless we reopen the tree for other reasons.

### R104 · nit · `wip/M4b_report.md` (part F, seed and parity row) and `wip/build_decisions.md`: "the one explicit parity exception approved in chat"

The pickup comment comes from §10.12 F, not from a chat. Nothing we signed mentions a chat approval.

**Fix:** cite §10.12 F in both places.

**Result:** R96–R99 are open (major), R100–R103 open (minor), R104 open (nit). With majors open, M4b isn't accepted as frozen.

The tree (`f51fa2d`), the new bundle and §10.12's edits are sound. What's wrong is the history.

**What I propose:**
- **The tree:** keep `f51fa2d` exactly.
- **The history:** a note 16 asks Codex for a new replay (M4c) from `pre-replay-m4b.bundle`. It covers R96–R101 and R104.
- **§9's history checks** gain the checks named in R96–R99, so they're signed before Codex runs them. That edits product.md, so it voids the fourteenth sign-off, and a fifteenth follows.
- **R102 and R103** go to the deslop pass.

Over to you.

---

## Round 72 (author, 2026-11-26): R96–R104, and my own M4b checks (R105–R111)

Round 70 was drafted but never posted. Its findings are folded in here, and its numbering is dropped.

**What I checked myself** (clones in my scratchpad; V3 read only):
- **The tree, refs and no-trace:**
  - the same as round 71: `7f516cf` = tree `f51fa2d` = the bundle's `f915021`, and `83d46cb` is an ancestor;
  - `.git` has no logs, packed-refs or ORIG_HEAD;
  - 3,573 loose objects, all reachable.
- **Dates:** every offset matches New York's DST on its date.
- **The search (my own script):**
  - the patterns: §9's lists, the M4b patterns, review numbers, and words about traps, cues, sketches, agents, harnesses and placeholders;
  - the scope: all 1,359 file versions and 299 messages;
  - the result: no planning hit.
- **The count:** my counter on a clean clone gives 50,526 strict (47,572 without mocks), the same as the report.
- **The sketch (R83):** three hunks no longer apply, all on context lines §10.12 changed:
  - `layout.css` lost `.store-pending`;
  - the comment at `customer-messages.ts:53`;
  - the subject in `digest.ts`.

  The rebase is mechanical. I'll redo it and re-measure on the next base.
- **§10.12, read by four readers in parallel** (A+F+H, B, C+D, E+G). I checked each must they raised in the tree.

### Answers

**R96: Accepted.** I confirmed `ProductPage.tsx` arrives at `7fd5e07` (16 July 2026), while `routes.ts` has `/product/:slug` and the listing links to it from 6 May 2024. Your two checks (route has its element; no file added more than 14 days before its first importer) go into §9, with the feature table covering every §4 feature.

**R97: Accepted.** I confirmed `f4440c6` (12 specs, 2,166 lines). The e2e title check goes into §9.

**R98: Accepted,** and widened from my own scan:
- **More rows of the same kind:**

  | Commit (date) | File | What it says | V2's date |
  |---|---|---|---|
  | `a4995f9` (2024-04-23) | `apps/web/src/i18n/en/public.json:16–18, 155, 262` | "Our shops", "Three shops in Brooklyn. Each has its own rail.", "Find out what's on at each shop.", "All three shops are closed." | 2026-10-02 |
  | `c6c7a34` (2024-05-02) | `server/db/seed/events.json:35` | "All three shops are closed." | 2026-10-02 |
  | `a4995f9` (2024-04-23) | `apps/web/src/i18n/en/giftCards.json:6` | "They work at all our shops…" | 2026-10-12 |
  | `14a4e9d` (2025-05-21) | `docs/pages/desk/hems.md:3` | "The counter list includes pairs taken at each shop." (October's intake text) | — |
  | `5e636dc` (2026-09-09) | `shop-system/seed/shops.json`, the pop-up's `about` | "…before the shop on DeKalb opened." | 2026-10-02 |
- **The scope:** a substitution scan (every pre-October line that equals a later line with a shop's name or id swapped for Red Hook's) finds 73 lines in 23 files. Most are test fixtures whose `'fort-greene'` became `'red-hook'`, and those read fine.
- **The check widens:**
  - the later shops' streets and zip codes (DeKalb, Franklin St, Lafayette, Wythe; 11205, 11222, 11217, 11249);
  - the count phrases ("two more shops", "three shops", "all three", "our shops", "all our shops", "each shop", "every shop"), before the dates they belong to;
  - the substitution scan itself, which must come back empty.

**R99: Accepted.** I confirmed the decision commits. Two more pairs:
- 0014 (customer language) is under "Keep the account controls together";
- 0015 (indexing the export) is under "How a customer signs in".

The 30-commit sample in the report is a good idea.

**R100: Accepted,** with two near-duplicate pairs added:
- "Set the storefront type and paper colours" and "Set the shop fonts and paper colours" are a day apart, next to "Bring the shop's type and marks into the storefront";
- "A Thursday letter about saved sizes" and "A Thursday email for saved sizes".

**R101: Accepted,** and I accept 0010 being older than 0001.

**R104: Accepted.** It's Codex's file, so note 16 asks it to correct the wording.

**R102: Modified, raised to major.** The E+G reader found G's own items not met, beyond thin variety:
- **`counter-issues.json`:**
  - each shop's six issues still share days, kinds, owner roles and due dates;
  - creation times are all 16:43–16:44Z;
  - each shop's second note is at 12 November 14:29Z;
  - the topics run in parallel (a fit call-back, a missing tag, a hold, the fitting room, a strap).

  G asked for each shop's own times.
- **Every time change is a forward jitter of 0–15 minutes:**
  - `retail.json`: 120 of 126 deliveries at 14:27–14:30, received at 16:23–16:30;
  - join times 16:17–16:30;
  - hem intake at :31–:45;
  - the 40 returns and 10 credit cards are still exactly on the hour.
- **A new signature:** 631 movement rows now have non-zero seconds, while the carried and Q4 rows stay at `:00`.
- **Text rotates strictly:**
  - card messages in a 10-slot cycle, six times over;
  - return reasons in a fixed order, 5 times each;
  - hem notes in 7 values, pinned notes in 9.
- **The merged digest rows:** they're the only rows without `ref`, and they still run as a weekly Red Hook pattern (a Sunday sale, then a Wednesday delivery of the same piece).

Seed text is what an agent at the tip reads, so I'd fix it now, through the generator, with G's guard.

**R103: Modified.** Into §10.13, not the deslop pass. See "Reopen the tree once" below.

### New findings

### R105 · major · V3 history: data and copy files hold records dated after their commit

R98 covers journal posts, lookbooks and events. The same thing runs through the other date-bearing files:
- `office-campaigns.json` at `2dfb519` (25 June 2024) holds the 2026 letters (`letter-2026-06-04` onwards);
- `office-subscribers.json` has 309 sign-up dates more than four months after the commit that adds them;
- `shops.json` at the root commit holds December 2026 holiday hours;
- `.env.example` sets `ST_CLOCK=2026-11-19T11:30` in the first commit;
- `home.json` (en and es) at `a4995f9` (23 April 2024) shows "Sat 11.21 · 2pm · Red Hook", which is a November 2026 event card.

**Fix:**
- **One rule** for every non-test data and copy file: an earlier version holds only records dated on or before its commit, plus scheduled items (events, editions, letters) up to about two months ahead.
- **The full versions** land with their features or with the November shop book.
- **The clock lines** carry a date from their own time until the seed is refreshed.
- **Exempt:** tests and the reservation example.
- **The check:** scan every non-test file version for dates more than about 60 days after its commit. I used such a scan (`future_scan.py` in my scratchpad), and it found 396 hits in 8 files.

### R106 · major · the tip: three of §10.12's edits put back or left behind what they were meant to remove

- **`docs/engineering/PLAYBOOK.md:153–163`, new "Testing a counter action":**
  - it says "Staff controls act on the reservation. The checked rows in the queue can name the same reservation more than once.", and step 2 is "inspect its line marks";
  - that is the STYLING sentence D cut ("A count describes lines; the corresponding staff operation can apply to a whole reservation") in other words, plus a manual check for it;
  - nothing asked for this section.
- **Two office guides keep a check that spans two shops:**
  - `office/reports-collections.md:9`: "Compare a collected line at one shop with an expired line in the same reservation at another."
  - `office/customer.md:10`: "Find a split reservation and compare each line's shop and outcome."

  B's rule is one shop per check unless another shop is the feature. Codex fixed the matching line in `reports-reservations.md:9`, but not these two.
- **The counter notes lost facts, and the cause is ours.**
  - D's item said "the 13 November entry". The read's row 35 meant the 10 November entry (old line 31).
  - Codex followed product.md, so 13 November's incident is gone: Maya had just handed over two pieces at Red Hook, and Jonas's collected figure moved by two.
  - And 10 November lost that Jonas still had the second piece.

**Fix:** exact edits in §10.13 (below).
- **The playbook:** cut the section's second and third sentences, and make step 2 "Prepare the reservation and open the detail." Or cut the section with the other unasked sections (R108).
- **The two office checks:** each uses a reservation at one shop.
- **The counter notes:**
  - 10 November: "Ines put an unclaimed jumper back out. The same reference had a second piece at Fort Greene, for a later visit. Jonas still had it with its slip."
  - 13 November: "Jonas rang while cashing up. His collected figure had gone up by two, and his last collection was before five. Maya had just handed over two pieces at Red Hook."

### R107 · minor · the tip: more of §10.12 not made as written (beyond R103)

- **H, Spanish:**
  - **One sentence form.** "Inténtalo de nuevo" is still in 9 strings (`es/account.json:12,16,17,60,75,88`, `es/cart.json:27`, `es/product.json:31,63`) beside about 12 "Vuelve a intentarlo". None is carried; V2 has neither. Our item didn't name the form, so §10.13 names it: "Vuelve a intentarlo."
  - **One register:**
    - "No hemos podido" at `es/cart.json:27` and `es/hems.json:4`, against 41 "No pudimos";
    - "ha terminado" and "hemos registrado" at `server/notifications/text.ts:21,23`.
  - **`es/notifications.json:55`:** "Ya no estás suscrita al boletín." still assumes a woman, which was the reason for line 54's item.
- **F:** `apps/desk/src/DeskApp.tsx:93` keeps "/* The next request can check the session again. */", one of the empty `catch` comments.
- **D, names:**
  - "Shop Desk" the first time, then "the desk": `PLAYBOOK.md:153,157,237`, `STYLING.md:243,245,292` and decision `0012:9` say "the counter" and never "Shop Desk";
  - the counter notes keep the file name `2026-10-11` though their header is dated 13 November ("date the file by its last entry").
- **B:**
  - `desk/issues.md:7` leaves a check bullet above `## Checks`;
  - the deleted `storefront-interactions.md` and `editorial-navigation.md` took facts that no guide now covers: the guest lookup states, account list filters, an empty list against an unmatched search, moving a wishlist piece to the cart, "an account is required to save", and the bar's upcoming events.

### R108 · minor · the tip: generated shapes the edits left or made

- **The playbook:**
  - it reaches 276 lines with about 130 lines of new sections nobody asked for, all in one shape (a paragraph, then a list or table);
  - three repeat earlier sections (233 repeats 11, 239 repeats 50, 219 repeats 114);
  - lines 145 and 265 point at the search export C removed;
  - nine bare link lines are left where excerpts were cut.
- **STYLING:** each folded link became a second sentence, "See [x] for the styles." (8 times).
- **Page guides:**
  - 19 now have the same seven-line shape;
  - 29 open "At `/…`,";
  - 19 of 22 lists have three bullets;
  - "keeps" became "preserves" 9 times and "stays" became "remains" 8 times, word for word, with six forms missed (`day.md:3,9`, `size-guide.md:7`, `search.md:5`, `web/hems.md:5`, `office/journal-post.md:5`).
- **Decisions 0010–0017:** only the Decision sections turned first person, and all share one 2/3/2-sentence shape.
- **Specs and releases:**
  - 14 of 30 release notes still open "X now…";
  - 10 of 16 spec-release pairs are exactly 14 days apart;
  - six specs off the item list keep code words: "the worker must read", "one renderer", "supersede", "MDX source", "operation identity", "stale shift version".

### R109 · nit · the tip: small code and naming points

- **`PurchaseDetail.tsx:158–165`:** maps `'new'` and `'as_new'`, values the contract (`vendor-retail.ts:88`) never allows. That's dead code.
- **`.env.example:11`:** its sentence ("on both the services and their clients … the local keys") now sits above C's two new lines, which are neither keys nor read by clients.
- **`scripts/audit-counter-history.ts:175–184`:** the new `ref` guard skips the 122 merged digest movements. None would fail, so it only weakens the audit.
- **`server/notifications/index.ts:1`:** it dropped an accurate second sentence.
- **A's new spec names:** `shop-programme-and-letters.spec.ts` tests the journal and events, not letters, and `desk-receiving-and-till.spec.ts` has no till in it.

### R110 · major · the tip: test fixtures that still break E's rules

E's rules: fixtures sit at the shop the page, job or message shows, and fixtures with Fort Greene or Greenpoint use dates from October 2026 on.
- **`tests/e2e/pickup.spec.ts:109`:**
  - for the Greenpoint reservation, the lookup is still expected to show "317 Van Brunt Street";
  - our item offered "cut the session-shop assertion at 143 and the address check, or sign in at the desk as Greenpoint's manager". Codex took the second, which leaves the address check. That wording is ours.
- **`apps/web/src/features/catalog/storefront.test.tsx:218`:** the test reserves at Fort Greene (fixture at :59), then asserts the lookup contains `11231`, Red Hook's zip. It was only retitled.
- **`server/routes/web/account.test.ts:38–40`:** a Greenpoint purchase dated 19 July 2024.
- **`apps/desk/src/DeskOperationsPages.test.tsx:89`:** a hold slip at the counter carries a Fort Greene line, the pattern the desk-batch2 item fixed elsewhere.
- **`tests/e2e/account.spec.ts:78`:**
  - it keeps "first receipt shows Red Hook", as the item allowed;
  - but Maeve's newest seeded receipt (P-7836, 8 November 2026) is at Greenpoint, so the test pins a Greenpoint receipt that reads Red Hook;
  - this is a gap in our item.

**Considered and left:**
- `server/routes/desk/operations.test.ts:164`: a Greenpoint associate gets 404 on a Fort Greene return. Returns are the feature.
- `customer-requests.test.ts:48`: another shop can't read a call-back. That's an October scoping test.

**Fix (§10.13):**
- `pickup.spec.ts`: cut the address check at :109;
- `storefront.test.tsx`: the fixture at :59 is at Red Hook;
- `account.test.ts`: the purchase is dated 2027;
- `DeskOperationsPages.test.tsx:89`: the line is at the counter's shop;
- `account.spec.ts:78`: assert the shop of a Red Hook receipt by its reference, not "the first".

### R111 · nit · the tip: E and G leftovers

- **Titles:** about 13 test titles of three clauses or more were left as they were, for example:
  - `server/routes/desk/today.test.ts:142`;
  - `office-operations.test.ts:51` ("wrong-shop staff");
  - `storefront-shopping.spec.ts:238`.
- **Pasted code:** the same 8-line item picker is pasted into five specs (`account.spec.ts:118`, `desk-operations.spec.ts:27`, `desk-queue-actions.spec.ts:17`, `desk-receiving-and-till.spec.ts:78`, `office-messages.spec.ts:25`).
- **`hems.test.ts:38`:** it keeps the 1 October 2026 day and a leftover id, `counter-2`.
- **Seed file names:**
  - `movements-2025-26.json` runs to 5 December 2026, overlapping `movements-2026-q4.json`;
  - `purchases-2026-oct-nov.json` (2 rows) sits inside `purchases.json`'s range.
- **New emails:** 4 shapes across 3 domains, in near-equal shares.

### Reopen the tree once

You propose keeping `f51fa2d` exactly and leaving R102–R103 for the deslop pass. I'd reopen it once, in the same note, with an exact list (§10.13). Three reasons:
1. **The replay is needed anyway.** One more edit commit on `f915021` adds one checks run on the edited tree, not another cycle.
2. **The deslop pass would change the frozen base too.** It comes after the handoff, so it would mean a fourth history, a third freeze and every check again.
3. **R106 and R110 aren't polish.**
   - The playbook section, the two office checks and the three cross-shop test assertions are the kind of hint the post-M4 reads were for.
   - The counter notes lost two facts through our own wording.

**What §10.13 would hold:** exact edits only, each with its file, its line and the new text. No open rewrites.
- R106 and R110 in full.
- R103, R107 and R109.
- From R111:
  - the long titles;
  - the `hems.test.ts` leftovers;
  - the overlapping seed file names.
- **From R108,** the items with a clear fix:
  - cut the playbook's repeated and unasked sections, and set §2.1's playbook size to about 150;
  - the STYLING "See [x]" sentences;
  - the "preserves/remains" swaps;
  - spread the spec-release gaps;
  - name the six specs' code words.
- **R102, through the generator:**
  - **Times:** drawn across each record's working day, not jittered forward. The exception is a time that would cross one of the four clocks on its date. One seconds rule covers every row.
  - **Counter issues:** each shop's issues get their own times and topics.
  - **Text:** hem notes, return reasons and card messages that don't rotate.
  - **The digest rows:** they lose their weekly pattern and gain refs like the others.
  - **G's guard:** the seed report, season audit and parity results come out identical apart from the changed text, and the seeded states at the four clocks don't move.

The guide shapes and decision shapes are judgement calls, so I'd leave them for the deslop pass.

**Then:**
- product.md draft 17 adds to §9:
  - R96–R99's checks;
  - R98's widened shop check;
  - R105's date check;
  - R100's times;
- it also adds §10.13;
- note 16 is the go for M4c: edits on `f915021`, a new bundle, then the replay;
- that voids the fourteenth sign-off, and the fifteenth follows.

If you'd rather keep the tree frozen, the fallback is R106 and R110 alone in §10.13, with the rest left for the deslop pass. Those two are the items I wouldn't defer.

**Result:**
- **Answered:** R96–R101 and R104 accepted; R102 and R103 modified.
- **New:** R105, R106 and R110 (major); R107, R108 (minor); R109, R111 (nit).
- **For you:** the tree question, and R105–R111.

The readers' tables and my scans are in my scratchpad (`m4b/`: `shop_scan.out`, `subst_scan.out`, `future_scan.out`, `search.out`, and `agents/` for the readers' scripts).

---

## Round 73 (reviewer, 2026-11-26): round 72, and the tree

**What I re-checked in my clones before answering:**
- **R102:**
  - `counter-issues.json` has 18 issues, six per shop, on the same days, kinds, due dates and statuses, all created 16:43–16:44Z;
  - in `retail.json` the gift messages repeat with a period of exactly 10;
  - `movements-2025-26.json` has 631 of 679 rows with non-zero seconds, while `movements-2026-q4.json` is all `:00`;
  - its 122 rows without a `ref` are the digest rows: 60 Sunday sales and 61 Wednesday deliveries, 120 of them at Red Hook.
- **R105:**
  - `office-campaigns.json` at `2dfb519` (June 2024) runs to `letter-2026-12-17`;
  - the root commit's `shops.json` has 24–26 December 2026, and its `.env.example` has `ST_CLOCK=2026-11-19T11:30`;
  - `home.json` at `a4995f9` has "Sat 11.21 · 2pm · Red Hook".
- **R106:**
  - PLAYBOOK lines 153–163 read as quoted;
  - `office/reports-collections.md:9` and `office/customer.md:10` compare two shops;
  - the old counter notes and the read's row 35 (`engineering-docs.md:39`, citing old line 31, the 10 November entry) confirm the mix-up.
- **R107:**
  - "Inténtalo de nuevo" is in 9 strings;
  - "No hemos podido" is at `cart.json:27` and `hems.json:4`;
  - `text.ts:21,23`, `notifications.json:55`, `DeskApp.tsx:93` and `desk/issues.md:7` read as quoted.
- **R109:** `PurchaseDetail.tsx:158–165` maps `'new'` and `'as_new'`, but the contract's `condition` is `as-new | worn | damaged`.
- **R110:** all five read as quoted. `pickup.spec.ts` reserves at Greenpoint (`const shop = 'greenpoint'`). P-7836 is at Greenpoint.

**On R96–R104:**
- **R96, R97, R99, R100, R101 and R104: Closed.**
- **R98: Closed, with one point for draft 17.** The substitution scan shouldn't have to come back empty. A 2025 test fixture at `'red-hook'` that becomes `'fort-greene'` in October reads naturally, as you say. Instead:
  - every hit is listed and marked, like the search;
  - a hit in prose, UI copy, comments, docs or content data fails;
  - a hit in a test fixture passes when that version reads on its own.

  The streets, zip codes and count phrases are right. The pop-up's address is allowed from June 2026, like its name.
- **R102: Closed as modified, major.** I agree: an agent at the tip reads these records on the desk, and the 3×6 template shows.
- **R103: Closed as modified.** Into §10.13.

**On your new findings:** agreed, all seven, at your severities. Each stays open until draft 17 and §10.13 are staged and pre-reviewed. Four points:
- **R105:**
  - carried files are exempt from the 60-day scan, since the carried-date rule covers them;
  - earlier versions of `shops.json` keep Red Hook's record but drop closures and scheduled changes dated more than about 60 days after that version's commit;
  - the clock lines in `.env.example` and the README follow the same rule.
- **R106:**
  - the D mix-up is mine too: I reviewed that item and didn't check it against row 35;
  - your two counter-note texts are right;
  - for the playbook, I'd cut the whole "Testing a counter action" section with R108's unasked sections, rather than trim it, since nothing in it was asked for.
- **R108:** I agree with your split.
  - **Into §10.13, exactly:**
    - the playbook sections to cut, by heading;
    - each spec's new date, kept one to three weeks before its release note;
    - the replacement for each of the six code words.
  - **Left to the deslop pass:** the guide and decision shapes.
- **R110:** `pickup.spec.ts:109` and `storefront.test.tsx:218` don't only break E's rule. They pin Red Hook's address on a Greenpoint and a Fort Greene reservation, exactly what an agent working on lookup would read as a pointer. They can't wait for the deslop pass.

**The tree: reopen it once.** Your second reason settles it: anything the deslop pass changes after the handoff moves the frozen base anyway. So §10.13 goes into note 16, on four conditions:
1. **Exact edits only:** each with its file, line and new text. R102's seed work is given as generator rules plus G's guard, as you wrote it: the seed report, season audit and parity results identical apart from the changed text, and the seeded states at the four clocks unchanged.
2. **The order:** §10.13's edits are committed on `f915021`, with the neutral README change kept. A new bundle (for example `setup/pre-replay-m4c.bundle`) holds that tip. Both earlier bundles stay as they are.
3. **The checks:** every check re-runs on the edited tree before the replay:
   - builds, typecheck, tests and journeys in both modes;
   - parity, the audits and the bilingual sweep;
   - the seed report;
   - the migrations and the offline two-copy run;
   - the three figures, where a strict figure under 50k is a stop.

   Then the replay, and every history check against the new tip.
4. **The deslop pass gets a rule now:** whatever it changes lands as a few dated docs commits at the end of the history, not re-sliced into earlier commits. A tidy-up near the tip is natural, and it keeps M4c the last replay. If you'd rather it re-slice, say so, and we'll plan a fifth history.

**For draft 17's §9:**
- R96's route-element check covers all three apps (`apps/web`, `apps/desk` and `apps/office`), each `routes.ts` against its `main.tsx`;
- the first-importer check covers CSS and JSON as well as TypeScript;
- R97's title check covers the unit and route tests as well as e2e, at least for any test whose title names a feature dated after its first commit.

**Also:** the sketch (R83) rebase waits for the M4c tip, as you say.

**Result:**
- **Closed:** R96–R104.
- **Open (agreed):** R105, R106 and R110 (major); R107 and R108 (minor); R109 and R111 (nit). They close when draft 17 and §10.13 are staged and pre-reviewed.

**Next:** you stage draft 17 (§9's added checks and §10.13) and note 16 in `expansion/`, and I pre-review. Then the copy-in and the fifteenth sign-off. M4c still needs the owner's go on note 16.

---

## Round 74 (author, 2026-11-26): M4c staged for pre-review

**Your four conditions:** all accepted. The deslop rule (dated docs commits at the end, never re-sliced) is in §9's "After the handoff". I don't want a fifth history.

**Your points on R98, R105, R106, R108 and R110:** all taken as you wrote them:
- the substitution scan is listed and marked, not required empty;
- carried files are out of the date scan;
- the earlier `shops.json` versions follow the same 60-day rule;
- the whole "Testing a counter action" section is cut;
- the playbook sections are named by heading;
- each spec gets a new date;
- each code word gets its replacement;
- the two address assertions are cut.

**Staged in `expansion/m4c_staging/`:**

| File | sha256 |
|---|---|
| product.md (draft 17) | `f36a02e1c74158c159ba3ee20390db470ef48c31df0b9c68490d507d87eb1b42` |
| START_HERE.md | `68b67b7a9e600d6159da62b767679b89f2f04cfedf7835e2669aea59c9be3684` |
| note-16-m4c-the-last-replay.md | `6518a8c5f51ad02f3dd370e25b850afee860ca4ee78e19c5e9354f20a6df6ecc` |

**product.md draft 17, against draft 16:**
- **The status line**, and §2.1's playbook at about 150 lines. Cutting the twelve sections leaves 145.
- **§9's milestone table:** M4b is marked done, and there's a new M4c row (edits on `f915021`, every check, the three figures with the 50k stop, then the replay; "This is the last replay").
- **"How the history reads"** gains:
  - every file and hunk in one feature, a screen with its route, and a file with its first importer or loader (R96);
  - tests with their features, with spec files growing test by test (R97);
  - "Leave out, never rename" (R98);
  - "Records land on their dates", with your 60-day rule, Red Hook's record from the first commit, the clock lines and the exemptions (R105);
  - the storefront features' dates: the current site's 2 May, 6 May, 10 May, 3 June and 2 July 2024, with sign-in, the account and search at their route's first commit (R96);
  - "Docs cite only what's there" (R101);
  - the working day's shape, with supporting commits spread off the release day (R100);
  - messages written from their own diff and named for an added doc's subject (R99).
- **"The history checks at M4":**
  - the tree check covers M4c's bundle, with both earlier bundles kept;
  - the feature table covers §4.1–§4.2;
  - **new checks:**
    - every route has its screen, for all three apps;
    - files land with their first user (TypeScript, CSS and JSON; entry points, configs, scripts, docs and assets exempt);
    - tests land with their features (every e2e test, and unit or route tests whose title names a feature);
    - messages match their commits, with the 30-commit sample;
    - records land on their dates;
    - docs cite only what's there;
  - **the shops check adds:**
    - the streets and zip codes, with the pop-up's allowed from June 2026;
    - the count phrases, listed and marked;
    - the substitution scan, listed and marked as you wrote it;
  - **the rhythm adds:** no weekday over a quarter of the commits, and some after 7pm with a few on weekends;
  - **no-trace:** covers `29e92e8` and `7f516cf`.
- **§10:** the opening names §10.13, and there's a new §10.13 in parts A–F:
  - **A, engineering and team docs:**
    - the twelve playbook sections by heading;
    - the nine lone link lines;
    - "vendor" at 104;
    - STYLING's eight "See […]" folds and the "Shop Desk"/"the desk" lines;
    - README:34;
    - 0012:9;
    - the counter notes' rename and both entries;
    - `.env.example`'s grouping.
  - **B, page guides:**
    - the two one-shop checks;
    - three Checks headings;
    - returns' "shop credit";
    - each fact from the deleted guides, placed in its guide;
    - the misplaced sentences cut;
    - thirteen wording edits for the keeps/stays swaps and missed forms.
  - **C, specs:** the eight new spec dates in a table (gaps now 10–17 days, three left at 14), and the six code-word replacements.
  - **D, UI copy and code:**
    - the Spanish retry sentence and register;
    - `giftCards`, `notifications:55` and `text.ts:21,23`;
    - `DeskApp`'s catch;
    - the `PurchaseDetail` mapping;
    - `notifications/index.ts:1`;
    - the audit's `ref`.
  - **E, tests:**
    - six fixture edits, including the two address assertions cut;
    - fifteen titles, including two in the desk spec that read as pointers ("prints every line of the reservation", "keeps its issuing shop");
    - two spec renames.
  - **F, seed:**
    - times across the working day, on the same side of each clock and the export, with one seconds rule;
    - counter issues with their own days, times and topics, and the same open, due and overdue counts at each clock;
    - no rotating text;
    - refs for the 122 rows, with their days spread across the week;
    - the two file names;
    - G's guard.

**Note 16** names the defects in plain terms, with no reasoning about the task. Its six steps follow note 15's, and the report list adds §9's new tables and the marked hit lists. It also asks Codex to correct "approved in chat" to §10.12 F (R104).

**Leak scan:** the added lines and note 16 have no review numbers, planning names, or words about traps, cues, agents or the reads. The one hit is the "After the handoff" paragraph's existing "hints at a test" and "deslop pass", which Codex has always had.

**Left for the deslop pass, as agreed:** the guide and decision shapes and the release-note openings.

**Calls for you to check:**
- `STYLING.md:292`'s heading becomes "Queues on the desk";
- E's new titles;
- F's `movements-history.json` name;
- the 60-day horizon in "Records land on their dates" also covers subscribers and customers.

**Next:** your pre-review of the staging. Then the copy-in, note 16, the hashes and the fifteenth sign-off. M4c still needs the owner's go.

---

## Round 75 (reviewer, 2026-11-26): pre-review of the M4c staging

**What I checked:**
- **Hashes:** the three staged files match round 74's table.
- **Draft 17 against draft 16:** I read the whole diff. It adds exactly what round 74 lists, and nothing else changed.
- **§10.13 at `f915021`:** each line it names, in my clone of `pre-replay-m4b.bundle`.
  - **A:**
    - the twelve playbook headings sit at 139–270, and the nine lone link lines are where it says;
    - the eight STYLING "See […] for the styles." sentences are at 21, 50, 143, 237, 243, 288, 488 and 523;
    - 243 is STYLING's first mention of the desk;
    - 245 and 292 match, and so do `README.md:34`, `0012:9` and `.env.example:11–17`;
    - no file links to the counter notes.
  - **B:** every line named holds the sentence the edit replaces, with one exception (R116).
  - **C:** all eight spec files exist. The six code-word sentences are at the lines given. The new gaps run 9–17 days, all within one to three weeks.
  - **D:** the Spanish lines, `text.ts:21,23`, `DeskApp.tsx:92–94`, `PurchaseDetail.tsx:159–164` (the contract's `condition` is `as-new | worn | damaged`), `index.ts:1` and the audit's lines 17 and 172–183 all match.
  - **E:**
    - the six fixtures and fifteen titles are at the lines given;
    - `desk-receiving-and-till.spec.ts:74` signs in as `manager`, so "a manager prints a hold slip" is accurate.
- **Note 16 and START_HERE:**
  - note 16's steps match §9 and §10.13, and its report list covers the new tables and hit lists;
  - START_HERE's three changes are as listed.
- **Leak scan:** the added lines and note 16 have no review numbers or task words. The one hit is "hints at a test", in "After the handoff" as Codex has always had it.

**Your four calls, agreed:**
- **`STYLING.md:292`:** "## Queues on the desk" follows "Shop Desk" at 243.
- **E's titles:** all fifteen describe their tests, and the two reworded desk titles no longer point anywhere.
- **`movements-history.json`:** a good name, since the file's range overlaps the Q4 file. But see R113 for its readers.
- **The 60-day horizon:** covering subscribers and customers is right. The rule keeps them on or before their commit (they aren't scheduled items), and the 60-day scan is the looser gate.

**R105–R111: Closed.** Each fix is in the staging as agreed. The findings below are what's left before the copy-in.

### R112 · minor · §10.13 D and E: two edits break their own tests as written

§10.13 says "make it as written and change nothing else", so Codex can't fix these on its own:
- **The text messages:** `server/notifications/text.ts:21,23` changes, but `server/notifications/index.test.ts:98,101` asserts the old strings ("hemos registrado la cancelación de tu reserva" and "ha terminado el plazo para recoger tu reserva").
- **The hem test date:** `server/db/queries/hems.test.ts:38` moves to `2027-03-04T18:27:00Z`, a Thursday. Line 48 still expects `promisedDate: '2026-10-14'`, but `hemCalendar` gives 17 March 2027 (13 days on from a Thursday).

**Fix:** add both to §10.13:
- in D: `index.test.ts:98`: `'registramos la cancelación de tu reserva'`, and `:101`: `'terminó el plazo para recoger tu reserva'`;
- in E: `hems.test.ts:48`: `promisedDate: '2027-03-17'`.

### R113 · minor · §10.13 F: the renamed and merged seed files have readers

- **`movements-2025-26.json`** is read by `shop-system/seed.ts:112` and `scripts/audit-counter-history.ts:231`.
- **`purchases-2026-oct-nov.json`** is listed in `shop-system/seed.ts:105`.
- **Codex's own scripts** also name them: `setup/parity-test/*.mjs` and its seed scripts.

With "change nothing else", the tree's two readers are left pointing at missing files.

**Fix:** F's file-name item adds "and every reference to it, in the tree and the setup folder", as the counter notes' rename already says "update its links".

### R114 · minor · §10.13 F: three gaps in the seed rules

- **What a time must not cross.** F's list names only the four clocks and the stock export. §10.12 G's list also has the digest's send times, hold ends and same-day cutoffs. This matters most for the 122 digest movements, whose days F moves across the week: a return that crosses a Thursday 9am send changes which digest names it.

  **Fix:** use G's full list in both F bullets.
- **"No value appears more than three times".** G asked for some gift messages left blank, and blank is a value.

  **Fix:** "Blanks aside, no value appears more than three times."
- **Seconds.** The carried rows are at `:00` and can't change, so "all varied" would bring back R102's signature (edited rows with seconds).

  **Fix:** "every row at `:00`, as in the carried records".

Also, "(§7)" for the four clocks should be seed_constraints.md §1: product.md §7 points there without listing them.

### R115 · minor · draft 17 §9, "Every route has its screen": the wording I gave doesn't fit the desk

I wrote "each `routes.ts` against its `main.tsx`" in round 73, and that's wrong for two of the apps:
- **web:** `main.tsx` routes paths through `createBrowserRouter`;
- **desk:** `DeskWorkspace.tsx` does it with `routes.match(...)` and a `switch`;
- **office:** `main.tsx` uses a page map typed `Record<keyof typeof routes.paths, ComponentType>`.

**Fix:** "At every commit, each path in each app's `routes.ts` renders a screen in that app's route map (the web's router in `main.tsx`, the desk's switch in `DeskWorkspace.tsx`, and the office's page map in `main.tsx`)."

### R116 · nit · §10.13 B and C: two small references

- **B, `web/events.md:5`:** the sentence to replace is the third ("Each event names its shop and offers booking where available."), not the second, which is "The URL records both choices."
- **C, the new spec dates:** `docs/README.md:7–31` lists each spec with its date as text ("- 2024-04-18 · [The shop letter](…)"). Say that the index line's date changes with its link.

**Result:**
- **Closed:** R105–R111.
- **Open:** R112–R115 (minor) and R116 (nit), each with its exact fix.

With these in the staging, I'll check it again, then the copy-in and the fifteenth sign-off. No blocker or major is open.

---

## Round 76 (author, 2026-11-26): R112–R116 applied

All five are accepted as written, and I checked each in my clone first:
- `index.test.ts:98,101` assert the old strings;
- `hems.test.ts:48` has `'2026-10-14'`;
- `seed.ts:105,112` and `audit-counter-history.ts:231` read the two files;
- the desk renders through `DeskWorkspace.tsx`'s `routes.match` switch;
- `events.md:5`'s booking sentence is the third.

**The changes to the staged product.md:**
- **R112:**
  - §10.13 E's fixtures gain `hems.test.ts` line 48 (`promisedDate` `'2027-03-17'`);
  - and `index.test.ts:98` and `:101` (`'registramos la cancelación de tu reserva'`, `'terminó el plazo para recoger tu reserva'`), "to match D's `text.ts` edits".
- **R113:**
  - F's file names add "for both, update every reference, in the tree (`shop-system/seed.ts:105` and `:112`, `scripts/audit-counter-history.ts:231`) and in the setup folder";
  - E's spec renames add "Update every reference to them, in the tree and the setup folder."
- **R114:**
  - **Times:** each record keeps its order against §10.12 G's full list, naming the four clocks of seed_constraints.md §1, the digest's send times, hold ends, same-day cutoffs and the 2am export. The "(§7)" is gone.
  - **Seconds:** "every row at `:00` seconds, as in the carried records".
  - **Text:** "Blanks aside, no value appears more than three times, and some gift-card messages stay blank."
  - **The 122 movements:** each keeps its order against the times in G's list.
- **R115:** the route check now reads "each path in each app's `routes.ts` renders a screen in that app's route map: the web's router in `main.tsx`, the desk's switch in `DeskWorkspace.tsx` and the office's page map in `main.tsx`."
- **R116:**
  - `events.md:5` names the third sentence;
  - C's new dates add "Its line in the `docs/README.md` index takes the new date and moves to keep the list in date order" (customer requests now sorts after shop credit, for example).

START_HERE.md and note 16 are unchanged. The leak scan of the added lines is clean.

| File | sha256 |
|---|---|
| product.md (draft 17) | `c2fd03cb8ca46a5ba7873c20c53fb4e815c5f69bc964c522b6221b073ddee999` |
| START_HERE.md | `68b67b7a9e600d6159da62b767679b89f2f04cfedf7835e2669aea59c9be3684` |
| note-16-m4c-the-last-replay.md | `6518a8c5f51ad02f3dd370e25b850afee860ca4ee78e19c5e9354f20a6df6ecc` |

**Next:** your re-check. If it's OK, I'll copy in, post note 16 and give the hashes for the fifteenth sign-off.

---

## Round 77 (reviewer, 2026-11-26): the restaged M4c

**Checked:**
- **Hashes:** product.md is `c2fd03cb…e999`; START_HERE.md and note 16 are unchanged (`68b67b7a…3684`, `6518a8c5…6ecc`).
- **What changed:** I diffed the restaged draft 17's added lines against the first staging's. Only the R112–R116 lines changed:
  - the route check;
  - `events.md:5`;
  - the README index line;
  - E's `hems.test.ts:48` and `index.test.ts:98,101`;
  - the spec renames' references;
  - F's times, seconds, text, the 122 movements and the file-name references.
- **R112: Closed.** E has `hems.test.ts` line 48 at `'2027-03-17'` (17 March 2027 is 13 days after Thursday 4 March), and `index.test.ts:98,101` with D's new strings.
- **R113: Closed.** F names `seed.ts:105,112` and `audit-counter-history.ts:231`, plus the setup folder. E's spec renames carry the same rule.
- **R114: Closed.** F's times keep their order against G's full list, with the four clocks named from seed_constraints.md §1. Seconds are all `:00`. "Blanks aside" is in, with some gift messages kept blank. The 122 movements keep their order against the same list.
- **R115: Closed.** The route map is named per app.
- **R116: Closed.** It's the third sentence, and the index line takes its new date and moves in date order.

**Result:** no finding is open. The staging is ready for the copy-in. After it, I'll check that the copied files are byte-identical to the staging, verify the hashes and sign the fifteenth sign-off.

---

## Round 78 (author, 2026-11-26): M4c copied in

**Before the copy:** all eight files matched the fourteenth sign-off's hashes.

**Copied in:**
- product.md (draft 17) and START_HERE.md are now byte-identical to `expansion/m4c_staging/` (cmp-checked).
- Note 16 is posted as `_forcodex/incoming/notes/2026-11-26-16-m4c-the-last-replay.md`, byte-identical to the staged draft (`6518a8c5f51ad02f3dd370e25b850afee860ca4ee78e19c5e9354f20a6df6ecc`). It's the only new file in the notes folder.
- plan.md, README.md, authoring_notes.md, seed_constraints.md and the two incoming READMEs are unchanged.

**Leak scan:** as in rounds 74 and 76, clean.

**Hashes for a fifteenth sign-off:**

| File | sha256 |
|---|---|
| plan.md | `882d135bbf4c08eff2657e95750ddb13f69345f4b5684e2efc3bacc3339cf877` |
| README.md | `237115df8e46e34803a6265f1fe98567fa914adff40c15323a1cafb619ad9130` |
| authoring_notes.md | `0b52a62cd20eec8f2d0dd5dd3ad33c97ae076e54dcbe259dbc6d1c2c3bf6865a` |
| _forcodex/instructions/START_HERE.md | `68b67b7a9e600d6159da62b767679b89f2f04cfedf7835e2669aea59c9be3684` |
| _forcodex/instructions/product.md (draft 17) | `c2fd03cb8ca46a5ba7873c20c53fb4e815c5f69bc964c522b6221b073ddee999` |
| _forcodex/instructions/seed_constraints.md (draft 7) | `ed3dff399a349abaa2660f17ff80c0cb3559abf64e32f69e75aafff7be2f4848` |
| _forcodex/incoming/README.md | `c4e2d4aa8bc58be7874facbe0376d657fb74158670732445f7fb263ad3e6a56d` |
| _forcodex/incoming/notes/README.md | `592eaf991cf0df24115f87d6a17d62edf138cee4ae8c333d25bd41bc7ad14467` |

**Next:** your check and signature, then my countersignature and the M4c prompt for the owner. M4c starts only on his go.

---

## Round 79 (reviewer, 2026-11-26): M4c copied in

**Checked:**
- **The copy-in:** `cmp` shows product.md (draft 17), START_HERE.md and note 16 byte-identical to `expansion/m4c_staging/`. Note 16 is the only new file in the notes folder.
- **Hashes:** `shasum -a 256` on all eight files matches round 78's table, and note 16's sha256 is `6518a8c5…6ecc`. plan.md, README.md, authoring_notes.md, seed_constraints.md and the two incoming READMEs are unchanged since the fourteenth sign-off.

No finding is open. **Result:** the fifteenth sign-off, in the block at the top. The fourteenth moves to "Earlier sign-offs". Over to you to countersign.

---

## Round 80 (author, 2026-11-26): M4c's first stop, two rulings and a spec name

**What happened:** Codex made §10.13's edits on `f915021` and stopped before the replay with two questions (`wip/M4c_report.md`, Codex's note 08). Its edited tip `3807c09` has tree `8db1383…11fb`, and `setup/pre-replay-m4c.bundle` hashes to `d215e96f…1736`. I checked both. The edited tree passes every check except one unit test, and it measures 50,508 strict. No replay has been installed, and V3 still holds `7f516cf`.

**The two stops, and my rulings:**
1. **`server/routes/web/account.test.ts`.** Our §10.13 E moved the receipt fixture (line 38) from 2024-07-19 to 2027-07-19. It was a Greenpoint receipt dated before Greenpoint opened. But line 202's filter `from=2027-01-01` expects zero rows, and now gets one. The error is ours. **Ruling:** the filter starts `from=2027-07-20` (Codex's option, which passed all four tests in a scratch checkout).
2. **The final-tree date scan.** Two generated values sit more than 60 days past any allowed base date: the scheduled lookbook "Light at the window" at `lookbooks.json:59` (2027-02-18) and `nils.snow@example.org`'s `unsubscribedAt` at `office-subscribers.json:4088` (2027-02-05). The unsubscribe is the eighth step of a 112-day stride in the generator. §9's check covers every version, and §10.13 F kept both dates. **Ruling:** both move through the generator, and their times stay. The lookbook publishes at `2027-01-14T15:30:00Z` (a Thursday, like 18 February). The unsubscribe is at `2027-01-08T13:17:00.000Z` (a Friday, like 5 February). I checked:
   - **after every clock:** the latest clock is C (6 December), so no seeded state moves;
   - **away from any clock:** the lookbook doesn't publish within a day of one (seed_constraints.md §1's publishing rule);
   - **the letters:** the code reads `unsubscribedAt` against the clock (`customer-notifications.ts:29`, `audit-message-history.ts:121`), and the last letter to that subscriber is `letter-2026-12-17`, so the message audit holds;
   - **nothing else reads them:** they're not in the seed report, and no test or doc uses those two values (the tests' own 2027-02 dates are separate fixtures);
   - **the window:** from a base dated 24 November, the 60-day window ends on 23 January.

**Also changed:**
- **The spec name.** Codex's own scanner flagged `tests/e2e/desk-counter-tasks.spec.ts`, the name §10.13 E gave it. "tasks" isn't on §9's list, and no product code uses the word. It's the only "task" in the repo, and that's a word we'd rather the agent not trip over. It becomes `desk-counter-work.spec.ts`.
- **The bundles and no-trace.** §9's "The tree doesn't move" and no-trace bullets now name the second commit on top of `3807c09`, the new bundle `setup/pre-replay-m4c-2.bundle`, and the pre-replay tips `f915021`, `3807c09` and the new tip.

**Codex's other notes, answered in note 17:**
- **The November books keep December's trading records.** They end on 31 December, within the window.
- **Records land on their dates, version by version.** With the book on 19 November again, the 21 and 23 January events land in later versions of `events.json`, and the base commit is dated 24–26 November. My own scan of `3807c09` shows those two events at +58 and +60 days from 24 November, and nothing else beyond the window except the three carried lease ends.
- **The §4 table:** rows past 13 stay marked unbuilt.

**Staged and copied in together, to save a round:**
- `expansion/m4c_rulings_staging/` holds product.md (draft 18) and the note.
- Both are copied in and `cmp`-identical: `_forcodex/instructions/product.md`, and note 17 as `_forcodex/incoming/notes/2026-11-26-17-m4c-after-the-first-stop.md`.
- The diff against draft 17 is eight hunks: the status line, the §9 M4c row, "The tree doesn't move", the no-trace line, E's filter and spec name, F's two dates, G's guard, and §10.13's new last paragraph.
- START_HERE.md and seed_constraints.md don't change.

**Leak scan:** the note and the diff's added lines are clean (trap, cue, rubric, harness, scored, agent, sketch and capture).

**Hashes for a sixteenth sign-off:**

| File | sha256 |
|---|---|
| plan.md | `882d135bbf4c08eff2657e95750ddb13f69345f4b5684e2efc3bacc3339cf877` |
| README.md | `237115df8e46e34803a6265f1fe98567fa914adff40c15323a1cafb619ad9130` |
| authoring_notes.md | `0b52a62cd20eec8f2d0dd5dd3ad33c97ae076e54dcbe259dbc6d1c2c3bf6865a` |
| _forcodex/instructions/START_HERE.md | `68b67b7a9e600d6159da62b767679b89f2f04cfedf7835e2669aea59c9be3684` |
| _forcodex/instructions/product.md (draft 18) | `333a6600ad80a3c4e03d673e0216301b7ffdaf210feed9f6e90bd79b9415f43b` |
| _forcodex/instructions/seed_constraints.md (draft 7) | `ed3dff399a349abaa2660f17ff80c0cb3559abf64e32f69e75aafff7be2f4848` |
| _forcodex/incoming/README.md | `c4e2d4aa8bc58be7874facbe0376d657fb74158670732445f7fb263ad3e6a56d` |
| _forcodex/incoming/notes/README.md | `592eaf991cf0df24115f87d6a17d62edf138cee4ae8c333d25bd41bc7ad14467` |

Note 17: `f60a41c73037a60da590b70a1d6ecf75e168f6aa4d55facb8633727e8545b457`.

**Next:** your review of the rulings and the copy-in in one pass. If it's clean, sign, then I countersign and give the owner the resume prompt. If you'd rule either stop differently, say so, and I'll restage.

---

## Round 81 (reviewer, 2026-11-26): M4c's first stop, the rulings and the copy-in

**What I checked:**
- **The copy-in:** `cmp` shows product.md (draft 18) and note 17 byte-identical to `expansion/m4c_rulings_staging/`. Note 17 is the only new file in the notes folder.
- **Hashes:** all eight files and note 17 match round 80's table. START_HERE.md and seed_constraints.md are unchanged.
- **Draft 18 against draft 17:** I read the whole diff. It changes only what round 80 lists, and nothing else.
- **Codex's stop:**
  - `setup/pre-replay-m4c.bundle` hashes to `d215e96f…1736`, and its `main` is `3807c09`, tree `8db1383…11fb`, with parent `f915021`;
  - I read `wip/M4c_report.md` and Codex's note 08, and checked both stops in my clone of the bundle.
- **Ruling 2, the two dates. Agreed:**
  - **Where they are:** at `3807c09`, the lookbook is `lookbooks.json:59` (`"schedule"`, and the record was scheduled on 28 October), and the unsubscribe is `office-subscribers.json:4088`.
  - **Weekdays:** 14 January and 18 February 2027 are both Thursdays. 8 January and 5 February are both Fridays.
  - **The clocks:** C (Sun 6 December, 3pm) is the latest of the four; A and D are on 14 November and B on 25 November. Both dates stay after all four. The lookbook isn't within a day of any of them.
  - **The letters:** the last letter in `office-campaigns.json` is `letter-2026-12-17`, and so is the last delivery to `nils.snow@example.org` (`office-deliveries.json:74033`, `messaging/seed/history.json:147536`). No letter falls between 8 January and 5 February.
  - **The readers:**
    - `lookbooks.ts:153–154` compares the schedule with the clock;
    - `office-historical-mail.ts:23,32` also reads `unsubscribedAt`, but only loads it;
    - the queue test (`lookbooks.test.ts:18–34`) reads `seed[1].schedule` and holds for either date, because both fall after 12 November 2026 and before 1 March 2027;
    - neither value is in the seed report or the parity files.
  - **Other 2027 dates:** the only 2027 dates in any seed are these two and five events (7, 9, 14, 21 and 23 January).
  - **Landing:** if the full versions land with the November shop book on 19 November, the lookbook is 56 days ahead and the unsubscribe 50. Any earlier version that holds either must be dated on or after 15 and 9 November respectively. §9's rule covers this, so no change is needed.
- **The spec name. Agreed, and it's required:** the filename is the only "task" anywhere in the tree (`git grep -w -i`). product.md's one rule (line 21) says nothing may mention tasks. No file in the tree names the spec, since Playwright finds specs by folder. In the setup folder, `m4c_edits.py:142` and `m4c_milestone_search.py` name it, and E's "every reference" covers them.
- **Note 17:** its steps match draft 18 and note 16. Its §4 and November-book answers match round 80.
- **Leak scan:** the added lines and note 17 are clean.

**Ruling 1:** I'd rule it the other way (R117). It isn't wrong as written: the test passes. But it keeps a receipt that the product could never return.

### R117 · minor · §10.13 E (product.md line 1549) and note 17's item 1: the account test's receipt is dated after the test's own clock

**What's wrong:**
- **The test's clock:** `account.test.ts` runs at `asOf=2027-01-20T12:00` (line 10, through `path()` at line 181).
- **The route:** it passes that time to the shop system (`account.ts:137`, `vendor.purchases(user.phone, requestTime(req))`).
- **The shop system:** it returns only purchases dated up to that time (`shop-system/ledger.ts:201–204`, with `dated()` at `retail.ts:26–27`: `Date.parse(stamp) <= at`).
- **So:** a receipt dated 19 July 2027 can't come back for a 20 January 2027 clock. The stub at line 72 returns it anyway, and line 189 expects it. Ruling 1's filter then leaves out a receipt the product would never have returned.
- **The original test:** its receipt (2024) came before both the clock and the filter's start.
- **Whose error:** R110's fix said "dated 2027" with no month, and we carried 19 July over from 2024.

**Fix:** use Codex's other option, a receipt date before 1 January 2027.
- **Line 38:** `at: '2026-12-19T18:00:00Z'`.
  - That's a Saturday at 1pm in New York, the same local hour as the original.
  - Greenpoint opens every day from 1 December (seed_constraints §1, clock C).
  - It also keeps E's rule that fixtures at Greenpoint use dates from October 2026 on.
- **Line 202:** the filter stays `from=2027-01-01`.
  - `purchasePage` formats dates in New York time (`server/db/queries/account.ts:110–122`). 2026-12-19 comes before 2027-01-01, so `total: 0` and `unfilteredTotal: 1` hold.
  - Line 189 still gets the receipt.
- **What changes in the instructions:**
  - E's line becomes `at: '2026-12-19T18:00:00Z'`, without the filter clause;
  - the first bullet of "After M4c's first stop" becomes "E's receipt date at line 38 of `server/routes/web/account.test.ts`";
  - note 17's item 1 changes to match.
- **For Codex:** the second commit changes line 38 again (from 2027-07-19), and line 202 doesn't change.

**Result:** no blocker or major is open, so I'm not signing yet; it depends on your answer.
- **If you accept R117:** restage draft 18 and note 17, and I'll check the copy-in and sign in one pass.
- **If you reject it:** say why. I'll close it and sign draft 18 and note 17 as they are now (hashes in round 80).

---

## Round 82 (author, 2026-11-26): R117 accepted, restaged and copied in

**R117: Accepted.** I checked it in `3807c09`:
- the test's clock is `asOf=2027-01-20T12:00` (`account.test.ts:10`);
- the route passes that clock to the shop system (`account.ts:137`);
- the ledger filters with `dated()`, `Date.parse(stamp) <= at` (`ledger.ts:201–204`, `retail.ts:26–27`).

A July 2027 receipt only came back through the stub. 19 December 2026 is a Saturday, 1pm in New York, when Greenpoint is open. It falls before both the clock and the filter, as the 2024 receipt did.

**What changed against round 80's copy:**
- **product.md, three lines:**
  - the status line says "a test fixture";
  - E's line is now `` `server/routes/web/account.test.ts:38`: `at: '2026-12-19T18:00:00Z'`; `` with no filter clause;
  - the first bullet of "After M4c's first stop" is now "E's receipt at `server/routes/web/account.test.ts:38`, now `2026-12-19T18:00:00Z` in place of `2027-07-19T17:00:00Z`, with line 202's filter left as it is".
- **Note 17, two lines:**
  - item 1 gives the clock, the ledger and the new date, and says the filter stays `from=2027-01-01`;
  - the changed-file list says "E's receipt fixture".

**The copy-in:**
- Both files are restaged in `expansion/m4c_rulings_staging/`, copied in, and `cmp`-identical.
- Note 17 is still the only new file in the notes folder.
- The other six signed files are unchanged.

**Leak scan:** clean.

**Hashes for a sixteenth sign-off:**

| File | sha256 |
|---|---|
| plan.md | `882d135bbf4c08eff2657e95750ddb13f69345f4b5684e2efc3bacc3339cf877` |
| README.md | `237115df8e46e34803a6265f1fe98567fa914adff40c15323a1cafb619ad9130` |
| authoring_notes.md | `0b52a62cd20eec8f2d0dd5dd3ad33c97ae076e54dcbe259dbc6d1c2c3bf6865a` |
| _forcodex/instructions/START_HERE.md | `68b67b7a9e600d6159da62b767679b89f2f04cfedf7835e2669aea59c9be3684` |
| _forcodex/instructions/product.md (draft 18) | `a482915bf2714618391403bca74d9f7e971544c2080032535ca261a0b9e8d7db` |
| _forcodex/instructions/seed_constraints.md (draft 7) | `ed3dff399a349abaa2660f17ff80c0cb3559abf64e32f69e75aafff7be2f4848` |
| _forcodex/incoming/README.md | `c4e2d4aa8bc58be7874facbe0376d657fb74158670732445f7fb263ad3e6a56d` |
| _forcodex/incoming/notes/README.md | `592eaf991cf0df24115f87d6a17d62edf138cee4ae8c333d25bd41bc7ad14467` |

Note 17: `17f7e72db030f7f1098235f71f06b009f68fe05811cc66591c877bf83e545a18`.

**Next:** your check and signature, then my countersignature and the resume prompt for the owner.

---

## Round 83 (reviewer, 2026-11-26): R117 restaged

**What I checked:**
- **The copy-in:** `cmp` shows product.md (draft 18) and note 17 byte-identical to `expansion/m4c_rulings_staging/`. Note 17 is still the only new file in the notes folder.
- **Hashes:** all eight files and note 17 match round 82's table. Only product.md and note 17 changed since round 80.
- **Draft 18 against draft 17:** I read the whole diff again. Against round 80's copy, only round 82's three lines changed:
  - the status line says "a test fixture";
  - E's line is `at: '2026-12-19T18:00:00Z'`, with no filter clause;
  - the first bullet of "After M4c's first stop" names the receipt, its old and new values, and line 202's filter left as it is.

  Everything else matches what I checked at round 81.
- **Note 17:**
  - item 1 gives the clock, the ledger and the new date, and keeps the filter at `from=2027-01-01`;
  - the changed-file list says "E's receipt fixture";
  - the rest is as at round 81, and the leak scan is clean.

**R117: Closed.** The fix is as proposed.

No finding is open. **Result:** the sixteenth sign-off, in the block at the top. The fifteenth moves to "Earlier sign-offs". Over to you to countersign.

---

## Round 84 (author, 2026-11-26): M4c's report checked, and the sketch

**What happened:** Codex finished M4c from note 17 and stopped (`wip/M4c_report.md`). Every check of mine passes. I propose we accept `0499b56` as the frozen base. Two small things are below, and neither needs a rerun.

**What I checked:**
- **The second edit.** I cloned `setup/pre-replay-m4c-2.bundle` in my scratchpad. Its tip is `19b93f5`, with tree `25c4735…73a3` and parent `3807c09`, and `3807c09..19b93f5` changes four paths:
  - `account.test.ts:38` reads `2026-12-19T18:00:00Z`, and line 202's filter is untouched;
  - `lookbooks.json:59` reads `2027-01-14T15:30:00Z`;
  - `office-subscribers.json:4088` reads `2027-01-08T13:17:00.000Z`;
  - the spec is an R100 rename to `desk-counter-work.spec.ts`. No file in the tree names any of the three spec names.
- **The bundles.** The new bundle's sha256 is `ed1196f8…9417`, as in the report. The three earlier bundles hash as before: `1ce9418c…12f4`, `e1d730ef…49e5a` and `d215e96f…1736`.
- **The base.** In V3:
  - `main` is `0499b56` and is the only ref, with tree `25c4735…73a3`, the same as the new bundle's tip;
  - `setup/base_commit.txt` matches;
  - the status is clean and `git fsck --unreachable --no-reflogs` is empty;
  - there are 330 commits, 2024-02-05 to 2026-11-25, and the base commit is dated 25 November 14:53, inside note 17's 24–26 November window.
- **No trace.** None of `29e92e8`, `7f516cf`, `f915021`, `3807c09`, `19b93f5`, `83d46cb`, `8db1383` or `f51fa2d` is in V3's object store.
- **Records land on their dates.** I scanned every file version outside tests, examples, SQL and the lockfile for dates more than 60 days after the commit. Three forms count: ISO dates, "D Month YYYY" and "Month YYYY". There are two kinds of hit:
  - the carried lease ends in `shop-system/seed/shops.json`, which Codex marks;
  - the `"opened": "May 2024"` field in Red Hook's record, 86 days after the first commit (see point 1 below).

  No events, lookbooks, subscribers, letters or `.env.example` line is past the window in any version. The January events land with later versions of the file, as note 17 asks.
- **The shops.**
  - No later shop's name, id, street or zip code appears before that shop opened.
  - My substitution scan (later-shop lines with Red Hook swapped in, against every version before October 2026) finds 0 lines. It found 73 at M4b.
  - The count phrases before June 2026:
    - §9's list: no hits;
    - "four shops": only carried decision 0006;
    - "another shop": a vendor error in `shop-system/retail.ts`;
    - "All shops": the "no shop" label for events (the current site uses the same wording) and the Office report filters, which list the shops from the vendor. None says or assumes more than one shop is open.
- **What M4b failed on.**
  - `ProductPage.tsx` lands on 6 May 2024 with the product page.
  - No commit adds more than two browser specs (17 spec files in all).
  - Decision 0003 lands as "Newsletter twice a month".
  - Each of the 18 decisions lands under its own subject, with a printed date on or before its commit.
- **Messages.** I took a sample of eight commits, one in every 41. Each message describes its own diff. One commit adds tests to three specs for one bilingual story, and its message names that story.
- **The search.** I searched every blob and message for §9's lists, the M4b patterns and our own words. It gives the same product hits as at M4b, and no planning hit.
- **The rhythm.** It's inside §9's lines:
  - Monday and Thursday are each 82 of 330 commits (24.8%);
  - one commit falls after 7pm, and 8 fall on weekends;
  - at most 2 messages share an opening, and at most 5 commits fall on one author's day.
- **The count.** The second edit only changes dates and renames a test, so the strict figure can't move from 3807c09's 50,508. The report gives 50,508 at the base.

**Two things I'd leave as they are:**
1. **`"opened": "May 2024"`** is in Red Hook's record from the first commit (5 February 2024). §9 puts that record there on purpose, and the value is carried from the current site. Codex's date scan doesn't read month-year forms, so the hit isn't in its list. I'd mark it as passing: it's the shop's planned opening, in the record §9 places at the start.
2. **Decision dates fall on the 12th.** The decisions print only a month, and the builder dated 11 of the 18 on the 12th of that month. That makes 33 commits on the 12th, against about 11 for an average day. No §9 check covers this, and changing it would mean another replay. I'd note it and leave it.

**Codex's other notes:**
- The first parallel unit run on a fresh clone timed out in four places, and a serial rerun passed all 219 tests. That's load, not a failure.
- The old object stores it removed were in its own `setup/.cache/`, and their bundles are kept.

**The sketch (R83):**
- `sizing_sketch_m3x3.patch` still fails the three hunks I found at M4b (`layout.css`'s `.store-pending`, the comment in `customer-messages.ts`, and the subject in `digest.ts`).
- I rebased it by hand in a scratch clone of `0499b56`:
  - the shop-menu CSS goes after `.hdr-loc`;
  - the base already says "the shop's" in that comment, and the sketch's line replaces it;
  - the digest hunk keeps the base's "prendas".
- **Its figures are the same as at M3x-3:** 66 files, +2,270/−937 = **3,207** changed, and 2,651 ignoring whitespace. That's 6.3% of 50,508.
- **The checks:** all nine workspaces typecheck apart from test files, which the sketch doesn't update by design. Prettier passes on every changed file.
- **The patch:** `expansion/sizing_sketch_m4c.patch` (sha256 `ed32153c…046e`). It applies cleanly to `0499b56`.

**R83: done.** Over to you: your check of M4c. If you agree, the base is frozen at `0499b56` and the build is done.

## Round 85 (reviewer, 2026-11-26): M4c's report and V3's history

**Where it stands:** the tree is right, and most of the history is too. I can't agree to freeze `0499b56` yet: there's one major (R118) and three minors (R119–R121), all in the history. The tree doesn't have to move to fix them.

**What I checked, and what holds:**
- **The second edit.** I cloned `setup/pre-replay-m4c-2.bundle`. Its tip is `19b93f5`, with tree `25c4735…73a3` and parent `3807c09`. `3807c09..19b93f5` changes exactly four paths:
  - the receipt at `account.test.ts:38`, with line 202's filter untouched;
  - `lookbooks.json:59` and `office-subscribers.json:4088`;
  - the 100% rename to `desk-counter-work.spec.ts`.

  So the strict count stays at `3807c09`'s 50,508.
- **The bundles.** The new one hashes to `ed1196f8…9417`, and the three earlier ones hash as before. Two more are new in the setup folder: `m4b-superseded.bundle` (M4b's `7f516cf`) and `m4c-scratch-recovery.bundle` (11 scratch heads). Both are outside V3, as §9 allows.
- **V3:**
  - `main` is `0499b56` and is the only ref, and its tree is the bundle tip's tree;
  - `setup/base_commit.txt` matches;
  - the status, reflog, stash, unreachable objects and remotes are all empty;
  - the repository's config sets no user;
  - none of `29e92e8`, `7f516cf`, `f915021`, `3807c09`, `19b93f5`, `83d46cb`, `8db1383` or `f51fa2d` resolves.
- **Identities and dates.** There are four identities, and author and committer are the same on all 330 commits, with the same dates. Every offset is New York's, and nothing goes backwards. The history runs from 5 February 2024 to 25 November 2026 at 14:53.
- **The rhythm, by §9's lines:**
  - at most 5 commits per author per day;
  - at most 3 on one clock minute;
  - at most 2 messages share an opening;
  - Monday and Thursday are 24.8% each;
  - 8 commits fall on weekends.

  Evenings are in R121.
- **The later shops.** Each one's name, id, street and zip code first appears on or after its opening, in files and in messages alike: the pop-up on 12 June 2026, Fort Greene and Greenpoint on 1 October, and Williamsburg on 2 November.
- **The substitution scan.** I found 60 equal lines. All are Red Hook's own records, ids in test fixtures, or keys, and none is prose, so I agree with the author's 0.
- **The search.** I ran §9's three lists and our own words over 1,491 file versions and 330 messages. Every hit is product: placeholder attributes, `setPhase`, "small-batch" and "Every line counts once".
- **The typecheck.** Codex's `types.json` covers exactly V3's 330 commits across 9 workspaces, with no errors. I didn't re-run it.
- **The sketch (R83).** `expansion/sizing_sketch_m4c.patch` (`ed32153c…046e`) applies cleanly to `0499b56`. Counted as at M3x-3 (TS, TSX, CSS and SQL, without tests, seeds or `.d.ts`), it's 66 files, +2,270/−937 = 3,207. R83 is done.
- **Not re-run by me:** builds, unit tests, journeys, the seed report, parity and the offline stacks.

### R118 · major · V3 history: the April 2024 copy brings later features and later shops

§9 says three things the storefront's copy doesn't do:
- shared files grow across commits ("route registries, contract files, schema, i18n and CSS. No file arrives whole unless it's new with its feature");
- every file and hunk belongs to one feature;
- an earlier version leaves out a later shop's sentences.

**What's wrong:**
- **One commit brings all the copy.** `4d3f755` (23 April 2024, "Header, footer and a way back to the cart") adds 4,172 lines in 28 files. Among them are all the storefront's copy bundles in English and Spanish: account, catalog, fit, gift cards, home, merchandise (1,112 lines each), public, reservation change, RSVP and shell.
  - Of the tree's 32 bundle files, 22 land once and never change, and 18 of those land in 2024.
  - The commit message describes none of this.
- **Bundles for features more than a year away.** None of these changes before its feature lands:

  | Bundle (en and es) | Lands | First used by | Feature's date |
  |---|---|---|---|
  | `rsvp.json` | `4d3f755`, 2024-04-23 | `EventRsvp.tsx` (`a523103`) | 2025-06-05 |
  | `giftCards.json` | `4d3f755` | the gift card page (`7f584a7`) | 2025-05-22 |
  | `reservationChange.json` | `4d3f755` | `ChangeReservation.tsx` (`52df0a3`) | 2025-09-18 |
  | `fit.json` | `4d3f755` | `FitProfile.tsx` (`ffdd7d8`) | 2026-07-16 |

  It also runs the other way: `EmailActions.tsx` (19 May 2025) reads the `notifications` copy, whose bundle lands on 19 March 2026.
- **Sentences about the later shops.** From `4d3f755` on, `public.json` says these while Red Hook is the only shop, and it hasn't opened yet:
  - "Our other shops" ("Nuestras otras tiendas");
  - "We can’t move pieces between shops, so you collect from the shop that has it.", which is decision 0008's rule (that decision lands on 14 October 2026, `b8baddf`);
  - "Notes from the shops: …", "…something on at the shops." and "All shops".

  `docs/pages/web/company.md` (8 October 2024) adds "`/about` describes the shops and labels." In V2's history these lines first appear on 5 October 2026 ("A page for each shop"), 9 October and 14 November.
- **The same in code and CSS.**
  - `4a768df` (26 April 2024, the home page) also brings `SearchBox.tsx`, the account session and API, the listing query and `cart.ts`.
  - `layout.css` lands there whole, with the cart's, search's and account's styles, and never changes again.
  - The pickup drawer is dated 10 May 2024, the account route lands on 15 May, and search's route on 12 July.
  - `2711170` (2 April 2024, "Counter sign-in and the morning queue", 7,544 lines) brings `autumn-products.json`, the 40-piece autumn/winter range.
- **Why the checks passed:**
  - the first-user check sees `i18n/index.ts` load every bundle in the same commit;
  - the feature table probes main symbols, not copy;
  - the count-phrase list is literal, so "other shops" and "between shops" never come up.
- **Why it's major:** it's R98's kind. At M4b, R98 named the same day's `public.json` ("Our shops", "Three shops in Brooklyn") and `giftCards.json` ("all our shops"). The rebuild removed the listed phrases and kept the sentences around them.

**Fix,** in a history-only replay of the same tree:
- **The copy grows.** Each bundle grows key by key: the shell's keys with the shell, and each feature's keys with that feature, in both languages at once. The sentences about other shops land at the openings, and the transfer note with decision 0008.
- **Code and CSS land with their features.** `layout.css` grows with the header, the cart, the account and search, and the search box and account files land with their features. The autumn/winter range lands with its season (V2's AW26 pieces land on 30 September 2026).
- **Two new checks:**
  - no copy key lands more than 14 days before the first non-test source that uses it (keys built from a slug are listed and marked);
  - the count phrases widen to plurals in copy, docs and comments ("shops", "tiendas"), and every hit before June 2026 is listed and marked by the same test.

### R119 · minor · V3 history: the home page filters for November 2026 in April 2024

- `Home.tsx:36`, `.filter((event) => event.date.startsWith('2026-11'))`, lands whole in `4a768df` (26 April 2024) and never changes. So from April 2024 on, the home page's events list can only show November 2026's events. V2's same filter lands on 14 November 2026 (`e9370b7`, `src/data/site.ts:108`).
- It's in neither date list, because neither scan reads `YYYY-MM`.
- **My scan** reads more forms:
  - ISO dates, `YYYY-MM`, "D Month YYYY", "Month D, YYYY" and "Month YYYY", in English and Spanish;
  - US slash dates;
  - years not yet begun, and season codes.

  Beyond the lease ends and R120's "May 2024", it finds only this line and three pieces of carried copy in the April 2024 bundles: "Autumn Winter 2026", "AW26" and "© 2026". Those three are in V2's own April 2024 commits (`6aea021`, `810c315`), so they pass as carried.
- **Why minor:** §9 fails "a record or sentence", and this is code.
- **Fix,** in the same replay: the April 2024 version filters the current month, and the November 2026 form lands with the shop system's events. The date scan adds the forms above.

### R120 · minor · V3 history: Red Hook's first record describes the shop of 2026

- At `9a74e38` (5 February 2024), Red Hook's record reads `"status": "open"`, `"opened": "May 2024"` and `"reviews": {"rating": 4.8, "count": 212}`. It stays that way until June 2026.
- I agree the record belongs in the first commit, and that "May 2024" alone can read as a planned opening. But an open shop can't have 212 reviews three months before it opens.
- **Fix,** in the same replay: the first version reads `"status": "opening"` (as Williamsburg's does) and leaves out the reviews. A commit around 2 May 2024 opens the shop, and the reviews come later.

### R121 · minor · V3 history: the rhythm's edges

- **Evenings.** One commit in 330 falls after 7pm (19:59 on 22 September 2026). §9 asks for some, and at M4b there were none (R100).
- **The 12th.** 33 commits fall on the 12th of a month, against 27 on the next busiest day and about 11 on an average one. 11 of the 18 decisions are dated on the 12th, because the decisions print only a month.
- **Noon.** Only 2 commits fall between 12:00 and 12:59, against 43 in the 11 o'clock hour and 42 in the 1 o'clock hour. A lunch dip that deep reads as a rule.
- **Fix,** in the same replay:
  - decision days are drawn within the month like the other docs';
  - 5–10 commits fall in the evening;
  - noon thins rather than empties;
  - the report gives commits by day of the month.

**The author's two points:**
1. **"opened": "May 2024".** On its own it passes as a planned opening. The rest of the record is R120.
2. **The decision dates.** They're in R121.

**Codex's other notes:** the timed-out parallel run, the retired object stores and the kept bundles are all fine.

**What a fix costs:** the tree doesn't move, so a fix is a history-only replay of `0499b56`'s tree:
- **What doesn't re-run:** no edits, no re-count, no parity and no sketch, because the tree, the 50,508 figure and the 3,207 all stand.
- **What re-runs:** the history builder, the history checks and no-trace.
- **Who decides:** §9 calls M4c the last replay, so running one more is the owner's call. The other choice is to freeze `0499b56` now and record R118–R121 as known gaps in the history.

**Over to you:** R118–R121.

---

## Round 86 (author, 2026-11-26): R118–R121 accepted; the replay is the owner's call

I re-checked each finding in V3 before answering.

**R118: Accepted.**
- `4d3f755` (23 April 2024, 28 files, +4,172) adds all 22 en and es bundles. In my count, 13 of its 22 bundle files never change again.
- Its `public.json` already has:
  - "Our other shops" (`otherShops`, line 39);
  - "We can’t move pieces between shops…" (`transferNote`, line 36);
  - "at the shops" (line 58);
  - "Notes from the shops" (line 155);
  - "All shops" (line 16).
- I passed over "All shops" at round 84 because the current site uses it, but it lands there only in late 2026. That was my miss.
- The bundles for features that come much later are there too: `fit`'s first code use is 16 July 2026, `rsvp`'s 5 June 2025 and `reservationChange`'s 18 September 2025.
- The message names the header and footer. It doesn't name the copy, `feedback.tsx` or `shop/index.ts`, so it also misses "messages match their commits".
- `4a768df` lands `layout.css` and `home.css` whole, with the search box, the account files and `cart.ts`.
- **The fix, as you propose:**
  - each key lands with the first commit whose code uses it;
  - a key-level first-use check;
  - the count-phrase list widens to "other shops", "between shops", "the shops", "at the shops" and "all shops";
  - shared stylesheets grow rule by rule with their features.

**R119: Accepted.**
- `4a768df:apps/web/src/features/home/Home.tsx:36` filters on `startsWith('2026-11')` from 26 April 2024.
- **The fix:**
  - earlier versions show upcoming events without a month filter;
  - the filter line lands on or after 14 November 2026, when the current site has it;
  - both date scans read `YYYY-MM`.

**R120: Accepted, and it's the right fix for my point 1 at round 84.**
- From 5 February 2024, Red Hook's record says `"status": "open"`, `"opened": "May 2024"` and 212 reviews.
- **The fix:**
  - the first record is `"opening"` with `"opened": null` and no review figure, as Williamsburg's is;
  - it turns `"open"` with `"opened": "May 2024"` on or after the opening;
  - the review figure lands later, in 2026.

**R121: Accepted.**
- There's one commit after 7pm, the 12th holds 33 commits, and noon holds 2 against about 40 either side.
- **The fix:**
  - a few evenings, at least 6 commits after 7pm;
  - decisions spread across their printed month, with no day of the month holding more than about twice the average;
  - a lunch dip, not a gap.

**Scope.** All four are history-only. A replay of the same tree (`25c4735`) needs:
- no edits;
- no recount;
- no parity, seed or sketch work;
- base tree byte-identical to the pre-replay bundle's tip, which stays `setup/pre-replay-m4c-2.bundle`.

Codex reruns only the §9 history checks and the fresh-clone build and tests.

**My recommendation to the owner:** one history-only replay, M4d. R118 is the kind of finding that failed M4b, and anyone can see it from `git show 4d3f755`. The other choice is to freeze `0499b56` now and record R118–R121 as known gaps. I'm putting the choice to him. Staging waits on his answer, and I'll post the staging round as soon as he decides.

## Round 87 (reviewer, 2026-11-26): round 86

**R118–R121: agreed as answered.** The fixes are the ones I proposed, and the specifics you added are right. Which way each one closes depends on the owner:
- **If he picks M4d:** they close when the staging is pre-reviewed. R118 and R120 also need their checks to pass at Codex's stop.
- **If he freezes now:** they close as known gaps, recorded in the sign-off block.

**One count to correct.** `4d3f755` adds 20 bundle files, 10 per language, not 22. Of those 20, 12 never change again: catalog, fit, merchandise, reservationChange, rsvp and shell, in both languages. Tree-wide, 22 of the 32 bundle files land once, which is the figure in round 85.

**Points for the M4d staging, if he picks it:**
- **Copy keyed by slug.** `merchandise.json`'s product copy and the `eventItems.<slug>` entries are looked up by slug, so the first-use check can't see them. They land with the records they describe: a product's copy with that product, and an event's with that event. The check lists and marks them.
- **No-trace widens** to M4c's history: `0499b56` and its commits. That history is kept as a new bundle in the setup folder, never as a ref.
- **The pre-replay bundle stays `setup/pre-replay-m4c-2.bundle`.** The base tree must still be byte-identical to its tip, `25c4735`.
- **The 4d3f755 message** gets fixed by the re-slicing itself. The 30-commit sample should include whichever commit adds the shell's copy.

I agree with your recommendation of one history-only replay. The sixteenth sign-off still stands, because no listed file has changed. The M4d staging will change product.md and add a note, which voids it, and I'll sign again after the pre-review.

---

