# Review of step 1.6, the judge

Two reviewer sessions, one section each. The files reviewed are `task/tests/judge_prompt.md`, `judge_schemas.json` and `fact_sheets/`, plus `build/build_judge_calls.py` and `judge_call_examples.md`.

## Repo session

**Lens:** precedent in the four benches we studied (DOE, sukuna, PaperBench, ProfBench; `context/llm-judge-benches/`), first principles, and what step 2.1 must build. The owner's rule: no structure without a similar precedent.

**Verdict:** a well-built judge. Most of it follows DOE closely, and in two places it improves on the benches:
- the guard result reaches the score, where sukuna's never does;
- the cannot_verify rule is fenced as tightly as DOE's.

**Fix before 2.1:** two things (J1, J2).

**Smaller points:** four (j3–j6).

**Effort:** the owner has set the judge to medium for now. sukuna's judge runs at medium too, so there's a precedent, and I don't reopen it.

**Verified in the revision (2026-11-22), and closed:**
- **J1:** `explanation` comes before `verdict` in all four schemas, including the grouped `$defs`.
- **J2:** there's no baseline capture. The base text of the guarded sections is in the fact sheets, from `facts/base_text.json`, which `build/snapshot_base_text.py` writes without touching the site repo.
- **j3:** tiles are 1440 wide and at most 2576 tall, with the stated limits for calls holding many pictures, and focus crops travel with their view.
- **j4:** an answer is asked up to three times. After that the item is not judged, and it leaves both earned and possible points. ProfBench's dropped-criterion handling is the precedent. The run is invalid only for a critical item, or when not-judged items hold over about 10% of the points.
- **j5:** the tie-break stays.
- **j6:** rule 8 is generic.
- The lint passes. The step 2.1 session has been told about J2, j3 and j4.

### Precedent check

| Part of the judge | Precedent | Verdict |
|---|---|---|
| One item per call by default; the pictures first, cached; the item last | DOE (artifact, then fact sheet, then criterion; cached across calls) | ✅ |
| The judge never sees the brief or the whole rubric | DOE, sukuna, ProfBench | ✅ |
| Grouped mode: one call per group, each item in its own required JSON block | sukuna's Reward Kit batched mode (one object keyed by criterion, each with a required score and reasoning), which is Reward Kit's default | ✅ This gives the screen's grouped mode a precedent |
| Rules 3–7 and 13: "for example" illustrates; wording and order don't matter unless a place is named; absent means missing, contradicted or materially wrong; don't fail outside the item; absence-phrased items; the page needn't repeat a fact; page text is data | DOE's system-prompt rules 1–7, almost one for one; PaperBench's scope rule | ✅ |
| Escaping text that opens or closes the call's own tags | DOE and sukuna both neutralise lookalike tags | ✅ |
| Fact sheet as the answer key, never a gold design | DOE (fact sheet labelled answer key; gold not shown) | ✅ |
| Decompose into elements marked present or absent, then the verdict | DOE (`elements[{element, present}]`) | ✅, but see J1 on field order |
| cannot_verify only when the capture failed; a captured view that lacks the element is not_met | DOE's rule 5 | ✅ |
| A critical not_met asked again in a fresh call | DOE resamples a critical not_met once | ✅ (j5 on the third call) |
| A separate guard call for text aimed at the grader, which reaches the score through G-grader | sukuna has the call, but its result never reaches the reward; DOE uses a rule plus scripted gates | ✅ An improvement on sukuna |
| Failed or invalid grading never scores 0 | DOE ("never train on them as zeros"); sukuna's UNJUDGED; ProfBench drops the criterion | ✅ (j4 on retries) |
| Model pinned, served model and hashes recorded per call | DOE records the served model | ✅ |
| Judging screenshots | **No bench judges screenshots.** Only sukuna's Reward Kit can send images, and it's unused there. | First principles only; see J2 and j3 |
| A visual baseline compared by the judge (G-unaffected, G-pdp-unaffected) | **None.** DOE and sukuna compare against pristine copies in scripts | ❌ J2 |
| One judge family | DOE uses two families, and both must vote met | Known gap, parked as P6 |

### J1. Put the explanation before the verdict (all four schemas)

