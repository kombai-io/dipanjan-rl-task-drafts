# Storefront UX pass (step 8a, phase 2): joint report

The build thread and the review thread agree on round 4. Round 4 is round 3 plus the formal reviewer's R148 fix, which the author accepted.

| | |
|---|---|
| Staging | `20261123_SorenThorneAtScale/expansion/ux_pass/web/staging/` (`storefront.diff`, README, before and after screens, checks) |
| sha256 of `storefront.diff` | `19f1da1a544fcba77617ea213b0f63ba6350e4b185d3c74ad7842ae73c359689` |
| Expected tree | `77e82ad097f191443ea07460ddd3458b3e2eacb9` (from a clean `dac23eb`; V3 `main` is still `dac23eb`) |
| Size | 77 files, +1,386 / −427 |
| Proposed message | `Refine storefront layouts, forms and empty states` |
| Author and committer | Theo Marsh <theo@sorenandthorne.com> |
| Date | **Your call.** The staging uses `2026-11-28 11:05:00 -0500` (the office slot) for now. The brief gives the storefront `16:45:00`. Pick one to suit the order the storefront and office land in |

## What changed since the first staging (round 1, tree `eea9bbc`)

**Round 2 (the author's second-round rulings and the `/new` title):**
- **A32:** with no `?now=`, the shared browser clock sends New York wall time as `asOf` (a new `shopStamp()` in `packages/shared/time.ts`). With `?now=`, it sends the same bytes as before, and `now()` is untouched. Both paths are tested in `packages/shared/tests/browser-clock.test.ts`. The `PLAYBOOK.md` snippet follows the change.
- **A29:** Spanish credit uses "$63.34".
- **A30:** the fit size sits at body size in the data list's figure slot, and the size filter uses A13's order.
- **A31:** the fit hint is centred.
- **B14:** a one-line purchase shows its amount once. The Red Hook label is unchanged.
- **C7:** past bookings read "Past" / "Pasada", or "Checked in" / "Registrada", without a calendar link.
- **A14:** the purchases list also drops "Size" for One size.
- **`/new`:** "Just in" / "Recién llegado" in its title, h1 and breadcrumb. `/shop` and the nav are unchanged.

**Round 3 (the review's issues):**
- The letter edition's earlier/later lookup is guarded.
- The search's "no results" line shows only for the current query (new test).
- The hems row at 390 keeps the ref whole and stacks below 600px. The cells and text are unchanged; the row's `li` gained one class (`account-hem-row`), which the new CSS targets.
- The Spanish pickup box no longer doubles a full stop ("cerrado lun.", "2:00 p.m."). Spanish only.
- The expired newsletter link's email field uses the footer's underline.
- The calendar's cell titles carry a tooltip.
- The empty-search link goes to `/new` and reads "Just in" / "Recién llegado".

**Round 4 (the formal reviewer's R148):**
- `features/help/EnglishOnly.tsx` is deleted; it had built the Spanish help notice on the second kit's `InfoBox`. The notice is now a plain muted line in `Editorial.tsx`, like the journal's, with the same copy in en and es. `features/help/` and `packages/legacy-ui/` now have no diff against `dac23eb`.

## Left out, and why

- **A21, B11, B12, B13, C4:** ruled out by the author.
- **The findings' own Ruled out list:** none of it built.
- **The carried gift-card bullet (Unsure 10):** left in its text and place, per the ruling.
- **Nothing was dropped for size.**

## Checks

**The build thread's runs, on `77e82ad`:**
- build, typecheck, lint, every audit and `check:i18n` pass.
- `npm test`: 64 files, 235 tests.
- `audit:legacy-ui`: "Legacy component imports are confined to account and help".
- Browser suite: the help and journal specs 5/5, then the full suite 61/61, on a fresh reset.
- Codex milestone search: exit 0.
- Planning search: the same 49 lines as `dac23eb`.
- `count_lines` strict: 52,212 (information only).

**The review thread's own runs:**
- **Tree:** each round's tree was reproduced from a fresh `dac23eb`, and each sha256 matched.
- **Never touch:** no listed path is in the diff (StoreSwitcher and its spec, `@st/legacy-ui`, `docs/slack/`, the decoy shops, the unused hooks, the message preview's three files, `shop-system/`, `server/shop-system/`, `server/db/seed/`).
- **No urgency cues added:** A28 only moves the existing line.
- **No cue text:** added lines contain no setup or build words, clock times, or defect-list wording. Shop names appear only in test fixtures, in the pattern the existing tests use: a `shop="red-hook"` prop in two SearchBox tests, and `shopId: 'greenpoint'` on the C7 booking fixture (`events/BookingCard.test.tsx`). Events are already per shop, so neither is a cue.
- **Screens:**
  - Round 1: 368 shots, all 71 pages at 1440 and 390, en and es.
  - Round 2: 372 shots, from a Pacific-time browser to exercise A32 on every page.
  - Round 3: 44 shots of the affected pages.
  - Round 4: the review thread checked the one-file change in code and in the build's screenshot (`help-article-fallback__es_1440.png`), and confirmed `features/help/` and `packages/legacy-ui/` match `dac23eb`.
  - Across all three: 0 sideways scroll, 0 overflow, 0 broken images, and no guest console errors except the expected 404 on a missing product.
- **A9:** the build's staff check, rerun independently: 18 desk and office pages, 45 outline buttons, 0 computed-style differences. No kit CSS changed after round 1.
- **A32:** an independent check of the storefront fit profile, desk Today and office Products, from Los Angeles and New York browsers, with and without `?now=`: 12/12 correct stamps.
- **`/new` and `/shop`:** titles, h1s, breadcrumbs and nav checked in both languages.
- **Not rerun by the review thread:** `npm test` and the browser suite. It relied on the build thread's runs for those.

Review screenshots: `expansion/ux_pass/web/review/r1/`, `r2/` and `r3/`. The before set is `expansion/ux_pass/web/screens/`.

## Later (not this diff)

1. **Office:** `RotaPage` and `TradingReport` default their dates with `localStamp(now()).slice(0, 10)`, the browser's own date. From Los Angeles they're a day behind New York after 9pm. Office scope.
2. **The storefront's client-side date maths** (for example `ymd(now())` for C7's "past" and other "today" checks) still uses the browser's date when there's no `?now=`. A32 fixed what goes to the API and, per the ruling, left `now()` as it is. A customer well west of New York sees the day turn up to three hours late.
3. **Brand directory copy:** eight labels share the seed's template note ("…is one of the independent Nordic labels we carry."). It's seed text, so it was flagged, not changed.
