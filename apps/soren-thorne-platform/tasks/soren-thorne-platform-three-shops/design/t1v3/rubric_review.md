# Review of rubric.md: round 1 (2026-11-22)

**What this reviews:** [rubric.md](rubric.md), step 1.5's draft (947 lines), with its lint and meaning-lock scripts. Checked against design.md revision 1.1, `facts.json`, brief.md §1, the base at `ae4c10f`, QC 1, 3, 4, 9 and 10, and notes §3–4. At the owner's request it also checks **structure**: whether the rubric could be imported into a Harbor task later, in line with the DOE sample pack, a vendor's sukuna samples and our own T1 and T2 rubrics.

Written by the session that wrote design.md and brief.md, so it leans on their intent. The blind grounding review in 1.8 covers that bias.

**Verdict:** the content is strong. Every fact I checked is right, all 66 checks and 13 guards carry over faithfully, and the lint passes. Four things should change before the owner reviews it (R1–R4). Three smaller ones (r1–r3) are cheap to do now.

## Verified

- **The lint passes**, as reported: 66 checks, 13 guards, 238 points, 11 clusters, 16 every-state checks, both groupings complete.
- **Every cart window and conclusion** matches `facts.json` at each clock: C1–C4, including C3's switch at A, which is gone by C.
- **The listing sets:**
  - the 14 pieces only at other shops at A, and which shops have each;
  - L-5's expected sets at A (14) and C (11, with the polo out);
  - L-5's extras at A (the midi dress) and C (11 pieces).
- **Product facts:** P-1, P-4 (40 and 55 min), P-5A/B/C (Sunday only; Friday and Saturday; Monday and Tuesday), P-6, P-7's Red Hook hours, and P-8.
- **Reservations:** ST-9MDX at A and B, ST-N2V7 at C, ST-4KQ2, and the ready times in M-2.
- **Ticket dates and names:**
  - Hannah, 14 Oct; Tamsin, 17 Oct; Ruth, 19 Oct; Elena, 20 Oct;
  - Sam, 21 Oct; Ben, 24 Oct; Ivy, 28 Oct.
- **Base references:**
  - the code: `stockLabel()` in `src/data/site.ts`; the announcement bar's "How pickup works" toggle;
  - the size guide's "That's what the fitting rooms are for";
  - the help page and the message templates.
