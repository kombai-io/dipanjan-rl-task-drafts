# Step 8a, phase 2: the Shop Desk build, staged for pre-review

**Us only.** Nothing here goes into the repo.

| | |
|---|---|
| **Base** | V3 `main` **`f60fc87`** (tree `77e82ad`), the storefront's 8a commit on `dac23eb`. V3 untouched: still at `f60fc87`, clean worktree |
| **Round** | 3: round 2 rebased onto `f60fc87` and redated. Round 2 was commit `e7c2b82` (tree `a7e1dac9`) on `dac23eb`; round 1 was `d6d2c2de…7aaf`, commit `335511d`, tree `9ac70f24` |
| **Patch** | [desk-ux-pass.patch](desk-ux-pass.patch), `git diff --binary f60fc87 e359ac9`, sha256 `aee79b120accd7bea88cb0104df9b71388cf7b9176e0f0e885a7024f1369215e`. Byte-identical to round 2's patch: the storefront commit touched none of the 58 files, so every hunk and blob line is the same |
| **Size** | 58 files, +2,885/−1,221 (+2,490/−826 ignoring whitespace) |
| **Scratch commit** | `e359ac9592d6fd1f9e7a7356687f8c4cfabca4d4`, tree **`37a8fb6ff0279757620eaa51b0715a91a85b323f`**, sole parent `f60fc87` |
| **Reproduced** | Fresh `--no-local` clone of V3, `git apply --index`, commit with the identity below: same commit hash and tree |
| **Scope** | The owner, 2026-11-29: "Yes, build them all". Every item in [../findings.md](../findings.md) A1–A35, B1–B18, C1–C18, to the author's rulings. Not R1–R12, not `/desk/notices` |
| **Left out** | Nothing. One item is built a little differently from its wording (A8, below) |

## The commit

- **Message:** `Rework the Shop Desk's lists, forms and record pages`
- **Author and committer:** Theo Marsh <theo@sorenandthorne.com>
- **Dates:** both `2026-11-28 11:05:00 -0500` (the desk lands second)
- **No trailer:** the message is that one line

```bash
GIT_AUTHOR_NAME="Theo Marsh" GIT_AUTHOR_EMAIL="theo@sorenandthorne.com" GIT_COMMITTER_NAME="Theo Marsh" GIT_COMMITTER_EMAIL="theo@sorenandthorne.com" GIT_AUTHOR_DATE="2026-11-28 11:05:00 -0500" GIT_COMMITTER_DATE="2026-11-28 11:05:00 -0500" git commit -m "Rework the Shop Desk's lists, forms and record pages"
```

## The rebase onto `f60fc87`

- `git rebase --onto f60fc87 dac23eb`: no conflicts. The storefront commit and this one share no files.
- **Where they meet in the kit:** the storefront added `.btn-outline:where(:disabled)` (specificity 0,1,0) to `packages/ui/src/styles.css`. The staff rules `.shell .btn-outline:disabled` and this build's `.shell .staff-main td .btn-outline:disabled` outrank it, so desk buttons render as before. Both intents stand: the storefront's rule for the storefront, the staff rules under `.shell`.
- **`apiPath()` now sends the shop's wall time when no `?now=` is set:** the desk's unit tests pass `?now=`, and the browser specs set `now`, so nothing desk-side changes.
- **The storefront account sign-in test:** the storefront build didn't touch it; this build's version stands.
- **Desk screens:** the 43 desk views at `f60fc87` match `dac23eb` byte for byte except one 2×2px antialiasing speck on `desk-stock-search`; the rebased desk views match round 2's byte for byte (one interaction shot differs by antialiasing only, at most 4/255).

## Round 1 from the desk review thread

| # | Issue | Fix |
|---|---|---|
| 1 | Rail: fixed widths wrapped piece names | Columns rebalanced: Slip/Release 124px, Reference 104px, Customer 160px, Size 72px, Qty 56px, Hold ends 300px; Piece takes the rest (258px of text room at 1440). No seeded piece wraps: checked as Maya, Edda and Jonas at 24 Nov 3pm, and as Maya at 20 Nov 5pm and 1 Dec noon. The longest catalogue name (245px) fits too. `desk-rail.png`, `desk-rail-edda.png` |
| 2 | Customers: a second message, "Check the customer search below." | The search form's summary is gone; only the field message shows. `desk-customers-two-digits.png` |
| 3 | Receiving: opening a note field moved the columns | The receive table has fixed widths (Size 80px, Expected 120px, Received and Damaged 128px each, Note 300px reserved; Piece takes the rest). Column positions measured before typing, while typing a short quantity and after a damaged quantity are identical. `desk-ix-delivery-variance.png` |
| 4 | Optional: the "RED HOOK" label above the Deliveries and Counts panels | Left as it is: it's a label the planted pages keep, and moving it adds churn there for no gain in behaviour |

