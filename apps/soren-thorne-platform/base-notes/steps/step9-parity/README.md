# Step 9: the current-task parity run (2026-11-29)

**What this is:** step 9 of the handoff (seed_constraints.md §8, "By the planning thread, after M4"). It proves that V3 leaves Task 1 v3's facts unchanged. V3's seed is projected onto the current site's data shapes, and Task 1 v3's fact generator is run on the projection. Every scenario in `facts.json` must come out the same, and all 122 invariants must pass. The checks of the whole catalog (§3–§7) are separate and not covered here.

**Run by:** a step 9 thread started from the author thread. It's read-only on V3, V2, Task 1 v3 and Codex's folder: it works in scratch clones and writes only to this folder.

## The result

**Pass on the freeze commit `d8e37ad`** (tree `a641d4f`). Earlier runs on `dac23eb` and on step 8a's `09ecd90` passed with identical results. Every scenario matches, 138 of 138 compared units, and 122 of 122 invariants pass. Two differences turned up and both are explained below. Neither changes a fact, and neither needs a fix.

| | On V2 itself (control) | On the projection of V3 |
|---|---|---|
| `facts.json` units matching Task 1 v3's committed file | 138 / 138 | **138 / 138** |
| Invariants passing | 122 / 122 | **122 / 122** (same text, same order) |
| Whole `facts.json`, with only `generatedFrom` (the repo path) left out | identical | **identical** |
| `facts.md` | byte-identical | **byte-identical** |

**The freeze commit:** the author named `d8e37ad`, which sits on `09ecd90`. If the base moves again, rerun the check. It takes about two seconds (see "Rerunning").

| V3 commit | Tree | Run at (UTC) | Result |
|---|---|---|---|
| `dac23eb` (steps 7, 7a and 8) | `64601e4` | 2026-11-29 09:47 | **Pass**: 138/138, 122/122, 3/3 controls caught |
| `09ecd90` (step 8a) | `5fa0a49` | 2026-11-29 14:55 | **Pass**: 138/138, 122/122, 3/3 controls caught. Every JSON result is byte-identical to `dac23eb`'s |
| **`d8e37ad` (the freeze)** | **`a641d4f`** | 2026-11-29 15:25 | **Pass**: 138/138, 122/122, 3/3 controls caught. Every JSON result is byte-identical to `09ecd90`'s |

**From `dac23eb` to `09ecd90`:** step 8a's three commits change 285 files. None of them is a file this check reads:
- the seed files under `shop-system/seed/` and `server/db/seed/`;
- the loaders `shop-system/seed.ts` and `server/db/index.ts`;
- `packages/shared/pickup.ts` and `stock.ts`;
- the catalog and shop-system contracts.

`packages/shared/time.ts` changed: its zone helper was refactored and `shopStamp` was added. Neither `pickup.ts` nor `stock.ts` imports it.

In `results/09ecd90/`, every JSON result and every log is byte-identical to `dac23eb`'s, except `neg-N1.generator.log`. That log's stack trace names the scratch work dir, which differs between runs. N1 stops at the same line, after the same four failed invariants.

**From `09ecd90` to `d8e37ad`:** one commit, "Hold the clock steady in browser tests". It touches three test files only: `vitest.setup.ts` (+18) and pins in `apps/desk/src/DeskApp.test.tsx` and `apps/web/src/features/account/StoreCredit.test.tsx`. Nothing step 9 reads changed. `results/d8e37ad/` is byte-identical to `results/09ecd90/`, again except `neg-N1.generator.log`, which differs only in the work-dir path.

**Inputs:** Task 1 v3's `generate_facts.mjs`, SHA-256 `856df749…9b17`, run from a scratch copy. Its committed `facts.json` is `13973fdd…c001`, and every run's `facts.md` is `c4828e6b…6d35`, the same as the committed one. V2 is `release-2026-11-21` (`e85b8c9`). Node is v22.16.0, with `TZ=America/New_York`.

## What was projected, and how

Task 1 v3's generator reads five files from the current site, plus `src/lib/pickup.ts` and `src/lib/stock.ts`. [tools/project_v3_to_v2.py](tools/project_v3_to_v2.py) builds the five files from a V3 checkout:

