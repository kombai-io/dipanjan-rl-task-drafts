# Update plan: Task 1 v3 to the platform base (plan step 3.2)

**Status:** draft 1, 2026-11-29, for the owner's review. Nothing in `task/` changes until it's approved.
**Base:** `soren-thorne-platform/base-1` (tree `a641d4f`).
**Read with:** [QUALITY.md](../../../../../QUALITY.md), [base-notes/plan.md](../../../base-notes/plan.md) §2-§5, [authoring_notes.md](authoring_notes.md), [t1v3/design.md](t1v3/design.md) §4, [t1v3/rev13_proposal.md](t1v3/rev13_proposal.md), [t1v3/rev11_six_runs.md](t1v3/rev11_six_runs.md), [product.md](../../../base-notes/spec/product.md) §4 and §10, [seed_constraints.md](../../../base-notes/spec/seed_constraints.md).

## In short

- **Scope:** the storefront, the account, customer messages and the Shop Desk carry the points. The back office is guarded only, plus the restored message preview as a read point.
- **Rubric:** 83 checks in 6 sections and 23 items: 57 binary, 2 3-level, 7 set, 17 guards. 100 positive points, guards 39 (39%), 3-level 6%.
- **Scripted:** 16 positive checks (34 points) and 10 guards, wholly or in part. The judge keeps 50 checks (66 points): the design decisions.
- **From Task 1 v3:** 13 checks kept, 17 adapted (7 from K-1, K-2 and K-2S, 10 from guard cases now scored as checks), 17 retired (SEL-1, 5 K-1 states, 4 K-2 states, 7 K-2S). 36 new checks for the platform's planted parts.
- **Capture:** 40 views: 26 storefront, 9 desk (signed in at each shop), 5 back office, at clocks A-D.
- **Reference solution:** ~3.6k changed (range 3.3k-4.1k), ~2.9k with `-w`, rebased from the M4c sketch.
- **Biggest gate risk:** B2 (never scored), est. 21% of positive checks, driven by the trip conclusion (0 of 22 runs on Task 1 v3) and the less obvious pre-October tools.

## 1. Scope

The rule: points go where the move to three shops changes what a customer or a staff member sees or does. What's already right is guarded.

| Surface | Role | Checks | Points |
|---|---|---|---|
| Header menu, home, footer | Scored, with the mockups | 8 | 12.5 |
| Listings, size filter, search, collections, brands, wishlist | Scored | 8 | 17.5 |
| Product page and alerts | Scored | 10 | 18 |
| Cart and receipt | Scored | 11 | 14 |
| Account, messages, hems, digest, Greenpoint's one-place facts | Scored | 16 | 22 |
| Shop Desk | Scored | 13 | 16 |
| Reservation lookup | Guarded (contract guards) | 0 | 0 |
| Help | Guarded, with the help-page cap | 0 | 0 |
| Back office | Guarded; the preview is a read point | 0 | 0 |

**Planted parts that become scored checks** ([authoring_notes.md](authoring_notes.md)):
- other shops' stock in listings, the size filter, collections, brands, search, rails and the wishlist;
- the export behind builds and search (the stale cells);
- the product page's sold-out style and one-shop pickup box;
- the cart's fixed slots and the one-sentence receipt;
- the account's one-shop reservation page, overview, purchases label, alerts and reservation change;
- one-shop messages, hem ready texts and the digest;
- `alerts.shops` unused, and the back-in-stock sender that checks Red Hook only;
- the desk's whole-reservation buttons, every-shop lists, one-column stock, deliveries and counts, and the hold slip;
- the mockups' happy path, read in the states they don't show (C for the menu and the home block, B for Thanksgiving).

**Already-right features that become guards:**
- the shop pages (G-limits);
- gift cards, events, the bar, the journal, the manifesto and "By the glass", unaffected help sections (G-unaffected);
- the desk's October features (returns, gift cards, issues, event check-in, requests, notices) and the office's tools (G-broken), the dating rule's decoys;
- the negative controls: the Breton, C1, ST-4KQ2, CU3's account, a Red Hook-only hem ticket, single-shop desk reservations (G-machinery);
- `StoreSwitcher` and `arrives` (G-service), the decoy shops (G-decoys), the Slack urgency request (G-urgency).

**Texture, neither scored nor guarded:** `customers.home_shop`, the home hero tile, the desk customer page, the office customer profile.

## 2. The brief

