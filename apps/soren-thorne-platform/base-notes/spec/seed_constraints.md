# Seed constraints: the capture states, and what the seed must make true

**Status:** draft 7, 2026-11-24. Written by the planning thread. Draft 5 added hem tickets (§5a) for M3x batch 1. Draft 6 added batch 2's seed (§5b). Draft 7 adds the top-up's (§5b, "M3x-3").

**Never in the repo.** This file, its clocks, its scenarios and anything that asserts them stay out of the repo: the tests in §8 live in the setup folder and run against the repo from outside. Tests inside the repo use ordinary dates and never walk a scenario below.

**"The current site"** means `1_V2. SørenAndThorne` at tag `release-2026-11-21`.

**What this is:** the states the task's capture will visit, and what the base's seed must make true at each. Read it with [START_HERE.md](START_HERE.md) and [product.md](product.md), in this folder.
- **Two kinds of rules:** carried-over records must stay exactly as they are; generated records must meet the constraints below.
- **Checked twice:** Codex checks its seed against this file (§8), and the planning thread's fact generator checks it again before the task is built.

**Not in this file:** what's scored. The checks come later, in the task design. This file only makes sure the states exist.

**Conventions:**
- Shops are `red-hook`, `fort-greene` and `greenpoint`.
- Times are New York time unless marked UTC.
- "Elsewhere" means in stock at an open shop other than Fort Greene, but not at Fort Greene.
- "Nowhere" means in stock at no open shop.
- Unless a line says otherwise, the listing states are for Fort Greene selected, as in the current task.

## 1. Clocks

The current task's four clocks. The changed-cell counts below are for the 40 carried products only; the new products add their own changes (§3), so whole-catalog counts are higher.

| | Clock | What's true (carried over) |
|---|---|---|
| **A** | Sat 14 Nov 2026, 2pm | All three shops open. Greenpoint's pieces are ready Sunday at noon. Seven size cells have changed since the export, including the polo in S at Red Hook |
| **B** | Wed 25 Nov 2026, 2pm | The day before Thanksgiving, when all three close. The polo in S is back, at Greenpoint; Red Hook's alpaca in M has sold; Greenpoint's pieces are ready Friday. 57 cells have changed since the export |
| **C** | Sun 6 Dec 2026, 3pm | After Greenpoint's 1 December change: it opens every day and has a fitting room. Fort Greene is closed today. The midi dress is back at Fort Greene; Fort Greene's cardigan in S has sold. 98 cells have changed since the export |
| **D** | Sat 14 Nov 2026, 5:30pm | Both same-day cutoffs have passed (Fort Greene 4pm, Red Hook 5pm). Captured, as in the current task: cart C2 and the polo page in M only. No new-product or desk constraints at D |

**Times that are not capture clocks:**
- **The mockups' date:** Tue 20 Oct 2026, 3pm (§6).
- **The README and `.env.example`:** 2026-11-19T11:30.

**The four capture times in the repo:**
- **Never authored:** no capture time appears in anything written for the repo: code, tests, docs, examples, comments, commit messages or dates in the git history.
- **Allowed where the data puts them,** and only there, each verified against its source:
  - a timestamp carried verbatim from the current site's records, such as ST-H7B3's Red Hook `collectedAt` (`2026-11-14T17:30:00-05:00`, which is D);
  - a value the seed derives by §2's rules, such as ST-N2V7's Red Hook `preparedAt` (its ready time, which is C).
- **The milestone search** reports these allowed hits separately, each with its field and source. Any other hit fails.

## 2. Carried over exactly

**The world:** these come over from the current site with every field:
- the shop records;
- the stock export (written 2026-11-14T07:00Z);
- the 40 products, including their 21 `isNew` flags;
- the movements and the seven reservations;
- the events.

**The rule that protects them:**
- The carried export rows and movements are byte-identical to the current site's.
- Generated reservations, purchases after the export, and every new movement (holds, releases, sales, deliveries) use only the 40 new products.
- No colourway is made of a piece any scenario below reads (product.md §6.2).

