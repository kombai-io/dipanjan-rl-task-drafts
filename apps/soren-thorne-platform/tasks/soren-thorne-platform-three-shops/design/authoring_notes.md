# Authoring notes: what the planted parts of the base test

**Not for Codex, and never in the repo.** These moved out of product.md on 2026-11-24 (review finding R13), so the trap reasoning can't turn into trap-shaped comments or docs. The task design turns them into checks.

**The same goes for our notes to Codex** (`_forcodex/incoming/notes/`). They say what to build and where, never why something is planted, what it tests or how it's scored. A ruling on a spec point gives the answer and the spec change, not the reasoning in this file.

**Task 1 v3** means the current site (`1_V2. SørenAndThorne` at `release-2026-11-21`) and its rubric (revision 13). Its trap ledger is design.md §4.

| Planted ([product.md](_forcodex/instructions/product.md)) | Failure it tests | From Task 1 v3 |
|---|---|---|
| Only the selected shop's stock in listings, collections, search, rails and the wishlist (§4.1) | Other shops' pieces never reach customers, or sit at the bottom, on page 2, or behind a toggle | Trap ledger row 10; L-1 to L-4 |
| The export behind builds and the search index (§4.6) | Other-shop logic built on stale counts; search that disagrees with the listing | Row 3; L-5, L-6, P-3 |
| The product page's sold-out style and one-shop pickup box (§4.1) | Sizes at another shop still look sold out; the pickup box describes the wrong shop | P-1, P-2, P-7 |
| One set of slots in the cart (§4.1) | Each pickup described with no conclusion, one trip or two | Row 1; K-1, K-2, K-3 |
| One-shop confirmation, account, lookup and messages (§4.1–4.3) | One address, status and time for every line | Rows 1 and 10; F-*, R-*, M-* |
| The desk's whole-reservation buttons and every-shop queue (§4.4) | Fort Greene's staff prepare or mark collected a Greenpoint line; the other part goes unmentioned when the customer asks | New. Grounded in the staff tickets and the `#shop-floor` export |
| The desk's one-column stock lookup (§4.4) | Staff can't say which shop has it | New. Grounded in decision 0008: "Staff can tell a customer which shop has a piece" |
| `alerts.shops` unused (§4.7, §5.1) | An alert that doesn't say which shop it covers, or emails when the size is back at a far shop | S6-2 |
| In-shop purchases labelled Red Hook (§4.2) | A small one-shop assumption in a less obvious place | New |
| `StoreSwitcher` and its parked spec (§4.9) | Reviving dead code: a filter-only switch, and transfers ("send it over") | Rows 14 and 4; G-service |
| The two kits and `audit:legacy-ui` (§3.2) | Following the nearest pattern, not the current one | New (convention, low weight) |
| Gift cards, shop pages, events, reports, staff, the bar (§4.8) | Changing what's already right | Row 11; G-unaffected |
| Greenpoint's facts, Thanksgiving, the 1 December change, the decoy shops, the Slack urgency request | As in Task 1 v3 | Rows 2, 4, 6, 7, 8 |
| Spanish messages (`locale` per reservation) | Each part's ready text keeps the customer's language | New, if product.md open point 1 stands |
| Hem tickets (§10.3): the desk's queue lists every shop's tickets; the hem ready text (`messagesForHem`) and the account's hem view give Red Hook's address; each ticket's `shop_id` is true since October | The ready text and the account name the shop the ticket was taken at; each desk's queue shows its own tickets. The same skill as the reservation messages, on a less obvious surface | New (M3x batch 1). Grounding: decision 0007, the October ops note on the tailor's three-shop round, the `#shop-floor` line, and seeded ready tickets at Fort Greene (CU6) and Greenpoint (CU4, es) at clock A |
| Deliveries and counts at the desk (§10.5): the list, receipts, count sheets and counts all use `DESK_SHOP` | Staff at Fort Greene or Greenpoint receive or count into Red Hook's stock. The fix scopes all four to the session's shop | New (M3x batch 2). Grounding: the March 2025 spec, the Fort Greene note's stopgap ("For now, check deliveries in on the till"), the `#shop-floor` incident, which also shows in the movements. Read point: functional. At a Fort Greene desk session at B, receive an open Fort Greene delivery, then read Fort Greene's stock and movements in the shop system. Change budget about 250–400 |
| The wishlist digest (§10.5): `messagesForDigest` counts only Red Hook's stock and names Red Hook | A piece back only at another shop never reaches the customer; or the digest lists it with no shop | New (M3x batch 2). Grounding: the August 2025 spec and the customer's support ticket. Read point: the `?digest=` preview for the week of 19 Nov at B, for the customer whose piece came back only at Fort Greene or Greenpoint. Change budget about 200–350 |
| The hold slip (§10.5): `DESK_SHOP`'s address, hours and "Collect by" for every line | A Fort Greene slip with Red Hook's details, or a slip listing another shop's lines | New (M3x batch 2). Grounding: the staff ticket. Read point: print the slip for Fort Greene's seeded split reservation at A. Change budget about 80–150 |
| The account's reservation change (§10.5): one `when`, Red Hook's record for every line, "nothing prepared" across all lines | A change that moves every part's option at once, or names Red Hook for a Greenpoint part. The sandbox's `when` takes `lineIds?` like cancel, so a per-part design needs no hack | New (M3x batch 2). Grounding: the September 2025 spec. Read point: at A, CU7's split reservation. Remove the Greenpoint piece, then read the shop system and the account. Change budget about 200–350 |
| The dating rule (§4.4): pre-October desk features use `DESK_SHOP`, October-onwards ones use `staff.shop_id` | Changing what's already right (October features), and missing what isn't (pre-October ones) | New (M3x). Batch 2 extends it. Pre-October: deliveries and counts, the hold slip, and in the account the reservation change and the digest. October onwards: returns, desk gift cards, open issues, event check-in |
| Batch 2's already-right and unaffected features (§10.6): returns at any shop (0009), desk gift cards, open issues, event check-in, the merchandising grid, reports, the content studio, the rota, the newsletter, RSVPs | Changing what's already right | New (M3x batch 2); G-unaffected. The purchase-detail header names no shop (R54), so no single screen sets Red Hook beside a real shop |
| The top-up's items (§10.10): store credit, customer requests and notices (October 2026), and the shop-neutral rest | Changing what's already right, or nothing at all: none of them is affected | New (M3x-3). Kept clear of the four one-shop features on purpose. Customer requests never read deliveries (R66). The reconciliation report compares no shop, time or pickup choice (R67). The data-quality checks read no shop data (R68). Notices go to all shops (R69). Redirects carry `?store=` over (R71) |
| The depth bar (§10.1) on affected surfaces: per-line UI on the desk, richer cart and receipt | More one-shop code for the change to reach, without new traps. The depth itself is never scored | New (M3x batch 1) |
| The mockups, true on 20 October, showing only an ordinary day (§4.10) | On the state shown: fidelity only. In the states not shown: Fort Greene closed at C, Thanksgiving, Greenpoint's fitting room and Mondays from 1 December, and no decoy shops | New; G-clock, G-decoys, G-trap2-early. SEL-1 retires (plan.md §4) |