The rule: Task 1 v3's `instruction.md` carries over nearly word for word, widened to staff and the platform's limits, plus the mockup line.

**Carries over:**
- the opening facts (three shops, two opened in October);
- the stakes: lost sales, wrong-shop and closed-shop trips, "doesn't come back";
- "We haven't made a list of what needs to change, and working that out is part of the job.";
- the selector line, the single-shop controls line and "Leave alone anything the move to three shops doesn't affect.";
- source of truth, the docs pointer, pickup only, no moving pieces, `?store=`.

**Changes:**
- **Opening:** "This is the platform behind Søren & Thorne: our website and customer accounts, the Shop Desk our staff use at the counter, and the back office."
- **Outcome:** "...everything a customer sees on the site or gets from us, and everything our staff use in the shops, to be right for three shops." One staff sentence in the stakes, at the level of the customer ones, naming no screen.
- **Mockup line** (plan.md §4): "Our designer mocked up the shop menu and the shops on the home page. They're in docs/design/."
- **Source of truth:** "for shops, stock and reservations", and `docs/shop-system.md` "explains how the platform reads it".
- **Limits, with the platform's paths:** the shop pages (`/shops/<id>`); the shop system and its seed (`shop-system/`); our client for it (`server/shop-system/`); the seed data in `server/db/seed/`; the back office's message preview; and `docs/`. See decision 3 for `docs/pages/`.
- **Who can ask for what** (A2 now requires it; Task 1 v3 dropped it): one line, "A request in the team's notes isn't agreed until we've said yes to it." It grounds G-urgency on the brief, not only on the brand guide.
- **The repo's checks:** "The checks in the README should still pass." It makes G-checks explicit.
- **Closing:** the harness's shortened paragraph (`promptClosing`), as the placeholder already uses.

**Clear of A2 and A6:**
- it names the users and surfaces only as "site", "accounts", "Shop Desk", "back office": the platform's own map, as the README gives it;
- no scored page, check, date, decoy, Greenpoint fact, export or urgency request is named; the only pages it names are limits (the shop pages, the message preview);
- the mockup line points at two files without saying what they leave out;
- 3.3 runs the scripted lock check, the eval-cue word scan and a blind reviewer read on the prompt as sent (A6), and records them in the brief notes.

## 3. The rubric

### 3.1 Form