1. **It assembles V3's world the way V3 loads it.**
   - The shop system is assembled as `shop-system/seed.ts` (`readSeed`) does it. The export is `stock-export.json` merged with `stock-2026-11.json`. The movements are `movements.jsonl` plus `movements-2026-q4.json`, sorted, then plus `movements-history.json`, sorted again: 1,525 in all. The reservations are `reservations.json` plus `reservations-2026-q4.json`: 158 in all.
   - The catalog is assembled as `server/db/index.ts` seeds it. `products.json` holds the carried records, `autumn-products.json` the new ones, and `catalog-order.json` sets each slug's final position.
2. **It keeps everything that names one of the 40 carried products,** wherever it came from. The carried 40 are the records in `server/db/seed/products.json`. Selection is by product, not by file, so a generated movement, stock row or reservation on a carried product would land in the projection and show up in its diff against V2.
3. **It writes V2's shapes and formatting,** so the files can be byte-compared.
   - Reservations are cut down to V2's `Reservation` type (`src/lib/types.ts` at the tag). Each dropped field is counted.
   - Products keep V3's catalog order, filtered to the carried 40.

| V2 file | From V3 | Projected |
|---|---|---|
| `data/shop-system/shops.json` | `shop-system/seed/shops.json`, passed through as `readSeed` does | 5 records: 3 open shops and 2 decoys |
| `data/shop-system/stock-export.json` | the merged export, carried rows only | 40 rows, exported 2026-11-14T07:00Z |
| `data/shop-system/movements.jsonl` | the assembled movements on carried products | **main run:** all 529. **Window run:** the 117 after the export |
| `data/shop-system/reservations.json` | the assembled reservations with a line on a carried product | 7: ST-K8LJ, ST-W61P, ST-H7B3, ST-4KQ2, ST-9MDX, ST-TG38, ST-N2V7 |
| `src/data/products.json` | `products.json`, ordered by `catalog-order.json` | 40 records in V2's order, 21 with `isNew` |

The generator ran four times. The run on V2 is the control. The main projection and the window projection each used V2's `src/lib`. The fourth run used the main projection with **V3's own** `packages/shared/pickup.ts` and `stock.ts` in place of V2's.

## The file diffs against V2

| File | Main projection | Window projection |
|---|---|---|
| `shops.json` | byte-identical | byte-identical |
| `stock-export.json` | byte-identical | byte-identical |
| `movements.jsonl` | **differs:** 529 lines against V2's 117 (difference 1) | byte-identical |
| `reservations.json` | byte-identical once the five sandbox fields are dropped (difference 2) | byte-identical |
| `products.json` | byte-identical | byte-identical |

V3's own `shops.json`, `stock-export.json`, `movements.jsonl` and `server/db/seed/products.json` are byte-identical to V2's files, so most of the projection is selection. V3's `reservations.json` is the only carried file that differs on disk (difference 2). The full numbers are in [results/dac23eb/file_diffs.json](results/dac23eb/file_diffs.json) and [projection_log-full.json](results/dac23eb/projection_log-full.json).

## The scenario-by-scenario comparison

Each unit is compared as JSON, with array order included, against Task 1 v3's committed `facts.json` ([tools/compare_facts.py](tools/compare_facts.py)). These are the counts for the main projection. The window run and the V3-logic run give the same counts.

| Unit | A: Sat 14 Nov 2pm | B: Wed 25 Nov 2pm | C: Sun 6 Dec 3pm | D: Sat 14 Nov 5:30pm |
|---|---|---|---|---|
| Each open shop's day: hours, open today, fitting rooms, payment, reserve-now window | 3/3 | 3/3 | 3/3 | 3/3 |
| Cells changed since the export | 1/1 (7 cells) | 1/1 (57) | 1/1 (98) | 1/1 (9) |
| Listing counts per shop | 1/1 | 1/1 | 1/1 | 1/1 |
| Listings: L-all and L-S, Fort Greene selected | 2/2 | none captured | 2/2 | none captured |
| Product views | 7/7 | 2/2 | 2/2 | 1/1 |
| Scenario pieces (13 slugs) | 13/13 | 13/13 | 13/13 | 13/13 |
| Reservations (the 7) | 7/7 | 7/7 | 7/7 | 7/7 |
| Carts C1–C4 | 4/4 | 4/4 | 4/4 | 4/4 |
| **Per clock** | **38/38** | **31/31** | **33/33** | **30/30** |

