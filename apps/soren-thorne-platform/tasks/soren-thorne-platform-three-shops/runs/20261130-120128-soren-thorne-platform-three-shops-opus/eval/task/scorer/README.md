# scorer

The scorer for Task 1 v3 (Søren & Thorne, three shops). It takes the rubric and a run's saved
judge answers, checks that every rubric item has a valid answer, works out the score in code and
writes `score.json`. The judge only gives a verdict per item. Every number (the points, the
clusters, the set checks' F0.5, the guards, the total, the share of checks passed, the strict
pass) is computed here.

It's laid out like the reference package's `harbor/scorer/`, with one difference: it calls no
model. The judging is done before it runs, and this only reads what the judging left. It needs
Node 20 or later and nothing else: no npm packages, no imports from the harness.

## Files

| File | What it does |
| --- | --- |
| `score.mjs` | The command line. Reads the rubric and a judging folder, runs one scoring, writes `score.json`. The exit code says whether the run was scored |
| `src/rubric.mjs` | Reads `rubric.json`, with its `groups` block where it has one (from revision 9) or else scoring.md's groups table, and checks that they add up: unique ids, counts, each cluster worth its largest member, each member's share, standalone points plus cluster worths equal to `points_possible`, the groups covering each check's views, and scoring.md's own statements of these (§1, the cluster list, the critical checks, the groups table, and from revision 12 the help-page cap) agreeing with `rubric.json` where scoring.md is there |
| `src/answer.mjs` | Checks each call's answer against `judge_schemas.json` and judge_prompt.md §3's rules, item by item (`checkAnswer`). Checks that every item the rubric needs judged has a valid, settled answer, and lists the critical re-asks still owed (`complete`). Lists what's open and what to do: ask again, recapture, or rerun the judge. Holds a small validator for the parts of JSON Schema that `judge_schemas.json` uses |
| `src/merge.mjs` | Turns the calls into one answer per item: the critical tier's majority decides a critical check; from revision 9, a firing guard's confirmation decides that call; and a guard several calls decide fires when any of them fires it. Also works out the re-asks still owed |
| `src/total.mjs` | The arithmetic that turns the answers into the score, as scoring.md says. From revision 12, a capped guard that fires only in its cap's views costs the cap's points (`capFor`; the help-page cap: G-clock, G-trap2-early and G-invented-facts cost 2 on V22 only) |
| `src/grade.mjs` | One scoring: read the judging folder, check every answer, check that nothing is missing, merge, then do the sums |
| `test/` | Unit tests for each of the above, and the command line end to end. They use made-up answers and make no model call. The tests that pin exact behaviour run on `test/fixtures/mini/`, a small rubric written for them (8 checks, 5 guards, 2 clusters, a set check, a critical check, a critical guard, a group with guards only), so they don't move when the task's rubric does. A few check the task's live rubric without pinning its counts. `helpers.mjs` builds a judging in the harness's layout |
| `dev/parity.mjs` | Not used in scoring. Rescores recorded harness runs from their own saved answers and compares with the score.json the harness wrote then. It was used to check the move from the harness |

## Where to look

- **To see how the points are added up**, read `scoreRun()` in `src/total.mjs`. No model is
  involved in this step.
- **To see when an answer is refused**, read `checkAnswer()` in `src/answer.mjs`. Its rules are
  judge_prompt.md §3's.
- **To see what "every item judged" means**, read `complete()` in `src/answer.mjs`.
- **To see what the rubric must satisfy**, read `readRubric()` in `src/rubric.mjs`.

## Run and test

From this folder:

```bash
node score.mjs --rubric ../task/tests/rubric.json --judging <run>/eval/judging --diff <run>/eval/v3.json --broken <run>/eval/v3.json --out score.json
```

```bash
node score.mjs --rubric ../task/tests/rubric.json --check-rubric
```

```bash
npm test
```

The tests that read the task's live rubric look for it at `../task/tests`. If the scorer sits
somewhere else, set `T1V3_TESTS` to that folder; without it, those few tests are skipped.

