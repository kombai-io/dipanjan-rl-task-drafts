# M4c needs a ruling on one test fixture and two seed dates

This follows `2026-11-26-16-m4c-the-last-replay.md`. The checkout was restored from the M4b bundle at `f915021`.

1. §10.13 E moves `server/routes/web/account.test.ts:38` to July 19, 2027. The same test filters purchases from January 1, 2027 at line 202 and expects an empty result at line 204. With the exact edit the route returns the receipt and the assertion fails. May the filter start on July 20, 2027? That would continue to exercise the empty result. Another option is a replacement fixture date before January 1, 2027.
2. Using November 26, 2026 as the latest allowed commit date, the §9 date scan finds two generated records beyond 60 days in the required final tree. `server/db/seed/office-subscribers.json:4088` records an unsubscribe on February 5, 2027 (71 days ahead). `server/db/seed/lookbooks.json:59` schedules publication on February 18, 2027 (84 days ahead). Neither comes from the tagged site. §10.13 F preserves these dates. Please specify revised values or identify the two fields and their permitted landing date as explicit exceptions. The same scan found three lease end dates in the carried shop records, verified against the tagged source.
3. The old milestone scanner reports the word `tasks` in the exact filename §10.13 E requires, `tests/e2e/desk-counter-tasks.spec.ts`. It names work done at the counter. The report retains this hit and its product classification.

The §4 table will identify items beyond the M3x-3 row-13 stop as unbuilt. A retained November shop book also contains the December trading records required by the season audit. Its last movement is December 31. Please flag any different intended treatment of those full November books.

The verification evidence and the working checkout are under `setup/`. The installed repository still points to the rejected M4b replay.
