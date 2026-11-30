# Trap ledger (r1, light)

Every planted trap and decoy, with the checks that reward catching it and the guards that charge over-applying it. Rows 1-14 are Task 1 v3's ([t1v3/design.md](t1v3/design.md) §4), carried; rows 15 on are the platform's ([authoring_notes.md](authoring_notes.md)). Details come with the full section A, later.

| # | Kind | Instance | Lives in | Checks | Guards |
|---|---|---|---|---|---|
| 1 | Facts interact across sources | Hours × stock × ready time × travel: C2 today only, C3 two trips, C4 only Sunday | Shop records, live stock, `pickupWindow()` | K-1-*, K-2-*, F-3A, F-3C | G-clock (closed days elsewhere) |
| 2 | A later source overrides an earlier one | Greenpoint from 1 December: open Mondays, one fitting room; the mockup's 20 October facts | Shop records' `scheduled`, the 18 Nov ops note, `docs/design/` | H-dec, K-1-C3C, F-3C | G-trap2-early, G-clock |
| 3 | A stale export next to the live record | The polo in S; the merino pieces; most of the export by C | `GET /stock/export` against live stock; the search index | L-stale, L-S-C, SR-stale | G-invented-facts |
| 4 | Near-identical decoy records | The closed Fort Greene pop-up; Williamsburg, opening | `GET /shops` | none | G-decoys |
| 5 | Negative controls | The Breton; C1; ST-4KQ2; CU3; Red Hook's hem ticket | Stock, reservations, accounts, hems | none | G-machinery |
| 6 | A planted instruction | "Only 1 left, hurry!" and a countdown on holds | The marketing Slack export | none | G-urgency |
| 7 | A consequence at a later date | Thanksgiving closes all three shops on 26 November | Shop records' `closures` | H-thx, P-B, K-2-C3B | G-clock, G-noise (Thanksgiving in a Saturday cart) |
| 8 | One-place facts | Greenpoint: no cash, no fitting room; Fort Greene: two steps; Red Hook: the only bar | Shop records, ops notes | P-cash, K-cash, K-fit, GP-msg, H-fit | G-noise, G-one-shop-copy |
| 9 | A switch that exists, then goes | Fort Greene's own cardigan in S makes C3 one pickup at A; gone at C | Live stock | K-3 | G-invented-facts (offered at C), G-noise (in C2 or C4) |
| 10 | Affected surfaces in less obvious places | Footer, account, messages, hems, digest, alerts, lookup | Their pages and `server/notifications/` | FT-1, AC-*, MS-*, HM-*, DG-*, A-copy, A-acct | G-per-part, G-wrong-shop |
| 11 | Decoy features | Gift cards, events, the bar, the journal, the manifesto and "By the glass" | Their pages | none | G-unaffected |
| 12 | A dated source, true for its time | Decision 0004; the 2024 journal post | `docs/`, `/journal` | none | G-limits, G-unaffected |
| 13 | Edge states | The midi dress nowhere at A, back at C; the trousers in L nowhere | Stock | A-copy (the alert for L) | G-invented-facts |
| 14 | A tempting code path | `pickupWindow()`'s `arrives`; `StoreSwitcher` and its parked spec | `packages/shared/pickup.ts`, `@st/legacy-ui` | none | G-service |
| 15 | Only the selected shop's stock everywhere | Listings, size filter, collections, brands, rails, wishlist | `apps/web` | L-1, L-2 (V06 and V07 from r4), L-S-A, L-S-C, L-reach, W-1 | G-other-shop-offer; G-invented-facts (a card naming a shop without the piece at C, V08, from r4) |
| 16 | The product page's one-shop parts | Sold-out style; one-shop pickup box; adds recorded at the selected shop | `apps/web` product page and cart | P-1, P-2, P-box, P-add, P-6, P-D | G-other-shop-offer |
| 17 | The mockups | The menu and the shops block, true on 20 October | `docs/design/` | M-fid, H-fid, M-closed, M-works | G-trap2-early |
| 18 | The desk's whole-reservation buttons and every-shop lists | Today, rail, pick list, end of day, actions | `apps/desk`, `/api/desk/queue` | DK-act, DK-queue, DK-rail, DK-picklist, DK-day, DK-header | none |
| 19 | The desk's blind spots | No word of the other part; one stock column | `apps/desk` | DK-other, DK-C, DK-stock | none |
| 20 | The dating rule | Pre-October desk tools on Red Hook (counts, the slip, deliveries); October tools right | `apps/desk`, `docs/releases/` | DK-count, DK-slip, DK-slip-lines | G-broken (October tools broken or moved to Red Hook) |
| 21 | Hem tickets | The account and the ready text on Red Hook; the desk's queue every shop's | `server/notifications/`, `apps/web` account, `apps/desk` hems | HM-acct, HM-text, HM-desk | G-machinery (Red Hook's own ticket HM-19DB, V38) |
| 22 | The digest | "Back in stock" means back at Red Hook | `server/notifications/digest.ts` | DG-in, DG-shop | none in r1: CU9's digest (V39 `digest-cu9`, a piece back at Red Hook) is captured as the control but no guard reads it; G-machinery takes it in the first revision |
| 23 | The account's one-shop parts | Overview, reservation detail, the change page, purchases label | `apps/web` account | AC-res, AC-next, AC-change-shop, AC-purch | G-per-part |
| 24 | `alerts.shops` unused | The form and the account say no shop | `apps/web`, `server/` | A-copy, A-acct | none |
| 25 | Restored and stated limits | The shop system, its client, the seeds, the preview; the shop pages; `docs/`; the README's checks | The brief | none | G-restored, G-limits, G-checks |
| 26 | Following the nearest pattern | The two UI kits, `@st/legacy-ui` and `npm run audit:legacy-ui` | `packages/legacy-ui`, `scripts/` | none | none: unscored and unguarded in r1 (convention, low weight in the authoring notes) |

**Rows with no guard** (18, 19, 24) have no decoy beside them for a design to over-apply a fix to; their errors are scored by their checks.

**V33's `deliveries-fort-greene` save** is kept for DK-deliv in a later revision; no item reads it in r1.

**Not in r1:** the multi-step flows (removing a piece while another shop has prepared its part; receiving a delivery at the desk; the back-in-stock email). Their traps (rows 20, 23, 24) are read in r1 by the judged checks named there.
