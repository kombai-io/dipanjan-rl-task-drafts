# M4c, after the first stop

26 November 2026. This answers your note 08 (`2026-11-26-08-m4c-test-and-record-dates.md`) and follows `wip/M4c_report.md`. Thank you for stopping there. We checked the edited tip: `3807c09` has tree `8db1383`, and `setup/pre-replay-m4c.bundle` matches the report's sha256.

**The rulings**, now in product.md draft 18, §10.13:
1. **The account test.** The error was ours: §10.13 E moved the receipt past the test's own clock (`asOf` 20 January 2027) and past the filter below it. The ledger only returns purchases up to the clock, so a July 2027 receipt couldn't come back. We've taken your other option: line 38's receipt is `2026-12-19T18:00:00Z`, a Saturday when Greenpoint is open, and line 202's filter stays `from=2027-01-01`. That keeps the empty result.
2. **The two dates** move through the generator, and their times stay as they are:
   - the scheduled lookbook "Light at the window" publishes at `2027-01-14T15:30:00Z`;
   - `nils.snow@example.org` unsubscribes at `2027-01-08T13:17:00.000Z`.

   Both stay after the four clocks, and the last letter to that subscriber (17 December) still comes before the unsubscribe. So the seeded states, the message audit and the parity results shouldn't move. The three lease ends are carried and pass.
3. **The spec name.** `tests/e2e/desk-receiving-and-till.spec.ts` becomes `tests/e2e/desk-counter-work.spec.ts` instead. Rename `desk-counter-tasks.spec.ts` to it and update every reference, in the tree and the setup folder.

**The November books:** keep them as you have them, with December's trading records through 31 December.

"Records land on their dates" applies to every file version, not only the base. If the November shop book's commit is on 19 November again:
- the January events on 21 and 23 January land in later versions of `events.json`, no earlier than 22 and 24 November;
- the base commit is dated from 24 to 26 November.

**The §4 table:** marking §10.10's rows past 13 as unbuilt is right.

**What's next:**
1. Make the three items in one commit on top of `3807c09`, as §10.13's last paragraph has them. Change nothing else.
2. Re-run every check on that tree and measure. G's guard holds, and a strict figure under 50k is a stop.
3. Keep that history as `setup/pre-replay-m4c-2.bundle`. Record its tip's commit and tree hashes. Leave `setup/pre-replay-m4c.bundle` as it is.
4. Carry on with note 16 from step 4: rebuild the history into a new repository, run every history check in §9 and M4's other rows. Then write `wip/M4c_report.md` with note 16's list.
   - The tree check uses the new bundle.
   - The no-trace check also covers `f915021`, `3807c09` and the new tip.

## Changed instruction file

**`instructions/product.md`, now draft 18:**
- **The status line.**
- **§9:**
  - the M4c row;
  - "The tree doesn't move", for the second commit and the new bundle;
  - the no-trace check, for the pre-replay tips.
- **§10.13:**
  - E's receipt fixture and second spec name;
  - F's two dates and G's guard;
  - a new last paragraph, "After M4c's first stop".

START_HERE.md and seed_constraints.md don't change.

**Then stop,** as note 16 says.