**At the top level,** `exportedAt`, `capture`, `decoys` and the three shop records give 6/6. **The total is 138/138.**

The carried 40's listing split comes out as §3 says: at A, 25 here, 14 elsewhere and 1 nowhere; at B, 21 at Fort Greene; at C, 16, 19 and 5.

**seed_constraints.md §2's scenario rows map onto these units, and all of them match:**

| §2 row | Where it sits in facts.json |
|---|---|
| Polo jumper | `P-polo` at A, B and D; the polo's scenario piece at all four clocks |
| Brushed alpaca | `P-alpaca` at A, B and C |
| Midi dress | `P-midi` at A and C |
| Pleated trousers | `P-trousers` at A; the scenario piece at all four clocks |
| Suede bag (Red Hook selected) | `P-bag` at A |
| Breton | `P-breton` at A; the scenario piece |
| Wide-leg jeans | `P-jeans` at A |
| Carts C1 to C4 | each cart at each clock. C2 at A is one trip, today 4–6pm. C2 at D is one trip, Tue 17 Nov 11am–2pm. C3 at A is two trips, with the switch offered. C4 at C is Tue 12–5pm |
| Polo page at D | `P-polo` at D: M only at Red Hook, ready Sun 15 Nov 2pm |
| ST-9MDX, ST-N2V7, ST-4KQ2, and ST-H7B3, ST-K8LJ, ST-W61P, ST-TG38 | each reservation at each clock, with statuses and windows |

## The invariants

**122 of 122 pass** on V2 and on each of the three projections, with the same check text in the same order. They include:
- the Breton and trousers checks at every clock;
- the cross-clock stock facts (the polo, the alpaca, the liner, the midi dress, the bag);
- Greenpoint's 1 December change, Fort Greene closed at C, and Christmas;
- the three releases at their hold ends;
- the two decoys;
- whether each capture state can be built;
- clock D;
- rule 5.

## Differences, causes and proposed fixes

**Difference 1: the main projection's `movements.jsonl` has 412 more lines than V2's.**
- **Cause:** V3's `movements-history.json` carries the shop's history for every piece, including the carried 40. For the carried 40 that's 181 deliveries, 207 sales, 14 returns and 10 counts, from 7 Mar 2025 to 11 Nov 2026. 372 are at Red Hook, 23 at Fort Greene and 17 at Greenpoint.
- **Why it changes no fact:**
  - Every one of those lines is before the export (2026-11-14T07:00Z). Live stock only reads movements after the export: `liveStock` skips `at <= exportedAt`, in V2's `src/lib/stock.ts` and V3's `packages/shared/stock.ts` alike.
  - All 117 of V2's lines are in the projection, in the same order.
  - Dropping the pre-export lines (the window run) gives V2's file byte for byte.
  - seed_constraints.md §5b expects this: "Before the export, the history covers every piece; its effect is already in the export."
- **Proposed fix:** none.

**Difference 2: V3's carried `reservations.json` has five fields V2's doesn't.**
- **Cause:** `locale` on each reservation (§5), and `id`, `preparedAt`, `releasedAt` and `cancelledAt` on each of the 11 lines (§2, "New line fields on carried reservations"; product.md §5.1).
- **Why it changes no fact:** the projection drops them to fit V2's type, and the file is then byte-identical to V2's. The generator doesn't read them.
- **The fields themselves were checked against §2's rules** (below), and all 11 lines pass.
- **Proposed fix:** none.

## Extra checks (outside step 9's gate)

