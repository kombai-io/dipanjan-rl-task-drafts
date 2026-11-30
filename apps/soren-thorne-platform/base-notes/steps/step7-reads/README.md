# Step 7: the read for test cues on the frozen base (2026-11-28)

**What this is:** handoff step 7, a read of V3 at `0402b88` (tree `25c4735`) for anything that tells a solver which surfaces or behaviours are scored, or what the fix is. **For us only:** the reasons below never go to Codex. A note to Codex carries only the edits.

**How it was run:** six readers in parallel, all on one brief ([brief.md](brief.md)). Each read one area in full, re-checked the cue findings from the 25 November read (`../post_m4_reads/`, on `29e92e8`) and read fresh. I re-checked every finding below against the repo and checked the rest of the readers' main claims (quotes, line numbers, the seed outliers, the migration, the alert path). The readers' own files have the detail.

| Area | File | Earlier cue rows: gone / partly / still there | New: must / should / nit |
|---|---|---|---|
| Engineering docs, decisions, ops, support, configs | [docs-engineering.md](docs-engineering.md) | 5 / 1 / 0 | 0 / 0 / 5 |
| Specs and release notes | [specs-releases.md](specs-releases.md) | 4 / 1 / 0 | 0 / 2 / 0 |
| Page guides | [page-guides.md](page-guides.md) | 19 / 5 / 0 | 1 / 5 / 4 |
| Tests and scripts | [tests-scripts.md](tests-scripts.md) | 28 / 2 / 0 | 0 / 5 / 6 |
| Client code and copy | [client-code-copy.md](client-code-copy.md) | (no earlier cue rows in this area) | 0 / 3 / 4 |
| Server, shop system, seeds | [server-seed.md](server-seed.md) | 4 / 1 / 0 | 1 / 4 / 6 |
| **Total** | | **60 / 10 / 0** | **2 / 19 / 25** |

## The short version

