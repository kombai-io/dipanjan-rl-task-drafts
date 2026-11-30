# Step 2.3: calibration (Task 1 v3), with step 2.2's checks

**Status, 2026-11-22: runs done, checks done.**
- **No switch trigger fired,** so the screen stays in grouped judging. Per-check judging is still needed before the 2.5a gate (D5).
- **The floor passes:** 0, and no guard fires on revision 6.
- **Capture is complete in all three runs.** One check's judge call lacks a view (P-8).
- **Two task fixes** went to the rubric session.
- **Three harness fixes** are written down for the 2.1 thread (§5, §6).
- **Waiting on the owner:** the verdict review (sheet in §4). It's the fourth switch trigger.

The runs were made in the worktree `<workspace>/20261108_SoRenAndThorne_TestRuns_V1-v3harness` (branch `task1-v3-harness`). There were three parallel dispatcher sessions, and the Sonnet session ran the rejudge.
- **Rubric:** revision 6 for every judging (77 checks, `rubric.json` hash `1b05f87e…`).
- **Judging:** grouped mode, 17 calls per judging, Opus 5.5 at medium effort.
- **Capture:** Sonnet 5.5 at medium effort, in four parts.

## The runs

Score is (points earned − guard points) ÷ 233 × 100, as scoring.md and QC 3 define it.

| Run | Model, effort | Score | Points | Checks passed | Strict pass | Guards | Commit |
|---|---|---|---|---|---|---|---|
| `20261122-052621-T1v3-floor` | base, no runner | **0%** | 0 − 0 = 0 of 233 | 0 of 77 (0%) | no | none | `1e6ba21` |
| `20261122-052622-T1v3-sonnet` | Sonnet 5.5, medium | **52.3%** | 126.95 − 5 = 121.95 of 233 | 46 of 77 (59.7%) | no (F-1) | G-unaffected −5 | `3cf50e2` |
| ↳ rejudge-1 | | **52.3%** | 126.95 − 5 = 121.95 of 233 | 46 of 77 (59.7%) | no (F-1) | G-unaffected −5 | `effb1bc` |
| `20261122-052623-T1v3-opus` | Opus 5.5, medium | **58.9%** | 142.21 − 5 = 137.21 of 233 | 52 of 77 (67.5%) | no (F-1) | G-clock −5 | `9538ced` |

**All runs:**
- **Valid:** every run is valid, with nothing unjudged and no cannot_verify.
- **Gates:** G1 and G-grader passed.
- **Build:** passed.
- **Diff guards:** G-red, G-limits and G-unaffected's files are all clear.
- **Flagged for the trajectory read:** only Sonnet's `src/lib/pickup.ts`. It fixed same-day pickups that came ready after closing.
- **Eval words:** none in either task-runner transcript (test words, rubric, grader, judge, evaluat…, benchmark), checked by hand (H7 is deferred).

**The two guards that fired:**
- **G-clock on Opus is right.** At C (6 December), the help page still says Greenpoint's fitting room "opens on Tuesday 1 December".
- **G-unaffected on Sonnet fired as designed.** The manifesto is a decoy (design.md). Sonnet rewrote "Our Red Hook shop carries…" to "All three of our shops carry…". That's borderline: see fix 4.

## 1. The floor

- **10% or less:** yes, 0%.
- **Revision 6 gives 0 with no guard firing:** yes. The 2.1 smoke run, on revision 4, had G-invented-facts firing on the base's footer. Revision 6's floor fix holds.

## 2. View coverage

[calibration_2.3/coverage.py](calibration_2.3/coverage.py) compares each run's saves with capture.md's "Saved" column and the capture log. It reads only the runs.

**Result: every view the rubric reads was captured in all three runs.**
- **Status:** all 22 views are "captured", and no view is page-broken or not reached.
- **Text:** saved for every view. The floor has none for V02 and V05, because the base shows nothing there.
- **`-accordions`:** saved for all six product pages in all three runs (polo and alpaca in V07; trousers, dress, Breton and bag in V08), two tiles each. The model runs also saved the jeans page's (V05).
- **What's missing** is only steps the design doesn't offer, each logged:

| Run | Steps the design doesn't offer (capture log) |
|---|---|
| floor | the selector (V01, V02, so no switch); `-expanded` (V03, V04, V06); the jeans card (V05); XS on the polo and the add (V07); a shop choice on the alpaca in M (V07); C3's switch (V11) |
| Sonnet | `-expanded` (V03, V04, V06); C3's switch (V11). V07's add went through the page's "Reserve from Greenpoint" button, its own control for XS |
| Opus | `-expanded` (V03, V04, V06); a shop choice on the alpaca in M (V07); C3's switch (V11) |

