# Hardening Task 1 (started 2026-11-21)

We're hardening our existing sample tasks to meet the lab's bar, to learn what a good task looks like before building new ones for the lab.

| Path | What's there |
|---|---|
| [1_requirements/task_QC_check.md](1_requirements/task_QC_check.md) | The 12 checks every task must pass in trial runs, plus 8 parked until Harbor packaging (v10) |
| [1_requirements/task_quality_notes.md](1_requirements/task_quality_notes.md) | Good practices for building tasks that pass them, drawn from the DOE and sukuna samples |
| [2_audit/v0_task_audit.md](2_audit/v0_task_audit.md) | Søren & Thorne T1 and T2 audited against the QC check and notes, with estimates and cheap checks |
| [3_task1_redesign/improvement_plan.md](3_task1_redesign/improvement_plan.md) | Step-by-step plan to redesign Task 1: fold T1 and T2, a richer repo, a new rubric and judge, then calibration and trial runs |
| [3_task1_redesign/repo_plan.md](3_task1_redesign/repo_plan.md) | Step 1.1: the product map and repo plan for Task 1 v3. It covers the feature inventory, the affected and unaffected surfaces, setup versus task, the data, API and docs plan, and where each trap lives. Approved 2026-11-21. |
| [3_task1_redesign/base_build_notes.md](3_task1_redesign/base_build_notes.md) | Step 1.2: what the v3 base (`1_V2. SørenAndThorne`, tag `release-2026-11-21`; `release-2026-11-20` kept for replays) holds, and the decisions taken while building it |
| [3_task1_redesign/deslop_report.md](3_task1_redesign/deslop_report.md) | Step 1.2: the content deslop pass, the reviewer's findings and the fact lock |
| [3_task1_redesign/design.md](3_task1_redesign/design.md) | Step 1.3: the task design. Failure modes per surface, scope, the trap ledger, the capture states (clocks, carts, reservations, views) and the check budget. Approved 2026-11-22. The reviews are in [design_review.md](3_task1_redesign/design_review.md). |
| [3_task1_redesign/brief.md](3_task1_redesign/brief.md) | Step 1.4: the task-runner's prompt, written as a real user prompt from the business (no personal names), with its checklist (QC 2), eval-cue scan (QC 6) and Humanizer pass. Redraft for review, 2026-11-22. |
| [3_task1_redesign/facts/](3_task1_redesign/facts/) | The fact generator, its output for the three capture clocks in design.md, and the hand check |
| [3_task1_redesign/setup/](3_task1_redesign/setup/) | Setup-only tooling: seed data, image generation, git history |
| [3_task1_redesign/rev13_proposal.md](3_task1_redesign/rev13_proposal.md) | 2026-11-23: the team's revision 12 combined with our unapplied rubric items. Built: revision 12 ported, revision 13 on it ([rev12_projection.py](3_task1_redesign/rev12_projection.py) rescores the 14 runs) |
| [_wipFiles/20261123_pendingtasks.md](_wipFiles/20261123_pendingtasks.md) | 2026-11-23: every known pending item on Task 1 after the the lab send |
| [future_improvements.md](future_improvements.md) | Known improvements not yet scheduled: deferred runs, rubric and harness gaps, and ideas held for later |
| [_wipFiles/handoff_task1_redesign.md](_wipFiles/handoff_task1_redesign.md) | Handoff for the thread that carries out the plan |
| [_wipFiles/plan.md](_wipFiles/plan.md) | Steps, status, decisions and open questions |
| [_wipFiles/sources.md](_wipFiles/sources.md) | The calls, threads and research the QC check draws on |
| [_wipFiles/plan_task2_autonomous.md](_wipFiles/plan_task2_autonomous.md) | Plan and runbook for the autonomous Task 2 v3 (Tolliver's) pass, 2026-11-22: the lens drawn from the Task 1 threads, sessions, time boxes, gates and the kickoff prompt |

Hardened tasks will get their own numbered folder here once that work starts.
