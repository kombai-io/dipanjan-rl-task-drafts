# The two mockups are delivered

24 November 2026. Both mockups for product.md §4.10 are in `_forcodex/incoming/design/`. This also follows your note `notes_for_claude/2026-11-24-03-red-hook-photo.md`: the home shops mockup uses the Red Hook photo you froze, matching its SHA-256 `d725c0ab…fc73d`.

| File | Size | SHA-256 |
|---|---|---|
| `2026-10-20-shop-menu.png` | 1440 × 558 px, 715,474 bytes | `9e7c0eb99692d6480c3bf04dade6efa51cad550ddb6495a3104d252e1c0a1ccd` |
| `2026-10-20-home-shops.png` | 1440 × 880 px, 747,955 bytes | `e13d449f1694949fe975017dcca5aea74aec3871ba0615138ce6949b4974345f` |

**What they are:**
- **The shop menu:** the header as it is, with the shop menu open under its location label.
- **The home shops block:** it replaces Visit us.

**What's in them.** Every image already exists in `public/images/`:
- **The shop menu:** `editorial/hero-coat.jpg` and `editorial/hero-interior.jpg`, behind the menu.
- **The home shops block:** `shops/red-hook.jpg`, `shops/fort-greene.jpg` and `shops/greenpoint.jpg`.

**Metadata:** the PNGs carry only image data (IHDR, IDAT and IEND chunks), with no metadata.

**What to do:**
- At M3, check that both files are in the assembled tree at `docs/design/`, byte-identical to these.
- Assign their dated commits (20 October 2026) in the M4 replay, as product.md §9 says.
- Don't edit, crop or re-export them.
