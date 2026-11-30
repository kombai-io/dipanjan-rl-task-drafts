# How the Søren & Thorne platform base was built

Records from building `base/` (frozen as `soren-thorne-platform/base-1`, tree `a641d4f`, from commit `d8e37ad` of the archive repo `kombai-io/soren-thorne-platform`). Never ships.

**How it was built:** a spec-built replica. An author thread wrote the spec and numbered notes, another agent built the base from them without seeing any task design, a reviewer thread checked every change round by round, and the owner gave every go. From step 8a on, Claude threads edited the base directly under the same review.

**Copied here on 2026-11-29**, from the private planning folders. Names of partners and people were replaced ("the owner", "the lab", "the lab's CTO", "another lab", "a teammate"), and local paths became `<workspace>/…`, `<scratch>/…` or `<claude-projects>/…`. Paths inside these files point at the old folders; this table maps them.

| Here | What | Was |
|---|---|---|
| `plan.md` | The decision memo: approach, size measure, grading, mockups, the 17 decisions | `plan.md` |
| `handoff-20261128.md` | The step table and handoff at the freeze, including how the reviewer worked | `Handoff and pending tasks_20261128.md` |
| `review-log.md`, `review-log-rounds-001-087.md` | Every finding (R1–R151) and sign-off | `review_log.md`, `_archive/review_log_rounds_001-087.md` |
| `spec/` | The builder's instructions: START_HERE, product.md (draft 20), seed_constraints.md (draft 7), and the incoming README | `_forcodex/instructions/`, `_forcodex/incoming/README.md` |
| `notes-to-builder/` | Notes 1–23 (note 23's 12 MB patch is left out; the archive repo's history has it) | `_forcodex/incoming/notes/` |
| `builder-reports/`, `builder-notes/` | The builder's milestone reports (M0–M4e, the tip edits, the staff frame, the tidy pass), its build decisions and its notes back | the builder's `wip/` and `notes_for_claude/` |
| `freeze/FREEZE_RECORD.md` | The freeze at `d8e37ad`: commits since the M4e freeze, the gates, the count (58,595 strict) | `expansion/freeze_staging/` |
| `steps/` | Steps 7 (test-hint read and note 21), 7a (UI pass), 8 (deslop), 8a (UX pass, with each app's later lists), 9 (parity run: tools and the `d8e37ad` results), and the post-M4 reads | `expansion/step7_reads/`, `step7_note_staging/`, `ui_pass/`, `step8_deslop/`, `ux_pass/`, `step9_parity/`, `post_m4_reads/` (Markdown and tools only; screenshots, logs and large patches left out) |
| `sizing/` | The change sketch (3,207 changed, 2,651 with `-w`, made before steps 7–8a) and the padding read | `expansion/sizing_sketch_*`, `padding_read_m3x3.md` |

**Not here:** what each planted part tests (the authoring notes) and the mockup sources go to the first task's `design/`. Harness prep (step 10) went into `harness/`.
