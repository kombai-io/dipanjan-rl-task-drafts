# Area 3: page guides and design notes (`docs/pages/`, `docs/design/`) at `29e92e8`

All paths are under `docs/pages/` unless they say otherwise.

| # | File:line | Lens (cue/slop) | Kind | Severity | What's wrong | Suggested fix |
|---|---|---|---|---|---|---|
| 1 | desk/today.md:5 | cue | names the fix | must | "reads the open queue from `/api/desk/queue` with no shop parameter" tells the reader the endpoint takes a shop and the page doesn't send one (the route does parse an optional `shop`). The same paragraph ends "A Fort Greene or Greenpoint sign-in still opens the Red Hook counter." | "The page reads the open queue from `/api/desk/queue`." Keep "The counter block uses Red Hook's name, address and hours, including closures or special hours." Cut the last sentence. |
| 2 | desk/stock.md:5 | cue | names the fix / contrast | must | "The API includes open shops. The screen has one quantity column headed **Red Hook**." This sets the data that's available beside what the screen shows. | "The quantity column is headed **Red Hook**. A zero means the counter has no units available in the size." Cut the first sentence. |
| 3 | desk/stock.md:10 | cue | check at other shops | must | "Select a piece with different stock by shop. Compare the visible sizes against Red Hook's counts in the response." | "Select a piece and compare the sizes on screen with the response." |
| 4 | desk/reservation.md:15 | cue | names the fix | must | "The staff page has reservation-level controls. The separate line API is available to API callers." This points at the unused per-line endpoint. | Cut both sentences. |
| 5 | desk/deliveries.md:9 | cue | check at other shops / defect framing | must | "Sign in at Greenpoint and confirm the receiving header still says Red Hook." | Cut the step. Line 11 can read "Post a receipt, check the stock and open the received order's activity." |
| 6 | desk/hold-slip.md:9 | cue | check at other shops | must | "Open a slip for a split reservation while signed in at Fort Greene … the deadline with Red Hook's pickup window." | "Open a slip from a reservation. Compare every piece with the reservation and the collect-by time with the pickup window." |
| 7 | desk/sign-in.md:3, :7 | cue | contrast / names the fix | must | Line 3 says "The session carries the employee's assigned shop." Line 7 says "The Red Hook collection details stay on the counter." Together they say the shop is known and not used. Line 7 also has "sign in with a till address", which is unclear. | Cut line 7's last sentence. Use "sign in with a work address". |
| 8 | desk/customers.md:3, :5, :11, :13 vs :15 | slop | factual contradiction | must | The first half says "enter the customer's complete mobile number", "An invalid number shows a field error", "This page provides an exact mobile lookup". Line 15 says "The directory accepts a mobile number, name or email." The page has one `q` field ("Mobile number, name or email") and asks only for three digits. | Rewrite lines 3–5: "At `/desk/customers`, search by mobile number, name or email. Numbers match with spaces, punctuation or a US country code. A number with fewer than three digits shows a field error." Cut line 13. Check 3: "Try a search with no match and one with two digits." |
| 9 | web/purchase-receipt.md:5 | cue | one-shop vs per-shop side by side | must | "Each shows the branch that took the return …" then "The purchase history still labels receipts Red Hook." That's a per-shop feature and a one-shop label in adjacent sentences, with "still". "Branch" also breaks house usage ("shop"). | "Each shows the shop that took the return, its outcome and any store credit issued." Cut the last sentence. |
| 10 | web/account.md:7 | cue | defect framing | must | "Detail shows the pieces, one status and the Red Hook address." "One status" only makes sense if there could be several. | "Detail shows the pieces, the status and the Red Hook address." |
| 11 | web/storefront-interactions.md:15 | cue | defect framing | must | "The guest page still shows the Red Hook collection address." "Still" frames it as left over. reservation-lookup.md:3 already says this. | Cut the sentence. |
| 12 | ui/work-controls.md:5 | slop | code that doesn't exist | must | "Set `queryPrefix` to keep the search, sorting…". `DataTable` has no `queryPrefix` prop. URL state goes through `view`/`onViewChange` with `readTableView`/`writeTableView(params, prefix)`. `queryPrefix` appears nowhere else in the repo. | "Pass `view` and `onViewChange`, and read and write them with `readTableView` and `writeTableView` and a prefix, to keep the search, sorting, page size, visibility and density in the link." |
| 13 | office/images.md:3 vs office/media-library.md:3 | slop | contradiction / stale page | must | Both document `/office/catalog/images`. The route renders `MediaLibrary` (heading "Media library", folder and usage filters). No page there lets you "find a product by name or colour and check its saved primary image". Gallery editing is the product editor's Images tab. | Delete images.md. Move its two rules ("up to six gallery images", "alternative text in both languages") into office/product.md's sentence on tabs. |
| 14 | desk/*.md "Counter check" (see pattern P1) | cue | map of one-shop vs this-shop pages | must | 9 of the 15 desk check lists sign in at another shop or use a two-shop reservation. The pre-October pages end on "Red Hook" (deliveries:9, hold-slip:9, stock:10). The October pages end on "this shop" (returns:11, events:10, issues:9, gift-cards:10). Read together they sort the desk. | Cut the shop steps from today:11, picklist:9, deliveries:9, hold-slip:9 and stock:10 (rows 3, 5, 6, 18). Keep returns:11 and gift-cards:10, whose rules are about other shops. Rewrite events:10 and issues:9 without a second sign-in, e.g. "Check that tomorrow's event is not listed" and "Assign an issue, sign out and check that the next shift sees it". |
| 15 | desk/hold-slip.md:5 | cue | repetition | should | "The same Red Hook details print on each slip." That's the third Red Hook in 11 lines, after line 3 already says it. | Cut the sentence. |
| 16 | desk/rail.md:3, :5; desk/picklist.md:3 | cue | tidy contrast | should | "The list includes every shop's prepared, open lines" is followed by "using Red Hook's pickup timetable for each reservation". The pick list does the same: "every shop's open reservation lines … Hold ends use the Red Hook timetable." | Rail: "`/desk/rail` lists prepared lines still on hold, from `/api/desk/rail`, ordered by hold end." Pick list: "It lists open reservation lines in hold-end order, with the reference, customer, piece, size and quantity." |
| 17 | desk/rail.md:13 vs :19 and hold-slip.md:5 | slop | contradiction | should | "The rail is a view of existing preparation marks." But the rail has manager **Release** (line 19) and **Print slips** (hold-slip.md:5). | Cut line 13. |
| 18 | desk/today.md:11; desk/picklist.md:9 | cue | check at other shops | should | "Use a reservation with pieces from two shops." / "Print a list with a reservation spanning two shops." | "Use a reservation with two lines." / "Print a list with a two-line reservation." |
| 19 | desk/reservation.md:7, :19 | slop / cue | repetition | should | Whole-reservation behaviour is said three times (7 "act on the reservation as a group … together", 15, 19 "updates the whole reservation"). Note editing is said twice (7, 21). | Keep line 7's first sentence. Line 19: "Each action asks for confirmation." Cut "Staff can edit their own notes" from one of the two places. |
| 20 | desk/customer.md:5 | cue | pointer | should | "The purchase table labels the shop **Red Hook**." The bold makes a small detail stand out. It's repeated in web/account.md:11 and web/purchase-receipt.md:5 (pattern P5). | Cut the sentence. |
| 21 | desk/events.md:10 | slop | wrong page name | should | "confirm that the event is absent from Today". The Today page (`/desk`) lists no events. The page is "Today's events". | "…absent from Today's events." (or the rewrite in row 14) |
| 22 | web/account.md:11 | slop / cue | broken list | should | "Receipts show the date, pieces, amounts and Red Hook." A shop name is listed as if it were a field. | "Receipts show the date, pieces and amounts." |
| 23 | web/reservation-change.md:3 | cue | emphasis | should | "The collection option applies to the whole reservation." This stresses scope the way the planted part works. | "Choose a new collection option. The page shows the Red Hook collection deadline before you confirm." |
| 24 | office/brands.md:5; office/collection.md:5 | cue | "still" framing | should | "Brand pages still limit the display to pieces available at the selected shop." / "The storefront still limits its cards and filters…" An office guide has no reason to restate storefront stock scope, and "still" reads as a known limit. | brands.md: cut the sentence. collection.md: "The storefront shows only pieces in stock at the selected shop." |
| 25 | web/search-events.md:3 | slop | template slot | should | "2026-07-09 · `Header search`". The route slot holds a non-route in code formatting. | "2026-07-09 · the header search on every page" |
| 26 | office/reservation-reconciliation.md:5 | slop | broken sentence | should | "Reports reads the platform confirmations and till register independently." | "The report reads the platform's confirmations and the till's register separately." |
| 27 | web/store-credit.md:9 | slop | generated-looking | should | "A first-time reader can open purchases, while a search with no results can be cleared." It joins two unrelated facts with "while". | "With no credit yet, the page links to purchases. A search with no results can be cleared." |
| 28 | web/public.md, web/storefront-interactions.md, web/editorial-navigation.md, web/company.md | slop | padding / duplication | should | Four overview guides restate the page guides. About/Privacy/Terms appear 3×, the wine bar 4×, events naming their shop 4×, the 20-minute link 3×, 48 per page 2×, and the profile's read-only Red Hook label 2×. | Cut storefront-interactions.md and editorial-navigation.md to what no page guide covers (or delete them). Trim public.md to the help-content instructions (line 5). |
| 29 | web/search.md:5; web/storefront-interactions.md:7; web/search-events.md:9 | slop | nouns swapped | should | The header-search keys are described three times: "Use the arrow keys to move through suggestions, Enter to follow … Escape to close the list. Recent searches stay in the browser." / "…move between suggestions, Enter to open one and Escape to close the list. Recent queries stay in the browser." | Keep it in search.md only. |
| 30 | 14 dated guides (pattern P2) | slop | templated | should | Title, "YYYY-MM-DD · \`route\`", one paragraph, "## Checking the page", one paragraph. 11 are exactly 9 lines. They are exactly the 14 guides whose name matches a spec. Nothing else in the folder carries a date. | Drop the date lines (the release notes hold dates), or vary the shape. Fold "Checking the page" into the body where it's one paragraph. |
| 31 | 8 desk guides (pattern P3) | slop | one-line closers / appended sections | should | A closer follows the check list ("Stock lookup is read-only.", "This page provides an exact mobile lookup.", "The page displays purchase history for staff reference.", "Use the till for sales totals.") and then another section is appended. Rows 8, 17 and 33 are where the appended part contradicts the body. | Cut the closers. Merge each appended section into the body above the checks. |
| 32 | desk/customer.md:5 vs :15 | slop | stale | nit | "Both histories have independent empty states." There are now three tabs (reservations, purchases, hem tickets). | "Each tab has its own empty state." |
| 33 | desk/day.md:3 vs :15 | slop | stale | nit | "on the current New York date" vs "Choose a report date to list that day's activity". | "…on the chosen New York date (today by default)…" |
| 34 | desk/customer-requests.md:1, :5 | slop | terms | nit | The title is "Customer call-backs", but the nav and page heading are "Customer requests", and issues.md:5 has a separate "call-back" issue type. "Telephone" is used here, "mobile" everywhere else. | Title "Customer requests". Use "mobile". |
| 35 | office/entry.md:3 | slop | stale fact | nit | "The navigation links to catalog, content, customers, reports, messages and staff." The nav also has Newsletter, Rota and System, and "messages" is two links. | "…catalog, content, customers, reports, message preview, send log, staff, newsletter and rota, with System for owners and developers." |
| 36 | office/staff-rota.md:3; web/shop-visits.md:3 | slop | register | nit | "choose a location, and move between weeks" (stray comma) / "lists the open locations". The house word is "shop". | "choose a shop and move between weeks" / "lists the open shops" |
| 37 | office/audit-retention.md:5 | slop | awkward | nit | "Browse archived entries to use the usual person, record, text and date filters." | "Archived entries take the usual person, record, text and date filters." |
| 38 | office/staff-member.md:5 | slop | closer | nit | "This page is a directory entry." | Cut. |
| 39 | office/translation-workbench.md:3, :5 | slop | facts | nit | The header gives `/office/catalog/translations` and the body `/office/content/translations` (both exist). | "Catalog (`/office/catalog/translations`) and Content (`/office/content/translations`) open the same workbench." Drop the header route. |
| 40 | web/events-calendar.md:3 | slop | format | nit | Route not in backticks, unlike the other 13 dated lines. | `` `/events?view=calendar` `` |
| 41 | web/public.md:5 | slop | facts | nit | "The English Markdown files in `apps/web/src/content/help/`". The files are `.mdx`. The count (fourteen) and `es/` are right. | "The English MDX files…" |
| 42 | web/public.md:9 | cue | fixture talk | nit | "The calendar reads the events API in seed order." | Cut "in seed order". |
| 43 | desk/customer.md:9, reservation.md:5, :7, stock.md:3, office/sizes.md:5, office/variants.md:5 | slop | terms | nit | The shop system is called "the vendor" in 6 places, "the shop system" or "the till" elsewhere. | "the shop system" throughout. |
| 44 | office/message-preview.md:3; office/send-log.md:3; web/lookbooks.md:11; office/lookbook-studio.md:11; desk/customer-requests.md:11 | slop | route-only lines | nit | Stand-alone sentences that only state a route ("The preview address is `/office/messages/preview`."), some after the check section. They read as added to satisfy `scripts/audit-source.ts`'s route check. | Put the route in the first sentence, e.g. "Open **Message preview** (`/office/messages/preview`) in the back office." |
| 45 | office/reports-reservations.md:5; office/trading-reports.md:5 | cue | emphasis | nit | "counts once for its own pickup shop" / "the expiry of the line's own shop hold". The "own" stresses per-line shops in already-right reports. The desk rail says "Red Hook's pickup timetable for each reservation". | Drop "own". |
| 46 | desk/today.md:5 | slop | wording | nit | "`/api/desk/today` returns hold ends and collects the day's collection marks". | "…returns hold ends and the day's collection marks…" |
| 47 | web/home.md:3 | cue | wording | nit | "The posters, shop visit, wine bar and footer keep the Red Hook address and hours." "Keep" implies something left over. | "…show the Red Hook address and hours." |

## Patterns

- **P1. The desk check lists form a shop map (9 of 15 desk guides).** Every desk guide says which shop it reads, and nine "Counter check" lists test that from another shop.
  - **The one-shop pages** say Red Hook, sometimes with "still" or "stays":
    - deliveries:9 "receiving header still says Red Hook";
    - hold-slip:9 "signed in at Fort Greene … Red Hook's pickup window";
    - stock:10 "Compare … against Red Hook's counts";
    - sign-in:7 "The Red Hook collection details stay on the counter";
    - today:5 "still opens the Red Hook counter".
  - **The October pages** say "this shop":
    - returns:11 "signed in at Greenpoint … joins Greenpoint stock";
    - issues:9 "Sign in at two shops and compare";
    - events:10 "Sign in at another shop";
    - gift-cards:10 "at a different shop".

  Each page alone is fair "as it is" writing. The parallel check steps make the folder a ledger. Rows 1–7, 14, 16 and 18.
- **P2. Two skeletons cover 48 of 86 guides.**
  - **Dated, 14 guides:**
    - The skeleton: "# Title / YYYY-MM-DD · \`route\` / one paragraph / ## Checking the page / one paragraph". 11 are exactly 9 lines.
    - They are exactly the 14 guides whose name matches a `docs/specs/` file (brand-directory, newsletter-archive, events-calendar, size-guide, past-events, lookbooks, lookbook-studio, translation-workbench, media-library, search-events, reservation-reconciliation, customer-requests, store-credit, audit-retention).
  - **Route plus checks, 34 guides:** a route-led paragraph, then a check heading. The heading has four names for the same thing: "Counter check" 15, "Using the page" 11, "Checks" 8, and the dated "Checking the page" 14. 19 of the 23 bulleted check lists have exactly three bullets.
  - **The rest, 38:** route-led notes of 3–7 lines, 26 of them opening "At \`/…\`,".
  - Two quotes follow below.
- **P3. Closer plus appended section (8 desk guides).** customer, customers, day, picklist, rail, reservation, stock and today each end the check list with a one- or two-sentence closer, then append a further section. In customers, rail and day the appended section contradicts the body.
- **P4. "Still" as a pointer (6 places).** today:5, deliveries:9, purchase-receipt:5, storefront-interactions:15, brands:5, collection:5. The other "still" uses in the folder are ordinary.
- **P5. Small one-shop labels stated more than once.** The in-shop purchase label is in desk/customer:5, web/account:11 and web/purchase-receipt:5. The profile's read-only Red Hook label is in web/account:17 and web/storefront-interactions:21. The whole-reservation scope is in desk/reservation (3×), desk/today:21, desk/rail:19, web/reservation-change:3, and web/account:7 ("one status").
- **P6. Web overview guides duplicate the page guides** (row 28). public, storefront-interactions, editorial-navigation and company restate listings, product, search, account, shop-visits, events and sign-in.

**Template quotes:**
- **The dated skeleton,** `web/brand-directory.md`: "2025-04-24 · \`/brands\`" / "Browse the labels alphabetically…" / "## Checking the page" / "Check a label with two categories, use both filters together and reload the address." `web/size-guide.md` has the same shape: "2025-08-07 · \`/size-guide\`" / "Compare the general clothing and shoe charts…" / "## Checking the page" / "Choose Nord & Vale and compare the inside leg in both units."
- **The desk skeleton,** `desk/stock.md`: route paragraph / "## Counter check" with three bullets / "Stock lookup is read-only." / appended paragraph. `desk/rail.md` has the same shape: route paragraph / "## Counter check" with three bullets / "The rail is a view of existing preparation marks." / "## Working the rail".

## What exists and what doesn't

- **The app routes** named in the guides all exist in `apps/{web,desk,office}/src/routes.ts`. This includes `?view=calendar` and `?tab=retention`.
- **The API endpoints** exist too:
  - `/api/desk/*` (queue, today, reservations, stock, rail, print/picklist, day, customers);
  - `/api/office/*` (customers, staff, reports/:report, catalog/products);
  - `/api/web/search` and `/api/web/search/groups`.
- **The paths** exist: `server/search/job.ts` (3am rebuild, matching the doc), `apps/web/src/content/help/` (14 articles, as the doc says, though they're `.mdx`) with its `es/` folder, and `public/images/`.
- **The components** exist:
  - in `packages/ui`: DataTable, Pagination, FilterBar, Combobox, DatePicker, DateRangePicker, Calendar, Menu, Popover, Tooltip, Stepper, Timeline, FileDrop, BarChart, LineChart, PrintPage and ConfirmDialog;
  - in `legacy-ui`: LegacyPager, LegacyDataList, LegacyTabs and LegacyDateRow.
- **What doesn't:** the `queryPrefix` prop (row 12), and the product-images list at `/office/catalog/images` (row 13).
- **Spot-checked facts that hold:**
  - the hem promise (a week after the next Wednesday);
  - the delivery manager threshold (over two units);
  - returns over $300 ($300.00 in cents);
  - the desk idle limit (10 hours);
  - the sign-in link (20 minutes);
  - slip copy (48 hours);
  - the six recent pieces;
  - the one-minute queue refresh;
  - j/k keys;
  - the six-character code;
  - the `?hem=` and `?digest=` previews;
  - all the bold UI labels.
- **No capture clock** appears in any guide or check step. The only times are 3am, 7pm and 4pm (event wording examples), and "the desk clock" / "request clock", which the README's "The clock" section explains.
- **No setup words:** none of the setup or build words (task, agent, capture, milestone, batch, Codex, seed-customer names, CU/ST refs) appear.
- **The guide dates** match the release-note dates.
- **`docs/design/`** holds only the two PNGs, with no README or text file. Both show an ordinary day, consistent with the 20 October filename. Nothing to flag.

## Read

- **In full,** all 86 guides (820 lines in all). That covers:
  - all 20 desk guides, including the requested Today, reservation, stock, customers, customer, rail, pick list, day, deliveries, counts, hold slip, returns, gift cards, issues, events, hems and requests;
  - all 28 web guides, including listings, product, reservation-lookup, account, reservation-change and purchase-receipt. There is no separate cart guide. The cart is covered in storefront-interactions.md §"Check a piece and reserve it" and in product.md:7;
  - all 37 office guides, including message-preview, send-log and wishlist-preview;
  - ui/work-controls.md.
- **Viewed:** both images in `docs/design/`.
- **Code checked against guides:**
  - the three routes files;
  - `server/routes/desk/today.ts`, `server/routes/desk/customers.ts` and the office route prefixes;
  - `apps/desk/src/features/customers/CustomersPage.tsx`, `apps/office/src/main.tsx` and `MediaLibrary.tsx`;
  - `packages/ui/src/DataTable.tsx`;
  - `scripts/audit-source.ts` (its docs-route check);
  - `server/search/job.ts`;
  - `docs/README.md` (only the paragraph on page guides);
  - the brand guide.
- **Outside my area, for whoever reads `server/`:** `server/db/queries/hems.ts:39` has `today >= '2026-10-01' ? staffShop : DESK_SHOP`. That's a date cutoff written into code that encodes which features read which shop.
