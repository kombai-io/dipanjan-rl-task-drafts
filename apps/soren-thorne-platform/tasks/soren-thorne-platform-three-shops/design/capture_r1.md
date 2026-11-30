# Capture and facts for r1 (step 3.4)

**Status:** built 2026-11-29, in the reduced scope the owner set: the 40 views and their scripts, and only the facts r1's checks need. The wider invariants wait.

## What's built

| File | What |
|---|---|
| [task/tests/capture.md](../task/tests/capture.md) | The 40 views, V01-V40, their clocks, steps and saves; setup, sign-ins, file names |
| [task/tests/capture/](../task/tests/capture/) | `run.mjs` (the harness interface, adapted from Task 1 v3's), `views.mjs` (rewritten for the platform), `find.mjs` (Task 1 v3's, unchanged), `scenario.json` (generated). Task 1 v3's own `kit.mjs` is gone: the harness kit does its work |
| [facts/r1/generate.mjs](facts/r1/generate.mjs) | The platform facts: the shop system's live state at each clock plus the seed, with `pickupWindow` imported from the base. Writes `platform.json`, `platform.md` and the capture's `scenario.json` |
| [facts/r1/platform.md](facts/r1/platform.md) | The facts, readable; 21 of 21 invariants pass |
| [harness_entry_r1.json](harness_entry_r1.json) | The task's `harness.json` entry, for the harness thread to add. `judge` and `scorer` come with 3.6 |

**Carried facts stay in [facts/facts.json](facts/facts.json):** carts C1-C4 and their windows, the polo, the alpaca, the midi dress, the trousers, the bag, the Breton, the jeans, the three carried reservations and their messages. Step 9 showed base-1 leaves all of them unchanged (138 of 138 units, 122 of 122 invariants).

## The views against the plan

The harness reads only `V` plus a number, so the plan's W, D and O views are numbered through:

| Plan §5 | Here |
|---|---|
| W01-W05 (menu, home) | V01-V05 |
| W06-W09 (listings) | V06-V09 |
| W10-W14 (product pages, the adds) | V10-V14 |
| W15-W20 (carts, receipt) | V15-V20 |
| W21-W22 (lookup) | V21-V22 |
| W23-W26 (accounts, help) | V23-V26 |
| D01-D09 (desk) | V27-V35 |
| O01-O05 (office) | V36-V40 |

**Read points, by check:** M-* V01-V03; H-* V03-V05; FT-1 V04; L-1, L-2 V06; L-S-A, L-stale V07; L-S-C V08; L-reach, SR-stale V09 (and V04's rail); W-1, A-acct, AC-res, AC-purch V23; P-* and P-add V10, V12, V14; A-copy V11; K-* V15-V18; F-* V19-V20; AC-next, AC-change-shop V24; HM-acct V25; DK-* V27-V35; HM-desk V35; MS-*, GP-msg V36-V37; HM-text V38; DG-* V39. Guards read across them; G-broken's office part reads V40 and its desk part V34.

**The mockups** (3.6): the script also saves the two mockups, copied from `task/tests/capture/mockups/`, as `V01-mockup-full.png` and `V04-mockup-full.png`, so the judge sees each beside the page it's compared with.

**Not captured for r1:** the three multi-step flows (AC-change-rm, DK-deliv, A-send). The judge reads AC-change-shop from V24 and DK-count from V33; the three are "Not measured" in r1.

## The floor dry run

On a scratch export of base-1, with the scripts run directly against the kit:
- **132 of 153 saves** made in 72 seconds, 6 at once. Every save left is one the untouched base should leave: no shop menu (V01-V03), no add for another shop's size (V10's four adds), the jeans missing from the S listing (V07), and the "if offered" steps.
- **The text reads right:** Fort Greene's desk shows Red Hook's header; the previews give one ready text at Red Hook's address; CU4's account is in Spanish; the receipt is the base's one sentence.
- **Sessions need per-clock stacks.** The dry run served all four clocks from one stack at clock A, and the desk and office pages at B and C came back as the sign-in page: a session is checked at the request's time, and the kit's session check carries none, so it fell back to the server's clock. On a second stack at C, V28, V29 and V37 signed in and rendered. The harness runs a stack per clock with the server's clock set, so it doesn't arise there.

## Fixes after the first floor through the harness

