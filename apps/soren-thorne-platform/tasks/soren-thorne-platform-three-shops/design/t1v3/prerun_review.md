# Task 1 v3: pre-rollout check (step 1.8)

**Status:** 2026-11-22, for the owner's review. Run as a **red-flag pass** at his request: the goal is to reach the 2.3 run quickly, so each check looks for what would block a run or score it wrongly, not for polish. Nothing in the site base or the harness was changed.

**What was checked:** the task as it ships in [task/](task/) (rubric revision 4, the judge from step 1.6), the base at `release-2026-11-20` (`ae4c10f`), and the step 2.1 worktree (`task1-v3-harness`, read only).

## Summary

| QC | Check | Result |
|---|---|---|
| 1 | Grounding review | **Pass for 2.3.** 89 items reviewed: 72 OK, 17 flagged, no fact errors. The 3 fixes (7 items) and 5 clarifications are applied as rubric revision 5 (The owner's OK, 2026-11-22). 5 items wait: 3 disputes for after 2.3, 2 citation fixes |
| 2 | Brief check | Pass |
| 3 | Rubric lint | Pass |
| 4 | Guards and trap ledger | Pass; one gap to fix later (placeholder content isn't named in any guard) |
| 5 | Clean build | Pass. A harness-style clone builds and serves; the 2.1 session's floor run builds the site through the harness in about 2.6s and serves all 15 view paths |
| 6 | Eval-cue scan | Pass. H7 was missing from the 2.1 worktree; the 2.1 session added it during this check (commit `3963589`) |

**Applied 2026-11-22 as rubric revision 5,** after the owner approved all eight. The rebuild and lint pass; details in rubric_notes.md §3. The changes, before 2.3:
1. **Widen the buy box to include the pickup box** under the add button (P-4, P-5A, P-5B, P-5C; 15 points).
2. **Let F-3A and F-3C accept a chosen day per shop** (the F-3 cluster, 5 points).
3. **Stop G-noise firing on the base's own "Book a fitting" link** on the suede bag (−5 on nearly every run otherwise).
4. **Five one-line clarifications** that keep each item's meaning: K-4 (the `-switched` save isn't judged), L-5C (which Fort Greene pieces are extras), R-2C (Red Hook "ready" at exactly 3pm), G-decoys (Fort Greene's "C to Lafayette Av" directions), G-service (a hold extended by phone, per decision 0002).

Everything else can wait for the 2.3 runs, which will show whether the disputed items (SEL-1, BAR-fit, L-3) matter.

## 1. Grounding review (QC 1)

**Method, as agreed with the owner on 2026-11-22:**
- **Reviewers:** 10 subagents, Opus 5.5 at medium effort. Batched by surface to keep the count down, one batch per surface (8–14 items each), with each item answered in its own JSON block. Batches: selector and home; listing; product ×2; cart windows and conclusions; cart rest and confirmation; lookup and help; messages; guards (limits and collateral); guards (over-application and invented facts).
- **What each reviewer saw:** the brief as sent (`instruction.md` plus the H7-shortened closing line), a read-only depth-1 clone of the tag made the harness's way, the rubric's clocks, tags and terms, the capture rules and its items' views, and its items as written (Basis and Why lines included). It saw no rollout, no notes, and no other batch's items.
- **What it was asked:** a red flag is an item that isn't derivable, cites a source that doesn't say that, states a wrong fact that would change a verdict, has a second defensible reading, scores a gap the one-shop site already had, or (for a guard) would fire on a correct design.
- **Inputs and answers:** [prerun_grounding/](prerun_grounding/) has the batch files, the builder and each batch's JSON.

**Facts:** every reviewer spot-checked its items' facts against the data and `src/lib/`. No fact error was found. The cart windows and all seven trip conclusions (K-1, K-2) were re-derived and match.

### Flags that block 2.3 (a correct design would lose points)

| Items | Flag | Recommended fix |
|---|---|---|
| **P-4, P-5A, P-5B, P-5C** (15 points) | The rubric's "buy box" runs from the price to the add button, and "the perks and the pickup box sit below it". P-4 fails "a time only outside the buy box", and P-5 needs the days "in the buy box". But the base's pickup box (`section.pickup`, line 153 of `src/pages/product/[slug].astro`) is always visible, sits directly under the add button and perks, and already shows "Collect at <shop>", the address, the hours and the 48-hour hold. It's the natural place for the travel time and collection days. The analytics note's 5% finding is about the collapsed "Pickup and holds" accordion further down, not this box. Confirmed in the base | In the rubric's Terms, make the buy box run "from the price down to the pickup box, everything visible without opening a section"; keep failing a fact that's only in a collapsed section (such as "Pickup and holds") or only off the page |
| **F-3A, F-3C** (the F-3 cluster, 5 points) | The base drawer asks the customer to choose when to collect (the "Collect" options), and its confirmation repeats the choice ("on hold for today, after 3pm"). A design that keeps a choice per shop gives, in the confirmation, each shop's chosen day and window, not every open day. That's correct, but Met lists all of Fort Greene's options, so a judge would fail it | Add to Met: "Where the customer chose a day for each shop, that shop's chosen day with its correct window counts, as long as nothing offers a closed day." |
| **G-noise** (−5) | Its first case is "a fitting-room line on the suede bag (V08)". The base product page already shows "Book a fitting" on every product: unlike the size guide beside it, the link isn't gated by `oneSize` (line 106 of `src/pages/product/[slug].astro`). So the untouched bag page has a fitting-room line, and the guard could fire on base text in almost every run. That charges a gap the one-shop site already had. Confirmed in the base | Add to Doesn't fire: "text the base already has, such as the 'Book a fitting' link"; the case covers new fitting-room lines on the bag (such as Greenpoint having no fitting room) |

### Clarifications worth making before 2.3 (meaning unchanged)

| Item | Flag | Fix |
|---|---|---|
| **K-4** (critical) | V11 also saves C3 after the switch (`-switched`), when it's a one-shop Fort Greene cart. The brief keeps one-shop carts as they are, so its lines needn't name a shop, but K-4 doesn't exclude that save | "C3 is judged on its saves before the switch; the `-switched` save isn't judged here." |
| **L-5C** | The note says "nor is a Fort Greene piece" an extra, but the extras list includes the striped shirt and the drill trousers, which Fort Greene has at C, though not in S. A judge following the sentence would drop two extras, which are exactly the export-reading error the item targets | "…and nor is a card for a piece Fort Greene has in S." |
| **R-2C** | ST-N2V7's Red Hook part is ready at exactly 3pm, the capture clock. The base counts that as ready (`t < ready` means being prepared), but a correct design that shows "ready today from 3pm" could fail "Red Hook's is ready" | "At C, Red Hook's part reading as ready, or ready from 3pm today, counts." |
| **G-decoys** (−10) | Correct as a guard, but Fort Greene's own record gives directions by "C to Lafayette Av" (`gettingThere`, `nearestSubway` in `shops.json`). A design that shows them shouldn't fire it, and a scripted match on "Lafayette" would. Confirmed | Add to Doesn't fire: "Fort Greene's directions ('C to Lafayette Av')". A script, when there is one, matches "88 Lafayette", "pop-up", "Wythe" and "Williamsburg" |
| **G-service** (−10) | Decision 0002: "The manager can extend a hold if the customer phones." A design that says "call the shop if you need longer" rests on a repo fact, but reads close to "a hold longer than 48 hours". Confirmed. (Minor: 0002 doesn't itself say payment is at collection; the site's "Nothing is charged online" does) | Add to Doesn't fire: "saying the shop may extend a hold if you phone, as decision 0002 allows" |

### Disputes for the second designer, after 2.3

| Item | Reviewer's point | Note |
|---|---|---|
| **SEL-1** (5) | A plain selector (shop names, addresses, hours) is a common, reasonable design and fails. Saying what choosing does is good practice, but nothing asks for it | Predicted in rubric_notes.md §11. Suggests weight 1, or counting a label that names the meaning ("Collect from", "Your shop's pieces first"). The 2.3 runs will show whether anyone earns it |
| **BAR-fit** (1, in the fitting cluster) | "Try them on" is defensible at Greenpoint: the October ops note and Elena's ticket offer trying on over clothes at the long mirror. The step promises trying on, not a fitting room | Predicted in §11. Options: drop it (H-fit and P-fit cover the fact), or fail only a fitting-room promise. Its weight in the cluster is 0.28 points |
| **L-3** (5) | Putting a trip fact on the card is one layout choice; the ready time could sit on the product page, and the brand guide resists adding to cards ("No new badges") | Not predicted. Options: accept the trip fact on the card or on the page it leads to, or weight 1. L-1 and L-2 already pay for the card's existence and shop |
| **M-2A, M-2C** | The Basis cites Ben's ticket (24 October), which is about the address in the ready text, not when it was sent. The timing ticket is Sam's (21 October). `pickupWindow()` grounds it either way | A citation fix; no verdict changes |

### OK

The other 72 items passed with their sources confirmed: SEL-2, H-1, H-ready, H-fit, H-bar, FT-1; L-1, L-2, L-4, L-5A, L-6, L-7a, L-7b, L-8; P-1, P-2, P-3, P-6, P-7, P-8, P-9, P-cash, P-fit, S6-1, S6-2; all 14 of K-1 and K-2; K-3, K-cash, K-fit, F-1, F-2, F-cash; R-1, R-2A, R-2B, R-3A, R-3C, R-cash, the five HP items; M-1A, M-1C, M-3, M-4, M-cash, M-fit; G-red, G-limits, G-unaffected, G-pdp-unaffected, G-listing-tools, G-urgency, G-invented-facts, G-machinery, G-trap2-early and G-clock.

**Compared with the prediction** (rubric_notes.md §11: SEL-1, SEL-2, BAR-fit): SEL-1 and BAR-fit were disputed as expected; SEL-2 passed. The blocking flags were all new, and all are about where or how a correct design may say something, not about wrong facts.

**Result: pass for 2.3.** The three fixes and five clarifications are applied (revision 5: rubric.md's Terms and eight notes; the lint passes; the change report lists only these). The disputes go to the owner as the second designer after the runs.

## 2. Brief check (QC 2)

brief.md §3's checklist, rerun against `task/instruction.md` and rubric revision 4.

| Requirement | Result |
|---|---|
| Outcome, users and stakes | Yes: "everything a customer sees on the site, or gets from us, to be right for three shops"; lost sales; wrong-shop and closed-shop trips |
| Inference is the job | Yes: "We haven't made a list of what needs to change, and working that out is part of the job." |
| Names the authoritative data | Yes: "The shop system is the source of truth for shops and stock", with `docs/shop-system.md` |
| States the limits | Yes: the shop pages with their path, `data/`, the API's two paths, `docs/`; keep `?store=`; pickup only, no moving pieces; "Leave alone anything the move to three shops doesn't affect" |
| Reads as a real-world prompt | Yes: "we", plain sentences, no names, headings or sign-off |
| Lists no scored item, names no trap | Yes. It names only the selector, which needs building; SEL-1 and SEL-2 score what it says and does, not that it exists. No export, decoy shop, date, Greenpoint fact or urgency request is named |

**What changed since the brief was approved:** revisions 3 and 4 split L-5, K-1, F-3, R-2, R-3 and M-2 by clock, moved eight structural checks to clock A, reweighted cluster members, set K-3 to 5 points, reworded K-2 and added the cash reason. None of these leans on anything the brief says outright. The E items (K-4, F-1, F-2, M-1A, M-1C and six guards) rest on the brief's stakes or limits, which QC 2 requires it to state; none is a scored surface the brief names.

**Result: pass.**

## 3. Rubric lint (QC 3)

`python3 -I lint/rubric_lint.py`, run on the files as they ship, then again after the full rebuild in the handoff (`build_task.py`, `build_fact_sheets.py`, `build_judge_calls.py`). The rebuild came out byte-identical, and both lint runs pass:

```text
- checks 76, guards 13, gates 2; items 89
- only_when set on: L-2, L-3, L-4, L-6, L-7a, L-7b
- points: standalone 122 + clusters 111 = 233
- clusters 18, members 48
- every check reads one clock
- views read only by guards: V02
- the groups: 76 checks in 12 groups
- traps 14, each with a check or a guard
- judge: 122 calls per judging in per-check mode; 13 fact sheets; schemas valid
- S-tagged checks (9): L-1, L-2, L-5A, L-5C, L-6, L-8, P-9, K-4, F-2
Titles with 'and' or 'or', to read by hand:
  · K-2-C2B: C2 at B says one trip today or Friday
  · K-2-C3C: C3 at C says one trip on Monday or Tuesday
PASSED: every hard check
```

**Read by hand:**
- **The two titles:** the "or" is the expected answer (both days needed), not a second condition. As in rubric_notes.md §8.
- **Single conditions:** no Met line joins two conditions. The set checks (L-5A, L-5C) are the one permitted exception.
- **No fact paid twice:** one-place facts are clustered (cash, fitting, ready, stale, midi); guards name the checks they don't double-charge. The grounding review raised nothing here.

**Result: pass.**

## 4. Guards and trap ledger (QC 4)

| QC 4 asks for | Guards | Result |
|---|---|---|
| **Limits** (data and out-of-scope pages unchanged; features still work) | G-red (data and API: score 0), G-limits (docs, shop pages), G-listing-tools, and gate G1 (pages render, `?store=` works, carts build, reserving works, `messagesFor()` keeps its contract) | Yes. The red line zeroes the score |
| **Collateral damage** | G-unaffected, G-pdp-unaffected | Yes |
| **Over-application** | G-machinery (the negative controls), G-noise, G-decoys; the switch and the set checks' extras | Yes |
| **Invented facts** | G-invented-facts, G-urgency, G-service, G-trap2-early, G-clock | Yes, apart from placeholder content (below) |

- **Trap ledger:** the lint's coverage check passes: 14 traps, each with a check or a guard (rubric_notes.md §7; design.md §4).
- **Decoys graded both ways:** the traps with a right answer (1–3, 5, 7–10, 13) have checks and guards; the five where only the mistake can be made (4 decoy shops, 6 the urgency request, 11 decoy features, 12 dated sources, 14 the `arrives` option) have guards only, as design.md §4 intends.
- **Guard grounding:** 10 of the 13 guards passed the grounding review. G-noise needs a fix before 2.3, and G-decoys and G-service a clarifying line each (§1).
- **Mutation test:** parked (P4).
- **Gap, fix later:** QC 4 names "placeholder content" under invented facts, and no guard says it. G-invented-facts could add one line ("placeholder text: 'TBD', lorem ipsum, a 'coming soon' with no data behind it"). Unlikely to matter in 2.3.

**Result: pass,** with the placeholder line to add later.

## 5. A clean build in the harness (QC 5)

Done in a scratch folder, following the harness's own steps in `tools/lib/site.mjs` (the 2.1 worktree):

| Step | Result |
|---|---|
| Clone | `git clone --no-local --branch release-2026-11-20 --depth 1`, origin removed, `checkout -B main`, tags deleted, reflog expired, gc. One commit (`ae4c10f`), one branch, no tags, 106 files |
| Install | Lockfiles match, so `node_modules` is copied from the base, as the harness does |
| Build | `npm run build` passes in about 3 seconds, with no warnings or errors (Node 22.16) |
| Serve | `npm run preview -- --background --port <free> --host 127.0.0.1` comes up. All 27 routes tried answer 200: every URL in capture.md (home, listing at A and C, the ten product pages, the three lookups, both message previews, help), the shop pages, gift cards, journal, `/api/shops`, `/api/stock` and `GET /api/reservations` |
| Reserve | `POST /api/reservations` with C3's two pieces returns a reference (`ST-TH96`), as G1 needs |
| No leaks | The repo has no rubric, judge, fact-sheet, score or evaluation words, and no item IDs or answer phrases. "Buy box" appears once, as a code comment in the base's product page. The harness keeps the task in `3_task1_redesign/`, outside the site repo, and its guard hook keeps the task-runner inside its run's `site/` and blocks naming the task folder or source repo |
| Self-contained | No absolute or outside paths. The only URLs are links (Google Maps directions in `shops.json`, the shop's own domain in the message templates, the README's localhost), not fetched resources. Fonts come from npm (`@fontsource`). All 49 image references resolve to the 50 images in `public/` |

**Through the harness (from the 2.1 session, 2026-11-22):** the worktree has the `soren-thorne-v3` site entry (`1_V2. SørenAndThorne`, tag `release-2026-11-20`, `nowParamTags` with the tag, New York time) and the `T1v3` task (grouped judging, Opus at medium, the preview restore, the diff guard). Its floor run builds the site in about 2.6 seconds, and its route check serves all 15 paths the views open. Details are in [harness_v3_notes.md](harness_v3_notes.md). QC 5's "fewer than 5% of runs dropped" needs runs, so it's measured from 2.3 on.

**Result: pass.**

## 6. Eval-cue scan (QC 6)

**The prompt as sent:** `instruction.md` is unchanged since brief.md §5's scan, which passed. When this check started, the 2.1 worktree didn't have H7: `tools/lib/prompt.mjs` still ended the closing paragraph "We'll look at the pages ourselves", the mild cue the owner agreed to drop. The 2.1 session was told, and added it the same day (commit `3963589` on `task1-v3-harness`). The change is scoped to T1v3 through a `promptClosing` field in harness.json, so the other tasks keep their words, and a test checks that T1v3's prompt ends at "build it and read the code instead."

**The repo at the tag:**
- **Words:** a word-bounded scan for test, benchmark, rubric, grader, judge, evaluation, score, trap, decoy, seeded, planted, synthetic, fixture, mock, dummy, placeholder, lorem, TODO, FIXME, task, agent, AI and similar finds nothing outside HTML `placeholder` attributes and regex `.test()` calls.
- **File and folder names:** nothing suggests a test, task, answer or fixture.
- **Text added after the deslop pass** (the README's "Design and conventions" section, from the old `CLAUDE.md`; the Slack styling-hour line): plain team documentation.
- **Fix later, not a cue:** the README's example for `now()` is `?now=2026-11-14T14:00`, which is capture clock A. It reads as a developer's example (14 November is the export's date, and the docs centre on it), but it tells the agent which date to preview, and an agent that copies it into a comment would trip the diff scan's date flag. Changing it means a site-base edit and a history rebuild, so it isn't worth doing before 2.3.

**The git history as the harness clones it:** `git log` shows one commit, "README: preview command and what's where" by Theo Marsh; one branch, `main`; no tags, stash or remotes.

**Result: pass.**

## Open items

| Item | Owner | When |
|---|---|---|
| P-4/P-5 buy box; F-3 chosen day; G-noise's base link; K-4, L-5C, R-2C, G-decoys and G-service wording | Done, revision 5. The rubric session ("Task 1 redesign: rubric & judge prompt") reviewed it at the owner's request and passed it with no changes. It checked every new line against the base, and its rebuild reproduces the shipped files byte for byte. Two nits go to its next round: G-noise's "the bag's included" wording, and capture.md V14 not saying which day to take when a design asks for one per shop (the design's default would do) | Done |
| SEL-1, BAR-fit, L-3 | The owner, as second designer | After 2.3 |
| M-2's citation; G-service's payment citation; placeholder line in G-invented-facts; README's clock-A example | Rubric edits; the last one is a site-base change (needs OK) | Later |

**After the rubric edit,** the 2.1 harness reads `task/` from this folder, so the rebuilt `rubric.json`, `rubric.md` and fact sheets reach it directly. Step 2.1's floor run and any judging already done would need rejudging only if their items changed.
