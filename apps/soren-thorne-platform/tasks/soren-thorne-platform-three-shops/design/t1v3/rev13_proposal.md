# Rubric update: revision 12 plus our unapplied items (proposal)

| | |
|---|---|
| **Written** | 2026-11-23, at the owner's request: combine the team's revision 12 with the rubric changes we proposed and never applied, and say what the local rubric should become |
| **Status** | **Built 2026-11-23** on the owner's go ("let's do all three things you suggested in one pass"): revision 12 ported (20:41), revision 13 on it (20:50), H done with ten facts on the fact sheets. What was built and checked is in [rubric_notes.md](rubric_notes.md) §3; the floor on revision 12 is next_steps row 9j. Grouped judging stays (The owner) |
| **Read with** | [future_improvements.md](../future_improvements.md) §2–§3 (the unapplied items), [rev11_memo.md](rev11_memo.md), [rev11_projection_8runs.md](rev11_projection_8runs.md), [rev11_six_runs.md](rev11_six_runs.md), [20261123_pendingtasks.md](../_wipFiles/20261123_pendingtasks.md) |
| **Script** | [rev12_projection.py](rev12_projection.py) rescores our 14 Opus xhigh runs under revision 12. The Harbor figures come from the five xhigh `verifier/score.json` files on `runs/soren-thorne-t1v3` (`5039787`), rescored the same way |

## In short

1. **Adopt revision 12 as it shipped,** and port it through our own build, lint and scorer so the markdown stays the source. It's what the lab has, its guard costs follow a stated rule, and it at least halves how far one flipped guard moves a score for the nine guards it lowers. On our 14 runs the mean goes from 47.7% to 49.6%. On Harbor's five xhigh runs it stays at 36.6%.
2. **Then a small revision 13,** with no weight changes:
   - fix `scoring.md`'s claim that per-check judging is the default (the shipped copy says so; every score so far is grouped);
   - state the help-page cap in `rubric.md`;
   - charge a wrong or single address on the confirmation the same as in the email, as revision 12's own rule implies;
   - three cosmetic leftovers.

   None of these changes a verdict or a score on any of the 19 runs (our 14 plus Harbor's 5).
3. **Two items to check before deciding:** the docs' shop facts on the fact sheets (G-invented-facts), and the decision 0008 test, which is a base change, not a rubric change. Run it as its own experiment.
4. **Everything else stays out:** travel's weight, SEL-1, P-2, S6-2, the K-2 family's shape, the coverage revision 11 gave up, and any tuning of L-1 to Harbor's agent. The reason for each is in §4.

| # | Change | From | Pick | Effect: our 14 / Harbor 5 | Cost |
|---|---|---|---|---|---|
| A | Guard costs sized to harm (9 guards) | r12 | **Adopt** | 47.7 → 49.6% / 36.6% unchanged | Port, scorer-only rescore |
| B | Help-page cap | r12 | **Adopt** | `103930` +4.3 / none | Scorer code and tests |
| C | Grouped answers checked against their own kind's schema | r12's scorer | **Adopt** | None: 0 of 887 guard answers in our runs had the wrong shape | Scorer code |
| D | `scoring.md`: grouped judging is the default | ours | **r13** | None | Text |
| E | State the cap in `rubric.md` | gap in r12 | **r13** | None | Text |
| F | One address error, one cost | ours | **r13** | None of 19 runs | Judge-visible text |
| G | Cosmetic leftovers | ours | **r13** | None | Text |
| H | The docs' shop facts on the fact sheets | ours | **Check first** | None today | Fact generator |
| I | Delete decision 0008's "two collections" bullet | ours | **Separate experiment** | K-2 family 0 of 19 | New base tag, 3 runs, repackage |
| J | Travel back to 5 (P-4 with P-6) | 8-run file, B | No | About −2 points | P-4 judged on every run |
| K | Reweight SEL-1 | ours | No | — | — |
| L | Use P-2 as the every-run lever | ours | No | — | — |
| M | Unfold S6-2 into a check | ours | No | ±1.4 points | — |
| N | Fewer, larger K-2 checks | memo call 4 (c) | No | — | — |
| O | Restore P-5, F-1, BAR-fit, P-3's second failure, L-5C's partial credit | rev11 memo §5–§6 | No | — | — |
| P | Report the score before the 0 floor | ours | Optional, scorer output | Reward unchanged | Scorer |
| Q | Move L-1 for Harbor's agent | Harbor runs | No | — | — |

## 1. Where things stand

**Revision 12** is `kombai-harbor-tasks` main `02af2ee` (a teammate, 2026-11-22 20:28 PST), the copy in the lab's Drive folder. The team edited `rubric.json`, `rubric.md` and `scoring.md` by hand. It keeps revision 11's 37 checks, 18 guards, 2 gates and 69 points, and changes what guards cost:
- **−10 to −5:** G-decoys, G-limits, G-listing-tools, G-machinery, G-service, G-urgency;
- **−5 to −2:** G-noise, G-pdp-unaffected, G-unaffected;
- **unchanged:** G-wrong-shop (−10, critical), G-clock, G-trap2-early, G-invented-facts, G-per-part, G-other-shop-offer, G-switch (−5), G-one-shop-copy (−1);
- **the help-page cap:** G-clock, G-trap2-early and G-invented-facts cost 2 when every instance that fires them is on V22;
- **`scoring.md` §3** gains the rule behind the tiers: 10 for a piece tied to the wrong shop, 5 for a false statement a customer could act on or something that stops working, 2 for clutter, 1 for one-shop copy left in place.

Its scorer has two changes beyond the cap's code: `rubric.mjs` checks that `scoring.md` and `rubric.json` state the same cap, and `answer.mjs` rejects a grouped answer given in another kind's shape (a check-shaped guard answer would never fire). I scanned the remaining revision 12 text for guard costs that still say −10 or −5 where it now says −5 or −2: there are none.

**Ours** is still revision 11 everywhere: `task/`, `scorer/`, the harness (`e7b57fb`), the team snapshot (`e801e67`).

**Our 14 runs under revision 12** (the 6 judged on revision 11, plus the 8 revision 10 runs rescored as in rev11_projection_8runs.md):

| Runs | n | Revision 11: mean (range), sd | Revision 12: mean (range), sd | Checks passed |
|---|---|---|---|---|
| Judged on revision 11 | 6 | 46.8 (32.4–55.1), 8.9 | **49.0** (36.7–59.4), 9.4 | 37.8% |
| Revision 10, rescored | 8 | 48.4 (36.2–71.3), 10.8 | 50.0 (38.4–71.3), 10.4 | 37.5% |
| **All 14** | 14 | 47.7 (32.4–71.3), 9.7 | **49.6** (36.7–71.3), 9.6 | 37.6% |

Six runs gain 4.3 points each: five for G-noise's planted suede-bag line (−5 to −2), and `103930`, whose G-clock fires on V22 only, so the cap applies. QC 9 and QC 10 count checks, so they don't move: split 73.9%, every run 7.2%, no run 18.8%.

**Harbor's five xhigh runs under revision 12:** 25.4, 52.7, 26.6, 27.5 and 50.7, mean 36.6%, the same as reported. The cap changes none of them (run 8's G-clock is on V09).

