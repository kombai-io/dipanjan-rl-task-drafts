# Step 8 deslop: page-guides (`docs/pages/`) at `c717479`

- **Patch:** `<scratch>/…`
- **`git diff --shortstat`:** 51 files changed, 80 insertions(+), 101 deletions(-)
- **Count:** known items 36 (fixed here 13 / already fixed 23 / left 0); new edits 24 rows (about 45 sentence-level changes).

All paths are under `docs/pages/`. Line numbers are at `c717479`, before my edits. No file in this folder is carried (V2 has no `docs/pages/`). No guide was renamed or deleted, and no other area's file was touched. `audit:page-docs` checks that every route string in `apps/{web,desk,office}/src/routes.ts` appears in backticks somewhere in that app's guides. I re-ran that check with a Python copy of its logic on the edited tree: 48 web, 33 desk and 38 office routes, none missing. (I didn't run npm.)

## Known items

| Item | Status on the tip | File:line | What you did |
|---|---|---|---|
| "If part of a batch fails…" | Still there | desk/today.md:13 | "If some of them fail to save, the Desk lists each failed reference and leaves it selected to try again." Same behaviour (`TodayPage.tsx` keeps failed refs selected). |
| Stray comma in the rota guide | Still there | office/staff-rota.md:3 | "choose a shop and move between weeks" |
| Today's "held pieces" against the pick list's "open lines" | Still there | desk/today.md:15 | "Printable pick list opens the full list of open lines." The screen's own words are lines ("No lines on the pick list.", `Reports.tsx`), and so is picklist.md. |
| customer.md's empty-state sentence before the tabs | Still there | desk/customer.md:5, :7 | The tabs (reservations, in-shop purchases, hem tickets, from `profileTabs`) now come first, with "Each tab has its own empty state." right after them. Also dropped "associated with" and "independently". |
| Closer at day:7 ("Use the till for sales totals.") | Still there | desk/day.md:7 | Folded into the first paragraph as "For sales totals, use the till." Merged the two choppy sentences before it. |
| Closer at rail:5 | Already fixed | desk/rail.md | The Red Hook timetable sentence was cut in step 7. Nothing left to fold. |
| Other one-sentence closers | Still there (2) | web/sign-in.md:5; office/brands.md:5 | Folded "Expired links and used links have separate messages." and "The product editor assigns…" into the paragraph above. office/brand.md:5 stays: it adds a fact (the storefront accordion), so it isn't a closer. |
| search-events title doesn't match its content | Still there | web/search-events.md | Kept the title (it matches the spec and the release note) and rewrote the body to be about events in the header search: they come last, after pieces, labels, journal and help; they match on title, note or date in the active language; every word must match, with one letter out allowed in words of four letters or more; title matches first (`server/search/sections.ts` `ranked`, `SearchBox.tsx`). Dropped its "## Checks" heading. |
| public.md's title | Still there | web/public.md:1 | "# Help articles" → "# Help", the screen's name, as docs/README says ("named after the screen"). The file name can't change. |
| Guide shapes (rounds 72–79): two skeletons | Still there | 18 guides were exactly "para / ## Checks / one para"; 15 were "paras / ## Checks / 3 bullets"; 58 of 84 opened on the route | Reshaped about 25 guides (edits 9–18 below). The one-paragraph-check skeleton is down from 18 guides to 8, three-bullet lists from 20 to 15, and route-first openers from 58 to 51. 39 guides now have no "## Checks" section, two use numbered steps, one has a heading named for its content, and several have two bullets or a prose check. "## Checks" stays the usual heading (45 guides); I didn't bring in synonyms. |
| office/entry.md's link list after the 7a sidebar | Changed (stale again) | office/entry.md:3 | Now as in `apps/office/src/main.tsx`: Catalog, Content, Customers and Reports, then Message preview, Send log and Newsletter under Communications, Staff and Rota under Team, and System under Settings for owners and developers. Added the top bar's name and **Sign out** (`StaffEntry.tsx`). Split the checks into two bullets. |
| send-log.md "Sign out and confirm that both views close" | Still there | office/send-log.md:15 | "Sign out from the top bar and check that the log and the preview both ask you to sign in again." That's what the office does now: `StaffEntry` clears the user and shows the Sign in page wherever you are. |
| Navigation and layout after 7a | 2 wrong, rest right | desk/today.md:21; desk/sign-in.md:5, :9 | today: "the header says **Closed today**" → "the counter block says…". The top bar holds the brand, name and Sign out, and `CounterHours` sits in `desk-context`. sign-in: "The signed-in header shows Staff or Manager." → "Once signed in, the top bar shows the employee's name, Staff or Manager, and **Sign out**."; the check now says top bar. Checked and still right: picklist.md:5 (the print CSS hides `.shell-side`, `.shell-account` and `.desk-no-print`, and the counter block prints); ui/work-controls.md StaffShell/NavGroup/NavIcon; office/catalog.md's hub (see edit 2). |
| post_m4 #8 customers contradiction | Already fixed | desk/customers.md | |
| post_m4 #12 `queryPrefix` | Already fixed | ui/work-controls.md:5 | |
| post_m4 #13 images.md vs media-library.md | Already fixed | (images.md gone; product.md:3 has the gallery rules) | |
| post_m4 #17 rail "view of existing marks" | Already fixed | desk/rail.md | |
| post_m4 #19 reservation repetition (slop/cue) | Already fixed | desk/reservation.md | |
| post_m4 #21 "absent from Today" | Already fixed | desk/events.md:10 | Reworded as prose here (edit 13). |
| post_m4 #22 "…amounts and Red Hook" (slop/cue) | Already fixed | web/account.md:13 | |
| post_m4 #25 route slot "`Header search`" | Already fixed | web/search-events.md | The date lines are gone. Its title mismatch is the item above. |
| post_m4 #26 reconciliation's broken sentence | Already fixed | office/reservation-reconciliation.md:3 | |
| post_m4 #27 store-credit "while" sentence | Already fixed | web/store-credit.md | Reshaped here (edit 15). |
| post_m4 #28 overview guides duplicating page guides | Already fixed | (storefront-interactions and editorial-navigation gone; public.md trimmed) | |
| post_m4 #29 header keys described three times | Already fixed | web/search.md:5 only | |
| post_m4 #33 day "current" vs "chosen" date | Already fixed | desk/day.md:3 | |
| post_m4 #34 "Customer call-backs", "telephone" | Already fixed | desk/customer-requests.md | |
| post_m4 #36 shop-visits "locations" | Already fixed | web/shop-visits.md:3 | The staff-rota half is the comma item above. |
| post_m4 #37 audit-retention wording | Already fixed | office/audit-retention.md:3 | |
| post_m4 #38 staff-member closer | Already fixed | office/staff-member.md | |
| post_m4 #39 translation routes | Already fixed | office/translation-workbench.md:3 | |
| post_m4 #40 calendar route backticks | Already fixed | web/events-calendar.md:3 | |
| post_m4 #41 help "Markdown" vs MDX | Already fixed | web/public.md:5 | |
| post_m4 #43 "the vendor" | Already fixed | (no hits) | |
| post_m4 #44 route-only lines | Already fixed | (message-preview, send-log, lookbooks, lookbook-studio, customer-requests) | |
| post_m4 #46 today "collects the day's collection marks" | Already fixed | desk/today.md:5 | |

Post_m4 rows #30, #31, #32, #35 and the rota half of #36 are the same as rows above (shapes, the day closer, customer.md, entry.md, the comma), so they aren't counted again.

## Edits

| # | File:line | Kind | Before (short quote) | After (short quote) | Why it read as slop |
|---|---|---|---|---|---|
| 1 | web/search.md:5 | wrong / contradiction | "separate groups for pieces, brands, journal and help" | "…journal, help and events" | The header shows an events group (`SearchBox.tsx`, `searchGroups`), and search-events.md said so. The two guides disagreed. |
| 2 | office/catalog.md:3 | wrong | "manage colour variants, size ranges, images, brand notes and collections" | "The other catalog tools are Variants, Sizes, Media library, Brands, Collections, Translations and Merchandising grid." | It missed two tools and called the media library "images". The new list is `catalogLinks`. |
| 3 | office/brand.md:3 | wrong | "edit the English and Spanish brand notes. The brand name and its address identify the label shared by those products." | "edit a label's display name, studio city, country code and English and Spanish notes. The directory link setting decides whether the brand directory links the label to its online brand page or lists it as an in-shop label." | The second sentence was garbled ("its address", "those products" with no antecedent), and the page edits five fields, not two (`BrandPage`). |
| 4 | 11 places: desk/customer-requests:7, desk/issues:5, office/collection:3, office/journal-post:5, office/send-log:3, :9, ui/work-controls:41, :57, web/legacy-account-kit:5, :7, web/past-events:7 | tell | "preserves" / "retains" | "keeps" | Formal verbs used 13 times across the folder in place of "keeps". I left one (reservation-reconciliation:7). Also send-log:3's "provides older pages" → "with older ones on later pages". |
| 5 | desk/picklist.md:3–7 | tell / repetition | "provides an open-line checklist from … It lists open reservation lines in hold-end order" … "Print pick list produces the full list in hold-end order with room to check off each line." | One paragraph for the screen (list, 25/50 paging), one for the printout ("has every line, whatever the screen is showing … a box to tick for each line"). "Ticking a box doesn't change the reservation; record preparation marks on the reservation page." | Hold-end order and printing were each said twice, and the last paragraph restated the first. The printout's full list is in `Reports.tsx` (`desk-print-only` uses every line). |
| 6 | office/reports-collections.md:3 | tell / uniform | "`/office/reports/collections` reads `GET …` and compares … Read the table as of the request clock." | "This report compares the outcomes of lines reserved within the selected dates, as of the request clock. It lives at `/office/reports/collections` and reads `GET …`." | An odd imperative, and the opener matched reports-reservations.md's word for word. Meaning unchanged: it's an already-right report. |
| 7 | office/customers.md:7; office/staff.md:5; office/reports.md:10 | tell | "The directory shows loading, request failure and empty results." / "handles loading, request failure and empty filter results." / "Check loading and request errors, then…" | Cut / cut / "Enter a date range with no reservations." | Boilerplate state lists that every screen has, in the same words in two guides. |
| 8 | office/reports-reservations.md:10–11 | uniform / duplication | Three bullets, the third "Sort by shop, date or count. Filter to a shop with no lines and check the empty result." | Two bullets, ending "…separately, then sort by count." | The empty-shop check sat in all three report guides. It stays in reports.md and reports-collections.md. |
| 9 | desk/counts.md:9–11; web/size-guide.md:7 | uniform | Three bullets / one paragraph of checks | Numbered steps 1–3. Size guide: its last sentence (the general chart while label charts load) moved into the body. | Both are real sequences. They now read as steps, not as the shared three-bullet list. |
| 10 | desk/customer-requests.md; office/lookbook-studio.md; web/lookbooks.md; web/past-events.md; web/gift-cards.md | uniform | "## Checks" followed by statements of fact ("A closed request preserves its outcome…", "Scheduling uses New York time…", "Before the first edition…", "The current shop day remains in Upcoming.", "Read the terms in each footer language…") | Facts moved into the body. Four guides lose the heading. lookbooks keeps a one-line check. past-events: "Today's events stay in Upcoming until the shop day is over." | The check section was a template slot holding description, not checks. |
| 11 | office/translation-workbench.md:5–7 | heading mismatch | "## Checks" / "Filter for missing or reviewed fields. Export the filtered selection…" | Filter sentence moved to the body; heading "## Export and import" | The section was the CSV export/import procedure, not checks. |
| 12 | desk/hold-slip.md:11 | uniform | Third bullet: "If the product names fail to load, retry the catalog separately. The references and sizes are visible." | Moved to the body as an edge-case note: "If product names don't load, the references and sizes show anyway and the catalog has its own retry." | It wasn't a check. Two bullets remain. |
| 13 | desk/events.md:9–11; desk/gift-cards.md:9–11 | uniform | Three bullets each | A short prose check each, same steps | Breaks the run of three-bullet desk lists. Gift cards keeps its existing "at a different shop" step (an October page, allowed in step 7). |
| 14 | office/media-library.md:3–7 | uniform | "## Checks" paragraph mixing filters, crops and a stale save | Filters and sorting in the body. Two bullets: crop preview, and "Save over another editor's change and check that the stale save is rejected." | Description and checks were run together in one paragraph. |
| 15 | web/store-credit.md:3–7; office/audit-retention.md:3–7 | uniform | Check paragraphs carrying facts ("With no credit yet, the page links to purchases", "The first-of-month job uses New York time") | Facts moved into the body. Store credit now has two bullets. | Same slot problem as edit 10, in a different shape. |
| 16 | web/events-calendar.md:5–7 | uniform / specific | "Use the arrow keys across a month boundary, then try Home, End and Page Down." | Added a keyboard paragraph: "the arrow keys move by a day or a week, crossing into the next or previous month. Home and End jump to the start and end of the week, and Page Up and Page Down change the month." | Says what the keys do (`EventMonth.tsx` `navigate`) instead of listing keys to press. |
| 17 | desk/rail.md:5 | uniform | "## Working the rail" | Heading dropped; paragraphs kept | It mirrored today.md's "## Working the queue" (and reservation.md's mid-heading), the old desk skeleton. |
| 18 | office/variants.md:3; office/sizes.md:3; office/journal.md:3; office/events.md:3; office/collections.md:3; web/fit-profile.md:3 (and edit 6) | uniform | "At \`/office/…\`, …" | e.g. "Colour names and swatches are edited at \`/office/catalog/variants\`." / "Open a product at \`/office/catalog/sizes\` to…" / "The events table at \`/office/content/events\` is ordered by date…" | 58 of 84 guides opened on the route, 10 office catalog guides with "At \`/office/ca". Same facts, and each route stays in backticks for the audit. |
| 19 | desk/stock.md:13 | tell | "reflects both changes at their respective times" | "Place a hold, then release it, and check the size's count after each." | Stock phrasing. |
| 20 | desk/reservation.md:21 | name | "the corresponding day report" | "End of day" | That's the page's name in the sidebar and its heading. |
| 21 | office/staff-member.md:5 | tell | "A missing member has an explicit error." | "A missing member shows an error." | |
| 22 | web/shop-visits.md:3 | uniform | "shop’s" beside "bar's" in one sentence | "shop's" | The only guide mixing curly and straight apostrophes. Straight is the folder's majority (31 files to 15). |
| 23 | desk/customer.md:3–7 | tell | "associated with the customer's mobile number", "open … independently" | "shows a customer's activity by mobile number, in three tabs…" | Part of the known item. Listed here for the wording. |
| 24 | office/entry.md, desk/sign-in.md | uniform | One-paragraph check in entry | Two bullets | Part of the 7a fixes. Listed for shape. |

