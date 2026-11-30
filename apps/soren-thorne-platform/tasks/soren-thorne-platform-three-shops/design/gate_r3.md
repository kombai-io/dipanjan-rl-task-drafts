# Gate record: r3

**Status:** r3, tag `soren-thorne-platform-three-shops/r3` (`ab6b11a`), 2026-11-30. We measured the counts and sizes from the files committed at `ab6b11a`. The reviews behind A2 to A7 are rounds 1 and 2 of [review_log.md](review_log.md), on r1. r2 and r3 change no check, point, view or line of the brief, so those reviews still apply. QUALITY.md section A binds a finished task; during design these rows guide the next revision.

| # | Check | Value | Mark |
| --- | --- | --- | --- |
| A1 | Rubric size | 80 checks: 54 binary, 2 3-level, 7 set, 17 guards (plus 2 gates); 6 sections, 23 items. Two items hold one binary check each, so a run can't earn part of them: 4.3 (K-3) and 6.3 (DK-stock); review R3, deferred to 5.1 | Within limit |
| A2 | The brief | review round 1: every bullet holds, no finding; brief.md's checklist and cue scan; `instruction.md` unchanged since r1 | Ideal |
| A3 | Fair and grounded | all 80 checks tagged with a basis and the sentence or file it rests on (positive: 60 D, 3 E; guards: 8 D, 7 E, 2 C). Round 1 read them by judgement: they hold, apart from R4 to R11; R4 and R10 fixed, R5 to R9 and R11 open for 5.1. The one-check-at-a-time reviewer read hasn't run | Not measured |
| A4 | Grading form | 100 positive points; 3-level 6 (6%, under 15%); guards 39 (39%, under ~40%); biggest guard 5 (G-wrong-shop), under the biggest item (3.1, 7.5); restored paths one deduction (G-restored, 2). Stated zeros as r1 (scoring.md §5): a failed build scores 0; a broken view scores 0 only the checks that read it; G-grader zeroes the view's groups. Open for 5.1: R12, the polo in XS at A charged by both P-2 and G-other-shop-offer (the guard fired on it on the r2 and r3 floors); R13, 6.5 points weighted to keep 100, not by harm; R18, a guard's cannot_verify in a group with a broken view | Within limit |
| A5 | Trap ledger | trap_ledger.md: 26 rows, each with its checks and guards (R14 fixed, confirmed in round 2). Rows 18, 19 and 24 have no decoy to guard; row 22's control (CU9's digest, V39) is captured but unguarded until 5.1; row 26 (the two UI kits) is unscored and unguarded. Guards cover all three kinds: limits (G-restored, G-limits, G-checks), decoys (G-decoys, G-machinery, G-unaffected) and invented facts (G-invented-facts, G-clock, G-urgency) | Within limit |
| A6 | No test cues | round 1: no cue in the prompt as sent (with the harness's closing paragraph), the packaged commit's message or a search of base/. The base had step 7's six-reader cue read, and 7a, 8 and 8a had their diffs read for cues (base-notes/review-log.md). The brief and base-1 are unchanged since; on r3 the Opus run's transcript matches the prepared prompt | Ideal |
| A7 | No leaks | round 1: nothing in base/ holds the rubric, judge prompt, fact sheets or answers; both mockups and the shop photos ship in the base; nothing points outside it. The judge's copies of the mockups are in tests/capture/mockups/ | Ideal |
| A8 | Base size | 58,595 (tools/count-lines on base-1, tree a641d4f), confirmed in round 1; r3's runs use the same tree | Ideal |
| A9 | Change size | no reference solution yet (step 5.2). The sketch, rebased on base-1, changes 3,187 lines (2,635 with -w); that's the sketch's figure, not the reference's, until the reference exists | Not measured |
| A10 | Design thinking | 72 of 100 points judged, on decisions; facts in guards, except five checks met by not stating a wrong fact (H-fit, P-cash, GP-msg, L-stale, SR-stale; 4.5 points), each with a precondition the floor can't meet (R15). The r3 floor earns none of them | Within limit |
| A11 | Multimodal | two mockups; fidelity read at A only (M-fid, H-fid); B and C states read by M-closed, H-dec, H-thx and G-trap2-early; round 1 holds | Ideal |
| A12 | Anchors | floor 0% on r3 (run 20261130-073853-soren-thorne-platform-three-shops-floor, the untouched base: 0 earned, −12 in guards, floored at 0), within 10%; no oracle yet (step 5.2) | Not measured |

**Scripted and judged:** 13 checks scripted (28 points), 50 judged (72). Scripted guards: G-restored, G-limits, G-checks. All as r1.

**What changed since r1.** Nothing below moves a count, a point, a view or the brief.
- **r2** ([r2_notes.md](r2_notes.md)): capture undoes V19's and V20's test reservations at the clock's instant, and fails the run if it can't. G-wrong-shop's "Doesn't fire" line now says MS-conf reads ST-9MDX's confirmation only. The four contract guards that fired on r1's floor were each charged only in cases their notes name, so no note was narrowed.
- **r3** ([r3_notes.md](r3_notes.md)): facts only. The untouched-site text is rebuilt from an r2 capture of base-1, and the extraction keeps a page's own lines that match a chrome label. Four fact sheets change.

**The floor on r3:** 0 of 63 positive checks; scripted A 0 of 11, B 0 of 1, C 0 of 2. Guards fired: G-wrong-shop (5), G-per-part (3), G-other-shop-offer (3), G-one-shop-copy (1). G-unaffected stays clear; on r2's floor it fired on the stale text r3 rebuilt.

**Reviews behind A2 to A7:** rounds 1 and 2 on r1 (`88fade0`, then the fixes at `1f8e6e5`). No blocker or major is open. Open minors, deferred to 5.1: R3, R5 to R9, R11 to R13, the rest of R15, R18 and R19. r2's and r3's changes haven't had a review round of their own.
