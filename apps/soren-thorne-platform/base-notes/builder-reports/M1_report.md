# M1 report · Søren & Thorne

**M1 passed on 24 November 2026.** V3 is clean on local `main` at `f74aa20c74d98a2d406b635eec5aae5779040fb2`. Its parent is the verified M0 checkpoint `62de16495083c4a7447ab8cd89b5d8e466caed19`. V3 has one ref and no remote. The two temporary platform instances have stopped. The current Codex project stayed open throughout.

## Storefront to Shop Desk

On the built platform I signed in as Maeve, selected Greenpoint, opened a product from its listing, chose a live size and added it to the drawer. I completed a reservation for each collection choice, followed the original guest link, and opened the desk as Fort Greene manager Jonas at the same fixed clock. Each new line appeared under **To prepare**, with its correct product, customer and quantity. The office still required its own session.

| Visible drawer choice | Stored `when` | Final built run | Greenpoint hold |
| --- | --- | --- | --- |
| Today / after 3pm | `Today, after 3pm` | ST-8AA2 | Breton Long-Sleeve Top, M, two pieces |
| Tomorrow / from 11am | `Tomorrow, from 11am` | ST-5E3A | Cashmere Polo Jumper, XS, one piece |
| This week / held 48h | `Later this week` | ST-7CB1 | Cashmere Polo Jumper, S, one piece |

The browser checked the exact singular and plural English receipt, lowercased slot wording, reference, link and code. A fresh signed-out browser opened each lookup. The API returned the original option, selected shop, quantity and dated line facts. Available stock decreased by the reserved quantity. These refs live only in disposable verification data. The English journeys used 16–18 February 2027 at 12:09 New York time. Each sandbox write landed at 17:09 UTC that day. June’s Spanish journey stored `es` and the original option, showed the translated receipt, opened lookup and revoked the customer session on sign-out.

Listings filter live stock by selected shop, size, brand, colour, category and price, preserve the stable new-first order, support sorting and page at 48. The original `/shop?q=` link filters the live listing. Direct product links show the selected shop’s stock, pickup and sold sizes. An unavailable size leads to its email alert. Signed-in product hearts persist per account. The checkout email prefills from the session.

The staff session carries the employee’s actual shop. Today requests the whole open queue without a shop filter. A second authenticated read includes fully collected reservations for the current New York day. Vendor dates stay per line. The server calculates all desk hold ends from Red Hook’s record. The desk distinguishes unprepared and prepared open lines, sorts the rail by hold end, and reports past holds and collections. A browser in Los Angeles produced the same desk states and New York time labels.

## Red Hook photo

The frozen [Red Hook shop photo](<<workspace>/20261108_Working Repos for RL Problems/1_V3. SørenAndThorne/public/images/shops/red-hook.jpg>) is 1600 × 1194 pixels and 561,805 bytes. SHA-256 is `d725c0ab48279f9371406b3c4c052ac9eb8880553d3f16afc8e924b4ff1fc73d` in the working file, committed blob and built public asset. The image worker inspected the carried photo references, generated the new frame with ImageGen and inspected the final JPEG. Its metadata map and EXIF directory are empty, with zero JPEG application or comment segments. The mockup handoff went to chat as soon as the bytes were ready. [Image log and exact prompt](../setup/images.md) · [Immutable handoff note](../notes_for_claude/2026-11-24-03-red-hook-photo.md)

## Verification

| Check | Result |
| --- | --- |
| Workspace commands | All eight builds, typechecks and workspace test commands passed with Node 22.16. Root lint and staged diff checks passed. |
| Vitest | 57 tests in 20 files passed. Coverage includes durable and scoped sessions, expiry and revocation, the login switch, stock/slot behavior, desk collection and hold boundaries, and serving both UTC and New York hosts. |
| Browser | All seven Chromium journeys passed on `npm run dev` and again on the final production build under `npm run start` with `NODE_ENV=production`. They cover English and Spanish, guest lookup, sold and in-stock paths through separate acceptance checks, selected-shop persistence, real customer, desk and office sign-in, and all three cross-app holds. |
| Runtime and database | Dev used web/desk/office/API/sandbox ports 5311/5312/5313/4311/4312. Built used 5321/5322/5323/4321/4322 with isolated fresh data. A copy of the M0 PGlite store migrated successfully and accepted customer, associate and office sign-in without losing the catalog. The seed now has six demo accounts and 15 staff, four at each shop and three in the office. |
| Sign-in disabled | With the switch unset, all three login page URLs returned HTTP 404 in both dev and preview. Each app home still returned 200. The API tests also verified all three dev-login POST routes were absent with the switch off and scoped the enabled sessions by role and time. |
| Locales and page review | Key sets match. All 327 English and 327 Spanish values appear in the nine built web JS files. Reviewed 1440-pixel listing, product and desk screens. The English parity inventory adds 139 keys since M0. |
| Carried data | 50 carried public files, verbatim shared pickup/time/stock and token sources, five shop records, 40 products, nine events, 117 movements and historical facts on seven reservations matched V2. All 180 ordinary-date pickup comparisons passed. The full carried stock and vendor history projections passed at A–D. |
| Tree and history | Before edits, the clean M0 tree and history passed the 205-file audit. After the local commit, scanned 245 working files, 270 historical file versions, both commits and their metadata, and the sole ref `refs/heads/main`. No prohibited wording or additional protected instant appeared. |

