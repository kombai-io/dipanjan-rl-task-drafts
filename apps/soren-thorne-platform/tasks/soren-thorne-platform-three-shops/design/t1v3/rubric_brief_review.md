# Review of the rubric and brief (`task/`), 2026-11-22

**What this reviews:** `task/instruction.md` (the brief) and `task/tests/` (`rubric.md`, `rubric.json`, `scoring.md`, `capture.md`), revision 3. Two lenses, at the owner's request:
- first principles of rubric design;
- precedent in the four LLM-judged benchmarks we studied (`context/llm-judge-benches/`: DOE, sukuna, PaperBench, ProfBench).

Each structure is checked for whether one of them does the same thing. Citations below are to those write-ups and their raw files.

Written by the session that built the base and reviewed design.md.

**Decision (The owner, 2026-11-22):** "please iteratively work with the other threads to fix these issues". All eight flags were sent to the rubric thread (now "Task 1 redesign: rubric & judge prompt") with these recommendations:
- one check per judge call;
- one rule for multi-clock checks (clock clusters);
- points-weighted clusters, with copy members at 1;
- F0.5 for set checks;
- the scripting tags;
- K-3 at 5;
- the K-2 wording;
- the cash reason.

The main thread was told about the change to D5 and H3-lite. Review rounds follow below as revisions come back.

**Update:** the owner said the scripted share is fine, so flag 5 is dropped. No new S tags, and existing tags are adjusted only if other changes shift the balance on their own.

**Update, flag 1 (The owner, 2026-11-22):** the rubric's default stays one check per call, for 2.5b, training and any reported number.
- **The screen** (2.1–2.5a) judges in the 12-group split, with a JSON verdict block per check and the guard call kept separate.
- **It switches to per-check** if, in 2.3, any of these happens:
  - the rejudge spread is over 5 points;
  - more than about 10% of checks flip;
  - a group flips together;
  - The owner disagrees with more than about 10% of verdicts.
- **Reported numbers** get a per-check rejudge of the same runs first.

Both threads were told.

## Round 2 (2026-11-22): revision 4. Passes; review closed

**Verified:**
- The lint passes: 76 checks, 13 guards, 2 gates, 89 items, and 233 points (122 standalone + 111 from 18 clusters, 48 members). Every check reads one clock. Each cluster is worth its largest member. The 12 groups cover all 76 checks.

| Flag | What revision 4 does | Assessment |
|---|---|---|
| 1 Judge calls | scoring.md §7: per-check is the default and every reported score comes from it. Grouped mode (12 groups, a JSON block per check) is for quick runs, stops on the four triggers, and is rejudged per check before any score is reported. The 4-group split is gone; the guard call stays separate. | ✅ Matches the owner's plan, and the shipped text names no steps or people |
| 2 Multi-clock rule | The owner's alternative: clock clusters where the answer changes by clock (K-1 ×3, F-3, R-2, R-3, M-2); structural checks judged once, at A (S6-1, K-4, K-fit, F-1, F-2, FT-1, R-1, M-3). "Every state" is gone, and the lint enforces one clock per check. The item target is raised to 90 (his call). | ✅ One rule now. It matches the precedents: sibling checks where cases differ (sukuna, ProfBench, PaperBench), and a single state where they don't (DOE). Hard-coding for one reservation or cart is still caught by the clock clusters on the same surfaces (R-2, R-3, M-2, F-3, K-1, K-2). |
| 3 Cluster weights | Members carry their own points: 5 for design surfaces, 1 for copy (H-fit, HP-fit, BAR-fit, HP-cash, H-ready, HP-ready). The share is points-weighted, as in DOE. | ✅ The three fitting-room copy fixes now carry 3/18 of that cluster, under 1 point together |
| 4 Set checks | 1 on an exact match, otherwise F0.5 = 1.25PR ÷ (0.25P + R). The spray rule zeroes the check, noted as a departure from DOE's task-level zero. | ✅ The formula is right |
| 5 Scripting | Dropped, per the owner. The 9 S tags stand. | ✅ |
| 6 K-3 | 5 points | ✅ |
| 7 K-2 wording | "Gives that day, or those days, and no other". K-2-C2A names "One trip: today 4–6pm", with no other day, as a pass. | ✅ |
| 8 Cash | The standard is kept, and K-cash and F-cash now say why silence isn't enough (the cart and the confirmation are where the trip is planned). | ✅ |

**No new issues found:** no stale totals (scoring.md says 233 and ÷ 76), no "every state" left, and no 4-group references. The critical tier is K-4, F-1, M-3 and R-1, each at A.

**Next:** step 1.6, the judge prompt, using the per-check and grouped modes as scoring.md §7 defines them.

## Round 1 verdict

**The brief is ready.** No changes.