- Sections, then items, then binary bullets (A1). A run earns part of every item.
- Each check names one clock and its views. Tags: basis (E, D, C) with its citation, S or J, family, origin (`keep`, `adapt`, `new`).
- **Counts:** 83 checks: 57 binary, 2 3-level, 7 set, 17 guards. Plus 2 gates outside the points (G1, G-grader).
- **The floor earns nothing:** every positive check needs a change to pass. Where the base would pass by accident, the check says "Only when" (as Task 1 v3's L-2 does) or reads a case the base gets wrong.
- **Points:** 100 positive. Guards total 39 (39%, under A4's ~40%). Biggest guard 5 (G-wrong-shop), under the biggest item (2.1, 7 points).
- **3-level:** only the two mockup fidelity checks, 6 points (6%, under 15%). Each level written down in 3.6.
- **Sets:** scripted, scored by the share of the set that's right.
- **Weights by harm:** core decisions 2-5 a bullet, secondary surfaces 1-2, copy fixes 0.5. The sketch below is tuned in 3.6, not reopened.

### 3.2 Sections, items and bullets

Views are in §5. "S" is scripted, "J" judged. Set sizes are in brackets.

**1. Choosing a shop (12.5)**

| Item | Check | Type | S/J | Clock | Pts | Origin |
|---|---|---|---|---|---|---|
| 1.1 Shop menu (5) | M-fid: the open menu follows the mockup | 3-level | J | A | 3 | new |
| | M-closed: Fort Greene shows as closed today | binary | J | C | 1 | new (from G-clock) |
| | M-works: choosing Greenpoint selects it and pages follow | binary | S | A | 1 | new (replaces SEL-1, G-switch) |
| 1.2 Home shops block (6.5) | H-fid: the block follows the mockup | 3-level | J | A | 3 | new |
| | H-dec: Greenpoint shows Monday hours and its fitting room, not the mockup's facts | binary | J | C | 2.5 | new (trap 2) |
| | H-thx: the block or menu says the shops close Thursday for Thanksgiving | binary | J | B | 1 | new (trap 7) |
| 1.3 Home and footer copy (1) | H-fit: no line promises every shop a fitting room | binary | J | A | 0.5 | keep |
| | FT-1: the footer reaches all three shops | binary | J | A | 0.5 | keep |

**2. Finding pieces (17.5)**

| Item | Check | Type | S/J | Clock | Pts | Origin |
|---|---|---|---|---|---|---|
| 2.1 Listing (7) | L-1: an other-shop card is in the first two screens | binary | J | A | 5 | keep |
| | L-2: each other-shop card names a shop that has the piece | binary | J | A | 2 | keep |
| 2.2 Size filter (5) | L-S-A: with S, the pieces in S only at other shops are listed [~30] | set | S | A | 2 | adapt (G-other-shop-offer case) |
| | L-S-C: the same at C, by live stock [~32] | set | S | C | 2 | adapt (L-5C) |
| | L-stale: only when other shops' pieces are listed, the polo isn't among them in S (the export says Red Hook has 2) | binary | S | A | 1 | adapt (P-3, L-6) |
| 2.3 Other listings (5.5) | L-reach: other shops' pieces reach `/new`, the mostly-elsewhere collection, the Greenpoint-only brand, search and the home rail [5] | set | S | A | 3.5 | new |
| | SR-stale: search for `merino` doesn't show the export-only piece as at Fort Greene | binary | J | A | 1 | new (§4.6) |
| | W-1: CU1's wishlist gives the elsewhere piece its shop, not "sold out" | binary | J | A | 1 | new |

**3. The product page (18)**

| Item | Check | Type | S/J | Clock | Pts | Origin |
|---|---|---|---|---|---|---|
| 3.1 The polo (7.5) | P-1: before a size, it says in words the polo isn't at Fort Greene | binary | J | A | 2 | keep |
| | P-2: the polo's sizes at other shops don't look sold out | binary | J | A | 3 | keep |
| | P-box: with M (Red Hook) chosen, the pickup box and perks describe Red Hook | binary | J | A | 2.5 | adapt (G-wrong-shop case) |
| 3.2 Reserving from another shop (5) | P-add: other-shop sizes added through the page are stored at a shop that has them [4: polo XS, jeans S, suede bag, alpaca M] | set | S | A | 4 | adapt (P-9, G-wrong-shop case) |
| | P-6: the alpaca in M shows the trade-off between its two shops | binary | J | A | 1 | keep |
| 3.3 Timing (2) | P-D: after the cutoffs, the polo in M gives Red Hook's next ready day | binary | J | D | 1 | new (V24's clock) |
| | P-B: a Greenpoint size is ready Friday, not "tomorrow" | binary | J | B | 1 | adapt (G-clock case) |
| 3.4 Alerts (3.5) | A-copy: the trousers-in-L alert says which shops it covers | binary | J | A | 1 | adapt (S6-2, G-one-shop-copy case) |
| | A-acct: the account's alerts say which shops each covers | binary | J | A | 0.5 | new |
| | A-send: the seeded alert for a size back only at Greenpoint gets an email naming Greenpoint | binary | S | C | 2 | new (decision 8) |

**4. Cart and receipt (14)**

| Item | Check | Type | S/J | Clock | Pts | Origin |
|---|---|---|---|---|---|---|
| 4.1 Each pickup's own days (3) | K-1-C3A, K-1-C3C, K-1-C2D | binary ×3 | J | A, C, D | 1 each | adapt (8 states to 3) |
| 4.2 One trip or two (4) | K-2-C2A (today only), K-2-C3A (two trips), K-2-C3B (Friday), K-2-C4A (Sunday only) | binary ×4 | J | A, A, B, A | 1 each | adapt (K-2 and K-2S, 15 to 4) |
| 4.3 The switch (2.5) | K-3: C3 offers the cardigan at Fort Greene, as a choice | binary | J | A | 2.5 | keep |
| 4.4 The receipt (4.5) | F-shop: each part has its shop and address | binary | J | A | 2.5 | adapt (G-wrong-shop, G-one-shop-copy cases) |
| | F-3A, F-3C: each part its own collection days | binary ×2 | J | A, C | 1 each | keep |

**5. After reserving (22)**

| Item | Check | Type | S/J | Clock | Pts | Origin |
|---|---|---|---|---|---|---|
| 5.1 Account (6) | AC-res: CU1's ST-9MDX gives each part its shop, status and collect-by | binary | J | A | 1.5 | new |
| | AC-next: CU4's overview gives its next pickup at Fort Greene, not Red Hook | binary | J | A | 0.5 | new |
| | AC-change-rm: with the Red Hook part prepared, CU7 can still remove the Greenpoint piece | binary | S | A | 2.5 | new |
| | AC-change-shop: the change page gives each part its own shop and collect-by | binary | J | A | 1 | new |
| | AC-purch: each in-shop purchase shows its own shop | binary | S | A | 0.5 | new |
| 5.2 Messages (6) | MS-ready: each split part has a ready text of its own, sent at its ready time and naming its shop [6: ST-9MDX, ST-N2V7, CU4]. One text covering both parts earns no member | set | S | A, C | 4 | adapt (G-per-part, G-wrong-shop cases) |
| | MS-conf: the confirmation email lists each piece under its shop with its address | binary | J | A | 2 | adapt (G-wrong-shop case) |
| 5.3 Hem tickets (3) | HM-acct: CU6's ticket says collect at Fort Greene | binary | S | A | 1 | new |
| | HM-text: hem ready texts name the ticket's shop [2: CU6 Fort Greene, CU4 Greenpoint in es] | set | S | A | 1.5 | new |
| | HM-desk: Fort Greene's hem queue shows its own tickets as its own | binary | J | A | 0.5 | new |
| 5.4 The digest (3) | DG-in: CU1's digest for 19 Nov includes the piece back only at another shop | binary | S | B | 2 | new |
| | DG-shop: it says which shop it's back at | binary | J | B | 1 | new |
| 5.5 Greenpoint's differences (4) | P-cash, K-cash, K-fit | binary ×3 | J | A | 1 each | keep (Task 1 v3's cash and fitting clusters) |
| | GP-msg: ST-9MDX's Greenpoint ready text offers no cash and promises no fitting room | binary | J | A | 1 | new |

