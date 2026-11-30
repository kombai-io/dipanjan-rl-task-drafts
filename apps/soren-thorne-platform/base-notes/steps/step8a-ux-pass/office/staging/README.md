# Back office UX pass (step 8a, phase 2): staging, round 2

**Us only.** Nothing here goes into the repo.

| | |
|---|---|
| **Base** | V3 `main` `e359ac9` (tree `37a8fb6`), after the storefront `f60fc87` and the desk `e359ac9` |
| **Patch** | [office-ux-pass.patch](office-ux-pass.patch), `git diff --binary e359ac9 09ecd90`, sha256 `750a0fcd4bc86e1cad4b82d2c2c673eaf92577c6780ef2fbe14683a3a41700f7` |
| **Expected tree** | `5fa0a49b59a0884de1f55466ea4ea53f26a45c58` (checked: the patch applies with `git apply --index` to a fresh clone of V3 at `e359ac9` and `git write-tree` gives this tree) |
| **Size** | 163 files, +10,003 / −2,690 (+8,961 / −1,648 ignoring whitespace) |
| **Scratch commit** | `09ecd90`, Theo Marsh <theo@sorenandthorne.com> as author and committer, both dates `2026-11-28 16:45:00 -0500`, no trailer |
| **Proposed message** | `Rework the back office's pages, lists, editors and reports` |
| **Untouched** | `apps/office/src/features/messages/PreviewPage.tsx`, `server/routes/office/messages-preview.ts`, `server/notifications/preview.ts`, `shop-system/`, `server/shop-system/`, `server/db/seed/`, `packages/legacy-ui/`. The desk changes only for #14: `DeskApp.tsx` (the refusal wording through the kit helper), its refusal test and one sentence in `docs/pages/desk/sign-in.md` |

Before screens are the review's own, in [../screens/](../screens/); after screens are in [screens/after/](screens/after/) under the same names (full page, Sofie, `?now=2026-11-19T11:30`, fresh seed, 1440 wide).

## How it was built

I built a shared base myself first: one page header with breadcrumb, tabs and actions; one date format; display labels; one error, loading and not-found state; the editor's error summary and unsaved-changes guard; and the media picker. Three helpers then built catalog, content and rota/newsletter/system in their own clones, while I built reports, messages, customers, staff and the brand notes. I merged their branches, reviewed their diffs for planted-part changes and cue text, and fixed what crossed areas. After the desk landed I rebased, built the kit items and squashed everything into one commit.

## Round 2: the review's round 1 issues

All 13 issues, #14 on the author's conditions, and the three nits. Screens for this round are in [screens/round2/](screens/round2/).