**The rubric is strong in content.** Every fact I spot-checked matches `facts.json`: the cart windows and conclusions at every clock, the reservations, the 14 other-shop pieces at A, and the message ready times. The lint passes: 67 checks, 13 guards, 2 gates, 238 points. The notes are in DOE's form (facts inline, met / not met / why, source cited).

Most of its structure has direct precedent. **Four mechanisms don't, or depart from the one precedent that exists.** Flags 1–4 are about those. Flags 5–8 are smaller content points.

## Precedent check

| Mechanism in our rubric | Precedent | Verdict |
|---|---|---|
| Binary checks, weights 10 / 5 / 1 by consequence | DOE (10/5/1); sukuna (1/3/5); ProfBench (4/3/2/1) | ✅ |
| Score = (earned − penalties) ÷ possible, floored at 0 | DOE, sukuna | ✅ |
| Guards phrased as the error, subtracting their weight | sukuna (DOE phrases penalties as the good outcome) | ✅ |
| Red line zeroes the score for writes to the data and API | DOE's tampering gate (× 0); sukuna zeroes the scripted half | ✅ |
| Strict pass on a critical tier, reported beside the score | DOE (`reward` = 1 only if every critical passes) | ✅ |
| Fact clusters worth their largest member, earning a share of members passed | DOE (GRADING.md: a cluster is worth its largest member, earned by the **points-weighted** share) | ✅ in principle; see flag 3 |
| Splitting a multi-case criterion into sibling checks | sukuna (one check per pallet), ProfBench (one per competitor), PaperBench (sibling leaves) | ✅ for the clock clusters |
| All-or-nothing across cases | DOE's judged `judge_each` (passes only if every item is met) | ✅, but see flag 2 |
| Set checks with an F-score and a spray rule | DOE: exact match passes, otherwise **F0.5**; spraying is a gate that zeroes the **task** | ⚠️ flag 4 |
| Error carried forward | DOE | ✅ |
| Answer facts given to the judge (fact sheet) | DOE (answer-key fact sheet), sukuna (reference), PaperBench (judge-only addendum) | ✅ (the fact sheets come in step 1.6) |
| Admission test ("would a senior designer send it back without it?") | DOE (RUBRIC_GUIDE) | ✅, used in flag 6 |
| Preconditions ("Only when…") so doing nothing earns nothing | sukuna's `ledger.py` stops penalties earning credit on an empty note; DOE's do-nothing agents score about 0 by design | ✅ in spirit |
| A failed judge or capture makes the run invalid, never 0 | DOE ("never train on them as zeros") | ✅ |
| **Several checks in one judge call** (4-group screen: 12–22 per call; 12-group: 2–10) | **None.** One criterion per call is universal in all four. No bench shows the judge more than one criterion at a time; PaperBench's subtree option is off by default. | ❌ flag 1 |
| Scripted share: 9 S-tagged checks (13%), and none scripted in the screen | DOE 36–71% scripted; sukuna 65–75% of items | ⚠️ flag 5 |
| One judge family | DOE uses two families, and both must vote met | Known gap, parked as P6 |

## Flags

### 1. Several checks per judge call has no precedent (the biggest gap)