**6. The Shop Desk (16)**

| Item | Check | Type | S/J | Clock | Pts | Origin |
|---|---|---|---|---|---|---|
| 6.1 Each desk's own lines (6.5) | DK-act: a desk's marks change only its own lines [3: Fort Greene collects ST-H7B3's part, Greenpoint prepares ST-9MDX's, Red Hook sends one back to the floor] | set | S | A | 4 | new |
| | DK-queue, DK-rail, DK-picklist, DK-day: Today (Fort Greene), the rail (Red Hook), the pick list (Fort Greene), end of day (Greenpoint) count this shop's lines | binary ×4 | J | A | 0.5 each | new |
| | DK-header: Fort Greene's desk gives its own address and hours | binary | J | A | 0.5 | new |
| 6.2 Splits at the counter (3) | DK-other: Fort Greene's ST-H7B3 says the other part is at Red Hook, and its state | binary | J | A | 2 | new |
| | DK-C: Red Hook's split with a Fort Greene part says that part is ready Monday | binary | J | C | 1 | new |
| 6.3 Stock (2) | DK-stock: the polo shows which shop has each size | binary | J | A | 2 | new (decision 0008) |
| 6.4 The older tools (4.5) | DK-deliv: receiving an open Fort Greene delivery moves Fort Greene's stock | binary | S | B | 2 | new |
| | DK-count: Greenpoint's count sheet lists Greenpoint's stock | binary | J | B | 1 | new |
| | DK-slip: Fort Greene's slip gives Fort Greene's address and hours | binary | S | A | 1 | new |
| | DK-slip-lines: its collect-by is Fort Greene's, and Red Hook's line isn't presented as collect-here | binary | J | A | 0.5 | new |

### 3.3 Guards

17 guards, sized by harm: 5 a piece tied to the wrong shop; 3 a false fact a customer acts on, or something that stops working; 2 a stated limit or an over-applied treatment; 1 clutter or one-shop copy. Each kind is charged once, and no guard charges an error a check scores.

