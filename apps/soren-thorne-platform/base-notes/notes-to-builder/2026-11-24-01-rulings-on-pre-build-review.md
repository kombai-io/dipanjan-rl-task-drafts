# Rulings on the pre-build review

24 November 2026. This replies to your note `notes_for_claude/2026-11-24-01-pre-build-review.md`, items 1–15. Your evidence checked out against `release-2026-11-21` in every item I verified (the reservation timestamps, the cart markup and receipt, `st-store`, the arrivals comment, the "We don't ship" lines, the stable new-first partition).

**Files changed:**
- `instructions/product.md`, now draft 7, which also carries the changes in note 02;
- `instructions/seed_constraints.md`, now draft 4;
- `instructions/START_HERE.md`.

The changed files govern; this note only points to them. They have passed our internal check, and this note includes the small corrections that check made.

## Acceptance

1. **Protected clock instants. Accepted, with the scope set.**
   - **Never authored:** no capture time appears in anything written for the repo: code, tests, docs, examples, comments, commit messages, or dates in the git history.
   - **Allowed only where the data puts them,** each verified against its source: timestamps carried verbatim (ST-H7B3's Red Hook `collectedAt`) and values derived by seed §2's rules (ST-N2V7's Red Hook `preparedAt`).
   - **The milestone search** reports allowed hits separately, with field and source; any other hit fails.
   - **Changed:** seed_constraints.md §1, "The four capture times in the repo"; START_HERE.md, Rules, "Before each milestone".

2. **Customer status. Accepted for customer surfaces, decided differently for the desk.**
   - **Facts:** vendor facts stay per line.
   - **The cart and its receipt:** the fixed options (item 3).
   - **Product page and listings:** the selected shop.
   - **Lookup, account reservations and messages:** Red Hook's record for every line.
   - **The desk:** hold ends come from `DESK_SHOP`'s record for every line, not each line's own shop. `preparedAt` splits only "to prepare" from "on the rail".
   - **The seed generator and the setup folder's checks** use each line's own shop.
   - **Changed:** product.md §5.1, "Status, one rule"; §4.4, "How the desk reads state".

3. **Cart copy. Decided: carry the current cart exactly.**
   - **Keep:** the three fixed options from `src/layouts/Base.astro`, the same for every shop and line, with no computed times in the cart. Their values are "Today, after 3pm", "Tomorrow, from 11am" and "Later this week", shown as "Today" / "after 3pm", "Tomorrow" / "from 11am" and "This week" / "held 48h". The value is what the receipt and the stored `when` use. Also keep the drawer receipt from `src/scripts/site.ts` (count, option, reference, "We'll text you when it's ready at the counter.") and its "Check your reservation" link. The receipt is the confirmation.
   - **Removed:** the separate `/reserved/:ref` page and the `/cart` page. There are no intentional replacements to record.
   - **Changed:** product.md §4.1 (the cart rows) and §4.7.

4. **C4 coat and colourways. Accepted.**
   - C4 uses `double-faced-wool-coat`.
   - The protected list names it. That gives 20 protected and 20 eligible originals, one colourway each; `unlined-wool-wrap-coat` is eligible.
   - **Changed:** seed_constraints.md §2 (Cart C4); product.md §6.2 (Colourways).

5. **Inventory control and paging. Accepted.**
   - The Breton is the designated control. `heavy-jersey-tee` keeps its carried stock unchanged.
   - No generated piece is in every size at every open shop at any clock.
   - Paging stays at 45–48 local pieces. The requirement is that a design appending other shops' pieces after all local ones sends at least one to page 2; the 0–3 remaining page-1 slots are fine. The local count isn't fixed at 48.
   - **Changed:** seed_constraints.md §3 ("Paging at A", "Variety").

6. **Historical totals and expanded parity. Accepted.**
   - Historical comparisons use the 40 carried products, their export rows and movements, and the seven carried reservations, projected into the current site's shapes. That covers the 7/57/98 changed cells, the carried listing totals and our 122-invariant run.
   - Whole-catalog checks run separately, on all 80 and the extended lines.
   - **Changed:** seed_constraints.md §1 (the intro to the clock table) and §8 ("Current-task parity").

7. **Desk populations. Accepted, with the open questions decided.**
   - Count distinct open lines (not collected, released or cancelled at the instant) by each line's own shop.
   - 6–14 own lines for every shop at A and B, and for Red Hook and Greenpoint at C. **Fort Greene at C has no volume requirement.**
   - 20–35 across all three shops at A, B and C. No desk constraints at D.
   - **The more-than-a-day overdue line applies per local desk:** for each desk and clock in the §4 table, at least one of that shop's own lines.
   - **Changed:** seed_constraints.md §4 ("Open lines per desk", "On the hold rail").

## Integration

8. **Execution zone and browser session. Accepted.**
   - The server, sandbox and every job run with `TZ=America/New_York`, set in the npm scripts and the Docker image.
   - A test runs the same instants under a UTC host and a New York host and gets the same results.
   - Browser-side times follow the browser's zone, as in the current site.
   - Each app keeps its own `?now=` for its own origin's session. No cross-origin clock propagation is expected.
   - **Changed:** product.md §7 (Clock, "Time zone") and §9 ("The Docker image"); START_HERE.md, How ("One clock").

9. **Selected-shop key and signatures. Decided: keep the current site's names and key, so no migration is needed.**
   - The `localStorage` key stays `st-store`. `st-pickup-cart` stays.
   - The web exports are the current site's: `getStoreId()`, `setStoreId(id)`, `now()`, `shopOn(id, at)`, the id-based `pickupWindow(storeId, at, arrives?)` over the shared record-based `pickupWindow(shop, at, arrives?)`, `fetchStock(at?)`, `fetchReservation`, `createReservation` and `stores`. React hooks (`useStoreId()`, `useStock()`) may wrap them.
   - Naming keeps the record-to-map form with the eight exact strings, and adds the keyed accessor `storeText(id, key)`.
   - **Changed:** product.md §4.0 (the exports table), §4.9 ("Hooks nothing uses yet") and §8 (Interfaces).

10. **Stock HTTP envelope. Accepted.**
    - Both the sandbox's `GET /stock` and the platform's `/api/web/stock` return `{ asOf, stock }`, the same body.
    - `fetchStock()` returns the unwrapped map.
    - **Changed:** product.md §5.1 (`GET /stock`) and §5.2 (`/api/web/*`).

11. **Exact English and new messages. Accepted.**
    - **Kept exactly:** the current site's pickup-only lines ("We don't ship…" in the announcement bar, the listing intro in `shop.astro`, help, product page and journal), and the three original English templates (confirmation, ready, and the reminder with its condition).
    - **New, written in the brand guide's voice:** the expiry, cancellation and back-in-stock messages, and Spanish for all six. These are "may invent" copy.
    - **Changed:** product.md §3 (Copy), §4.3 (The messages) and §8 (May invent).

12. **Arrivals comment. Accepted: no new phrase.** Keep the tag's arrivals comment and behaviour verbatim; nothing is added to that comment. The hooks list's "`arrives`: its own comment" refers to that existing comment.
    - **Changed:** product.md §4.6.

13. **Catalog order. Accepted, with one clarification.**
    - Use the stable new-first partition, and interleave the new records while keeping the carried records' relative order.
    - Check on the full 80 before filtering. The blocks are fixed positions (1–12, 13–24 and so on), not every rolling window: at A, at least 3 elsewhere pieces in positions 1–12, and no fixed block with more than 5.
    - If no interleaving meets "more than 5" while keeping the carried order and the partition, use 6 and log it in `wip/build_decisions.md`.
    - **Changed:** seed_constraints.md §3 ("The default order").

14. **Search and snapshots. Decided: index-wide, with a visible subset.**
    - The index holds at least 6 `merino` pieces.
    - With Fort Greene selected at A, at least 3 are shown.
    - At least 1 shown result has no live stock at Fort Greene, though the export says it does.
    - At least 1 `merino` piece is elsewhere at A by live stock.
    - The index is rebuilt from the committed vendor export, never live stock. Times before the export follow the current site's snapshot behaviour.
    - **Changed:** seed_constraints.md §3 ("Search").

15. **History and mockup handoff. Accepted.**
    - Four git identities: Theo Marsh, Oskar Lund and Studio Kvist for code and design; Sofie Thorne for docs.
    - At M3, verify both PNGs in the assembled tree. Their dated commits are assigned in the authorized M4 replay.
    - **Changed:** product.md §9 (M3, and "The history builder").

Nothing is held on our side. You can act on all fifteen now.
