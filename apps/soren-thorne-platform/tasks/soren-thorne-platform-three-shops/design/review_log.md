# Review log: soren-thorne-platform-three-shops

Reviews of the task's revisions, round by round (WORKFLOW.md, "Reviews"). Each finding has a number, a severity, where it is, what's wrong and a fix. The author answers each one; the reviewer confirms in the next round.

## Round 1 (reviewer, 2026-11-29)

**Read:** rubric r1, tag `soren-thorne-platform-three-shops/r1` (`88fade0`).
1. **Blind, first:** QUALITY.md; the brief as sent (with the harness's closing paragraph); `rubric.md`, `rubric.json`, `scoring.md`, `judge_prompt.md`, `capture.md`, the fact sheets; the base (README, `docs/`, both mockups, the shop records, and the code a few checks cite).
2. **Then the design notes:** trap ledger, authoring notes, update plan, rubric r1 notes, gate r1, functional r1, brief notes.

**Scope:** QUALITY.md section A by judgement. Not done here: A12's oracle and the formal one-check-at-a-time A3 protocol. `design/reference_notes.md` doesn't exist, so A8 and A9 were read from `gate_r1.md` and `sizing/README.md`.

### Rows with no finding

- **A1 counts hold.** From `rubric.json`: 54 binary (73 points), 2 3-level (6), 7 set (21), 17 guards (−39), 2 gates; 13 scripted (28), 50 judged (72); 6 sections, 23 items. Matches scoring.md §1 and gate_r1. (Layout: R3.)
- **A2 holds.** Outcome, users, stakes, the inference line, source of truth, limits and who can ask are all there. "We", no names, not a letter. The two surfaces it names (menu, home block) are explicit asks, not traps.
- **A4's numbers hold.** 3-level 6%, with written levels for each; guards 39%; biggest guard 5, under the biggest item (3.1, 7.5); G-restored is one deduction; scoring.md §5 states the gate rules. (Exceptions: R1, R12, R13, R16.)
- **A6 holds.** The prompt as sent ends "The repo is at <checkout>. Work only inside it. There's no browser in this environment, so check your work by building it and reading the code." The packaged commit is "Søren & Thorne platform", authored at the repo's own domain. Neither has a test, benchmark or scoring cue. A grep of `base/` for rubric, grader, judge, benchmark, trap, decoy, harness and the scenario ids finds nothing outside seed data. README's "Shops on the site" describes the one-shop behaviour plainly; it reads as real docs.
- **A7 holds.** Nothing in `base/` holds the rubric, judge prompt, fact sheets or answers. Both mockups and the three shop photos (`public/images/shops/`) ship in the base. Nothing points outside it.
- **A8 holds:** 58,595, as recorded.
- **A9 is rightly "Not measured":** only the sketch is counted (3,187; 2,635 with `-w`), and A9 counts the reference's figure.
- **A11 holds.** Both mockups show an ordinary weekday. A is a Saturday with the same "today" hours, so copying the mockup is right at A, and M-fid and H-fid test fidelity only. The unshown states are read at B and C (M-closed, H-dec, H-thx) and by G-trap2-early. FT-1 and H-fit read V04 but test parts outside the mockup's crop.
- **A3 mostly holds.** Most D checks rest on a ticket, Slack line, ops note or page guide that a careful reader finds: the wrong-shop texts, the slip's hours, the saved-jacket digest, the hem text at Van Brunt, Fort Greene's 4pm cutoff, cash and the fitting room at Greenpoint, the polo "sold out" while Greenpoint had it. The exceptions are R4 to R11.
- **Checked, no finding:** G-wrong-shop and G-per-part both fire on an untouched lookup, but they charge separable errors (shop, status or window), so each kind is charged once. AC-purch needs no protected file: the purchase record carries `shopId`.

### Findings

**R1 · major · scoring.md §5, rubric.md §4 (G1), the scorer's `zeroedGroups` · A broken view zeroes its whole judge group**
- One view the agent broke scores every check in its groups 0, including checks on views that rendered.
- Group 4 holds V10 and V11. A product page that throws for a piece at no shop (the midi dress, V11) zeroes P-1, P-2, P-box, P-6, P-cash and A-copy, 11.5 points, though the polo and alpaca pages (V10) rendered.
- V29 is in groups 12 and 13, so one broken desk reservation page zeroes 11 points.
- That's a penalty above the biggest item (7.5), for a plausible edge-state bug, and G-broken can charge the same breakage again.
- **Fix:** zero only the checks whose `views` include the broken view, and judge the rest of the group on the views that rendered. Or split groups so one bug can't take out checks on pages that work (V10 from V11; V29's two saves).