So the 40 carried products have the same live stock at A, B, C and D, and at every support ticket's time. The scenarios below are the ones the current task reads; they must all still hold.

| Scenario | What must hold (Fort Greene selected unless noted) |
|---|---|
| Polo jumper | A: XS and L at Greenpoint (20 min, ready Sun noon); S nowhere live, though the export says Red Hook has 2; M at Red Hook (40 min, ready 4pm). B: S at Greenpoint, ready Friday noon |
| Brushed alpaca | A: M at Red Hook (40 min, ready 4pm) and Greenpoint (20 min, ready Sunday, no fitting room); L at Greenpoint. B: M only at Greenpoint. C: M and L at Greenpoint, ready Monday noon, with a fitting room |
| Midi dress | A: nowhere in any size. C: S and M at Fort Greene; XS and L nowhere |
| Pleated trousers | L nowhere, at every clock |
| Suede bag (Red Hook selected) | A: only at Greenpoint (55 min, ready Sun noon) |
| Breton | A: at Fort Greene in every size (the negative control) |
| Wide-leg jeans | A: S only at Greenpoint |
| Cart C1 | Breton S at Fort Greene. A: ready 4pm; today 4–6 or Mon 10–4 |
| Cart C2 | Liner jacket S at Fort Greene + polo M at Red Hook. A: one trip, today only, 4–6pm. B: today 4–6, or Friday 11–4. D: one trip, Tuesday only |
| Polo page at D | Fort Greene selected, size M: at Red Hook, ready the next day it opens (the cutoff has passed) |
| Cart C3 | Alpaca S at Fort Greene + ribbed merino cardigan S at Greenpoint. A: two trips; Fort Greene's own cardigan in S makes one pickup. B: one trip, Friday 12–4, and the switch is still there. C: Monday or Tuesday, 12–6, and no switch |
| Cart C4 | Double-faced wool coat (`double-faced-wool-coat`) S at Red Hook + wide-leg jeans S at Greenpoint. A: only Sunday, 12–6. C: only Tuesday, 12–5 |
| ST-9MDX (Maeve Lindgren; code `tz6bn4`) | Linen overshirt S at Red Hook + cashmere crewneck XS at Greenpoint, made Sat 14 Nov 1pm. A: both being prepared. B: Red Hook collected (Sat 5:10pm); Greenpoint's hold ended, never collected, released Tue 17 Nov 12pm |
| ST-N2V7 (June Chen; `k5h2sv`) | Pleated skirt M at Greenpoint + flannel trousers S at Red Hook, made Sun 6 Dec 1pm. C: Red Hook ready, Greenpoint ready Monday noon |
| ST-4KQ2 (Clara Mendes; `hy3k9p`) | Rollneck XS at Red Hook, one shop (the negative control) |
| ST-H7B3, ST-K8LJ, ST-W61P, ST-TG38 | As stored, with their `collectedAt` times |

**New line fields on carried reservations.** The sandbox adds `preparedAt`, `releasedAt` and `cancelledAt` to lines (product.md §5.1). On the seven carried reservations:
- `preparedAt` is the line's ready time from `pickupWindow()`.
- `releasedAt` comes from the carried release movements, and nothing else:
  - ST-K8LJ: Mon 16 Nov 12pm;
  - ST-9MDX's Greenpoint line: Tue 17 Nov 12pm;
  - ST-TG38's Red Hook line: Fri 27 Nov 1pm.

  Every other line's `releasedAt` is null. So ST-W61P is past its hold and still on Red Hook's rail at A.
- `cancelledAt` is null.

What customers see stays computed from `pickupWindow()` (product.md §5.1). These fields drive only the desk.

## 3. The 40 new products

Their stock is generated so that the listing states stay meaningful at the bigger size. Fort Greene is selected unless a line says otherwise.