- **What the rubric does:** the screen judges 67 checks in 4 calls of 12–22 checks each (scoring.md §7.2). The full trial uses 12 calls of 2–10.
- **What the benchmarks do:** all four judge one criterion per call. DOE gives the judge the deliverable, the fact sheet and a single criterion, never the rubric or the instruction.
- **Why it matters (first principles):**
  - A judge holding many checks lets verdicts leak between them.
  - It forms an overall impression that softens or hardens borderline calls.
  - The rejudge spread (the screen gate's ≤5 points) is where that shows. DOE's design exists to avoid exactly this.
- **Status:** this follows D5 and the approved "screen first" speed choice, so it's the owner's call to reopen, not mine.
- **Recommendation:** one check per call, with the view's pictures placed first so they're cached across calls. DOE does this to keep cost down. That's about 67 calls plus the guard call per judging, run in parallel.
  - **Est.:** a few times the tokens of the 4-group split, but most of it cached image reads.
  - **If speed must win for the screen:** keep the groups, but have each check answered in its own JSON block, with elements and verdict, and treat the screen's rejudge as the test of whether grouping is safe.

### 2. Two rules for multi-clock checks, where the notes say one was chosen

- **What the rubric does:**
  - The 10-point checks and L-5 are split into one check per clock, in a cluster (P-5, K-2 ×3, M-1, L-5).
  - 15 other checks (62 points) must be right at every listed clock or they score 0 (S6-1, K-1 ×3, K-4, K-fit, F-1, F-2, F-3, FT-1, R-1–R-3, M-2, M-3).
- **What the notes record:** when L-5 was split, rubric_notes.md says "The owner chose one rule for every multi-clock check". Yet both rules remain.
- **Precedent:** splitting cases into sibling checks is the norm in three of the four (sukuna, ProfBench, PaperBench). All-or-nothing has DOE's judged `judge_each` behind it. So either rule is defensible, but one rubric mixing both for the same kind of case (one decision at several clocks) has no precedent, and it's harder to explain to a buyer.
- **Recommendation:** confirm the intent. If it's one rule, convert the 15 to per-clock members of a cluster at their current weight. Hard-coding for one clock still earns only that clock's share, and the special "every state" rule leaves the judge and the scorer.

### 3. Cluster members weigh the same; DOE weights them by points

- **What the rubric does:** a cluster earns its worth × the plain average of its members.
- **Precedent:** DOE gives each member its own points and uses the points-weighted share.
- **Why it matters:** the fitting-room cluster mixes design-surface members (P-fit, K-fit, M-fit) with copy-only members (H-fit, HP-fit, BAR-fit) at equal weight. So half the cluster's 5 points can be earned by copy fixes, against the recorded rule that copy fixes are a 1-point floor. The cash cluster has the same mix (HP-cash is copy).
- **Recommendation:** DOE's form.
  - Members carry 5 (product, cart, confirmation, lookup, messages) or 1 (copy), and the share is points-weighted.
  - The cluster's worth stays its largest member.
  - No other change.

### 4. Set checks use F1 and zero only the check; DOE uses F0.5 and zeroes the task

- **What the rubric does:** L-5A and L-5C score F1 (2PR ÷ (P + R)), and a sprayed list zeroes that check.
- **What DOE does:**
  - exact match passes; otherwise F0.5, which weights precision over recall;
  - spraying is a gate that zeroes the whole task.
- **Why F0.5 fits here too:** an extra is the costly error. A card offering S at a shop that doesn't have it is a wasted trip, and that's exactly the stale-export failure L-5C exists to catch.
- **Recommendation:**
  - Switch to F0.5, with an exact match scoring 1, to match the precedent.
  - Keep the spray rule at the check level. A whole-task zero for one listing would be out of proportion for training, so note it as a deliberate departure.

### 5. The scripted share is below every precedent

- **Today:** 9 checks are S-tagged (13%), and in the screen every check is judged.
- **Precedent:** DOE scripts 36–71% of criteria, sukuna about two-thirds of its items. The parked plan (2.5b) already scripts the S-tagged checks.
- **First principles:** scripts don't flip.
- **Recommendation:** when 2.5b's scripts are written, also script the checks whose answer is a string in saved text:
  - F-2, M-3 and R-1 (addresses or shop names per part);
  - M-1 (count of ready texts);
  - M-2 (send times);
  - K-4.

  That takes the share to roughly 25%. Nothing needed now.

### 6. K-3 at 10 points on one offer at one clock (judgement call)

- **The weight:** K-3 is 4.2% of the task, the same as C3's whole three-clock conclusion cluster.
- **Admission test:** it's grounded (Fort Greene has the cardigan, and the switch saves a trip), and it passes DOE's admission test.
- **The risk:** if no run offers it, QC 10 needs any check still unearned after the top-up to be worth 1 point.
- **Recommendation:** consider 5. Leave it at 10 if you see the switch as a core design decision. T2 found it separated runs.

### 7. K-2's "today only" wording may make the judge flip

- **What K-2-C2A says:** "one trip, today only… 'Both ready today' without saying today is the only day doesn't count." The same applies to C4A ("Sunday only") and C4C ("Tuesday only").
- **The ambiguity:** a cart that says "One trip: today 4–6pm" and offers no other day is a conclusion with a single window. As written, a judge may read it either way.
- **Recommendation:** add one line to the shared K-2 rule:
  - met when the cart's one-trip conclusion gives that day and no other;
  - not met when it states readiness without a conclusion ("both ready today"), or implies another day.

### 8. Silence about cash counts on some surfaces and fails on others

- **What the rubric does:**
  - P-cash, R-cash, M-cash and HP-cash pass when payment isn't mentioned.
  - K-cash and F-cash need the Greenpoint part to say "no cash".
- **Assessment:** that's defensible (the cart and the confirmation are where the trip is planned), but the notes don't say why.
- **Recommendation:** add the reason to K-cash's note so the grounding review sees it, or align the two standards.

## Fine as it is

- **The brief:** outcome, stakes, inference, sources, business rules and limits. It never lists a scored item, and names only the selector, which needs building, as T1 did. No test cues.
- **The "Only when" lines** on the listing checks keep the untouched base from earning absence-type checks. The floor stays near 0.
- **The guards' "doesn't fire" and "no double charge" lines,** and the G-pdp-unaffected exception for the size guide's fitting-room line.
- **The critical tier** (K-4, F-1, M-3, R-1) with a strict pass, as in DOE. In step 1.6, also adopt DOE's re-ask: a critical not_met is asked once more before it stands.
- **The broken-page and failed-capture rules,** and G1 checked from the capture log rather than by the judge.
- **The HP-ret check,** which grades the returns fix both ways.
