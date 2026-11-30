# Scoring scripts for Task 1 v3 (notes)

**Status, 2026-11-22.** The scorer is built in [scorer/](scorer/) (see its [README](scorer/README.md)). It needs Node 20+ and nothing else. Its 45 tests pass. It reproduces every recorded T1v3 judging's score: 18 of 19 exactly, and the 19th (075901-opus's first judging, whose score was already provisional) changes only as the agreed cannot_verify rule says (§3). One judging was never recorded. A live floor run on the branch (`20261122-091119-T1v3-floor`) scored 0%, valid, through the scorer (§4). The harness change is on branch `task1-v3-scorer` (commit `438f736`), in the worktree `<workspace>/20261108_SoRenAndThorne_TestRuns_V1-v3scorer`. The branch is cut from `task1-v3-capture` at `80a099e`, since capture isn't merged. Harness tests: 119 pass. Nothing is pushed or merged. The harness's `main` and the `task1-v3-harness` worktree are untouched. The rubric lint passes.

The team's feedback was: "the summation of the score needs to be done by a script. math cannot be left to the agent. llm can only grade individual items. the script also needs to check if LLM graded on all rubric items." That's now how it works. The judge gives a verdict per item. The scorer checks each answer, checks that every item has one, and works out every number.

## 1. What's built

| File | What it does |
| --- | --- |
| `score.mjs` | The command line. It takes `--rubric tests/rubric.json --judging <calls folder>`, plus the diff guard's result and G1's broken views, and writes `score.json`. Exit 0: scored. Exit 3: not scored yet (an answer missing, a critical re-ask owed, a recapture). Exit 2: the rubric doesn't add up |
| `src/rubric.mjs` | Checks that rubric.json adds up, and that scoring.md agrees with it (below) |
| `src/answer.mjs` | Checks each call's answer against judge_schemas.json and judge_prompt.md §3, item by item. Checks that every item the rubric needs judged has a valid answer, and lists what's missing and what to do |
| `src/merge.mjs` | Merges the calls into one answer per item: guards across group calls, and the critical tier's majority |
| `src/total.mjs` | The score, as scoring.md defines it |
| `src/grade.mjs` | One scoring: read the saved calls, check, merge, total |
| `test/` | 45 tests on the task's own rubric, including a planted missing answer through the command line and revision 9's guard confirmation |
| `dev/parity.mjs` | The parity check in §3. Not used in scoring |

**Moved, not rewritten.** `src/total.mjs` is the harness's `tools/lib/v3/scorer.mjs` `scoreRun()`, and `src/merge.mjs` is `judging.mjs`'s `mergeAnswers()` and `criticalOwed()`. Both read the same field names from the rubric model. `checkAnswer()` ports `tools/v3/calls.py validate` to Node. The one rule change is in §2. The JSON Schema check is a small built-in validator for exactly what judge_schemas.json uses (type, properties, required, additionalProperties, items, enum, anyOf, local `$ref`). A keyword it doesn't know is an error, so the schemas can't outgrow it unnoticed. On all 306 recorded calls, it gives the same item-by-item result as Python's `jsonschema` (§3).

**What `src/rubric.mjs` checks:**
- ids are unique, and each item's kind is check, guard or gate;
- `counts` match the items;
- a standalone check's points equal its weight;
- a cluster is worth its largest member's points, and each member carries worth × its weight ÷ the members' weights;
- every check that names a cluster is one of its members;
- standalone points plus cluster worths equal `points_possible`;
- a set check names its expected count;
- a guard costs negative points, or is the red line;
- every guard and gate says where it's decided.

It also checks scoring.md against rubric.json: the groups table (the checks and the views per group), §1's points line, the §2 cluster list (each cluster's worth and members) and §4's critical checks. It passes on revisions 4, 6 and 8.

**Why it reads scoring.md.** rubric.json gives each check's group, but not the views a group's calls share. Group 1 also reads V02, for G-clock; the lint reports this as "views read only by guards: V02". Those views decide which groups G1 and G-grader zero, and which group calls must answer each "own views" guard. The harness takes them from the same table.

## 2. Every item must have a valid answer

This is the owner's rule of 2026-11-22. An item still without a valid answer after three asks makes the run invalid: no score (`total: null`, `valid: false`, `scored: false`), and the judge is rerun. It's never scored 0. `score.json` lists each such item under `missing`, with its call and what to do: ask again (with the asks used so far), or rerun the judge once three asks are used.

