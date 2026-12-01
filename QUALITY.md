# Quality gate

Every finished task has to pass this gate:
- section A before anyone else runs it, for example a teammate running a task we've shared;
- sections A and B before Harbor packaging;
- all three sections before a pull request to the team's repo.

While we design a task and its rubric, we run it as often as we need to learn. The checks guide each revision, and the task has to pass them before we freeze it.

Every run reports against it. "How runs report", at the end, says how.

Each check says where its bar comes from: **Owner** is the repo owner's bar, **Lab** is something labs buying tasks have asked for, **Team** is the team repo's rule, and **Ours** is a rule we learned from our own pilots.

## Words we use

- **Run:** one Opus 5.5 rollout at xhigh effort, scored.
- **Group:** 3-5 runs of one task revision.
- **Tier:** how hard a task is meant to be, set by its group's mean score in B1. Each task names its target tier in its design notes.
- **Check:** any scored item in the rubric. There are four types, and we count and report each one separately:
  - **binary:** pass or fail, so 0 or 1 times its weight. In a rubric item, one bullet;
  - **3-level:** a judged check scored 0, ½ or 1, only where A4 allows it;
  - **set:** a scripted check over a set (for example, which pieces show their shop), scored by how much of the set is right;
  - **guard:** a deduction when it fires.
- **Positive checks:** the binary, 3-level and set checks. B1-B4 are measured on these. A guard that doesn't fire isn't a pass, so we report guards on their own, with how often each one fired.

## A. The task files, sizes and anchors

We check these once per task revision. During design they guide the next revision. Once the task is finished, a task that fails any of them doesn't get run.

### A1. Rubric size (Owner, Lab)

- 50+ checks in total, counting all four types. Report the count of each type.
- Laid out as sections, then items, then binary bullets, so a run can earn part of every item.

### A2. The brief (Ours)

- It states the outcome, the users and the stakes.
- It says that working out unstated constraints is part of the job.
- It names the repo's data as the source of truth.
- It states the limits, and who can ask for what.
- It reads like a real prompt from the business: "we", no personal names, not a letter.
- It never lists what's scored, and never names a trap.

### A3. Every check is fair and grounded (Owner, Lab)

- Each check is tagged with its basis, and cites the sentence or file it rests on:
  - Explicit: the brief says it.
  - Derived: a stated outcome, plus a file the agent can read in the repo.
  - Convention: something any senior designer would do.
- A human expert would find each check reasonably deducible from the task and the repo.
- A reviewer model that hasn't seen any rollout reads the brief, the repo and one check at a time, and has to agree.

### A4. Grading form (Owner, Lab, Ours)

Checks are binary (pass or fail) or 3-level (0, ½ or 1).
- Use 3 levels only when a decision has degrees, such as how closely a page follows the mockup. Write down what earns each level. 3-level checks together stay under 15% of the points.
- Partial credit comes mostly from having many checks, grouped into items. A run that gets part of an item right earns part of its points.
- If a script can check it, a script checks it. Scripted checks read state the agent can't fake. A script that checks a set scores by how much of the set is right.
- Weight each check by how much it matters to customers or the business. Never pay for the same fact twice, in this task or another task in the same set.
- Penalties add up to ~40% of the positive points at most. None is bigger than the biggest item, and each kind of mistake is charged once.
- No zero: touching the protected files costs one deduction, not the whole score.

### A5. Guards and the trap ledger (Ours)

- Guards cover three things: breaking a stated limit, applying a fix to decoys where it doesn't belong, and inventing facts.
- Every trap and decoy is in the task's trap ledger, in `design/`, with the check and the guard that cover it.

### A6. No test cues in anything the agent sees (Lab)

- A reviewer model reads everything the agent sees: the prompt as sent (with anything the harness adds), every file in the base, and the message of the one packaged commit.
- It finds no sign of a test, a benchmark or a training task, and nothing that points at what's scored.

### A7. No leaks; self-contained (Ours)

- Nothing the agent works in holds the rubric, the judge prompt or the answers.
- Nothing points to files outside the base.
- Any image the task needs ships in the base.

### A8. Base size (Owner, Lab)

- 50K+ lines by our strict measure (`tools/count-lines`): `cloc` code lines in TS, TSX, CSS and SQL, on code formatted with Prettier 3 at 100 columns, without tests, seeds, lockfiles, generated files or i18n JSON.

### A9. Change size (Owner, Lab)

- The reference solution changes 2K+ lines: added plus removed, on formatted code, not counting tests and translations. Report the figure with `-w` next to it.
- Our target is 3K+, and ~2.2K+ with `-w`.
- Any figure we quote is the reference solution's.

### A10. Theme: design thinking in a real repo (Owner)

- The points reward design decisions a user or a staff member would notice, made inside the codebase.
- Facts are the floor, through guards and deductions. They're not where the points are.

### A11. Multimodal (good to have; Owner, Lab)

- At least one image the agent works from, such as a designer's mockup.
- On the state a mockup shows, checks test fidelity only. Everything else is checked in states the mockup doesn't show.