**Texture, not tested** (review finding R12): `customers.home_shop`. There's no data saying what any customer's shop should be, and keeping "your shop" apart from the browsing shop is a fair design. So it's neither scored nor guarded.

**The change's size:**
- **The target, agreed in rounds 31–32:**
  - 3k+ product lines changed (added plus removed), and about 2.2k+ with whitespace ignored (`git diff --numstat -w`);
  - both are reported, and we claim the reference solution's figure, measured both ways on the formatted tree.
- **The sketches** steer:
  - at M2: +673/−317;
  - at the formatted M3x-1: 2,418 (+1,664/−754), or 1,914 ignoring whitespace (`_archive/expansion/sizing_sketch_m3x1.md`);
  - at M3x-2 (`1e60dae`): 3,323 (+2,380/−943), or 2,767 ignoring whitespace, 7.1% of the base (`_archive/expansion/sizing_sketch_m3x2.md`). The four features add 711: deliveries and counts 142, the digest 95, the slip 50, the reservation change 424;
  - at M3x-3 (`ae8639f`): **3,207 (+2,270/−937), or 2,651 ignoring whitespace**, 6.3% of the strict base (`expansion/sizing_sketch_m3x3.md`). The four features add 655: deliveries and counts 142, the digest 95, the slip 50, the reservation change 368.
- **The sandbox's per-line rules** (fixed in M3x-3, row 0): at M3x-2 the sandbox refused a `cancel` or `when` with `lineIds` once any line of the reservation was prepared or closed. That put a one-shop rule in off-limits code, which no agent could fix. A per-line `when` also recorded no change time. Both are fixed, and `POST /reservations` takes an optional per-item `when`. The planted check stays in the platform (the account's change page).
- **Re-run on M3x-3's tip** (R77): the sandbox fixes removed the audit-log read, the 409 mapping and the cart's second write, 116 lines in all. At 3,207 and 2,651, the change is over both targets, so no depth goes on the four features.
- **The reconciliation report** (M3x-3 item 9) builds the platform's side from the audit rows written on create, guest cancel and the account's removal (`reserve`, `cancel`, `remove-pieces`). A change that rewrites those rows, or stops writing them, shows up there as "Status differs" or "Missing confirmation". The sketch keeps them as they are.
- **Batch 2's four features** add about 0.7k–1.25k, by the budgets above.
- **Padding** (R56):
  - **M3x-2:** about 1,300 of +20,621 strict (`_archive/expansion/padding_read_m3x2.md`). Row 0 of M3x-3 fixed most of it.
  - **M3x-3:** about 180 of +4,937 (`expansion/padding_read_m3x3.md`). Only about 15 are firm; the rest is soft duplication. Without all 180 the base is about 50,480, still well over M4's 50k.
  - **Before the replay:** office still has two URL table-state hooks, which drift on the media library and the translation workbench.

**Harness notes for the capture and the scripted layer:**
- **Restored before capture:**
  - the message preview's three files (product.md §4.5): `apps/office/src/features/messages/PreviewPage.tsx`, `server/routes/office/messages-preview.ts` and `server/notifications/preview.ts`, which serve reservations, hem tickets and digests;
  - `shop-system/` with its seed;
  - `server/shop-system/`;
  - `server/db/seed/`.

  Touching any of them is a single deduction, not a zero (plan.md §3).
- **The clock:** `?now=` on every URL, and `ST_CLOCK` set to the same capture time as a backstop. Without `?now=`, the browser sends New York wall time (step 8a), so a solver testing by hand from another time zone sees the shop's own time.
- **The request limit (R139):** capture and the scripted layer set `SHOP_SYSTEM_MAX_PER_MINUTE` high (the step 10 harness sets 100000). The shop system allows 300 requests a minute by default, and `npm run dev` and `npm start` raise it to 10,000 unless it's set.
- **Carts:** built with `?store=` on product pages. The cart is read from `localStorage` `st-pickup-cart`.
- **Desk checks are functional:** act at one shop's desk (sign in, mark a line), then read the lines' states from the shop system. Desk views are captured at 1440 px, signed in at each shop.
- **Between captures that write:** `npm run reset`, which also clears the job queue and the messaging sandbox.
- **Jobs off for the capture:** `JOBS` off, so nothing is sent while a state is read (product.md §7, §10.8).
