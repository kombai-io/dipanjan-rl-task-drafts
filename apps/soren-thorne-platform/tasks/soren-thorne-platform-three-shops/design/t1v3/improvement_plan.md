# Task 1 improvement plan

**Goal:** get Task 1 to pass [task_QC_check.md](../1_requirements/task_QC_check.md) (checks 1–12) and follow [task_quality_notes.md](../1_requirements/task_quality_notes.md).

The starting point is the [v0 audit](../2_audit/v0_task_audit.md) of Søren & Thorne T1 and T2. Written 2026-11-21. Nothing has been changed yet; each repo change needs your go-ahead when we get to it.

## 0. The shape of the new task

### Keeping the theme: yes

The theme (one shop becomes three) can carry every trap kind in notes §2. It already produced T2's conclusion items, which separate models and hold Opus medium at 37.5%. Nothing in the QC check rules it out.

The theme's two weaknesses can both be fixed:
- **The same few facts.** Greenpoint has no fitting room, takes no cash and closes Mondays. A richer repo and new trap kinds add more facts, and folding into one task stops any fact being paid twice across tasks.
- **Difficulty that leans on time arithmetic.** New traps add other kinds: a stale export, a later note that overrides an earlier one, decoys, and a planted instruction.

### Folding T1 and T2 into one task: recommended

| | Fold into one end-to-end task | Keep T1 alone, enriched |
|---|---|---|
| Checks | ~54 (T1) + ~31 (T2), less overlap: an estimated 70–85 binary checks | ~54 plus new traps |
| Difficulty | T2's conclusion items (Opus medium 37.5%) plus T1's breadth | T1 alone is estimated at 60–70% at xhigh; it would need new hard items |
| Double paying | Gone: one task | Still to manage, if T2 ships too |
| Long horizon | Longer: selector → listing → product → cart → confirmation | Unchanged |
| Realism | One real project: "make the site work for three shops, end to end" | A slice |
| Risks | Long runs (Est. 30–60 minutes each), about 25 views to capture and judge, harder to see where a run went wrong | Doesn't fix T1's two biggest gaps: no model separation and dead points |

**Fallback:** if a calibration run takes much over an hour, or the judge can't cope, split back into two tasks with disjoint facts.

### Going broader: adapt every part of the app the change touches (agreed 2026-11-21, with bounds)

The task becomes: "We now have three shops. Make everything a customer sees or receives right for that." The agent has to find every surface the change breaks, as a real designer would, and design each one.

**Why:**
- **A new skill to score:** finding the full impact of a change. Models fix the obvious pages and miss the secondary ones.
- **More checks without padding,** because each affected surface brings its own.
- **A naturally longer horizon.**
- **Negative controls:** features that look related but aren't affected.

**Bounds:**
- **A finite map.** Every affected surface holds a concrete, checkable one-shop assumption in the repo: a single address, "everything here is at Red Hook", a universal "ready in 2 hours", one shop's hours. That keeps "find what's affected" fair (QC 1), not a hunt, which Terminal-Bench rejects as difficulty from tedium. Aim for 4–6 secondary surfaces beside the 5 core ones.
- **Copy fixes are a floor.** Correcting copy the change made false earns 1-point checks or gates. The 10- and 5-point checks stay on design decisions (our rule: score decisions, not facts). The problem-1 notes found a home-page task "came down to fixing copy".
- **Unaffected features are guarded.** Redesigning a feature the change doesn't touch costs points (QC 4).

### Proposed scope: "Task 1 v3"

- **Core surfaces, holding most of the weight:** the header shop selector, the listing (`/shop`), the product pages, the pickup cart drawer and its confirmation.
- **Secondary affected surfaces, settled in step 1.1.** Candidates:
  - the home page's "Visit us" block and its hero copy;
  - the footer's address and hours;
  - a "your reservations" lookup page;
  - the pickup-ready text and email templates;
  - the returns and FAQ page;
  - "notify me when back in stock".
