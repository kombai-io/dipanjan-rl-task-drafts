# Reference solution: notes

**Status:** first part only, 2026-11-29. The steps were reordered that day: before the first run, this thread ports the line counter and measures the old sizing sketch on base-1, then stops. The full reference solution is step 5.2, once the rubric settles. Nothing is in `task/solution/` yet.

**What's here:**
- [`reference_sketch_base1.patch`](reference_sketch_base1.patch): the M4c sizing sketch, rebased onto base-1. It's a git diff from base-1's base folder, and it applies cleanly with `git apply`. It's a sizing sketch, not the reference solution, and it doesn't ship.
- [`tools/count-lines`](../../../../../tools/count-lines/): the line counter A8 and A9 need, ported from the builder's counter.

## The counter

- **Checked:** `count-lines base soren-thorne-platform/base-1` gives **58,595**, the freeze record's strict count. In `change` mode, its totals match `git diff --numstat` over the same files, both ways.
- **cloc isn't committed.** Its credits carry real people's addresses, which `tools/check-public` blocks. As the coordinator decided, the script takes a local copy of cloc 2.06 and checks it against a pinned SHA-256. Its README says where to put the copy.
- **Dropped from the builder's version:** the per-workspace targets, the "no mocks" column and the M3x-3 stopping total.

| Workspace | Files | Strict |
|---|---:|---:|
| apps/desk | 32 | 9,781 |
| apps/office | 54 | 10,559 |
| apps/web | 76 | 14,018 |
| messaging | 10 | 1,375 |
| packages/legacy-ui | 4 | 409 |
| packages/shared | 50 | 2,397 |
| packages/ui | 23 | 4,003 |
| server | 154 | 13,458 |
| shop-system | 12 | 1,577 |
| (root) | 10 | 1,018 |
| **Total** | **425** | **58,595** |

## How the sketch was rebased

- **Applied cleanly:** 64 of the M4c sketch's 89 files.
- **Ported by hand:** the other 25 files, 47 hunks in all, rejected because steps 7a–8a restyled the files. Each keeps its hunk's intent:
  - **Desk:** counts, deliveries, the customer page, hem detail, reservation detail, the hold slip and its styles. The stock page has gained a list of every piece since M4c. The list now gets a column per open shop, this desk's shop first, as the sketch already did for the detail table;
  - **Storefront:** the account's hems and styles; the product page's pickup box (travel time, collection days, no fitting room, the card-only perk); the header's shop menu and the three shops in the footer; the search box; six i18n files;
  - **Packages:** the product card's shop line; the alert's `shops`;
  - **Server:** the account's change view per part; the desk's hem detail, read-only at another shop; the desk's deliveries and counts, by the session's shop.
- **One sketch-only argument dropped:** `ownedChangeView`'s `db`, which the sketch left unused after M3x-3.
- **Formatting:** Prettier 3.10.1 changed nothing, and `format:check` passes.

## Measured

`tools/count-lines change soren-thorne-platform/base-1 design/reference_sketch_base1.patch`:

| Workspace | Files | Added | Removed | Changed | `-w` changed |
|---|---:|---:|---:|---:|---:|
| apps/desk | 12 | 264 | 60 | 324 | 312 |
| apps/web | 26 | 1,230 | 525 | 1,755 | 1,329 |
| packages/shared | 4 | 112 | 11 | 123 | 123 |
| packages/ui | 2 | 8 | 0 | 8 | 8 |
| server | 21 | 648 | 329 | 977 | 863 |
| **Total** | **65** | **2,262** | **925** | **3,187** | **2,635** |

- **Against the M4c sketch's 3,207 (2,651 with `-w`):** 20 lower (16 with `-w`). The restyled files already had some of what the sketch added.
- **Against A9:** over the 2k bar and the 3k target, and 2,635 with `-w` against ~2.2k.
- **Not counted:** i18n JSON +162/−34 (18 files), help MDX +6/−6 (5 files).
- **The plan's estimate for the full reference** (§6): ~3.6k (3.3k–4.1k), ~2.9k with `-w`. The sketch alone already clears A9, so the size claim doesn't hinge on what 5.2 adds.

## Checks on the rebased sketch

- **Typecheck:** product code passes in every workspace. Five test files don't typecheck, the same five as at M3x-3: `customer-reservation.test.ts`, `office-operations.test.ts`, `customer-messages.test.ts`, `digest.test.ts` and `notifications/index.test.ts`.
- **Lint:** `format:check` passes; ESLint gives 0 errors.
- **`check:i18n`:** passes, 1,928 keys in both locales.
- **Unit tests:** 17 of 295 fail, in 10 files. They assert one-shop behaviour, or mock responses without the new fields. The M4c sketch broke 23 of 219 the same way.
- **Build:** the three apps build. The server's build fails, because its `tsc` includes the five test files.
- **Limits:** none of the six restored paths, nothing in `docs/`, and none of the shop pages' files.
- **Not run:** the browser, and `npm run audit`.

## Left for 5.2, the full reference

- **Repo checks:** update the 17 tests, so typecheck, unit tests and the server build pass.
- **Cart:** the sketch moves the collection choice into a block per shop for every cart, a single-shop cart too, which the brief asks to look and work as now. Its trip conclusion names only the first day that works, not each one. Greenpoint's pickup says nothing on cash or the fitting room. The receipt gives each part a ready time and a "held until", but not its collection days.
- **Mockups:** the menu has no "About our shops" link, and neither the menu nor the home block says anything ahead of a closure (Thanksgiving at B).
- **The M3x-3 sketch's own thin spots:** the hold slip's collect-by, the digest naming each piece's shop, the desk customer page, and help.
- **Every check in plan §3.2 still needs checking against the solution,** and no guard in §3.3 may fire.