**Pooled, all 19 runs** (our 14 plus Harbor's 5):
- **No run earns:** only the K-2 family, 8 of 69 points (11.6%). SEL-1 is earned once (Harbor run 7) and K-3 once (ours).
- **Every run earns:** only FT-1 (7.2%).
- **The two sides differ most on:** L-1 (ours 7 of 14, Harbor 0 of 5) and P-2 (13 of 14, against 3 of 5).

## 2. Adopt revision 12 (A, B, C)

**Why:**
- **It's the shipped rubric.** the lab's copy and the Harbor package are revision 12, and our pilot numbers should be on the same rubric.
- **The costs now follow a written rule** (harm to the customer or to a named instruction in the brief), where revision 11's were set case by case.
- **Judge noise matters less.** One guard flipping between two judgments moves a score 7.2 points at −5 and 2.9 at −2. The revision 11 memo flagged this risk against QC 11's 5-point rejudge bar (call 3). G-noise, the guard that fires most often (5 of our 14 runs), now sits at −2.
- **The level stays in range.** Our mean of 49.6% is inside the 45–55% target, and Harbor's 36.6% is under the lab's contact's 60%.

**What we give up:**
- **G-noise's planted trap separates runs less:** 2.9 points, against 7.2.
- **Two of the six revision 11 runs come close to 60%:** 59.4 and 58.7. The level is judged on the mean (The owner, call A), so that's fine.
- **A run that earns L-1 but breaks the filters** now nets +5 rather than 0. The right design still scores more (+10), so the gradient points the same way. Worth watching in trajectories.

**The cap: adopt as is.** On an untouched help page, the worst a run can lose is G-one-shop-copy's 1 point. A wrong fact in a rewrite cost 5, so not trying was the safer play. It affects one of our 19 runs. The cost: the help page is still read by no check, only by guards. A check that rewards a correct three-shop help page would be the fuller fix, but no run gives evidence for one yet.

**The scorer's shape check: adopt.** I ran it over our 14 runs' saved answers: all 887 guard answers have the guard's shape, so no pilot score changes.

## 3. Revision 13: what to add (D, E, F, G)

No weight changes in this revision, so revision 12 and revision 13 judgments stay comparable.

### D. `scoring.md` §7: grouped judging is the default

**Now (shipped):** "Per-check mode, the default … Every reported score comes from this mode", and "Before any score is reported, runs judged in grouped mode are judged again, per check."

**In fact:** per-check judging was deprioritized on 2026-11-22 at 10:01 (plan.md). Our pilot and Harbor's `tests/harbor/judge.mjs` both judge grouped (13 calls; Harbor's judge is Opus 5.5 at medium). A lab reading the package is told the opposite of what produced the scores.