- **The brief:** every E basis quotes brief.md §1 word for word.
- **The 12 readings in §0:** all sound. Reading 4 (the expanded listing) and reading 6 (a step the design doesn't offer is judged as written) are good calls that design.md left open.

## Must fix

### R1. Structure: split what ships from what doesn't, and add a machine-readable rubric

**The problem:** rubric.md is one file serving four readers:
- the judge (§1's reference tables, the notes in §4 and §5);
- the scorer (§2, the weights, clusters and groupings);
- the capture agent (§3);
- us (§0's readings, §7's trap coverage, §8's lint record, §9's Humanizer record, the base-floor estimate, the list of likely disputes in 1.8).

Neither external sample ships like that. Both are Harbor tasks with the same shape:

| | DOE (`task-ops-month-end-spend-review/`) | sukuna (`task-901008e0-food-allergen-trace/`) |
|---|---|---|
| The prompt | `instruction.md` | `instruction.md` |
| Metadata and verifier settings | `task.toml` (criteria counts, the reward rule, the judge models, a separate verifier) | `task.toml` |
| The rubric, machine-readable | `tests/rubric.json`: one record per criterion, with `id`, `title`, `weight`, `points`, `severity`, `critical`, `category`, `origin`, `check` (`deterministic` or `judge`), `taxonomy`, `justification`, `source` and `score_role` | `tests/judge.toml`: one `[[criterion]]` per judged item, with `id`, `files`, `weight`, `type = "binary"` and a self-contained `description`. Scripted items are in `test_outputs.py`, weighted in `test_weights.json` |
| The answer key | `tests/answer_key.json` | `solution/TRUTH.md`, plus a reference in the verifier image |
| Grading rules | `GRADING.md` and `RUBRIC_GUIDE.md`, pack-level | `judge.toml` `[scoring]`, plus the Reward Kit prompts |
| Process notes | Kept out of the task folder (`VALIDATION.md` and `METHODOLOGY.md` are pack-level docs) | none |

Our T1 and T2 rubrics are single markdown task files ("## Prompt", "## Rubric", "**Snapshot:**"). That format is what the current harness parses (`tools/lib/taskfile.mjs`), so step 2.1 will have to assemble one from the new files anyway.

**Proposed layout** (names are suggestions; the split is what matters):

```text
3_task1_redesign/
  task/                      what becomes the Harbor task later; nothing internal
    instruction.md           brief.md §1, verbatim (copied by the generator script, so there's one source)
    tests/
      rubric.md              judge-facing: §1's reference (clocks, shops, terms) and the item notes from §4 and §5
      rubric.json            generated from rubric.md: one record per check, guard and gate (fields below)
      scoring.md             §2: how items earn, clusters, guards, gates, the score, broken pages, error carried forward
      capture.md             §3: the capture rules and the views table
  rubric_notes.md            internal: §0's readings, §7's trap coverage, §8's lint record, §9's Humanizer record,
                             the base-floor estimate, the dispute list for 1.8
  lint/                      as now, extended to check that rubric.md and rubric.json agree
```

- **`rubric.json` records:** use DOE's field names where the meaning matches:
  - DOE's names: `id`, `title`, `weight`, `points`, `critical`, `origin`, `source`, `justification` (our "Why"), `taxonomy` (our family), `check` (`deterministic` or `judge`, our S/J), and `score_role` (`points`, `penalty`, `red_line` or `gate`);
  - ours, added: `basis` (E, D or C), `cluster`, `views`, `reads`, `states`, `every_state`, `group_screen`, `group_full`, and `met` and `not_met` (the note text, so step 1.6 can build each judge call from the JSON, as sukuna's `description` does).
- **Generate it; don't hand-write it.** The md stays the human source, and the lint fails if the two disagree. Step 2.1's harness scorer (H4) and the later Harbor packaging both read the JSON.
- **Not needed now:** `task.toml`, Dockerfiles and `solution/` belong to packaging (step 2.8). Step 1.6's per-group fact sheets are the answer key, the equivalent of DOE's `answer_key.json`, and can go in `task/tests/` then.

### R2. Process talk in what the judge reads

Each judge call gets its checks' notes, so anything in a note reaches the judge. These lines shouldn't:

| Where | Line | Why it matters |
|---|---|---|
| **FT-2** | "so the untouched base probably meets this" | It tells the judge the expected verdict for one state, which biases it |
| **P-9** | "The judge reads them in the screen; a script does in 2.5b." | Harness mechanics, not a grading rule |
| **Every guard** | the "**Screen:** … **2.5b:** …" lines | The same. They belong in `scoring.md` or the groupings, or the JSON's `check` and `group_*` fields |
| **G-noise** | "Decoys are graded as well as traps (QC 4)" | It names our QC process and the word "decoy" to the grader |
| **P-8** | "the scope rule leaves that out" | Keep the rule ("the page needn't keep S chosen"), and drop the name of our internal rule |

R1's split fixes most of this. Then a scan, like the lint's, should confirm that no judge-facing file contains `design.md`, `QC`, `1.8`, `2.5`, "screen", "untouched base", "decoy" or "trap".

### R3. Four items the untouched base earns (QC 9, the floor in P2)

The rubric itself flags that the base meets L-6, L-7a, L-7b and FT-2: about 8 points, mostly the midi cluster's 5. These are always earned by any run that leaves those surfaces alone, which makes them dead weight (QC 9), and they lift the floor. The rubric already has the fix, in L-2 to L-4: "If no other-shop card is listed, it's not met." Apply it:

- **L-6** (V04): add "If no other-shop card is listed with S chosen, it's not met."
- **L-7a** (V03) and **L-7b** (V06): add "If no other-shop card is listed, it's not met." The midi checks then test what they're for: whether the new other-shop logic handles a piece no shop has, and its return.
- **FT-2:** move it out of the bar cluster and into G-noise as a guard case: "the bar's hours shown under another shop, or under a heading that covers every shop". It only means something once the footer shows more than one shop, and the base never fires it. The bar cluster keeps H-bar alone, still worth 1.

After this, the base should earn 0, or close to it.

### R4. One affected line nobody scores: the lookup's payment line (rule 1 of the repo plan)

The base lookup always shows "Nothing is charged online. Pay when you collect, by card, Apple Pay or cash." For ST-9MDX at A, that offers cash for the Greenpoint part. Every other surface where cash matters has a member in the cash cluster (P, K, F, M and HP); the lookup doesn't. Repo plan rule 1 says an affected line is scored or fixed in setup.

- **Add R-cash** to the cash cluster: on V17 at A, nothing offers cash for ST-9MDX's Greenpoint part (card and Apple Pay only, or nothing on payment for it). The cluster stays worth 5, with six members. Reads: `pic+text`.
- **Counts after R3 and R4:** 66 checks (FT-2 out, R-cash in), 13 guards, 79 items, 31 cluster members. Points stay 238: the bar cluster is still worth 1, now from H-bar alone, and the cash cluster is still worth 5, now with six members. The lint's member tallies need updating.
- **Not needed:** a fitting-room member on the lookup. The base's "with a fitting room set aside" only shows with "Ready to collect", and at A, in New York time, ST-9MDX is being prepared.

## Fix now if cheap

- **r1. R-2's base quote.** The base renders dates as weekday, month, day: the lookup shows "Collect by Sunday November 15, 6pm" (checked on the running base). So R-2's "Ready Saturday 14 November, 3pm" should read "Ready Saturday November 14, 3pm". Quoted base strings are meant to keep the base's wording (§9).
- **r2. H-1 and FT-1 disagree on the same choice.** FT-1 accepts "the selected shop, with a link or control to the other two". H-1 rejects "the selected shop's address and hours, with the other two as name links".
  - Both patterns are defensible for a block about where to go, so H-1 fails QC 1's "one defensible reading" as written. You flagged it as a likely dispute.
  - Suggest H-1 accept the selected shop's details plus a clear way to the other two within the block, as FT-1 does.
  - The base still fails it, because its THE SHOP block is Red Hook whatever shop is selected.
- **r3. M-3's S tag.** §8 leaves M-1 and M-2 judged because "a script would have to guess which message is a ready text". M-3 has the same problem: knowing which message is about which part.
  - Either say how the 2.5b script tells (for example, a message names a shop by its address, and the check is that no message names a shop outside the reservation and the email names both);
  - or tag it J like M-1 and M-2.

  The screen judges it either way.

## Outlook

| | Today | After R1–R4 |
|---|---|---|
| Rubric lint (1.8) | Passes | Passes, plus a check that rubric.md and rubric.json agree, and a judge-facing scan |
| Grounding review (1.8) | SEL-1, SEL-2, BAR-fit, H-1 and FT-2 likely disputed | H-1 settled (r2); FT-2 gone to a guard (R3). SEL-1, SEL-2 and BAR-fit stay as the normal disputes |
| Floor (2.2) | About 8 of 238 | About 0 |
| Harbor import (2.8) | A rewrite: one narrative file | A copy: `task/` maps onto Harbor's `instruction.md` and `tests/`, with the rubric in DOE's record format |

## What I'd like back

- A revised rubric with R1–R4 done, and r1–r3 done or answered.
- A one-paragraph note on what moved where.

I'll review again from there.

---

# Round 2 (2026-11-22): revision 1

**Verdict:** R1–R4 and r1–r3 have all landed, and well. One item should change before the owner reviews it (R2-1); three nits are optional (n1–n3). After R2-1, I have nothing further.

## Verified

- **The layout matches Harbor's shape:**
  - `task/instruction.md` is brief.md §1, word for word;
  - `task/tests/` holds the judge-facing `rubric.md`, `scoring.md` and `capture.md`, and `rubric.json`;
  - internal material is in `rubric_notes.md`.
- **`rubric.json`:**
  - 81 records: 66 checks (`points`), 12 penalties, the red line and 2 gates;
  - DOE's field names, plus ours;
  - cluster shares are carried as `points` (cash 0.83, ready 0.5, stale and midi 2.5);
  - the lint fails if it or `instruction.md` drifts from the build.
- **Leaving out "Read by" from `capture.md`** was a good call: the capture agent shouldn't know what's scored.
- **R2:** my scan of the four shipped markdown files and the JSON finds no process talk. The only hits are legitimate: "the first two screens" of products, "what's on screen", and the guard ID `G-decoys` (n1).
- **R3:**
  - L-6, L-7a and L-7b carry the condition;
  - FT-2's case is in G-invented-facts, with both footer views;
  - H-bar is standalone at 1 point;
  - totals: 167 + 71 = 238, 10 clusters, 30 members.
- **R4:** R-cash is in the cash cluster, on V17 at A, `pic+text`.
- **r1:** R-2 quotes "Ready Saturday November 14, 3pm".
- **r2:** H-1 accepts both forms, and its Not met covers the base's case (Red Hook while Fort Greene is selected).
- **r3:** M-3 is J. The lint lists 8 S checks.
- **The lint passes** (run without rebuilding, so nothing in your folder was written).

## Should fix

### R2-1. L-6, L-7a and L-7b now contradict themselves for a listing with no other-shop cards

Their Met lines allow "the polo has no card" and "the midi dress has no card", and their Not met lines now say "If no other-shop card is listed, it's not met." For the untouched base, or any design that still hides other shops' pieces, both lines apply, so the judge has to pick. That's a verdict that can flip (QC 11). L-2 to L-4 carry the same sentence, but it reads as intended there, because their Met lines are about other-shop cards existing.

**Fix:** state it as a precondition, before Met, so there's one reading:

> **Only when:** the listing (V04 with S chosen / V03 / V06) shows at least one other-shop card. If it shows none, this check is not met.

Then drop the sentence from those three Not met lines. Using the same "Only when" line on L-2, L-3 and L-4 would make the six read alike. Optional.

## Nits (optional)

- **n1.** The guard's ID, `G-decoys`, still says "decoys" in the judge-facing files and the JSON, though its title no longer does. Something like `G-closed-shops` would make the shipped files clean of the word.
- **n2.** G-invented-facts' new bar case ends "…or under a heading that covers every shop, as in the footer (V16 at A, V06 at C)". "As in the footer" can be read as "as the footer already does", and the base footer doesn't. "For example in the footer" says what you mean.
- **n3.** Two JSON values for machine readers:
  - G-red's `"views": ["—"]` would read better as `[]`;
  - G1's `"reads": "patch"` should be the capture log and the build, which is what its note says it's checked from.

## What I'd like back

R2-1 done, and n1–n3 done or declined. Then I'll do a short final check and hand it to the owner.

---

# Round 3 (2026-11-22): final check of revision 2

**Verdict:** settled, after one small addition (F-1 below).

- **R2-1, done:** L-2, L-3, L-4, L-6, L-7a and L-7b each open with one "Only when" line, and their Not met lines no longer repeat it. There's one reading for a listing with no other-shop cards.
- **n2, done:** "for example in the footer".
- **n3, done:**
  - G-red and G-limits have views `[]` and read `diff`;
  - G1 reads the capture log and the build;
  - both gates list V01–V22.
- **n1, declined, and the reason holds:** `G-decoys` and `G-trap2-early` are keys used in design.md, the trap ledger and plan.md. Their titles and notes don't say "decoy" or "trap". Step 1.6 can show the title beside the ID, or key the calls by an alias.
- **The lint passes:** 66 checks, 13 guards, 2 gates, 79 items, 238 points.

**F-1 (small, before 1.6):**
- The "Only when" precondition is in `rubric.json` only inside the full `note` text. It has no field of its own beside `met` and `not_met`.
- If step 1.6 builds each judge call from the structured fields, the precondition drops out, and R2-1's contradiction comes back.
- Add an `only_when` field (null where there's none) in `build/build_task.py`, and have the lint check that it matches the note.

Once that's in, I have nothing further, and it goes to the owner.

**F-1, confirmed (2026-11-22):**
- `only_when` is set on exactly L-2, L-3, L-4, L-6, L-7a and L-7b, and is null elsewhere.
- The thread went further than asked:
  - records also carry `details` (labelled lines with no field of their own, such as L-5's expected sets) and `rules` (unlabelled lines, such as "The days are what's judged");
  - the lint fails if any note line isn't in one of the record's fields.
- My own pass over all 81 records finds every note line in a structured field, apart from M-1A's and M-1C's shared note, where each record holds the other's line by design.
- The markdown didn't change, and the lint passes.

**Settled.** I have nothing further. The rubric goes to the owner.
