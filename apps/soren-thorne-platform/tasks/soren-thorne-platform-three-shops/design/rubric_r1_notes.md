# Rubric r1: notes (step 3.6)

**Status:** r1, 2026-11-29. Built from [v3_update_plan.md](v3_update_plan.md) §3 with the reduced scope the owner set (first scored run first, then iterate), and 3.5's changes. Tagged locally `soren-thorne-platform-three-shops/r1`; pushing the tag waits for the owner's OK.

## What's in r1

| File | What |
|---|---|
| `task/tests/rubric.md`, `rubric.json` | 63 positive checks in 6 sections and 23 items, 17 guards, 2 gates. `build/build_task.py` makes the JSON from the markdown and scoring.md |
| `task/tests/scoring.md` | Points by type, how each check earns, guard costs, what a failed gate does (§5), the scripted inputs, the 14 judge groups |
| `task/tests/judge_prompt.md`, `judge_schemas.json` | Task 1 v3's, for the platform: the `partial` verdict for 3-level checks only, the mockup rule, scripted checks never asked of a judge |
| `task/tests/build/build_judge_calls.py` | Task 1 v3's builder: paths that work in the task folder and a run's snapshot; scripted checks left out; a 3-level lead line |
| `task/tests/fact_sheets/` | 15 sheets, from [tools/build_fact_sheets_r1.py](tools/build_fact_sheets_r1.py): Task 1 v3's carried facts, the platform's, and the untouched site's text for the guarded sections ([facts/r1/base_text.json](facts/r1/base_text.json), from the floor capture) |
| `task/tests/scorer/` | Task 1 v3's scorer, ported: types, 3-level, scripted sets from the functional layer, G-restored and G-checks from the harness, A4's limits enforced. 61 tests pass, 7 of them r1's |
| `task/tests/capture/mockups/` | The two mockups, saved as V01's and V04's `mockup` pictures so the judge sees them beside the pages |
| [harness_entry_r1.json](harness_entry_r1.json) | With `judge` and `scorer` |

**Counts:** 80 checks: 54 binary (73 points), 2 3-level (6), 7 set (21), 17 guards (−39). 13 scripted (28 points), 50 judged (72). Judging: 15 grouped calls (14 groups and the guard call).

## What moved from the plan

1. **13 scripted checks, not 16.** The three multi-step flows (AC-change-rm, DK-deliv, A-send) are out of r1. DG-in, scripted in the plan and missed in 3.5, is in: the functional layer reads CU1's digest at B, and it fails on the floor.
2. **Their 6.5 points went to the judged checks on the same surfaces,** so the positives stay at 100: AC-change-shop 1 → 3.5, A-copy 1 → 2, A-acct 0.5 → 1.5, DK-count 1 → 2, DK-slip 1 → 1.5, DK-slip-lines 0.5 → 1.
3. **L-reach has 4 surfaces;** search is judged, through SR-stale (3.5).
4. **The listing sets compare product links,** and **MS-ready is all or nothing per reservation** (3.5).
5. **The biggest item is 3.1 (7.5 points),** not 2.1.
6. **DK-C reworded.** At C, ST-350F's Fort Greene part is already on Fort Greene's rail, not "ready Monday". The check asks that Red Hook's page says the other part is at Fort Greene, which is closed that day.
7. **Guards judged in r1:** G-decoys and G-urgency (text scans later), G-wrong-shop, G-per-part, G-unaffected, G-one-shop-copy. **Scripted:** G-restored, G-limits (with the shop pages' text compare) and G-checks.
8. **The help-page cap is 1 point,** on V26, for G-clock, G-trap2-early and G-invented-facts.
9. **Groups:** the desk is split by clock (12 at A, 13 at B and C), and V29 sits in both.

## Checked

- `rubric.json` builds; every judged check is in exactly one group, and each group covers its checks' views. The scorer accepts it and its A4 limits (guards 39 ≤ 40, biggest guard 5 ≤ 7.5, 3-level 6 < 15).
- The harness's `calls.py` plans the 15 calls from a snapshot laid out as a run's, and stages group 1 and group 12 from the floor dry run's capture (13 and 16 pictures, the mockup labelled).
- An all-right judging with every script passing scores 100; an all-wrong one with the floor's real functional results scores 0.
- The shop pages' `main#main` holds neither header nor footer, so the G-limits compare doesn't charge a footer that reaches all three shops.

## Not yet

- **A fresh reviewer** reads the brief and r1 for cues and plainly unfair checks before 4.1 (3.8a).
- **The per-check grounding review (A3) and the full section A** come once the rubric settles.
- **The scorer's README** still describes Task 1 v3; it's rewritten before packaging (C7).
- **The reference solution** is paused; A9 and the oracle wait for it.

## Before the first judged run (2026-11-29)

From the harness's offline check of the judged path on the clean floor:
- **DG-in** is in the functional script at B (committed with r1) and fails on the floor. The offline check read the clean floor `8009e9a`, which ran before 3.6, so it had no B result; a new floor has one.
- **The judge is pinned:** `judge.model` opus, `judge.effort` medium in [harness_entry_r1.json](harness_entry_r1.json), as Task 1 v3 and the Harbor verifier judge.
- **No strict pass in r1.** It has no critical checks, and G-wrong-shop not firing on a run that changed nothing says nothing, so `strict_pass` is null (scoring.md §4). G-wrong-shop stays a 5-point guard, no longer labelled critical.
