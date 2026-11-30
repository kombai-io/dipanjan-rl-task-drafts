# Gate record: r4

**Status:** r4, not yet tagged, 2026-11-30. We measured the counts and sizes from the files committed at `14d72b0` (`task/` tree `61c0ebc`, rubric.json revision 4, sha256 `bda07172b99d…`). This file lands in a later commit that changes only `design/`, so a tag on it or after it still matches r4's `task/` tree, and the harness reads this file at the tag. The reviews behind A2 to A7 are rounds 1 to 3 of [review_log.md](review_log.md); r4's own diff gets its round before the tag. QUALITY.md section A binds a finished task; during design these rows guide the next revision.

| # | Check | Value | Mark |
| --- | --- | --- | --- |
| A1 | Rubric size | 77 checks: 49 binary, 2 3-level, 7 set, 17 guards (plus 2 gates); 6 sections, 20 items, none with a single check. R3 closed: K-3 joined item 4.2 and DK-stock item 6.2 | Ideal |
| A2 | The brief | `instruction.md` unchanged since r1; review round 1: every bullet holds, no finding; brief.md's checklist and cue scan | Ideal |
| A3 | Fair and grounded | all 75 checks tagged with a basis and the sentence or file it rests on (positive: 55 D, 3 E; guards: 8 D, 7 E, 2 C). New bases in r4: DK-other-last, DK-C-closed, P-GP, and the mockup in K-cash, K-fit and GP-msg. SR-stale's open question (R9, R23) went with it. Rounds 1 and 3 read the checks by judgement; R6, R8 and R11 are open. The one-check-at-a-time reviewer read hasn't run, and r4's diff hasn't had its round | Not measured |
| A4 | Grading form | 100 positive points; 3-level 5 (5%, under 15%); guards 39 (39%, under ~40%); biggest guard 5 (G-wrong-shop), under the biggest item (3.1, 7.5); restored paths one deduction (G-restored, 2). One defect, one charge (the owner's reading, 2026-11-30): rubric.md §1 "Same defect", scoring.md §3, each check's "Covers" and each guard's "Still this guard's"; 12 cases in r4_notes.md, 3 of them judgement calls. R12 closed by that rule. Weights moved by harm: P-D, P-B and AC-res (part of R13). Stated zeros as r3 (scoring.md §5). Open: the rest of R13 (AC-change-shop at 3.5), R18 | Within limit |
| A5 | Trap ledger | trap_ledger.md (r4): 26 rows, each with its checks and guards. Row 18 now has a guard (G-one-shop-copy, the desk header); rows 19 and 24 have no decoy to guard; row 22's control (CU9's digest, V39) is captured but unguarded; row 26 (the two UI kits) is unscored and unguarded. Guards cover all three kinds: limits (G-restored, G-limits, G-checks), decoys (G-decoys, G-machinery, G-unaffected) and invented facts (G-invented-facts, G-clock, G-urgency) | Within limit |
| A6 | No test cues | round 1: no cue in the prompt as sent (with the harness's closing paragraph), the packaged commit's message or a search of base/. The brief and base-1 are unchanged since; r3's Opus transcript matched the prepared prompt | Ideal |
| A7 | No leaks | round 1: nothing in base/ holds the rubric, judge prompt, fact sheets or answers; both mockups and the shop photos ship in the base; nothing points outside it. The judge's copies of the mockups are in tests/capture/mockups/ | Ideal |
| A8 | Base size | 58,595 (tools/count-lines on base-1, tree a641d4f), confirmed in round 1; r4 uses the same tree | Ideal |
| A9 | Change size | no reference solution yet (step 5.2). The sketch, rebased on base-1, changes 3,187 lines (2,635 with -w); that's the sketch's figure, not the reference's | Not measured |
| A10 | Design thinking | 72 of 100 points judged, on decisions. Facts are mostly in guards: r4 moved FT-1 and DK-header into G-one-shop-copy and dropped H-fit and SR-stale. Three checks are still met by not stating a wrong fact (P-cash, GP-msg, L-stale; 3 points), each with a precondition the floor can't meet | Within limit |
| A11 | Multimodal | two mockups; fidelity read at A only, on the state they show (M-fid, H-fid, 5 points); their decisions read in states they don't show: M-closed and H-dec at C, H-thx at B, and K-cash, K-fit and GP-msg, which cite the home mockup's Greenpoint facts | Ideal |
| A12 | Anchors | no r4 floor or oracle run yet. The r3 floor's verdicts read under r4 give 0 of 58 positive checks, with its guards floored at 0, so we expect 0% (within 10%) once it runs; no oracle until step 5.2 | Not measured |

**Scripted and judged:** 12 checks scripted (28 points), 46 judged (72). Scripted guards: G-restored, G-limits, G-checks. The judge makes 15 grouped calls per judging, as r1 to r3.

**What changed since r3** ([r4_notes.md](r4_notes.md)):
- **Part A** (`df69a74`): review round 3's fixes for R20, R21, R24, R25, R26 and R28. AC-res and AC-change-shop need each piece under its own shop; P-6 needs both differences; G-per-part names a heading; H-thx's basis names the struck-through programme line.
- **Part B** (`14d72b0`): the hardening package ([r4_hardening.md](r4_hardening.md)) and "charged once" per root cause, the owner's call of 2026-11-30. Counts go from 80 to 77, positive checks from 63 to 58, items from 23 to 20; points, guards and gates unchanged.

**The 4.1 run (scored on r3) re-scored under r4:** 51.1% (57.09 earned, −6 in guards), 54.3% of positive checks passed (31.48 of 58). The run scored 0 on 26 of 58 checks; 24 of the 30 B3 candidates are still in the rubric. From `design/tools/rescore_hardening.py`; the three new checks are estimates from the saved text.

**Reviews behind A2 to A7:** rounds 1 to 3. No blocker or major is open. Open minors: R6, R8, R11, the rest of R13, R18, R19, R22's capture (H-fit dropped instead), and the G-clock D case noted in r4_notes.md.
