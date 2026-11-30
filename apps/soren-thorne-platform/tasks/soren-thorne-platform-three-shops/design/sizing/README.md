# Sizing: the M4c sketch on base-1

**What:** [`sketch_base1.patch`](sketch_base1.patch) is the M4c sizing sketch (`base-notes/sizing/sizing_sketch_m4c.patch`) rebased onto base-1, with the tests it breaks updated. It's a git diff from base-1's base folder and applies cleanly with `git apply`. It isn't the reference solution and doesn't ship. The full reference waits until the owner confirms, likely once the rubric settles.

**Measured** with `tools/count-lines change soren-thorne-platform/base-1 <patch>`, on 2026-11-29:

| Workspace | Files | Added | Removed | Changed | `-w` changed |
|---|---:|---:|---:|---:|---:|
| apps/desk | 12 | 264 | 60 | 324 | 312 |
| apps/web | 26 | 1,230 | 525 | 1,755 | 1,329 |
| packages/shared | 4 | 112 | 11 | 123 | 123 |
| packages/ui | 2 | 8 | 0 | 8 | 8 |
| server | 21 | 648 | 329 | 977 | 863 |
| **Total** | **65** | **2,262** | **925** | **3,187** | **2,635** |

- **Against A9:** over the 2k bar and the 3k target; 2,635 with `-w` against ~2.2k.
- **Against the M4c sketch** (3,207, or 2,651 with `-w`): 20 lower (16 with `-w`), because base-1's restyled files already had some of what the sketch added.
- **Not counted:** tests +80/−44 (10 files), i18n JSON +162/−34 (18 files), help MDX +6/−6 (5 files).
- **The plan's estimate for the full reference** (§6): ~3.6k, ~2.9k with `-w`. The sketch alone already clears A9.

**How it was rebased:**
- **Applied cleanly:** 64 of the sketch's 89 files.
- **Ported by hand:** the other 25 files, 47 hunks in all, rejected because steps 7a–8a restyled the files. Each keeps its hunk's intent. The desk's stock page has gained a list of every piece since M4c; the list gets a column per open shop, as the sketch's detail table does.
- **One sketch-only argument dropped:** `ownedChangeView`'s `db`, which the sketch left unused after M3x-3.
- **Nothing added beyond the sketch.** Its known thin spots (the cart's trip days, Greenpoint's facts in the cart, the mockups' closures, the hold slip's collect-by, the digest per shop) are left as they are.
- **Tests:** 17 failed in 10 files. They asserted one-shop behaviour or mocked responses without the new fields. Each now asserts what the sketch does: per-part reservation changes, search across shops, the back-in-stock and digest calls by shop, and the desk's `elsewhere` field.

**Checks:** a fresh base-1 export plus the patch gives the tree the checks ran on (tree `1068cef`). On it these all exit 0:
- `npm run typecheck`;
- `npm test` (295/295, 73 files);
- `npm run lint`;
- `npm run check:i18n` (1,928 keys);
- `npm run build`;
- `npm run audit`.

The patch touches none of the six restored paths, nothing in `docs/`, and none of the shop pages' files. The browser suite wasn't run.