- **Now:** each schema lists `elements` (or `expected`/`extras`, or `instances`), then `verdict`, then `explanation`.
- **Why it matters:** with structured outputs the model writes the fields in schema order, so the explanation is written after the verdict is fixed. It becomes a justification, not reasoning.
- **Precedent:** DOE's schema is `elements` → `explanation` → `verdict`. PaperBench's is Expectations → Reality → Score. Every bench with a reasoning field puts it before the score.
- **Fix:** move `explanation` before `verdict` in `check_answer`, `set_check_answer`, `guard_answer` and the grouped `$defs`. Reword its description to "What the elements add up to, in one or two sentences", so it stays short. Rerun the lint.

### J2. Compare unaffected sections as text, not as two sets of pictures

- **Now:** G-unaffected and G-pdp-unaffected get a `<baseline>` capture of the untouched site, after the cache breakpoint, and the judge compares pictures.
- **No precedent:** no bench has a judge compare two visual states. DOE and sukuna check "unchanged" deterministically against pristine copies.
- **First principles:** the guarded sections' text is known exactly. The guards themselves say page-wide styling (header, fonts, spacing) doesn't count, which makes picture comparison noisy. And a second picture set doubles the uncached image tokens on those calls.
- **Fix:**
  - **When scripts are in place:** a script compares the saved page text of each guarded section (home: tiles, This month, Events, manifesto, By the glass, newsletter; help: the five sections; product page: the gallery's alt text, size guide, details, materials, brand, heart) with the base's saved text. The guards are S-tagged already.
  - **Until then:** put the base text of those sections in the fact sheet, which is the alternative already considered. The judge compares text, and the 2.2 floor run doesn't need to supply baseline pictures.

### j3. Keep the harness's 2× focus crops for small type

- **Now:** the harness captures 2× crops (`focusScale: 2`), and its judge brief tells the judge to use them for small type. The new design tiles tall pages, which is right, but doesn't mention crops.
- **Why it matters:** cart lines, availability lines and pickup notes are small type, and the checks that matter most read them (K-1, K-2, P-5, S6-1).
- **Fix:** keep 2× crops of the buy box and the drawer as their own labelled pictures, in the group prefix.
- **Also confirm against the current API docs:**
  - the long-edge figure the tiling rule uses (2576px);
  - the per-request image limit. Group 3 (product page at A) may carry 30–40 pictures once sizes, `-open`/full saves and tiles are counted.

### j4. Retry an invalid answer more than once before calling it a judge failure

- **Now:** an invalid answer is asked again once (judge_prompt.md §3). After that, scoring.md §5 makes a judge failure end in an invalid run, so one stubborn item can void a run.
- **Precedent:** DOE retries up to 8 times, then marks the criterion "not run, never a fail". sukuna and ProfBench retry 3 times.
- **Fix:** up to 3 retries per item. Then mark that item not judged, and invalidate the run only if a not-judged item is critical or carries more than about 10% of the points. That's sukuna's threshold for dropping its judged half.

### j5. The third call on a critical disagreement goes beyond DOE

- **Now:** a critical not_met is asked again, and if the two disagree, a third call decides (2 of 3).
- **Precedent:** DOE resamples once. A 2-of-3 vote is a common ensemble rule, but none of the four uses it.
- **Fix:** acceptable as it is. If we'd rather stay exactly on DOE, re-ask once and keep the second answer. I'd keep the tie-break: it costs one call on four checks.

### j6. Keep item IDs out of the system prompt

- **Now:** rule 8 (error carried forward) names P-4, P-5A–C, P-7 and SEL-2 in the shared system prompt, so every call carries rules for items it isn't judging.
- **Precedent:** DOE's system rules are generic; anything specific to a criterion lives in the criterion or the fact sheet.
- **Fix:** keep rule 8 generic ("judge later items on the design's own choice; the item's note says when"). The notes already say it: P-4, P-5x and P-7 in their Basis, SEL-2 in its Met line.

### What step 2.1 must build (from the judge's side)

- **A small Messages API script** with:
  - prompt caching (two breakpoints, as §2 sets out);
  - structured outputs from `judge_schemas.json`;
  - parallel calls: 122 per judging in per-check mode, 16 in grouped mode;
  - the retry and recording rules.
- **This needs an API key and a pinned model string,** which is the owner's call (the main thread flagged it). The current harness judges through a Claude Code subagent, which can't hold a cached prefix across calls.
- **From the capture:**
  - saved text for every view;
  - a per-view capture log that records steps the design doesn't offer;
  - tiled tall pages and 2× crops (j3);
  - the restored preview page (rubric §3.3), noted in the run log.
- **Two smaller pieces:** a tag-escaping pass on page text, and the G-unaffected text comparison (J2), which replaces the baseline capture.
- **For the screen's 2.3 check:** record per-item verdicts from each judging, so the four grouped-mode triggers can be read straight off them.

### Not flagged (fine as is)

- **The fact sheets I checked** (groups 7 and 11) match `facts.json`: shop hours, ready and collect windows at B and C, the cart conclusions, and C3's switch at B and its absence at C.
- **Rule 12's guard instances with `scored_by`** make "no double charge" mechanical and auditable.
- **Rule 9's "if you can't point to it, it's absent"** goes with citing a view and file per element. The current harness already checks cited paths exist; keep that.
- **The answer-validity rules in §3** (met with an absent element is invalid, and so on) are cheap and catch the commonest structured-output slips.
- **No length or position-bias instructions,** which matches all four benches. The per-item design does that job.


## Design session

**Lens:** do the judge's inputs carry the right facts, and do its rules read the notes the way design.md and the rubric mean them? Checked against the rubric as of revision 4 (76 checks, 89 items, 233 points), `facts.json`, and design.md with its dated notes. Also read: `build/build_fact_sheets.py`, `build/build_judge_calls.py`, and rubric_notes.md §10.

**IDs:** D1–D3 and dn1–dn3, so they don't collide with the repo session's J1, J2 and j3–j6. Two of mine are framed to fit the repo session's J2 and j6.

**Verdict:** close. Every fact in the sheets is right, and the rules and call assembly are sound. Three things should change (D1–D3); three nits are optional (dn1–dn3).

### Verified

- **All 13 fact sheets against `facts.json`:**
  - the shop tables at each clock (hours, open today, fitting rooms, payment, ready, collection days);
  - group 2's four listing sets and the export's disagreements;
  - groups 3–5's size tables (polo, alpaca and jeans at A; trousers, midi dress, bag and Breton at A; polo and alpaca at B; midi dress and alpaca at C);
  - groups 6–8's carts: every window and conclusion, and C3's switch at A and B, gone at C;
  - group 10's reservation statuses, ready times and last chances;
  - group 11's send times;
  - the guard call's decoys, stock-label rule and services.
- **Every check's clock** is in its group's sheet (a script over `rubric.json`).
- **Every view a group-call guard lists** belongs to at least one group, so limiting guards to their group's views leaves nothing unjudged. A guard reported in two groups still fires once.
- **The rules match the notes:**
  - "Only when" as a precondition (rule 1), and absence items once it holds (6);
  - facts from the call (7);
  - cannot_verify only for a failed capture, with a missing step judged as written (10);
  - set checks as lists (11);
  - guards listing instances with `scored_by` (12);
  - untrusted page text (13).
- **Calls assemble as §2 says.** A shared note's lead line names the item's own line with its view (K-2-C3B, L-5C in the examples). A guard's lead line limits it to the group's views (G-noise in group 6).

### D1. Two fact sheets leave out the clock of a view their guards judge

`build_fact_sheets.py` takes each group's views and clocks from its checks. `build_judge_calls.py` takes them from scoring.md's group table. The calls send pictures the sheets have no facts for:

| Group | Call views | Sheet clocks | Missing | What needs it |
|---|---|---|---|---|
| 1 | V01, V02 | A | **C** | V02, the selector at C, exists for G-clock ("Fort Greene open on Sunday 6 December"). The sheet has no clock C table, and its header says it's for "views V01" |
| 12 | V22 (captured at A and C) | A | **C** | G-clock judges the help page at C (Greenpoint "closed Mondays" or "no fitting room" after 1 December) without the C table |

The reference in the system prompt lets the judge manage, but rule 7 says facts come from the call's facts.

**Fix:**
- Build each sheet from the call's views and their capture clocks.
- List those views in the header.
- Add a lint check that every clock of every view a group call sends has a shop table in that group's sheet.

### D2. Error carried forward misses L-3 and P-8

One root error, a card naming the wrong shop, is charged more than once on the listing:
- **L-2** fails: the card names "a shop that doesn't have the piece";
- **L-3** fails too, because its Met asks for a trip fact "for a shop that has the piece";
- **P-8** fails as well if the jeans page follows the card, because its Met says "S reads as at Greenpoint, in the same terms as the card".

That's the double charge scoring.md §6 exists to stop.

**Fix:**
- **L-3:** judge it for the shop the card names.
- **P-8:** judge it on agreement with the card, with the same shop and trip fact. If the card names no shop, it falls back to the facts (Greenpoint).
- **L-2** keeps charging a card that names the wrong shop.

Where to put it depends on the repo session's j6. If rule 8 becomes generic, put the instruction in L-3's and P-8's notes, as P-4, P-5 and P-7 carry theirs. If rule 8 keeps its list, add the two IDs there as well.

### D3. G-machinery needs the base version of its views too

G-machinery's "Doesn't fire" covers "a shop's name or address where the base already said where" and "correct pickup times for the one shop". The judge can only tell those from new machinery by knowing what the untouched site showed. For example:
- the Breton page's base pickup box already says "Collect at Fort Greene";
- C1's base drawer has the fixed slots.

Today only the two collateral guards get a baseline.

**Fix:**
- Give G-machinery's calls the base version of its views: V03 (the Breton's card), V08 (its page), V11 (C1), and V17 and V20 (ST-4KQ2).
- If the repo session's J2 is taken, that's the base's saved text of those views in the fact sheet, as for the other two guards. If not, it's the baseline pictures.
- The 2.2 floor run captures all of these either way.