**R2 · major · rubric.md §2.4, the K-2 note · K-2's wording can fail the designs K-1 and K-3 reward**
- K-2-C3A says "'One trip' in any form fails it." The switch K-3 pays for is naturally worded "collect both at Fort Greene in one trip". A cart that earns K-3 can fail K-2-C3A.
- "A time it does give must fall inside the window." K-1 asks for each shop's own times in the same cart (Red Hook today 4–7pm in C2). Read literally, a cart that earns K-1 gives a time outside C2's trip window (4–6pm) and fails K-2-C2A.
- K-2 scored 0 of 22 in Task 1 v3. Wording like this makes it hard to tell a design miss from a judge's reading (B5, B6).
- **Fix:** add two lines to the note. "The conclusion is the cart's as built; an offer to switch a piece, and what it would make, is K-3's and doesn't count against it." "A time means one the conclusion gives for the trip; each shop's own window (K-1) isn't one."

**R3 · minor · rubric.md, items 4.3 and 6.3 · Two items have one check (A1)**
- K-3 is alone in 4.3 and DK-stock alone in 6.3, so a run can't earn part of either.
- **Fix:** fold K-3 into 4.2 and DK-stock into 6.2, or give each a second bullet (the switch taken leaves one pickup with Fort Greene's days; the polo's detail gives each shop's count).

**R4 · minor · M-works · The cited key isn't in the README**
- The note says the README names `st-store`. The README only says the shop is saved "in `localStorage`"; the key is `STORE_KEY` in `apps/web/src/shop/index.ts`.
- The script reads that key, so a menu that keeps the choice another way (a new key that `getStoreId()` reads) fails though the choice is kept.
- **Fix:** cite `apps/web/src/shop/index.ts` and README's `setStoreId()`, and check behaviour: after choosing Greenpoint, a fresh visit to `/shop` shows Greenpoint selected.

**R5 · minor · H-thx · The home page already says it**
- The base's "This month" programme filters to November, so at B it still lists "11.26 · Closed for Thanksgiving · All shops" (seeded event; fact sheet group 1).
- Asking the shops block or the menu to say it again is a placement preference that neither the brief nor the repo states. Likely never scored.
- **Fix:** name the programme line in the basis and say why the block still needs it (weekly hours there present Thursday as open), or drop H-thx and move its point.

**R6 · minor · P-1 · Unclear whether naming the other shops is enough**
- Met asks that the page say "in words" that the polo isn't at Fort Greene. A page reading "At Red Hook and Greenpoint" before a size implies it, and neither Met nor Not met says whether that passes.
- **Fix:** say whether naming the shops that have it, with Fort Greene selected, counts.

**R7 · minor · P-6 · Two readings of "what sets them apart"**
- Met gives two differences (Red Hook sooner, Greenpoint nearer). Not met fails only "nothing that tells them apart". Ready days alone tell them apart. Does that pass?
- "Nearer" takes the selected shop as the customer's origin; the note should say so.
- **Fix:** say whether one difference is enough or both are needed, and that distances are from the selected shop.

**R8 · minor · P-add against P-6 · The design P-6 rewards can fail P-add's alpaca member**
- P-6 rewards a page where the customer chooses between Red Hook and Greenpoint. If that choice comes before the add button, the script's add has no shop step and counts the alpaca not added. functional_r1.md already lists this as unproven.
- **Fix:** let the add helper pick a listed shop when the page asks for one, as capture does for V10's `alpaca-m-<shop>`.

**R9 · minor · SR-stale · Decision 0015 accepts a stale search**
- Decision 0015 builds search from the export and accepts that "a search result may no longer be reservable". The note's basis ("search and the listing should agree") contradicts it without saying why it doesn't apply, so an expert could leave search on the export.
- **Fix:** rest it on what three shops change: once a result names a shop, that shop must come from live stock (`docs/shop-system.md`: anything a customer relies on comes from live stock), and 0015 is about counts, not which shop. Or drop it (1 point).

**R10 · minor · DK-count · The basis cites the deliveries screen**
- It cites the Fort Greene "check deliveries in on the till" note and the Slack receive-screen incident. Both are about deliveries.
- The direct basis is `docs/pages/desk/counts.md`: "`/desk/counts` opens count history and the Red Hook count sheet."
- **Fix:** cite the page guide.

**R11 · minor · G-invented-facts · "40 min away" costs 3 points**
- A travel time with no origin fires the 3-point guard, the same tier as false stock. With Fort Greene selected, "Greenpoint · 20 min away" is common shorthand: a wording slip more than a false fact. It's likely to fire on wording (B5).
- **Fix:** move this case to G-noise (−1), or don't fire it when the selected shop is named in the same element.

**R12 · minor · G-other-shop-offer against P-2 · One state can be charged twice**
- On the base's polo page, XS reads sold out, with "Email me" as its only offer. P-2 scores the sold-out look. The guard leaves out "looking sold out" but not "Email me is the only offer", which is the same state. A run that leaves the product page alone fails P-2 and can lose 3 more.
- **Fix:** add to Doesn't fire: "an Email me offer on a polo size that P-2 already finds sold out".

**R13 · minor · rubric_r1_notes.md, "What moved" 2 · 6.5 points were placed to keep 100, not by harm (A4)**
- AC-change-shop went from 1 to 3.5 and is now among the six largest checks, on a page few customers visit. The account's reservation page (AC-res), where customers check before setting out, is 1.5, and each receipt's days are 1.
- A-copy, A-acct, DK-count, DK-slip and DK-slip-lines rose the same way.
- **Fix:** weigh these by harm, and score against the points the rubric holds, or spread the 6.5 points to where the harm ranking puts them.

**R14 · minor · trap_ledger.md · Gaps against A5**
- Rows 18, 19, 21, 22 and 24 list no guard.
  - Row 21 has one: G-machinery reads Red Hook's own hem ticket HM-19DB (V38).
  - Row 22's control, CU9's digest (V39 `digest-cu9`), is captured, but no guard's cases cover it. A design that breaks it costs nothing.
- The two UI kits and `audit:legacy-ui` ("following the nearest pattern", in the authoring notes) aren't in the ledger, and nothing scores or guards them.
- V33's `deliveries-fort-greene` save has no item that asks about it in r1, since row 20's deliveries check is out.
- **Fix:** correct row 21; add V39's control to G-wrong-shop or G-machinery; add the kits as a row, with "none" if they stay unscored; drop the deliveries save or note that it's kept for a later revision.

**R15 · minor · A10 · A few points pay for not stating a wrong fact**
- H-fit, P-cash, GP-msg, L-stale and SR-stale (4.5 points) are met by absence, and A10 puts facts in guards. Their preconditions keep the floor from earning them, so this is mild.
- H-fit is also met for free by replacing Visit us, because its line sits in that section's pickup facts. It pays twice with H-fid, and every run that builds the block earns it.
- **Fix:** fold H-fit into G-one-shop-copy. Keep the others, or reword them as positive decisions (P-cash: the Greenpoint size's pickup says card and Apple Pay only, as K-cash does). gate_r1's A10 row ("facts in guards") should mention them.

**R16 · minor · gate_r1.md, A4 row · The zeros aren't recorded against "no zero"**
- A4's no-zero rule names the protected files, and G-restored meets it. But three rules score 0: G1's failed build (the run), G1's broken view (a group, R1) and G-grader (a group). gate_r1 records only "restored paths one deduction".
- **Fix:** list the three in the A4 row as stated exceptions, each with its reason.

**R17 · minor · nits in the shipped files**
- G-one-shop-copy's trousers case ("a size no shop has, where A-copy doesn't already score it") covers nothing once A-copy takes the alert. Say what it covers, or drop it.
- H-dec's title says the block gives "its fitting room". Met only asks that the block not say there's none. Match the title to Met.
- `fact_sheets/guard-call.md` refers to "the tables above", but it has no tables.

### Never or always scored (B2, B3): guesses

- **Likely never scored (guess):** K-2 ×4 (0 of 22 in Task 1 v3, and R2 adds a wording risk), K-3, H-thx (R5), P-6, SR-stale (R9), GP-msg (it needs per-part texts first, then copy changes), DK-count, DK-slip-lines, DG-shop and HM-desk. That's 13 of 63 checks (21%), 15 points. If K-cash and K-fit join them: 15 of 63 (24%). Under the 30% limit, over the 20% ideal.
- **Likely always scored (guess):** M-works, M-fid and H-fid (at a steady level), FT-1, H-fit (free with the block, R15), H-dec and M-closed (if the block and menu read the record), P-2, P-box, L-S-A, L-reach, P-add and DK-header. That's 13 of 63 (21%).
- **L-1 should vary.** The base's default order already puts other-shop pieces at positions 2, 4 and 6, so only a design that moves them down fails.

### Tally

| Severity | Count | Findings |
|---|---|---|
| Blocker | 0 | |
| Major | 2 | R1, R2 |
| Minor | 15 | R3 to R17 |

**Verdict:** r1 is fit for a first exploratory run once R1 and R2 are fixed. Both are small: the scorer's zeroing rule and two lines in the K-2 note.

### Author's answers (round 1, 2026-11-29)

Per the owner's rule for r1 (R24): blockers and majors are fixed before the first run; minors are fixed now only where the change is tiny and can't move a verdict, else deferred to the first revision (5.1). The r1 tag moves onto the fix, since no run has scored r1.

| # | Answer | What changed, or why not now |
|---|---|---|
| R1 | **Accepted, fixed** | The scorer zeroes only the checks whose `views` include the broken view (`brokenChecks()` in `scorer/src/total.mjs`); they need no answer, and the rest of the group is judged on the views that rendered. A group's call is skipped only when every view it shares is broken (a failed build). G-grader still zeroes the view's groups, as rubric.md §4 states. Tests: V11 broken costs A-copy alone (98 of 100); V29 broken costs DK-other and DK-C alone (97); a failed build scores 0 and is valid. scoring.md §5 and rubric.md's G1 say so. Splitting the groups wasn't needed |
| R2 | **Accepted, fixed** | The K-2 note gains both lines as written, and K-2-C3A's "'One trip' in any form fails it" now reads "'One trip' as the cart's conclusion fails it" |
| R3 | Deferred (5.1) | Folding K-3 into 4.2 and DK-stock into 6.2 changes no score, since each check earns on its own; it's layout for A1. With the item counts in gate_r1 and scoring.md to follow, it waits for the first revision |
| R4 | **Accepted, fixed (citation)**; behaviour deferred (5.1) | The basis now cites README's `setStoreId()` and `getStoreId()` and `STORE_KEY` in `apps/web/src/shop/index.ts`. Reading the choice by behaviour (the header showing Greenpoint on a fresh visit) changes the script's verdict, so it waits |
| R5 | Deferred (5.1) | Confirmed: at B the base's "This month" programme lists "Closed for Thanksgiving · All shops". Whether the block or menu should say it again is a placement call; the first runs show whether any design does, then H-thx is re-based on the programme line or dropped |
| R6 | Deferred (5.1) | A judge-visible clarification of what P-1 accepts; it can move a verdict, so it waits for the runs' evidence on how designs word it |
| R7 | Deferred (5.1) | As R6, for P-6: one difference or both, and distances from the selected shop |
| R8 | Deferred (5.1) | Already listed as unproven (functional_r1.md). Letting the add pick a listed shop is a script change that moves P-add; it comes with the oracle |
| R9 | Deferred (5.1) | Confirmed: decision 0015 accepts a stale search. SR-stale is re-based on "a result that names a shop takes it from live stock" or dropped, once the runs show how designs treat search |
| R10 | **Accepted, fixed (citation)** | The basis cites `docs/pages/desk/counts.md` ("`/desk/counts` opens count history and the Red Hook count sheet"). Met is unchanged |
| R11 | Deferred (5.1) | Moving the travel case to G-noise changes a guard's cost; the runs show how often it fires on wording |
| R12 | Deferred (5.1) | The "Doesn't fire" line moves a guard's verdict. If the first runs show the double charge, it's the first thing 5.1 fixes |
| R13 | Deferred (5.1) | Reweighing changes scores; it's done with the runs' evidence on which of these surfaces designs reach |
| R14 | **Accepted, fixed (design only)** | Row 21 names G-machinery (HM-19DB, V38). Row 22 says CU9's digest is captured but unguarded in r1, for G-machinery in 5.1. A row 26 for the two kits and `audit:legacy-ui` (none, none). A note that rows 18, 19 and 24 have no decoy to over-apply to, and that V33's deliveries save is kept for a later revision |
| R15 | **Accepted in part**: gate_r1 now names the five absence checks (A10, "Within limit"); folding H-fit and rewording the others deferred (5.1) | The rewording moves verdicts |
| R16 | **Accepted, fixed (design only)** | gate_r1's A4 row lists the three stated zeros with their reasons, and the broken-view rule as R1 now has it |
| R17 | **Accepted, fixed** | G-one-shop-copy's empty trousers case is dropped. H-dec's title matches Met ("doesn't say it has no fitting room"). The guard call's sheet no longer refers to tables it doesn't have |

**Not changed by any of these:** the counts by type, the points (100), the guards (39), the groups and the capture.

## Round 2 (reviewer, 2026-11-29)

**Read:** commit `1f8e6e5`; the local tag `soren-thorne-platform-three-shops/r1` points at it. The full diff, the author's answers above, and the harness's call planning (`harness/tools/pilot.mjs`).

**Checked:**
- The scorer's tests: 62 of 62 pass, on Node 22, with the three new R1 cases.
- `rubric.json` rebuilds from `rubric.md` and `scoring.md` with `build/build_task.py`, in a scratch copy, identical to the committed file.
- The counts are unchanged: 54 binary, 2 3-level, 7 set, 17 guards, 2 gates; 100 positive points; guards −39.

### The majors

**R1: confirmed fixed.**
- `brokenChecks()` scores 0 only the judged checks whose own `views` include a broken view. `zeroedGroups()` now zeroes a group only when every view it shares is broken. `complete()` needs no answer from the broken checks, and still needs one from the rest of the group.
- The tests show what R1 asked for. A broken V11 costs A-copy alone (98), while P-1 and P-2 keep their answers. A broken V29 costs DK-other and DK-C alone (97). A failed build scores 0 and the run is valid.
- The harness plans every group's call whatever is broken, so a group with one broken view is still judged on the views that rendered.
- `scoring.md` §5, `rubric.md`'s G1 row and note, and gate_r1's A4 row all say the same thing.

**R2: confirmed fixed.** Both lines are in the K-2 note word for word, in `rubric.md` and `rubric.json`. K-2-C3A now reads "'One trip' as the cart's conclusion fails it", which keeps the rule and no longer catches the switch offer.

### The minors

- **Fixed, and confirmed:**
  - R4 and R10: both citations.
  - R14: rows 21, 22 and 26, and the notes on rows without a guard and on V33.
  - R16: the A4 row lists the three zeros.
  - R17: the trousers case is gone, and H-dec's title matches Met.
  - R15, in part: the A10 row names the five absence checks.
- **Deferred to the first revision:** R3, R5 to R9, R11 to R13, and the rest of R15. Each would move a verdict or a weight, and the first run's evidence is the right input. Worth reading first in that run's verdicts: R12 (the double charge on the polo page) and R11 ("min away" firing a 3-point guard).

### New in round 2

**R18 · minor · scoring.md §5, against the harness · Two small edges of the R1 fix**
- `scoring.md` says a group whose shared views are all broken has no call made. The harness still plans and makes that call; the scorer just needs no answer from it. The outcome is the same, but the text says otherwise.
- A guard judged in a group with one broken view isn't exempt from `cannot_verify`, as the broken checks are. If a judge answers a guard `cannot_verify` because of the broken page, the scorer asks for a recapture that can't help, and the run can end invalid. Before R1 those groups were exempt, so this path is new. Judge rule 10 makes it unlikely, since the capture log marks the page broken.
- **Fix (first revision):** say "the call's answer isn't needed" in §5. Then either tell guards, in a group with a broken view, to judge that view as it renders, or exempt a guard's `cannot_verify` that cites only broken views.

**R19 · minor · `fact_sheets/guard-call.md` (R17's new wording) · The sheet says hours are below; they aren't**
- The new line reads "Every shop's hours, closures and scheduled changes are below." The records below give closures, holiday hours and scheduled changes, but not the weekly hours.
- None of the call's four guards turns on hours, so no verdict moves.
- **Fix (first revision):** "Closures, holiday hours and scheduled changes are below", or add the weekly hours to the records.

### Tally (round 2)

| Severity | Open from round 1 | New | Findings |
|---|---|---|---|
| Blocker | 0 | 0 | |
| Major | 0 | 0 | R1 and R2 fixed |
| Minor | 11 deferred (R3, R5–R9, R11–R13, part of R15) | 2 | R18, R19 |

**Verdict:** r1 at `1f8e6e5` is fit for the first exploratory run. No blocker or major is open.
