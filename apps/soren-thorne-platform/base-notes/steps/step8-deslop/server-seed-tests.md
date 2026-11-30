# Step 8 deslop: server-seed-tests, at `c717479`

- **Patch:** `<scratch>/…` (12.1 MB, almost all of it `messaging/seed/history.json`).
- **Same patch without the newsletter rewrite** (edit 1 below), in case the author wants to drop it: `<scratch>/…` (0.4 MB). Both pass `git apply --check` on a fresh clone of `c717479`.
- **`git diff --shortstat`:** 23 files changed, 31398 insertions(+), 31397 deletions(-). Without the newsletters: 22 files, about 1,700 lines each way.
- **Count:** 24 known items: 10 fixed here (one of them only partly), 6 already fixed, 8 left (2 of those out of bounds by instruction). 8 new edits.
- **Checked:** the full unit suite passes (60 files, 222 tests). So do the counter and message history audits, the three inventory audits, every `audit-source` mode I ran, and `check-i18n`. Prettier and ESLint are clean on the changed TS, and `tsc` passes for shared, server, shop-system and desk. I didn't run the browser suite (no services here).
- **Scripts behind the seed edits** (deterministic, re-runnable): `hems.py`, `phones.py`, `returns.py`, `letters.py` and `letters_revert.py`, in `<scratch>/…`.

## Known items