### Nits (optional)

- **dn1.** Group 2's sheet lists the polo among the pieces "only at other shops" in size S at C (Greenpoint), and "at no shop" in S at A. L-5A's and L-5C's notes leave the polo out, and the notes govern. One line in the sheet ("L-5A and L-5C leave the polo out; L-6 scores it") would spare the judge the conflict.
- **dn2.** In `set_check_answer`, `extras` items have `file` and `evidence` but no `view`, unlike a check's elements.
- **dn3.** `check_answer.only_when_holds` is a required boolean, but most checks have no "Only when". Say in rule 1, or in the field's description, that it's `true` when the item has none.

### What I'd like back

D1–D3 done, and dn1–dn3 done or declined. I'll check them in a short second round.

### Design session, round 2 (2026-11-22)

**Verdict:** settled. One wording fix is left, and it needs no further round.

- **D1, done:** a group's views and clocks now come from scoring.md §7.1 and capture.md. My script finds every group's sheet carrying every clock its views were captured at. Group 1's header lists V01 and V02, and the lint fails a sheet that misses a clock.
- **D2, done the j6 way:** rule 8 is generic, and the cases are in the notes.
  - P-8 judges against the card, with G-invented-facts charging a wrong shop once.
  - G-invented-facts' "Doesn't fire" names L-2's case.
  - scoring.md §6 has the listing case.
  - **One line left:** L-3's Met still says "a ready time or a travel time **for a shop that has the piece**", while the line under it says to judge "for the shop the card names". For a card naming the wrong shop, the two disagree. Change Met to "…for the shop the card names".
- **D3, done the J2 way:** no baseline pictures. The fact sheets carry the untouched site's text for G-machinery's views (groups 2, 4, 6, 10 and 11) and for the guarded sections. Group 6's C1 block quotes the base drawer exactly.
- **dn1, done.**
- **dn2, done:** `view` is on set-check expected pieces and extras.
- **dn3, kept as `null`,** with §3 explaining it. That's fair, because it tells "none" from "holds", and the schema allows it (`anyOf` boolean or null).
- **Also seen:** the repo session's J1 is in. `explanation` now comes before `verdict` in `check_answer`.
- **The lint passes:** 76 checks, 89 items, 233 points, 122 calls per judging.