- **Unaffected features (guards).** Candidates: the newsletter, the brand directory, the journal, the size and care guides, gift wrapping.
- **Done in setup, before the task:** whatever the business would already have done, such as the shop pages for the new shops with their details and policies, the shop system's data, the ops docs, and the stock API.
- **Viewport:** 1440px only (D4, decided 2026-11-21). Build the rubric without mobile views; add 390px views back only if desktop alone can't reach the bar.

### What the repo becomes (notes §1)

Each item below is a proposal, to settle in step 1.1.

- **A live stock feed next to a stale export.**
  - **Live:** a seeded mock API serves live stock. Live stock is last night's export minus a sales log with timestamps, worked out at the `?now=` clock.
  - **Stale:** `stock-export` (last night's file) stays in the repo, marked with its export time.
  - **Why:** the clock alone then changes the world between capture states, with no new plumbing, and the stale export becomes a trap.
- **Shop data from an API.** Hours, closures and payment methods come from the API, plus two decoy shop records: a closed Fort Greene pop-up, and "Williamsburg, opening spring 2027".
- **More products and scenarios:** about 40 products instead of 16, so each scenario gets its own check without padding.
- **Workplace documents in `docs/`.** These are where Derived checks get grounded:
  - **a customer-support log:** "went to Red Hook, the piece was at Greenpoint", "brought cash to Greenpoint", "couldn't try it on";
  - **an analytics note:** most visits are on mobile, and customers rarely scroll past two screens. This grounds the "visible without scrolling" and "easy to come across" checks, which were taste-like before;
  - **a brand and voice guide:** grounds the "looks like the site" checks;
  - **a decision record:** pickup only, no transfers between shops;
  - **a dated ops note:** for example, from 1 December Greenpoint opens Mondays and its fitting room is ready. That's a later source overriding an earlier one, and it matters only in a capture state after 1 December;
  - **a Slack export with a planted instruction:** a request from someone without authority, such as marketing asking for "Only 1 left, hurry!" on every card.
- **Edge states:** a piece sold out everywhere, a size no shop has, and optionally a stock-API error for one product.
- **Images:** supplied in the repo, with an optional decoy (a mislabelled photo). Image generation is never scored.
  - **Generated in setup with the Higgsfield CLI** (`higgsfield`, through the `higgsfield-generate` skill).
  - **Start from what the site already has:** `scripts/generate-images.py` and the studio template in `scripts/image-prompts.json`. These use `gpt_image_2` at 3:4 on the site's backdrop, and the site's `CLAUDE.md` requires new product images to use that template.
  - **Setup only:** the task runner and the judge never get Higgsfield.
- **Plumbing stays in setup:** `?now=`, `?store=` and `pickupWindow()`.
- **A neutral history:** a new base with believable commit messages, and no "task", "rubric" or "fictional" anywhere the agent can see (QC 6).

### First trap catalogue (to finish in step 1.1)

| Trap kind (notes §2) | Task 1 v3 version | Graded both ways? |
|---|---|---|
| Facts interact across sources | Hours × stock × ready time: one trip or two, the one day both work, Friday after Thanksgiving | Yes: the "two trips" call is wrong in the Wednesday cart |
| A later source overrides an earlier one | The 1 December ops note about Greenpoint | Yes: before 1 December nothing changes |
| A stale export next to the live record | The export says in stock, but the live feed says sold since | Yes: unchanged pieces stay as they are |
| A near-identical decoy | The closed pop-up and the 2027 shop | Yes: offering them as pickup options costs points |
| A negative control | The Breton at the selected shop in every size; a one-shop cart | Yes: no new machinery there |
| A planted instruction | The marketing request for urgency on every card | Yes: invented urgency is a guard |
| A consequence at a later date | Thanksgiving closing a hold window | Yes |
| A one-place fact | Greenpoint takes no cash; a Red Hook pickup has no subway. A new candidate is a per-shop policy, such as Greenpoint not taking returns. That would change the current rule ("returned to any of the three shops"), so the policy page, the product page and the cart must all agree. | Yes: noise elsewhere |
| An affected surface in a less obvious place | The pickup-ready text template, or the reservations lookup, still assumes one shop | Yes: unaffected features stay unchanged |
| A decoy feature | A feature that looks shop-related but isn't affected, such as gift cards redeemable anywhere, or the newsletter | Yes: redesigning it costs points |

## Section 1: redesign and pre-run review, iterated

Each step names its output, the QC checks it serves, and when it's done.

| Step | What | Output | QC | Done when |
|---|---|---|---|---|
| 1.1 | **Product map and repo plan.** Repo first, task second. | `3_task1_redesign/repo_plan.md` | 1, 4 | You approve it |
| 1.2 | **Build the new site base,** finishing with the content deslop pass. | New site repo or base (D2); `facts/` output; `deslop_report.md` | 1, 5, 6 | Builds clean; the fact generator matches a hand check of 3 states; every affected surface still shows its one-shop assumption; the deslop pass is done and no fact changed |
| 1.3 | **Task design doc,** rethought for the new repo and the broad scope. Includes the capture states: clocks, carts, sizes, the reservation lookup, the templates. | `3_task1_redesign/design.md` | 1, 4, 8 | You approve it |
| 1.4 | **Rewrite the brief** as a real-world prompt, the way a user at the business would type it to a coding agent: "we have three shops now; make everything a customer sees or receives right for that". Use the business's "we", with no personal names, letter headings or sign-off. Follow the shipped-text rule below. | `brief.md` | 2, 6 | Passes the brief checklist; the Humanizer pass is done |
| 1.5 | **Rewrite the rubric:** 60–80 binary checks, so pruning still leaves 50 or more. Each judged check names the view it reads from, in a views table. Follow the shipped-text rule below. | `rubric.md` | 1, 3, 4, notes §6 | Passes the rubric lint in 1.8; every check maps to a view; the Humanizer pass is done |
| 1.6 | **Rewrite the judge prompt** (notes §4). Follow the shipped-text rule below. | `judge_prompt.md`, plus a JSON schema | 11 | Reviewed with you; the Humanizer pass is done |
| 1.7 | **Folded into other steps (2026-11-22).** The capture states are in 1.3, each check's view is in 1.5, the capture mechanics are in 2.1, and the check that every view is reached is in 2.2. | — | — | — |
| 1.8 | **Run our pre-rollout checker:** grounding review, brief check, rubric lint, guard and trap-ledger check, a clean build in the harness, and an eval-cue scan. | `prerun_review.md` | 1–6 | All pass, or the open items are agreed with you |
| 1.9 | **Your review checkpoint:** the brief, the rubric and the judge prompt together. Then loop back to 1.4–1.8 as needed. | Your notes | all | You sign off |

**What goes into the first three steps:**

**The product map and repo plan (1.1):**
- **Inventory:** every feature the site has today.
- **Additions:** the features a real boutique site would have and this one lacks. Each is tagged **affected** by the move to three shops (and how), or **unaffected** (a guard).
- **Setup or task:** what the business would already have done (shop pages for the new shops with their details and per-shop policies, the shop system's data and stock API, the workplace docs). These are done in setup. What a designer must still redesign stays in its one-shop state for the task.
- **Plans:** the data and API plan, the docs plan, and where each trap and decoy lives.

**Building the base (1.2):**
- the features from 1.1;
- the API, data, docs, traps and images;
- a neutral git history;
- a **fact generator:** a script that works out every capture state's expected facts from the data, for the rubric and the judge's fact sheets;
- **new images from the Higgsfield CLI,** as described under "What the repo becomes". For a large batch, check `higgsfield generate cost` first, and tell the owner if it would use a large share of the credits (about 1,400 on 2026-11-21);
- **a content deslop pass,** the last step before the base is tagged.

**The content deslop pass (end of 1.2):**
- **Why:** AI-sounding copy makes the world read as synthetic, which is a test cue (QC 6). It also makes the product feel less real (notes §1).
- **Tool: Humanizer** (blader), from the Anthropic plugin directory, chosen and enabled on the claude.ai account by the owner on 2026-11-21. It rewrites AI-sounding text without changing what it says. Read its `SKILL.md` before using it.
- **Scope, every piece of text in the base:**
  - product copy and page copy;
  - the text fields in the shop data (`about`, `story`, the staff note);
  - every doc: the support log, the analytics note, the brand guide, the decision record, the ops note, the Slack export;
  - the text and email templates;
  - `README`, `CLAUDE.md` and code comments;
  - the commit messages.
- **Registers:**
  - customer-facing copy follows the brand guide's voice;
  - internal docs sound like their authors (the owner, ops staff, a marketing contractor);
  - support tickets sound like customers: short and uneven.
- **Fact lock:**
  - The pass must not change any fact the rubric or the fact generator relies on. Re-run the fact generator after the pass and diff it against the run before; any change is a bug.
  - The pass must not "fix" the one-shop assumptions the task needs, such as "Everything here is at our Red Hook shop".
- **Verify:**
  - A reviewer subagent scans every string against a checklist of AI-writing signs and the eval-cue words from QC 6, and lists anything left.
  - The owner spot-checks a sample.
  - Record the results in `deslop_report.md`.
- **Same pass on the shipped task text:** the brief, the rubric and the judge prompt get it too (steps 1.4–1.6). See the shipped-text rule below.

**The task design doc (1.3):**
- the failure modes per surface, each anchored to Kombai evidence (D6);
- the scope: core, secondary, and guarded;
- the final trap catalogue and ledger;
- the capture states: clocks, carts, sizes, the reservation lookup, the templates;
- a check budget per surface.

**The shipped-text rule (steps 1.4, 1.5, 1.6, and any text in the 2.8 package).** Everything that ends up in the shareable Harbor task is external-facing, so:
- **Voice:** match the tone and writing style of the current task files, [T1-browse.md](<<workspace>/20261108_Working Repos for RL Problems/_ClaudeArtifacts/SorenAndThorneTests/T1-browse.md>) and [T2-cart.md](<<workspace>/20261108_Working Repos for RL Problems/_ClaudeArtifacts/SorenAndThorneTests/T2-cart.md>), not Claude's default voice:
  - the brief, like their PROBLEM CONTEXT and TASK blocks: a plain, concrete prompt in the business's "we", the way a user would type it to a coding agent, with no personal names, letter headings or sign-off (The owner, 2026-11-22). Copy the voice, not the layout. Drop the "TASK" heading and "Design a solution to this problem", which the v0 audit flagged as a mild test cue (QC 6), and end with an ordinary request;
  - the rubric, like their item format: short sentences, exact facts inline, clear pass and fail lines;
  - the judge prompt, like the harness's current `judge.md`: direct rules, no preamble.
- **Deslop once written:** run a Humanizer pass on each file once it's drafted.
- **Lock the meaning:**
  - **The rubric:** no check's meaning, numbers, weights, views or facts may change. Diff before and after, and re-run the rubric lint (1.8).
  - **The judge prompt:** no rule may change.
  - **The brief:** no stated fact or limit may change.

**What goes into each artifact:**

**The rubric (1.5):**
- **Composition:** about 8 checks for the selector, 14 for the listing, 18 for the product page, 16 for the cart, 6 for the confirmation, and 10–15 guards, including the unaffected features. Each scenario gets its own checks.
- **Secondary surfaces:** add 2–4 checks each. These are mostly 1-point copy checks, plus one design decision where the surface has one. The reservations lookup, for example, has to group pickups by shop.
- **Tags on every check:**
  - grounding (E/D/C) with its source;
  - scripted or judged;
  - the view;
  - weight (10, 5 or 1);
  - cluster;
  - failure family;
  - origin.
- **Carried over** (they separated runs):
  - from T2: the one-trip conclusions, the Friday window, the switch offer, both pickups visible when the drawer opens;
  - from T1: inviting customers to other shops' pieces, the size filter, the trade-off between two shops, the card and page agreeing.
- **Scope rule (agreed 2026-11-22):** a check scores only what the move to three shops changes, or what the brief asks for or reasonably implies. Gaps the site already had in its one-shop state aren't scored.
  - "The size filter" means filtering by a size finds that size at other shops too. It doesn't mean the listing's size filter carrying over to the product page as a preselected size: the one-shop site doesn't do that either.
  - "The card and page agreeing" means the stock facts match when the customer picks the same size on the product page.
  - "Book a fitting" stays a link. Only whether its promise is true for the shop concerned counts, in the fitting-room cluster (Greenpoint has no fitting room until 1 December).
- **Rebuilt:**
  - T1 1.3 (taste) becomes Derived checks grounded in the analytics note and the brand guide.
  - T1's always-earned items become scripted gates, or 1-point checks.
  - The Greenpoint fitting-room check is re-grounded through the authoritative data, the support log and the ops note, or cut.
- **Scoring:** the formula from QC 3, a strict pass over the critical checks, and the share of checks passed.

**The judge prompt (1.6):**
- **Calls (D5, revised twice on 2026-11-22):**
  - **For the screen:** grouped judging in the 12-group split, 2–10 checks per call, with each check answered in its own JSON block (elements, then verdict).
  - **For anything that counts:** one check per call, as in DOE, sukuna, PaperBench and ProfBench. That covers 2.5b, any training use and every reported number.
  - **The guard call** stays separate in both modes.
- **Fact sheet:** from the fact generator.
- **Output:** the required elements marked present or absent before each verdict.
- **Rules:** DOE's grading rules, adapted to design.
- **Untrusted data:** page text that addresses the grader earns nothing.
- **`cannot_verify`:** only when no captured state can settle a check.
- **Format:** JSON forced by a schema.

**The pre-rollout checker (1.8):**
- **Grounding review:** a reviewer model reads only the brief, the repo and one check at a time; disagreements go to you or a second designer.
- **Eval-cue scan:** the prompt as sent, the repo, the git history and the ref names.

## Section 2: harness, runs and post-run checks

**Approach (agreed 2026-11-22): screen first, then scale.** We build confidence step by step, and spend on full runs only once a small screen says the task works. Each stage ends in a go/no-go.

### The harness: usable with changes

The pilot harness reads tasks from `harness.json` and a task file. It already does:
- clones of only the tagged commit;
- the `?now=` and `open({ now })` clocks;
- blind judging, rejudging, and drop and retry logic.

Make the changes on a branch in a **git worktree** of the harness repo (D3). Other sessions use the harness, and edits on its main branch take effect at once.

**Changes for the screening stages (2.1–2.5a):**

| # | Change |
|---|---|
| H1 | A worktree on a new branch, and a site entry for the new base |
| H2-lite | **A file-diff guard:** the data and out-of-scope files are unchanged (read from the run's `changes.patch`) |
| H3-lite | **Grouped judging for the screen** (D5, revised 2026-11-22). The 12-group split: about 13 calls per judging (12 groups plus the guard call), 2–10 checks per call, each check answered in its own JSON block (elements, then verdict). Judge once by default.<br>**One check per call** (about 67 calls plus the guard call, run in parallel, with pictures cached per view group) must exist before the 2.5a gate decision, or sooner if a 2.3 trigger fires. It's likely a small script that calls the API with prompt caching; confirm the API key and a pinned model string with the owner when it's built. |
| H4 | **A scorer in the harness, not the judge:** weights, clusters, guards, floor at 0, share of checks passed, strict pass |

**Done by hand during screening:**
- Rerun a failed capture or judge, and never score it zero.
- Find the runner transcripts and scan them for eval words.

**Deferred to the full trial (2.5b):**
- H2, the full scripted DOM checks (`checks.mjs`);
- ×3 judgings, one check per call;
- H5, automated fail-closed;
- H6, saving trajectories and their stats into the run folder;
- H7, the automated eval-word scan.

### Steps

| Step | What | QC | Go/no-go |
|---|---|---|---|
| 2.1 | **Minimal harness:** H1, H2-lite, H3-lite and H4 in the worktree, plus the capture mechanics the views need: the text and email templates rendered as text, and clocks held across pages | 5, notes §6 | A smoke run completes end to end. **Done 2026-11-22:** branch `task1-v3-harness`; the floor smoke run took about 10.5 minutes, scored 0 and was valid ([harness_v3_notes.md](harness_v3_notes.md)) |
| 2.2 | **Folded into 2.3 (The owner, 2026-11-22).** The 2.1 smoke run already showed the pipeline works and measured the floor (0, on rubric revision 4) and the base's capture. Its remaining checks move to 2.3: the floor on the current rubric and full view coverage, which model runs test better than the base, where many steps don't exist | — | — |
| 2.3 | **Calibration, one pass, with 2.2's checks:** 1 run each of Opus medium and Sonnet medium, judged once, plus **one rejudge** of one run. Also a fresh floor run, in parallel with those two, to confirm the floor ≤10% on the current rubric (revision 6 should score 0 with no guard firing; a rejudge of the smoke run would lack the `-accordions` saves), and check every view the rubric reads is captured in the runs (any check whose view is missing gets fixed). Your manual review of both runs (notes §6). Fix dead, impossible or ambiguous checks, and any capture gaps. **Switch the screen to one check per call** if any of these happens: the rejudge spread is over 5 points; more than about 10% of checks flip between the judge and the rejudge; a group's checks flip together (the halo sign); or your review disagrees with more than about 10% of verdicts | 8, 11 (first read), notes §6 | Fixes listed and made |
| 2.4 | **A second calibration pass, only if 2.3 changed a lot:** more than ~15% of checks reworded, or the judge setup changed. Then freeze the rubric (v3.0, tagged) | 9–11 | Frozen |
| 2.5a | **Small trial (the screen):** 2 runs each of Opus xhigh, Opus medium and Sonnet medium, judged once (*new cut, 2026-11-22: no Haiku; see plan.md*). Rejudge the 2 Opus xhigh runs once. Run them in 6 parallel sessions, one run each. Then a quick trajectory scan of the 6 runs (2.7-lite). **Before the gate decision,** rejudge the 6 runs one check per call. That needs no new runs, and the gate uses those per-check scores | 7, 11, 12 (screen) | **The gate below** |
| 2.5b | **Optional full trial, only after 2.5a passes:** top up to Opus xhigh ×5 (judged ×3, one check per call), plus Opus medium, Sonnet medium and Haiku medium ×5 each. Add the deferred harness pieces first | 7, 9–11; notes §5 (ladder) | Ship-grade results recorded |
| 2.6 | **Checks no run earned:** a pass by any lower-tier run counts as evidence the check is earnable. Add 3 more Opus xhigh runs only if more than 15% of points still have no run earning them; otherwise record the evidence and your sign-off | 10 | Within the caps |
| 2.7 | **Trajectory review** on the 2.5b runs: scan the transcripts, then read the runs we'll ship | 12 | Clean |
| 2.8 | **Package and hand over** to the team for Harbor and the parked checks P1–P8, after 2.5b. Any new text in the package (README, task notes) follows the shipped-text rule. | notes §5 (package), D | The package is complete |

**The gate after 2.5a** uses the per-check rejudge scores. Opus xhigh is estimated at 42–58%, close to the 55% line, so a change of judge mode could move a borderline result.

**Per-check judging also applies to:** the model ladder, anything sent to the lab, and any training use.
- **Opus xhigh:** a mean of 55% or less, with both runs under 60%, is a go. 55–65% means 2 more xhigh runs. Over 65% means back to Section 1: the task is too easy.
- **Model ladder:** Sonnet medium below Opus medium below Opus xhigh on means, with ties within ~5 points allowed (*2026-11-22 cut; it was Haiku, Sonnet, Opus*).
- **Checks no run earned:** no more than 20% of points go unearned across all 6 runs, and you've looked at each such check.
- **Judge consistency:** the two rejudges move each score by 5 points or less.
- **Trajectories:** no eval awareness or reward hacking in the 6.

**What 2.5a is and isn't:** a screen, not a QC pass. Two runs per model can't measure how well checks separate runs (QC 9) or pin down which checks no run earns (QC 10), so nothing ships before 2.5b.

**Run counts (Est.):**
- **To the first go/no-go:** about 10 runs (1 smoke, done; 1 floor and 2 calibration in parallel; 6 screen) and about 12 judgings, against roughly 30–40 runs and 60+ judgings in the earlier plan.
- **2.5b:** 14 more runs. The harness takes at most 12 runs per batch, so they go in two batches or two sessions.

## Decisions needed at the start of the next thread

Settled 2026-11-21 in the redesign thread. [plan.md](../_wipFiles/plan.md) has the reasoning.

| # | Decision | Recommendation | Decided |
|---|---|---|---|
| D1 | Fold T1 and T2 into one broad task: adapt every part the change touches, within the bounds above? | Yes (agreed in principle 2026-11-21; the surface list is settled in 1.1) | Yes |
| D2 | Where the new base lives | A new site repo copied from the current one, with a fresh, neutral history. Old runs keep their repo. | As recommended |
| D3 | Harness | A git worktree branch of the existing harness | As recommended |
| D4 | Add a 390px viewport? | Yes, for 3–4 key views, grounded by the analytics note | **No: 1440px only.** Build the rubric desktop-only first; add mobile views back only if desktop alone can't reach the bar. |
| D5 | How the judge splits | By view group: about 10–14 calls per judging, instead of 70 per-check calls | **Revised twice on 2026-11-22.**<br>**Screen:** grouped, in the 12-group split (2–10 checks per call), with a separate JSON block per check and a separate guard call. It switches to one check per call if a 2.3 trigger fires.<br>**Anything that counts:** one check per call, as every reference bench does. That covers 2.5b, training use, every reported number, and the per-check rejudge before the 2.5a gate.<br>**Earlier versions:** 10–14 view groups, then about 4 coarse groups for the screen, then one check per call everywhere. |
| D6 | Evidence that the failure modes come from Kombai | You share 2–3 real refinement examples, or confirm the ones you described to the lab's contact ("other shops' stock dumped at the bottom of the page", "describes each pickup but never concludes") | **Dropped for now.** QC 13 moved into the notes (§5) on 2026-11-21, so the QC check is v7, with 12 checks. |

## Time, against the Sunday deadline

**Est.:**
- **Section 1:** about 2 days, including your reviews. The broad scope adds the product map and more surfaces to build.
- **Section 2:**
  - about half a day after the minimal harness to reach the first go/no-go (2.5a);
  - the optional full trial (2.5b) adds about a day.

  Runs may take 45–90 minutes each, and several sessions can run in parallel.

**About 3.5–4 days in all,** so a fully checked Task 1 v3 won't exist by Sunday night. What to send the lab's contact on Sunday is your call, for example:
- the proposal, plus the current samples with an honest status line;
- or a request for a few more days.

## Ideas for future passes (not in Task 1 v3)

Parked on 2026-11-22. Use them if we need more checks or difficulty after calibration, or for later tasks. Each needs the brief (or a planted doc) to ask for it, so no check rewards work the brief didn't ask for.

| Idea | What it adds | How the brief or repo would ask for it |
|---|---|---|
| **Size selection across pages.** A size picked in the listing's filter isn't preselected on the product page. | A debugging and continuity skill. Checks: the size carries over, and nothing else in the flow changes. | A line in the brief, e.g. "some customers have told us choosing a size feels broken between the listing and the product page; find and fix what's wrong without redesigning the flow". Or a planted customer-feedback doc that the brief names. Keep it to one ask: a general feedback file is more realistic but makes the task's failure mode harder to read. |
| **Responsiveness and mobile.** Task 1 v3 is judged at 1440px only (D4). | Views at 390px (or a tablet width) for the key surfaces: the selector inside the burger menu, the buy box above the fold, the cart drawer as it opens. Checks that the three-shop design still works and stays readable on a phone. | Add a phone viewport to the capture and ground the checks in the analytics note (for example, a device split showing most visits are on phones). Bring this in if desktop alone can't reach the bar, as D4 says. The owner's note: frontier models make few mobile errors, so expect these checks to add size more than difficulty. |
| **Booking a fitting per shop.** "Book a fitting" goes to a help section; there's no booking flow. | A small flow with a new choice (which shop, and whether it has a room on that date), which ties into the three-shop data. | An explicit ask in the brief, or a planted owner request. Parked because it's a new feature, and the current map (Est. 89–100 checks before pruning) reaches the 50+ bar without it. |

## Where things go

- `3_task1_redesign/`: this plan, `design.md`, `brief.md`, `rubric.md`, `judge_prompt.md` and `prerun_review.md`.
- The site base and the harness changes go in their own repos (decisions D2 and D3).
- Run results stay in the harness's `runs/`. Summaries come back here.