**The arithmetic:**
- The catalog is exactly 80 products: the 40 carried and the 40 new.
- "Here", "elsewhere" and "nowhere" split the whole catalog, so each clock's three counts add up to exactly 80.
- The carried 40 come out as follows (computed from the current site's export and movements):
  - A: 25 here, 14 elsewhere, 1 nowhere;
  - B: 21, 17, 2;
  - C: 16, 19, 5.

| Constraint | At A | At B | At C |
|---|---|---|---|
| Pieces in stock here (all 80) | 45–48 | 36–42 | 26–30 (Fort Greene is closed today; it's still the selected shop) |
| Elsewhere (all 80) | 24–30 | 26–34 | 30–40 |
| Nowhere (all 80) | 3–6, including the midi dress | 4–10 | 8–16 |
| The new 40 alone | 20–23 here, 10–16 elsewhere, 2–5 nowhere | 15–21, 9–17, 2–8 | 10–14, 11–21, 3–11 |
| With size S | 25–30 here, 20–26 elsewhere; the polo is nowhere in S | none | 14–20 here, 18–24 elsewhere |

Every column can reach 40 for the new products with room to spare: the upper bounds add up to 44 at A, 46 at B and 46 at C. For example: A 22, 14, 4 (totals 47, 28, 5); B 18, 15, 7 (39, 32, 9); C 12, 20, 8 (28, 39, 13).

**Paging at A.** "Here" fits on the first page and "here + elsewhere" doesn't: here ≤ 48 < here + elsewhere. A design that puts other shops' pieces after all of this shop's sends at least one of them, and with these ranges most of them, to page 2. The remaining 0–3 slots on page 1 are fine.

**The default order** is the current site's: a stable partition with new-in pieces first (`src/pages/shop.astro`). The new records are interleaved among the carried ones, keeping the carried records' order relative to each other. On the full 80, before any filtering by shop, at A:
- at least 3 elsewhere pieces sit in positions 1–12;
- no fixed block of 12 (positions 1–12, 13–24 and so on) holds more than 5 of them.

If no interleaving meets the second rule while keeping the carried order and the partition, use "no more than 6" and log it in `wip/build_decisions.md`.

Where they sit is then a design choice the capture can see.

**Stale export.** At A, at least 4 cells of new products differ between the export and live stock:
- at least 2 where the export shows stock at another shop and live shows 0;
- at least 1 where the export shows 0 at Fort Greene and live shows stock.

At least one of these is on a piece that's elsewhere at A. The search index reads the export (product.md §4.6), so search shows these wrong.

**Search** (served from the index, which is built from the shop system's committed export):
- the index holds at least 6 pieces that match `merino`;
- with Fort Greene selected at A, at least 3 of them are shown (the export gives them stock at Fort Greene);
- at least 1 shown result has no live stock at Fort Greene at A, though the export says it does;
- at least 1 `merino` piece is elsewhere at A by live stock.

Rebuilding the index reads the committed export, never live stock. For a time before the export, follow the current site's snapshot behaviour.

**A brand only at Greenpoint.** One new brand of 3–4 pieces is stocked only at Greenpoint at every clock, so its brand page is empty with Fort Greene selected.

**A collection mostly elsewhere.** One collection (for example "Winter knits", 10–14 pieces) has at least 60% of its pieces elsewhere at A.

**A size at the far shop only.** At least one new piece, at A, has a size whose only stock is at the shop furthest from the selected one: Greenpoint with Red Hook selected (55 min).

**Variety.** Counts are mostly 1–3 per size per shop. No new piece is in every size at every open shop at any clock. The Breton is the designated control. The carried heavy jersey tee (`heavy-jersey-tee`) also has every size at every open shop at A, B and C, and keeps that stock unchanged.

## 4. Reservations and the Shop Desk

**Volume:**
- about 150 generated reservations from 14 October to 15 December;
- about a fifth with lines at two shops, and none at three;
- refs are `ST-` plus four characters, and codes are six lowercase characters, neither colliding with the carried ones;
- line states follow the clock: staff mark lines prepared at or soon after their ready time, collect most of them within the hold, and release a few up to a day late;
- every line is on one of the 40 new products (§2).

**Open lines per desk.** Count distinct open lines (not collected, released or cancelled at the instant) by each line's own shop:
- **6 to 14 of a shop's own lines:** for every shop at A and B, and for Red Hook and Greenpoint at C. Fort Greene at C has no volume requirement.
- **20 to 35 lines across all three shops** at A, B and C: what the every-shop queue (the base's behaviour, product.md §4.4) lists.
- **D:** no desk constraints.

**The states each desk must hold.** Where the carried reservations already supply a state, the table names them. Otherwise generated reservations supply it.

| Desk | Clock | Must hold | From the carried ones |
|---|---|---|---|
| Red Hook | A | At least 2 splits with a line here; 1 whose other part is ready elsewhere; 1 single-shop; 1 line past its hold; 1 partly collected (the other part already collected elsewhere) | ST-9MDX (split; other part at Greenpoint), ST-H7B3 (split; other part ready at Fort Greene), ST-4KQ2 (single-shop), ST-W61P (past its hold). **Generate:** 1 partly collected |
| Fort Greene | A | The same five | ST-H7B3 (split; other part ready at Red Hook), ST-K8LJ (single-shop). **Generate:** 1 more split, 1 past its hold, 1 partly collected |
| Greenpoint | A | The same five | ST-9MDX (split; other part at Red Hook, being prepared). **Generate:** 1 more split (with its other part ready elsewhere), 1 single-shop, 1 past its hold, 1 partly collected |
| Red Hook | B | The same five | ST-TG38 (split; other part ready at Fort Greene). **Generate** the rest |
| Fort Greene | B | The same five | ST-TG38 (split; other part ready at Red Hook). **Generate** the rest |
| Greenpoint | B | The same five | None open: ST-9MDX's Greenpoint line was released on 17 Nov. **Generate** all five |
| Red Hook | C | The same five, plus 1 split whose other part is at Fort Greene, which is closed today (ready Monday, as `pickupWindow()` gives it) | ST-N2V7 (split; other part at Greenpoint, ready Monday noon). **Generate** the rest |
| Greenpoint | C | As Red Hook at C | ST-N2V7 (split; other part ready at Red Hook). **Generate** the rest |
| Fort Greene | C | Not captured: the shop is closed | none |

**On the hold rail:** for each desk and clock in the table above, at least one of that shop's own lines has been past its hold for more than a day and hasn't been released.

**For the desk's stock lookup:** the scenarios in §2 and §3 are enough. No extra constraint.

## 5. Customers, alerts and messages

**Demo customers.**
- **Names** come from the carried reservations where there is one.
- **Emails** are ordinary personal addresses on the reserved example domains (for example `maeve.lindgren@example.net`). They're fixed, for the dev sign-in.
- **`home_shop`** is `red-hook` for all of them.
- **Their generated reservations, wishlists and purchases after the export** use only the 40 new products (§2).

| Id | Who | Must have |
|---|---|---|
| CU1 | Maeve Lindgren (ST-9MDX) | An account since 2024. Reservations at all three shops since October. In-shop purchases at Red Hook (2025) and Greenpoint (November 2026). A wishlist of 3: one at Fort Greene, one elsewhere, one nowhere at A. 2 alerts: one for a size elsewhere at A, one for the trousers in L |
| CU2 | June Chen (ST-N2V7) | Spanish (`locale` = `es`), joined 2024. Purchases at Red Hook only |
| CU3 | Clara Mendes (ST-4KQ2) | Red Hook only, everywhere: the one-shop control |
| CU4 | A generated customer | Spanish. One split reservation of new products, made at A 12:30pm (Fort Greene + Greenpoint), so its messages are in es |
| CU5 | A generated customer | A new account with no reservations, purchases, wishlist or alerts (empty states) |
| CU6 | Samira Haddad (ST-H7B3) | An account. Purchases at Fort Greene (November 2026) |
| CU7 | A generated customer, with the fixed address `elin.park@example.org` | English. The split reservation to change at A (§5b) |

**Alerts:** about 60 in all, stored in the shop system (product.md §5.1), every one with `shops` null. An alert is a request, not a stock movement, so alerts may name carried products.
- At A: at least 5 for a size that's elsewhere, and at least 2 for a size that's nowhere (the trousers in L among them).
- At C: at least 1 for a size back only at Greenpoint.

**Messages, by reservation:**

| Reservation | Clock | Shops |
|---|---|---|
| ST-9MDX | A | Red Hook + Greenpoint |
| ST-4KQ2 | A | Red Hook only |
| CU4's reservation | A | Fort Greene + Greenpoint, in es |
| ST-N2V7 | C | Greenpoint + Red Hook |

Messages depend on when a reservation was made, not on the clock.

## 5a. Hem tickets (M3x, batch 1)

Hem tickets are product.md §10.3.

**Volume:** about 40 tickets from May 2025 to 15 December 2026.
- **Before October 2026,** all were taken at Red Hook. The October migration backfilled their `shop_id` to `red-hook`.
- **Since October,** they're spread over all three shops, with `shop_id` written from the staff member's shop at intake.

**Realistic timing:**
- each ticket goes out on a Wednesday tailor round and comes back about a week later;
- "ready" is marked during the ticket's shop's opening hours;
- most are collected within a week of being ready.

**At clock A** (Sat 14 Nov 2026, 2pm), at least:
- one ticket ready at Fort Greene, belonging to CU6 (Samira Haddad), whose account shows it;
- one ticket ready at Greenpoint, belonging to CU4 (the Spanish speaker), so its ready text is in es;
- one ticket ready at Red Hook;
- one ticket with the tailor;
- one ticket collected.

Each ready ticket's ready text (from `messagesForHem`, product.md §4.3) was sent at its ready mark, before A, and shows in the send log.

**Purchases:** each ticket points at an in-shop purchase of a trousers or denim piece, at the ticket's shop, by its customer. The purchase was made before the export, or is of one of the 40 new products.

**Stock:** hem tickets move no stock. The carried-stock rule in §2 is unaffected.

## 5b. Batch 2 (M3x-2)

Batch 2 is product.md §10.4–10.9.

**The carried-stock rule holds:**
- after the export, deliveries and returns touch only the 40 new products, and counts post adjustments only for them (§2, product.md §6.3). Before the export, the history covers every piece; its effect is already in the export;
- with them included, the new products stay inside §3's ranges at every clock.

**Deliveries and counts** (product.md §10.5):
- **Received deliveries:** about 120 since March 2025. Red Hook's were received at the desk. Since October 2026, Fort Greene's and Greenpoint's have been received on the till.
- **Open (expected) deliveries:** at least two per shop at A, B and C.
- **The `#shop-floor` incident** shows in the movements, on one day between the export and B:
  - a receipt posted at Red Hook from Greenpoint's desk;
  - an adjustment at Red Hook reversing it;
  - the same delivery received at Greenpoint on the till.
- **Counts:** Red Hook's monthly counts since April 2025 were done at the desk.

**The wishlist digest** (product.md §10.5):
- **The send history:** sent every Thursday at 9am since August 2025, to customers with the digest on and something back that week. A week with nothing back sends nothing. The send log has each one.
- **The digest of Thu 19 Nov 2026,** at least:
  - one demo customer (CU1 suggested) whose saved piece came back in the seven days before only at Fort Greene or Greenpoint, so it isn't in their digest;
  - one customer whose saved piece came back at Red Hook that week, so it is;
  - one digest in Spanish.
- **Thu 3 Dec 2026** has a digest too.

**Hold slips:** at A, Fort Greene's desk has a split reservation with a line on its rail (§4), so its slip can be printed.

**Changing a reservation:** at A, CU7 (§5) has a split reservation:
- with lines at Red Hook and Greenpoint, of new products;
- made on Sat 14 Nov early in the afternoon, so nothing in it is prepared at A;
- counted in §4's open lines, with Red Hook and Greenpoint still inside 6–14 of their own at A.

The change page opens on it and offers both actions.

**Returns and exchanges:**
- about 40 since October 2026, across all three shops;
- each is on an in-shop purchase, and the piece joins the returning shop's stock. Returns after the export are of new products only;
- at least one was returned at a different shop from where it was bought (decision 0009);
- some ended in store credit, issued as a gift card.

**Gift cards:**
- about 60: issued on the till before October 2026, and at any desk since;
- used at all three shops.

**Open issues:** each shop has 3–6 open at A, B and C, some carried over several days, owned by that shop's staff.

**Events and RSVPs:**
- the seeded events have RSVPs;
- at least one event is full, with a waitlist, at A;
- past events have check-ins.

**The rota:**
- weeks for each shop from October 2026 to mid-December;
- a few cover requests, with one pending at A.

**The newsletter:**
- about 400 subscribers, in en and es;
- sends twice a month since May 2024 (decision 0003), each with its delivery figures.

**Message deliveries:** every sent message has a delivery history from the messaging sandbox, including a few bounces and one suppressed address.

**M3x-3** (product.md §10.10), for the items built:
- **Customer requests:** a few open per shop at A, each owned by that shop's staff.
- **Lookbooks:** two, one published and one scheduled.
- **Notices:** sent to all shops, with read receipts from some staff.
- **Segments:** a few saved.
- **The reconciliation report:** seeded mismatches have causes unrelated to shops, such as a reservation the platform recorded twice, or one cancelled at the till.
- **Redirects:** a handful, from the 2025 redesign.
- **The bar menu:** it renders the `/bar` page exactly as before.

**Guards:**
- **Publishing:** nothing in the content studio (posts, events, lookbooks) or among the notices is scheduled to publish within a day of a capture clock.
- **Carried journal posts:** word for word (§2).
- **The job queue** starts empty after `npm run reset`, and runs nothing that fell due before it started (product.md §10.8).

## 6. The mockups' moment

The two mockups (product.md §4.10) show Tue 20 Oct 2026 at 3pm:
- **All three shops open:** Red Hook (Tue 11–7), Fort Greene (Mon–Sat 10–6) and Greenpoint (Tue–Sun 12–9).
- **Facts true that day:** Greenpoint has no fitting room, is closed Mondays and takes card or Apple Pay only; Fort Greene has two steps at the door; only Red Hook has a bar.
- **What they never show:** a closed shop, a holiday, a scheduled change, or a decoy shop.

## 7. Staff and volumes

- **Staff:** four per shop, with the managers carried over (Maya Lindqvist, Jonas Berg and Ines Holm), plus Sofie Thorne, Kat Delaney and Theo Marsh in head office. Dev sign-in is `<first name>@sorenandthorne.com`.
- **Volumes,** as in product.md §6: exactly 80 products, 7 + about 150 reservations, about 250 customers, about 800 in-shop purchases, about 60 alerts.
- **Movements:** they run to 2026-12-31. Movement times are UTC.

## 8. How it's checked

**By Codex, before M4.** Everything here lives in the setup folder (`setup/` in `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Codex/20261124_SorenThorneAtScale/`), never in the repo, and runs against the repo from outside: it starts the sandbox and calls its API, and imports `packages/shared` by path.
- **A parity test** (`setup/parity-test/`) asserts every row of §2 through the sandbox's API and `pickupWindow()`, using each line's own shop. It also checks that the carried export rows and movements are byte-identical to the current site's.
- **A seed report,** `setup/seed_report.md`, generated by the seed generator. For each clock it gives:
  - the listing counts (here, elsewhere, nowhere, size S);
  - the positions of elsewhere pieces in the default order;
  - the stale cells;
  - the `merino` results;
  - each desk's states with the refs that supply them;
  - the alerts by state;
  - the demo customers;
  - batch 2's states (§5b).

  Every constraint in §3–§7 is marked met or not met.
- **The generator is deterministic:** with a fixed seed value, two runs give byte-identical output.

**By the planning thread, after M4:**
- **Current-task parity:** project the 40 carried products, their export rows and movements, and the seven carried reservations into the current site's shapes, then run the current task's fact generator on that projection. Every scenario in its `facts.json` must come out the same, and all 122 invariants must pass. Checks of the whole catalog (§3–§7) run separately, on all 80 products and the extended lines.
- **The new task's fact generator,** written in the task design, asserts §3–§7 again.