| Item | Status on the tip | File:line | What you did |
|---|---|---|---|
| R139: shop system limit of 300 a minute breaks 5 of 61 browser specs on a default stack | Still there | `shop-system/http.ts:20`; `scripts/dev.mjs` | `scripts/dev.mjs:5`: `process.env.SHOP_SYSTEM_MAX_PER_MINUTE ??= '10000';` before the services are spawned. The root `dev` and `start` both go through `dev.mjs`, so `package.json` needs nothing. A value already set wins. `http.ts`'s default is untouched. The only test of the limit (`shop-system/retail.test.ts:71`) passes its own `maxPerMinute`, so it still works. README line under Cross-area |
| package.json: two audit scripts on a different loader | Still there | `package.json:47-48` (old) | Both now run with `node --experimental-strip-types`, like the other audits. I ran both with it and they pass. I also moved them up beside the other `audit:*` entries; they had been appended after `format:check`. `tsx` stays, since three workspaces use it |
| Lock-step hem ticket times | Still there: every ticket out 13:11, back 13:17, ready 14:19, collected 15:13 NY, including all three shops on the same Wednesdays | `server/db/seed/hem-tickets.json` | Re-timed out, back, ready and collected within each day, 153 values. Each Wednesday has one tailor visit per shop, and from October the visits run in order: Red Hook about 11:20–11:50, Fort Greene 12:25–12:55, Greenpoint 13:15–13:40. A pair goes out and comes back at that visit. Ready comes 12 min to 5 h later, within the shop's hours. Collections are spread across opening hours. The 38 hem ready texts in `messaging/seed/history.json` moved to their new ready times, and the file stays in time order (the message audit compares them). Clock days stay on the same side: HM-19DB is collected 14 Nov at 2:36pm (between A and D). HM-1B7A is back 25 Nov at 12:40pm and ready at 2:32pm (around B). HM-1BCD goes out 25 Nov at 1:40pm (before B). Takes, refs, staff and dates are unchanged |
| Templated counter issues | Partly. The titles and bodies were already varied. Each shop's six issues still share the same kinds in the same order and the same creation days, and six times fell before opening | `server/db/seed/counter-issues.json` | Moved the six pre-opening times into opening hours on the same day: I-500, I-502, I-513, I-521 and I-522 (issue, update and first note together), plus note I-520-2. The rest is listed below (needs date changes) |
| Customer requests all at 17:20:00Z, phones 0110–0118 in a row | Still there | `server/db/seed/customer-requests.json` | Gave the nine requests ordinary times within each shop's hours on the same day, and unrelated mobiles. Nothing asserts either. 555-0129 was skipped because a unit test uses it |
| Phone runs in customers | Still there, and worse than reported: all 244 numbers form 61 runs of four consecutive numbers, one every 61 rows | `server/db/seed/customers-2024-26.json` and wherever those numbers appear | Drew a fresh last four digits per customer, keeping the area code. None is adjacent to or the same as any other 555 number in the repo. Applied the same mapping everywhere the number appears: purchases (794), generated reservations (148), receipts (40), hem tickets (38), hem texts in the history (36) and gift-card `buyerPhone` (10). No carried record, test or doc uses them. Both history audits pass |
| ST-30B9 twice in the register | On purpose: it's the reconciliation report's "recorded twice" mismatch | `server/db/seed/reservation-register.json:423,429`; `server/db/queries/reconciliation.test.ts:23` asserts it | No edit |
| "The counter process owns its journal" | Still there | `shop-system/ledger.ts:68-69` | "One shop system process owns the journal. Each accepted write applies its stock and reservation changes together before another request can see them." |
| Write-only webhook log | Partly true: the route reads it back for duplicate and conflict checks; nothing else reads it | `server/db/queries/shop-webhooks.ts`; `server/routes/hooks/shop-system.ts` | Listed. A reader would be new feature work |
| Reservation refs in fixed hex steps, shared code suffixes | Out of bounds | `shop-system/seed/reservations-2026-q4.json` | Listed only |
| Deliveries that sell out exactly two days later | Out of bounds | `shop-system/seed/movements-history.json` (`Till-DL-82xx`, and `Till-CC-*` after counts) | Listed only |
| "dates intake to" | Still there | `server/db/queries/hems.test.ts:37` | "records intake at the signed-in member's shop" |
| `counter` used as a shop id in two tests | Still there | `apps/web/src/shop/shop.test.ts:25`; `packages/shared/tests/stock.test.ts:9-21` | `red-hook`. Both fixtures are dated 2025, when Red Hook was the only shop. Both tests pass |
| `office-operations.test.ts`: seven features in one file | Still there | `server/db/queries/office-operations.test.ts` | Listed, not split. The six tests share one database, and the last test's `log.total` of 2 counts the first test's bulk edit and undo. Splitting by feature would change assertions or setup |
| Post-M4 #34, templated counter issues | As above | | As above |
| Post-M4 #35, `retail.json` templated messages, reasons, notes and times | Mostly fixed in later builds. Left: 26 of 40 returns booked exactly on the hour, at a fixed hour per shop (Red Hook noon, Fort Greene 11am, Greenpoint 1pm) | `shop-system/seed/retail.json` returns, credit cards; `movements-history.json` | Re-timed those 26 within the same day and the shop's hours, after the purchase when it was the same day. Same-day returns now follow their id order, which also clears the two inversions that were in the file. The matching credit card's `issuedAt` and issue entry, and the return and exchange movements, moved with them. The movement file stays in time order. RT-1072 on 14 Nov stays before A (1:25pm). Counter audit passes |
| Post-M4 #36, `autumn-customers` | Emails fixed earlier; the phones are fixed here. Left: join dates every 6–7 days, and names that cycle alphabetically | `server/db/seed/customers-2024-26.json` | Listed |
| Post-M4 #53, test dates before the shops opened | Already fixed: no test names Fort Greene or Greenpoint with a pre-October date | | None |
| Post-M4 #58, empty-catch narration | None in my area; the rest are in app files (editor D) | | None |
| Post-M4 #59, three-part test titles | Partly fixed: about 10 of 217 titles are still three-part lists, and each names behaviours the test checks | | Left. Uneven enough now |
| Post-M4 #60, digest "piezas" | Already fixed | `server/notifications/digest.ts:70` | None |
| Post-M4 #61, hem note repeats | Already fixed: each text appears 2–3 times in 40 tickets | | None |
| Post-M4 #43, mixed Spanish register in `text.ts` and `registry.ts` | Already fixed | | None |
| Post-M4 #21, the `notifications/index.ts:1` comment | Already fixed | | None |

## Edits

