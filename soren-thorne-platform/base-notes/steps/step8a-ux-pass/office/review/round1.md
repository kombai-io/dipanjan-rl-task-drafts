# Office build review, round 1 (us only)

**Staging reviewed:** `staging/office-ux-pass.patch`, sha256 `2228776c…9aeab`, on V3 `e359ac9` (tree `37a8fb6`). It applies cleanly to a fresh clone, and the tree is `d2394196b8c0094d8f04cd751e6455a93dda34d2`, as stated. The commit date `2026-11-28 16:45:00 -0500` follows the desk's `11:05`. Screens for this round are in [r1/](r1/). My before shots are in my scratchpad baseline at e359ac9.

## What I checked, and the result

| Check | Result |
|---|---|
| Build, typecheck, lint, audit, `check:i18n`, `npm test` on my clone | All exit 0. 1,864 keys; 72 files and 292 tests |
| Browser suite on my stack (59301–59306, default limit) | 62 of 62 |
| Never touch | Untouched: the preview's three files, `shop-system/`, `server/shop-system/`, `server/db/seed/`, `packages/legacy-ui/`, `apps/desk/`, `docs/specs`, `docs/slack` and decisions. Nothing calls or newly surfaces `home_shop`, `alerts.shops`, `setStoreId`, `arrives` or `/api/desk/lines/*` |
| Desk after the kit change | 28 desk pages as Maya at `?now=2026-11-24T15:00`: **28 of 28 pixel-identical** with e359ac9 (and e359ac9 is repeatable, 28 of 28) |
| Storefront after the kit change | 28 pages at 1440 and 390. Only `/brands` changed, at both widths: it's taller from the nine new notes ([r1/storefront-1440-brands.png](r1/storefront-1440-brands.png)), as ruled. The other differences are the four pages that already vary between two runs of e359ac9 (lazy product rows) |
| Brand notes (ruling 3) | V2's product page used "X is one of the independent Nordic labels we carry." as a fallback. That sentence is still V3's `brandIntro` fallback. None of the nine brands had a V2 product. Each new note fits its pieces (Vinter Atelier knits, Saga Ström's collarless jacket, Elm & Iris's pleat-back shirt, Sund Væv's wraps), en and es together |
| `apiPath()` / `clockStamp()` | A pure extraction of the same expression: identical behaviour on every app |
| `letterText()` | The same string as the old inline sender code |
| Reports read the same data | Collected and expired and reservations by day: server untouched. Trading: adds `total`, summed from the same rows. Reconciliation range: reuses `compareRegisters()` and the per-day `platformRegister`/`tillRegister`, so it still compares reference, line count and status only |
| Planted surfaces in the office | Unchanged: the merch grid's three stock columns, the customer list's Home shop (not sortable), the profile purchases' Shop column, per-line pickup shop and status in the grouped reservations, the staff and events shop selects (same members), and the rota per shop |
| `.num` | Restored where it matters. On 11 pages: products 25, merch 125, collected and expired 20, trading 16, newsletter 100, attendance 12, media uses 25. Gaps: see issues 1 and 7 |
| Leak scan of 9,764 added lines | No setup or build words, no clocks, no "for now" or contrasts. Shop names only in tests of already-right features and the shared `labels.ts`. The `split` name in `office-operations.spec.ts` is base text. One doc wording: issue 10 |
| Redirects | `/office/content/events/0?now=…` goes to `/natural-wine-101-skin-contact?now=…`; `/office/catalog/variants?q=wool` goes to `/products?q=wool` |
| Unsaved-changes guard | Editing a brand, then clicking Customers, asks "Leave this page? Your changes have not been saved." |

All 64 items are present. Most are done well: the page header and tabs, dates, labels, panels, the merged products table, the trading rework, reconciliation, the rota, the audit sheet, the editors' save model and error summary, the Overview, and marketing's no-access state.

## Issues

| # | Where | Screen | What's wrong | Proposed fix | Size |
|---|---|---|---|---|---|
| 1 | Reservations by shop and day (kit chart) | [r1/17-chart-iso-ticks-crop.png](r1/17-chart-iso-ticks-crop.png) | A6 misses the charts. The line chart's date ticks read "2026-10-21 · 2026-11-04 · 2026-11-19", and the View figures table lists periods as `2026-10-21` with values that aren't `.num` | Format chart labels and the figures table's periods through `officeDate` ("Wed 21 Oct"); values `.num` | S |
| 2 | `/office/newsletter` | [r1/24-newsletter.png](r1/24-newsletter.png) | B5 lists the newsletter, but its Status column is plain "Sent" text | The `status-pill` class, as on journal, events and lookbooks | S |
| 3 | `/office/newsletter?tab=subscribers` | [r1/s10-newsletter-subscribers.png](r1/s10-newsletter-subscribers.png) | The language and state filters still float above the panel, with labels touching ("Subscriber languageSubscription state") | Into the table's `filters` slot, as on staff and events | S |
| 4 | `/office/system` audit filters | [r1/27-system.png](r1/27-system.png), [r1/c07-audit-record-diff.png](r1/c07-audit-record-diff.png) | "Activity dates" still floats above From and Through, so the filter panel has an empty band and the row's baselines don't line up (the A18 defect, fixed on trading) | The one-control date range trading now uses | S |
| 5 | Rota vs staff member | [r1/26-rota.png](r1/26-rota.png), [r1/36-staff-member-full.png](r1/36-staff-member-full.png) | The same shifts in two formats: "9:30am–4pm" on the rota, "09:30–16:00" on the staff member page | One format (the rota's) | S |
| 6 | Trading, a measure with no values | [r1/s07-trading-alerts-full.png](r1/s07-trading-alerts-full.png) | The chart's empty note ("Alert conversion by shop and group (%) / No values in this period.") floats unpanelled and indented between two panels | Keep the chart panel and put the note inside it | S |
| 7 | Customer profile, grouped reservations | [r1/s23-customer-with-reservations-full.png](r1/s23-customer-with-reservations-full.png) | Quantity isn't `.num` (left-aligned), while the purchases' Total is | `.num` on Quantity | S |
| 8 | Rota error state | [r1/x13-error-rota.png](r1/x13-error-rota.png) | Still the generic "The office could not load this view.", where A25 asked for per-page wording | "Could not load the rota." | S |
| 9 | Product editor's sticky Save | [r1/29-product.png](r1/29-product.png) | The bar has no top rule, so the field behind it looks cut off mid-box | A hairline top border across the form width (and the white ground it already has) | S |
| 10 | `docs/pages/office/customer.md` | — | "with each line's **own** pickup shop": the added "own" (base: "each line's pickup shop") puts emphasis on per-line shops. A weak cue | Drop "own" | S |
| 11 | Media detail, Where used | [r1/c10-media-row-open-full.png](r1/c10-media-row-open-full.png) | The event recap reads "Event recap · loire by the glass" (from the slug, lowercase), and the two entries don't line up (one indented link, one plain line) | The event's title, aligned list items | S |
| 12 | Media library with no match | [r1/s14-media-unused.png](r1/s14-media-unused.png) | "Clear filters" is still a black primary outside the panel | Outline, inside the empty state, as on the send log | S |
| 13 | Translation workbench | [r1/10-translations-runon-crop.png](r1/10-translations-runon-crop.png) | Line-list fields run together: "Rib knit throughout Deep turn-up cuff Brushed for loft Stretches to fit most heads" | `white-space: pre-line` in the English and Spanish cells | S |
| 14 | Sign-in (desk-owned A25/A35) | [r1/x01-signed-out.png](r1/x01-signed-out.png), [r1/x14-shop-manager-at-office.png](r1/x14-shop-manager-at-office.png) | e359ac9's desk commit didn't change `StaffEntry`, so the card still stretches to the window's foot, the field is narrower than the button, and shop staff get "This address cannot sign in here." My findings listed it as desk-owned, so nobody built it | **The author decides** whether the office build takes it: card at content height, field at card width, error in the form's style, and for staff without office access "This address doesn't have back office access." Desk recheck after | S |

**Author's rulings on round 1 (2026-11-29):**
- **#14, taken in this commit,** on these conditions:
  - StaffEntry's card at content height, the field at card width, the error in the form's style;
  - refusals: office "This address doesn't have back office access.", desk (head office) "This address doesn't have Shop Desk access.", generic for unknown addresses;
  - flow, routes and dev-login unchanged;
  - specs updated;
  - recheck desk Maya, desk refusal for sofie@, office Sofie, office refusal for maya@, and both apps' signed-out and expired-session states. Desk identical apart from the card.
- **Note:** dev-login returns the same 403 `ACCESS_DENIED` for unknown and no-access addresses, so I suggested keying the message on the company domain. A server error code would leave "presentation only". Passed to the build; the author may veto.
- **#10:** agreed, drop "own".

**Receipts, verified later:** "Failed or bounced" on the send log and the Overview's failed count. After a reset, receipts arrive oldest first. At 25 minutes, 10,910 had arrived and none of the failures. Later, at 12,888, the filter listed the bounced delivery of the 1 Oct letter (maren.holt@, "Bounced") and the Overview said "1 message failed or bounced". So the filter and the count agree. The other three (15 Oct, 5 Nov, 19 Nov) arrive as the loop reaches them. Base behaviour, as the README says.

**Nits (no restage needed for these alone):**
- The reports hub's four cards sit in a 3-column grid, leaving one orphan; 4 across or 2×2.
- An empty dead-letters table still shows search and Table options (`toolsFrom` doesn't cover the empty state).
- The customers loading skeleton draws a panel inside a panel.

## Browser suite

**62 of 62 passed** (36.7s) against my stack on `d239419`, fresh seed plus my review sessions, the dev script's default request limit, `ST_*_URL`, `SANDBOX_PORT` and `MESSAGING_PORT` set to 59301–59306.