1. **V3's own logic gives the same facts.** With V3's `packages/shared/pickup.ts` and `stock.ts` in place of V2's, the result is again 138/138 and 122/122, and `facts.md` is identical. V3's `stock.ts` is byte-identical to V2's. Its `pickup.ts` differs only in Prettier line breaks and one comment's path.
2. **§2's new line fields on the seven carried reservations** ([tools/check_line_fields.mjs](tools/check_line_fields.mjs), using V3's `pickupWindow`): 11 of 11 lines pass.
   - Each `preparedAt` equals the line's ready time from `pickupWindow(shop, createdAt)`.
   - `releasedAt` is set on three lines, each equal to its carried release movement: ST-K8LJ Mon 16 Nov 12pm, ST-9MDX's Greenpoint line Tue 17 Nov 12pm, and ST-TG38's Red Hook line Fri 27 Nov 1pm. It's null on the other eight, so ST-W61P is unreleased.
   - Every `cancelledAt` is null.
3. **Nothing generated touches the carried 40.** None of the 729 Q4 movements does, none of the 40 rows in `stock-2026-11.json`, and none of the 151 Q4 reservations. No ref collides with a carried one, and no movement on a carried product falls after the export outside `movements.jsonl`. The 80-slug catalog order keeps the carried 40 in V2's order.
4. **Negative controls** ([tools/negative_controls.sh](tools/negative_controls.sh)). Each control plants one change §2 forbids into a copy of the main projection, and all three were caught:

| Control | What's planted | Caught by |
|---|---|---|
| N1 | A generated hold on the polo in M at Red Hook, Sat 14 Nov 11am | 4 invariants fail (C2 can't be built at A, B or D, and polo M at D), then the generator stops |
| N2 | One generated sale after the export, of a carried piece no scenario reads: the rollneck in M at Fort Greene on 20 Nov | 3 units: the changed cells at B and C, and the listing counts at B. The invariants still pass, which is why the units are compared and not only the invariants |
| N3 | Two carried products swap places in the catalog: the first two at Fort Greene at A | 2 units: L-all at A and L-S at C |

## What this doesn't cover

- **§3–§7 and the whole catalog:** the new products, desks, alerts, hem tickets and batch 2. These are separate checks.
- **The running sandbox:** this check works on files and offline. It assembles V3's seed as `readSeed` and the catalog seeder do, but it doesn't call the API. Codex's parity test (`setup/parity-test/carried.mjs`, in Codex's folder) asserts §2 through the sandbox's API.
- **Anything the running apps write after start** (the ledger's journal). Step 10's harness restores the seed before capture.
- **Whether the pre-export history adds up to the export:** a whole-catalog question (§5b), not checked here.
- **The generator's blind spots:**
  - A swap of two products across the here/elsewhere split changes no fact. That turned up while building N3.
  - Clocks other than A–D aren't read.

  The byte-identical file diffs close those gaps for this run, since the generator's inputs are the same as V2's apart from difference 1's pre-export lines.
- **The four capture clocks** appear in the tools and in this record, which are ours. They never go into V3.

## Rerunning (for the frozen tip)

Pass the frozen commit and a scratch work dir outside the project. The script clears only an empty folder or an earlier run's work dir.

```bash
R="$HOME/_code/202611/20261108_Working Repos for RL Problems"
T="$HOME/_code/202611/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261121_hardeningTask1/3_task1_redesign/facts"
bash tools/run_step9.sh "$R/1_V3. SørenAndThorne" <frozen sha> "$R/1_V2. SørenAndThorne" release-2026-11-21 "$T" <scratch work dir>
```

It ends with `step 9: PASS on <sha>` or `FAIL`. It exits 0 only if every comparison matches, the line fields pass and every control is caught. Copy `<work>/out/` to `results/<sha>/` and add a row to the runs table above.

## Files

- `tools/`:
  - `run_step9.sh`: the whole run;
  - `project_v3_to_v2.py`: the projection;
  - `compare_facts.py`: the unit and invariant comparison;
  - `file_diffs.py`: the byte diffs;
  - `check_line_fields.mjs`: §2's line fields;
  - `negative_controls.sh`: the controls.
- `results/dac23eb/`, `results/09ecd90/` and `results/d8e37ad/` (the freeze), one folder per run, each holding:
  - `run_info.txt`: commits and hashes;
  - `compare-*.json`: one per run, plus the controls;
  - `file_diffs.json` and `projection_log-*.json`;
  - `line_fields.json`;
  - the generator logs and `run_step9.log`.