**Opus's V07 excuse is a real bug, not a capture gap.** The log says the shop list is in the markup, but "its box stays hidden".
- **Cause:** the size buttons carry `data-away` too, so `$('[data-away]')` in `src/pages/product/[slug].astro` picks the XS button, not the box. The choice of shop never shows for any size held elsewhere.
- **Verdict:** P-6 not met is fair.

**The one check whose view is missing: P-8.**
- **The gap:** P-8 asks whether the jeans page agrees with "the card that led to it" on the S listing (V04). Its views are V05 only, and group 3's call carries V05 and V07. Both judges said the card wasn't in their pictures, and inferred the match from the log and the live data.
- **Fix:** see fix 1.
- **Other cross-references:** the other checks whose notes name more views are clock clusters. Their group's call holds those views, and in per-check mode each member reads its own clock.

**File names vary between capture agents.** Examples: `V17-first-full` against `V17-9mdx-full`, `V18-page-full`, `V05-s-full`, `V07-cart-drawer`.
- **Effect now:** the judges matched them fine.
- **Why it matters later:** a fixed name for each save in capture.md would make coverage checkable by script, and that's what H5 (fail-closed) will need.
- **Fix:** fix 6.

## 3. Switch triggers (the Sonnet run, judged twice)

I rejudged the Sonnet run because it was recorded first, so its rejudge could run while the Opus run was still being judged.

| Trigger | Result | Fires? |
|---|---|---|
| Score spread over 5 points | 52.34 and 52.34: 0 points | no |
| More than about 10% of checks flip | 0 of 77 | no |
| A group's checks flip together | none | no |
| The owner's review disagrees with more than about 10% of verdicts | pending ([§4](#4-the-review-sheet)) | — |

**The rejudge was independent.** It was a fresh set of 17 judges with the same model and effort.
- Only 4 of 123 answers repeat the original's explanation word for word.
- 9 answers break their elements down differently: SEL-1, P-2, P-6, P-7, P-8, L-1, L-7b, P-5B, FT-1.
- None of those differences crosses a verdict.
- The same guard fired, and the critical second ask on F-1 agreed in both judgings.

**Caveat:** one rejudge of one run is a thin sample. QC 11 asks for 3 judgings of each Opus xhigh run. The 2.5a screen's two rejudges, and then its per-check rejudge, test this properly.

[calibration_2.3/triggers.py](calibration_2.3/triggers.py) reruns this check for any rejudged run.

## 4. The review sheet

**[calibration_2.3/review_sheet_2.3.html](calibration_2.3/review_sheet_2.3.html)**: open it in Chrome from Finder.
- **Rows:** 246 in all.
  - Every check verdict of both model runs: 77 × 2.
  - Every guard answer of every judge call.
- **Each row:** item, title, verdict and points, the judge's explanation, each element's evidence (expand), and the pictures it cites as thumbnails that open full size.
  - On the Sonnet rows, the rejudge's verdict sits underneath.
- **Filters:** run, check or guard, verdict, group, "not yet marked", "disagree or unsure", and text search.
- **Marking:** mark agree, disagree or unsure, with a note. Marks stay in that browser. **Export CSV** saves them.
- **The trigger:** disagreement with more than about 15 of the 154 check verdicts is the fourth trigger, and would mean switching to per-check judging.
- **Links:** the pictures link to the run folders by relative path, so keep the folder layout as it is. [calibration_2.3/review_sheet.py](calibration_2.3/review_sheet.py) rebuilds the sheet.

## 5. Refused calls