| # | Change |
|---|---|
| 1 | Kit charts take `formatLabel`: the reservations line chart's ticks, dot titles and View figures periods read "Wed 21 Oct". The figures table's Value column is `.num`, header and cells. |
| 2 | The newsletter's Status is a `status-pill` (Scheduled in the note tone). |
| 3 | Subscriber language and state are in the table's `filters` slot. |
| 4 | Audit "Activity dates" is the same `RangeField` trading uses. The range's date inputs are now 36px, like the selects, so the labels share one baseline here and on trading (they sat 1px high). |
| 5 | The staff member's shifts use the rota's `clockLabel` ("9:30am–4pm"). |
| 6 | A chart with no values keeps its panel (`kit-chart kit-chart-empty`). |
| 7 | The customer's reservation Quantity is `.num`. |
| 8 | A failed read the server doesn't explain now shows the page's wording, "Could not load the rota." (each `WorkState` uses its label: "Could not load the guest list.", "…the media library." and so on). A message the server sends, such as a not-found, still shows as before. The server's 5xx body has no message, so real outages get the page wording. |
| 9 | The product editor's sticky Save bar has an `--ink-rule` top border and a soft shadow, and runs 20px past the fields on each side, so the rule can't be read as a field's bottom edge. |
| 10 | `customer.md`: "each line's pickup shop". |
| 11 | Where used names an event recap by the event's title ("Event recap · Loire by the glass"); all 18 recaps match an event. The list sits flush under its heading. |
| 12 | Media library and translations put Clear filters (or Refresh) inside the empty state as an outline button, as the send log does. `.office-empty` moved to `office.css`. |
| 13 | The translations English and Spanish cells keep line breaks (`white-space: pre-line`). |
| 14 | **Sign-in (author's ruling).** The signed-out card sits at content height and the field spans it (two `.shell[data-sidebar='false']` rules in `staff.css`; the desk already had both, so its card doesn't change). A refusal shows under the field in the form's error style. A new kit helper, `signInRefusal`, words it: a company address gets "This address doesn’t have back office access." (or "…Shop Desk access." on the desk), and any other address gets "This address cannot sign in here." dev-login returns the same 403 for both, so the wording keys on the company domain, as the review suggested. The author accepted this trade: an unknown company address gets the access line, and dev-login keeps no new error code. Other sign-in failures say "Could not sign in. Try again." in the form. A `/office/dev-login?as=` link pre-fills the field. Flow, routes and dev-login are unchanged. The desk calls the same helper, so an unknown address on the desk now gets the general refusal, not the Shop Desk one. Specs: a new `StaffEntry.test.tsx` (3 tests), and the desk's refusal test now uses a company address and checks an unknown one too. `docs/pages/desk/sign-in.md` gains one sentence. |
| Nits | Report cards are 2×2 (one column under 720px). A server-paged table with no rows leaves out search and Table options, and the toolbar isn't drawn when it would be empty. Loading and error states inside a table panel take the panel's frame (customers). |

Sign-in recheck ([screens/round2/](screens/round2/) `e01`–`e11`): office signed out, Maya refused, an unknown address refused, Sofie signed in, and the office after the session expired; desk signed out, Sofie refused, an unknown address refused, Maya signed in, the desk's own "session ended" state (a 401 on the next request) and a reload after expiry. The desk card matches the desk's staged screens.

## Rulings and author additions