| # | File:line | Kind | Before (short quote) | After (short quote) | Why it read as slop |
|---|---|---|---|---|---|
| 1 | `server/db/seed/office-campaigns.json` (60 editions); `messaging/seed/history.json` (14,676 newsletter envelopes: subject and body, preferences link untouched) | uniform | 64 editions cycle through four letters, 16 times each: "The wool rail", "Notes from the bar", "Denim on the rail", "Around the cutting table" | The first four stay. The other 60 each get their own en and es subject and body, one or two sentences in the existing voice, e.g. "Linen for the heat", "Orange wine", "Coat repairs", "The coat rail" | The same four letters repeat on the office Newsletter page and the public `/newsletter/archive`. The new letters follow the journal: Fjeld's history, the cashmere fold, the chilled Gamay, the Kaare tote, Oda Linnea's overshirt, Sølvi's skirts, Jonas's Halden jeans, Maren's coats. They name only "the bar" (Red Hook's, true), Van Brunt in May 2026, and no other shop. No planted feature (holds, pickup, alerts, digest, hems) and no capture date appears. One 2024 Spanish subject still contains "lana" for `letter-archive.test.ts`. The message audit passes |
| 2 | `server/db/seed/event-recaps.json:49` | tell | "compared the room through each shoulder" | "compared how much room each one leaves at the shoulder" | Garbled |
| 3 | `server/db/seed/event-recaps.json:74` | tell | "The fitting table compared Halden washes" | "At the fitting table we compared Halden washes" | A table doing the comparing |
| 4 | `server/db/seed/event-recaps.json:39-40` | tell | "a first glass between visits to Van Brunt Street" | "while they shopped along Van Brunt Street" (es to match) | The bar is on Van Brunt, so "between visits to" it makes no sense |
| 5 | `server/db/seed/event-recaps.json:89-90` | contradiction | "We unfolded the first Oda Linnea pieces" (January 2027) | "We unfolded the early Oda Linnea shirts" (es to match) | The June 2026 journal post already shows Oda Linnea's linen overshirt. The event note says "A few early cotton shirts" |
| 6 | `server/db/queries/office-rota-seed.ts:48` | wrong | "Could someone take my Thursday floor shift?" | "Could someone take my Friday opening shift?" | The pending cover is on day 4 of the week (a Friday), and even days use the opening template |
| 7 | `server/db/queries/media-library.ts:234`; `server/routes/desk/hems.ts:31` | tell / contradiction | "A later media edit exists. Refresh the clock."; "Sign in to Shop Desk." | "… Reload the media library."; "Sign in to the Shop Desk." | "Refresh the clock" is internal jargon. The other two desk routes say "the Shop Desk" |
| 8 | Test fixtures: `server/db/queries/hems.test.ts:57`; `apps/desk/src/features/today/queue.test.ts:42,53,73`; `tests/e2e/storefront-shopping.spec.ts:33` | uniform / tell | `'counter-3'` next to `'receipt-2'`; `const split` for an all-Red Hook reservation; line `'still-held'`; `id: 'customer-example'` | `'receipt-3'`; `const mixed`; `'past-hold'`; `'cu-berg'` | A leftover from a cross-shop fixture (the same as S7-17's `today.test.ts` rename), a placeholder id, and a scanner word in an id. Nothing asserts any of them. The tests pass |

## Listed, not edited

- **Counter issues** (`server/db/seed/counter-issues.json`):
  - every shop's six issues have the same kinds in the same order, the same creation days (6, 7, 8, 9, 17/18 and 6 Nov), resolutions on 11 Nov and 3 Dec, and ids I-50x, I-51x and I-52x;
  - three are created on a day their shop is closed: I-503 (Red Hook, Mon 9 Nov), I-512 (Fort Greene, Sun 8 Nov) and I-523 (Greenpoint, Mon 9 Nov).

  Fixing either needs date changes.
- **Customers** (`customers-2024-26.json`):
  - join dates fall every 6–7 days in two series;
  - first and last names each cycle alphabetically, so each first name appears six times in a fixed rotation.

  Renaming would ripple into emails, message bodies, purchases and subscribers. Beyond the seed rules.
- **Hem refs** step by 0x53 (HM-1021, HM-1074, …). Refs are off-limits.
- **Out of bounds:** reservation refs in fixed hex steps with shared code suffixes, and deliveries (and counts) that sell out exactly two days later.
- **The rota seed** (`server/db/queries/office-rota-seed.ts`):
  - Fort Greene gets "Sunday floor" shifts, though it's closed on Sundays, and no Monday shifts, though it opens on Mondays;
  - the shared templates (09:30–16:00 opening, 11:00–19:00 floor, in `packages/shared/contracts/office-rota.ts`) don't fit Fort Greene's 10–6 or Greenpoint's 12–9.

  Fixing it changes seeded shift dates and ids, and the rota is on the already-right list.
- **Event bookings** (`server/db/seed-office-work.ts`): every event's check-ins start at 12:15 on the event day, 19 seconds apart, even for 7pm events. Bookings are made 619 seconds apart. The generator logic would have to change.
- **JSON-only lock-step times, not shown on any screen:**
  - all 400 `office-subscribers.json` `subscribedAt` values are 13:17Z, confirmed 30–60 s later. The office shows the date only;
  - all 60 `shop-system/seed/alerts.json` `at` values are 18:43Z. Moving an alert's time could change which returns the back-in-stock job counts.
- **Journal posts** (`server/db/seed/journal.json`): every non-carried post has two paragraphs, a summary that repeats the first one, and Sofie Thorne as author. A mild template. Left.
- **The event title** "A first look at Oda Linnea" (`events.json`) still reads oddly after the June journal post. The recap is fixed. The title stays because the event's slug and route derive from it.
- **`shop-system/ledger.ts:158`:** "The reservation can only change before any line is prepared." is also returned for a per-line change. Wording only (as step 7 noted), and the platform maps the 409.
- **`office-operations.test.ts`** stays one file (see Known items).
- **Carried files:** nothing in my area needed an edit. The carried seed files (`shops.json`, `stock-export.json`, `movements.jsonl`, `reservations.json`) and the carried English message copy are untouched.
- **For the UI thread:** none.

## Cross-area

- **README.md:114 (editor A),** to match R139. Replace "`SHOP_SYSTEM_MAX_PER_MINUTE` sets the request limit." with:

  > `SHOP_SYSTEM_MAX_PER_MINUTE` sets the request limit. The shop system allows 300 requests a minute by default; `npm run dev` and `npm start` raise that to 10,000 unless the variable is set.

- **Other files outside server, seed and scripts:** I touched only unit tests (`apps/web/src/shop/shop.test.ts`, `apps/desk/src/features/today/queue.test.ts`, `packages/shared/tests/stock.test.ts`) and one e2e spec. All are in my area by the prompt. No app copy, docs or config changed.
- **For editors A, B and C:** no doc names any value I changed (checked: newsletter titles, recap lines, phones, customer request names, hem refs and times, return ids).

## Self-check

- **Added lines grepped for "No new cues" words** (task, agent, rubric, scor-, captur-, for now, still, TODO, not yet, milestone, batch, phase, carried, padding, top-up, Codex, Claude, test) **and for Fort Greene, Greenpoint, Red Hook and pop-up.** Hits, and what each is:
  - `red-hook` in the two unit fixtures that replaced `counter` (dated 2025, so Red Hook only);
  - unchanged movement rows (`"shop": "red-hook"` and the others) and unchanged hem ready texts with Red Hook's address. These are blocks that moved when I re-sorted the movement file and the history by time; their content is the same;
  - false positives: Spanish "todo" and "lightest " (contains "test ");
  - "Van Brunt" in the May 2026 newsletter and in the Small Business Saturday recap. Both are Red Hook's street, in text that doesn't name another shop.

  No added text names Fort Greene, Greenpoint or the pop-up, or says anything about tasks, tests, captures or a design to come.
- **Clocks:** I added no capture time. The values I moved on clock dates all stay on the same side of each clock:
  - HM-19DB collected at 2:36pm on 14 Nov (between A and D);
  - RT-1072 and its credit card at 1:25pm on 14 Nov (before A);
  - HM-1B7A back at 12:40pm and ready at 2:32pm on 25 Nov (around B);
  - HM-1BCD out at 1:40pm on 25 Nov (before B).
- **Seed rules:**
  - no ref, id, quantity, stock, price or shop changed;
  - no carried product or carried reservation touched;
  - every time moved within its own New York day, without crossing a clock;
  - text fields changed only where a grep found nothing asserting them.
