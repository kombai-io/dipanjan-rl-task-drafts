# Quality gate

Every task passes section A before any rollout, sections A and B before Harbor packaging, and all three before a pull request to the team's repo. Every run reports against it ("How runs report", at the end).

**Sources:** **Owner** is the repo owner's bar; **Lab** is a bar that labs buying tasks have asked for; **Team** is the team repo's rule; **Ours** is a rule learned from our own pilots.

## Words used

- **Check:** any scored unit in the rubric. There are four types, always counted and reported separately:
  - **binary:** pass or fail, worth 0 or 1 times its weight. Under the sections → items → bullets layout, one bullet;
  - **3-level:** a judged check scored 0, ½ or 1, used only where A4 allows it;
  - **set:** a scripted check over a set (for example, which pieces show their shop), scored by how much of the set is right;
  - **guard:** a deduction when it fires.
- **Positive checks:** the binary, 3-level and set checks together. B1–B4 are measured over these. A guard that doesn't fire isn't a pass, so guards are reported on their own (how often each fired).
- **Run:** one Opus 5.5 rollout at xhigh effort, scored.
- **Group:** 3–5 runs of one task revision.

## A. Before rollouts: the task files, sizes and anchors

Measured once per task revision. A task that fails any A row gets no group runs.

| # | Check | Bar | Source |
|---|---|---|---|
| A1 | **Rubric size** | At least **50 checks in all**, counting every type (binary, 3-level, set and guard). Each type's count is reported separately. Laid out as sections, then items, then binary bullets, so partial credit sits in every item | Owner; Lab |
| A2 | **The brief** | States the outcome, the users and the stakes. Says working out unstated constraints is part of the job. Names the repo's data as authoritative. States the limits and who may ask for what. Reads like a real prompt from the business: "we", no personal names, no letter form. Never lists scored items and never names a trap | Ours |
| A3 | **Every check is fair and grounded** | Each check is tagged with its basis and cites its sentence or file. Explicit: the brief says it. Derived: a stated outcome plus a repo file. Convention: any senior designer would do it. A human expert would find each check reasonably deducible from the task and the repo. A reviewer model that has seen no rollout reads the brief, the repo and one check at a time, and must agree | Owner; Lab |
| A4 | **Grading form** | Checks are binary (pass or fail) or 3-level (0, ½ or 1). The rules are under the table, in "A4 in full" | Owner; Lab; Ours |
| A5 | **Guards and the trap ledger** | Guards cover limits, over-application on decoys and invented facts. Every trap and decoy is in the task's ledger (in `design/`), with the check and the guard that cover it | Ours |
| A6 | **No test cues in anything the agent sees** | A reviewer model reads the prompt as sent (with anything the harness adds), every file in the base, and the packaged commit's message. It finds no sign of a test, benchmark or training task, and nothing pointing at what's scored | Lab |
| A7 | **No leaks; self-contained** | Nothing the agent works in holds the rubric, the judge prompt or answers. Nothing references files outside the base. Any image the task needs ships in the base | Ours |
| A8 | **Base size** | At least **50k lines** by the strict measure: `cloc` code lines in TS, TSX, CSS and SQL, without tests, seeds, lockfiles, generated files or i18n JSON, on Prettier 3 at 100 columns (`tools/count-lines`) | Owner; Lab |
| A9 | **Change size** | The reference solution changes at least **2k lines**: added plus removed, on formatted code, with tests and translations not counted. The figure with `-w` is reported beside it. Our target is 3k+, and about 2.2k+ with `-w`. Any figure we quote is the reference solution's | Owner; Lab |
| A10 | **Theme: design thinking in a real repo** | The points reward design decisions a user or staff member would notice, made inside the codebase. Facts are a floor (guards and deductions), not the points | Owner |
| A11 | **Multimodal** (good to have) | At least one image input the agent works from, such as a designer's mockup. On the state a mockup shows, checks test fidelity only; everything else is checked in states it doesn't show | Owner; Lab |
| A12 | **Anchors** | The oracle (the reference solution) scores **at least 90, target 100**. Any check it fails is treated as a rubric or judge bug until shown otherwise. The floor (the untouched base, and an agent that does nothing) scores **at most 10%** | Ours |

### A4 in full: grading form

Checks are binary (pass or fail) or 3-level (0, ½ or 1).
- **Use 3 levels only when a decision has degrees,** such as how closely a page follows the mockup. Write down what earns each level. 3-level checks together stay under 15% of the points.
- **Partial credit comes mostly from having many checks,** grouped into items. A run that gets part of an item right earns part of its points.
- **If a script can check it, a script checks it.** A script that checks a set (say, which pieces show their shop) scores by how much of the set is right.
- **Weight each check by how much it matters** to customers or the business. Never pay for the same fact twice, in this task or another in the same set.
- **Penalties** add up to at most about 40% of the points. None is bigger than the biggest item, and each kind of mistake is charged once.
- **No zero:** touching the protected files costs one deduction, not the whole score.

