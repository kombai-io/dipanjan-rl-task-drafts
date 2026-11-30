# soren-thorne-platform-three-shops: design

**Base:** `soren-thorne-platform/base-1` (tree `a641d4f`).
**Name:** provisional. It's the folder's name and will be the Harbor task's name, so it's settled before the pull request.
**State:** seeded on 2026-11-29 from Task 1 v3 at rubric revision 13. Nothing in `task/` has been adapted to this base yet; that starts with the update plan (plan step 3.2).

**The task, in one line:** the same ask as Task 1 v3, "we have three shops now; make it right for three shops", set in the platform base. It reaches the storefront, the account, customer messages, the Shop Desk and the back office. Graded by a scripted functional layer plus a judge on a rubric in sections, items and binary bullets.

## Where everything came from

| Here | What | From |
|---|---|---|
| `../task/` | Task 1 v3's task folder at revision 13: the brief, rubric (`rubric.json` sha256 `353a5236…`), scoring rules, judge prompt and schemas, fact sheets, capture scripts. Its scorer is under `tests/scorer/`, and its judge-call builder under `tests/build/`, in Harbor's layout. All byte-identical to the source, except one line in `tests/scorer/README.md` where a name was replaced | Task 1 v3's `task/`, `scorer/`, `build/build_task.py`, `build/build_judge_calls.py` |
| `authoring_notes.md` | What each planted part of the base tests: the failure it targets and the Task 1 v3 check it comes from. The trap reasoning lives only in `design/` | the at-scale planning folder |
| `mockups/` | Sources for the two mockups. The rendered PNGs ship in the base at `docs/design/`. The HTML now points at the base's images; its fonts load from the base's `node_modules` once installed | the at-scale planning folder |
| `t1v3/` | Task 1 v3's design record: `design.md` (failure modes, the trap ledger in §4, capture states), `brief.md`, `repo_plan.md`, `rubric_notes.md`, `scorer_notes.md`, `rev13_proposal.md`, the reviews and run readouts, `requirements/` (its QC check v10 and quality notes, now superseded by the root QUALITY.md), future improvements and the open items of 23 November | Task 1 v3's folder |
| `facts/`, `tools/` | Task 1 v3's fact generator and its output, and the fact-sheet and base-text builders. Authoring tools only | Task 1 v3's `facts/` and `build/` |

Names of partners and people were replaced ("the owner", "the lab", "a teammate", "a vendor"), and local paths became placeholders.

## Inputs elsewhere in the repo

- **The gate:** the root `QUALITY.md`.
- **Grading and mockups as decided for this base:** `../../../base-notes/plan.md` §2–§5. That covers the scripted layer, Fernwell's structure, capped penalties, no zero, and the mockup fairness rule.
- **The task design direction:** `../../../base-notes/handoff-20261128.md` §2, step 11.
- **The change's size so far:** `../../../base-notes/sizing/`. The sketch is 3,207 changed lines, or 2,651 with `-w`, and it predates steps 7–8a.

## Known before step 3.2

- **`task/` is still Task 1 v3's.** It has V2's Astro paths and limits, one origin, 24 views, 37 checks and 17 guards. The update plan lists every change for the platform.
- **`tests/scorer/README.md` describes how the rubric was developed.** Rewrite it before packaging (QUALITY.md C7).
- **The task's name must not be a phrase the base uses.** The harness's guard hides task-folder names from the agent. "three-shops" with the hyphen appears nowhere in the base.