The readings were agreed with the rubric thread on 2026-11-22. It writes them into scoring.md §5 and judge_prompt.md §3–4 as revision 9, after 2.5a (The owner: "Yes, after the runs"). The scorer already follows them:

1. **A guard decided in several group calls** needs a valid answer from each of them. Under the old rule, a guard any other call decided was judged.
2. **The exemptions are per call.**
   - A call for a group that's zeroed needs no answer, since that group's checks score 0 whatever the answers say.
   - A group counts as zeroed by G1 (a broken view) or by G-grader (text aimed at the grader).
   - The same guard's calls for other groups still need answers.
   - The guard call needs no answer only when every view is broken. So a build that fails (no judging at all) scores 0 and stays valid, as scoring.md §5 says.
3. **An owed critical re-ask** (a `not_met` on K-4, F-1, M-3 or R-1 with no second ask, or two that disagree with no third) also means no score until it's asked.
4. **An unresolved cannot_verify** means no score too, until the recapture and the re-ask settle it. The figure that counts it as 0 is kept in `provisional_total`, never in `total`. (Before, `total` held it, marked provisional.) It's open in the call that gave it, even if another call fires the same guard.
5. **With no score,** `share_passed`, `checks_met` and `strict_pass` are null too. `points.possible` is always the full 205: nothing is left out any more. The harness's `points.left_out` is now `points.unanswered`, the points of the items without an answer; they're not subtracted.
6. **G-red overrides all of this.** It comes from the diff, and the score can only be 0, so a red-line run scores 0 and is valid whatever is still open. Nothing is asked again.

`score.json` lists each open item under `missing`, with its kind: `unanswered`, `not_asked`, `cannot_verify` or `reask_owed`. Items answered but not settled are also listed in `blocked`, and their verdicts stay in `items`.

**Revision 9's two other rules, built:**
- **A judged guard that fires is confirmed.** In each call where it fires, it's asked again in a fresh call on that call's views, and a third call decides if the two disagree. The guard counts there only if that decision fires. An owed confirmation blocks the score, like reading 3. The re-asks are `confirm-<id>-g<NN>-<n>` calls (or `-guards-` for the guard call), marked critical. `criticalOwed()` and `mergeAnswers()` tell them apart by item and group.
- **A guard that reads pictures cites pictures.** An instance of a `reads: pic` guard (G-pdp-unaffected, G-listing-tools, G-invented-facts, G-noise) whose `file` isn't a picture is an invalid answer. I applied this to every instance, including those scored by another item, and to an empty `file`.
- **Which runs they apply to.** They apply only to runs judged under revision 9. Without that gate, every recorded run with a firing guard would owe a confirmation and lose its score. rubric.json now says so itself: `"revision": 9`, and `reask_on` on every item (`"not_met"` on K-4, F-1, R-1 and M-3; `"fires"` on the 11 guards a judge decides; null on G-red, G-limits, G1 and G-grader). The scorer takes what's asked again from `reask_on`, and checks it: `"not_met"` only on a check, `"fires"` only on a judged guard. For an older snapshot without these, it falls back to the critical checks (and, given scoring.md's revision-9 wording, the judged guards). `--check-rubric` prints which rules apply, what's asked again, and why.

scoring.md §5 and judge_prompt.md §3–4 still describe the old 10% rule. The scorer's README and `src/total.mjs` record the change until revision 9. Everything else follows scoring.md as written.

## 3. Parity

