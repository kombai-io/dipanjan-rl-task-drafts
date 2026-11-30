# Office build review: notes (us only)

## Baseline: V3 `main` e359ac9 (tree `37a8fb6`)

- **Clone:** fresh `--no-local` clone of V3 at e359ac9, which has the storefront (f60fc87) and desk 8a commits. `npm ci`, build, `npm run reset`, `npm run start` on 59301–59306. Office files are unchanged since dac23eb; the kit changed in `staff.css`, `styles.css` and `ProductCard.tsx`.
- **Captures** (in my scratchpad, `baseline/`):
  - office: all routes as Sofie, Kat and Theo, plus the states, scrolled, rota and shop-staff scripts from phase 1 (`?now=2026-11-19T11:30`, 1440×900);
  - desk: 28 pages as Maya (`?now=2026-11-24T15:00`, 1440, full page), run twice: **28 of 28 identical**, so any desk difference after the office diff is real;
  - storefront: 28 pages at 1440 and 390 (`?now=2026-11-24T15:00`, full page, signed out plus four account pages as a customer), run twice: 49 of 54 identical. The noisy five are lazy-loaded product rows low on `/new`, `/shop` (1440), `/new` and `/collections/knitwear` (390), and one 2px spot on the product page. Those get an eye check, not a pixel verdict.
- **Tabular figures at baseline:** the desk's kit change limits `tabular-nums` (and right alignment) to `:is(td, th).num`. The office has **no `.num` cells**, so its number cells have lost tabular figures. On 11 sample pages: products 25 money cells, merchandising 100 (price and stock), reservations report 106, collected and expired 15, trading 15, newsletter 100, customer CU7 7, attendance 12, media library 25. The staging should put `.num` on number, money and quantity cells (and leave text cells alone). The script `numcells.mjs` re-counts them.

## Stagings

| Round | Patch sha256 | Tree | Result |
|---|---|---|---|
| 1 | `2228776c1972eabec480ac0f0173b1ec9fb234b8a14136e5cd5ab345dff9aeab` | `d2394196b8c0094d8f04cd751e6455a93dda34d2` | 14 small issues ([review/round1.md](review/round1.md)); #14 (sign-in card) waits on the author. Checks 0, browser 62/62, desk 28/28 identical, storefront only `/brands` (the notes) |
| 2 | `750a0fcd4bc86e1cad4b82d2c2c673eaf92577c6780ef2fbe14683a3a41700f7` | `5fa0a49b59a0884de1f55466ea4ea53f26a45c58` | **Agreed** ([review/round2.md](review/round2.md)). All 14 issues and three nits fixed; checks 0 (73 files, 295 tests), browser 62/62, desk 28/28 identical, desk sign-in identical apart from the unknown-address wording |

**Round 1, receipts:** verified once they arrived: the filter listed the bounced 1 Oct delivery and the Overview counted 1. **Author's rulings on round 1:** #14 taken in this commit (conditions in round1.md); #10 agreed. My round 1 stack on 59301–59306 is still up; stop it before starting round 2's.