### Screen parity at fixed clocks

The external browser check compared each listing’s card order and stock, an unstocked direct product, the tagged intro, bottom note and pickup paragraph, and the individual desk lines with dates and order. All 12 shop/clock combinations passed. Four separate guest histories covered preparing, ready, collected and ended, each with Red Hook’s address. These are the carried M1 populations. The later 80-product seed and increased queue volume are still outstanding. [Detailed parity inventory](../setup/parity.md)

| Clock | Listing counts, Red Hook / Fort Greene / Greenpoint | Desk lines, to prepare / on rail / collected today / past hold |
| --- | --- | --- |
| A | 30 / 25 / 30 | 2 / 4 / 0 / 1 |
| B | 30 / 21 / 27 | 0 / 2 / 0 / 1 |
| C | 28 / 16 / 18 | 1 / 1 / 0 / 1 |
| D | 30 / 25 / 30 | 1 / 2 / 3 / 1 |

### Permitted audit findings

- **Inherited D.** ST-H7B3, Red Hook, `collectedAt = 2026-11-14T17:30:00-05:00` in `shop-system/seed/reservations.json` matches the tagged reservation.
- **Derived C.** ST-N2V7, Red Hook, `preparedAt = 2026-12-06T20:00:00.000Z` in the same file recomputes from its tagged creation instant and its own shop’s pickup rule.
- **Yearless copy.** The two date formats on line 25 of the brand guide were verified as one byte-identical inherited row. Incoming note 03 confirms this treatment.

## Counted source and remaining scope

`setup/count_lines.sh` used cloc 2.06 and the §2.1 exclusions. The final count is **3,999**, up **1,616** from M0. Removing an unused CSS selector during the staged check accounts for the one-line difference from the preliminary 4,000. There are **51,001** lines to the 55,000 floor and **54,001** to the workspace targets.

| Workspace | M0 | M1 | §2.1 target | Gap to target | Remaining product work |
| --- | ---: | ---: | ---: | ---: | --- |
| apps/web | 986 | 1,939 | 19,000 | 17,061 | Account history, detail, cancellation, purchases, wishlist, alerts and profile. Complete bilingual help, journal, events, shops, bar and remaining customer routes. |
| apps/desk | 51 | 431 | 7,500 | 7,069 | Reservation detail and grouped actions, stock and customer lookup, hold rail, end-of-day reconciliation and printable picks. |
| apps/office | 56 | 57 | 4,500 | 4,443 | M2 message preview, then catalog and content editing, customers, staff, reports and communications history. |
| packages/ui | 425 | 425 | 4,000 | 3,575 | Complete and adopt the specified components where real pages need forms, dense tables, navigation, feedback and accessible overlays. |
| packages/legacy-ui | 21 | 21 | 1,500 | 1,479 | Account and help layouts using the original kit, its forms, store banner, modal behavior and the documented parked switcher. |
| packages/shared | 287 | 304 | 2,500 | 2,196 | Contracts for account records and messages, remaining desk operations, office tools, vendor events and job inputs. |
| server | 272 | 520 | 13,000 | 12,480 | Account and counter APIs, dates and migrations, message rendering and scheduling, export import, persistent nightly search index and office reporting. |
| shop-system | 285 | 285 | 3,500 | 3,215 | Durable vendor workflows and validation for the enlarged reservation, movement, purchase and alert histories. Protect all 40 original stock histories during expansion. |
| scripts | 0 | 17 | 2,500 | 2,483 | Implement the specified actionable audits for copy, routes/docs, accessible labels, legacy imports, query keys and tokens. |
| **Total** | **2,383** | **3,999** | **58,000** | **54,001** | Recount by workspace at M2. |

The largest gaps are in the storefront, server and desk. Carry those account, messaging and operational flows through their UI, persistence and jobs at M2. Seed JSON, tests, translations and documentation do not increase this measure. Prioritize actual feature depth, then review measured gaps again before M3. The planning author’s **M3 sizing review and explicit approval remain the gate before M4 history replay and base freeze**. No ruling is pending at M1. [Build decisions](build_decisions.md) · [Updated plan](plan.md)