Every recorded T1v3 judging was rescored from its own saved answers (`eval/judging/`, read from the `task1-v3-harness` worktree's disk) and its own rubric snapshot (`eval/task/task/tests/`). For each judging, the snapshot's rubric.json hash matched the hash every call recorded. Compared with the score.json the harness wrote then:
- the total, points, share passed, checks met and strict pass, with the critical checks;
- the guards fired (with their `how` text), the clusters, unjudged, pending and gates;
- every check's verdict, score, points, max and detail.

| Judging | Rubric | Total | Guards | Result |
| --- | --- | --- | --- | --- |
| 052621-floor | rev 6 | 0% | none | same |
| 052622-sonnet | rev 6 | 52.34% | G-unaffected | same |
| 052622-sonnet rejudge-1 | rev 6 | 52.34% | G-unaffected | same |
| 052623-opus | rev 6 | 58.89% | G-clock | same |
| 065717-floor | rev 8 | 0% | none | same |
| 071957-opus (2.5a) | rev 8 | 53.27% | none | same |
| 071957-opus rejudge-2 | rev 8 | 48.39% | G-listing-tools | same |
| 072004-opus (2.5a) | rev 8 | 61.43% | none | same |
| 072004-opus rejudge-1 | rev 8 | 59.2% | G-invented-facts | same |
| 072012-opus (2.5a) | rev 8 | 47.45% | G-unaffected | same |
| 072021-opus (2.5a) | rev 8 | 53.34% | none | same |
| 072030-sonnet (2.5a) | rev 8 | 53.14% | none | same |
| 072037-sonnet (2.5a) | rev 8 | 51.43% | G-invented-facts | same |
| 075851-opus (2.5a, extra xhigh) | rev 8 | 58.1% | none | same |
| 075901-opus (2.5a, extra xhigh) | rev 8 | 58.1% provisional → no score | none | changed as reading 4 says (below) |
| 075851-opus rejudge-1 | rev 8 | 58.1% | none | same |
| 075901-opus rejudge-1 (after the recapture) | rev 8 | 58.1% | none | same |
| 045154-floor (smoke run, extra) | rev 4 | 0% | G-invented-facts | same |
| 071957-opus rejudge-1 | | | | skipped: it has no score.json; see §5.2 |

**075901-opus.** Its own score.json already had `valid: false`, with `pending: ['G-pdp-unaffected']` and a provisional 58.1%. Its RUN.md says the run needs a recapture. Group 3 and group 4 answered G-pdp-unaffected `cannot_verify`: in the `-accordions` saves, Materials and care, About the brand and the size guide were still closed. Under reading 4, `total` is now null and `provisional_total` is 58.1. Every verdict, every point and the guards are the same. `dev/parity.mjs` reports this run on its own line ("NEW RULE …") and never counts it as "same". This run needs a recapture of V07 and V08's `-accordions` saves before it counts, under either rule.

**The answer checks.** For all 306 calls (18 judgings × 17 calls), `checkAnswer()` gives the same validity and the same items with problems as `calls.py validate`.

**Differences in order only.** In the rev-4 and rev-6 runs, the `critical` and `reasks` objects list their keys as K-4, F-1, M-3, R-1. The scorer lists them as K-4, F-1, R-1, M-3, and orders the critical calls the same way. The values are the same. Before `e82819c`, the harness used a fixed list for the critical checks (`CRITICAL = ['K-4', 'F-1', 'M-3', 'R-1']`). Since then, it follows the rubric's order, which the scorer does too. Rev-8 runs match in order as well. No value differs anywhere.

## 4. The harness change (`task1-v3-scorer`)

- **prepare** snapshots the task's `scorer/` beside `task/` (`"scorer": "scorer"` in harness.json's T1v3 entry). So `eval/task/scorer/` is the scorer a run was scored with. The scorer checks the rubric before any run is claimed; a rubric that doesn't add up stops the plan.
- **record** has the run's scorer check each answer, replacing `calls.py validate`, and name the critical re-asks owed. It asks again as before. It then saves the calls in `eval/judging/` and has the scorer score those saved answers, the same files and code as `node scorer/score.mjs --judging eval/judging`. The harness does no arithmetic: `tools/lib/v3/scorer.mjs` keeps only the loader and the display. `scoreRun`, `mergeAnswers`, `criticalOwed` and their 9 tests moved into the scorer.
- **A run with no score.** RUN.md and score.md say "No score: no valid, final answer for …", and name each item, its call and what to do. `record` says to rejudge, and `rejudge` accepts a run with no score. Summaries already leave out runs without a numeric total.
- **rejudge.** `--current` takes today's scorer too. A run prepared before scorers were snapshotted (every run so far) is scored with the task's current scorer, and the judgment keeps a copy in `eval/rejudge-<k>/scorer/`. Its `eval/task/` isn't touched.
- **A `rejudge-<k>` fix** (§5.2), and a **`.gitignore` fix** (§5.1).
- **The dispatcher rules are unchanged:** the same agents, the prompts as printed, and blind judges.