| Option | What it is |
| --- | --- |
| `--rubric <file>` | The task's `rubric.json`. `scoring.md` and `judge_schemas.json` are read from the same folder unless `--scoring` or `--schemas` names them. scoring.md can be left out when `rubric.json` has a `groups` block |
| `--judging <dir>` | The run's saved judge calls, one folder per call (below) |
| `--diff <file>` | The diff guard's result, `{ "fired": { "G-limits": { "files": [...] } } }`, or the harness's `v3.json` (its `diff`). It decides G-red, G-limits and G-unaffected's files |
| `--broken <file>` | The views the agent broke (G1), `{ "V14": "reason" }`, or `v3.json` (its `broken`) |
| `--out <file>` | Where to write `score.json`. Without it, the JSON goes to stdout |
| `--max-asks <n>` | Asks before an invalid answer means rerunning the judge. Default 3 |

**Exit codes:**

| Code | Meaning |
| --- | --- |
| 0 | Scored. `score.json` has a total that counts. A red-line run (G-red) is always this: 0, and valid, whatever is still open |
| 3 | Not scored yet. An item has no valid answer, a critical re-ask is owed, or a view needs recapturing (`cannot_verify`). `score.json` says which and what to do, and its total is null. Where nothing is unanswered, `provisional_total` holds the figure with the open items counted as 0; it's never the score |
| 2 | The rubric doesn't add up. Nothing is scored, and the errors go to stderr |
| 1 | Anything else, such as a missing file or a bad argument |

## The judging folder

One folder per judge call, as the harness saves them in `eval/judging/`:

```text
<judging>/group-01/call.json      { "call", "group", "items": [ids], "format", "critical"?, "attempts"? }
<judging>/group-01/answer.json    the judge's answer as it left it; missing if it gave none
<judging>/group-01/record.json    optional; its "critical" and "attempts" win over call.json's
```

`format` is the schema the answer follows: `grouped_answer`, `check_answer`, `set_check_answer`
or `guard_answer`. A call named `critical-<id>-<n>` is a critical check's re-ask, and one named
`confirm-<id>-g<NN>-<n>` (or `confirm-<id>-guards-<n>`) is a guard's confirmation on group NN's
views (or the guard call's). A re-ask's `group` is the group whose views it reads. `attempts` is how many
times the call has been asked. Once it reaches `--max-asks`, an item still invalid means rerunning
the judge, not asking again.

## What a scoring does

1. **Checks the rubric** (`src/rubric.mjs`). If it doesn't add up, the exit code is 2 and
   nothing is scored.
2. **Checks every answer** (`src/answer.mjs`, `checkAnswer`). Each call's answer is validated
   against its schema in `judge_schemas.json`, then against judge_prompt.md §3. A check can't be
   `met` with an element marked absent, or with `only_when_holds` false. A set check must mark each
   expected piece once, and can't be `met` without an exact match. A guard can't fire when every
   instance is scored elsewhere, or stay silent when an instance isn't. From revision 9, an
   instance of a guard that reads pictures (`reads: pic`) must cite a picture as its `file`, not
   saved text. Each item must be answered exactly once. In a grouped call, each item's answer must also
   have its own kind's shape (from revision 12: a guard answered like a check would never fire).
   A problem is pinned on its item, so only that item is asked again.
3. **Checks that every item has a valid, settled answer** (`complete`). Every check needs one.
   So does each "own views" guard in each group call whose views it reads, and each of the guard
   call's items. A `cannot_verify` isn't settled: the view is recaptured and the item asked again.
   A critical check judged `not_met` needs its second ask, and a third when the two disagree.
   From revision 9, so does a judged guard in each call where it fires: a second call on that
   call's views, and a third when they disagree. The guard counts there only if the decision fires.
   The exceptions are per call. A call for a group that's zeroed, by G1 (a broken view) or by
   G-grader (text aimed at the grader), needs no answer, since that group's checks score 0
   whatever the answers say; the same guard's calls for other groups still do. The guard call
   needs no answer only when every view is broken (the build failed).
4. **Merges the calls** (`src/merge.mjs`) into one answer per item.
5. **Does the sums** (`src/total.mjs`). If anything from step 3 is still open, the run has no
   score (`total: null`, `valid: false`) and `missing` lists each item, its kind (`unanswered`,
   `not_asked`, `cannot_verify` or `reask_owed`), its call and what to do. The red line is the
   exception: it comes from the diff and the score can only be 0, so a red-line run scores 0 and
   is valid, and nothing needs asking again.

## What the score holds

`score.json` has the same shape as the harness's: `total` (a percentage), `points` (`earned`,
`guards`, `possible`, `unanswered`), `share_passed`, `checks_met`, `strict_pass` and `critical`,
`guards_fired`, `groups_zeroed`, `gates` (G1 and G-grader), `clusters`, `items` (one row per check
with its verdict, score and points), `pending`, `unjudged`, `reasks` and `notes`. With no score,
`total`, `share_passed`, `checks_met` and `strict_pass` are null. On top of that:

