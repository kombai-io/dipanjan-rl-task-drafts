# Task 1 v3: known future improvements

| | |
|---|---|
| **Started** | 2026-11-22, by the main coordination thread, at the owner's request |
| **What it is** | Known improvements that aren't scheduled yet: deferred steps, gaps found along the way, and ideas held for later. Nothing here is decided. A decision goes in [plan.md](_wipFiles/plan.md), and a scheduled step goes in [next_steps.md](_wipFiles/next_steps.md) |
| **How to update** | Add an item with its evidence and where it's recorded. When one is scheduled or dropped, strike it through, with the date and why |

## 1. Revision 11 follow-through (deferred runs)

- ~~**A floor on revision 11**~~ (next_steps 9g). Expected: 0%, valid, with four contract guards firing on the untouched site. The scoring-scripts thread's note says five, so settle which. **Superseded 2026-11-23:** the floor ran on revision 12 instead (`20261123-204204-T1v3-floor`): 0%, valid, the four contract guards, so four, not five.
  - **Rubric session's reading (2026-11-22):** four. G-switch's note says it "doesn't fire for a design with no selector", and the base has none. The revision 10 floor (`101703`) fired exactly those four. Revision 11's new cases sit in guards that already fire on the base, or need a design change first (rubric_notes.md §6).
- **Rejudge the 8 revision 10 runs on revision 11** with `/rejudge --current`. This gives real revision 11 verdicts instead of the 48.4% projection, which used revision 10's verdicts and hand discounts of false fires. It costs judges only.
- **The all-tier screen** (next_steps 9h, memo call 10): 5 Opus xhigh, 2 Opus medium and 2 Sonnet medium, together. Decide whether it pools with the 8 runs.
  - **Why pooling matters:** a five-run gate is noisy. Only 15–21 of the 56 five-run subsets of the 8 runs meet the rules, even with the level judged on the mean (rev11_projection_8runs.md).
- ~~**Check G-invented-facts' narrower wording on real revision 11 judgments.** In every projection so far, the documented-fact fires were taken out by hand. The revision 11 runs that started at 18:53 are the first test.~~ **Done 2026-11-22:** in all three 18:53 runs the designs mention the long mirror, one on nine views, and G-invented-facts fired in none. Group 12's judges named the new "Doesn't fire" line ([rev11_first_runs.md](3_task1_redesign/rev11_first_runs.md)).

## 2. Rubric

- **Delete decision 0008's "two collections" bullet, for robustness.** It needs a new base tag through the repo session.
  - **Update, 2026-11-22:** K-2 and K-2S are now unearned in 22 runs: the 6 judged on revision 11, the 8 rescored, and 2.5a's 8 ([rev11_six_runs.md](3_task1_redesign/rev11_six_runs.md)).
  - The K-2 family is still at 0 of 40+ carts, and four of five r10 runs copied the line.
  - Deferred because the 8-run result was green (plan.md, 13:07 and ~13:40 blocks).
- **Restore travel's weight.** Run 7 (`124650`) earned both P-4 and P-6. Revision 11 keeps P-4 out and P-6 at 1 point, a choice made for the level, not a dead-weight cut (rev11_projection_8runs.md §B). The option shown there is one travel cluster worth 5.
- **SEL-1** is 5 points that no run earns (0 of 8; 0 of 14 by 2026-11-22, with the six revision 11 runs). It's the first reweighting candidate if the level needs moving.
- **P-2 is near-certain** (13 of 14 runs on this base), and at 10 points it's the largest share of what every run earns. On the six revision 11 runs alone, it, FT-1, K-1 and P-cash put the every-run share at 31.2%. If QC 9's every-run line matters for a later revision, P-2 is the lever. For now it stays a check, as the brief's core exit (rev11_six_runs.md).
- **Unfold S6-2 (the trousers alert) back into a check?** It was folded into G-one-shop-copy because every r10 run passed it. In the first three revision 11 runs, 2 of 3 miss it ("back in the shop"), so as a 1-point check it would separate runs. Small, since it's 1 point (rev11_first_runs.md, The guards).
- **The K-2 family's checks-to-points ratio.** It's 15 of the 37 checks but 8 of the 69 points. If decision 0008's deletion makes the trip conclusion reachable, the share of checks passed jumps about 18 points while the score moves about 4 (rev11_memo.md call 4). Consider fewer, larger checks only alongside new checks that separate runs, since the count sits near 50 items.
- ~~**G-invented-facts' documented facts are a closed list of examples.**~~ "Doesn't fire" names four: the mirror, the no-dogs rule, the wheelchair-wide fitting rooms and the help at Fort Greene's steps. Another shop fact from `docs/` that the records don't hold could still be charged. The fuller fix is to put the docs' customer-facing shop facts on the fact sheets (rev11_memo.md call 8, option b). **Done 2026-11-23, revision 13:** the shop records gain `bar` and `about`, and every fact sheet lists ten documented facts under "What the business tells customers", which "Doesn't fire" now points at (rubric_notes.md §3).
- ~~**One address for both parts lands in two guards.**~~ On the confirmation (V14) it's G-one-shop-copy's (−1); in the email (V20) it's G-wrong-shop's (−10, critical). Revision 11 stops the two firing together on V14, but the same error costs differently by surface (checker finding 9). **Done 2026-11-23, revision 13:** a wrong or single address on V14 is G-wrong-shop's, as on V20; G-one-shop-copy keeps only a part with no address.
- **G-clock's "next day" exemption is a judgment call.** It clears a shop's ready rule in its record's words (Greenpoint's "next day") when the page gives the right day beside it, the case of `103942`'s "READY NEXT DAY" perk beside "ready Friday from 12pm" at B. Watch how judges apply it in the revision 11 runs.
- **Coverage revision 11 gave up** (rev11_memo.md §5–§6):
  - P-5, the product page's collection days;
  - F-1, naming pieces on the confirmation;
  - P-3's second failure ("S looks the same as the other shops' sizes");
  - L-5C's partial credit, since one missing piece now fires its guard case;
  - BAR-fit, so the announcement bar isn't scored except where G-trap2-early charges Greenpoint's fitting room shown too early.