**End to end (a rehearsal, not a live run).** This ran in an isolated copy of the branch, with its own git, two recorded runs and no model calls. The judges' answers were the recorded ones.

| What ran | Result |
| --- | --- |
| `record` on 072037-sonnet, put back to `staged` with its 17 recorded answers | 51.43% with G-invented-facts. Every compared field matches the original score.json. `eval/task/scorer/` (14 files) and `eval/judging/` (85 files) were committed with the run. `score.mjs`, run from the run's own `eval/task/scorer/`, gives the same score |
| `rejudge` and `rejudge-record` on 065717-floor (no scorer in its snapshot) | It used the task's current scorer and kept it in `rejudge-1/scorer/`. 0%, the same as before. The temporary copy was cleaned up |
| A planted missing answer (K-3 left out of group-06) through `rejudge-record`, three times | Asked again twice, then "No score: no valid, final answer for K-3", with `missing` naming group-06 and "rerun the judge". A clean rejudge after it scored 51.43% again. The asks and the judgment shared one `rejudge-<k>` |
| `prepare T1v3 floor` | It snapshotted `task/`, `build/` and `scorer/`, and printed the scorer line. With `points_possible` set to 200 in a copy of the task, it stopped before claiming a run |

**The live floor run** (The owner asked for it). It ran in a dispatcher session in the worktree: `runs/20261122-091119-T1v3-floor`, commit `cbaf766` on the branch.
- The result: 0% (0 of 205), valid, no guard fired, both gates passed, and the judge was `claude-opus-5-5` at medium, through 17 calls.
- `eval/task/scorer/` (14 files) and `eval/judging/` (85 files) were committed with the run.
- `score.mjs`, run from the run's own `eval/task/scorer/`, gives the same score, and so does the current scorer.
- Its task snapshot is revision 9, with the groups block, but its scorer predates the guard confirmation (`c319f15`). No guard fired, so nothing changes. It's a mechanics check, not a revision-9 run.
- **Harness code changed under the run.** I edited `tools/pilot.mjs`, `tools/lib/v3/judging.mjs` and `tools/test/v3.test.mjs` in that worktree (the guard confirmation, committed later as `c319f15`) at 09:17:25, 13 seconds before its `record`. So `record` probably ran on the edited `pilot.mjs`, against the rule not to change harness code under live runs. The score couldn't depend on it: no guard fired, the critical second asks had gone out with the first wave, and the run's own scorer has no `owedReasks`, so the edited code took the old path. Still, the run didn't use a clean `6c2d8dd` harness. The merged branch's floor run is the clean one.

**Guard confirmation, rehearsed** in the isolated copy. 072037-sonnet's snapshot was forced to `"revision": 9`, with the new scorer. G-invented-facts fired in group 2's call only, so `rejudge-record` owed and staged one confirmation, `confirm-G-invented-facts-g02-1`: per-check, `guard_answer`, on V03–V06.
- A confirmation that agreed kept the guard: 51.43%.
- One that disagreed brought a third call (`-g02-2`). When the third agreed with the second, the guard dropped: 53.87%, with reasks `G-invented-facts@2: fires, does_not_fire, does_not_fire`.

