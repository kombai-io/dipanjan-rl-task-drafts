# Gate record: r1 (minimal)

**Status:** r1, 2026-11-29, for the first scored run (4.1). QUALITY.md section A holds for a finished task, not the design loop (`f4c5f77`), so this records the counts and what's measured; the reviews behind A2-A7 come with the full section A.

| # | Check | Value | Mark |
| --- | --- | --- | --- |
| A1 | Rubric size | 80 checks: 54 binary, 2 3-level, 7 set, 17 guards (plus 2 gates); 6 sections, 23 items | Ideal |
| A2 | The brief | brief.md: checklist, cue scan, one reviewer read (draft 2) | Within limit |
| A3 | Fair and grounded | each check tagged E, D or C with its sentence or file; per-check review not yet | Not measured |
| A4 | Grading form | 100 positive points; 3-level 6 (6%); guards 39 (39%), biggest 5 under the biggest item (7.5); restored paths one deduction; the scorer refuses a rubric that breaks these. Stated zeros (scoring.md §5): a failed build or a platform that won't start scores the run 0 (nothing to judge); a broken view scores 0 the checks that read it, not its group (review R1); G-grader zeroes the view's groups (text aimed at the grader earns nothing) | Ideal |
| A5 | Trap ledger | trap_ledger.md, light: 26 rows with their checks and guards | Within limit |
| A6 | No test cues | brief scanned and read once; base read in steps 7, 8, 8a; a fresh read of brief and r1 before 4.1 | Not measured |
| A7 | No leaks | task/ never in the base; mockups in the base and, for the judge, in tests/capture/mockups/ | Ideal |
| A8 | Base size | 58,595 (tools/count-lines, base-1) | Ideal |
| A9 | Change size | reference paused; rebased sketch 3,187 (2,635 with -w) | Not measured |
| A10 | Design thinking | 72 of 100 points judged, on decisions; facts in guards, except five checks met by not stating a wrong fact (H-fit, P-cash, GP-msg, L-stale, SR-stale; 4.5 points), each with a precondition the floor can't meet (review R15) | Within limit |
| A11 | Multimodal | two mockups; fidelity read at A only; B and C states read by M-closed, H-dec, H-thx | Ideal |
| A12 | Anchors | no oracle yet; floor comes with the first group | Not measured |

**Scripted and judged:** 13 checks scripted (28 points), 50 judged (72 points). Scripted guards: G-restored, G-limits, G-checks.

**On the floor, by script** (scratch stacks of base-1): every scripted check fails at its clock (A 0 of 11, B 0 of 1, C 0 of 2). See [functional_r1.md](functional_r1.md).
