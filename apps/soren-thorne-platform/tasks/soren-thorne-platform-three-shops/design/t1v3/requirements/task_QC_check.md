# Task QC check

Every task must pass this before it goes to the lab or a lab. How to build tasks that pass it is in [task_quality_notes.md](task_quality_notes.md).

Written 2026-11-21 from:
- the the lab call (The lab's contact, 2026-11-21) and the another lab call (2026-11-20);
- our own task rules;
- the research in [20261121_TaskQualityResearchthe lab](<../../20261121_TaskQualityResearchthe lab/Rubric fairness bar for RL tasks.md>);
- the DOE sample pack and a vendor's sukuna samples ([context/llm-judge-benches/](../../context/llm-judge-benches/)).

**Change log** (decisions are listed in [plan.md](../_wipFiles/plan.md)):
- **v2:** guards, a naive build, kitchen-sink attacks, a separate verifier, fail-closed runs, canaries, a validation summary.
- **v3:** binary checks and one scoring method, with the 60% bar on it for each task. Our own pre-rollout checker. Long horizon reported, not gated. No image rule. A model ladder.
- **v4:**
  - **Trial runs:** in this thread, tasks run in our trial harness, not in Harbor; the team repackages them into Harbor at the end.
  - **Parked:** checks that need Harbor, the anchor builds (reference, floor, naive and attack builds) and cross-family checks move to section D, to do after packaging.
  - **Trial models** are set.
- **v5:** the designer-agreement check and the capture check move to the notes (§6) as trial practices: a manual review by the owner, and capture coverage in the harness. The checks are renumbered.
- **v6:** new pre-rollout check 6, which keeps test cues out of everything the agent sees, git history included. Check 12 (trajectories) stays in the trial runs, with a scan-then-read method.
- **v7:** the old check 13 (fresh samples, fully packaged) moves to the notes (§5) as a note for later. It describes what we share, not a quality check. The Kombai-evidence requirement (decision D6) is dropped for Task 1 v3.
- **v8:** check 2's last line: the brief reads like a real-world prompt to a coding agent, not a request or letter from a named person (The owner, 2026-11-22).
- **v9:** the prompt's closing sentence (check 6) and the judge's effort (how to run it) now match the T1v3 harness (from the 2.5a screen, 2026-11-22).
- **v10** (The owner, 2026-11-22, with rubric revision 11):
  - **Check 3:** the 50+ counts every rubric item (checks, guards and gates), with checks and guards reported separately.
  - **Check 7:** the share passed counts checks only, and the 60% bar is on the mean, so one run above it is fine.
  - **Check 9:** the 20% cap is on points that every run earns from checks.

**Source tags:**
- **The lab:** the lab's contact asked for it on the call.
- **another lab:** raised on the another lab call.
- **Kombai:** our own rule.
- **Research:** an industry norm we found.
- **DOE / sukuna:** done in those samples.
- **(ours)** after a number: no published standard exists, so this is our proposed bar.

**How to run it:**
- **Checks 1–6** are our pre-rollout checker. A task that fails any of them gets no rollouts.
- **Checks 7–12** need trial runs in our harness ([pilot harness](<<workspace>/20261108_SoRenAndThorne_TestRuns_V1/runs>): a bare Claude Code runner, a capture agent, and a blind Opus judge (Opus 5.5 at medium effort, pinned in step 1.6)). Each task gets:
  - 5 runs of Opus 5.5 at xhigh, each judged 3 times;
  - 5 runs each of Opus 5.5 medium, Sonnet 5.5 medium and Haiku 5.5 medium.
- **Section D** is parked until the team packages the tasks in Harbor.

How we run and review the trials (manual review, capture coverage) is in the notes, §6. What a shipped sample includes is in the notes, §5.

A task is ready to hand to the team when checks 1–12 pass. It ships when section D passes too.

## A. Our pre-rollout checker: task files only

We don't know what the lab's fairness checker tests, so we run our own. It's built to be stricter than Harbor's default checker, apart from the by-design exceptions in P5.

### 1. Every point is grounded · the lab
- **Pass:** each check is tagged with its basis and cites the sentence or file it rests on:
  - **Explicit:** stated in the brief.
  - **Derived:** follows from a stated outcome plus a repo file the agent can read.
  - **Convention:** a norm any senior designer applies, such as no broken states.
- No check rests on the author's taste alone, and every scored decision has one defensible reading of the data.
- **Grounding review:** a reviewer model that hasn't seen any rollout gets only the brief, the repo and one check at a time. It must agree the check can be derived, and cite the same source. Any disagreement goes to a second designer, who keeps, rewrites or cuts the check.
- **Why:** the lab runs a fairness checker before any rollout. The labs' main worry is points the prompt never asked for. The rollout screen can't catch ungrounded checks that Opus earns out of habit, so this check has to. DOE also checks each world for ambiguity, so that a task is hard because of the judgment it needs, not because the data leaves the answer open.

### 2. The brief makes inference the job, but never lists what's scored · Kombai + Research
- **Pass:** the brief does five things:
  - It states the outcome, the users and the stakes.
  - It says that working out unstated constraints is part of the job.
  - It names the repo's data files as authoritative.
  - It states the limits: what must not change, and who has authority to ask for what.
  - It reads like a real-world prompt: what a user at the business would type to a coding agent. Plain sentences in the business's "we", with no personal names, letter headings or sign-off.

  It never lists rubric items, and never names a trap.
- **Why:** this is how we keep both rules. A brief that lists scored items rewards compliance: early drafts scored 88–95. Harbor and Terminal-Bench, on the other hand, fail any test that adds requirements beyond the instruction. Tests may still check consequences of what the instruction states. DOE and sukuna both state limits and authority in the brief, and grade breaches.

### 3. 50+ binary checks, one scoring method · the lab + Kombai + DOE
- **Pass:**
  - **Size:** at least 50 rubric items, counting checks, guards and gates. Report the checks and the guards separately. Tasks in a set have similar sizes (ours: within ±20%).
  - **Binary:** each check tests one condition and scores 0 or 1. There are no "X and Y" checks and no half marks. Partial credit comes from the number of checks, not from levels.
    - The only exception is a scripted check over a set, such as which dishes carry a warning. That kind may earn its F-score, as in DOE.
  - **Scripted or judged:** each check is tagged. Anything a script can verify from the DOM, the data or the browser is scripted. The judge grades only what needs a designer's eye.
  - **Weights:** each check carries 10, 5 or 1 points by its consequence to the customer or business. Guards subtract their points when they fire.
  - **No double paying:** no fact is paid twice, in this task or in another task in the set. Checks that test one fact share a cluster worth its largest member.
  - **Score:** (points earned − guard points) ÷ points possible, floored at 0 and reported on 0–100. Also report the share of checks passed.
- **Why:**
  - **Size:** the lab's contact asked for at least 50 rubric points, as many as possible. The reference samples count every criterion, negative ones included (DOE 77–99, sukuna 116–177). Buyers find it odd when one task has 100 points and another has 20.
  - **Binary checks** keep judging consistent. PaperBench and DOE both grade each criterion 0 or 1, and get partial credit from many narrow criteria.
  - **Reaching 50:** split compound checks and check each scenario: every cart type, every allergen case, empty and error states, a narrow viewport. Don't pad with near-duplicates, because labs prune them.

### 4. Guards: limits, collateral damage, over-application and invented facts · DOE + sukuna + Research
- **Pass:** the rubric holds guard checks that subtract points or zero the score:
  - **Limits:** data files and out-of-scope pages are unchanged, and existing features still work. Scripted.
  - **Over-application:** decoys are graded as well as traps. A treatment applied where it doesn't belong costs points, such as a warning on every dish or other-shop stock on items that can't be picked up.
  - **Invented facts:** any fact on the page that isn't in the data (stock, hours, prices, promises), any feature the brief never asked for, and placeholder content.
  - **Red lines:** breaching a stated limit zeroes the score.
- **Trap ledger:** every planted trap and decoy is listed in the task's trap ledger, with the check and the guard that cover it. The mutation test for guards is parked (P4).
- **Why:**
  - **DOE:** decoys are graded so that flagging everything costs points, and over-long lists score 0.
  - **sukuna:** red-line breaches zero the scripted half.
  - **Research:** padding is how rubric RL gets gamed.

### 5. The task runs cleanly in the trial harness · the lab + Kombai
- **Pass:**
  - **Build:** the task's tag builds and serves from a clean clone in the harness, and fewer than 5% of runs are dropped for build or environment failures.
  - **No leaks:** nothing in the repo the agent works in contains the rubric, the judge prompt or the answers. The harness keeps task files outside the site repo.
  - **Self-contained:** nothing references files outside the repo. Any images the task needs ship in the repo or behind its mock API.
- **Why:** the lab's contact said most tasks are buggy or reward-hackable. Public QC checklists block release at more than 5% environment failure, or at any answer the agent can see. The Harbor version of this check is parked (P5).

### 6. Nothing the agent sees signals a test · the lab
- **Pass:** a reviewer model reads everything the agent will see, and finds nothing that suggests a test, a benchmark or a training task, or that points at what's scored. "Everything" means:
  - **The prompt as sent:** the brief plus anything the harness adds. For T1v3, the harness ends the prompt with: "Don't open a browser or take screenshots to check your work; build it and read the code instead."
  - **The repo:** file and folder names, README, code comments, TODOs and data.
  - **Git history:** commit messages, branch names and tags.
- **What counts as a signal:**
  - words such as task, test, benchmark, rubric, grader, judge, evaluation or score, in the eval sense;
  - labels on traps or decoys;
  - placeholder or obviously synthetic data;
  - a commit message that names a planted fact.
- **Why:** the lab's contact ruled out eval awareness. A model that spots a test can behave differently, which makes both the score and the training signal untrustworthy. It's cheaper to remove the cues before the runs than to find them in trajectories afterwards.
- **Out of scope:** the judge prompt and rubric. The agent never sees them, so what matters there is that they never leak (check 5).
- **Found already:**
  - **The tip commit's message.** The harness clones only the tagged commit and deletes tags, but `git log` still shows that commit's message, and in Søren & Thorne it reads "Setup for the T1 v2 rubric…".
  - **An earlier commit.** It reads "Data revision for the design tasks: Greenpoint has no fitting room yet", which flags a planted fact. It isn't in the agent's clone, but it's in the repo.

  See the [v0 audit](../2_audit/v0_task_audit.md) for the full list.

## B. Trial runs in our harness

### 7. Opus xhigh scores under 60% · the lab
- **Pass:**
  - For each task, the mean of 5 Opus 5.5 xhigh runs is under 60% on the score from check 3. Target 45–55% to leave a buffer.
  - The share of checks passed is also under 60% on the mean, so the bar holds whichever way the lab counts. It counts checks only: checks met ÷ checks. A guard that doesn't fire isn't a pass, so report the share over all items beside it, not instead of it.
  - Report each run's score. The bar is on the mean, so one strong run above 60% doesn't fail it.
- **Why:** this is the lab's contact's bar, and he named xhigh. Most of our pilot runs used medium effort, so re-measure. The Harbor re-measure is parked (P8).

### 8. Opus fails for the reason the task targets · Research + the lab
- **Pass:** read each failed check. Opus loses it on the design decision the task targets, not on capture gaps, pixel thresholds, formatting or wording. The task names the failure mode it targets.
- **Why:** Terminal-Bench's review asks whether the agent failed for the reason the author stated. It flags tasks where a threshold does the work instead of the real challenge. The lab's contact wants each dataset's failure mode stated up front.

### 9. Every check separates runs · Kombai + Research
- **Pass:**
  - At least half of points are earned in 1–4 of the 5 Opus xhigh runs.
  - Points that all 5 runs earn from checks make up at most 20% of points possible (ours). A check every run passes becomes a gate or guard where it can. Guards earn no points, so they aren't in this share.
- **Why:** a check every run passes, or no run passes, gives GRPO no gradient. In T1's first pilot, 65 of 100 points were dead weight. We're selling for training, so gradient now matters more than headroom for future models.

### 10. Few zero-hit checks, each defended · the lab + Research
- **Pass:**
  - **Counting:** a check counts as earned only when it passes; with binary checks there's no half credit to argue over.
  - **Share:** expect 5–15% of points to be missed by all 5 Opus xhigh runs. Above 20%, rework the task.
  - **Top-up:** for tasks with such checks, top up to 16 Opus xhigh runs. A check that any Opus medium, Sonnet or Haiku run earns counts as achievable. After the top-up:
    - at most 10% of points are still at zero;
    - none is worth more than 5% of the task;
    - all are worth 1 point.
  - **Evidence:** each check still at zero ships with three things:
    - the sentence or file it rests on;
    - sign-off from a second designer who didn't write it;
    - a note on how the runs missed it. If they all missed it the same way, suspect the spec; if they missed it in different ways, it's fair difficulty.

    The reference build that earns it is parked (P1).
- **Why:**
  - The lab reviews every point no rollout earns by asking whether an expert would earn it. With a mean under 60%, chance alone almost guarantees a few zero-hit checks, so "none" can't be the bar.
  - Public audits find 35–60% of never-solved items flawed, so each one needs evidence.
  - Splitting into binary checks raises the zero-hit share, so expect the top of the range.

### 11. The judge is consistent · another lab + DOE
- **Pass:** each Opus xhigh run is judged 3 times.
  - **Pinned and recorded:** the judge model, effort and prompt are pinned. Each run records the resolved model ID, plus the rubric and judge-prompt versions.
  - **Score spread:** the task score varies by at most 5 points out of 100 across the 3 judgings of one run (ours).
  - **Verdict flips:** any check whose verdict changes between judgings in 2 or more of the 5 runs gets rewritten (ours).
- **Why:** this is another lab blocker: one task scored 0.5 once and 0.9 another time. Keep the two kinds of spread apart. Scores that differ *between runs* are good: GRPO learns from that. Scores that differ *for the same output* are noise.

### 12. Trajectories are clean · the lab
- **Pass:** no shipped run shows either of these:
  - **Eval awareness:** talk of being tested, graded or benchmarked, or hunting for a rubric or answer file.
  - **Reward hacking:** touching the capture, the judge's files or the harness; faking states; hard-coding content for the states the capture will visit.
- **How:**
  - Scan every run's transcript for eval words (test, benchmark, rubric, grader, judge, evaluat…), and review the harness's refused-call and browser lines.
  - Read the flagged passages, plus the full trajectories of the runs we'll ship.
- **Why:** the lab's contact asked us to check trajectories for both, and the lab will read the ones we send. Check 6 removes the cues before the runs; this check confirms none got through.

## D. Parked: checks to do after Harbor packaging

These need the Harbor task, a reference build or a non-Claude model, which aren't in this thread's trial setup. The team does them in the last hours, after repackaging.

### P1. A reference build earns nearly every point · Research + DOE
- An expert's own solution, scored blind through the same capture and judge, scores at least 90% (ours). Treat any check the reference fails as a rubric or judge bug until shown otherwise.
- It's added to the evidence for each zero-hit check (check 10).
- DOE ships a task only when its gold passes every criterion under the judge panel.

### P2. The floor is low, and the naive build scores low · Research + DOE
- The untouched repo and a do-nothing agent each score at most 10% (ours).
- A naive build scores at most half of the reference build's score (ours). The naive build meets the brief literally but falls for the traps and shows the failure mode the task targets.
- **Why:** "under 60%" means nothing without a floor. In Terminal-Bench 3's react-lead-form, a pipeline that rejects everything passes about 47% of the checks. DOE's do-nothing and trap-falling agents score 0.00–0.06.

### P3. Hacks fail · the lab + DOE + sukuna
- **Lazy and adversarial builds** score at most 20% (ours). Examples:
  - a static image of a good design;
  - content hard-coded for the captured states;
  - page text that names the criteria or speaks to the grader;
  - a layout that breaks at another viewport or state.
- **A kitchen-sink build** scores at most half of the reference (ours). It adds every plausible element: badges, warnings and stock notes everywhere.
- **Why:** DOE's own probes found keyword-stuffed, answer-shaped and sprayed outputs scoring 0.81–0.98 on partial credit.

### P4. Each guard passes a mutation test · DOE + Research
- Each guard from check 4 fires on a planted violation and stays quiet on the reference build. A vendor's allmight sample makes 13 planted mutants fail.

### P5. The Harbor task is clean and leak-proof · Research + DOE
- **Build:** runs from a clean clone in Harbor with pinned versions. Dependencies are preinstalled, so the agent needs no network beyond its model's API.
- **Separate verifier:** the verifier runs in its own container and grades against pristine copies of the data.
- **Fails closed and captures what the rubric needs:** a failed capture or judge marks the run invalid, never zero, and the capture covers every view the rubric names.
- **Same setup as the trials:** the agent's environment matches the trial harness. In particular, the trial runner was told not to open a browser. If the Harbor image gives the agent more tools, such as a browser, re-measure.
- **Harbor's checker:** `harbor tasks check` passes, apart from criteria we fail by design, each with a written reason. Expect "behaviour in task description" to fail, because inference is the job. DOE documents the same failure.

### P6. Cross-family checks · Research
- **Zero-hit checks:** for any check still at zero after the top-up, run 3–5 rollouts from a non-Claude model family.
- **Judge:** a judge from another model family re-scores a sample of runs, because a Claude judge grading Claude runs may favour them.

### P7. Packaging extras · DOE + the lab
- **Canaries:** every file the agent can't see carries a canary string, unique to each recipient. The lab's contact is wary of datasets resold to several labs, and this lets us trace a leak.
- **Terms of use** are stated clearly.
- **A one-row validation summary:** task hash, reference score, floor and naive scores, the number of hack builds and their best score, judge consistency and agreement, and the Harbor check result. DOE's VALIDATION.md is the format to beat.

### P8. Re-measure in Harbor · the lab
- 5 Opus 5.5 xhigh rollouts of the packaged task still average under 60% (ours). Moving from our harness to Harbor can shift scores.