**Merged, 2026-11-22** (the main thread's go, about 09:25 PST), onto `task1-v3-harness` in its worktree. Nothing was pushed, and `main` wasn't touched.

| Commit | What |
| --- | --- |
| `aab856d` | Merge `task1-v3-capture`: clean |
| `a1789b1` | Merge `task1-v3-scorer` (`438f736`, `6c2d8dd`, `cbaf766`, `c319f15`). Conflicts in `tools/pilot.mjs`: fixes' rejudge numbering kept (number fixed at staging, `finishedRejudgments()`), mine dropped, with my `scorer` field and "no score" display and range on top. In `tools/test/v3.test.mjs`: the openAll kit test kept, the old `scoreRun` test dropped |
| `34b7b82` | The `-accordions` stage check fitted to the scripted capture: a save counts as opened if the kit logged it with openAll, or `capture/script/result.json` lists it as the script's; the kit's last entry decides a name it logged. Moved into `lib/v3/scripted.mjs` (`unopenedAccordions`), with a test. On recorded runs, the scripted floor 091119 and 075901 after its recapture pass |
| `b134d3d` | Every T1v3 run's saved judge calls: 1,615 files (19 judgings, 13 runs), additions only |

After it: harness tests 123 pass, scorer tests 45 pass, the lint passes, and parity reads 19 same and 1 changed by the cannot_verify rule (075901's first judging), 0 differ, over 21 judgings, from the committed answers. T1v3 stays on `release-2026-11-20`: the move to `release-2026-11-21` waits for the owner's call on revision 10's support tickets. The live floor run on the merged branch is the step still to do.

The plan, as it was before the merge (The owner approved it for after 2.5a, and the main thread gave the go): The order onto `task1-v3-harness`, in its own worktree:
1. `task1-v3-fixes` (`463f780`);
2. `task1-v3-capture` (`80a099e`);
3. `task1-v3-scorer` (now `438f736`, `6c2d8dd`, the floor run `cbaf766` and `c319f15`).

Update from the main thread: `task1-v3-fixes` is already on `task1-v3-harness` (`148c7e8`), with the kit's openAll (`5c001a3`), 075901's recapture and the rejudges. So the merge is capture, then scorer, onto its current tip. A trial merge (`git merge-tree`, nothing checked out) shows:
- capture merges cleanly;
- scorer conflicts in `tools/pilot.mjs` (three hunks, all the rejudge numbering) and `tools/test/v3.test.mjs` (one hunk); `tools/lib/v3/briefs.mjs` auto-merges.

The resolution:
- keep fixes' numbering (`nextRejudgment()`, the number fixed at staging, `finishedRejudgments()`) and drop mine;
- add my `scorer` field to the pending file, and my "no score" display and range on fixes' table;
- in the test file, keep the openAll kit test and drop the old `scoreRun` build-fail test, which moved into the scorer's tests.

**openAll and the scripted capture fit together.** Neither replaces the other. The stage check in `5c001a3` refuses an `-accordions` save that `capture/kit-log.jsonl` doesn't log as taken with openAll. The task's capture scripts write no such log: they open the sections with their own `openAllSections()` (closed `<details>` and in-page `aria-expanded="false"` controls, menus and galleries left alone), and save an `-accordions` page only after opening at least one section. Otherwise the save goes to an agent, with the reason. The 075901 failure was an agent-written script that never called its opener. So at merge, the stage check will accept an `-accordions` save logged with openAll, or listed in `capture/script/result.json` as made by the script. Agents keep openAll, as the brief says.

**The new base tag** (also from the main thread): T1v3's `tag` and the soren-thorne-v3 site's `nowParamTags` move to `release-2026-11-21`. `release-2026-11-20` stays in `nowParamTags` so old runs replay. The pin in `tools/test/sites.test.mjs` is updated too, and the end-of-pass floor run is the new tag's floor (expected 0, with no guard firing).

Then:
- commit the old runs' `eval/judging/` folders (additions only);
- run the harness tests and parity;
- do one live floor `/pilot` on the merged branch.

Don't push, and don't touch the harness's main.

## 5. Found on the way

1. **No T1v3 run's judge answers are in git.** The harness's `.gitignore` line `judging/` also matched every run's `eval/judging/` and `eval/rejudge-<k>/judging/`. A run's answers exist only on disk, in the worktree where it was recorded, so the shared GitHub branch can't be rescored. The branch anchors the line to `/judging/`, the live call folders, so new runs commit their answers. The existing runs' answers are still uncommitted in the `task1-v3-harness` worktree. Committing them is a change to old runs (it only adds files), so it's the main thread's call, once nothing is in flight.
2. **A rejudge with a re-ask took the next number.** `rejudge-record` worked out `rejudge-<k>` again on each round. A re-ask left `rejudge-<k>` with only `judging-attempts/`, and the judgment went to `k+1`. This is why `071957-opus/eval/rejudge-1` holds only `judging-attempts/group-02-1`, and that run's first rejudge is recorded as #2. The branch fixes `k` on the first round, and the Re-judgments table lists only judgments with a score.json.
3. **rubric.json doesn't carry the groups' views**, so the scorer also reads scoring.md's groups table. If rubric.json had a `groups` block (views per group), the scorer would need rubric.json alone. That's for the rubric thread.
4. **075851-opus and 075901-opus got identical verdicts on all 75 checks** (58.1%, 119.1 of 205), from different patches (1,897 and 1,966 lines) and different answer files. The scorer reproduces each one faithfully. This is for the main thread to look at; it isn't a scoring problem.
5. **What a Harbor package still needs from the harness:**
   - the diff guard: G-red, G-limits and G-unaffected's files from `changes.patch`, with the paths in harness.json, not in the task;
   - G1's broken views, from the routes and capture checks.

   The scorer takes both as inputs.
6. `calls.py validate` is no longer used by `pilot.mjs`. It's left in place, and `dev/parity.mjs` uses it as the reference.

7. **6 of 24 picture-guard instances in recorded answers cite saved text.** Two are in the rev-4 smoke floor; four are in 072004-opus rejudge-1, including the firing G-invented-facts instance on `text/V11.txt` behind its −5 (59.2%). Under revision 9 that answer would be invalid and asked again.

8. **Re-asks are blind** (from the re-screen, step 8). `runs/20261122-103900-T1v3-opus` rejudge-1 has no score: G-invented-facts' instance lacked `scored_by` in all three asks.
   - The scorer's problem text gave only the generic anyOf message. It now names the field, read as the answer type the item comes closest to: "as a guard answer: instances/0: 'scored_by' is a required property (use null when no other item scores this instance)". Validity is unchanged (parity matches). Scorer tests: 49 pass.
   - The harness's half is fixed too (main thread's call, one thread per harness pass), in `0d81b54` on `task1-v3-harness`, made once `.harness/active` was empty. Before a re-ask, `settleCalls` writes the call's problems into a section at the top of its BRIEF.md (`writeReaskNote`, replaced on each ask), with a reminder to write null-allowed fields as null.
   - The same commit adds a dispatcher rule to `.claude/commands/pilot.md`: run the THEN step as soon as every agent has handed back, without waiting for a separate completion notice (five dispatchers stalled on one that day). Harness tests: 124 pass.

## 6b. Revision 10 (built 2026-11-22)

Revision 10 is in the task folder: `"revision": 10`, with 55 checks, 18 guards, 2 gates, 110 points, 5 clusters and 12 groups. The scorer follows it:
- **Groups with no checks.** Groups 10, 11 and 12 judge guards only (`"checks": []`, and "—" in scoring.md §7.1). The scorer builds its groups from the `groups` block (or the table), not from the checks, and reads "—" as no checks. A guard-only group's calls are required like any other group's, and are exempt when the group is zeroed.
- **The strict pass.** Every critical check met, and no critical guard fired. In revision 10 no check is critical, and G-wrong-shop (`"critical": true`, `reask_on: "fires"`) is the critical guard. scoring.md §4's strict-pass line is read by the item IDs it names, so the old line ("all four critical checks met (K-4, F-1, M-3 and R-1)") and the new one ("G-wrong-shop doesn't fire") both parse. `reask_on: "not_met"` is accepted only on a critical check.
- **The tests** no longer pin the task's rubric. The behaviour tests run on `scorer/test/fixtures/mini/`, a small rubric written by hand with each feature. A few tests check the live rubric without pinning its counts or item IDs. That's 48 tests, all passing.
- `--check-rubric` on revision 10: it adds up, and prints "Strict pass: G-wrong-shop doesn't fire" and the 16 guards asked again when they fire. Parity is unchanged (19 same, 1 changed by the cannot_verify rule, 0 differ), since old runs keep their snapshots. The lint passes.

**Answers from a script** (judge_prompt.md §4, revision 10): not built yet, because no script exists; today every item is judged, and only the diff guard's verdicts come from code (through `--diff`). When the first script lands, the scorer needs:
- a `script-<id>` (or `script-<id>-g<NN>`) call folder, whose `call.json` says the source is a script, checked and scored like any call;
- never asked again, and the picture rule doesn't apply to it;
- for an S item, the script's answer replaces the judge's;
- for an S+J guard, the guard fires if either the script or the judge fires it.

The candidates: S checks L-1, L-2, L-5C and F-2; S guards G-pdp-unaffected, G-listing-tools and G-decoys; S+J guards G-urgency, G-unaffected's sections, G-wrong-shop, G-per-part and G-one-shop-copy.

**After the merged floor run** (all on `task1-v3-harness`; nothing pushed, `main` untouched, no run started):

| Commit | What |
| --- | --- |
| `a5dad02` | The merged branch's live floor, `runs/20261122-093420-T1v3-floor`, committed by `record`. It's on `release-2026-11-20`, with a complete revision-9 snapshot. The result: 0% (0 of 205), valid, no guard fired, both gates passed, the judge `claude-opus-5-5` at medium, and `stage` flagged no `-accordions` save. Its `eval/task/scorer/` (14 files) and `eval/judging/` (85 files) are committed, and both its own scorer and the current one rescore it at 0% |
| `f4057b2` | The tag move: T1v3 on `release-2026-11-21` (`e85b8c9`), with `nowParamTags` keeping `release-2026-11-20` for replays and the sites test pinning both. No run uses the new tag yet |
| `80e6fcd` | The harness follows revision 10. `describeTask` builds groups from the `groups` block, so guard-only groups count. RUN.md's strict-pass line names a critical guard ("G-wrong-shop doesn't fire"). The tests read counts from rubric.json, and the staging test picks a group with checks from the task itself |

After these: harness tests 123 pass, scorer tests 48 pass, and parity reads 20 same and 1 changed by the cannot_verify rule, 0 differ, over 22 judgings. The new tag's first floor waits until revision 10 is accepted (main thread's order); it will cover the new tag and revision 10 together.