**Proposed:**
- **Grouped mode, the default.** Each group is one call (13 per judging) … Every score reported so far, in the pilot and in Harbor, comes from this mode.
- **Per-check mode, for a closer read.** Each call holds one check (101 per judging) … Use it where grouped judging fails the check below.
- **The check on grouped mode (QC 11).** Keep the current four triggers (scores 5+ points apart; more than ~10% of checks flipping; a group's checks flipping together; a person disagreeing with more than ~10% of verdicts). Say that this check hasn't yet been run on revisions 11–13.
- **Delete** "Before any score is reported, runs judged in grouped mode are judged again, per check."

### E. State the help-page cap in `rubric.md`

Revision 12 put the cap in `scoring.md` and `rubric.json` only. `rubric.md`'s table and notes still show −5 for G-clock, G-trap2-early and G-invented-facts with no mention of it. **Proposed:** add "(−2 if it fires on the help page only; scoring.md §3)" to each one's row and heading. The judge doesn't need it, since the scorer applies the cap, but a reader of `rubric.md` does.

### F. One address error, one cost

**Now:**
- **On the confirmation (V14):** one address for both parts, a part with none, or Red Hook's address is a G-one-shop-copy case (−1).
- **In the email (V20):** one address covering both parts, or another shop's address, is G-wrong-shop (−10, critical).

**Why change it:** revision 12's own rule gives 10 to "a piece tied to the wrong shop, or to none, so that someone who has reserved goes to the wrong place". One address for two shops, or the wrong shop's address, does that on either surface.

**Proposed:**
- **G-wrong-shop gains the V14 case:** "C3's confirmation at A gives one address for both parts, or a part another shop's address (Fort Greene is 212 DeKalb Ave, Greenpoint 96 Franklin St)".
- **G-one-shop-copy keeps only** "a part with no address".

**Effect:** none on the 19 runs. No G-wrong-shop fire anywhere, and none of the G-one-shop-copy fires read are on V14. It adds a case to the critical tier, so strict pass becomes stricter for future runs that make this error.

**Alternative:** move V20's one-address case down to −1 instead. That contradicts revision 12's tiers, so I wouldn't.

### G. Cosmetic leftovers

- `build_judge_calls.py`'s sample answer uses L-5C, which no longer exists. Use L-2.
- `rubric.md` §1 lists four failure families with no check since revision 11 (`stale`, `window`, `origin`, `alert`). Say where each is now covered, or drop the rows.
- §2.3's heading, "Product page and S6": rename to "Product page" only if neither the scorer nor the harness keys on the surface name. Otherwise leave it.
- Leave `judge_schemas.json`'s `set_check_answer`. Both scorers still reference it, and the schema comment already says no set check is left.

## 4. Check first, then decide (H, I)

### H. The docs' shop facts on the fact sheets

**The issue:** G-invented-facts' "Doesn't fire" list names four documented facts: the long mirror, the no-dogs rule, the wheelchair-wide fitting rooms, and the help at Fort Greene's steps. Any other customer-facing shop fact in `docs/` that the records don't hold could still be charged. Under revision 10 this cost 4 of 5 runs 5 points. Since revision 11's narrower wording, 0 of 19 runs have been charged.

**The step:** list the customer-facing shop facts in `docs/` (ops notes, help page, tickets) that the shop records don't hold.
- **If there are more than the four:** put them on the fact sheets through the generator (122 invariants). Replace the named list with "a fact on the fact sheet".
- **If there aren't:** close the item.

This is cheap to check and matters more for designs we haven't seen, such as Harbor's agent, which has more tools.

### I. Decision 0008's "two collections" bullet

**The evidence:** the K-2 family is unearned in all 19 runs on this base, and in 2.5a's 8 before it. It's now the only part of the rubric no run earns. Runs repeat the bullet's line instead of concluding.

**Why it isn't a rubric change:** deleting the bullet means a new base tag. That makes later runs incomparable with the 19, changes what the Harbor package builds from, and changes the lab's copy.

**Proposed:** run it as an experiment. Cut a candidate tag, run 3 Opus xhigh on it in the pilot with revision 13, and compare K-2 and K-2S against the 19.
- **If the trip conclusion appears:** adopt the tag and repackage.
- **If it doesn't:** close the question, and the family stays as is.

The memo's weights hold either way (K-2 at 1 point per state, K-2S's cluster at 1).