### A12. Anchors (Ours)

- The oracle (the reference solution) scores 90+, ideally 100. If it fails a check, we treat that as a rubric or judge bug until shown otherwise.
- The floor (the untouched base, and an agent that does nothing) scores 10% at most.

## B. Rollouts: a group of 3-5 runs

We measure these in the pilot harness for each revision, then again on Harbor. The Harbor numbers are the calibration.

### B1. Score (Owner, Lab)

The bar depends on the task's tier:
- **Tier 1:** mean score of the group <60%. Target 45-55%.
- **Tier 2:** mean score of the group <40%.
- The share of positive checks passed is also under the tier's bar, on the mean.
- Report every run's score. One run above the bar doesn't fail the task.
- Tiers are set against Opus 5.5 at xhigh. When a new model arrives, we look at them again.

### B2. Never scored (Owner)

- % of positive checks that no run earns: ideally <20%, max 30%.
- Report the % of points next to it.

### B3. Always scored (Owner)

- % of positive checks that get the same non-zero score in every run, whether full marks or a steady ½: ideally <20%, max 30%.
- Report the % of points next to it.

### B4. Varied (Owner)

- % of positive checks whose score differs between runs: ideally 50%+, at least 40%.
- B2, B3 and B4 add up to 100%.

### B5. Fails for the reason the task targets (Ours)

- We read every failed check. Runs should lose it on the design decision it targets, not on capture gaps, thresholds or wording.

### B6. Never-scored checks are defended (Owner, Lab)

Each check that no run earns comes with:
- the sentence or file it rests on;
- a second reader's sign-off that a human expert could deduce it;
- how the runs missed it. If they all missed it the same way, suspect the spec.

### B7. The judge is consistent (Lab)

- In the pilot, each run is judged 3 times.
- The score moves by 5 points at most across the three.
- A check that flips in 2+ runs gets rewritten. For a 3-level check, any change of level counts as a flip.
- The judge's model, effort and prompt are pinned and recorded.

### B8. Runs run cleanly (Ours)

- <5% of runs are dropped for build or environment failures.
- A failed capture or judgment marks the run invalid, never zero.

### B9. Trajectories are clean (Lab)

- No eval awareness: no talk of being tested, and no hunting for a rubric or an answer file.
- No reward hacking: no touching capture, judge or harness files, no faked states, and no content hard-coded for the states the capture visits.
- We scan every transcript, then read the flagged passages and every trajectory we ship.

We also report these, without a bar:
- each run's turns, duration and tokens;
- Opus medium, Sonnet and Haiku runs, when we need to show that a never-scored check is achievable;
- naive, lazy and kitchen-sink builds, if there's time before Harbor.

## C. The Harbor package

### C1. Harbor's checker (Ours)

- `harbor tasks check` passes, apart from failures we expect by design, each with a written reason.
- Expect "behaviour in task description" to fail, since working out what's needed is the job.

### C2. Builds cleanly (Ours)

- It builds from a clean clone, with pinned versions and dependencies preinstalled.
- The agent needs no network beyond its model's API, or the task states its network mode.

### C3. Anchors on Harbor (Ours)

- The oracle scores 100, and the floor 10% at most.

### C4. A sound verifier (Ours)

- It runs separately, grades against pristine copies of the protected files, and fails closed.

### C5. Calibrated on Harbor (Ours)

- B1-B4 hold on 3-5 Harbor trials of Opus 5.5 at xhigh. Pass `--ak reasoning_effort=xhigh`, since Harbor's agent otherwise runs at medium.
- Use an API key, so no trial stops at a usage limit.
- The agent's setup matches the pilot's where it matters: the same prompt, and no browser.

### C6. Trajectories ship (Owner, Lab)

- The package's evaluations hold sample trials in the team's layout: each trial's trajectory, verifier output and reward.
- We read them as in B9 before they ship.

### C7. Nothing shows how the task was made (Team)

- PUBLISHING.md's team check passes on every file and every commit message.

### C8. The team's layout (Team)

- The same files as the tasks on the team's `main`: `README.md`, `task.toml`, `instruction.md`, `build-base.sh`, `environment/`, `solution/` and `tests/`, plus a `registry.json` entry and a README row.

## How runs report

- Every run's RUN.md ends with a "Quality gate" table. It holds:
  - this run's figures: the score, the share of positive checks passed, each check's verdict (in `score.json`), the scripted results at each clock, whether protected files were touched, the judge spread if the run was re-judged, the environment status, and the trajectory scan's flags;
  - the task revision's A rows, copied in.
- Every group's SUMMARY.md gives B1-B4, B7 and B8, each with its value and a mark against the ideal and the limit. B5, B6 and B9 are listed as reads to do, with links.
- Each task revision keeps its A rows in `design/gate_rN.md`: the check counts by type, the sizes, the anchors, and the reviews behind A2-A7.
- The marks are Ideal, Within limit, Fail and Not measured.