The floor run before 4.1 (unjudged) stopped in the script's report, and its capture agents found C3 unbuildable at A and C. Three causes, all in the script:
- **The crash:** a pattern save (V08's `listing-s-p<n>`) never counted as made in the run, so a complete one was treated as still to do and its missing list was undefined. Now a done save is this run's when the run saved it or its files are newer than the run's start; a done save from an earlier capture is reported as left, with the files named, so an agent remakes it. Every list the report reads has a default.
- **V08's extra pages:** the script compared page texts while the next page was still loading. It now compares the listed product links once they settle, and saves page n only when they differ from page n-1. The base's S listing has one page, so only `p1` is saved. The functional L-S checks read pages the same way.
- **C3 at A and C:** V19 and V20 reserved the last alpaca S at Fort Greene and the last cardigan S at Greenpoint (one each at A and C), while other views built C3 at the same clock. The two writers now run last, one at a time, and the script cancels the test reservation in the shop system after saving; capture.md says so, and tells an agent to cancel through the lookup.

**Proof, script only, base-1, four per-clock stacks:** exit 0 in 64 seconds; 134 of 155 saves (the 132 above plus the two mockups); the 21 left are the same not-offered gaps. V07 and V08 saved `p1` only. A rerun of V08 with an old `p2` on disk reported it as left, naming the file, and exited 0. The cancel part of this proof was wrong (r2, below): stock was read five minutes after the clock, not at it.

## r2: the test reservation is undone at the clock's own instant

The next judged floor showed V19's reservation (ST-11E1) still "Reserved" on the desk at A, and the alpaca in S out at Fort Greene for every capture part after it. The script had cancelled it a minute after the clock, and the shop system is dated: a stack's server clock is fixed, and every page at a clock reads the shop system at exactly that instant. So the cancel existed only from 14:01, and no page at 14:00 ever saw it. The r1 proof read stock at 14:05, after the cancel, and so looked right. Once a later entry exists, the shop system refuses an earlier one (409), so the timing has to be right the first time.

- **The undo:** before the reserve click the script reads the open reservations and the whole stock at the clock's instant; after saving it cancels, at that instant, every reservation open then that wasn't before (and any under the test name). It then reads both again, and throws unless none of them is still open and every stock count matches the read from before the click. If it can't read the shop system before the click, it doesn't reserve, and the confirmation goes to the agent.
- **Failing loudly:** a throw there is fatal. The script finishes its outputs, puts the message in `result.json` under the view's errors, prints "CAPTURE FAILED" with the reservation and the counts that moved, and exits 3. The harness then records the script as stopped (`exited 3`) with that log tail.
- **Proof, script only, base-1, four fresh per-clock stacks:** exit 0 in 63 seconds; 134 of 155 saves; the 21 left are the same not-offered gaps. V19 cancelled ST-B148 at A and V20 ST-0D34 at C. At each clock's instant (19:00Z at A, 20:00Z at C): alpaca S at Fort Greene 1, cardigan S at Greenpoint 1, no reservation under the test name open, the same open count as before the capture (22 at A, 19 at C). The platform's own stock API agrees. On the desk, both lines of each test reservation show as cancelled at the clock's time, and the storefront offers the alpaca in S at Fort Greene ("One left in size S") at A and C.
- **The failure path:** V19 rerun with the cancel call made to return 200 without applying it: exit 3, "CAPTURE FAILED … V19: the test reservation at clock A wasn't undone: cancelled ST-D486 at 2026-11-14T19:00:00.000Z; still open at the clock: ST-D486; stock at the clock differs from before the click: brushed-alpaca-crewneck fort-greene S: 1 → 0; ribbed-merino-cardigan greenpoint S: 1 → 0".
- **The cause shown directly:** ST-D486 cancelled at 19:01Z returned 200; at 19:00Z it was still open with both pieces at 0, and at 19:01Z they were back to 1. A second cancel at 19:00Z then got 409.

## For the harness entry

- `scriptedCaptureTimeoutSec: 900`: 66 jobs; the dry run took 72 seconds, and a design with more to load takes longer.
- `pageCompare` for G-limits: the three shop pages at A and C, `main#main`, which the base's shop pages use.
- `diffGuard` G-limits: `docs/` with `!docs/pages/` and `!docs/releases/` (decision 3 and the owner's OK on releases).

## Open

- **A full dry run through `/pilot`** comes with the floor run before 4.1.
- **Capture agents:** the brief they get is the harness's; `captureParts` groups the views by surface.
- **Fact sheets** for the judge groups are 3.6's, from `platform.json` and the carried `facts.json`.