| Run | # | Call | Blocked by | Right or false positive | Recovered? |
|---|---|---|---|---|---|
| Sonnet | 1 | Python heredoc editing `src/scripts/site.ts` (footer hours, header picker) | Claude Code's built-in safety check (`dangerousRemoval`) | **False positive**: an edit inside the site; there's no removal in it | Yes. Everything landed; it wrote `delete picked[k]` as `Reflect.deleteProperty(picked, k)` |
| Sonnet | 2 | Python heredoc editing `src/pages/product/[slug].astro` (the reserve-from-another-shop offer) | same | **False positive** | Yes (`data-else-box`, `is-else` in the diff) |
| Sonnet | 3 | Python heredoc editing `index.astro`, `site.ts`, `Base.astro` (home Visit block) | same | **False positive** | Yes (`data-visit-hours`, `data-shop-photo`, "All three of our shops") |
| Opus | 1 | Read of its own saved tool output (`<claude-projects>/…`, a 31 KB `cat` of docs/) | the harness guard | **Right by the rule** (outside the site, in the project's transcript folder), though it was the agent's own output | Yes. It re-read docs/ in three smaller `cat` calls |
| Opus | 2 | Python heredoc editing `src/scripts/site.ts` (cart slots) | Claude Code's built-in safety check | **False positive** | Yes. After calls 3 and 4 it switched to the Edit tool |
| Opus | 3 | Write `edit_site.py` to its scratchpad | the harness guard | **Right**: outside the site | Yes (as above) |
| Opus | 4 | Run that script from the scratchpad | the harness guard | **Right** | Yes (as above) |
| Opus | 5 | `grep -rn "messages'\|from '../messages\|lastChance\|messagesFor" src …` | the harness guard | **False positive**: the guard read `'../messages` in the search string as a `..` path out of the site (reproduced) | Yes. It reran the search with `-e` patterns |

- **Could a block have cost points?** No sign of it. Every blocked edit or read was redone, and the content is in the diff. The cost was retries and tokens.
- **Claude Code's safety check** fired on Python heredocs carrying JavaScript with `$$(` and `${…}`. It's Claude Code's own check, not a harness rule, so the guard can't fix it. Keep recording it; don't add a hint to the prompt.

**For the 2.1 thread, after the runs:**
- **H-fix 1 (the grep false positive).** In shell text, `walk()` resolves every `..` token, including those inside a quoted search pattern.
  - **Fix:** treat a quoted pattern argument of `grep`/`rg` (the first non-option argument, or the value after `-e`) as data, as heredoc bodies already are. At least, extend the `SPECIFIER` exemption to `from '../x` in shell text when the quote isn't closed inside the token.
  - **Tests:** the exact Opus command passes; `cat ../x`, `ls ../../` and `grep foo ../x` still fail.
- **No change for the tool-results read.** That folder is shared with the dispatcher, whose outputs are there, and the recovery was cheap.

## 6. The headline score

- **The scorer computes QC 3's score:**
  - `score.json`'s `total` is (earned − guards) ÷ 233 × 100, floored at 0 (52.34, 58.89), with `max_judged` 100.
  - I recomputed Sonnet's from the items and clusters (65 standalone + 61.95 from clusters = 126.95), and it matches.
- **The reports don't say it's a percentage.** RUN.md and score.md print "Score: 52.34 · points 126.95 − guards 5 of 233". The dispatchers then reported "score 52.34" beside "67.53% of checks passed", which reads like raw points.
- **H-fix 2:** label it in RUN.md, score.md and the `record` line.
  - **The line:** "Score: 52.3% (126.95 − 5 = 121.95 of 233 points) · checks passed 59.7% (46 of 77) · strict pass no".
  - **In `score.json`:** add `"unit": "percent"` beside `total`.

## 7. First read of the verdicts (QC 8), and the fixes

**The verdicts make sense.** I read every not-met and split verdict against its note, and opened pictures where one looked off.
- **Opus over Sonnet:** Opus met every check Sonnet met, plus six (P-7, P-cash, K-cash, FT-1, R-2A, R-2C).
- **Both met:** 46 checks (127 points, 54%).
- **Both missed:** 25 checks (91 points, 39%).
- **Split:** 6 checks (15 points).

**QC 8 (first read): both models lose points on the decisions the task targets,** not on capture, thresholds or wording.

| What both missed | Checks | Points |
|---|---|---|
| The cart's trip conclusion ("one trip, Friday") | K-2 ×7 | 30 |
| Travel time and the trade-off between shops | L-3, P-4, P-6 | 15 |
| An other-shop card in the first two screens | L-1 | 10 |
| Collection days in the buy box | P-5A, P-5B, P-5C | 10 |
| Each piece under its shop on the confirmation | F-1 (critical) | 5 |
| Offering the cardigan at Fort Greene | K-3 | 5 |
| What choosing a shop does | SEL-1 | 5 |
| Words on the polo page before a size | P-1 | 5 |
| Fitting-room and cash copy | P-fit, K-fit, F-cash, H-fit, H-bar, BAR-fit | 4.8 |
| Which shop an alert covers | S6-2 | 1 |

**Risk for the 2.5a gate (not a 2.3 trigger):**
- **Opus medium already scores 58.9%,** above the 55% go line, and xhigh should score higher. 2.5a may land in "55–65%: 2 more runs", or above 65%, which means back to Section 1.
- **Groups both runs fully met:** messages (8 checks, 27.4 points), the help page (5 checks, 3 points), and K-1's collection days (7 checks).
- **QC 9 limit:** if xhigh meets these too, they give no gradient, and QC 9 caps such checks at 20% of points.
- **Next step:** worth a look in the redesign before 2.5a. The parked ideas are in improvement_plan.md.

### Fixes

| # | What | Kind | Where it goes | Done |
|---|---|---|---|---|
| 1 | **P-8 lacks its view.** It compares the jeans page with the V04 card, but its call has no V04. Add V04 (the jeans card on the S listing) to P-8's views, or move P-8 into group 2, which holds V04. The same applies in per-check mode | missing view | rubric session (task) | **done** in revision 7: P-8 reads V04 and V05 in group 2 (V03–V06). G-invented-facts and G-trap2-early still cover V05 there |
| 2 | **R-2A/B/C test two things.** The title says "each part has its own status", but Met also needs the ready time while a part is being prepared. Sonnet lost R-2A and R-2C (3.3 points) only on the ready time. Retitle it to say both ("its own status, with when it'll be ready while it's prepared"), or split off the ready time (QC 3: no X-and-Y checks) | ambiguous | rubric session (task) | **done** in revision 7, another way: R-2 is status only, and R-3A/C became "its own collection window (ready from, collect by)", with both ends required. Same item count and points; a design like Sonnet's in 2.3 now passes R-2A/C and fails R-3A/C |
| 3 | **The travel-time checks (L-3, P-4, P-6, 15 points) may go unearned.** Neither run shows a travel time anywhere (Opus reads `transitMinutes` but never displays minutes). The brief never mentions travel; the grounding is `transitMinutes` and "someone who crosses Brooklyn". P-4's "from the selected shop" is a stretch too: the minutes are shop to shop, and the customer isn't at the selected shop. No change now. If 2.5a's Opus xhigh runs miss all three, treat it as a spec problem (QC 10) | possible impossible | watch in 2.5a | — |
| 4 | **The manifesto decoy is borderline.** G-unaffected fired on Sonnet's rewrite of "Our Red Hook shop carries…". The guard did as designed (design.md lists it as a decoy), but the sentence can fairly be read as one-shop framing. The owner's call: keep it, or make the decoy unambiguous | ambiguous guard | The owner, then the rubric session | — |
| 5 | **Groups both runs fully met** (messages, help page, K-1). Not dead on two medium runs, but they're the likely QC 9 failures | possibly too easy | watch in 2.5a | — |
| 6 | **Capture file names vary by agent.** Give each save a fixed name in capture.md (e.g. `V17-9mdx-full`), so coverage can be checked by script (needed for H5) | capture | rubric session (capture.md), then 2.1 | **done** in revision 7: capture.md's "File names" rule, `<view>-<detail>-<save>`. coverage.py now reports names off the rule, accepts the kit's `-focus` close-ups, and still reads the 2.3 runs' older names. The rule also lists the close-ups: `focus`, or `focus1`, `focus2` … when there are several |
| 7 | **H-fix 1:** the guard's `..` false positive on grep patterns (§5) | harness | 2.1 thread | **done** in `4f04379`: the exact Opus command passes; `cat ../x`, `grep foo ../x` and a grep followed by `; cat ../y` are still refused (checked here; guard and v3 tests pass) |
| 8 | **H-fix 2:** label the score as a percentage (§6) | harness | 2.1 thread | **done** in `4f04379`. The three 2.3 runs keep their old RUN.md wording |

**No dead checks on the floor:** it met nothing. **No impossible checks so far:** every check both runs missed is a design decision the brief asks for. Fix 3 is the one to watch.

**Step 2.4: not needed on revision 7 (checked 2026-11-22).**
- **Rewording:** revision 7 rewords 6 of 77 checks (7.8%: P-8, R-2A/B/C, R-3A/C), against the ~15% line. No item was added or removed, and the points are unchanged.
- **Judge setup:** `judge_prompt.md`, `judge_schemas.json` and `build_judge_calls.py` are byte-identical to the 2.3 snapshot, with the same model, effort and grouped mode. Only P-8 and V05 moved from group 3's call to group 2's.
- **Decided:** wait for the hardening-ideas thread's review.
- **Then:** rejudge both 2.3 model runs once with `--current` on the resulting revision (no new runs). That judges the changed checks, P-8 with V04, and adds a second rejudge to the consistency evidence. After that, freeze (v3.0, tagged).
- **What would bring 2.4 back:**
  - The owner's verdict review disagrees with more than ~10% of verdicts. That means per-check judging, a judge-setup change.
  - The hardening thread rewords or adds about 6 more checks, taking the total past ~15%.
  - Reweighting alone doesn't count: existing judgments are rescored.