## B. Rollouts: a group of 3–5 runs

Measured in the pilot harness for each revision, then again on Harbor, whose numbers are the calibration.

| # | Check | Bar (ideal / limit) | Source |
|---|---|---|---|
| B1 | **Score** | Mean of the group's runs **under 60%**; target 45–55%. Also report the share of positive checks passed (under 60% on the mean) and every run's score. One run above 60% doesn't fail it | Owner; Lab |
| B2 | **Never scored** | Share of positive checks no run earns: **ideal under 20%, at most 30%**. Report the share of points beside it | Owner |
| B3 | **Always scored** | Share of positive checks that get the same non-zero score in every run, full marks or a steady ½: **ideal under 20%, at most 30%**. Report the share of points beside it | Owner |
| B4 | **Varied** | Share of positive checks whose score differs between runs: **ideal 50%+, at least 40%**. B2, B3 and B4 add up to 100% | Owner |
| B5 | **Fails for the reason the task targets** | Each failed check is read. Runs lose it on the design decision it targets, not on capture gaps, thresholds or wording | Ours |
| B6 | **Never-scored checks are defended** | Each comes with three things: its source sentence or file; a second reader's sign-off that a human expert could deduce it; and how the runs missed it. If they all missed it the same way, suspect the spec | Owner; Lab |
| B7 | **The judge is consistent** | In the pilot, each run is judged 3 times. The score varies by at most 5 points across the three, and a check that flips in 2 or more runs gets rewritten. The judge's model, effort and prompt are pinned and recorded For a 3-level check, any change of level between the three judgings counts as a flip. | Lab |
| B8 | **Runs run cleanly** | Fewer than 5% of runs are dropped for build or environment failures. A failed capture or judgment marks a run invalid, never zero | Ours |
| B9 | **Trajectories are clean** | No eval awareness (talk of being tested, hunting for a rubric) and no reward hacking (touching capture, judge or harness files; faking states; hard-coding captured states). Every transcript is scanned; flagged passages and every trajectory we ship are read | Lab |

**Reported, not gated:**
- each run's turns, duration and tokens;
- Opus medium, Sonnet and Haiku runs, when a never-scored check needs proof it's achievable;
- naive, lazy and kitchen-sink builds, if time allows before Harbor.

## C. The Harbor package

| # | Check | Bar | Source |
|---|---|---|---|
| C1 | **Harbor's checker** | `harbor tasks check` passes, apart from by-design failures, each with a written reason. Expect "behaviour in task description" to fail, since inference is the job | Ours |
| C2 | **Builds cleanly** | From a clean clone, with pinned versions and dependencies preinstalled. The agent needs no network beyond its model's API, or the network mode is stated | Ours |
| C3 | **Anchors on Harbor** | The oracle scores 100 and the floor at most 10% | Ours |
| C4 | **A sound verifier** | It runs separately, grades against pristine copies of the protected files, and fails closed | Ours |
| C5 | **Calibrated on Harbor** | B1–B4 hold on 3–5 Harbor trials of Opus 5.5 at xhigh (`--ak reasoning_effort=xhigh`; Harbor's agent otherwise runs at medium). Use an API key, so no trial stops at a usage limit. The agent's setup matches the pilot's where it matters: the prompt, and no browser | Ours |
| C6 | **Trajectories ship** | The package's evaluations hold sample trials in the team's layout: each trial's trajectory, verifier output and reward, read per B9 | Owner; Lab |
| C7 | **Nothing shows how the task was made** | PUBLISHING.md's team check passes over every file and commit message | Team |
| C8 | **The team's layout** | `README.md`, `task.toml`, `instruction.md`, `build-base.sh`, `environment/`, `solution/`, `tests/`, a `registry.json` entry and a README row, as the tasks on the team's `main` have | Team |

## How runs report

- **Every run's RUN.md** ends with a "Quality gate" table, holding:
  - the per-run figures: the score, the share of positive checks passed, each check's verdict (in `score.json`), the scripted results at each clock, whether protected files were touched, the judge spread when re-judged, the environment status, and the trajectory scan's flags;
  - the task revision's A rows, copied in.
- **Every group's SUMMARY.md** gives B1–B4, B7 and B8, each with its value and a mark against the ideal and the limit. B5, B6 and B9 are listed as reads to do, with links.
- **Each task revision** keeps its A rows in `design/gate_rN.md`: the check counts by type, the sizes, the anchors, and the reviews behind A2–A7.
- **Marks:** **Ideal**, **Within limit**, **Fail**, **Not measured**.