- **The 25 November cues are gone.** 60 of the 70 cue rows re-checked are fixed, and the other 10 are partly fixed. None is still there as it was, and none moved. The check-step ledger in the desk guides, "still", the cross-shop test assertions, the `batch2`/`foundation`/`depth` names, "carried" and the dating rule in code are all gone.
- **No setup or build words, and no capture clocks** outside the two allowed seed values. The readers swept every file for them, and so did I.
- **What's left is softer.** It's wording that says more than the screen shows, mostly naming Red Hook as a data source ("uses Red Hook's record", "follows Red Hook's timetable"). There are also a few test fixtures and titles, and a handful of seed records whose shape gives away a hand-made role.
- **Three findings are must:** two new ones (a migration whose file name says what CU7 is for, and a page guide sentence that gives the alert job's one-shop rule) and one earlier row left partly fixed, the desk stock guide's "one quantity column".
- **Off-limits code holds nothing a solver would have to change.** The alert path has friction, noted for step 11 below.
- **My verdict:** fix 25 items (S7-1 to S7-25), leave 17 with reasons. Any fix moves the base (below).
- **Agreed with the reviewer in round 117:** R130–R135 closed, no finding open. The fixes go to Codex in the combined note with steps 7a and 8.
- **Updated after round 115** (the reviewer's R130–R135, all accepted in round 116): S7-16, S7-20 and S7-21 are spelled out; S7-25 is added (R134); one line each from S7-11 and S7-17 moves to Leave (L16, L17); and the note must also update two of Codex's setup tools (R132, below).

## Fixing moves the base

Every fix below lands as a commit at V3's tip, so the tip leaves `0402b88`. That means:
- the four gates again (the tree, the tip against `setup/base_commit.txt`, and a fresh clone with the build, typechecks, lint and tests);
- a re-count: the margin is 508. These edits take out about 15 strict lines net (the migration's SQL, `originDesk` and a type out; S7-24's object in). Everything else is docs, tests and seed, which aren't counted. Step 7a's UI work will add counted lines;
- new "frozen at" lines in README.md and plan.md, under a new sign-off.

**The note must also ask (R132):** S7-19 and S7-20 break two of Codex's own setup tools. `setup/verify_desk_counter_seed.py:39` finds the deliveries incident by `originDesk`, and `setup/customer_change_seed.mjs:16-17` writes ST-5H1M with its old code. Codex updates both (the verifier finds DL-8238 by id), re-runs the seed report and the setup checks, and reports seed_constraints §5b's incident and CU7's split as still met.

**Recommendation:** batch these with step 8's deslop edits into one note. That's one base move, one gate run and one sign-off. The other way is a note for step 7 now and another for step 8 later, which moves the base twice. The owner's call.

## Fix (25)

Line numbers are at `0402b88`. "Cut" means delete the sentence and keep the rest of the paragraph.

### Docs (the brief sends the solver to `docs/`, so these weigh most)

| # | Sev. | Where | What it gives away | The edit |
|---|---|---|---|---|
| S7-1 | must | `docs/pages/office/send-log.md:5` | "Stock alerts use a return to stock at the Red Hook counter." It's the only sentence anywhere about how alerts decide to send, and it describes job logic the send log doesn't show (`server/jobs/customer-messages.ts:18`). It points straight at the alerts surface. | Cut the sentence. |
| S7-2 | must | `docs/pages/desk/stock.md:5` | "The screen has one quantity column headed **Red Hook**." The "one" says there could be more, as "one status" did (fixed in M4b). `office/merchandising.md:3` shows what more looks like ("each open shop"). | "The quantity column is headed **Red Hook**." |
| S7-3 | should | `docs/pages/desk/rail.md:5`; `docs/pages/desk/picklist.md:3` | "Hold ends follow Red Hook's pickup timetable." / "Hold ends use the Red Hook timetable." Neither screen shows Red Hook. Office guides describe the same computation per pickup shop (`office/customer.md:5`, `office/reports-collections.md:5`), so the folders contradict each other on exactly the planted rule. | Cut both sentences. |
| S7-4 | should | `docs/pages/web/account.md:9` | "The pickup window follows Red Hook’s opening hours." It's logic, not screen, and the third guide to say it. | Cut the sentence. |
| S7-5 | should | `docs/pages/desk/hems.md:3`; `docs/pages/web/hems.md:5` | "The counter list includes pairs taken at each shop." The list has no shop column. And "The pickup details use the Red Hook counter record. Ready pairs show the same address as the text." Together they lay out the hem plant. | `desk/hems.md`: cut the sentence. `web/hems.md`: "The pickup details show the Red Hook address." and cut "Ready pairs show the same address as the text." |
| S7-6 | should | `docs/pages/web/listings.md:9`; `docs/pages/web/account.md:14`; `docs/pages/office/collection.md:5` | One stock-scope sentence per surface, which together list the storefront plant's surfaces. The listings check "A label without local stock has an empty listing." pins the planted case. | `listings.md:9`: "Open a listed piece and check that at least one displayed size is available. Apply a size, sort by price and return with browser Back." `account.md:14`: cut "A saved size is available when its count at the selected shop is above zero." `collection.md:5`: cut "The storefront shows only pieces in stock at the selected shop." |
| S7-7 | should | `docs/pages/web/home.md:3` | One-shop blocks, then an already-right one in the next sentence: "The events programme names the shop responsible for each event." | Cut that sentence (`events.md:3` already gives the host shop). |
| S7-8 | should | `docs/pages/desk/today.md:13` | Whole-reservation scope said three times in a row: "a list of whole reservations. Every checkbox for the same reservation moves together. … marks all open lines on each selected reservation." | "Select lines in To prepare and choose Mark prepared, which asks for confirmation and then marks all open lines on each selected reservation." Keep the next sentence ("If part of a batch fails…"). |
| S7-9 | should | `docs/specs/2025-08-05-wishlist-digest.md:5` | "Use Red Hook’s live stock at the start and end". It's an August 2025 spec, when Red Hook was the only shop, so the name is hindsight. It's the only pre-October spec that names the fixed shop. M4b cut the same phrase from the release note. | "Use live stock at the start and end, with the movements in between." |
| S7-10 | should | `docs/specs/2025-05-12-online-gift-card-balance.md:7`; `docs/specs/2025-09-09-merchandising-reports.md:9` | The only two "Updated 15 October 2026:" lines in 25 specs. Both make a pre-October feature shop-aware, and both features are already right. The planted pre-October features got none, so the folder sorts them into "brought to three shops" and "never touched". | Cut both lines. The October release notes already say it. |
| S7-11 | nit | `docs/pages/office/message-preview.md:5`; `desk/reservation.md:5`; `desk/today.md:5`; `web/reservation-lookup.md:3`; `desk/events.md:3`; `desk/returns.md:7` | One sentence shape across folders: "[surface] uses Red Hook's record", or "come from Red Hook". It names a data source, not what's on screen. "The signed-in staff member's shop" is the code's mechanism. "Own" stresses per-shop scope. | `message-preview.md:5`: "The confirmation lists quantities, prices, the collection address and the pickup window." The others: "uses … record" → "shows …" (e.g. "The pickup block shows Red Hook's address and hours."). `events.md:3`: "lists today's events at this shop". `returns.md:7`: drop "own". |
| S7-12 | nit | `docs/support/2026-11-20-wishlist-digest.md` (file name); `docs/engineering/STYLING.md:327` | The customer never says "digest", so the file name files her note under the feature. STYLING's "Check the same line moves between the queues" hints one preparation should move one line. | Rename to `docs/support/2026-11-20-saved-jacket.md` (nothing links it). STYLING: "Read the counts before and after a change on the desk. The selected queue should stay discernible." |
| S7-25 | should | `docs/pages/desk/today.md:7`, `:20` (R134) | "once the counter's hold end passes", with the counter already named as Red Hook at :5. After S7-3 it's the last line saying desk hold ends come from Red Hook's record. :20's "the reservation's hold end" assumes one hold end per reservation. | :7: "once its hold end passes". :20: "Compare an overdue line with its hold end." |

### Tests

| # | Sev. | Where | What it gives away | The edit |
|---|---|---|---|---|
| S7-13 | should | `apps/web/src/features/catalog/storefront.test.tsx:231, 241, 49-52` | The title "…on live inventory instead of the search export" names the export trap. The fixture puts the hidden piece and the sold-out size in stock at Red Hook only, then asserts both are invisible from Fort Greene, which pins the listing and product-page plants across shops. | Retitle "a shop link with a search term filters the listing" and drop `:241`. In the fixture, drop the `red-hook` entries (`base` → `{ 'fort-greene': { S: 0, M: 3 } }`, `other` → `{ 'fort-greene': { M: 0 } }`). The assertions should still pass; run them. |
| S7-14 | should | `server/routes/web/catalog.test.ts:107` | Right after a reservation, live stock reads 0 and search still reads 1, side by side. | Drop `:107`. |
| S7-15 | should | `server/db/queries/office-operations.test.ts:177` | Asserts every digest stock call is for `red-hook`, in a file that also attributes returns to the accepting shop. | Drop `:177`. |
| S7-16 | should | `tests/e2e/office-operations.spec.ts:68-80` | The only caller of the desk's per-line route: Fort Greene's manager marks only the Fort Greene line of a split reservation, which is exactly the desk fix. | Set the line's outcome on the shop system directly (R133; no e2e test calls it yet): `POST http://127.0.0.1:${process.env.SANDBOX_PORT ?? 4100}/reservations/<ref>/lines/<lineId>/collected`, header `shopSystemApiHeader` (`x-shop-api-key`) set to `defaultShopSystemApiKey` (both from `@st/shared/contracts/vendor`), body `{ at }` as a full timestamp. Then drop the desk sign-in (`:70-76`), the `desk` constant (`:10`) and `actionClock` (`:69`, round 117) if nothing else uses them. |
| S7-17 | nit | `server/routes/desk/operations.test.ts:55`; `packages/shared/contracts/customer-reservation.test.ts:74, 79-82`; `server/routes/web/catalog.test.ts:110`; `server/routes/office/reports.test.ts:49`; `scripts/audit-counter-history.ts:193`; `server/routes/web/account.test.ts:266, 273`; `tests/e2e/account-fit-preferences.spec.ts:6`; `server/routes/desk/today.test.ts:54-56` | Small leftovers: an unused `D-greenpoint` delivery; a title naming "no line ids"; "for the shops that have the piece"; "each pickup shop's hold end"; "outside session shop"; a `homeShop: 'greenpoint'` request that stays Red Hook; a role-named id `fit-reader`; a "split" fixture that's all Red Hook. | Build only `D-red-hook`. Retitle to "rejects unknown fields on a collection change" with a neutral extra key, "indexes Spanish catalogue terms", "reads collection outcomes at the request time". Audit message: "Issue owner works at another shop". Drop `homeShop` from that request and expectation. `id: 'cu-nora'`. Rename `split` → `partial`, `collected-at-red-hook` → `collected-earlier`. |

### Code and seed

| # | Sev. | Where | What it gives away | The edit |
|---|---|---|---|---|
| S7-18 | must | `server/db/migrations/2026-11-12-editable-reservation-customer.sql` | The file name says CU7 is "the editable reservation" customer, which points at the account's change page and CU7's split. The body shows the generated original (`Daisy Kim`, `daisy.kim6@example.org`). A solver adding a migration lists this folder. | Delete the file. The seed already has CU7 as Elin Park, nothing references the file, and `audit-source` only checks names and statements. |
| S7-19 | should | `packages/shared/contracts/vendor-retail.ts:51`; `shop-system/seed/retail.json:3383` (DL-8238) | `originDesk` is on one record of 126, and nothing reads or writes it: `"originDesk": "greenpoint"` on a Red Hook delivery. It labels the deliveries incident in the data. The incident stays grounded without it (the movements and the `#shop-floor` line). | Remove the field from the contract and the key from DL-8238. Keep the record otherwise. |
| S7-20 | should | `shop-system/seed/reservations-2026-q4.json:3793-3826` (ST-5H1M), its four movements in `movements-2026-q4.json`, `server/db/seed/reservation-register.json:507` | CU7's split is the one hand-made reservation among 151. Its ref is the only one outside the file's series, it sits last, and the reservation and its movements are the only records with their field order. | (R130) Keep it last; the file is in ref order. Give it the next ref in the series (ST-45AE), or the ref step 8's seed scheme gives it, and a code in the file's scheme in place of `xubpea`. Update its eight references. Write the reservation and its two lines (the only 2 of 183 with `cancelledAt` before `collectedAt`) in the file's key order. Leave its register row where it is (the register is in `createdAt` order). |
| S7-21 | should | `shop-system/seed/movements-history.json` (122 rows, incl. `:5951`, `:6014`); `shop-system/seed/purchases.json:11202-11229`; `shop-system/seed/movements-2026-q4.json:5946`; `server/db/seed/office-subscribers.json:4392` and its two mirrors | Records added by hand, each in its own key order: the merged digest movements (the earlier "digest-movements" finding, partly fixed), the two receipts behind the CU4 and CU6 hem tickets, a lone last movement, and `closed-letter@example.org`. | (R131) Named records only, each rewritten in its file's usual key order for its kind; nothing else changes: the 122 rows in `movements-history.json` (`Till-9300` onward, plus `Till-9420` and `DL-9421`); P-8635 and P-8636; the last row of `movements-2026-q4.json`; ST-5H1M's four movements (S7-20). Rename `closed-letter@example.org` in all 19 places (12 in `messaging/seed/history.json`, 6 in `office-deliveries.json`, 1 in `office-subscribers.json`) to a person-style address whose local part contains neither "bounce" nor "fail" (the messaging sandbox's rule) and matches no other address. |
| S7-22 | nit | `server/db/queries/customer-reservation.ts:19-22` | The hand-written vendor type keeps `lineIds` on cancel but strips it from `when`, though the client takes it: "the sandbox can, this page won't". | `Pick<ShopSystemClient, 'reservations' \| 'shops' \| 'changeReservationWhen' \| 'cancelReservation'>`. The call still sends no `lineIds`. |
| S7-23 | nit | `server/routes/desk/operations.ts:126, 147, 153, 177` | `redHookDelivery` names the fixed shop. | Rename it `counterDelivery`. |
| S7-24 | nit | `packages/shared/contracts/web.ts:36` | `createAlert.omit({ at: true, shops: true })` names the dropped field. Weak, because `docs/shop-system.md:29` already documents `shops?`. | Define `webAlert` as an explicit object (`slug`, `size`, `email`, optional `locale`). The behaviour is the same. |

## Leave (17), with reasons

| # | Where | Why it stays |
|---|---|---|
| L1 | `docs/support/counter-notes-2026-11-13.md`: eight entries, one per desk surface | Ruled on 25 November: keep all eight. They're staff's own words grounding the desk plants, with no fix stated. The topic labels are already gone |
| L2 | Desk confirmations: "Receipt posted at Red Hook." and "Stock count posted at Red Hook." against "Return posted at this shop." | That's what the screens show. It's the symptom staff report in `#shop-floor` ("it said Red Hook at the top"). Rewording the copy would hide the defect rather than the cue |
| L3 | `server/routes/desk/operations.ts:105-112`: the registration order sorts the pre-October and October desk features | Plain structure. Moving code is churn for little gain |
| L4 | `docs/shop-system.md:47`: "14 October: Per-line preparation, collection and release marks…" | The shop system's API doc, describing an on-purpose affordance once, in the allowed new text |
| L5 | `README.md:78`: `setStoreId` "Nothing on the site calls it at the moment." | V2's README word for word; Task 1 v3 shipped it, and the brief asks for a picker anyway |
| L6 | The brand guide's date example "Saturday 14 November, 2pm" (clock A) | Carried from V2 word for word; Task 1 v3 shipped it |
| L7 | The desk queue's `?shop=` (`server/routes/desk/today.ts:74-77`) | product.md §5.2 specifies it with the October per-line endpoints. I'll add it to our list of on-purpose affordances |
| L8 | `ReservationPage.tsx:57-59` labels for `line.*` audit actions | They render the rows the per-line endpoints write, which is consistent with the affordance |
| L9 | `Deliveries.tsx:197`: "on the till" or "at the desk" | The data has `receivedVia`. Ordinary |
| L10 | `window.stAddToCart` | Carried from V2; the README documents it |
| L11 | The change page's confirm: "This collection option will apply to all your held pieces." | Ordinary confirm copy for what the page does |
| L12 | `shop-system/examples/reservation.json`, with a per-item `when` | An example of a specified affordance, in the shop system's own folder |
| L13 | `docs/engineering/PLAYBOOK.md:123`, which reads like a verification protocol | Weak as a cue, but off-register, so it goes to the deslop list |
| L14 | The test suite's overall split: pre-October features are tested with Red Hook data, October ones with the other shops | Realistic given the dates. After S7-15 and S7-17 no single file sets the two side by side |
| L15 | The hem release: "Hem intake at each shop … Tickets from before October stay with Red Hook." | Dictated by §10.12 as grounding. It describes intake once |
| L16 | `packages/shared/contracts/customer-reservation.test.ts:56`: "locks the reservation once a line is prepared" (R135) | Tests the one-shop rule plainly, with no other shop |
| L17 | `docs/pages/web/reservation-change.md:3`: "The page shows the Red Hook collection deadline before you confirm." (R135) | It already says "shows", and it describes the screen |

## Notes for later steps (not cues)

- **Step 11, the alert check:** the sandbox treats an alert as a duplicate by email, piece and size whatever its `shops`, and `reviseAlert` can't change `shops` (`shop-system/ledger.ts:626`, `:639`). The scripted alert check has to use a fresh email, piece and size. A per-shop design still works: the route passes the parsed body as a variable, so widening `webAlert` is enough, and `server/shop-system/client.ts` spreads it through. Nothing off-limits needs changing.
- **Step 11, the reports guard:** `server/db/queries/office-trading.ts:132` books alerts with no follow-up reservation to `HOME_SHOP`, inside a report on the already-right list (product.md §4.8). Decide in task design whether that line is exempt from the "changing what's already right" guard, since a full alerts fix could reasonably touch it.
- **Our affordance list** should add the desk queue's `?shop=` and `/api/desk/lines/*` (product.md §4.4, §5.2), so later reads don't flag them.

## For the deslop pass (step 8), from the readers

Collected here so step 8 starts from one list. Each is one line in the reader's file.
- **Docs:** decisions 0010–0016 numbered after 0009 but dated 2024–2025, before 0001; "Oskar Lund" (0017, 0018) isn't on the staff list; STYLING's double space at :294, a repeated `.kit-chart` excerpt (:346–375 and :492–519), the garbled :17 and the closing "Open… Check…" line on most sections; PLAYBOOK's "store" for the database (:98, :123); `npm run reset` described two ways (README :16 and :110); the two appended audit scripts in package.json with a different loader.
- **Specs and releases:** the size-guide release's awkward line; "The buying desk" title; the webhook release's stray last sentence; mixed curly and straight apostrophes.
- **Page guides:** "If part of a batch fails…" in desk/today.md:13 (product wording, but Codex's planning scanner flags "batch"; from note 21's author); a stray comma in staff-rota; today's "held pieces" against picklist's "open lines"; customer.md's empty-state sentence before the tabs; one-sentence closers (day:7, rail:5); search-events and public titles that don't match their content.
- **Code and copy:** the Spanish `transferNote` drops the English first clause; two unused loading keys; `useAccountPurchases` unused; the office preview's empty state uses hem copy for reservations; inert `data-store-*` attributes; unused CSS classes; the home poster hard-coded to November.
- **Seed:** lock-step times in hem tickets; templated counter issues; customer requests all at 17:20:00Z with sequential phones; reservation refs in fixed hex steps with shared code suffixes; deliveries that sell out exactly two days later; ST-30B9 twice in the register; phone runs in customers; "The counter process owns its journal" in the ledger; the write-only webhook log.
- **Tests:** "dates intake to" (hems.test.ts:37); `counter` used as a shop id in two tests; office-operations.test.ts's seven features in one file.
