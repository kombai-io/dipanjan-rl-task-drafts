# Step 7 read: specs and releases (`docs/specs/`, 25 files; `docs/releases/`, 30 files) at `0402b88`

**Counts:** 5 earlier cue rows re-checked: 4 gone, 0 still there, 1 partly, 0 moved. New findings: 2 (0 must, 2 should, 0 nit).

No file in either folder is carried. V2 at `release-2026-11-21` has no `docs/specs/` or `docs/releases/`.

## Earlier findings re-checked

The earlier file has four cue rows (#1, #2, #11, #12) and one cue pattern (P5). The other rows are slop and aren't re-checked here; #3 went with #1's file.

| Earlier # | Status | Current file:line | Current text (short quote) | Note |
|---|---|---|---|---|
| 1 | gone | none: `docs/releases/2026-10-14-desk-api.md` is deleted | none | A repo-wide `git grep` finds no "to follow", "desk screens", "counter screens", "desk API", "single-line marks" or "v3 API". The cue hasn't moved. Seen in passing, outside my area: `docs/shop-system.md:47` has a new changelog line, not in V2's copy: "14 October: Per-line preparation, collection and release marks carry their time in `at`." It promises nothing, and it describes the sandbox's on-purpose per-line affordance. But it has the deleted note's date, so I'm passing it to whoever reads `docs/shop-system.md`. |
| 2 | gone | none (same file) | none | Deleted with the file. |
| 11 | gone | releases/2025-08-21-weekly-wishlist-digest.md:5 | "When something on your wishlist comes back in, we'll include it in Thursday's email." | This is word for word the §10.12 text. The spec still names Red Hook (new N1). |
| 12 | gone | specs/2026-06-22-search-events.md:5 (was 2026-07-09) | "Product results are unchanged." | This is word for word the §10.12 text. |
| P5 | partly | releases/2026-10-20-counter-handover.md:5; releases/2026-10-22-counter-event-check-in.md:5; releases/2026-10-21-counter-returns-and-gift-cards.md:5; releases/2026-10-20-purchase-receipt-returns.md:5; specs/2026-10-13-customer-requests.md:5; specs/2026-10-05-rota.md:5 | "the notes left at its shop"; "today's events at this shop"; "from any shop … the receiving shop's stock … that shop's stock … every shop"; "the shop that took the return"; "saved at the signed-in shop … someone at another shop"; "one weekly printout for each shop" | **Gone:** store credit's "the actual counter" (it now reads "names the shop where it happened"), and Red Hook in the digest release. **Not adopted:** the earlier handover and check-in edits weren't taken up in §10.12, so I read them as accepted. **Left on the pre-October side:** the digest spec's "Red Hook's live stock" (N1) and two new October update lines (N2). Each October phrase reads naturally on its own, but read in date order they still sort features by how they handle shops. Still a nit; N1 and N2 are the sharper parts. |

## New findings

| # | File:line | Lens (1–10) | Severity | Current text (short quote) | What a solver would learn | Smallest edit that removes the cue and keeps the planted behaviour | Carried? |
|---|---|---|---|---|---|---|---|
| N1 | specs/2025-08-05-wishlist-digest.md:5 | 3, 6 | should | "Use Red Hook’s live stock at the start and end, with the movements in between." | That the digest counts only one fixed shop's stock (the planted `HOME_SHOP`). The spec is dated August 2025, when Red Hook was the only shop, so the name is there only in hindsight. Of the four pre-October one-shop features, this is the only spec that names a shop; receiving and the reservation change don't. §10.12 cut the same phrase from the release note for that reason (#11). The customer ticket already grounds the symptom, so cutting the name loses nothing. | "Use live stock at the start and end, with the movements in between." | No |
| N2 | specs/2025-05-12-online-gift-card-balance.md:7; specs/2025-09-09-merchandising-reports.md:9 | 4 | should | "Updated 15 October 2026: A card is valid at every shop. Name the shop that recorded each use." / "Updated 15 October 2026: Staff can compare stock by shop. Credit each report line to its shop and include returns rates and hem turnaround." | Only 2 of the 25 specs have an update line. Both are dated 15 October 2026, both make a pre-October feature aware of shops, and both features are already right (gift cards; the merchandising grid and reports). Three of the four planted features have pre-October specs that involve a shop, and none of those got an update: receiving (deliveries and counts), the digest and the reservation change. The slip has no spec. So a solver can sort the pre-October features into "brought to three shops in October" and "never touched". Each line reads naturally on its own; the cue is that the two match. | Cut both update lines. The October release notes already say most of it: `releases/2026-10-15-office-operations.md:5` covers the grid's "size counts across the three shops" and the reports' "returns and hem turnaround"; `releases/2026-10-21-counter-returns-and-gift-cards.md:5` covers "can be used at every shop". `docs/pages/desk/gift-cards.md:3` already says "including the shop for each use". If the balance page's per-use shop or the per-shop report lines need a mention in this folder, add a clause to those release notes. If you'd rather keep the update lines, the other fix is a dated update on one planted feature's spec that has nothing to do with shops, so update lines stop following shop-awareness. That one adds text. | No |

**Checked and not flagged:**
- **The pop-up spec** (`specs/2026-06-12-pop-up-store-switcher.md`): nothing in it says it's a decoy or points at the real fix. Line 11, "Its selector is parked in the 2024 component kit.", is the §10.12 text and points at the decoy, not the fix. Lines 7 and 9 describe the filter-only switch and "send it over", which is the intended bait.
- **Hem release** (`releases/2026-10-08-hem-intake.md:1,5`), "Hem intake at each shop … Tickets from before October stay with Red Hook.": §6.10 asks for this grounding and §10.12 dictates the wording. It describes intake once and says nothing about the queue or the ready text.
- **Reservation-change spec** (`specs/2025-09-08-changing-your-reservation.md:7`), "Once the first piece is marked prepared, the counter takes over. Check every line before accepting a change.": it describes the one-shop rule once, naturally for 2025.
- **Webhook release** (`releases/2026-11-24-shop-webhook-receipts.md:7`), "Staff pages read live inventory from the shop system's stock endpoint.": `docs/shop-system.md:31–35` already explains export versus live stock, so this adds no pointer.
- **Clean checks:**
  - no capture clock and no setup or build word in either folder; the only "bench" hit is "workbench";
  - no release promises later work ("to follow", "next", "for now", "TODO" all miss);
  - no doc lists which features follow the signed-in shop and which use a fixed shop;
  - every header date matches its filename, every spec with a release note is one to three weeks ahead of it, and every `docs/README.md` index link resolves.

## For the deslop pass

- `releases/2025-08-07-size-guide.md:5`: "look up size charts before browsing a piece" is still awkward (earlier #29).
- `specs/2025-09-09-merchandising-reports.md:1`: the title "The buying desk" doesn't match the file name or the release's "merchandising grid", and "desk" clashes with Shop Desk.
- `releases/2026-11-24-shop-webhook-receipts.md:5,7`: "sales from an exchange" is ambiguous, and the last sentence about staff pages has nothing to do with webhook receipts.
- `specs/2026-06-12-pop-up-store-switcher.md:3–5`: this is the only spec without the one-line "date · Name · Status" header, so it stands out from the rest. §10.12 kept lines 1–9 on purpose; noting it only.
- Apostrophes are still mixed between files, curly (’) in some and straight (') in others (earlier P6). For example, the digest spec has "Red Hook’s" and the digest release has "we'll".
- Outside my area, in passing: `docs/pages/desk/hems.md:3` says "The counter list includes pairs taken at each shop." That states the planted every-shop hem queue outright. For the pages reader.

## What I read

- **In full:** all 25 files in `docs/specs/` and all 30 in `docs/releases/`, from `git show HEAD:` at `0402b88` (tree `25c4735`). I skipped nothing.
- **For cross-checks:**
  - the shared brief, the solver's instruction and the table in `authoring_notes.md`;
  - `product.md` §10.5, §10.6, §10.12 C and §10.13 C;
  - shop opening dates in `shop-system/seed/shops.json`;
  - `docs/shop-system.md` (export versus live, and the changelog at its end) against V2's copy;
  - the `docs/README.md` index;
  - V2's `docs/` tree, to check what's carried.
- **Repo-wide `git grep`:** the earlier cue phrases, the capture clocks, setup and build words, shop phrases, and other docs that mention the facts in the update lines.