Out of scope, on the review thread's "later" list: the insert's "From Shop credit" capitalisation, the events search box on a day with no events, count status as a pill.

## What changed, item by item

Shared pieces first, then the items. Desk code is in `apps/desk/src/`.

**Shared desk pieces** (`DeskParts.tsx`, `DeskLists.tsx`, `operations/CounterViews.tsx`, `styles.css`):
- one date helper: `dateLabel` ("Tuesday 24 November") and `shortDateLabel` ("Thu 10 Dec"), each adding the year outside the clock's year; `<DeskDate day>` for calendar days; `<DeskTime>` keeps its format;
- `PageHead` takes a `back` link; `FactsPanel` (the reservation page's facts panel); `StatusPill` over the kit's existing `.status-pill` CSS; `PrintSet` and `PrintButton` for slips; `PageMissing`; `plural()`;
- `Pager` renders nothing when the list fits on the smallest page (25);
- `CounterTable` sits in its own panel (toolbar, table, pager at the foot), takes number columns, group heading rows and a row class;
- `errorsFor()` takes plain messages for empty fields.

| # | Change |
|---|---|
| A1 | Kit: tabular figures leave the whole table and go on `.num` cells, which are also right-aligned. Desk quantity, money and count columns carry `num` |
| A2 | Kit: disabled buttons in table cells get `--sold` text and a not-allowed cursor (rail Release as an associate) |
| A3 | Kit: selects draw their own chevron from two `--ink-2` gradients (no colour literal), 32px right padding, input height, border, hover and focus |
| A4 | Pagers hidden for lists of 25 or fewer everywhere. The stock list shows "N pieces" |
| A5 | Hems use the desk pager and its "Rows per page"; every pager sits at the foot of its panel |
| A6 | The black selected chip is gone with the chips (B3) |
| A7 | Note forms: the field is 40rem with the message column beside it |
| A8 | Issue and gift card forms give plain messages ("Enter a title.", "Write a first note.", "Enter the buyer’s name.", "Enter the recipient’s name."). Messages show in full rather than with an ellipsis. They stay on one line (their reserved line keeps the form still); with the plain wording and wider paired fields none is cut off |
| A9 | Hem list, ticket and round show the catalogue name and colour |
| A10 | Colour column on the count sheet, the review and the posted count; each count input is labelled "Count Piece · Colour · Size" |
| A11 | "1 reservation selected", "1 size counted", "1 reservation selected · Print slips" |
| A12 | Deliveries, requests, issues, hems (list, ticket, round, intake), events, the rail's date filter and gift card history use the desk helpers. Raw ISO stays only in `dateTime` attributes |
| A13 | Dates outside the current year carry the year (count history runs back to "Saturday 5 April 2025") |
| A14 | Requests: owner and thread authors by name, "Open"/"Closed". Hem ticket history by name. Receipt and return slip payment "Card · $65.00" |
| A15 | Request facts in panels; row gaps fixed by `display: contents` on the pair wrappers |
| A16 | Void button and its manager note side by side inside the facts panel; history in its own panel |
| A17 | "Back to hem tickets" on the ticket and intake pages; the next-stage button sits in an action row |
| A18 | Hem references styled as links; the visible caption is replaced by the desk table's hidden caption |
| A19 | Handover note titles are inline links; hairlines between notes |
| A20 | Guest email on its own line in muted mono |
| A21 | Hold slip, return slip and insert: the print button is in the page head; the repeated bold label is gone. The slips' own content is unchanged |
| A22 | On screen the slip's brand line, customer name and reference stack (print unchanged) |
| A23 | Receive form is a table (B7), so fields line up; labels are visually hidden and keep the piece for screen readers and tests |
| A24 | Count sheet rows about 44px: visually hidden labels, no reserved message line in cells, full-width table |
| A25 | Sign-in card fits its content; the field is the card's width |
| A26 | Unknown `/desk/...` paths render inside the shell: "Page not found" with "Go to Today" |
| A27 | A missing reservation offers "Back to Today" and "Look up a customer"; "Try again" stays for server errors |
| A28 | Queue failure: the strip shows "—" (Collected today still counts from its own read) and the error with Try again sits in the panel |
| A29 | "Record a customer request" is an outline button |
| A30 | Rail date groups share fixed column widths, with Piece taking the remaining width (round 1, issue 1) |
| A31 | "Mark ST-339D prepared?" / "Mark prepared", "… collected?" / "Mark collected", "Return ST-339D to the floor?" / "Return to the floor". "Apply this action to all open lines on the reservation." word for word. Specs updated |
| A32 | Every value in the pickup panel is mono |
| A33 | Print hides list toolbars and back links; the shell's brand line is hidden on slip pages |
| A34 | "Group sizes by" now groups: rows sort by the chosen brand or category and each group has a heading row |
| A35 | 403: "This address doesn’t have Shop Desk access." under the field in the form's error style; field at the card's width |
| B1 | Default stock list (below) |
| B2 | Piece view: full-width size table, with brand, colour, category and price above it |
| B3 | The list replaces the chips. Up and down arrows move between pieces, from the search box too; `j`/`k` still work |
| B4 | Toolbars inside the list panel on Today, Stock, Deliveries, Counts, Requests, Rail, Hems, Pick list, Returns, Gift cards, Issues, events; "Updated just now" sits at the right of Today's toolbar |
| B5 | Issues use Today's strip. The event page's tiles are restyled as the same strip |
| B6 | Facts panel on delivery, count, gift card, issue, hem ticket, request, receipt and customer |
| B7 | Receiving table: Piece, Size, Expected (with "Short 1" / "Over 2" / "Damaged"), Received, Damaged, Note, in fixed columns. The note field opens in its reserved column on a variance or damage. The summary sits beside the submit button, so nothing moves above it |
| B8 | Grouped, compact sheet with colour and a sticky header |
| B9 | "Back to …" on every detail page; titles "ST-339D · Lena Kim", "Gift card GC-…", "Posted count, Thu 5 Nov", "PO-2026-0530 · Ingrid Moe", "Hem ticket HM-1021 · Jia Reed", "Return slip RT-1076" |
| B10 | Handover shows the three latest notes; the three counts are links to the filtered list |
| B11 | End of day: one search filters all three sections |
| B12 | Rail hints in body-size muted text; the selection reads "2 reservations selected · Print slips" |
| B13 | Money, quantities and counts right-aligned; a non-zero variance is a pill |
| B14 | Status pills on requests, issues, gift cards and hem stages |
| B15 | Session loading shows the shell with the sidebar and a skeleton |
| B16 | Dropped: "Open Today" under empty activity, empty end-of-day sections and no events; "Write a note"; "Look up another customer" |
| B17 | Customer contact in a panel; tabs show counts |
| B18 | Paired fields: name + phone and piece + size (request), buyer + recipient (gift card), owner + due date (requests and issues), inseam + unit (hem intake) |
| C1 | A search with one match shows its sizes straight away (no URL change) |
| C2 | Overdue pill on open requests and issues past due; the default due-date order already puts them first |
| C3 | Call and Text links on the request and the hem ticket |
| C4 | The "Thread action" select becomes three buttons: Add note, Change owner or date, Close with outcome |
| C5 | Hem queue opens with open tickets by promised date, then collected ones, latest first |
| C6 | Stage tabs show counts over the same list |
| C7 | "Only variances" toggle; Posted shows the time and who posted when the count was posted at the desk |
| C8 | $25–$250 presets and a $ inside the amount field |
| C9 | Customer results follow the box after a 250ms pause; a short run of digits waits for Find customer |
| C10 | With nothing on today, "Coming up at this shop" lists the next three events at the session's shop |
| C11 | Returns list shows the pieces; the receipt number links to the receipt |
| C12 | "Requested piece" suggests catalogue pieces (name · colour); choosing one turns "Size, if known" into a size select. Free text still works |
| C13 | The ticket's purchase links to the customer's in-shop purchases tab |
| C14 | The customer's name opens customer lookup for their mobile (the reservation carries no customer id) |
| C15 | "Fill as expected" sets each line's received to expected and damaged to 0 |
| C16 | Sticky headers on the count sheet and the customer directory |
| C17 | `?q=12` shows "Enter at least three digits." under the field, with no second message, and doesn't query. Guide unchanged, as ruled |
| C18 | "Edit" is a small inline link beside the author line (accessible name "Edit note") |

### B1, the default stock list, against the ruling

- **The read:** the list calls `/api/desk/stock` with no parameters: the existing endpoint with its optional `slug` left off, the same server read as now. No shop parameter, no new query parameter, no server change. The piece view keeps the page's existing `/api/desk/stock?slug=…` read.
- **One quantity column,** headed with the same literal "Red Hook" label the page uses now, reading `['red-hook']` as now.
- **Low stock** as now (1–2 units), no escalation, no colouring, no "low here" sort.
- **URLs:** `?q=` and `?piece=` work as before. Brand and category filters add page-URL parameters `brand` and `category`; they filter the catalogue client-side and never reach the stock read.
- **Docs:** only `docs/pages/desk/stock.md` changes. No release note, no spec.

### Server and contract changes (all small)

- `GET /api/desk/hems`: returns `stages` (count per stage over the searched list) and accepts `sort=open` (open by promised date, then collected, latest first). The account's hem list strips `stages`, so its response is unchanged. The contract's default sort is unchanged.
- `GET /api/desk/hems/:ref` and `GET /api/desk/counts/:id`: add `names`, staff names by work email for the people on the record, from a new `staffNames()` in `server/db/queries/desk-retail.ts`. **Please check this one:** it reads staff names only (no shop), for A14 and C7.
- `GET /api/desk/issues`: optional `due=today|overdue` over the same session-shop list (B10).
- `GET /api/desk/events/next`: the next three events after today at the session's shop, from the same event records (C10, ruled OK).

## Checks

Round 3, on the rebased scratch commit `e359ac9`, Node 22.16.0: the full set.

| Check | Result |
|---|---|
| `npm run build` | exit 0 |
| `npm run typecheck` | exit 0 |
| `npm run lint` (Prettier + ESLint) | exit 0 |
| `npm test` | **242 of 242**, twice (229 at `dac23eb` + the storefront's 13), both while other sessions had the load average between 120 and 190 |
| `npm run audit` | exit 0 (all 17) |
| `npm run check:i18n` | exit 0, 1,855 keys in both locales |
| Browser suite | **61 of 61**, first attempt, against `npm run start` on 59211–59216. `SHOP_SYSTEM_MAX_PER_MINUTE` unset, so `scripts/dev.mjs` supplied 10,000 |
| Milestone search | exit 0: "No prohibited wording or additional protected instants found." (It counts 4 refs: the scratch clone also holds the fetched `v3/main`) |
| Planning search (`--tip-only`) | exit 1 with the same 2 unclassified lines, both unchanged product text: `docs/engineering/STYLING.md:293` and `docs/pages/desk/today.md:7`. 0 planning uses |
| `count_lines.sh` (information only) | 52,212 at `f60fc87` → **53,591** at `e359ac9` (+1,379) |

**Earlier rounds, on `dac23eb`:** round 2 (`e7c2b82`) passed the same set, `npm test` 229 of 229 twice and 61 of 61. One loaded run on that code lost `apps/web/src/features/public/BrandDirectory.test.tsx` (a 1s wait for `role=alert`), which passed 3 of 3 alone. Round 1 (`335511d`) passed 229 of 229 twice and 61 of 61 twice; two loaded runs there lost server suites to PGlite hook and test timeouts only. No run failed an assertion, and every desk test passed in every run.

**The two flaky sign-in tests** (`DeskApp.test.tsx` and `storefront.test.tsx`): each waits up to 10s per step instead of 1s, the desk test waits for the counter block before reading it, and each test has a 30s timeout. Bodies are otherwise unchanged. Both passed in every `npm test` run across all three rounds, including the five under heavy load.

**Ports:** 59201–59206 were held by another session's stack (started 01:04 from a different scratch folder), which I left alone. I ran on **59211–59216** throughout.

**Tests added or changed:**
- new desk unit tests: stock list and single match; singular selection with no pager; three-digit customer search; missing page in the shell; 403 sign-in message;
- new server tests: hem order and stage counts (`hems.test.ts`); issue due filters and next events (`operations.test.ts`);
- updated: the call-back closure unit test (buttons, "Closed"/"Open"); e2e `desk-operations` (confirm buttons, stock search by name and colour, tab names with counts), `desk-counter-work` (the sheet's API order now `group=brand&sort=brand`, as the page asks), `customer-callback` (Close with outcome; the action group, not a select).

## The storefront check

The kit changes are scoped to `.shell` (the staff frame); the storefront never renders it.
- Before (`f60fc87`) and after (`e359ac9`) at 1440×900, guest, `?now=2026-11-24T15:00`: home, `/shop`, a product page and the cart drawer are **byte-identical PNGs**. [before](screens/before/) and [after](screens/after/), `web-*.png`. One note on home: two shots of the same build alternate between two renderings of the "By the glass" block (at most 15/255, text antialiasing); I kept the after shot that matches the before byte for byte.
- Storefront unit tests pass, and every storefront and account browser spec passes in the 61.

## Kit changes, for the office thread

All in `packages/ui/src/staff.css`, all under `.shell`. No kit component (TSX) changed.
1. `.shell .staff-main table` no longer sets `font-variant-numeric: tabular-nums`. New `.shell .staff-main :is(td, th).num` sets tabular figures and right alignment. **Office tables lose tabular figures** until their number cells carry `num` (DataTable has no numeric column flag today).
2. New `.shell .staff-main td .btn:disabled, td .btn-outline:disabled`: `--bg` fill, `--sold` text, not-allowed cursor.
3. New select style for `.shell .form-field select` and `.shell .staff-main select`: `appearance: none`, gradient chevron in `--ink-2`, 32px right padding, hover and focus-visible as inputs, a disabled style. **Every office select changes look.**

The desk's own pager (A5) is desk code, not the kit's `kit-pagination`.

## Screens

[screens/before/](screens/before/) is `f60fc87`; [screens/after/](screens/after/) is `e359ac9` (both retaken in full for round 3). Same script, same seed, 1440×900 full page, Maya unless named, `?now=2026-11-24T15:00` (Ines at Sat 21 Nov noon for the Greenpoint event page). Pairs share a file name. `desk-ix-*` are after-only interaction states; their before states are phase 1's `ix-*` and `state-*` in [../screens/](../screens/).

Good pairs to start with: `desk-stock`, `desk-stock-search`, `desk-stock-single`, `desk-stock-piece`, `desk-rail-edda`, `desk-delivery`, `desk-counts-sheet`, `desk-count`, `desk-hems-all`, `desk-hem`, `desk-request`, `desk-issues`, `desk-route-missing`, `desk-sign-in`.

## My diff scan (step 7's lenses, step 8's goal)

- **Shop names in added lines:** only the existing labels moved into new markup ("Red Hook" as the stock column, the Shop fact on deliveries and counts, `['red-hook']` reads), `docs/pages/desk/counts.md`'s existing "Red Hook count sheet" and `stock.md`'s existing column sentence, plus `'red-hook'` keys in test fixtures. Nothing new names a shop.
- **Setup and build words:** none (the "padding" hits are CSS).
- **Clock times:** none. New fixtures use 24 Nov 2026 3pm, 7 May 2027 and Feb 2027.
- **Urgency:** none. "Overdue" pills appear only on requests and issues (C2); Low stock is unchanged; nothing on Today or the rail changed its overdue display.
- **Cues in tests:** I first wrote the stock test with another shop's quantity and an assertion that the stock read carried no parameters. That pinned the one-column behaviour, so I removed both; the test now checks the list, Low stock and the single-match view only.
- **Docs:** 13 desk page guides each gain or adjust a sentence describing the screen. No release note, no spec, no dated doc.

## Not mine, for later

- **Short waits in unit tests under load.** `BrandDirectory.test.tsx` waits 1s for its alert and failed once at a load average of about 59. Same kind as the two sign-in tests; not in this pass's findings.
- **PGlite hook timeouts under load.** Server suites that open an in-memory database in `beforeAll` (15–30s hook timeouts) fail when the machine is saturated. Not touched here; the scripted layer runs these tests, so a longer `hookTimeout` may be worth a look.
- Pre-existing unused desk CSS (`.desk-masthead`, `.desk-brand`, `.desk-customer-list`) left as it was.