- `scored`: true only when the total counts (the same as `valid`);
- `missing`: each open item, with its kind, its call and what to do;
- `blocked`: items answered but not settled (a `cannot_verify` in one of its calls, a re-ask
  owed). Their verdicts stay in `items`;
- `provisional_total`: with no score and nothing unanswered, the figure with the open items
  counted as 0. It's for the log, never the score;
- `points.unanswered`: the possible points of the items with no valid answer. Nothing is left out
  of `points.possible` (it was `left_out` in the harness's score.json);
- `scorer`: the rubric's sha256 and each call's validation result.

## Where this differs from scoring.md and judge_prompt.md

**An item without a valid answer.** judge_prompt.md §3–4 and scoring.md §5 say an item still
invalid after three asks is left out of the earned and the possible points, and the run is
invalid only if the item is critical or such items hold more than about 10% of the points.
The owner replaced that on 2026-11-22: every rubric item must have a valid answer, and an item
still without one after three asks makes the run invalid. It gets no score, the judge is rerun,
and the item is never scored 0. The rubric thread's readings, which the scorer follows:

- a guard needs a valid answer from every call that decides it;
- the exemptions are per call, for groups zeroed by G1 or by G-grader (step 3 above);
- an owed critical re-ask, or an unresolved `cannot_verify`, also means no score. The provisional
  figure stays in `provisional_total`, never in `total`;
- G-red short-circuits all of it: 0, valid, no rerun.

Revision 9 of scoring.md and judge_prompt.md §3–4 writes these in, with two more rules: a judged
guard that fires is confirmed, and a guard that reads pictures cites pictures.

**Revision 10.** The groups come from `rubric.json`'s `groups` block, and a group may have no
checks: its calls judge guards only (groups 10–12). The strict pass is every critical check met and
no critical guard fired. In revision 10, no check is critical and G-wrong-shop is the critical
guard, so the strict pass is "G-wrong-shop doesn't fire". scoring.md §4's strict-pass line is read
by the item IDs it names, and must name exactly the critical items.

**Which rules a run is scored by.** A run is scored by the rules it was judged by. The two
revision-9 rules apply when `rubric.json` says `"revision": 9` or later. What's asked again comes
from each item's `reask_on`: `"not_met"` on a check, `"fires"` on a guard a judge decides, or
null. The scorer checks those kinds. A snapshot from before revision 9 has neither field, and is
scored as it was judged: only the critical checks are asked again. `--check-rubric` prints which
rules apply, what's asked again, and why. The every-item rule and its readings apply to every
run.

Everything else follows scoring.md as written.

## In a Harbor package

The scorer runs in the verifier after the judging. `test.sh` would capture, run the judge calls
and save them in the layout above, then score:

```bash
node /tests/scorer/score.mjs --rubric /tests/rubric.json --judging /logs/verifier/judging \
  --diff /logs/verifier/diffguard.json --broken /logs/verifier/broken.json --out /logs/verifier/score.json
```

Exit 0 means the reward is `total / 100`. Exit 3 means no reward: the judging is incomplete and
has to be asked again or rerun. The diff guard (`changes.patch` against the paths for G-red,
G-limits and G-unaffected) and G1's broken views come from the harness today
(`tools/lib/v3/diffguard.mjs`, and the routes and capture checks). A Harbor package needs them in
its own verifier.