## 6c. Revision 11 (built 2026-11-22)

Revision 11 (The owner's approval; built by the revision 11 rubric session): 37 checks, 18 guards, 2 gates, 69 points, 4 clusters (K-2S now worth 1), no set check, and groups 4 and 5 with guards only, like 10–12. The rule-12 and schema wording on `scored_by` is in.
- **The scorer needed no change for it.** `--check-rubric` adds up (37, 18, 2, 4 clusters, 69 points, 12 groups; strict pass G-wrong-shop doesn't fire), and the share of checks passed is already checks met ÷ checks.
- **One scorer fix, asked by the rubric session.** When an item fits none of the answer types, the problem is now described against the item's own kind: "as a guard answer (G-noise is a guard): instances/0, instances/1, …: 'scored_by' is a required property (use null …)". Before, a guard answer missing `scored_by` on several instances was read as a check, because more errors made the guard branch look worse than the check branch. A repeated message is said once, with its paths. Scorer tests: 49 pass.
- **The harness** (`e7b57fb` on `task1-v3-harness`): two tests still pinned "at least 50 checks"; they now check the count rubric.json gives. Harness tests: 124 pass. The task's builder plans 101 per-check and 13 grouped calls.
- **Parity:** 35 same, 1 changed by the cannot_verify rule, 0 differ, over 37 judgings. Every call validates the same as `calls.py`.

## 6. With the rubric thread (revision 9)

Agreed on 2026-11-22. Revision 9 comes after 2.5a.
1. scoring.md §5 and judge_prompt.md §3–4 get the rules in §2.
2. rubric.json gets a `groups` block from build_task.py: each group's name, checks and views. `src/rubric.mjs` already accepts it, as an array of `{ id, name, checks, views }` or an object keyed by group id. Where it's there, it's the source of the groups' views, and it must agree with scoring.md's table and cover each check's views. With it, scoring.md is optional.
3. The firing-guard confirmation and the picture rule are built (§2), gated by revision. A `"revision": 9` field in rubric.json would gate them explicitly, rather than through scoring.md's wording.
4. The rubric thread keeps §1's points line, the §2 cluster list, §4's critical checks and the §7.1 table in their current form. `src/rubric.mjs` warns where it can't parse one of these, and errors where it parses one and the numbers differ.

Its checks after editing, from `3_task1_redesign/`:

```bash
node scorer/score.mjs --rubric task/tests/rubric.json --check-rubric
```

```bash
cd scorer && npm test
```

```bash
node scorer/dev/parity.mjs <workspace>/20261108_SoRenAndThorne_TestRuns_V1-v3harness/runs --python <workspace>/20261108_SoRenAndThorne_TestRuns_V1-v3capture/tools/v3/calls.py
```

Parity rescores each recorded run with its own snapshot, so it tests the scorer's code, not revision 9. Expect 18 same and 1 changed by the cannot_verify rule (075901-opus's first judging). `npm test` runs on the live task folder, so it does test revision 9. Its tests pin 205 points, 15 clusters, 13 guards and 12 groups.
