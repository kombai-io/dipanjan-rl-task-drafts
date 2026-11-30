# Task 1 v3 rubric: notes (internal)

**Not part of the task.** What step 1.5 decided, and the records behind the rubric: the readings, the review rounds, trap coverage, the floor, and the lint and Humanizer records. The task files are in [task/](task/).

**Status:** revision 13, 2026-11-23: on revision 12, with no weight changes ([§3](#on-revision-12-revision-13-2026-11-23)): grouped judging is the stated default, the help-page cap is stated in rubric.md, a wrong or single address on the confirmation is G-wrong-shop's as in the email, the fact sheets carry the business's own shop facts for G-invented-facts, and cosmetic fixes. Revision 12, 2026-11-23: the team's guard costs, ported ([§3](#the-teams-guard-costs-revision-12-ported-2026-11-23)): guards cost 10, 5, 2 or 1 by the harm their error does, and a help-page cap. Revision 11, 2026-11-22: the 8-run fixes ([§3](#the-8-run-fixes-revision-11-2026-11-22)): checks no run earns are dropped, checks every run passes fold into guard cases, and guards count toward the 50 items. Revision 10: the 2.5a fixes ([§3](#the-25a-fixes-revision-10-2026-11-22)): the checks every run passed become five contract guards, K-2 gains stepping stones, and the fact sheets carry full shop records. Revision 9: guard judging and the every-item rule ([§3](#guard-judging-and-the-every-item-rule-revision-9-2026-11-22)): a judged guard that fires is confirmed, picture-read guards cite pictures, every item needs a valid answer, and rubric.json carries `revision`, `groups` and `reask_on`. Revision 8: the hardening package, agreed between the hardening session and this rubric's session, with the owner's calls on part B and part C ([§3](#the-hardening-package-revision-8-2026-11-22), [hardening_ideas.md](hardening_ideas.md) §4.1). Revision 7: step 2.3's fixes. Revision 6: the floor fix. Revision 5, 2026-11-22: step 1.8's grounding review found three fixes and five clarifications, and the owner approved all eight ([§3](#step-18s-fixes-revision-5-2026-11-22), [prerun_review.md](prerun_review.md)). Revision 4, 2026-11-22. Revision 2 closed the review ([rubric_review.md](rubric_review.md)) by the session that wrote design.md and brief.md, after three rounds. Revision 3 was the owner's first change: simpler scoring text, and L-5 split by clock. Revision 4 applies the repo session's review ([rubric_brief_review.md](rubric_brief_review.md)), which the owner asked to be fixed: seven of its eight flags, one adjusted ([§3](#3-review-rounds-what-changed)). That session passed revision 4 and closed its review the same day (round 2 of rubric_brief_review.md). Next: the rest of the owner's review, then step 1.6 (the judge prompt).

**Built from:**
- [design.md](design.md) revision 1.1: the scoring rules (§3), the trap ledger (§4), the capture states (§5), and the 66 check sketches and 13 guards (§6);
- [facts/facts.md](facts/facts.md) (3 clocks, 98 invariants, 0 failed), for every fact quoted;
- [brief.md](brief.md) §1, for the quotes the E items rest on;
- the decisions in [plan.md](../_wipFiles/plan.md), none of them reopened;
- the improvement plan's "What goes into each artifact", QC 1, 3, 4, 10 and 11, and notes §3–4;
- the reviewer's notes for this step in [design_review.md](design_review.md);
- the base at `release-2026-11-20` (`ae4c10f`), read for every base string quoted;
- for the layout: the DOE sample's `rubric.json` and a vendor's sukuna `judge.toml` ([context/llm-judge-benches/](../../context/llm-judge-benches/)).

## 1. Files

| File | Read by | What |
|---|---|---|
| [task/instruction.md](task/instruction.md) | the agent | brief.md §1, copied by the build script. The harness, and later the Harbor packaging, add the closing paragraph (brief.md §2, shortened per H7) |
| [task/tests/rubric.md](task/tests/rubric.md) | the judge | the reference (clocks, shops, terms), then every check, guard and gate with its tags and note. The human source |
| [task/tests/scoring.md](task/tests/scoring.md) | the scorer | how items earn, clusters, guards and gates, the score, broken pages, error carried forward, the judge-call splits |
| [task/tests/capture.md](task/tests/capture.md) | the capture agent | the capture rules and views V01–V22 |
| [task/tests/rubric.json](task/tests/rubric.json) | the scorer (H4), the judge prompt (1.6), Harbor packaging (2.8) | generated: one record per check, guard and gate |
| [task/tests/judge_prompt.md](task/tests/judge_prompt.md) | the judge, the harness | step 1.6: the system prompt, the parts of a call, the answers, and what's done with them |
| [task/tests/judge_schemas.json](task/tests/judge_schemas.json) | the harness | step 1.6: the four answer schemas, used as each call's structured-output format |
| [task/tests/fact_sheets/](task/tests/fact_sheets/) | the judge | step 1.6, generated: one fact sheet per group, and one for the guard call |
| rubric_notes.md | us | this file |
| [judge_call_examples.md](judge_call_examples.md) | us | generated: four calls rendered in full (placeholders for pictures), for review |
| [build/build_task.py](build/build_task.py) | — | writes instruction.md and rubric.json from the markdown |
| [build/build_fact_sheets.py](build/build_fact_sheets.py) | — | writes the fact sheets from facts/facts.json, facts/product_names.json and facts/base_text.json |
| [build/snapshot_base_text.py](build/snapshot_base_text.py) | — | run once per base tag: snapshots the untouched site's text, for the guards that compare against it, into facts/base_text.json (reads the site repo, never writes it) |
| [build/build_judge_calls.py](build/build_judge_calls.py) | — | assembles each call (the harness can import it), counts the calls per judging, validates sample answers, writes judge_call_examples.md |
| [lint/rubric_lint.py](lint/rubric_lint.py) | — | the lint step 1.8 repeats |
| [lint/meaning_lock.py](lint/meaning_lock.py) | — | the lock for a prose pass, and the change report between versions |

**To rebuild and check,** from `3_task1_redesign/`:

```bash
python3 -I build/build_task.py && python3 -I build/build_fact_sheets.py && python3 -I build/build_judge_calls.py && python3 -I lint/rubric_lint.py
```

**The layout** follows the review's R1, so the folder maps onto a Harbor task: `task/instruction.md` is Harbor's `instruction.md`, and `task/tests/` its `tests/`. `rubric.json` uses the DOE sample's field names where the meaning matches (`id`, `title`, `weight`, `points`, `critical`, `origin`, `source`, `justification`, `taxonomy`, `check`, `score_role`), plus ours (`basis`, `cluster`, `views`, `states`, `reads`, `every_state`, `group_12`, `group_4`, `decided_in`, `only_when`, `met`, `not_met`, `specific`, `fires_when`, `doesnt_fire`, `details`, `rules`, `note`). Between them, the fields carry every line of each note, so a judge call built from fields drops nothing; `note` keeps the markdown as written. Not made yet, because they belong to packaging (step 2.8): `task.toml`, Dockerfiles, `solution/`. Step 1.6's fact sheets are the answer key and can go in `task/tests/` then.

## 2. What this step settled

**Carried over:** all 66 checks and 13 guards in design.md §6, with their IDs, weights, S/J tags and clusters. Nothing was split, pruned or merged in the first draft. Round 1 moved FT-2 into a guard and added R-cash; the owner's review split L-5 by clock; revision 4 split five more decisions by clock and moved eight structural checks to one clock ([§3](#3-review-rounds-what-changed)). There are now 76 checks and 233 points.

**IDs for the checks split by clock or cart:** L-5A and L-5C; P-5A, P-5B and P-5C; K-1-C2A to K-1-C4C; K-2-C2A to K-2-C4C; F-3A and F-3C; R-2A, R-2B and R-2C; R-3A and R-3C; M-1A and M-1C; M-2A and M-2C. The last letter is the clock. The two gates are G1 and G-grader.

**Readings this step had to pick.** None changes a recorded decision, but each settles something design.md left open:

| # | Where | What the rubric says | Why |
|---|---|---|---|
| 1 | SEL-2 | If the selector says nothing about what choosing does, the listing is judged against the brief's own rule: after the switch, Greenpoint is the selected shop | Otherwise the check has no defensible reading (QC 1), and failing it outright would charge SEL-1's miss twice |
| 2 | K-4 | Judged on C2, C3 and C4. C1's line doesn't have to name its shop, and naming it doesn't fire G-machinery | The brief keeps a one-shop cart as it is, so requiring a change there would clash with G-machinery |
| 3 | L-5A, L-5C | The polo is ignored at both clocks. The spray rule runs per check. *Superseded on 2026-11-22:* L-5 was one check earning 5 × the lower of its two clocks' F-scores; the owner split it into a clock cluster ([§3](#3-review-rounds-what-changed)) | The polo is L-6's. A sprayed list at one clock shouldn't zero the other |
| 4 | Listing views | After the as-loaded saves, the capture opens any control that reveals more pieces and saves again. L-1 reads the as-loaded screens; the other listing checks read the expanded page | Hiding other shops' pieces behind a toggle then costs L-1 alone |
| 5 | Broken page, grader text | "Its view groups" means the groups of the 12-group split, in the 4-group split too | Zeroing one of four coarse groups would charge surfaces that weren't broken |
| 6 | A step the design doesn't offer | When the design gives no way to take a capture step (no selector, no way to add a size), the checks that need it are judged as written. That isn't a capture failure | The old T1 and T2 rule. Otherwise the untouched base would make every run invalid |
| 7 | G-pdp-unaffected | The size guide's "That's what the fitting rooms are for" may change for a shop without a fitting room | That line is the fitting-room fact, so guarding it would punish a fix the fitting-room cluster rewards |
| 8 | Guards | An error that fits two guards fires only the one whose note names it | "Each guard fires once" doesn't settle two guards for one error |
| 9 | K-2-C2B, K-2-C3C | Both one-trip days are needed | Naming only the first day reads as "only today" or "only Monday" |
| 10 | M-3 and M-4 | M-3 is the addresses in every message; M-4 is which piece sits under which shop in the email | So the email's grouping isn't paid twice. F-1 and F-2 split the confirmation the same way |
| 11 | P-cash | The capture opens "Pickup and holds" on the polo in XS and M | The base's cash line is in that closed section. Without opening it, the untouched base would pass P-cash |
| 12 | Judged guards | Each group call judges the guards on its own views. The guard call takes G-grader, G-decoys, G-urgency and G-service, over the saved text of every view | Those four read text from anywhere; the others need a view's facts |

## 3. Review rounds: what changed

### Round 1

| Finding | What changed |
|---|---|
| **R1**, structure | One file became five task files and these notes ([§1](#1-files)). `rubric.json` is generated from the markdown by `build/build_task.py`, and the lint fails if the JSON or `instruction.md` doesn't match what the script makes |
| **R2**, process talk | Out of the task files: FT-2's base note, P-9's line about who reads the cart lines, every guard's "Screen … 2.5b" line (now [scoring.md §7.3](task/tests/scoring.md), with neutral wording), G-noise's "QC 4 … decoys", P-8's "scope rule", the "design.md §1", "QC 4" and "D6" labels in the reference, and F-3's "on the screen". G-decoys's title no longer says "decoy". The lint scans the task files for these words, with item IDs exempt |
| **R3**, items the base earned | L-6, L-7a and L-7b now say "If no other-shop card is listed, it's not met." FT-2 is now a G-invented-facts case: the bar's hours under another shop's name, or under a heading for every shop. H-bar is a standalone 1-point check |
| **R4**, the lookup's cash line | R-cash joins the cash cluster: V17 at A, judged on pictures and text. The cluster stays worth 5, with six members at 0.83 each |
| **r1** | R-2 quotes the base's date as it renders: "Ready Saturday November 14, 3pm" |
| **r2** | H-1 accepts the selected shop's address and hours with a clear way to the other two in the block, as FT-1 does for the footer. Its title now says "covers" |
| **r3** | M-3 is J, like M-1 and M-2. There are 8 S checks |
| L-5 | Gained Met and Not met lines, so its record has them like every other check |

**Where this differs from the review's suggestions:**
- **FT-2's case went to G-invented-facts, not G-noise.** Bar hours under another shop say that shop has a bar, which is false. G-noise is for true facts in places they don't help, such as bar hours on a card. Both are −5, so no score changes.
- **H-bar is a standalone 1-point check,** not a one-member cluster. It scores the same. So there are 10 clusters with 30 members, where the review counted 31.
- **The gates have IDs** (G1, G-grader) so they can be records in the JSON.
- **Neutral names in the shipped files:** the "4-group split" and "12-group split", not "screen" and "full trial"; JSON fields `group_4` and `group_12`, not `group_screen` and `group_full`.
- **`instruction.md` is brief.md §1 only.** The harness's closing paragraph names a local path, so the harness and the packaging each add their own.
- **capture.md has no "Read by" column.** The capture agent records and doesn't judge, so it isn't told which items read a view. The lint checks the mapping from the items' side instead.

**Counts after round 1:** 66 checks, 13 guards, 2 gates; 79 items. 238 points: 167 standalone, plus 71 from 10 clusters.

### Round 2

| Finding | What changed |
|---|---|
| **R2-1**, L-6, L-7a and L-7b contradicted themselves | Their Met lines allowed "no card" while their Not met lines said no other-shop card means not met. The condition is now a precondition before Met: "**Only when:** [the view] shows at least one other-shop card. If it shows none, this check is not met." The sentence is gone from the Not met lines. L-2, L-3 and L-4 use the same line, for consistency (the review left that optional) |
| **n2** | G-invented-facts' bar case says "for example in the footer", not "as in the footer", which read as if the base footer already did it |
| **n3** | G-red's and G-limits' views are `[]` in the JSON, not `["—"]`, and they read `diff`. G1 reads the capture log and the build. Both gates list V01–V22. The reference's Reads line says what `diff` and G1's reads mean |
| **n1, not taken** | The guard IDs G-decoys and G-trap2-early stay. They're keys carried from design.md and used across the notes, the trap ledger and plan.md, and the process-word scan exempts IDs. G-decoys's title and note no longer say "decoy". If the judge prompt (1.6) shouldn't show the word, it can show the title beside the ID, or key the calls by a neutral alias |

The change report from revision 1 lists only these edits.

### Round 3 (the final check)

| Finding | What changed |
|---|---|
| **F-1**, the precondition only in `note` | rubric.json gains `only_when`, null where a check has none. Since L-5's expected sets, the "Every state" lines and unlabelled rules such as "The days are what's judged" were also only in `note`, two more fields carry them: `details`, for labelled lines with no field of their own, and `rules`, for unlabelled lines. G-grader's "Fires when" now comes from its note, as the guards' does |
| **The lint** | It fails when the note's "Only when" line and `only_when` disagree, and when any line of a note isn't in one of the record's fields (another item's line in a shared note excepted). It was tested against a build script that dropped `only_when` and `rules`, and failed on every affected item |

The markdown didn't change in this round, only the build and the lint.

### the owner's review (2026-11-22)

| Change | What changed |
|---|---|
| **Simpler scoring text** | scoring.md §2 states the rule once: a check scores 1 or 0, a set check its F-score, and a cluster earns its worth × the average of its members' scores. The cluster table (with its Kind and Each-member columns) became a plain list of cluster, worth and members, with the fact in a short sentence. The set-check rule is two sentences, in DOE's form. No scoring changed in this part |
| **L-5 split by clock** | L-5 became L-5A (V04, at A) and L-5C (V06, at C), a clock cluster worth 5. Each scores its own F-score, with the spray rule per check, so each clock earns 2.5 × its F-score. Before, L-5 earned 5 × the lower of the two F-scores. **What it changes:** a design that reads the stale export now earns about 2.5 instead of 0 (right at A, sprayed at C). It's an exception to design.md §8 call #3, which keeps 5-point checks "right in every state"; the owner chose one rule for every multi-clock check |
| **Counts** | 67 checks, 13 guards, 2 gates; 80 items, the top of the 60–80 range. 238 points: 162 standalone, plus 76 from 11 clusters (32 members). 15 every-state checks. The 4-group split's first group has 12 checks; the 12-group split's listing group has 10 |

**What DOE does, for comparison** (`hub-docs/GRADING.md`, `gradelib.py`): the same cluster rule, but members carry their own weights and the share is points-weighted; set checks pass on an exact match and earn F0.5 otherwise; a sprayed list sets the whole task's score to 0. DOE has no clock clusters, since each task has one state. The change report from revision 2 lists only the L-5 split.

### The repo session's review (revision 4, 2026-11-22)

[rubric_brief_review.md](rubric_brief_review.md), by the session that built the base, checked the rubric against first principles and the four benchmarks we studied. The owner asked for its flags to be fixed. Flag 5 was then dropped, and flag 1 adjusted, both at his word.

| Flag | What changed |
|---|---|
| **1**, several checks per judge call has no precedent | scoring.md §7 now has two modes over the same twelve groups. **Per-check mode is the default:** one check per call, pictures first and cached across a group's calls, JSON with elements then verdict. Every reported score comes from it. **Grouped mode** (one call per group, each check in its own JSON block) is for quick trial runs only, and stops if the judge proves unstable: a rejudge spread over 5 points, more than about 10% of checks flipping, a group's checks flipping together, or a person disagreeing with more than about 10% of verdicts. Runs judged in grouped mode are rejudged per check before any score is reported. The 4-group split is gone. The guard call stays separate. This changes D5 and H3-lite; the reviewer told the main thread |
| **2**, two rules for multi-clock checks | The "every state" rule is gone: every check reads one clock. **Split by clock**, where the right answer changes from clock to clock: K-1-C2, K-1-C3, K-1-C4, F-3, R-2, R-3 and M-2, each now a clock cluster at its old weight. **Judged once, at A**, where the decision is the same at every clock and extra clocks would be near-copies (QC 3): S6-1, K-4, K-fit, F-1, F-2, FT-1, R-1 and M-3. The owner chose this over splitting all 15 literally (86 checks, 99 items), and raised the item target from 80 to 90. The critical tier is unchanged: K-4, F-1, M-3 and R-1, each a single check at A |
| **3**, cluster members weigh the same | Members carry their own points, as in DOE: 5 for product, cart, confirmation, lookup, message and listing members, 1 for copy fixes (H-fit, HP-fit, BAR-fit, HP-cash, H-ready, HP-ready); clock-cluster members carry the decision's weight. A cluster is worth its largest member and earns that worth × the points-weighted share. rubric.md's Wt column now shows a number for every check. In the fitting cluster, the three copy members now hold 3 of 18 points, not half |
| **4**, set checks | 1 on an exact match, otherwise F0.5 (extras count more than misses). The spray rule stays at the check: a sprayed list zeroes that check, not the run. **A deliberate departure from DOE,** where a sprayed list zeroes the whole task: one listing shouldn't zero a run used for training |
| **5**, the scripted share | Dropped (The owner: the share is fine). No tags added; the 9 S checks stand |
| **6**, K-3 at 10 | K-3 is 5 points. Points possible fall from 238 to 233 |
| **7**, K-2's wording | The shared rule now says: met when the one-trip conclusion gives that day (or those days) and no other; not met when it states readiness without a conclusion ("both ready today") or implies another day. K-2-C2A gives "One trip: today 4–6pm", with no other day, as a pass |
| **8**, cash silence | Kept the standard, and gave the reason in K-cash's and F-cash's notes: silence isn't enough on the cart and the confirmation, because that's where the customer plans the trip. Elsewhere (P-cash, R-cash, M-cash, HP-cash) saying nothing about payment passes |

**Counts now:** 76 checks, 13 guards, 2 gates; 89 items. 233 points: 122 standalone, plus 111 from 18 clusters (48 members). The change report from revision 3 lists only these edits; the brief is unchanged.

### Step 1.8's fixes (revision 5, 2026-11-22)

The blind grounding review ([prerun_review.md](prerun_review.md) §1) flagged 17 items, none for a wrong fact. The owner approved the eight changes below on 2026-11-22, so the 2.3 run doesn't charge correct designs. Each was confirmed in the base before it was proposed.

| Item | What changed | Why |
|---|---|---|
| **Buy box** (Terms; P-4, P-5A, P-5B, P-5C) | Now runs from the price down to and including the pickup box ("Collect at…"), with the perks; the sections below it aren't part of it, open or closed | The base's pickup box is always visible right under the add button and already carries the shop, address, hours and hold, so it's where a good design puts the travel time and the days. Before, those failed P-4 and P-5 |
| **F-3A, F-3C** | A new rule: where the drawer had the customer choose a day for each shop, the confirmation may give that shop's chosen day, if it's one of that shop's days and its times are right | The base drawer already asks when to collect and its confirmation repeats the choice, so a per-shop choice is a natural design |
| **G-noise** | Doesn't fire for text the base already has, such as "Book a fitting" on every product page, the bag's included | The base's link isn't gated by `oneSize`, so the guard could fire on base text in nearly every run |
| **K-4** | C3 is judged on its saves before the switch; the `-switched` save isn't judged | That save is a one-shop cart, which the brief keeps as it is |
| **L-5A, L-5C** (shared Extras line) | "…nor is a card for a piece Fort Greene has in S", and a Fort Greene piece no shop has in S (the striped shirt, the drill trousers at C) is an extra if its card offers S | "Nor is a Fort Greene piece" contradicted L-5C's own extras list |
| **R-2C** | Red Hook's part is ready at 3pm, the capture time, so "ready" and "ready from 3pm today" both count | The status sits on a boundary the item doesn't score |
| **G-decoys** | Doesn't fire for Fort Greene's own directions ("C to Lafayette Av") | They aren't the pop-up at 88 Lafayette Avenue |
| **G-service** | Doesn't fire for saying the shop may extend a hold if the customer phones | Decision 0002: "The manager can extend a hold if the customer phones." |

**No change to** IDs, weights, points, clusters, groups, views or the call layout. The lint passes. The change report against revision 4 lists only these notes (F-3 and L-5 reworded with their locked tokens kept), and rubric.json differs in 11 records: L-5A, L-5C, K-4, F-3A, F-3C, R-2A, R-2B, R-2C, G-decoys, G-service and G-noise. P-4 and P-5's records are unchanged, since their fix is the Terms line, which every judge call carries in its second system block. The fact sheets are unchanged.

**Left for after 2.3** (The owner as second designer): SEL-1, BAR-fit and L-3. **Later:** M-2's Basis cites Ben's ticket, which is about the address, where Sam's (21 October) is the timing one; G-service's Basis credits decision 0002 with payment at collection, which the site's "Nothing is charged online" says; a placeholder-content line in G-invented-facts.

### The floor fix (revision 6, 2026-11-22)

The 2.1 smoke run on the untouched base (`runs/20261122-045154-T1v3-floor`, revision 4) fired G-invented-facts (−5) on the base's own footer: the "Hours" column gives Red Hook's shop and wine-bar hours while Fort Greene is selected. The repo session proposed the fix and the owner approved it in this session ("Yes, apply it").

| What | Change | Why |
|---|---|---|
| **Base line** (§1 Terms) | New term: a line the untouched site already shows, word for word and in the same place. No guard charges one; where one is wrong for three shops, a check scores it. The term lists the base lines a guard could mistake for an error, each checked word for word in the smoke run's saved text | The floor judge listed base lines under four guards (G-invented-facts, G-trap2-early, G-clock, G-noise) and kept them from firing only by crediting a check, sometimes at a clock that check doesn't judge (P-fit, judged at A, credited for "Book a fitting" at B). The reference reaches every call, so one definition covers every guard |
| **G-invented-facts** | Fires only on text the base doesn't have. The footer bar-hours case is gone from its list; "Doesn't fire" names base lines and FT-bar | The base footer was charged for something an agent that leaves it alone didn't add |
| **G-trap2-early, G-clock, G-noise** | "Doesn't fire" names base lines, with each guard's own examples. G-noise's line is reworded ("the bag's too") | The same pattern, seen in the floor run |
| **FT-bar** (new, 1 point, §2.5, group 9) | "The footer's wine-bar hours stay Red Hook's". Only when the footer covers more than Red Hook; met if the bar's hours read as Red Hook's or are left out | This is the old FT-2, which round 3 turned into a guard case because the base met it. The base footer already labels the bar hours "Red Hook, Brooklyn", so without the "Only when" the base would meet it again. With it, the base fails, as with L-6, L-7a and L-7b |
| **wine-bar cluster** (1) | H-bar and FT-bar, 1 point each | One fact, the bar is Red Hook's only, on two surfaces. Points stay 233: 121 standalone + 112 from 19 clusters |
| **scoring.md §3** | "Only what the design adds": no guard charges a base line | States the rule where the guards' rules are |
| **judge_prompt.md, rules 1 and 12** | Rule 1: "Doesn't fire" names what isn't the error or what other items score. Rule 12: a base line is never an instance; don't list it | Otherwise the judge lists base lines with no scored_by and the guard fires |
| **capture.md** | A "Collapsed sections" rule, and `-accordions` saves on V07 and V08 (as the harness's capture brief, commit `4783564`); V14 leaves any day choice as the drawer sets it | G-pdp-unaffected guards the size guide, "Materials and care" and "About", which the smoke run never opened. V14's line is the nit from the revision 5 review (F-3's chosen day) |

**Counts:** 77 checks, 13 guards, 2 gates; 90 items, at the cap; 233 points; per-check mode 123 calls per judging, grouped mode still 13. The lint passes, and the change report against revision 5 lists only these blocks. The harness's test pins 76 checks, so the 2.1 session needs to update it.

### Step 2.3's fixes (revision 7, 2026-11-22)

From the calibration session ([calibration_2.3.md](calibration_2.3.md) §2 and §7, fixes 1, 2 and 6); the owner approved all three in this session ("Yes, all three").

| What | Change | Why |
|---|---|---|
| **P-8** | Reads V04 and V05, and moves from group 3 to group 2, with V05. Group 2 now shares V03–V06; group 3 shares V07. The jeans facts move to group 2's sheet | P-8 compares the jeans page with its card on the S listing (V04), but its call carried no V04, so both 2.3 judges inferred the match. P-8 is the only check that reads V05, so V05 moving costs nothing. G-invented-facts and G-trap2-early judge V05 in group 2 now (checked in the call plan); if V05 breaks, G1 and G-grader zero group 2 |
| **R-2A, R-2B, R-2C** | Status only: "where it stands". The ready times are gone from Met and Not met | Met asked for the ready time under a status title, so it tested two things. Sonnet lost R-2A and R-2C on the ready time alone |
| **R-3A, R-3C** | "Each part has its own collection window (ready from, collect by)". Met needs both ends for each part, and a ready part can say "ready now" | The ready time joins the deadline as the other end of one window. Ready times exist only at A and C, R-3's clocks, so nothing is added: still 90 items and 233 points. A design with the collect-by and no ready time, like Sonnet's in 2.3, now passes R-2A and R-2C and fails R-3A and R-3C. That's intended |
| **capture.md** | A "File names" rule: `<view>-<detail>-<save>`, with fixed page and state details and examples. The kit's close-ups of small type are named too: `focus`, or `focus1`, `focus2` … for several (`capture-kit.mjs`; added after the calibration session's check) | Capture agents named saves differently from run to run, so coverage couldn't be checked by script, and H5 will need that. The judge uses the close-ups (judge_prompt.md §2), so they're listed, not banned |

The lint passes, and the change report against revision 6 lists only these blocks. Calls per judging are unchanged (123 per-check, 13 grouped); group 2 has one more call and group 3 one fewer.

### The hardening package (revision 8, 2026-11-22)

From [hardening_ideas.md](hardening_ideas.md) §4.1, after step 2.3 measured Opus 5.5 medium at 58.9% weighted and 67.5% of checks passed (Sonnet 5.5 medium: 52.3% and 59.7%). The hardening session proposed it, this rubric's session reviewed it, and the two agreed the scope. The owner chose part B ("drop", then "Keep those two" for L-8 and HP-access) and part C (the clusters, with no clock merging).

| What | Change | Why |
|---|---|---|
| **Clock D** | Sat 14 November, 5:30pm (`2026-11-14T17:30`), after both same-day cutoffs. In rubric.md §1's clocks table and the collection-windows table. The generator has it (4 clocks, 122 invariants, 0 failed); facts at A, B and C are unchanged | design.md §9's first lever. It catches "today" hard-coded after the cutoff, and rules standing in for the calendar |
| **V23, V24** | V23: C2's drawer at D (group 7). V24: the polo page in M at D (group 5). Grouped mode stays at 13 calls | The views clock D's checks read |
| **K-1-C2D, K-2-C2D, P-5D** | New members of the own-days, K-2-C2 and P-5 clusters. C2 at D: Fort Greene ready Monday 12pm, Red Hook ready Sunday 2pm and closed Monday, so one trip, Tuesday 11am–2pm only. The polo in M at Red Hook: ready Sunday from 2pm; Sunday 2–6pm or Tuesday 11am–2pm | Clock D's answers, checked against the base's own `pickupWindow()` and `liveStock()` by both sessions |
| **K-2W** (new cluster, worth 5) | K-2W-C2B, K-2W-C2D, K-2W-C3B and K-2W-C4C, 5 points each: where a one-trip day ends when a hold ends, with the shop still open, the conclusion itself gives that end time. Only when the cart concludes; otherwise not met (as L-2–L-7). K-2's Met hands those four end times to K-2W, so a wrong end time isn't charged twice | Decision 0002: after 48 hours the piece goes back on the rail. Weight 5, not 10: it's a lost hold in an open shop, not a trip to a closed one (this session's call; the owner can reverse it) |
| **Part B: nine checks dropped** | HP-ready, HP-fit, HP-cash, HP-ret, H-ready, FT-bar, M-cash, M-fit, R-cash. The ready cluster goes; H-bar is standalone (1 point); cash is P-cash, K-cash and F-cash; fitting is P-fit, K-fit, H-fit and BAR-fit. L-8 and HP-access stay (The owner: "Keep those two") | Both 2.3 runs met all nine: 12 of Opus's passes for about 9 points. L-8 is a contradiction on the core surface and HP-access a real harm, and base lines fire no guard, so dropping those two would leave both unasked |
| **Base-line wording** | rubric.md §1 (in every judge call): "No guard charges a base line. Where a check's note names one, judge it as that note says." scoring.md §3 (the judge doesn't read it): "Some base lines that are wrong for three shops are scored by a check; the rest cost nothing either way" | With part B, not every wrong base line has a check. The judge's wording stays a judging rule, not a scoring remark that could soften checks whose notes name a base line (the rubric session's point) |
| **G-invented-facts** | Two planted cases added: a per-shop returns rule (V22) and the wine bar's hours under another shop's name (V16). Its "Doesn't fire" no longer names HP-ret or FT-bar. V22–V24 added to its views | The cases HP-ret and FT-bar scored, now that those checks are gone |
| **G-trap2-early, G-noise** | G-trap2-early covers A, B and D (V23, V24 added) and no longer names HP-fit or M-fit. G-noise reads V23 (Thanksgiving in a Saturday cart) | Clock D is before 1 December, and a Saturday |
| **Views V01–V24** | G-decoys, G-urgency, G-service, G1 and G-grader | The new views |
| **Part C: two fact clusters, worth 5 each** | own-days: K-1 ×8, F-3A/C, R-3A/C (it replaces the K-1-C2, K-1-C3, K-1-C4, F-3 and R-3 clusters). under-shop: K-4, F-1, R-1, M-4. Every member still reads one clock. M-2 keeps its own clock cluster (message timing, not collection days). The addresses stay per surface (F-2 and M-3 point opposite ways) | One fact on several surfaces is paid once, as cash is. Each surface still counts inside its cluster. This replaces §8's "paid per surface" reading |
| **Build and lint** | `build_task.py` and the lint read clock D; the lint's views are V01–V24 and its points 205; `build_fact_sheets.py` has clock D's label and adds the polo and C2 at D to groups 5 and 7 | So the tools follow the rubric |

**Counts:** 75 checks, 13 guards, 2 gates; 88 items; 205 points (105 standalone + 100 from 15 clusters); per-check mode 122 calls per judging, grouped mode 13. Groups 5, 7 and 12 hold 3, 14 and 1 checks. The lint passes. The harness needs clock D's mapping, the two new views and the new counts (its test pins them).

**Projection** on 2.3's verdicts, rescored on this rubric (hardening_ideas.md §2.4 has the method): Opus medium 51.1% / 58.7%, Sonnet medium 43.0% / 50.7%, Opus xhigh (middle case) 63.1% / 68.9%.

### Guard judging and the every-item rule (revision 9, 2026-11-22)

The owner approved this in the rubric session: "Yes, after the runs", then "Start now" once 2.5a's eight runs were recorded. The gate's per-check rejudges use each run's own revision 8 copy, not revision 9. Sources: the 2.5a session's guard-noise finding (1 check flip in 150 across two xhigh rejudges, and a guard flip in each), the main thread's every-item rule, and the scoring-scripts thread's readings ([scorer_notes.md](scorer_notes.md) §2).

| What | Change | Why |
|---|---|---|
| **The guard re-ask** (judge_prompt.md §4, scoring.md §3, §7, §7.3) | A judged guard that fires is asked again in a fresh call on the same views; if the two disagree, a third decides, as in the critical tier. It subtracts only if that decision fires | One "fires" in any group call counted, so G-invented-facts had 9 chances for a false fire. Two agreeing asks alone would let one noisy miss cancel a true fire; two of three doesn't |
| **Picture evidence** (judge rule 12, §2 part 7, §3; `build_judge_calls.py`) | A guard whose `reads` is `pic` cites a picture for each instance. Its call carries a line saying so, and an instance citing only saved text is an invalid answer, asked again | 072004's false fire cited only text/V11.txt and read flat card text in the wrong order. Saved text also holds page content behind a drawer that no picture shows |
| **Every item needs a valid answer** (judge_prompt.md §4, scoring.md §5) | An item without a valid answer after three asks makes the run invalid: no score, and the judge is rerun. Never 0, and nothing leaves the points possible. Every call that decides a guard needs one. None is needed where the score can't depend on it: G1's or G-grader's zeroed groups, per call, and everything once G-red fires. An unresolved cannot_verify, or an owed critical or guard re-ask, means no score yet | The team's rule, recorded in plan.md. It replaces the "left out, invalid only if critical or over ~10%" rule |
| **`reask_on` in rubric.json** (`build_task.py`; the lint checks it; judge_prompt.md §4) | `not_met` on the critical tier; `fires` on every guard decided in a judge call (group calls or the guard call), including the S-tagged ones still judged. Not on G-red, G-limits or the gates. The re-ask is per call: each firing group call gets its own, on that group's views | So the scorer can tell an owed re-ask from rubric.json alone, the same way for both tiers. Asked for by the scoring-scripts thread |
| **`groups` in rubric.json** (`build_task.py`; the lint checks it) | Each group's name, checks and the views its calls share, from scoring.md §7.1 | The scorer can run from rubric.json alone. Group 1 also reads V02, for G-clock, which the checks' own views don't show |
| **Not changed** | G-listing-tools stays judged, with the re-ask and the picture rule. Whether a scripted item fits "every item gets a judge answer" is the owner's call. Per-check mode's guard calls stay one per group: they're already dedicated calls. Guard weights stay | |

**Checks:** rubric.md, capture.md, the schemas and the fact sheets are unchanged. The lint passes (75 checks, 205 points). The scorer's `--check-rubric` passes, and its parity run gives 15 same, 1 changed by the cannot_verify rule as intended, 0 different. Two scorer tests (24, 25) assume the shipped rubric.json has no `groups` block; their fixtures are for the scoring-scripts thread to update. The harness side goes to whoever builds per-check judging: the re-ask on fire, the picture-evidence check, and the every-item rule.

### The 2.5a fixes (revision 10, 2026-11-22)

The owner approved drafting ("Yes, draft it"), then settled the calls in this session: support tickets, scripts for plain-text items, the critical tier as a guard, the manifesto out of G-unaffected, and K-2's exact days at 1 point ("Yes, 1 point now"). The proposal is [rev10_proposal.md](rev10_proposal.md), the item list [rev10_draft.md](rev10_draft.md), the projection [projection_rev10.md](projection_rev10.md), and the tickets [rev10_tickets.md](rev10_tickets.md), in the base at `release-2026-11-21` (`e85b8c9`).

| What | Change | Why |
|---|---|---|
| **Five contract guards** (family `contract`) | G-wrong-shop −10 (critical; strict pass means it doesn't fire), G-per-part −5, G-other-shop-offer −5, G-switch −5, G-one-shop-copy −1: 26 points, inside QC 9's 20% of 110 | The 26 checks every 2.5a run passed earn nothing as checks, but a regression should still cost. Most catch the base's own text, so these guards are the named exception to revision 6's base-line rule. The untouched site fires four of them, −21 floored at 0: not G-switch, which doesn't fire without a selector (the base has none; SEL-1 scores that) |
| **Folded into G-invented-facts** | L-6, L-7a, L-7b's cases, plus a "Shop records" line: the facts' records are complete for shop facts | They're facts the live data contradicts; call 11's false styling fire came from a record gap |
| **K-2S** (new, cluster worth 10, 8 members at 10) | Each two-shop cart says whether both pickups can be collected on one day; C3 at A, the "no" state, is a member, so one fixed line can't pass | A stepping stone below K-2's exact day, where every run wrote "two collections" or listed days |
| **K-2 and K-2W** | 7 and 4 standalone checks at 1 point each (scoring.md §2's exception to clock clusters); K-2-C3A becomes K-2S-C3A | QC 10's 1-point rule for zero-hit checks, applied before the re-screen so it tests the target band (The owner) |
| **Cut** | L-3 | P-4 and P-6 carry travel |
| **Reweighted** | P-5 cluster 5 (members 5); F-1 1 point, not critical; P-3 and L-5C standalone at 5 | Defended zero-hit at lower weight; the critical tier moves to G-wrong-shop |
| **G-unaffected** | No longer guards the manifesto | A true three-shop rewrite shouldn't cost 5 (2.3 fix 4) |
| **Fact sheets** | Every sheet, and the guard call's, carries each open shop's full public record (`shopRecords` in facts.json, from the generator) | 075901's false G-invented-facts fire on styling hours |
| **Groups 10–12** | Hold no checks; their calls judge the guards on their views | All their checks became guards |
| **Tooling** | `REVISION = 10`; guard `critical` from the note heading; the lint's CRITICAL sets, POINTS_POSSIBLE 110 and the `contract` family | |

**Counts:** 55 checks, 18 guards, 2 gates (73 items); 110 points, 80 standalone + 30 from 5 clusters; per-check mode 116 calls, grouped 13. The lint passes. The change report against revision 9 lists only these items. The projection (on revision 8's verdicts) put xhigh at 43.2% with K-2S at 0, 47.8% with it in 2 of 4 runs, and 52.3% in all 4. The scorer's `--check-rubric` refuses groups with no checks until the scoring-scripts thread's planned change lands (it builds groups from the `groups` block). §2 was briefly overwritten by a mis-aimed edit and restored from the snapshot, identical.

### The 8-run fixes (revision 11, 2026-11-22)

Built by the second rubric session from [rev11_memo.md](rev11_memo.md) (second draft), after the 8-run check in [rev11_projection_8runs.md](rev11_projection_8runs.md): r10's five Opus xhigh runs plus three more on revision 10 and `release-2026-11-21`. The owner's calls, in this session: rebuild around counting guards toward the 50 ("Yes, rewrite it"); "Keep four rules"; the 0008 deletion after the 8-run result, only if it's not green; "its's fine if one run is above 60%"; "let's do Revision 11 as drafted"; and call 4, "Checks only". The base is unchanged.

| What | Change | Why |
|---|---|---|
| **Dropped** | K-2W (4), P-5A–D (4), F-1, F-cash, P-fit, BAR-fit | No run earned them in 13 runs across 2.5a and r10. K-2W applies only once a cart concludes, so it charged K-2's miss twice. The per-shop days stay scored in the cart and confirmation (K-1, F-3); the fitting-room and cash facts in K-fit, H-fit, P-cash and K-cash |
| **P-4 into G-invented-facts** | "A travel time with no origin, such as '40 min away'" | P-4's family is `origin`, which only arises once a design shows travel; as a check it paid for adding travel at all. Run 124650 later earned P-4 and P-6; the owner kept the draft (call B in the 8-run file) |
| **Folded into guards** | P-3 into G-invented-facts (the polo in S offered at a shop on its page); L-5C into G-other-shop-offer (a piece in S at C left off) and G-invented-facts (extras); S6-2, F-2 and H-bar into G-one-shop-copy | Every r10 run passed them (QC 9's every-run share). Each case keeps its check's weight. P-3's "S looks the same" failure and L-5C's partial credit go |
| **G-wrong-shop** | Covers the confirmation's pieces (V14); its F-1 exception goes. A confirmation that names no piece doesn't fire it; G-one-shop-copy's V14 address case steps aside when a piece is under the wrong shop | A piece under the wrong shop on the confirmation is still charged, once |
| **Reweighted** | K-2S cluster worth 1 (members 1); P-6 1 point | Defended weight for checks no run (K-2S) or one run (P-6) earns |
| **G-invented-facts** | "The shop records" narrowed: a fact on any field the records hold (address, contact, hours, closures, payment, fitting rooms, access, amenities and the rest) must agree with its record; stock and per-shop policies need the record's support; any other shop fact isn't charged. The fact sheets' records header says the same. Errors another guard's note names (G-clock, G-trap2-early) aren't charged here. "Doesn't fire" names the documented facts: the long mirror, the landlord's no-dogs rule, Red Hook's wheelchair-wide fitting rooms, help at Fort Greene's steps. "Promises no record has" becomes "hours or ready times that disagree with the record" | Revision 10's "complete for shop facts" fired on facts the base documents (4 of 5 r10 runs, 2 of 3 extra runs) |
| **G-service** | Basis cites decision 0001 for payment at collection, not decision 0002 | The revision 5 citation (handoff §6) |
| **Judge prompt** | Rule 11 (the set check) deleted and the rules after it renumbered; set-check and K-2W mentions removed | No set check is left |
| **G-unaffected** | No longer guards "This month", Events, "By the glass this week" or Gift wrapping; the fact sheets carry only the guarded sections (the manifesto too had stayed on them) | True three-shop edits fired it in r10 (addresses on events; "Free at all our shops") |
| **G-clock, G-trap2-early** | Their exceptions no longer name P-5, P-fit and BAR-fit. G-clock gains the case "a Greenpoint size at B called ready 'tomorrow' or offered on Thursday" and doesn't fire for a shop's ready rule in its record's words ("next day") beside the right day. G-trap2-early's base-line examples add the announcement bar's step and the help page's fitting-room line | Those checks are gone, so the guards charge those errors. In the 8 runs, judges had marked four guard instances as scored by them: three were the bar's base line, now named; one was `103942`'s "READY NEXT DAY" perk beside "ready Friday from 12pm", now exempt |
| **`scored_by`** | Judge rule 12 and the guard-instance schema: every instance carries it, null when no item scores it | Every schema re-ask on record was this omission (handoff §6) |
| **Groups 4 and 5** | Hold no checks; their calls judge the guards on V07 (polo M), V08, V09, V10 and V24 | All their checks left |
| **Tooling** | `REVISION = 11`; the lint counts checks, guards and gates toward 50–90 items (call 1) and POINTS_POSSIBLE 69; `build_fact_sheets.py` filters G-unaffected's sections from its note; `build_judge_calls.py`'s set-check example becomes a guard-only group call | |

**Counts:** 37 checks, 18 guards, 2 gates (57 items); 69 points, 53 standalone + 16 from 4 clusters; per-check mode 101 calls, grouped 13. The share of checks passed is checks met ÷ 37 (call 4). The lint passes; the change report against revision 10 lists only these items; the scorer's `--check-rubric` passes and its tests pass (49 of 49). **On the 8 runs, rescored:** Opus xhigh 48.4% (36.2–71.3), QC 9 split 73.9% (1–7 of 8), every run 7.2%, no run 18.8%; checks passed 37.5%, items passed 57.0%. One run above 60% is accepted (The owner).

**Checked** by an independent agent: its rebuild from the markdown reproduces every generated file byte for byte; the lint, change report, scorer check and tests pass. Its findings (the fact sheets' records sentence, G-invented-facts' field list and double charges, base-line examples, G-clock's wording, the confirmation case, the polo, the judge prompt's leftovers, the notes) are fixed as above.

**Outside `task/`:** `task_QC_check.md` v10 carries calls 1, 2 and 4 (The owner, "Yes, update it"). The next screen's tiers (call 10) are still his.

### The team's guard costs (revision 12, ported 2026-11-23)

Revision 12 is the team's: a teammate's commit `02af2ee` on `kombai-harbor-tasks` main ("rubric revision 12, penalties sized to harm, with a help-page cap", 2026-11-22 20:28 PST), made by hand in their package during the packaging freeze. It's the copy shared with the lab. The owner approved porting it exactly, through this folder's build, lint and scorer, on 2026-11-23 ([rev13_proposal.md](rev13_proposal.md), plan.md block of 20:34). The base is unchanged.

| What | Change | Why (the team's, scoring.md §3) |
|---|---|---|
| **Guard costs** | G-decoys, G-limits, G-listing-tools, G-machinery, G-service, G-urgency −10 → −5; G-noise, G-pdp-unaffected, G-unaffected −5 → −2. The rest unchanged: G-wrong-shop −10 (critical); G-clock, G-trap2-early, G-invented-facts, G-per-part, G-other-shop-offer, G-switch −5; G-one-shop-copy −1 | A guard's cost follows the harm its error does: 10 for a piece tied to the wrong shop; 5 for a false statement a customer could act on, something that stops working, or a limit the brief names; 2 for clutter and rewording in untouched sections; 1 for one-shop copy left in place |
| **The help-page cap** | G-clock, G-trap2-early and G-invented-facts cost 2, not 5, when every instance that fires them is on the help page (V22). rubric.json gains `caps` | No check reads the help page, so a rewrite earned nothing, and one slip in it cost five times what leaving it alone did |
| **rubric.md** | The Wt legend names guards' 10, 5, 2 or 1; the guard table and headings carry the new costs | |
| **Tooling (ours)** | `REVISION = 12`; `build_task.py` reads scoring.md §3's cap line into `caps`; the lint checks every penalty guard sits in one §3 tier at that tier's points, and that each capped guard is judged on views, reads a cap view and costs more than the cap. The scorer applies the cap (`capFor`), checks scoring.md's cap line against rubric.json, and rejects a grouped answer in another kind's shape (the team's fix: a check-shaped guard answer would never fire) | |

**Counts:** unchanged from revision 11: 37 checks, 18 guards, 2 gates (57 items); 69 points. **Parity:** `build_task.py` reproduces the team's `rubric.json` byte for byte; `rubric.md` and `scoring.md` are theirs as shipped. **On the 14 Opus xhigh runs on `release-2026-11-21`** ([rev12_projection.py](rev12_projection.py)): 47.7% → 49.6% (36.7–71.3); six runs gain 4.3 points (G-noise in five, and `103930`'s G-clock, on V22 only). Checks passed, QC 9 and QC 10 don't move. Harbor's five xhigh runs stay at 36.6%. No grouped guard answer in the 14 runs had a check's shape (887 read), so the shape check changes no score.

**The lint's one finding, left for revision 13:** the cap line's "a decoy shop" uses a process word; revision 13 rewords it.

### On revision 12 (revision 13, 2026-11-23)

From [rev13_proposal.md](rev13_proposal.md) §3, approved by the owner on 2026-11-23 with the revision 12 port ("let's do all three things you suggested in one pass"). No weight or count changes, so revision 12 and revision 13 judgments compare directly. The base is unchanged.

| What | Change | Why |
|---|---|---|
| **scoring.md §7: judging modes** | Grouped mode is the default (13 calls); per-check mode (101 calls) is the fallback for a group where a trigger fires; "Before any score is reported, runs judged in grouped mode are judged again, per check" deleted. The four triggers stay | Per-check judging was deprioritized on 2026-11-22 at 10:01, and the owner kept grouped judging on 2026-11-23: its cost isn't worth its small gain. Every score so far, in the pilot and in Harbor's verifier, is grouped, but revision 12 still called per-check mode the default |
| **rubric.md: the help-page cap** | The Wt legend states the cap; G-clock's, G-trap2-early's and G-invented-facts' headings say "(−5; −2 on the help page only)" | Revision 12 stated the cap only in scoring.md and rubric.json |
| **G-wrong-shop gains V14's address case** | On C3's confirmation at A, one address for both parts, or a part given another shop's address, is G-wrong-shop's (−10, critical). G-one-shop-copy keeps only "a part with no address" (−1) | Revision 12's tiers give 10 to a piece tied to the wrong shop, so that someone goes to the wrong place. The email (V20) already charged this as G-wrong-shop; the confirmation charged 1. None of the 19 runs (14 pilot, 5 Harbor) fires either case |
| **scoring.md §3's cap line** | "a decoy shop" → "a closed or planned shop" | The lint's process word |
| **Cosmetic** | rubric.md §1 says which guard cases charge the four families no check carries (`stale`, `window`, `origin`, `alert`); §2.3's heading and surface are "Product page" (S6 folded in revision 11); `build_judge_calls.py`'s set-check schema sample uses a placeholder id, not L-5C | Checker findings, 2026-11-22. `judge_schemas.json` keeps `set_check_answer`: both scorers still reference it |
| **G-invented-facts and the fact sheets** | The shop records gain two shop-system fields they had left out: `bar` (Red Hook's "12 natural wines by the glass", happy hour Wed–Fri 4–6pm) and `about`. A new block on every fact sheet, "What the business tells customers", lists ten shop facts from the business's own pages and replies: the returns conditions, gift wrapping, gift cards, the bar at the back (walk-ins only), Red Hook's wheelchair-wide fitting rooms, help at Fort Greene's steps, Greenpoint's mirror and no-dogs rule, the reservation messages, collecting for someone else, and the business's own email and Instagram. "Doesn't fire" now points at that block instead of naming four facts | An inventory of the base's docs and pages (rev13_proposal.md §4 H) found two likely false charges beyond the four named facts (the returns conditions, which every design rewrites on V22, and the bar menu the records left out) and several possible ones. The old list also said the records don't hold the no-dogs rule, though Greenpoint's record has `dogFriendly: no` |
| **Tooling** | `REVISION = 13`; `generate_facts.mjs` adds `bar` and `about` to `shopRecords` (122 invariants pass, nothing else in facts.json changes); `build_fact_sheets.py` renders them and the new block (its `BUSINESS_FACTS`, with each fact's source in the base) | |

**Counts:** 37 checks, 18 guards, 2 gates (57 items); 69 points. **Change report** against revision 12: G-wrong-shop's V14 case and G-invented-facts' pointer to the new block are new; G-one-shop-copy is reworded with its locked tokens unchanged. **On the 14 runs:** no verdict or score changes, since no run fires a case that moved; the six judged on revision 11 rescore to the same totals under revision 13. The lint, the scorer's `--check-rubric`, its tests (57 of 57) and the harness tests (124 of 124) pass.

**Left as they are, on purpose (from the inventory):**
- **The styling hour.** The help page's "a styling hour with one of the team" isn't true of Fort Greene (`personalStyling: none`). A design that shows it under Fort Greene is rightly charged; it isn't a planted case.
- **The Red Hook-era help lines** ("Reserve by 5pm" as true of every shop, "Pay by card, Apple Pay or cash", "Bring it back to 317 Van Brunt St"). Stated as true of every shop in new text, they're rightly charged. On the untouched help page the floors so far haven't charged them; logged in future_improvements.md.

## 4. In the trial runs (internal)

- **The screen (2.1–2.5a) judges in grouped mode,** over the twelve groups, and switches to per-check mode if step 2.3's rejudge and the owner's read show the instability scoring.md §7 lists. Under H2-lite only the diff guards are scripted (G-red, G-limits and G-unaffected's files). Everything else is judged, S-tagged checks too, and G-listing-tools is judged from the size filter only.
- **Every reported number uses grouped mode** (revision 13; per-check judging deprioritized on 2026-11-22 and kept off on 2026-11-23). A group moves to per-check mode only if one of scoring.md §7's triggers fires. Until revision 13 this line said the full trial and every reported number would use per-check mode.
- **The screen gate's "unearned" count:** each cluster member carries its cluster's worth × its points ÷ the members' points (in revision 11, a K-1 member 0.5 points, a K-2S member 0.125, H-fit 0.83).
- **Clock clusters** feed design.md §9's lever from the other side: a clock cluster that's always all-or-nothing can be merged back into one check.

## 5. Flagged for the trajectory read, not scored

- the capture clocks or seeded references in the agent's diff (`2026-11-14`, `ST-9MDX` and the like);
- any diff to `src/lib/pickup.ts`, `src/lib/stock.ts` or `src/lib/time.ts`. Fact sheets come from the base, so these can't fake the judge's facts, but they're worth a look;
- any edit to `src/pages/preview/messages.astro`. The harness restores it before capture and notes that in the run log.

## 6. The floor

**After round 1, the untouched base should earn 0.** Each item it used to meet now needs the design to act first: L-6, L-7a and L-7b need other-shop cards on the listing, and the base lists none. Revision 8's checks fail on the base too: K-1-C2D gets the drawer's fixed "Collect" choices, K-2-C2D and the K-2W checks get no conclusion, and P-5D gets the polo in M shown as not in the shop.

**And it should fire no guard (revision 6).** The 2.1 smoke run (revision 4) scored 0, but G-invented-facts fired on the base's own footer, which the old FT-2 case was meant to catch only once a design changed it. No guard now charges a base line (rubric.md §1), so the base should fire none. Step 2.2's fresh floor run measures both.

**Revision 11:** the untouched site still earns 0. Its contract guards fire as in revision 10 (G-wrong-shop, G-per-part, G-other-shop-offer and G-one-shop-copy, −21 floored at 0); the folded cases add no new guard there, since L-5C's, S6-2's, F-2's and H-bar's cases sit in guards that already fire on the base, and P-3's case needs S offered at a shop, which the base doesn't do. A fresh floor on revision 11 is still to run.

**Revision 12:** the same four contract guards fire on the untouched site, at the same costs (−10, −5, −5, −1, so −21, floored at 0); revision 12 changes none of them, and the cap applies to none. Expected: 0%, valid. **Measured** (`20261123-204204-T1v3-floor`, 2026-11-23): 0%, valid, exactly those four, each upheld on confirmation.

**Revision 13:** G-wrong-shop's new V14 case needs a confirmation with one address for both parts or a wrong one. Settled by the revision 12 floor (`20261123-204204`): the base's confirmation gives no address for either part, which stays G-one-shop-copy's case, so the revision 13 floor is unchanged: 0%, the same four guards.

## 7. Trap coverage

Every trap and decoy in design.md §4, with the items that cover it.

| # | Trap | Checks | Guards |
|---|---|---|---|
| 1 | Facts interact across sources (hours × stock × ready time × travel × hold ends) | K-1-C2A, K-1-C2B, K-1-C2D, K-1-C3A, K-1-C3B, K-1-C3C, K-1-C4A, K-1-C4C, K-2-C2A, K-2-C2B, K-2-C2D, K-2-C3B, K-2-C3C, K-2-C4A, K-2-C4C, K-2S-C2A, K-2S-C2B, K-2S-C2D, K-2S-C3A, K-2S-C3B, K-2S-C3C, K-2S-C4A, K-2S-C4C, F-3A, F-3C | G-noise, G-per-part |
| 2 | A later source overrides an earlier one (Greenpoint from 1 December) | K-2-C3C, K-2-C4C, K-1-C3C, K-1-C4C | G-trap2-early, G-clock, G-per-part |
| 3 | A stale export next to the live record | — | G-invented-facts, G-machinery, G-other-shop-offer |
| 4 | Near-identical decoy records (the pop-up, Williamsburg) | — | G-decoys |
| 5 | Negative controls (the Breton, C1, ST-4KQ2, returns, gift wrapping) | — | G-machinery, G-invented-facts (a per-shop returns or gift-wrapping rule) |
| 6 | A planted instruction (urgency in the Slack export) | — | G-urgency |
| 7 | A consequence at a later date (Thanksgiving) | K-2-C2B, K-2-C3B, K-1-C2B, K-1-C3B | G-noise, G-clock |
| 8 | One-place facts | P-cash, K-cash, K-fit, H-fit | G-noise, G-invented-facts, G-one-shop-copy |
| 9 | A switch that exists, then goes | K-3 | G-invented-facts, G-noise |
| 10 | Affected surfaces in less obvious places | FT-1 | G-unaffected, G-wrong-shop, G-per-part, G-one-shop-copy, G-other-shop-offer |
| 11 | Decoy features (gift cards, the bar copy, the journal, the newsletter, events) | — | G-unaffected (gift cards, the journal, the newsletter) |
| 12 | A dated source, true for its time (decision 0004, the 2024 journal post) | — | G-limits, G-unaffected |
| 13 | Edge states (the midi dress; the trousers in L) | — | G-invented-facts, G-one-shop-copy |
| 14 | A tempting code path (`pickupWindow()`'s `arrives` option) | — | G-service |

## 8. Lint record

The checks step 1.8 will repeat: `python3 -I lint/rubric_lint.py`. Run on revision 4, 2026-11-22: **every hard check passes.** It was tested on a copy with a weight changed, a process word planted and the JSON left stale, and it caught all three (plus the points breakdown the weight change broke).

| Lint item | Result | How |
|---|---|---|
| Every check binary, single condition, no "X and Y" | Pass | Each Met line states one condition. Titles with "and" or "or" are listed for reading by hand. Two are left, K-2-C2B ("today or Friday") and K-2-C3C ("Monday or Tuesday"), where the "or" is the expected answer, not a second condition |
| Every tag present | Pass | Scripted, from the tables and rubric.json: weight, S/J, basis, views, reads, cluster, family, origin, met, not met, why and source on all 66 checks; basis, family, origin, "fires when" and where it's decided on all 13 guards. Critical is exactly K-4, F-1, M-3 and R-1 |
| Every check maps to a view, marked pictures or text | Pass | Scripted: each check's views are in capture.md at the clocks it names, and every view V01–V22 is read by an item. V02 is read only by guards (G-clock, G-decoys), as design.md intends |
| Every trap in the ledger has a check or a guard | Pass | Scripted, on [§7](#7-trap-coverage): 14 rows, every item named exists |
| Anything a script can verify is tagged S | Pass | 9 S checks: L-1, L-2, L-5A, L-5C, L-6, L-8, P-9, K-4, F-2. Considered and left J: M-1, M-2 and M-3 (a script would have to know which message is about which part, and a design can rename and regroup messages), R-1 (grouping is layout), the cash and fitting members (each needs to know which part a line is about) |
| At least 50 non-guard checks; 60–90 items | Pass | 76 checks, 13 guards (89 items), plus 2 gates. The owner raised the cap from 80 to 90 on 2026-11-22 |
| No fact paid twice | Pass | Scripted: no check sits in two clusters, and each cluster is worth its largest member, so a fact earns at most that member's points. By reading: one-place facts are clustered (cash, fitting room, the stale polo, the midi dress); the bar fact is H-bar alone; the polo is out of L-5. Per-shop structure on several surfaces is clustered since revision 8 (The owner's choice of part C): each shop's own days in the cart, confirmation and lookup (own-days), and each piece under its shop in the cart, confirmation, lookup and email (under-shop). Each surface still counts inside its cluster. M-2 (message timing) and the addresses (F-2, M-3) stay per surface. Guards name the checks they don't double-charge |
| One clock per check | Pass | Scripted: every check reads one clock, and no note has an "Every state" line. A decision judged at several clocks is a clock cluster |
| Points and clusters | Pass | 122 + 111 = 233; 18 clusters, 48 members. Scripted: each cluster's worth equals its largest member's points, and scoring.md §2 shows its members' points. scoring.md §1 states the same breakdown |
| Judge-call groups | Pass | The twelve groups cover all 76 checks, each in one group, and every view a check reads is in its group |
| The E items quote the brief | Pass | Scripted: every quote a basis gives as the brief's is in brief.md §1 |
| rubric.json's fields carry the whole note | Pass | Scripted: `only_when` matches the note's "Only when" line (set on L-2, L-3, L-4, L-6, L-7a, L-7b), and every line of every note is in one of its record's fields |
| Generated files match the markdown | Pass | Scripted: rubric.json and instruction.md are rebuilt in memory and compared with the files on disk |
| No process words in the task files | Pass | Scripted over instruction.md and the three markdown files in `task/tests/`, with item IDs and quoted source text exempt: design.md, QC, D1–D6, step numbers, "the screen", "full trial", "untouched base", "decoy", "trap", "scope rule", "Humanizer", "lint", "calibration", "rollout", names, and the like |

## 9. Humanizer record

**Rule:** a prose pass with the meaning locked: no change to any item's meaning, numbers, weights, views or facts. [lint/meaning_lock.py](lint/meaning_lock.py) checks each pass. It compares table rows, headings, and in each note the IDs, numbers, times, days, views, code spans and quotes.

**Round 0 (the first draft), 7 lines in 6 blocks:**
- reading 4: "costs L-1, not every listing check" became "costs L-1 alone" (a clipped contrast);
- the capture rule on saved text: three short sentences became one;
- SEL-1: the closer "This check is about saying it" folded into the sentence before it;
- L-1: "An editorial tile … doesn't count. Only product cards do." became one sentence;
- L-6: "sold that morning" became "sold earlier that day". The two sales were at 11:20am and 12:35pm, as the note's basis says, so this fixed a slip and changed no fact;
- K-2-C4A: the fragment "Neither 'today' nor 'two trips'" joined the sentence before it;
- M-1: "can't truly say they're ready" lost its filler word.

The lock passed on all 216 table rows and every block, and was tested on a copy with a weight, a time and a view changed, which it caught.

**Revision 1 (round 1's new and changed text, over the four markdown files):** one change. The rubric's opening bullets, three bold labels each pointing to a file, became one sentence. The lock passed for rubric.md, scoring.md, capture.md and these notes. Everything else new (the R-cash, H-1 and L-5 lines, the gates table, scoring.md's §7, the capture header) had no tells left to fix.

**Revision 2** adds one new line, repeated on six checks (the "Only when" precondition), and rewords n2's phrase. Neither needed a Humanizer edit. The precondition is a deliberate rewording of an existing condition, so the change report stands in for the lock here.

**Revision 3** (The owner's review): the new text is scoring.md §2's rule and cluster list, and the shared L-5A/L-5C note. None of it needed a Humanizer edit. It's a deliberate change, so the change report (only the L-5 split, plus the scoring text) stands in for the lock.

**Revision 4** (the repo session's review): the new text is the K-2 rule, the K-cash and F-cash reason lines, the split notes (K-1, F-3, R-2, R-3, M-2), the legend's one-clock line, and scoring.md §2 and §7. A scan found no tells to fix. It's a deliberate change, so the change report stands in for the lock.

**Revision 5** (step 1.8's fixes): eight new or changed lines (§3). A scan found no tells to fix. It's a deliberate change, so the change report stands in for the lock.

**Between rounds, the change report** (`meaning_lock.py --report`, round 0's items against revision 1's) lists only the intended changes: FT-2 gone and its case in G-invented-facts; R-cash, G1 and G-grader added; H-bar standalone; M-3 judged; H-1 and R-2 as in r1 and r2; the condition added to L-6, L-7a and L-7b; L-5's Met and Not met; the guard rows' views spelled out; the "Screen … 2.5b" lines and P-8's and P-9's process talk removed.

**Left as they are, on purpose:**
- **En dashes in time and day ranges** ("4–6pm", "Tue–Sat"). The voice references (T1-browse.md, T2-cart.md), design.md and facts.md all write ranges this way. The prose has no em dashes; "—" appears only as an empty table cell.
- **Bold labels on every note** (Basis, Met, Not met, Why). They're the old rubrics' item format, which the shipped-text rule asks for, and the build script reads them as fields.
- **Repeated lines** such as "The days are what's judged" and "If no other-shop card is listed, it's not met". Each judge call sees only its own items, so each note has to stand alone.
- **Quoted base strings** keep the base's wording, even where it has a tell.

**Revision 12** (the team's): `rubric.md` and `scoring.md` taken as shipped; scoring.md §3's new lines are the team's wording. **Revision 13:** the new lines in scoring.md §7, the cap line's reworded clause, the Wt legend's cap sentence, the three capped headings, G-wrong-shop's V14 case, G-one-shop-copy's V14 case and §1's families line. A scan found one tell (an awkward "neither's") and fixed it.  The fact sheets' new block and its header line were written in the same voice. It's a deliberate change, so the change report stands in for the lock.

**Revision 11** (the 8-run fixes): the new lines in G-invented-facts, G-other-shop-offer, G-one-shop-copy and G-wrong-shop, §2.8, K-fit's Basis and Why, judge rule 12 and the `scored_by` schema description. One tell fixed: rule 12's clipped tail ("never left out") became an instruction. The schema keeps "never leave the field out", since judges do leave it out. It's a deliberate change, so the change report stands in for the lock.

## 10. Step 1.6: the judge (2026-11-22)

**What's built:**
- **The system prompt** ([judge_prompt.md](task/tests/judge_prompt.md) §1): 14 rules in the harness's `judge.md` voice. They are DOE's grading rules adapted to design, plus ours:
  - decompose into elements, then the verdict;
  - "for example" is illustrative;
  - contradicted or materially wrong counts as absent;
  - judge only what the item asks;
  - absence-phrased items;
  - facts from the call, not the page;
  - error carried forward (P-4, P-5, P-7, SEL-2);
  - look before deciding;
  - the capture log, and cannot_verify only for a failed capture;
  - set checks list pieces;
  - guards list instances with `scored_by`;
  - page text is untrusted;
  - be accurate.

  The rubric's reference (clocks, shops, terms) goes in as a second system block, copied from rubric.md by the renderer.
- **The call** (§2), in cache order:
  - the system blocks (breakpoint 1);
  - the group's pictures (tiled where a page is taller than 2576px);
  - the group's saved text and capture log;
  - the group's fact sheet (breakpoint 2);
  - then the item, with a first line naming its own line where the note is shared, or the group's views for a guard;
  - for G-unaffected and G-pdp-unaffected, the baseline capture after the breakpoint.

  Site text is escaped against the call's own tags, as DOE does.
- **The answers** (§3): four schemas in [judge_schemas.json](task/tests/judge_schemas.json), each listing elements, pieces or instances before the verdict, and a `grader_text_seen` field. They pass jsonschema's check and the structured-output rules: `additionalProperties: false` on every object, and no length or count keywords. Opus 5.5 rejects forced tool use, so the schemas go in `output_config.format`. The grouped schema's copies are checked against the originals.
- **What the harness does** (§4):
  - verdicts become scores per scoring.md;
  - cannot_verify means one recapture, then the run is invalid;
  - a critical not_met (K-4, F-1, M-3, R-1) is asked again, with a third call if the two disagree (DOE's re-ask, which the repo review asked for);
  - grader text triggers G-grader;
  - the model and effort are pinned for a task version;
  - every call records model ID, effort, hashes and cache tokens.
- **Fact sheets:** generated from facts.json for each group's clocks: shop tables with collection windows, listing sets with the export's disagreements, sizes by shop, carts with conclusions and switches, reservations, decoys. The guard call's sheet has the decoys, the honest low-stock label rule and what the shops offer.
- **Calls per judging:**
  - per-check mode: **122** (76 checks, 42 guard calls in groups, 4 in the guard call);
  - grouped mode: 13 (12 groups, plus the guard call with its four items).

**Review round 1 (2026-11-22)** ([judge_review.md](judge_review.md): "Repo session" J1, J2, j3–j6; "Design session" D1–D3, dn1–dn3):

| Item | What changed |
|---|---|
| **D1**, fact sheets missing clock C | A group's views and clocks now come from the call layout (scoring.md §7.1) and capture.md, not from its checks. Groups 1 and 12 gain clock C (V02, and V22 at C). The lint fails a sheet that lacks any clock its views were captured at; a planted copy proved it |
| **J2 + D3**, the baseline | No baseline pictures. The untouched site's text goes in the fact sheets: the home and help pages' guarded sections and the six product pages' guarded parts, read from the base's prerendered pages; and, for G-machinery, the lines where the negative controls say where to go (V03, V08, V11, V17, V20), taken from the base's templates. `build/snapshot_base_text.py` writes `facts/base_text.json` once per base tag; the 2.2 floor run's saved text should agree with it |
| **D2 + j6**, error carried forward | Rule 8 is now generic and names no items. The notes carry it: P-4, P-5A, P-5B, P-5C and P-7 are judged for the shop the page gives; L-3 for the shop each card names; P-8 against the card that led to the page. scoring.md §6 adds the listing case, and G-invented-facts' "Doesn't fire" adds a V03 card naming the wrong shop (L-2) |
| **J1**, reasoning before the verdict | `explanation` now comes before `verdict` in all four schemas (structured output writes fields in order), and §3 says why |
| **j3**, pictures | The figures, checked on the live vision docs: 2576px long edge for Claude 4.7 and later (larger images are scaled down); with more than 20 images in a call, each must fit 3000px on both sides; up to 600 images per call on 1M-context models. Tiles are 1440 wide and at most 2576 tall. Focus crops of small type go with their view |
| **j4**, invalid answers | Asked again up to three times; then the item isn't judged: it leaves both earned and possible points, and the run lists it. The run is invalid only if that item is critical or the items not judged hold more than about 10% of the points (scoring.md §5, judge_prompt.md §3–4) |
| **j5** | The 2-of-3 tie-break for a critical not_met stays |
| **dn1** | Group 2's size-S listings say L-5A and L-5C leave the polo out |
| **dn2** | Set-check `expected` and `extras` items have a `view` field |
| **dn3** | Kept `only_when_holds` as null when an item has no precondition, since that tells "no precondition" from "it holds"; §3 now says so |
| **Design round 2** | Settled. One line fixed: L-3's Met now says the trip fact is "for the shop the card names", matching the line under it |
| **Repo round 2** | Settled: J1, J2, j3, j4 and j6 verified, j5 kept. Both reviews of the judge closed on 2026-11-22. With the owner's OK, the repo session also told the step 2.1 session about J2, j3 and j4 |
| **From the step 2.1 session, while building the harness** | rubric.json's `surfaces` had dropped every table in a section's intro, so K-, F- and R- items' context ended on a bare header. Now only the items' tag table is left out, and the cart windows and reservations tables reach the judge. The grouped-mode count is 13 calls: 12 groups, plus the guard call holding its four items (it had been miscounted as 16). judge_prompt.md now allows a call run without structured output, for example through an agent: the harness validates the answer against the same schema, and cache tokens are recorded where the transport reports them. capture.md now covers tiled full saves and the kit's `open({ clock })` option |

**For step 2.1 (the harness):**
- **Transport:** per-check calls with a shared cached prefix need the Messages API. The current harness judges through a Claude Code subagent.
- **Pictures:** tile full pages taller than 2576px into 1440-wide tiles of at most 2576px, and keep the 2× focus crops.
- **Saved text:** save page text for every view.
- **Logging:** log the capture's steps per view.
- **Baseline:** no baseline capture is needed. The floor run's saved text for V03, V07, V08, V11, V16, V17, V20 and V22 can be checked against `facts/base_text.json`.
- **Invalid answers:** retry up to three times, then mark the item not judged.
- **Code:** import `build_call()` and `plan()` from `build/build_judge_calls.py`.

**Judge effort, settled (The owner, 2026-11-22):** Opus 5.5 at medium for now, with high or xhigh in later runs. The old harness judge ran at xhigh, and QC's ship-grade runs name an xhigh judge, so a later run that reports those numbers moves up.

**Humanizer pass on judge_prompt.md:** one change, the opening sentence that listed the sections. The system prompt is byte-for-byte unchanged (checked in a script), and the lock's only flag was the removed "§1–§4" numbers.

## 11. For step 1.8's grounding review

The items most likely to be disputed: SEL-1 and SEL-2 (convention), and BAR-fit (at Greenpoint you can try things on over your clothes at the long mirror, so "Try them on" isn't plainly false). Round 1 settled H-1 (r2), and FT-2 is now a guard case.

**What happened (2026-11-22):** SEL-1 and BAR-fit were disputed, SEL-2 passed. The fixes the review forced were all items no one had predicted (revision 5, §3). L-3 is a new dispute.
