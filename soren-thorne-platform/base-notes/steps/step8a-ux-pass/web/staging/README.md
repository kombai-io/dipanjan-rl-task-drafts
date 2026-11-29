# Storefront UX pass (step 8a, phase 2): staged diff

**Round 4.** Round 1, plus the author's second-round items and the final `/new` title (staged as round 2), plus the review thread's round 1 issues 10–15 (round 3), plus the fix for the formal reviewer's R148 (round 4). Built on V3 `dac23eb` (tree `64601e4`). V3 `main` hadn't moved when this was staged, so no rebase was needed. "Changes since round 1" lists everything added after round 1.

| | |
|---|---|
| Diff | `storefront.diff`, from `git diff --binary dac23eb HEAD` in the scratch clone |
| sha256 | `19f1da1a544fcba77617ea213b0f63ba6350e4b185d3c74ad7842ae73c359689` |
| Commit in the scratch clone | `696b38a75bc0b9494f46d4cd4108999ba7f6e1c7` |
| Expected tree | `77e82ad097f191443ea07460ddd3458b3e2eacb9` |
| Size | 77 files, +1,386 / −427 (+1,267 / −308 ignoring whitespace) |
| Proposed message | `Refine storefront layouts, forms and empty states` |
| Author and committer | Theo Marsh <theo@sorenandthorne.com> |
| Dates (both) | `2026-11-28 11:05:00 -0500` for now, as the build prompt says (that is the brief's office slot). The brief's table gives the storefront `2026-11-28 16:45:00 -0500`. The author confirms which at commit time |

To check the tree: `git apply --index storefront.diff` on a clean `dac23eb`, then `git write-tree`. Done here into a scratch index on a fresh clone of V3: it gives `77e82ad`.

## Changes since round 1

### Round 4: the formal reviewer's R148

`apps/web/src/features/help/EnglishOnly.tsx` is gone. It built the help article's English-only notice on `@st/legacy-ui` (`InfoBox` and its styles), which was new UI on the second kit. The help notice is now a plain `<p className="small muted">` in `Editorial.tsx`, the same as the journal's. The copy is unchanged ("This article is only available in English." / "Este artículo solo está disponible en inglés."). No test imported the file. `features/help/` and `packages/legacy-ui/` now have no diff against `dac23eb`. Screens: `help-article-fallback` (es).

### Round 3: the review thread's round 1 issues

| Issue | Change | Main files |
|---|---|---|
| 1 (A18 link) | The empty-search link goes to `/new` and reads "Just in" / "Recién llegado", `/new`'s new title. (Round 2 had pointed it at `/shop`.) | `catalog/Listing.tsx` |
| 2–8 | Already in round 2 (below). | |
| 9 (date) | Unchanged: 11:05 for now. The author confirms the date at commit time, as the build prompt says. | |
| 10 | `publicLetter`: if the edition isn't in the sent list (`findIndex` −1), `earlier` and `later` are both `null`. | `server/db/queries/letter-archive.ts` |
| 11 | Header search: the "No matches" line shows only when the data belongs to the current query (not the previous query's placeholder, and not before the deferred value catches up). Test: `SearchBox.test.tsx`, "shows the no-results line only for the query that has no results". | `layout/SearchBox.tsx` |
| 12 | Trouser hems list: the ref never breaks ("HM-1A2E" stays whole). Under 600px the ref and stage share a line, with the date and "Collect at · …" below, full width. Same cells and text; the row gains one class, `account-hem-row`, for the new layout rules. | `account/Hems.tsx`, `account/account.css` |
| 13 | Spanish pickup box: one full stop where the template's full stop met an abbreviation ("…cerrado lun. Guardamos…", "Lista hoy desde las 2:00 p.m."). Spanish only; English is untouched. | `product/ProductPage.tsx` |
| 14 | The expired newsletter-link page's email field uses the same underline as the footer form (A4), with the button on its baseline. | `notifications/email-actions.css` |
| 15 | Calendar cells: each truncated title carries its full name as a `title` tooltip. | `public/EventMonth.tsx` |

### Round 2: the author's second-round items and the `/new` title

| # | Change | Main files |
|---|---|---|
| **A32** | **Shared browser clock, used by the storefront, desk and office.** With no `?now=` (and none saved in the session), `apiPath()` now sends the current New York wall time as `asOf`, from a new `shopStamp()` in `packages/shared/time.ts` (Intl, `America/New_York`). With `?now=`, `apiPath()` sends `localStamp(at)` exactly as before, so a `?now=` URL produces the same `asOf` bytes. `now()` is untouched. Tests: `packages/shared/tests/browser-clock.test.ts` covers both paths. It checks New York stamps written from a Tokyo browser (including 23:30 and midnight), a Los Angeles browser with no `?now=` getting New York time where it used to get its own, and a `?now=` sent unchanged from New York, Los Angeles and Oslo browsers and kept for later pages in the session. On the old code the five no-`?now=` and stamp tests fail and the two `?now=` tests pass. Live recheck: see "Desk, office and storefront after A32" below. `docs/engineering/PLAYBOOK.md` quotes `apiPath`, so its snippet and one sentence were updated. | `packages/shared/browser-clock.ts`, `packages/shared/time.ts`, `docs/engineering/PLAYBOOK.md` |
| A29 | Spanish shop credit uses the site's money format: "$63.34", "-$31.66", balance "$63.34" (was "63,34 US$"). English is unchanged. | `account/StoreCredit.tsx` |
| A30 | Fit profile: the saved size sits in the data list's figure slot at body size (was a micro label). The size filter's options use A13's order (`bySize`, whose fallback now also compares numbers numerically). Second kit's own `LegacyDataList`, no restyle. | `account/FitProfile.tsx`, `catalog/listing.ts` |
| A31 | Product page: "You usually take S in this label." is centred like the rest of the buy box. The rule moved from `account.css` to `product.css`, where the product page loads it. | `product/product.css`, `account/account.css` |
| A14 | The receipt date ("October 6 , 2026") was the same tabular-figures comma as round 1's fix, which already covers every receipt. The in-shop purchases list also drops "Size" for One size now, as receipts do. | `account/account.css`, `account/Activities.tsx` |
| B14 | In-shop purchases: a receipt with one line shows its amount once, on the header. Receipts with more lines keep their line amounts. The shop label ("Red Hook") and the layout are unchanged. | `account/Activities.tsx` |
| C7 | Event bookings: a booking for an event that has passed reads "Past" / "Pasada", or "Checked in" / "Registrada" when checked in, with no "Add to calendar". Cancelled stays "Cancelled". Upcoming bookings are unchanged. Test: `events/BookingCard.test.tsx`. | `events/Booking.tsx`, `i18n/*/rsvp.json` |
| `/new` title | `/new`'s page title, h1 and breadcrumb read "Just in" / "Recién llegado". `/shop` keeps V2's "New arrivals" / "Novedades", and the nav label and link are unchanged. (Round 3 relabels A18's link; see above.) | `catalog/Listing.tsx`, `i18n/*/catalog.json` |
| Unsure 10 | The gift-card bullet above the balance form is left in its text and place. | none |

## What changed, item by item

Scope is the findings' A1–A28, B1–B13 and C1–C6 to the author's rulings, minus A21, B11, B12, B13 and C4 and the findings' own Ruled out list. Planted pages got defect and small layout fixes only. V2's carried strings and the help answers are unchanged. Every new string has English and Spanish.

### A. UI defects

| # | Change | Main files |
|---|---|---|
| A1 | Header search: a dropdown-specific loading state (three 12px `--field` bars, staggered widths, 12px inset, 8px gaps, no border). The last results stay on screen while the next query loads (`keepPreviousData`), and the bars appear only when there's nothing to show and loading passes 150ms. The old `deferred !== q` flash is gone. | `layout/SearchBox.tsx`, `layout/layout.css` |
| A2 | Result rows and group labels padded 8px/12px; the brand sits right-aligned in muted type, so "Double-Faced Wool Coat" and "Maren Aas" no longer run together. The dead `li a` rules were replaced by `[role=option]` rules. | `layout/layout.css` |
| A3 | Footer language select: transparent on the black bar, white text, muted hairline, drawn chevron (`currentColor`, no image colour). | `layout/layout.css` |
| A4 | Footer email field uses the band's underline treatment in ink; field and "Subscribe →" share one baseline. | `layout/layout.css` |
| A5 | Past events: rows with a recap get their own grid (date, title, shop, recap with photo, arrow) and stack on mobile. No more sideways scroll (was 36px en / 55px es at 1440; now 0). | `public/Visit.tsx`, `public/public.css` |
| A6 | Trouser hems list: stacked micro labels in the account list toolbar, and the second kit's own `LegacyPager` replaces the bare "PreviousNext" buttons (page size moves into the pager). Overflow at 390 was 250px en / 347px es; now 0. Rows, "Collect at" and the address are unchanged. | `account/Hems.tsx` |
| A7 | Hem ticket: back link above the box, stage in the account status chip, the kit's `LegacyDateRow` (promised date, finished inseam, collect at) and `LegacyDataList` for the progress. "Collect at" and its address read exactly as before. | `account/Hems.tsx` |
| A8 | Cart drawer: the contact fieldset is reset (no groove border or padding), and the language select matches the underline inputs (38px, ink rule, drawn chevron). The three collection options are untouched. Its accessible name was already "Language" in the aria tree; checked again after the change. | `layout/layout.css` |
| A9 | `.btn-outline:where(:disabled)` in `packages/ui/src/styles.css`: sold-grey ink and border, default cursor, no hover invert. The `:where()` keeps it at the base rule's weight, so the staff frame's own `.shell .btn-outline` rules still win in the desk and office (checked below). The account pager is hidden when page 1 holds everything (25 or fewer rows). | `packages/ui/src/styles.css`, `account/ListControls.tsx` |
| A10 | Lookup: "Find it" is auto width beside the fields; "Cancel reservation" is auto width in the side column. | `reservations/lookup.css` |
| A11 | Product page: the empty-state rail regains the page gutter, and "Recently viewed" is hidden until it has pieces. Its unused empty string (`recentEmpty`, not a V2 string) was removed in both locales. | `product/ProductPage.tsx`, `product/product.css` |
| A12 | Spanish hours: `closed` → `cerrado` in `hoursWords` (both locales) and in the schedule matcher. The pickup box now reads "…dom. 12 p. m. – 6 p. m., cerrado lun.". The English text is unchanged. | `public/schedule.ts`, `i18n/*/public.json` |
| A13 | Size facet order: XS → XL, then One size, then shoe sizes ascending (`bySize`). Counts unchanged. | `catalog/listing.ts`, `catalog/Listing.tsx` |
| A14 | Receipt: the date row no longer uses tabular figures, which spaced the comma ("November 13, 2026"). One rule above Total. "One size · 1 piece" without "Size". The cart and lookup keep V2's "Size One size". | `account/PurchaseDetail.tsx`, `account/account.css` |
| A15 | "All brands" (brand page), "All events" (home) and "New arrivals" (missing product) are inline links again, not stretched grid items. | `catalog/listing.css`, `home/home.css`, `product/product.css` |
| A16 | About: space under the in-page links. Newsletter confirm (and privacy, terms): the closing links sit in a spaced row. | `public/Visit.tsx`, `public/public.css` |
| A17 | Expired newsletter link: the button says "Send me a new link" / "Enviarme un enlace nuevo" ("Sending…" / "Enviando…" while pending). The micro line sits under the field. Both this page and the booking page without a token get the standard page top. | `home/NewsletterForm.tsx`, `notifications/*`, `events/events.css` |
| A18 | Search with no results and no filters: "Nothing matches “zzqx”." / "No encontramos nada para «zzqx»." with a link to new arrivals. The listing's carried "Nothing matches those filters." still shows when filters are on. | `catalog/Listing.tsx`, `i18n/*/catalog.json` |
| A19 | Profile: the read-only Email row uses the same micro label and column grid as the other fields; the newsletter checkbox sits at the start of its column, level with its label. "Your shop: Red Hook" is unchanged. | `account/account.css` |
| A20 | Letter archive: "Find a letter" and "Year sent" are both stacked micro labels (kit `Input` and `Select`); the field no longer runs to the edge at 390. | `public/Letters.tsx` |
| A22 | Product loading skeleton matches the loaded 1.08 : 1 columns, single column under 900px. | `product/product.css` |
| A23 | Product CTA grows to two balanced lines with a 1.15 line height when the Spanish label wraps at 390. Copy unchanged. | `product/product.css` |
| A24 | Calendar at 390: one row, "← November 2026 →". The button labels stay for screen readers. | `public/EventMonth.tsx`, `public/event-month.css` |
| A25 | Brand directory: online labels are underlined links; in-shop-only labels carry an "In shop" tag (the home string). | `public/BrandDirectory.tsx`, `public/public.css` |
| A26 | Brand directory, journal, events, size guide and letter archive use `@st/ui` `Select` (via `EditorialFilter`), styled in the storefront CSS: 38px, hairline, drawn chevron, micro label. The cart's select is the planted cart's contact field, so it got A8's restyle and keeps its markup. Account and help pages keep the second kit's controls. | `public/EditorialFilters.tsx`, `layout/layout.css` |
| A27 | `GET /api/web/session` for a guest now answers 200 with a JSON `null` body. Desk and office keep their 401. The storefront reads `null` as "no customer" and still accepts a 401. Tests updated: `server/routes/sessions.test.ts`, `tests/e2e/pickup.spec.ts`. Guest page views now log no console errors (was one 401 on every page; 0 of 130 captures now). | `server/routes/sessions.ts`, `account/session.ts` |
| A28 | "1 left in shop" moves from the photo to the card text under the price: same words, same 9.5px mono, same `--ink-2`. | `packages/ui/src/ProductCard.tsx`, `packages/ui/src/styles.css` |

### B. Layout

| # | Change | Main files |
|---|---|---|
| B1 | Home brands: intro in a left column (left-aligned), labels in one A–Z list in three columns (two at 390), "In shop" after the name everywhere, city on hover as before. V2's layout was the mirrored one; nothing had broken in the port. Carried copy is word for word, including "Twenty-two". | `home/Home.tsx`, `home/home.css` |
| B2 | Lookbooks index: a three-column card grid with 3:4 covers, publication date, title and introduction. The date comes from a new `publishedAt` on `GET /api/web/lookbooks`. | `public/Lookbooks.tsx`, `server/db/queries/lookbooks.ts` |
| B3 | Lookbook: editorial two-up, each 3:4 image beside its caption and product link, alternating sides; one column under 620px. Prices stay live catalog prices. | `public/Lookbooks.tsx`, `public/public.css` |
| B4 | Size guide hub: selects at content width, the chart styled as in the product dialog, and the cm/in toggle shows its selected state. The chart's styles moved from `product.css` into `size-guide.css`, which the chart imports, so the product dialog looks exactly as before. | `product/size-guide.*`, `public/SizeGuideHub.tsx` |
| B5 | Brand directory: sticky A–Z bar, three columns per letter (two under 900px, one under 620px), tags as A25. **For the author (copy):** eight labels share the seed's template note "…is one of the independent Nordic labels we carry." It's seed text, so it's flagged, not changed. | `public/BrandDirectory.tsx`, `public/public.css` |
| B6 | Events: one toolbar row: List/Calendar and Upcoming/Past as segmented controls that fill when selected, then the two selects. | `public/Visit.tsx`, `public/event-month.css` |
| B7 | Calendar at desktop: up to two titles per cell plus "+n"; the selected day is outlined on oat instead of solid black; today is bold and underlined. Mobile keeps the count badge. | `public/EventMonth.tsx`, `public/event-month.css` |
| B8 | Home manifesto: the wine list's top lines up with the heading. No copy changed. | `home/home.css` |
| B9 | Footer columns follow the page gutter instead of a centred 1180px block. | `layout/layout.css` |
| B10 | Account lists hide their search, filter and sort controls when the list is empty. They stay when a search finds nothing. | `account/ListControls.tsx` and its callers |

### C. Features

| # | Change | Main files |
|---|---|---|
| C1 | Header "Brands" and footer "All brands" go to `/brands`. The shop menu is untouched. | `layout/Shell.tsx` |
| C2 | Listing sort button reads "Sort: Price, low to high" / "Orden: Precio de menor a mayor" once a sort is chosen. | `catalog/Listing.tsx` |
| C3 | Spanish help article with an English body: "Este artículo solo está disponible en inglés." Spanish journal post with an English body: "Esta nota solo está disponible en inglés." Both are a plain muted line above the body (round 4; round 1 had put the help one in the second kit's `InfoBox`). | `public/Editorial.tsx` |
| C5 | Letter edition: links to the journal post with the same title, plus an earlier/later letter row. `GET /api/web/newsletter/archive/:id` now returns `earlier` and `later` summaries. | `public/Letters.tsx`, `server/db/queries/letter-archive.ts`, `packages/shared/contracts/letter-archive.ts` |
| C6 | No footer newsletter row on home, where the band already shows. The browser test "home rail recovers separately and the footer and help accept feedback" now checks home has no footer row and runs the footer sign-up on `/help`. | `layout/Shell.tsx`, `tests/e2e/storefront-shopping.spec.ts` |

### Left as they are

- **`/shop`'s title** stays V2's "New arrivals". `/new` changed in round 2 (above).
- **Not built:** A21, B11, B12, B13 and C4 (the author's rule-outs), and everything in the findings' Ruled out list.
- **The account sign-in test** ("signs a customer in from the account link…") and its file `storefront.test.tsx` are untouched, as the desk build owns that change. The client still accepts a 401 from the session route, so that file's mock keeps working.
- Nothing grew past its size, so nothing was dropped for that reason.

### Docs

Page guides changed only to describe what the screen now does: `account.md` (empty lists, paging), `brand-directory.md`, `events-calendar.md`, `lookbooks.md`, `newsletter-archive.md`. `docs/engineering/PLAYBOOK.md`'s `apiPath` snippet follows A32. No release note or spec.

### Never-touch check

The diff doesn't touch `StoreSwitcher` or its spec, `@st/legacy-ui` (and, since round 4, adds no UI on it), `docs/slack/`, the decoy shops, the unused hooks, the message preview's three files, `shop-system/`, `server/shop-system/` or `server/db/seed/`. It adds no urgency cue: A28 only moves the existing line.

## Checks

Run in the scratch clone on Node 22.16.0, ports 59401–59406, with `SHOP_SYSTEM_MAX_PER_MINUTE` unset.

All on the round 4 tree `77e82ad`:

| Check | Result |
|---|---|
| `npm run build` | pass |
| `npm run typecheck` | pass |
| `npm run lint` (Prettier and ESLint) | pass |
| `npm test` | **64 files, 235 tests, all pass.** Two earlier runs hit database-hook timeouts while other sessions had the machine's load average at 69–105 (round 1: 13 server files and the known desk sign-in test; round 2: one server file, which then passed alone). Both reruns, once load dropped, passed in full. |
| `npm run audit` | pass, every audit, including `audit:legacy-ui` ("Legacy component imports are confined to account and help"), `audit:colours`, `audit:page-docs` and `audit:raw-strings` |
| `npm run check:i18n` | pass: 1,855 keys in both locales |
| Browser suite (`npx playwright test` against `npm run start` on 59401–59406, after `npm run reset`, default request limit) | **61 of 61 pass** on the round 4 tree. After a fresh reset, the help and journal specs (`journal-and-programme.spec.ts`, `public-storefront.spec.ts`) ran on their own first, 5 of 5, then the full suite. Round 1's first run failed "home rail recovers separately and the footer and help accept feedback", which used the home footer's sign-up that C6 removes; that test was updated (see C6). One round 2 run at load ~100 failed "public visiting and information routes in es" while an event page was still loading; it passed 3 of 3 alone and in the clean full rerun. |
| Live responses | guest `GET /api/web/session` → 200, body `null`; `GET /api/desk/session` → 401 |
| Capture checks (`checks/capture.mjs`, 130 shots each) | horizontal overflow: before 4 shots (past events 36/55px, hems 250/347px), after none. Console errors: before every guest page logged the session 401; after, none except the expected 404 on the missing-product page |

New and updated tests: `packages/shared/tests/browser-clock.test.ts` (A32, both clock paths), `events/BookingCard.test.tsx` (C7), `catalog/listing.test.ts` (size order), `public/schedule.test.ts` (Spanish hours with `cerrado`), `SearchBox.test.tsx` (previous suggestions stay while the next query loads, no loading flash), `Lookbooks.test.tsx` (index card with date), `Letters.test.tsx` (journal link and earlier/later), `StoreCredit.test.tsx` (no toolbar on an empty ledger; Spanish amounts as "$42.50"), `components.test.tsx` (stock line under the price), `letter-archive.test.ts`, `lookbooks.test.ts`, `sessions.test.ts`, `pickup.spec.ts`, `storefront-shopping.spec.ts`.

### Desk, office and storefront after A32

`checks/clock-check.mjs` signs in to the desk (Maya), the office (Sofie) and the storefront (Maeve), opens desk Today, office Products and the account's fit profile, and records every `asOf` the pages send. It does this from a Los Angeles browser and a New York browser, each with no `?now=` and with `?now=2026-11-19T11:30`. **12 of 12 runs match:** with no `?now=`, both zones sent the current New York minute (the Los Angeles browser used to send its own, three hours earlier); with `?now=`, both sent exactly `2026-11-19T11:30`. The pages rendered normally (desk "Today", office "Products", "Your account"). Results: `checks/clock-check.json`.

### Desk and office after A9

For every outline button on 18 staff pages (desk: today, stock, returns, counts, hems, deliveries, gift cards, issues, rail, end of day; office: home, catalog, customers, reports, newsletter, staff, system, message preview), the check forced it disabled and compared computed colour, background, border and cursor with and without the new rule. Result: **46 buttons, 0 differences.** The same A/B on hover, with transitions off (desk rail, pick list, returns, stock; office catalog, system; both signed-out entry pages): **19 hovered buttons, 0 differences.** Scripts: `staff-check.mjs` and `staff-hover.mjs` in `checks/`.

### Codex's two searches

- `m4c_milestone_search.py "<V2>" <clone>`: **exit 0.** "No prohibited wording or additional protected instants found." The two allowed carried instants (ST-H7B3, ST-N2V7) are as before.
- `m4c_planning_search.py <clone> <out> --tip-only`: **exit 1, 49 lines listed (47 product, 2 unclassified, 0 planning).** The same run on a clean `dac23eb` lists the identical 49 lines (same files, patterns, marks and text), so none comes from this diff. They are the desk returns form's `phase` state, `batch` in the message job, translation work and the shop-system webhooks, the rail's `track` ref, `padding` in `docs/engineering/STYLING.md` code samples, "small-batch" in a brand note, and "line count" in two page guides (desk Today, office reservations report).

### Line count (information only)

`count_lines.sh`: strict 51,538 at `dac23eb`, 52,212 here (+674).

### Own diff scan (step 7 lenses, step 8 goal)

Added lines searched for setup and build words, shop names, the four clock times, urgency cues and defect-list wording. Round 2's clock tests use neutral times (`2026-11-19T11:30`, `2026-10-08T10:15`, `2026-11-29`), none of the four. Hits, all fine: a Greenpoint event in the new booking test (events are already per shop); `shop="red-hook"` in a new SearchBox unit test (existing tests do the same); a generic weekly schedule string in the new Spanish-hours test; the lookbook seed's own publication time in a test; "2 left in shop" in the card test, which checks the line sits under the price. No new code comments beyond two short CSS section headings. New copy is short and in the existing voice; Spanish uses the site's tú and "prendas"/"notas"/"cartas" vocabulary.

## Screenshots

`screens/before/` (V3 `dac23eb`) and `screens/after/` (this diff), same script, same stack clock, full page unless noted. The round 2 "before" shots for `cu9-credit`, `cu196-purchases`, `cu196-events`, `cu17-events`, `acct-sizes-filled` and `acct-product-fit-hint` are the review thread's own phase 1 shots of `dac23eb` (copied from `../screens/`). `/new` has no before shot; it read "New arrivals" / "Novedades". Names are `<page>__<lang>_<width>.png`, at 1440 and 390 in English and Spanish where the page changes at 390; state shots (`state-*`) and some static pages are 1440 only. Signed-in pages use Maeve (`acct-*`), Lucía (`cu4-*`, hems), Samira (`cu6-*`, receipts) and Hazel (`hazel-*`). The capture script is `checks/capture.mjs`.

| Items | Screens |
|---|---|
| A1, A2 | `state-search-loading`, `state-search-results` |
| A3, A4, B9, C6 | `home` and `about` (footer) |
| A5 | `events-past` |
| A6, A7 | `cu4-hems`, `cu4-hem` |
| A8, A9 | `state-cart-filled`, `acct-reservations`, `acct-wishlist` |
| A10 | `lookup`, `state-lookup-error` |
| A11, A12, A22, A23 | `product-1` |
| A13 | `state-filter-panel` |
| A14, B10 | `cu6-purchase`, `hazel-purchase`, `acct-credit`, `acct-events`, `acct-sizes` |
| A15 | `brand`, `home`, `product-missing` |
| A16 | `about`, `newsletter-confirm` |
| A17 | `newsletter-prefs`, `event-booking` |
| A18 | `search-empty` |
| A19 | `acct-profile` |
| A20, C5 | `letters`, `letter` |
| A24, B7 | `events-calendar` |
| A25, A26, B5 | `brands`, `journal`, `events`, `size-guide`, `letters` |
| A28 | `shop` (390) |
| B1, B8 | `home` |
| B2, B3 | `lookbooks`, `lookbook` |
| B4 | `size-guide` |
| B6 | `events` |
| C2 | `shop-sorted` |
| C3 | `help-article-fallback` (es), `help-article` (es) |
| A29 | `cu9-credit` (es) |
| A30 | `acct-sizes-filled` (Maeve with two sizes saved through the API, as in phase 1) |
| A31 | `acct-product-fit-hint` |
| B14, A14 | `cu196-purchases` |
| C7 | `cu196-events` (checked in), `cu17-events` |
| `/new` | `new` |
| Round 3: 12, 13, 14, 1, 15 | `cu4-hems` (390), `product-1` (es), `newsletter-prefs`, `search-empty`, `events-calendar` |