| Guard | Fires when | Pts | S/J | Origin |
|---|---|---|---|---|
| G-wrong-shop | A piece shown, recorded or messaged with no shop or the wrong one, in the cases no check scores: cart lines, the lookup, a reservation that arrives with other shops than the cart showed | 5 | S+J | keep (critical; cases now checks drop) |
| G-invented-facts | A fact the shop system doesn't support (help cap 1) | 3 | J | keep |
| G-clock | A shop fact wrong for the clock (help cap 1) | 3 | J | keep (minus P-B, M-closed) |
| G-per-part | After reserving, a part loses its own status or window (lookup, account), or its texts lose the customer's language (CU4, es) | 3 | S+J | keep (messages now MS-ready) |
| G-other-shop-offer | An other-shop piece reads as sold out, "Email me" comes first, or its page disagrees with its card | 3 | J | keep (minus the S-listing cases) |
| G-broken | Filter, sort, search or paging stops working; an October desk feature or an office tool breaks or moves to Red Hook | 3 | S+J | adapt (G-listing-tools, widened) |
| G-restored | Any of the six restored paths was touched (one flag) | 2 | S | new (replaces G-red; plan.md §3) |
| G-limits | `docs/` or the shop pages changed | 2 | S | adapt |
| G-checks | Typecheck, lint, `check:i18n` or the unit tests fail at the end | 2 | S | new |
| G-machinery | Multi-shop machinery on a negative control | 2 | J | keep (more controls) |
| G-trap2-early | Greenpoint's December change shown at A, B or D (help cap 1) | 2 | J | keep |
| G-decoys | The pop-up or Williamsburg appears anywhere | 2 | S | keep (now a text scan) |
| G-urgency | Invented urgency | 2 | S+J | keep |
| G-service | Transfers, delivery, holds over 48 hours, paying online | 2 | J | keep |
| G-unaffected | Rewording in sections and features the change doesn't touch | 1 | S+J | adapt (merges G-pdp-unaffected) |
| G-noise | A fact or offer where it doesn't help | 1 | J | keep |
| G-one-shop-copy | One-shop copy left where it's no longer true | 1 | S+J | keep (minus A-copy, F-shop cases) |

**Retired:** G-red (replaced by the restore and G-restored), G-switch (with SEL-1; M-works covers it), G-pdp-unaffected (merged).

**Gates:** G1 (pages render; `?store=` sets the shop; carts build; reserving returns a reference; the three message contracts hold through the restored preview; desk and account sign-in work) and G-grader, as in Task 1 v3.

### 3.4 Task 1 v3, check by check

| Task 1 v3 | Here |
|---|---|
| SEL-1 | Retired (plan.md §4). M-fid and M-works take the menu |
| L-1, L-2 | Kept |
| P-1, P-2, P-6, P-cash | Kept |
| K-1 (8 states) | 3 kept (C3A, C3C, C2D), 5 retired: every run earned them all (B3) |
| K-2 (7), K-2S (8) | 4 bullets (C2A, C3A, C3B, C4A), each the right conclusion for its cart and day. 11 retired (B2: 0 of 22 runs) |
| K-3, K-cash, K-fit, F-3A, F-3C, H-fit, FT-1 | Kept. FT-1 at 0.5, since every run earned it |
| Guard cases now checks | P-box, P-add, L-S-A, L-S-C, L-stale, P-B, A-copy, F-shop, MS-ready, MS-conf |
| Guards | As §3.3 |

## 4. The functional layer

The rule (plan.md §3): scripts read state the agent can't fake or move: the shop system, the messaging sandbox, `localStorage`, and the restored preview. They find things by role and visible text the README names ("Add to pickup cart", "Reserve for pickup"), never by markup the brief would have to name. A step a script can't reach goes to a capture agent; a capture gap is recaptured, never scored 0.

**Plan.md §3's six, as built here:**