1. **Trading's Previous % (ruling 1): seed, not a bug.** With the default comparison (21 Sep–20 Oct at `?now=2026-11-19`), every shop shows 100% because the seed's comparison window holds 15 lines, all collected and none expired: ST-373A ×2, ST-3FC1, ST-3F77, ST-3A1E, ST-3BB5 ×2, ST-453F, ST-3D02, ST-4280, ST-383D, ST-44AB, ST-36F0, ST-3A43 and ST-3A68, all reserved 14–20 Oct (3 Fort Greene, 6 Greenpoint, 6 Red Hook). The current period reads 26/33, 21/25 and 29/34, so the calculation is fine. Nothing changed in what the report reads or how it attributes lines; the server only adds a `total` computed from the same rows.
2. **Send log "Failed" (ruling 2).** The filter now follows each delivery's outcome: the platform's own failure, otherwise the provider's latest receipt. The options are Delivered, "Sent, no receipt yet" and "Failed or bounced". "Failed or bounced" matches the newsletter's Failed count, so its four recent letters with Failed 1 each now show their one delivery. This changed `deliveryPage` in `server/db/queries/deliveries.ts` and the contract's `status` enum. The restored `messages-preview.ts` is untouched and still compatible. There's a server test (`deliveries.test.ts`).
3. **Brand notes (ruling 3, then the author's "every templated one").** There were **nine** brands on the template, not five or eight: Ask & Embla, Elm & Iris, Hvid, Juni Studio, Linnea Bo, Mørk, Saga Ström, Sund Væv and Vinter Atelier. All nine have a written note in English and Spanish, in `apps/web/src/i18n/{en,es}/merchandise.json`, which is where the office list, the brand directory and the product page all read from. Text only; no test asserts the old text; `check:i18n` passes. The four brands with products have only V3 autumn pieces, so no carried V2 page changes. The directory now has 23 distinct notes in each language. The rota seed is unchanged.
4. **Event URLs (ruling 4): moved to the slug.** The event editor is at `/office/content/events/:slug`. An old `/office/content/events/<n>` address redirects (replace) to the slug URL, keeping the query string. The server's GET and PUT accept either. There's a unit test and an e2e test for the redirect, and the guides use `:slug`.
5. **Preferences token (ruling 5).** It's display only: delivery history and the send log's open row show `#token=…` plus its last four characters. Unit test: `delivery-display.test.ts`.
6. **C9 and C10 (ruling 6).** C9: the customer profile groups the existing lines under their reference (one rowgroup per reservation, with the reference, reservation time and line count). Each line keeps the pickup shop and status it showed before; Home shop and the purchases' Shop column are unchanged. C10: the staff member page lists that person's shifts this week and next from their shop's existing rota, read through the same `work/rota` endpoint, with a link to the rota. Head-office staff get no shifts section.
7. **New York dates (author).** Every office "today" default now comes from `officeToday()`: rota, trading, report filters, reconciliation, the staff member's weeks, the content lists' upcoming split and new-post date. It's the date part of a new `clockStamp()` in `packages/shared/browser-clock.ts`. `apiPath()` now calls it too, with identical behaviour: `?now=` as written, otherwise `shopStamp()`. Tests: a Tokyo browser with and without `?now=` (shared and office). PLAYBOOK's quoted `apiPath` snippet is updated.
8. **Test robustness (author).**
   - `vitest.config.ts` sets `testTimeout: 30000` and `hookTimeout: 60000`, and adds `vitest.setup.ts`. The setup file sets Testing Library's `asyncUtilTimeout` to 5000 in jsdom tests only; node tests still run without a document (checked).
   - 25 explicit per-test or per-hook timeouts (15–30s) were removed, because the new defaults make them redundant or shorter than the default. One of them is the storefront catalog test's 15s setup hook, which had timed out under load.
   - There were no 1s waits on this tree. No assertion changed.
9. **`.num` (author).** Number, money and quantity cells are marked `.num`: prices, stock columns, uses, pieces, booked/capacity, guests, attempts, retention figures, report counts and ratios, reconciliation line counts, newsletter figures and rota hours. The kit `DataTable` takes `num` on a column, and plain tables use `className="num"`. The helpers' own right-align workarounds are gone. **Times are not `.num`:** tabular figures in Schibsted give the colon and comma a digit's width ("Thu 19 Nov , 2 : 30pm"), the defect desk A1 removed. Office times stay proportional; the desk shows its times in the mono face. Say if you want them `.num` anyway.

## Items

All 64 are built; none was left out. "Kit" marks a change in `packages/ui`.

### A. Defects
| # | What changed |
|---|---|
| A1 | Kit: buttons with `link-under` in table cells read as left-aligned underlined links. Media library shows the file name as the button, with its folder as a muted line under it; translation Record cells use the same link look. |
| A2 | Kit: `.shell .kit-scroll { position: relative }`. The merch grid's sr-only row labels no longer escape, so the 640px of blank scroll is gone. |
| A3 | One `PageHeader` everywhere (title, optional breadcrumb, tabs, actions, status). Siblings share one structure, so the title and tabs no longer jump. The merchandising grid has the catalog tabs. |
| A4 | One breadcrumb style through `PageHeader`'s parent link. Attendance links back to its own event's editor. |
| A5 | Newsletter (Campaigns / Subscribers) and System (Audit log / Dead letters / Audit retention) use tabs with the current one marked; "Compose a letter" is a header action. |
| A6, A7 | One format through `officeDate`/`OfficeDate`/`officeRange`: "Thu 19 Nov", "Thu 19 Nov, 2:30pm", the year added outside the current year, ranges as "21 Sep – 20 Oct 2026". This covers attendance, the audit diff, version pickers, reconciliation, trading, rota, every list date, the send log, the newsletter and the delivery timeline (kit `Timeline` gains `formatTime`). The raw value still sorts. |
| A8 | Display labels: shop names (trading select and rows, rota), languages, sentence-case statuses and audit actions, topics, record types, "English subject", collection titles. Every shop list keeps the same options. |
| A9 | Plurals through `plural()` (reconciliation, "Apply to 1 product", retention, records read). |
| A10 | Grid prices as $ through `Price`; piece names link to the editor. Kit: a narrow checkbox column with a screen-reader-only "Select page", and "1 selected · Clear selection" spaced, with a link-style button. |
| A11 | One primary per form, the rest outline, at their own width: media and translation editors, retention, composer, rota editor, the media replace confirmation. |
| A12 | Kit: a fieldset with no class of its own loses the browser frame, and its legend reads as a section title (`:where()`, so classed fieldsets such as the desk's keep their look). Lookbook, composer and editor fieldsets have office styles; the Table options legend has its own. |
| A13 | Lookbook: small outline Move earlier / Move later with a gap; Remove panel is a quiet text button that still confirms. |
| A14 | An existing lookbook's heading is its title; list titles are underlined links. |
| A15 | Journal post and event: the publish row sits on one baseline; each help line sits under its own field. |
| A16 | Header actions: "Guest list" on the event, "New lookbook", "New post", "New event"; Staff no longer repeats the rota link. |
| A17 | Rota: names are link-style buttons; Week containing is at field height; hours are a table with a total row; Approve cover is primary and Decline outline, with a gap. |
| A18 | Trading: the filter panel the other reports use; each date range is one labelled control; the comparison fields show the default period; Export sits in the table toolbar. |
| A19 | Kit charts: a value scale (3–5 ticks); up to 16 bars get category labels and values; line charts label their first, middle and last dates; full panel width; values on hover. Sell-through uses a new horizontal form: rows under each shop, largest first. |
| A20 | Audit changes open in a side sheet (kit `Dialog`/`Sheet` gains `className`), with values formatted for people and an outline Close. |
| A21 | Send log and newsletter: an open row is a full-width detail row (`colSpan`); the other columns keep their widths. |
| A22 | Customers and the send log sit in the kit table panel, with the kit pager at the foot ("Rows per page" there, not in the filter bar). |
| A23 | Send log / Suppressed addresses are a tab pair; delivery history has spaced panels. |
| A24 | Marketing gets a plain no-access note, with no controls or retry and no flash of the tools. |
| A25 | One error state (`OfficeError`, outline "Try again"), worded per page. Unknown filter values in the URL are ignored on translations and the send log. |
| A26 | Editor fields fill their grid column; group legends are section titles. |
| A27 | House-style price messages in the contract ("Enter a price." / "Enter a price of 0 or more."). Errors show as a summary at the top of the form, with links to each field and checkbox groups named by their legend, and focus moves to the first error. |
| A28 | One visible heading per table on the customer page; the captions stay for screen readers and tests. |
| A29 | Unknown route: a sentence and a link to the catalog. "Customer not found." and "Staff member not found." gained full stops. |
| A30 | Kit Table options: one choice per line in a hairline menu, with a legend and a separate Compact rows; it opens below its button. |
| A31 | Journal post: one image control (path, Choose from library, preview); alt texts full width. |
| A32 | Kit `FileDrop`: an outline "Choose CSV" button with the file name beside it inside the dashed zone, the native input hidden but labelled, and the heading styled as a field label. |

### B. Layout
| # | What changed |
|---|---|
| B1 | Kit `DataTable`: a `filters` slot between the search and Table options; Table options and actions sit at the right; `hideLabel` keeps headings that repeat the page title for screen readers only; search labels are sentence case. Staff and events put their filters in the panel. The media library, translations and audit log filters still sit in their own panel above the table, as their server-side filters always did. |
| B2 | Kit: the page scrolls, not the table, and the header row sticks under the top bar; a table scrolls sideways under 900px. |
| B3 | Kit `toolsFrom`: record lists with fewer than 10 rows drop the search and Table options. Kit tables, the customers list and the send log hide the pager while everything fits on one page of 25. The desk's A4 never changed the kit pager, so this is the office's own version. |
| B4 | One Products table (photo, product, brand, colour, swatch, sizes, price), with columns chosen in Table options. Variants and Sizes redirect to it with their query kept, and stay as product editor tabs. |
| B5 | Status pills (kit `status-pill` class) on journal, events, lookbooks, newsletter and the send log; reconciliation results are pills, with mismatches in the warn tone. |
| B6 | Product editor: English and Spanish side by side per field, a thumbnail in the header, Save in a sticky bar. No storefront link: it has no same-origin address in dev, and hard-coded hosts fail `audit:local-services`. |
| B7 | Collection categories in a 4-column grid (2 under 900px). |
| B8 | Reconciliation: the comparison comes first, with one Mismatches / All switch; the two sources follow as summary panels with plain inspect tables. |
| B9 | Totals: an "All shops" row on Collected and expired (when more than one shop shows) and in the trading table's footer, plus a headline strip on trading. Shops follow the shops list order. |
| B10 | Reports hub: four cards, each with a one-line description. |
| B11 | Attendance: a figure strip with capacity beside it; Export in the bookings toolbar. |
| B12 | Rota: a 7-column hairline week grid with shift rows, cover pills and an hours side panel. |
| B13 | Media detail: image left, alt texts as full-width textareas, Where used linking to the product, post or lookbook editor. |
| B14 | Merch grid: one toolbar, with bulk edit on the left and Import / Export CSV as outline buttons on the right. |
| B15 | One loading skeleton shaped like the table panel (`OfficeLoading`). |
| B16 | Customer and staff facts in a panel. |

### C. Features
| # | What changed |
|---|---|
| C1 | New post and New event: `POST` routes that validate like the PUT, take the slug from the title and refuse duplicates. The new record is a studio draft until published. The new event form keeps the same shop select. |
| C2 | Journal: Status column (Draft / Scheduled / Published) and "Spanish: Done / Missing". |
| C3 | Events: upcoming first with Upcoming / Past, Booked / capacity, and a guest list link; the Shop column is unchanged and there's no shop filter. |
| C4 | The brand editor lists its pieces; the collection editor shows the pieces its rule includes (names and prices only); brand names in the products table link to the brand. |
| C5 | Choose from library (`MediaPicker`) beside every image path: product primary and gallery images, journal post, lookbook panels. |
| C6 | Post, event and lookbook share one save model: status in the header, then Save draft, Preview, and Publish, which reads Schedule once a time is set. Versions, the diff and restore-as-draft stay. |
| C7 | Unsaved-changes guard on the product, brand, collection, post, event and lookbook editors (tab close and in-app links). Save then navigate doesn't prompt. |
| C8 | Content and Catalog translations open on their own record types (a server `area` filter), with a "Missing Spanish (n)" toggle. |
| C9 | Customers: sortable Name, Email and Joined, a count, and 25/50 rows. Profile lines grouped by reference (ruling 6). |
| C10 | Staff member shifts this week and next (ruling 6). |
| C11 | Send log: a "Sent between" date range, recipients linked to their customer where one exists, and the outcome filter (ruling 2). |
| C12 | Newsletter: an open letter shows each edition as subscribers get it (the shared `letterText()`, now also used by the sender, with identical output). Failed opens the send log at that letter's failed deliveries; Unsubscribed opens the subscribers who left. |
| C13 | Reconciliation: Last 7 / Last 30 days list each day's references and mismatches, and Open day goes to that day. One shop-system read per range, through the same comparison. |
| C14 | `/office` opens a new **Overview** (with its own sidebar entry, a kit nav icon): catalog and editorial fields still without Spanish, journal posts, lookbooks and newsletters scheduled (with the next letter's time), messages failed or bounced, suppressed addresses, and, for owners and developers, jobs waiting for replay. Each figure links to the page where the work is done. It uses the same reads as those pages and nothing about stock, reservations or a shop. The catalog stays at `/office/catalog`. Guides: `overview.md`, `entry.md`. Four specs that started from the catalog after sign-in now open Catalog from the sidebar first; one waits for the overview's reads to settle before it watches the workbench's request. |
| C15 | Audit: names with the email on hover; Person as a staff select (still filtering by email); record chips link to the product, post, event or lookbook. |
| C16 | Brand country as a select of country names that stores the same code; product sizes as ordered chips (add, move, remove; at least one; no duplicates). |

## Kit (`packages/ui`) changes, all office-facing
`staff.css` (table toolbar order, filters slot, Table options menu, scroll box and sticky header, checkbox column and selection line, link buttons in cells, unclassed fieldsets, chart labels and rows, CSV drop zone); `work.css` (CSV drop zone layout only); `DataTable.tsx` (`num`, `filters`, `hideLabel`, `footer`, `toolsFrom`, the checkbox header, the selection line, the pager hidden under 26 rows); `Charts.tsx` (scale, labels, values, horizontal rows); `PageControls.tsx` (`Timeline` `formatTime`); `Dialog.tsx` (`className`); `CSV.tsx` (Choose CSV control); `StaffShell.tsx` (an `overview` nav icon); round 2 adds `StaffEntry.tsx` (`signInRefusal`, the refusal under the field) and the signed-out card rules in `staff.css`. Docs: `docs/pages/ui/work-controls.md`. `docs/engineering/STYLING.md` gains prose and a quoted `staff.css` block; every quoted block in `docs/` still matches its source verbatim. Tests: `work.test.tsx` (+3), `StaffEntry.test.tsx` (new, 3).

## Server and contract changes
- `deliveries.ts`: outcome, date range, customer links.
- `customers.ts`: sort, direction, page size.
- `reconciliation.ts`: `reconcileDays`, with a `work/reconciliation/range` route.
- `office-trading.ts`: `total`.
- `content.ts`, `office-studio.ts`, `office-events.ts` and `lookbooks.ts`: new posts and events, list statuses, seats.
- `catalog-records.ts`: lists journal records created in the office.
- `translation-work.ts`: `area` and `missing`.
- `media-library.ts`: use links; an event recap is labelled with the event's title.
- `office-newsletter.ts`: `letterText`, same output.
- `staff.ts` and `customers.ts`: full stops.
- Contracts: `messages`, `office-catalog`, `office-newsletter`, `office-studio`, `office-trading`, `reconciliation`, `translation` and `media`; `browser-clock.ts`: `clockStamp`.
- **Studio publish and schedule** now apply the PUT's Spanish custom-time rule, so publishing from the studio can't skip a check that saving enforces.

## Checks (round 2, final tree `5fa0a49`, ports 59501–59506, `SHOP_SYSTEM_MAX_PER_MINUTE` unset)
| Check | Result |
|---|---|
| `npm run build` | 0 |
| `npm run typecheck` | 0 |
| `npm run lint` | 0 ("All matched files use Prettier code style!") |
| `npm test`, run 1 (alongside the screen runs, load ~28) | 73 files, 295 tests passed |
| `npm test`, run 2, alongside the full browser suite (load ~34) | 73 files, 295 tests passed; the browser suite passed 62/62 at the same time |
| `npm run audit` | 0 (all steps) |
| `npm run check:i18n` | 1,864 keys in both locales, including 80 complete product records |
| Browser suite, alone, fresh seed plus my screen sessions | 62/62 |
| Codex milestone search (V2 vs clone, one ref) | exit 0: "No prohibited wording or additional protected instants found." |
| Codex planning search (`--tip-only`) | exit 1, listed 49, unclassified 2, planning 0: the same two base lines as round 1, `docs/engineering/STYLING.md:310` "padding: 14px 18px 16px;" (a quoted desk rule) and `docs/pages/desk/today.md:7` "line count" (desk prose), both unchanged at `e359ac9` |
| `count_lines.sh` (information only) | strict 53,591 at `e359ac9` → 58,582 at `09ecd90` (+4,991); office 10,559, ui 4,003 |
| Quoted code in `docs/` | all 17 STYLING.md and 4 PLAYBOOK.md blocks still match their source verbatim |

Round 1's runs, for reference: the same set passed on `d239419` (72 files / 292 tests; 62/62). An e2e run once lost a storefront pickup spec to a stock race between two parallel specs, and a run under heavy load once caught the System audit e2e clicking before the Person filter refetched; that test now clicks a row of the chosen person.

## Desk and storefront after the kit change
- **Round 2 recheck:** after the round 2 kit changes (signed-out card rules, empty-table tools, chart figures), the same 26 desk pages at `?now=2026-11-24T15:00` on a fresh seed are **pixel-identical** to round 1's. The desk's sign-in is in the round 2 screens. The storefront renders no `.shell` and uses only `Photograph` and `Price` from the kit, so no round 2 change can reach it.
- **Desk:** rechecked on the final kit. I shot 26 desk pages as Maya at `?now=2026-11-24T15:00`: every list and detail page, both forms that use fieldsets, and the returns form mid-flow with receipt P-7838. I took them first with the kit at `e359ac9` and then with mine, swapping only `packages/ui/src` and rebuilding the desk. **All 26 are pixel-identical.** My first fieldset rule did shift the returns line by 2px ([checks/desk-returns-line-before-after.png](screens/checks/desk-returns-line-before-after.png)); I scoped it to unclassed fieldsets, and the recheck is identical.
- **Storefront:** home, shop, a product, brands, journal, events, help, lookbooks and the size guide, at 1440 and 390, swapped the same way. 14 of 18 are pixel-identical. `/shop` at both widths differed once, but a second after-shot matches the before shot exactly. The product page differs between two shots of the same build too (its lower rails load images at different moments). Nothing the storefront uses changed in the kit.

## Self-check (step 7 lenses, step 8 goal)
- I scanned the added lines for setup and build words, shop names and the four clocks.
  - Shop names appear only in tests of already-right features (events, rota, the merch stock columns) and in the moved shop list `labels.ts`. That list is the rota's three, now shared with the trading select, with no option added or removed.
  - No capture clock appears. I moved a reconciliation test off the date 14 Nov.
- No shop picker, filter, column or grouping was added anywhere new. No decoy shop is filtered or shown. No report reads anything new.
- No urgency cues. No stock in collections, lookbooks or newsletter rows.
- Every page guide I touched describes the screen. There are no new dated docs, release notes or specs.

## Notes for the review
- **Receipts after a reset.** The messaging sandbox posts its seeded delivery receipts to the platform 25 a second, so after `npm run reset` they take about half an hour to arrive in full, oldest first. Until then the send log's Delivered / Failed or bounced filter and the overview's figure count only what has arrived, while the newsletter shows each letter's stored figures. That's the base's receipt loop, unchanged. On a stack that has run a while, "Failed or bounced" at `?now=2026-11-19T11:30` lists the four deliveries behind the newsletter's Failed 1 counts; `s18-send-log-failed` and `01-home` are retaken after the receipts arrived.
- The field summary repeats each field's message inside its link, so a spec that does `getByText(<field error>)` after a failed save needs `exact: true`. The catalog spec is updated.
- There's no StatusPill component; pills use the kit's `status-pill` class, as before.
- Translations' empty text still reads "There are no catalog or editorial fields yet." on both routes, because a unit test asserts it.
- The office's dev sign-in writes a "Session · office" audit row at the clock, so repeated sign-ins fill the top of the audit log. That's base behaviour, unchanged.

## Screens
[screens/after/](screens/after/) holds 70 shots, retaken for round 2 on a fresh seed except `01-home` and `s18-send-log-failed`, which keep round 1's shots taken after the receipts arrived (round 2 changes neither page); each pairs with the same name in [../screens/](../screens/). Some I added: `s09-reconciliation-30-days` is the range view, and `c12-product-save-empty-name` shows the summary at the top with focus on the first error. [screens/checks/](screens/checks/) has the desk returns crop, the sell-through rows and the sticky products header.

[screens/round2/](screens/round2/) has this round's checks: `e01`–`e11` sign-in, `r01`–`r13` the review's issues by number, `n01`–`n03` the nits.