- **Score swing on a 69-point total.** One strong run reached 71.3% (run 6). A single −5 guard flip moves a score 7.2 points, more than the 5-point rejudge bar. Guard confirmation has to stay, and per-check judging (§3) would help.
- **Scripted items.** Revision 10 allows a script to answer an item whose facts are plain text (judge_prompt.md §4's format), but none is built. G-listing-tools, scripted from saved listing-card data, has been open since revision 9.
- **Ideas held for a second wave** (hardening_ideas.md §3):
  - D1, live stock unavailable at one capture state;
  - E2, a leaner README hand-over.

- ~~**Cosmetic leftovers in `task/`, harmless for judging**~~ (checker findings, 2026-11-22): **Done 2026-11-23, revision 13,** except `set_check_answer`, which both scorers still reference.
  - §2.3's heading still says "Product page and S6", though S6-2 is folded. It's kept because the heading is the surface name in rubric.json;
  - four failure families in rubric.md §1 (`stale`, `window`, `origin`, `alert`) no longer have a check;
  - `judge_schemas.json` still defines `set_check_answer`, though no set check is left;
  - `build_judge_calls.py`'s sample answer uses the id L-5C.

- **Base help copy the judge can't tell from new text** (docs inventory, 2026-11-23). The judge has base text only for the help page's guarded sections (Sizing, Care, Alterations, Gift cards) and the base lines §1 lists. Red Hook-era lines elsewhere on V22 ("Reserve by 5pm and it's ready the same day", "Pay by card, Apple Pay or cash", "Collect from… 317 Van Brunt St", "Bring it back to 317 Van Brunt St", the help sidebar's hello@ and Red Hook's phone) could draw G-invented-facts or G-clock on a design that leaves them untouched. The floors so far haven't charged them, and revision 12's help-page cap limits any such charge to 2. A fix: put the help page's base text for every section on group 12's fact sheet.

## 3. Judging

- ~~**Per-check judging**~~ (one check per call, 101 calls for revision 11). Deprioritized at 10:01. Every number so far comes from grouped judging. Revisit once the grouped sequence is done (plan.md). **Dropped 2026-11-23 (The owner):** grouped judging stays; per-check's cost isn't worth its small gain. Revision 13's scoring.md makes per-check mode the fallback for a group where a trigger fires.
- **QC 11 on revision 11 itself.** None of the six revision 11 runs was rejudged, so the three-judgings check hasn't been run on revision 11. One signal so far: every guard confirmation in the six (6 of 6) upheld its guard on the second ask.
- **A human review of revision 11's verdicts.** The 2.3 review sheet (`calibration_2.3/review_sheet_2.3.html`) is on revision 6 verdicts. A sheet on the revision 11 runs would serve better. The owner's call.

- ~~**`scoring.md` contradicts the judging decision.**~~ §7 calls per-check mode "the default" and says grouped runs are judged again, per check, "before any score is reported". Per-check judging was deprioritized at 10:01, and every number so far is grouped. The copy the team is packaging carries this text. Fix it in the next rubric edit, so the file says which mode the numbers come from (found 2026-11-22 while reviewing score variation for GRPO). **Done 2026-11-23, revision 13** (locally; the shipped revision 12 copy still carries the old text).
- **Report the score spread to buyers as training signal.** On 11 runs: mean 47.1% ± 3.2 (standard error), every run's score, and the split of the spread (a standard deviation of 10.6 points between runs, against about 1.2 points of judge noise on the same pages). Add each check's hit rate pooled over all runs, and offer labs the score before the 0 floor, so weak runs keep their order. another lab blocker ("0.5 vs 0.9 on the same task") was exactly this question, left unanswered. Before reporting, measure the judge on revision 11 itself (QC 11: rejudge at least 5 runs three times) and capture noise (re-capture 2 runs), since the rejudges so far reused the same saved pages.

## 4. Harness

- **An isolation pre-flight check.** The 2026-11-22 check found the task-runners and judges clean (next_steps.md, open items). But that relies on today's machine: no `~/.claude/CLAUDE.md`, no harness memory folder, no CLAUDE.md on the path. Suggested shape:
  - `pilot.mjs` refuses to prepare if any of those exist;
  - `record` checks the runner's first message for injected context and prints a CHECK line.

  The scan scripts are in the shared notes folder (`harness_isolation_scan_*.py`).
- **Let a runner read its own oversized output.** Claude Code saves a long Bash result under `<claude-projects>/…`, and the guard blocks the runner from reading it back (two refusals so far). Allow exactly that path, for the run's own session.
- **Port clash and background output** (screen_2.5a.md §8, fix 8, B3 and B4). Two runners' preview servers shared port 4329 in r10, and one checked its routes against the other's site. The 2.1 session recommends flagging shared ports in `build` and keeping `tasks/*.output` refused. The owner's call.
- **A status command instead of ad hoc watchers.** Dispatchers used to stall when a completion notice arrived as their turn ended, which `pilot.md`'s rule in `0d81b54` now addresses. The main thread watched runs with throwaway scripts. A `pilot.mjs status` showing each run's phase, outstanding agents and idle time would replace them.
- **Repo size.** One day of runs added about 1.9 GB of screenshots in 48 commits. GitHub's 2 GB per-push limit meant pushing in batches. Consider Git LFS for screenshots, or committing smaller ones.
- **The harness's task path.** `harness.json` gives T1v3's `taskDir` as a path on the owner's machine.
- **`harness_v3_notes.md`** hasn't been updated since the revision 8 floor. The merges since are in `scorer_notes.md` §4 and plan.md.

## 5. Base repo, GitHub and the team snapshot

- **`soren-thorne-site`'s `three-shops-v2` branch** still points at `release-2026-11-20`. Moving it to `release-2026-11-21` needs a force push, since the new tag's history was rebuilt. The team is told to package from the tag.
- **QC 6 leftovers** (screen_r10.md §8, row 6): the brand guide's date example and the seed's snapshot sit on clock A's date. Repo session, if wanted.
- **Script the team snapshot.** Refreshing `rl-design-tasks-20261109`'s `task1-v3-draft` is manual: copy this folder into `_ClaudeArtifacts/SorenAndThorneV2Tests/`, then rewrite `00-START-HERE.md`.
- **The working-repos folder's root `CLAUDE.md`** needs an index line for `1_V2. SørenAndThorne`. It waits for the owner's OK.

- **Doc-to-doc inconsistencies in the base** (docs inventory, 2026-11-23; none touches the shop records): `tickets-2026-10-11.md` line 155 offers to check a Saturday group booking, but decision 0005 says no bookings while the bar is open; line 307 says the wine list isn't online, but the home page shows "By the glass this week"; decision 0004 and `src/messages/index.ts` send a confirmation email, but the cart asks only for a name and mobile. Repo session, with a new tag, if wanted.
- **The team's Harbor repo is on revision 12** (`kombai-harbor-tasks`, shared with the team). Revision 13 is pushed to the owner's snapshot (`rl-design-tasks-20261109`, `task1-v3-draft`, `f091f0a`, 2026-11-26), whose `00-START-HERE.md` lists the files to copy. Moving the Harbor package to it needs the owner's OK.

## 6. After Harbor packaging

- **The parked QC checks, P1–P8** ([task_QC_check.md](1_requirements/task_QC_check.md) §D):
  - a reference build and a naive build;
  - hacks fail;
  - guard mutation tests;
  - a clean, leak-proof Harbor task;
  - cross-family checks;
  - packaging extras;
  - a re-measure in Harbor.
- **A clean agent environment in Harbor.** Confirm the agent's container starts with a clean home folder: no Claude memory, user CLAUDE.md, skills or plugins. The harness check above covers only our trial harness.