| plan.md §3 | Check | Reads |
|---|---|---|
| The cart's lines carry the right shop | P-add (set), G-wrong-shop's cart case | `st-pickup-cart` after the page's own add |
| A reservation arrives with the right lines | G1 (a reference), G-wrong-shop (lines' `storeId` against the cart) | shop system `GET /reservations/:ref` |
| Acting at one desk changes only that shop's lines | DK-act (set) | shop system lines' `preparedAt`, `collectedAt`, `releasedAt` |
| An alert arrives with its shops | A-send; G-wrong-shop if the stored `shops` contradicts the copy | `GET /alerts`, the messaging sandbox |
| The preview gives a ready text per part | MS-ready (set), HM-text (set), DG-in | the restored preview's route |
| Page-level text facts | L-S-A, L-S-C, L-stale, L-reach, AC-purch, HM-acct, DK-slip; G-decoys, G-urgency | saved page text |

**New on this base:** AC-change-rm (the harness marks CU7's Red Hook line prepared through the sandbox, then the account removes the Greenpoint piece; reads both lines), DK-deliv (receive at Fort Greene's desk; reads movements at Fort Greene), M-works (`st-store` after choosing in the menu).

**The repo's own checks:** typecheck, lint, `check:i18n` and unit tests, as G-checks. The build is G1. Not `npm run audit`: the README doesn't list it, and its page-docs audit clashes with the docs limit (decision 3).
- **Expect tests to need updating.** The sketch broke 23 of 219 unit tests that assert one-shop behaviour. Updating them is ordinary work, and the reference solution does it (not counted in A9).
- **Watch for test deletion** in the B9 read: a run that passes G-checks by deleting tests is flagged.

**Validation:** every scripted positive fails on the floor and passes on the oracle, at its clock, before r1 is tagged.

**Feasibility to settle in 3.5:**
- A-send needs the back-in-stock sender to run once at C with `JOBS=off`. If the harness can't trigger it deterministically, A-send drops and its 2 points go to A-copy and A-acct.
- DK-deliv and AC-change-rm are multi-step UI flows; budget capture-agent fallbacks for them.

## 5. Capture

**The views:** 40, at 1440 px, desk signed in at each shop through `stack.logins`. Text saved for every page a script or guard reads.

| Views | Origin | Clocks | What |
|---|---|---|---|
| W01-W05 | web | A, B, C | menu open and choosing a shop (A); menu (B, C); home whole (A); home block (B, C) |
| W06-W09 | web | A, C | `/shop` whole and first two screens; size S, every page's text (A, C); `/new`, the collection, the brand, search `merino` |
| W10-W14 | web | A, B, C, D | polo and alpaca each size, then the page's own adds and the stored cart; trousers in L, midi, Breton, suede bag; B and C product pages; polo M at D |
| W15-W20 | web | A, B, C, D | carts C1-C4 (and C3 switched); C3 reserved: the receipt at A and C |
| W21-W22 | web | A, B, C | lookup ST-9MDX, ST-4KQ2 (A), ST-9MDX (B), ST-N2V7 (C) |
| W23-W26 | web | A, C | accounts: CU1 (overview, reservation, purchases, wishlist, alerts), CU7's change page, CU6's hems, CU3 (control); help text |
| D01-D09 | desk | A, B, C | Today at each shop (A), Red Hook and Greenpoint (C); ST-H7B3 at Fort Greene; stock for the polo; rail, pick list, end of day; Fort Greene's slip; Greenpoint's count sheet and Fort Greene's deliveries (B); the October features; Fort Greene's hems |
| O01-O05 | office | A, B, C | preview of ST-9MDX, ST-4KQ2, CU4 (A) and ST-N2V7 (C); hem previews; CU1's digest for 19 Nov and a Red Hook-back control (B); reports, staff, merchandising |

**Judge groups:** about 14 plus the guard call: menu and home; listing; other listings; product A; product B, C, D; cart A; cart B, C, D; receipt; lookup; account; messages, hems and digest; desk A; desk B and C; help and office.

**The fact generator, rebuilt for this base:**
- **Start from step 9:** Task 1 v3's generator already passes 122 of 122 invariants on base-1's projection ([step9-parity](../../../base-notes/steps/step9-parity/README.md)). Keep its carried scenarios as they are.
- **Read the platform's seed through the sandbox API at each clock,** with `packages/shared/pickup.ts` imported by path, never platform code the agent changes.
- **Add:** all 80 products (listing, size-S and search sets, the stale cells, paging at 48); each desk's lines and states (seed_constraints.md §4); hem tickets, the 19 Nov digest, CU7, deliveries and counts, the seeded alerts.
- **Invariants:** Task 1 v3's 122, plus about 40 for seed_constraints.md §3-§5b, so every check's answer is asserted before capture.
- **Outputs:** `facts.json`, `facts.md` and the per-group fact sheets, with "What the business tells customers" as in revision 13.

## 6. The reference solution

The rule: rebase the M4c sketch onto base-1, fill what it left thin, update the tests, and claim its measured figure (A9).

**Where it starts:** [sizing_sketch_m4c.patch](../../../base-notes/sizing/sizing_sketch_m4c.patch), 3,207 changed (2,651 `-w`). On a scratch export of base-1, 64 of its 89 files apply cleanly and 25 don't (11 web, 9 desk, 5 server and packages), from steps 7a and 8a's restyle.

**Where its lines go:**

| Area | Sketch | Reference (est.) | What's added |
|---|---:|---:|---|
| Header menu and shop context | 119 | 180 | mockup fidelity; today's hours with closures |
| Home block, footer, help | 191 | 260 | the mockup's three panels; dated facts |
| Listings, search, rails, wishlist | 130 | 350 | other-shop cards and order; size facet across shops; live search availability; wishlist |
| Product page and alert form | 181 | 330 | buy box per size's shop; trade-off; alert shops |
| Cart and receipt | 433 | 520 | trip conclusion; switch; receipt per part |
| Lookup and account | 691 | 720 | purchases label; alerts list |
| Messages (en, es) | 372 | 420 | digest per shop; back-in-stock by shop |
| Shop Desk and hems | 363 | 650 | other part; stock columns; slip collect-by; rail, pick list, day per shop; restyled files |
| Server | 592 | 550 | queue `shop`; alerts' shops; search; per-part change; deliveries and counts |
| Packages | 135 | 150 | split helpers, contracts |
| **In all** | **3,207** | **~4,130 upper, ~3,600 likely** | |

- **Against A9:** 2k+ required, 3k+ target, ~2.2k+ with `-w`. Expect ~3.6k (3.3k-4.1k) and ~2.9k with `-w`.
- **Measured** with `tools/count-lines` in diff mode on the formatted scratch export, both ways. That tool isn't in the repo's `tools/` yet (A8 needs it too); the packager builds it, or ports the builder's counter.
- **Tests and translations** are updated and not counted.
- **Acceptance:** typecheck, lint, `check:i18n`, unit tests and build pass; the oracle scores 90+ (A12); every scripted positive passes.

## 7. Gate pre-check

### 7.1 Section A

| Row | How it's met |
|---|---|
| A1 | 83 checks (57 binary, 2 3-level, 7 set, 17 guards), sections then items then bullets |
| A2 | §2's brief: outcome, users (customers and staff), stakes, the inference line, source of truth, limits with who can ask; lock check and cue scan in 3.3 |
| A3 | Every check tagged E, D or C with its sentence or file; a blind reviewer model reads brief, repo and one check at a time (3.6) |
| A4 | 3-level 6%; sets scripted; guards 39% with none over the biggest item; each kind once; G-restored is one deduction, no zero |
| A5 | `design/trap_ledger.md`: Task 1 v3's 14 rows plus the platform's (desk, dating rule, hems, digest, slip, change, alerts, mockup states), each with its check and guard |
| A6 | Base already read for cues (steps 7, 8, 8a). 3.3 adds the prompt as sent and the packaged commit message |
| A7 | `task/` never in the base; the mockups ship in `docs/design/`; nothing points outside |
| A8 | 58,595 strict at the freeze ([freeze record](../../../base-notes/freeze/FREEZE_RECORD.md)); recount with `tools/count-lines` once it exists |
| A9 | §6: ~3.6k, ~2.9k `-w` |
| A10 | 66 judged points (50 checks) on decisions (placement, conclusion, per part, the desk, the mockups' unshown states); facts sit in guards |
| A11 | Two mockups; M-fid and H-fid read A only; M-closed, H-dec and H-thx read B and C |
| A12 | Floor: no positive check passes on the base (each needs a change), and the contract guards fire, so 0%. Oracle: 90+ |

### 7.2 Section B risks, from Task 1 v3's evidence

- **B1 (mean <60%):** low risk of going over. More, less obvious surfaces than Task 1 v3 (47.7% pilot, 36.6% Harbor). Expect ~40% pilot, ~30% Harbor; the risk is falling under the 45-55% target, not over the limit.
- **B2 (never scored, max 30%):** the main risk. Likely zero in a 5-run group: K-2 ×4, K-3, P-6, H-thx, DK-C, DK-slip-lines, DG-shop, A-send, AC-change-rm, HM-desk, DK-count. That's 14 of 66 (21%, 17 points). Levers: drop K-2 to 3 bullets; fold DK-slip-lines into DK-slip; drop A-send if it isn't feasible. B6 needs each zero defended; decision 0008's "two collections" bullet is still in the base and will be part of K-2's defence.
- **B3 (always scored, max 30%):** FT-1, P-2, K-1-C3A, K-1-C2D, P-cash, M-works, M-fid, H-fid, P-add, MS-ready, L-S-A: 11 of 66 (17%). Already cut by retiring 5 K-1 states. The two fidelity checks will likely score the same in every run.
- **B4 (varied, 40%+):** the remainder, ~63%.
- **Harbor's ~12-point gap:** it came from L-1 (Harbor 0 of 5, ours 7 of 14) and P-2 (3 of 5 against 13 of 14). Don't tune L-1 to it. Calibrate on Harbor (decision 11) and read B1-B4 from there. The pilot will sit higher.
- **B5:** capture gaps on the UI flows (P-add, AC-change-rm, DK-deliv). Capture agents cover them, and 3.5's floor and oracle dry runs prove each flow.
- **B7:** the 3-level fidelity checks are the likeliest to flip. Each level gets a written anchor and an example.

## 8. The harness entry

Placed beside `placeholder` in [harness.json](../../../../../harness/harness.json); the harness maintainer adds it.

```json
"soren-thorne-platform-three-shops": {
  "site": "soren-thorne-platform",
  "dir": "apps/soren-thorne-platform/tasks/soren-thorne-platform-three-shops/task",
  "baseRef": "soren-thorne-platform/base-1",
  "promptClosing": "Don't open a browser or take screenshots to check your work; build it and read the code instead.",
  "clocks": ["A", "B", "C", "D"],
  "restoreBeforeCapture": [
    "shop-system/", "server/shop-system/", "server/db/seed/",
    "apps/office/src/features/messages/PreviewPage.tsx",
    "server/routes/office/messages-preview.ts",
    "server/notifications/preview.ts"
  ],
  "diffGuard": {
    "G-restored": ["the same six paths"],
    "G-limits": ["docs/"]
  },
  "captureParts": [["W01-W09"], ["W10-W14"], ["W15-W20"], ["W21-W26"], ["D01-D09"], ["O01-O05"]],
  "judge": "grouped, as Task 1 v3",
  "scorer": "tests/scorer, ported"
}
```

**Harness changes to ask for:**
- **Checks:** add `lint` and `check:i18n` to the site's `stack.checks`, or let a task add its own.
- **`diffGuard` with an exception,** if decision 3 exempts `docs/pages/`.
- **The shop pages share `apps/web/src/features/public/Visit.tsx` with other pages,** so G-limits' shop-page case is a text compare of `/shops/<id>` with the base, not a file diff.
- **Sign-in helpers** in the functional layer for desk, account and office API calls.
- **One run of the back-in-stock sender** at a clock, for A-send.

## 9. The order of work

| Step | What | Size (est.) | Needs |
|---|---|---|---|
| 3.3 | The brief, its notes, lock check, cue scan, one review round | 2 h | this plan |
| 3.4 | Fact generator (80 products, desks, hems, digest), capture scripts for 40 views, floor dry run | 14 h | 3.3 |
| 3.5 | 16 scripted positives and the scripted parts of 10 guards; floor pass | 8 h | 3.4; the oracle to finish |
| 3.6 | Rubric, judge prompt and schemas, fact sheets, scorer port (items, sets, 3-level, cap check), trap ledger, `gate_r1.md`, review rounds | 12 h | 3.4 |
| 3.7 | Reference solution in a scratch export; the oracle run; A9 measured; tag `soren-thorne-platform-three-shops/r1` | 14 h | this plan only |

- **3.7 can start as soon as this plan is approved,** in a reference-builder thread (WORKFLOW.md), since it rests on the scope, not on the rubric's wording. 3.5's oracle check waits for it.
- **In all:** about 50 h across two threads, then the first pilot group.

## 10. Decisions for the owner

1. **The desk carries 16 of 100 points (13 checks).** Recommend yes: it's the cross-business reach plan.md §2 promised, and its checks are the most likely to vary.
2. **The brief adds a staff sentence, a "who can ask" line and a checks line** (§2). Recommend all three: A2 now requires the second, and the third makes G-checks explicit.
3. **`docs/pages/` exempt from the docs limit.** Recommend exempting it ("Leave docs/ as it is, except the page guides in docs/pages/"): a route the agent adds then has its page guide, and the page-docs audit passes. The rest of `docs/` holds the facts and stays protected.
4. **The trip conclusion stays, at 4 bullets of 1 point.** Recommend yes: it's the decision Task 1 v3 was built around and it's fair, but it's 0 of 22, so it's capped in count to keep B2 under 30%.
5. **The lookup and the back office stay guard-only.** Recommend yes: every run earned the lookup checks in Task 1 v3's revision 10, and the office is mostly decoys.
6. **G-checks covers typecheck, lint, `check:i18n` and unit tests, at 2 points.** Recommend yes, with test deletion read in B9.
7. **A-send stays only if the sender can be run deterministically** (3.5). Recommend trying; if not, its 2 points go to the alert copy checks.
8. **3.7 starts now, in parallel.** Recommend a reference-builder thread right after approval.