## 5. Not now (J to Q)

- **J. Travel back to 5** (P-4 back, a P-4 and P-6 cluster). Declined on 2026-11-22 ("let's do Revision 11 as drafted"). Since then:
  - P-4 hasn't been judged in any revision 11 or Harbor run, so restoring it means judging it on every run;
  - it lowers the level by about 2 points, and Harbor already sits at 36.6%.

  Revisit if the lower-tier runs show travel more often.
- **K. SEL-1.** It was the first reweighting candidate while no run earned it. Harbor run 7 did, so it's achievable under QC 10 and stays at 5.
- **L. P-2.** It looked near-certain on our runs (13 of 14), but Harbor's agent earns it 3 of 5 times. It separates runs there, so it stays a 10-point check.
- **M. S6-2.** Leave it folded, as the rubric session advised. Under revision 12's tiers it's exactly G-one-shop-copy's error (one-shop copy left in place). As a check it would move scores ±1.4 points.
- **N. Fewer, larger K-2 checks.** Tested in the revision 11 memo (option c): it raises the share passed and leaves exactly 50 items. It would also change the 57-item count the lab was given.
- **O. Coverage revision 11 gave up.** P-5, F-1 and BAR-fit were earned by no run, and P-3's second failure and L-5C's partial credit went in the folds. Restoring them lowers the level and pushes QC 10's no-run share back up. Revisit P-5 after I, since its support ticket shares K-2's.
- **P. The score before the 0 floor.** Add it to `score.json` as a second figure, so labs can keep weak runs in order. The reward stays `total / 100`. Optional, and a scorer change, not a rubric one. Revision 12's smaller costs already make floored runs rarer.
- **Q. L-1 and Harbor's agent.** L-1 is 0 of 5 on Harbor and 7 of 14 on ours, and it's the largest part of the 12-point gap. It's a design decision the task exists to score, and the brief rightly doesn't name it. Don't move it. Get the 5 more Harbor xhigh trials already asked of the team first.

**Unchanged, no edit needed:**
- G-clock's "next day" exemption: watch it in new judgments.
- Scripting G-listing-tools: harness work.
- Per-check judging: a judging mode, not the rubric.

## 6. How to build it

**Step 1: revision 12, ported exactly** (one session, scoring-scripts style):
1. Copy the team's `rubric.md` and `scoring.md` changes into `task/tests/`. Set `REVISION = 12` in `build/build_task.py`, and have it emit `caps` from `scoring.md` §3's cap line. Add a revision 12 block to rubric_notes.md crediting `02af2ee`.
2. `lint/rubric_lint.py`: rebuild must match. Add the cap's rule: each capped guard is judged, reads a cap view, and costs more than the cap.
3. `scorer/`: port `capFor` (total.mjs), the cap parsing and cross-check (rubric.mjs) and the grouped own-shape check (answer.mjs). Add tests: the cap applies with every instance on V22; it doesn't with one instance elsewhere, or for a guard the diff fires.
4. **Acceptance:**
   - our built `rubric.json` is JSON-equal to the team's;
   - our scorer gives the same totals as theirs on our 14 runs' answers, and the totals match [rev12_projection.py](rev12_projection.py) (49.6% mean);
   - the harness tests pass.
5. **The floor on revision 12:** expected 0%, with the four contract guards firing (−21). Revision 12 doesn't change them.

**Step 2: revision 13** (D, E, F, G; H if the check in §4 finds more facts):
- rebuild, lint and regenerate `judge_call_examples.md`. No rescore is needed: the 19 runs' verdicts stay valid, since none of them fires a case that changes;
- push the team snapshot, and send the team the diff for `kombai-harbor-tasks`.

Nothing goes to the lab from this (The owner, 2026-11-23: nothing more until they react to what was shared).

**One owner for rubric edits.** Revision 12 was made outside our build during the freeze, which is why it needs porting. Agree with the team that rubric changes go through `task/tests/*.md` and the build here, and that the Harbor package copies from it.

## 7. What changes in the numbers already shared

- **The lab's figures hold:** 57 rubric items (37 checks, 18 guards, 2 gates) and Harbor's 36.6% mean on revision 12. Revision 13 changes no weight, and no run fires F's case.
- **Our pilot level on revision 12:** 49.6% on 14 Opus xhigh runs (49.0% on the 6 judged on revision 11), with the same QC 9 and QC 10 figures as before.
- **The gap between the two harnesses stays about 13 points** on revision 12 (49.6% against 36.6%). It's the agent setup question in the pending list, not a rubric one.