## Listed, not edited

- **web/product.md:9** "Check the chosen shop and size after reload." It's on a planted surface (the cart keeps `storeId` per line, `apps/web/src/shop/cart.ts`). It describes real behaviour and step 7 didn't flag it, so I left it. Author's call whether "chosen shop" is a nit.
- **The planted Red Hook sentences** (desk/stock:5, counts:3, deliveries:3, hold-slip:3, today:5; web/account:9, hems:5, reservation-lookup:3, reservation-change:3; office/message-preview:7) and the whole-reservation wording (today:13, reservation:7, rail:9) are untouched. Edits to today.md and picklist.md didn't change what they say about those parts.
- **office/trading-reports.md:3** "At \`/office/reports/trading\` choose…" has no comma after the route. Too small to matter; left as uneven texture.
- **office/reservation-reconciliation.md:7** keeps "retains". I left one on purpose so the folder isn't uniformly "keeps".
- **office/system.md title** "Audit log and dead letters". The page has three tabs, and the third, Audit retention, has its own guide. Fine as is.
- **For the UI thread:** nothing in this area.
- **Carried files:** none in `docs/pages/`.

## Cross-area

None. Only `docs/pages/**` changed. No test, script or other doc reads guide text. `docs/README.md:26` lists the spec "Finding events from the header", and that title is unchanged.

## Self-check

I grepped the patch's 78 added lines for task, agent, test, rubric, scoring, capture, multi-shop, for now, still, TODO, not yet, yet, "the API supports", milestone, batch, phase, carried, padding, top-up, Codex, Claude, seed, Fort Greene, Greenpoint, Red Hook and pop-up, plus "this/any/every/each/other/different shop". Every hit is on a line whose wording was already there before my edit:
- **Red Hook:** web/shop-visits.md:3, the existing bar sentence (only the apostrophe in "shop's" changed).
- **seeded:** web/sign-in.md:3, the existing "accepts a seeded account" (dev sign-in). It shows up because I joined the next sentence onto that line.
- **"at a different shop":** desk/gift-cards.md, the existing check step, now prose.
- **"this shop":** desk/issues.md:5, the existing phrase. Only "preserves" changed on that line.
- **"different shops":** office/reports-collections.md:3, the existing "A reservation may contribute lines to different shops", unchanged.
- **record:** generic uses ("load the latest record", "the usual person, record…", "Select a record").

There are no hits for test, batch, still, yet or the setup words. "Batch" is gone from the folder. There are no em or en dashes in the added lines. I didn't add a check step that signs in at another shop or walks a seeded scenario.
