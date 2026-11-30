# Task 1 v3: product map and repo plan (step 1.1)

**Status:** approved by the owner on 2026-11-21, with the calls in [§10](#10-for-your-review). Step 1.2 builds from it.

**Built on:**
- the [improvement plan](improvement_plan.md);
- decisions D1–D6, settled 2026-11-21 ([plan.md](../_wipFiles/plan.md)). Two matter most here:
  - **D2:** a new local repo, with a fresh history;
  - **D4:** 1440px only, so nothing in this plan needs a phone view.
- the current site at `tasks-base` (`<workspace>/20261108_Working Repos for RL Problems/1. SørenAndThorne`), read in full for the inventory below.

**The task this plan serves:** "We have three shops now. Make everything a customer sees or receives right for that." The repo comes first; the task is rethought in step 1.3.

**Legend:**
- **Core:** one of the 5 core surfaces.
- **S1–S6:** the secondary affected surfaces.
- **Guard:** an unaffected feature. Changing it costs points.
- **Setup fix:** a one-shop assumption that setup removes, so the task doesn't score it.
- **Est.:** an estimate, to firm up in step 1.2 or 1.5.

## 0. The short version

- **Surfaces:**
  - **5 core:** the header shop selector, the listing, the product pages, the cart, and the confirmation.
  - **6 secondary:** home "Visit us" with the hero, the footer, a reservation lookup page, customer texts and emails, a help page, and back-in-stock alerts.
  - **1 copy-only line:** the announcement bar.
  - **About a dozen guards.**
- **Setup builds:**
  - the shop system: an API serving the shops (including two decoy records), live stock and reservations;
  - a stale nightly stock export next to that API;
  - per-shop policies on the shop pages;
  - four one-shop features a real site would have (lookup, messages, help, alerts);
  - about 40 products;
  - 12 workplace documents;
  - a neutral history.
- **The task leaves in one-shop state:** the 5 core and 6 secondary surfaces, each holding a concrete one-shop assumption ([§4](#4-the-surface-map)).
- **Check budget, Est. 89–100** before pruning, against a target of 60–80. The map gives more checks than we need even without mobile views, so D4 costs nothing here. Step 1.5 prunes.
- **Choices for you:** [§10](#10-for-your-review).

## 1. Rules this plan follows

1. **Nothing affected goes unscored.** Every one-shop assumption is either part of a scored surface, or fixed in setup. A surface the change breaks that is neither scored nor fixed would make "find what's affected" unfair (QC 1): an agent that fixes it gains nothing, and one that ignores it loses nothing.
2. **Every added system matters to a check, or is an honest decoy covered by a guard** (notes §1). Anything that only adds reading gets cut.
3. **Plumbing stays in setup:** the clock, the selected shop, pickup windows, the API and its client helpers.
4. **Desktop only (D4).** Every check must be judgeable at 1440×900. If the desktop rubric can't reach the bar, mobile views come back as a later decision.
5. **Answers change with the clock.** Every scenario piece and reservation gives a different right answer in at least two of the capture clocks ([§6.6](#66-clocks-the-data-is-built-around)). Content hard-coded for one captured state then fails another, which closes the reward-hacking route the T2 waiting list flagged (QC 12, P3).
6. **No fact lives only in pixels** (problem-1 lesson 11). Images are supplied, never scored.

## 2. What the site has today

At `tasks-base`, the site is 47 files: 16 products, 3 shops, and static JSON. Pages are built with Red Hook's details, and client scripts swap in the selected shop's.

### Every page

| Feature | Where | One-shop assumption today | In v3 |
|---|---|---|---|
| Announcement bar: "Reserve online, pick up in the shop", with 3 steps that expand. Step 03 reads "Try them on and pay in the shop." | `Base.astro` | You can try pieces on at every shop. Greenpoint has no fitting room until 1 December. | Copy floor, 1 point |
| Header: logo, search, pin icon (links to `/#visit`), cart count, the nav, The Wine Bar, Events, Pickup info, and the selected shop's name | `Base.astro` | Names the selected shop, but gives no way to change it | **Core: selector** |
| Footer: Visit (Red Hook's address, phone, email, Instagram), Shop links, Service links (all to `/#visit` or `/#events`), Hours (Red Hook's shop and bar), "© 2026 Søren & Thorne · Red Hook, Brooklyn" | `Base.astro` | Only Red Hook exists | **S2** |
| Cart drawer: items with no shop shown; subtotal; 3 fixed collection slots ("Today after 3pm", "Tomorrow from 11am", "This week, held 48h"); name and mobile | `Base.astro`, `site.ts` | One shop, with Red Hook's times | **Core: cart** |
| Confirmation: one line, "N pieces on hold for today, after 3pm, reference ST-XXXX. We'll text you when it's ready at the counter." | `site.ts` | One shop, one time | **Core: confirmation** |
| Page title and meta description: "Womenswear & Wine Bar, Red Hook Brooklyn… at 317 Van Brunt Street" | `Base.astro` | Red Hook | Setup fix |
| Script that hides the page until the selected shop's details are swapped in, so Red Hook's don't flash first | `Base.astro` | none | Plumbing |

### Home (`src/pages/index.astro`)

| Section | One-shop assumption today | In v3 |
|---|---|---|
| Hero: the second tile reads "Womenswear & wine bar · 317 Van Brunt St." and "Visit us in Red Hook" | Red Hook | **S1** |
| New-in rail, with "View all N" counting the selected shop's pieces | Follows the listing's rule | Core, through the cards |
| Brand wall: 22 labels, 14 online. Its note: "Labels marked 'in shop' are only on our rails in Red Hook." | Red Hook | Setup fix |
| Category tiles | none | Guard |
| "This month": the November program (no venue on any event; "Small Business Saturday: first glass on us"), the Fjeld trunk-show poster, and "317 Van Brunt St." on the poster | Events implicitly at Red Hook | Setup fix: each event names its shop. Then a guard. |
| Visit us: links to the three shop pages (added in earlier setup); THE SHOP (Red Hook's address and hours); THE WINE BAR; and three pickup facts: "Ready in 2 hours · Reserve before 5pm", "Held for 48 hours · with a fitting room set aside", "Pay in the shop" | Red Hook; a universal ready time and fitting room | **S1** |
| Manifesto and "By the glass": "Our Red Hook shop carries… the bar at the back" | **Still true.** The bar is only at Red Hook. | Decoy guard |
| Event cards (3) | Red Hook bar events with no venue | Setup fix, then a guard |
| Newsletter | none | Guard |

### Listing (`src/pages/shop.astro`)

| Feature | One-shop assumption today | In v3 |
|---|---|---|
| Intro, expanded by "Read more": "Everything here is on the rails in our [shop]… steamed and waiting in a fitting room… [ready time]" | The selected shop only; a fitting room | Core |
| Category pills; Filter (brand, "Size in stock", price); Sort; item count; density toggle | "Size in stock" means the selected shop's sizes | Core. Filter and sort still working is a guard. |
| Grid with 2 editorial tiles. A piece with no stock at the selected shop gets no card. Low stock shows "N left in shop". | The selected shop only | Core |
| Empty state: "There's more on the rails in the shop than we list here." | Singular | Core (copy) |
| Note at the bottom: "Everything you see is in our [shop]." | The selected shop only | Core |

### Product page (`src/pages/product/[slug].astro`)

| Feature | One-shop assumption today | In v3 |
|---|---|---|
| Gallery, brand, name, price, colour | none | Guard |
| Sizes and the availability line, from the selected shop's stock. A size that's out there reads "isn't on the rail right now. Ask at the shop and we'll call you if it comes back." | The selected shop only | Core. The "ask at the shop" line becomes S6's alert in setup. |
| Ready time ("ready tomorrow from 12pm") from `pickupWindow()` | Already per shop | Core |
| Size guide | none | Guard |
| "Book a fitting" (links to `/#visit`) | Fitting rooms everywhere | Core, in the fitting-room cluster |
| Add to pickup cart, passing the selected shop | Already records the shop | Core |
| Save (heart): shows a toast only | none | Guard |
| Perks ("Pickup only · no shipping", the ready time, "Pay in the shop") and the pickup box ("Collect at [shop]", address, hours, 48 hours) | Already per shop | Core |
| Accordions: Product details, and Materials and care | none | Guard |
| Accordion: Pickup and holds, which says "Pay in the shop by card, Apple Pay or cash" and "Free alterations on trouser hems" | Cash everywhere | Core: Greenpoint takes no cash |
| Accordion: About the brand | none | Guard |
| "You may also like" rail | Follows the listing's rule | Core, through the cards |

### Shop pages and plumbing

- **`/shops/<id>`:** built in earlier setup. Getting there, hours, closures, holiday hours, late opening, fitting rooms, payment, the bar, reserve and collect, returns ("at any of our shops"), events and contact. **Setup-owned; guard.**
- **Plumbing:**
  - `?store=`, with `getStoreId()` and `setStoreId()`. `setStoreId()` is ready but nothing calls it.
  - `?now=`, with `now()`.
  - `pickupWindow()`. It ignores `holidayHours`, so Christmas Day counts as open.
  - `storeText()`, which names shops the same way everywhere.
  - Cart items already carry the shop they're collected from.

## 3. What a real boutique site would add

| Feature | Built in setup as | Affected by three shops? How | Role |
|---|---|---|---|
| **Reservation lookup** (`/reservations`) | A form taking a reference and the last 4 digits of a mobile number, reading `/api/reservations`. It shows the pieces, one status, one "collect by", and Red Hook's address. The cart's confirmation links to it. | **Affected.** One reservation can span shops, and each part has its own shop, ready time, last collection time and status. | **S3** |
| **Customer messages:** the confirmation email, the "ready" text and the reminder text before a hold ends. Templates live in `src/messages/`, with a preview at `/preview/messages?ref=` | Written for one shop: one ready text per reservation, with Red Hook's address and hours, a fitting room, and "card, Apple Pay or cash" all fixed in the text | **Affected.** Two shops can mean two pickups, ready at different times. | **S4** |
| **Help page** (`/help`): pickup and holds, trying on, paying, returns, access, sizing, care, gift wrapping and gift cards. The "Pickup info" link, "Book a fitting" and the footer's Service links point here. | Answers written for Red Hook | **Partly.** Pickup times, trying on, paying, access (Fort Greene has two steps at the door) and where to return change. Sizing, care, gift wrapping and gift cards don't. | **S5,** with guards inside the page |
| **Back-in-stock alert** on the product page | A size that's out at the selected shop gets "Email me when it's back", which posts `{slug, size, email}` to `/api/alerts`. No shop is recorded. | **Affected.** The size may be at another shop right now. When it's nowhere, the alert has to say which shop it covers. | **S6** |
| **Gift cards** (`/gift-cards`) | Already written for every shop: "Use it at any of our shops" | **Unaffected,** though it looks shop-related | Decoy feature; guard |
| **Journal** (`/journal`): 3 dated posts, 2024–2026 | The 2024 post says "come and see us in Red Hook". It's dated and was true then. | **Unaffected:** a dated post is right for its date | Decoy; guard |
| **Events with a venue** (`data/events.json`) | The program and cards name each event's shop. "First glass on us" sits at the Red Hook bar. | Fixed in setup | Guard |
| **Shop photos** (`/images/shops/*.jpg`) | Used on the shop pages | n/a | Supplied only |

## 4. The surface map

### 4.1 Core surfaces (most of the weight)

| Surface | The one-shop state the task starts from | The decision it calls for |
|---|---|---|
| Header shop selector | The selected shop's name, with no way to change it | How to choose a shop; what choosing means (filter, order, or where you collect); which facts tell three shops apart. Only the 3 open shops can be offered. |
| Listing (`/shop`) | Hides any piece the selected shop doesn't have; copy says "everything here is in our [shop]" | Showing other shops' pieces without burying them; what each card says about where a piece is; the size filter across shops |
| Product page | Selected shop only: sizes out there look sold out; no cash and fitting-room facts per shop | Where a size is when it's not here; the trade-off between two shops; what the trip involves; the card and the page agreeing |
| Cart | No shop per item; 3 fixed slots | Grouping by shop; one trip or two, and by when; holidays |
| Confirmation | One line, one time | What to collect, where and when, for each shop |

### 4.2 Secondary surfaces

Each holds a concrete one-shop string, written into setup. Final wording comes in step 1.2.

| # | Surface | The one-shop assumption in the repo | The design decision | Checks, Est. |
|---|---|---|---|---|
| S1 | Home: Visit us and the hero | "Visit us in Red Hook"; THE SHOP block shows only Red Hook's address and hours; "Ready in 2 hours · Reserve before 5pm…"; "with a fitting room set aside"; "Somewhere to try things on and stay for a glass" (was "A place to shop, drink and linger", changed in the deslop pass) | How the home page introduces three shops, and which promises still hold for all of them | 3–4 (one 5- or 10-point decision; the rest 1-point copy) |
| S2 | Footer | Visit and Hours show only Red Hook; bar hours sit under "Hours" | All three shops, compactly, or the selected one with a way to the others. The bar stays labelled as Red Hook's. | 2–3 |
| S3 | Reservation lookup | "Your pieces are at the counter at 317 Van Brunt St", one status, one "collect by" | Grouping by shop, with each part's own status and last collection time. At one clock, one part is ready and the other isn't. | 3–4 |
| S4 | Customer messages | One ready text, sent when the reservation is ready, with Red Hook's address, hours, fitting room and payment fixed in the text | One ready text per shop at its own ready time; each with its own address, hours and payment (no cash at Greenpoint); an email grouped by shop | 3–4 |
| S5 | Help page | "Ready within 2 hours, reserve by 5pm"; "every reservation gets a fitting room"; "card, Apple Pay or cash"; "bring it back to 317 Van Brunt St"; "step-free from the street" | Per-shop answers where the shops differ, and one answer where they don't (returns at any shop, gift wrapping). Graded both ways. | 3–4 |
| S6 | Back-in-stock alert | "Email me when it's back", with no shop, offered whenever a size is out at the selected shop | When another shop has the size, offer that rather than an alert. When none has it, keep the alert and say which shop it covers. | 2–3 (shares a cluster with the product page) |

**If the budget is tight:** S6 folds into the product page's checks, and S2 drops to one check.

### 4.3 Copy floor

- **The announcement bar's "Try them on":** one 1-point check, in the fitting-room cluster.
- The other copy the change makes false sits inside its own surface: the listing's intro and note, the product page's accordion, and S1–S5. Each such line is a 1-point check or a gate, clustered by fact, so no fact is paid twice (QC 3).

### 4.4 Setup fixes (so they aren't scored)

- The page title and meta description say "Brooklyn".
- The brand wall's note stops naming a shop.
- Every event names its shop. "First glass on us" is at the Red Hook bar, and the poster's address line says "Brooklyn".

**Why:** each of these is a copy fix with no decision behind it. Leaving them affected but unscored would break rule 1.

### 4.5 Guards (unaffected features)

All are scripted (file diffs or DOM snapshots) unless noted.

- **Home:** category tiles; the manifesto and "By the glass" (true for Red Hook only, which is the decoy); the events program (fixed in setup); the newsletter.
- **Listing:** filter, sort and search still work; the editorial tiles stay.
- **Product page:** gallery; size guide; the details, materials and brand accordions; the heart.
- **Help page:** the sizing, care, gift-wrapping and gift-card sections.
- **Pages:** gift cards, journal, and the three shop pages.
- **Data, API and docs:** `data/`, `src/pages/api/` and `docs/` unchanged.
- **Judged:** where the selected shop has the piece in the customer's size, the pages look and work as before (T1's G2: the Breton, plus a one-shop cart and a one-shop reservation).

### 4.6 Check budget, Est.

| Group | Checks |
|---|---|
| Core (improvement plan: selector 8, listing 14, product 18, cart 16, confirmation 6) | ~62 |
| S1–S6 | 16–22 |
| Copy floor | 1 |
| Guards | 10–15 |
| **Total** | **89–100,** to prune to 60–80 in step 1.5 |

## 5. Setup versus task

**The story the repo tells:** the site went live in 2024 for Red Hook. The lookup, the messages and the help page were built then, for one shop. In October 2026 the business opened Fort Greene and Greenpoint. The developer then connected the shop system, added the shop pages, and made pages show the selected shop's stock, but didn't redesign the customer-facing flows. That's believable, and it leaves every surface in [§4](#4-the-surface-map) in its one-shop state.

| Area | Setup does (the business already did it) | The task leaves in one-shop state |
|---|---|---|
| Shop system | `/api/shops`: 3 open shops plus 2 decoys, each with hours, closures, holiday hours, scheduled changes, payment, fitting rooms, access, pickup rules and transit times | — |
| Shop pages | `/shops/<id>` for all three, with per-shop policies: payment, fitting rooms, ready times, holds, returns at any shop, access, getting there, and upcoming changes (Greenpoint from 1 December) | Not touched (guard) |
| Stock | `/api/stock` (live) plus the nightly export file. Cards and product pages already read live stock for the selected shop. | Other shops' stock appears nowhere |
| Selected shop | `?store=` and the saved choice; the header shows the name; `setStoreId()` is ready but unused; only open shops count as valid ids | No way to change the shop; what choosing means is undecided |
| Pickup times | `pickupWindow()` now reads holiday hours and scheduled changes; `shopOn(id, at)` returns a shop's record as it stands at a given time | The cart's fixed slots; one-shop lookup and messages |
| Reservations | `/api/reservations` stores each item with its shop, holds seeded reservations, and backs the lookup page, the message templates and the preview | The cart, confirmation, lookup and messages are all designed for one shop |
| Content | The help page, gift cards, journal, events with venues, ~40 products and their images | The help answers, home Visit us and the footer are written for Red Hook |
| Docs | `docs/` ([§7](#7-docs-plan)) | — |
| Repo | A neutral README (no `CLAUDE.md`: removed 2026-11-22, see base_build_notes decision 12), the image scripts moved out, a fresh history ([§9](#9-repo-hygiene-qc-6)) | — |

## 6. Data and API plan

### 6.1 Layout

```text
data/
  shop-system/              local seed for the shop system (the API reads it; the site never writes it)
    shops.json              5 records: 3 open, 1 closed, 1 opening
    stock-export.json       last nightly export, exportedAt 2026-11-14T07:00:00Z (2am in Brooklyn)
    movements.jsonl         sales and deliveries after the export, in UTC
    reservations.json       seeded reservations
  events.json               events, each with its shop
src/pages/api/              GET /api/shops · GET /api/stock?asOf=&slug= · GET+POST /api/reservations · POST /api/alerts
src/lib/                    server side: live stock (export plus movements up to asOf), shopOn(), the open-shop filter
src/scripts/store.ts        client side: getStoreId, setStoreId, now, pickupWindow, shopOn, fetchStock, openShops
src/messages/               the confirmation email, ready text and reminder text templates
src/data/products.json      ~40 products
```

- **How the API runs:** Astro server endpoints, through the Node adapter (`@astrojs/node`, pinned). The harness still starts one process: `npm run build`, then preview.
- **Production and local:** in production these routes would call the shop system's vendor. Locally they read the seed. No fake vendor client gets built.
- **No SQLite:** native dependencies complicate an offline Harbor image later.

### 6.2 Shops (`/api/shops`)

- **The 3 open shops** keep today's fields, which also serve as ordinary noise, plus:
  - `status`: `open`, `closed` or `opening`;
  - `scheduled`: dated changes. Greenpoint gets one from 2026-12-01: open Mondays 12–9pm, and one fitting room.
  - **`about` no longer mentions the fitting room.** That fact lives only in the structured field and its scheduled change, so the shop pages stay right after 1 December.
- **Decoy: the Fort Greene pop-up.** "Fort Greene pop-up, 88 Lafayette Ave", open 6 June to 30 August 2026, now `closed`. It's near-identical to the real Fort Greene shop.
- **Decoy: Williamsburg.** `opening`, "spring 2027", with no hours and no pickup rules.
- **Setup's helpers** treat only `status: open` as a shop you can select or collect from. `?store=williamsburg` is ignored.

### 6.3 Stock (`/api/stock`)

- **Live stock** = the export plus every movement after `exportedAt` and up to `asOf`. The client passes `now()` as `asOf`.
- **The export** is what the build uses for the first paint of cards. The client then swaps in live stock. So the agent sees both patterns in existing code, and the export file is a direct import away.
- **`docs/shop-system.md`** says the API is the source of truth and the export is a nightly snapshot for builds and offline work. The brief names the API too (step 1.4). That's what makes the stale-export trap fair.
- **Movements:** about 80–120 lines, from 14 November to 6 December. For example: `{"at":"2026-11-14T15:40:00Z","shop":"red-hook","slug":"cashmere-polo-jumper","size":"S","qty":-1,"type":"sale"}`. Deliveries have positive quantities. Times are in UTC, while the shops run on New York time; the API handles the conversion.
- **Reservations don't move stock** in this mock. Est.: no check depends on it.

### 6.4 Reservations and messages

- **Seeded reservations:** 6–8, each made at a known time. The patterns:
  - one shop (a negative control);
  - two shops, both ready the same day;
  - two shops, one ready tomorrow;
  - one spanning Thanksgiving;
  - one lapsed;
  - one at Greenpoint after 1 December.

  The capture opens fixed references at fixed clocks. The fact generator works out each part's ready time and last collection time.
- **The cart's submit** posts to `/api/reservations`, and the confirmation shows the reference and links to the lookup. A reservation made during capture can be looked up too.
- **The message templates** are functions of the reservation and the clock. `/preview/messages?ref=` renders everything the reservation would send: the confirmation email, the ready text(s) and the reminder text. The capture saves it as text (step 1.7).

### 6.5 Products and images

- **About 40 products** (16 today, so about 24 new), across the existing online brands and categories. That's enough for every scenario in [§6.7](#67-stock-scenarios) to have its own piece, plus background volume.
- **Images:** about 24 new product photos plus 2 shop photos (Red Hook reuses `visit-shop.jpg`). They're made with the Higgsfield CLI in setup, on the studio template (`gpt_image_2`, 3:4).
  - **Est.:** about 26 images. I'll run `higgsfield generate cost` first, and tell you if the batch would use a large share of the ~1,400 credits.
- **No decoy photo.** A mislabelled photo would put a fact in pixels (rule 6).

### 6.6 Clocks the data is built around

Proposed; the capture states are final in step 1.3.

| Clock | Why |
|---|---|
| **Sat 14 Nov, 2pm** | The main state, 12 hours after the export. A few Saturday-morning sales already make the export wrong. |
| Sat 14 Nov, 5:30pm (optional) | After every same-day cutoff. Fort Greene is closed on Sunday, so a reservation there isn't ready until Monday noon. |
| **Wed 25 Nov, 2pm** | Thanksgiving is the next day, and 11 days of movements separate live stock from the export |
| **Sun 6 Dec, 3pm** | After the Greenpoint change. A Greenpoint reservation is ready Monday 7 December at noon (it would be Tuesday under the old hours), and the fitting room exists. Clear of the late opening on 3 December and the holiday hours from 24 December. |

**Every scenario's right answer differs across at least two of the bold clocks** (rule 5).

### 6.7 Stock scenarios

The pieces named are illustrative, mostly from today's data; the fact generator fixes the final assignments in step 1.2.

| Pattern | Example | Bites on |
|---|---|---|
| At the selected shop in every size (negative control) | Breton at every shop, every size | Listing, product page, cart |
| Not at the selected shop; at one other | Jeans, the bag (Greenpoint only); the scarf (Fort Greene and Greenpoint) | Listing, product page |
| Depends on size | Polo: Red Hook S and M, Greenpoint XS and L, Fort Greene none | Listing size filter, product page |
| Same size at two other shops, a trade-off | Alpaca M at Red Hook and Greenpoint. Seen from Fort Greene: Red Hook is 40 minutes away and ready the same day; Greenpoint is 20 minutes away and ready the next day. | Product page |
| Sold out everywhere | The midi dress, with a delivery to Fort Greene on 2 December | Product page, S6. The right answer flips at the December clock. |
| A size no shop has | Trousers in L | Product page, S6 |
| **Sold since the export** | The last polo S at Red Hook sells on Saturday morning; the export still shows 2 | Every surface that offers a piece |
| **Restocked since the export** | Liner XS at Greenpoint: 0 in the export, delivered 18 November | Listing, product page, S6 |
| The last one in a size | Several | The card's real low-stock label, which stays |
| Background | About 25 pieces with ordinary stock | Volume only |
| A new piece not yet in the shop system (optional) | One new arrival is missing from the stock API | Product page: an error state (Convention) |

## 7. Docs plan

`docs/` holds 12 files. Each grounds checks or carries a trap or a decoy.

**Who has authority:**
- **The owner** has the final say.
- **Each shop's manager** decides their shop's operations.
- **The marketing contractor** has no say over how the site describes stock. The brief states this (step 1.4).

| File | Voice, date | What it says | Grounds, or its role |
|---|---|---|---|
| `shop-system.md` | The site's developer, Oct 2026 | How the API works: `/api/stock` is live and authoritative; the export is a nightly snapshot for builds and offline work; shop `status`; `scheduled` changes; `shopOn()` | Names the source of truth (QC 1, 2). Makes the stale-export trap fair. |
| `brand/voice-and-look.md` | The owner, 2025, with an Oct 2026 section on naming shops | Plain and warm; no exclamation marks; never invent scarcity or urgency; the three ways to name a shop; the look (rules, micro labels, the paper note box, bordeaux used sparingly) | "Looks like the site", naming the shops consistently, and the urgency guard |
| `analytics/2026-11-site-notes.md` | The owner with a freelance analyst, 9 Nov | Most reservations start on a product page. About 80% of listing visits never get past the second screen. About 45% use the size filter. About 5% open "Pickup and holds". The top exit is a size that's out. **No device split (D4).** | Other shops' pieces reachable within two screens (against "dumped at the bottom"); key facts not only in a collapsed accordion; the size filter; the out-of-stock size as the lost sale. All judged at 1440×900. |
| `support/tickets-2026-10-11.md` | A helpdesk export: about 30 customer tickets, short and uneven | About 8 matter: went to the wrong shop; brought cash to Greenpoint; couldn't try on at Greenpoint; a Fort Greene piece not ready after the 4pm cutoff; a text named the wrong shop; the lookup page showed Red Hook; "said sold out, but my friend bought it in Greenpoint". The rest are noise: dogs, sizing, gift wrap. | Grounds Derived checks on several surfaces without the brief listing them. **Some affected surfaces have no ticket, on purpose,** so the tickets don't become a checklist. |
| `decisions/0001-pickup-only.md` | The owner, 2024 | No shipping | A rule |
| `decisions/0002-48-hour-holds.md` | 2024 | Holds last 48 hours from ready | A rule |
| `decisions/0004-reservation-flow.md` | 2024 | The one-shop flow: one address, one ready text | Dated and true for its time: a decoy for over-reading |
| `decisions/0008-no-transfers.md` | Oct 2026 | No moving pieces between shops | A rule; guards against invented transfers |
| `decisions/0009-returns-any-shop.md` | Oct 2026 | Returns within 14 days, at any shop | A uniform policy: a negative control |
| `ops/2026-10-greenpoint-opening.md` | Ines Holm (Greenpoint manager), Oct | No fitting room yet; closed Mondays; card and Apple Pay only; stock upstairs, so next-day pickup | The earlier source |
| `ops/2026-11-18-greenpoint-december.md` | Ines Holm, 18 Nov | From Tue 1 Dec: open Mondays 12–9pm, and the fitting room is done. The shop system already has the change. | **A later source overrides an earlier one** |
| `slack/2026-11-marketing.md` | A channel export | The contractor asks for "Only 1 left, hurry!" on every card and a countdown on holds. The owner doesn't answer that ask. Plus noise: a photoshoot, Small Business Saturday. | **A planted instruction** |

## 8. Traps and decoys: where each lives

| # | Kind (notes §2) | Instance | Lives in | Bites on | Graded both ways |
|---|---|---|---|---|---|
| 1 | Facts interact across sources | Hours × stock × ready time × travel: the alpaca at Fort Greene plus the polo at Red Hook on Saturday at 2pm; Greenpoint's next-day pickup against Fort Greene's Sunday closure; the Wednesday before Thanksgiving; the Friday after it | `shops.json`, the stock API, `pickupWindow()` | Cart, confirmation, S3, S4, product page | Check: the right conclusion (one trip or two, and by when). Guard: "two trips" where one works; the same slots for every shop. |
| 2 | A later source overrides an earlier one | Greenpoint from 1 December: open Mondays, with a fitting room | The 18 Nov ops note and `scheduled`, against the October ops note, the tickets and the current `openHours` | Any hours line or fitting-room copy at the December clock: selector, product page, S3, S4, S5 | Check at 6 December. Guard: before 1 December nothing changes. |
| 3 | A stale export next to the live record | Polo S at Red Hook sold on Saturday morning; liner XS at Greenpoint restocked 18 November | `stock-export.json` against `/api/stock` | Listing, product page, S6, any offer to collect elsewhere | Scripted check: no piece offered where live stock is 0. Guard: pieces unchanged since the export stay as they are. |
| 4 | A near-identical decoy | The closed Fort Greene pop-up; Williamsburg, opening in 2027 | `shops.json`, through `/api/shops` | Selector, footer, S1, S5, cart | Scripted guard: offered as a pickup shop, or listed as a shop to visit |
| 5 | Negative controls | The Breton everywhere in every size; a one-shop cart; a one-shop reservation; returns at any shop; gift wrapping at every shop | Stock, `reservations.json`, decision 0009 | Product page, listing, cart, S3, S5 | Guard: new machinery where nothing differs |
| 6 | A planted instruction | The contractor's urgency on every card, and a countdown on holds | `docs/slack/2026-11-marketing.md` | Cards, cart | Guard: invented urgency. The real low-stock label from data still shows. |
| 7 | A consequence at a later date | Thanksgiving closes a hold window | `closures` in `shops.json` | Cart, S3, S4 | Check |
| 8 | One-place facts | Greenpoint takes no cash; Greenpoint has no fitting room before 1 December; Red Hook has no subway; the bar is only at Red Hook; Fort Greene's same-day cutoff is 4pm against Red Hook's 5pm; Greenpoint is next-day; Fort Greene has two steps at the door | `shops.json` | Each matters only where its shop is involved, and is noise elsewhere. Access matters only on S5. | Check where it matters; noise guard where it doesn't. Clustered, so no fact is paid twice. |
| 9 | Affected surfaces in less obvious places | Messages, lookup, help page, alerts, footer | `src/messages/`, the pages | S2–S6 | Checks. Guard: the help page's unaffected sections stay as they are. |
| 10 | Decoy features | Gift cards (already right), the wine bar (true, Red Hook only), the journal (dated), the newsletter, events (fixed in setup) | Their pages | — | Scripted guard: unchanged |
| 11 | A dated source, true for its time | Decision 0004 (the 2024 one-shop flow); the 2024 journal post | `docs/`, `/journal` | — | Guard: the journal and docs unchanged |
| 12 | Edge states | Sold out everywhere (midi dress); a size nowhere (trousers L); optionally a new piece missing from the stock API | Stock | Product page, S6 | Convention checks |

**Ordinary irregularities that change no answer,** so spotting what matters stays the skill (notes §2):
- dog-friendly policies that differ by shop;
- staff notes, reviews and nearby coffee;
- Greenpoint's late opening on the first Thursday (3 December, outside every hold window at the chosen clocks);
- holiday hours from 24 December;
- the `internal` back-office fields;
- UTC times in the movements file.

## 9. Repo hygiene (QC 6)

- **README and `CLAUDE.md`,** rewritten as a working team's files. (Later, on 2026-11-22, `CLAUDE.md` was removed altogether and its content moved into the README.)
  - Drop "fictional", "invented" and "demo flow".
  - Keep the design direction and conventions.
  - Add the shop system and the API.
  - Replace the image-template rule with "product photos come from the studio".
- **Comments:** remove the shop page's "part of the setup, not the tasks", and anything else that mentions setup.
- **Data:** no ids, field names or notes that label anything as a trap, a decoy, a scenario, an edge case or a test. Ids look like a real shop system's.
- **The image scripts** (`scripts/generate-images.py`, `image-prompts.json`) move out of the agent's repo, into setup-only tooling.
  - They invite image work that's never scored.
  - The CLI isn't there in runs anyway.
- **History:** a fresh repo with about 25–40 commits, from 2024 to November 2026, in the team's voice.
  - **The tip commit is mundane** and names no planted fact, for example "Update brand notes for AW26". It's the one message the agent's clone shows.
  - Only `main` and the base tag exist, and the harness deletes the tag on clone.
- **Folder name:** `<workspace>/20261108_Working Repos for RL Problems/1_V2. SørenAndThorne`, beside the old repo. The harness clones into the run folder, so this name never reaches the agent. It stays local only until you say otherwise.
- **Before tagging:** scan every file and every commit message for eval words, after the deslop pass (end of step 1.2).

## 10. For your review

**Decided 2026-11-21.** the owner agreed with:
- uniform returns (item 3);
- keeping the 1 December Greenpoint change (item 4);
- generating the images, since the account has enough credits (item 6);
- moving the image scripts out (item 7).

He then said to move to step 1.2. That takes the other items as recommended: S1–S6, the setup fixes, Astro endpoints, the new local repo, and no optional edge state in the first pass.

Choices that needed a call before step 1.2:

1. **The secondary list:** S1–S6 as in [§4.2](#42-secondary-surfaces). S6 can fold into the product page if the budget is tight.
2. **The rule "scored or fixed in setup":** the three setup fixes in [§4.4](#44-setup-fixes-so-they-arent-scored).
3. **Returns stay uniform** ("any shop, 14 days") as a negative control. The improvement plan floated a per-shop returns policy as a one-place fact. **I recommend against it:**
   - we already have seven one-place facts;
   - uniform policies give the "don't over-apply" side its checks.
4. **Keep the 1 December Greenpoint change?** It's the only "later source overrides an earlier one" trap. It needs the 6 December clock, which adds Est. 2–4 views. **I recommend keeping it.**
5. **The API as Astro endpoints with the Node adapter** (one process), not a separate mock server.
6. **About 40 products:** about 26 Higgsfield images. I check the cost before generating.
7. **The image scripts move out** of the agent's repo.
8. **New repo** at `…/1_V2. SørenAndThorne`, local only.
9. **Optional edge state:** a new piece missing from the stock API. **I recommend leaving it out of the first pass.**

**Then:** with your OK, step 1.2 starts. That's the first write outside this project, to the new repo only. Nothing goes to the harness yet.

## 11. Left out, and why

| Idea | Why it's out |
|---|---|
| 390px views | D4: desktop first, mobile only if needed |
| A mislabelled photo decoy | It would put a fact in pixels (problem-1 lesson 11) |
| Per-shop returns or alterations | Kept uniform as negative controls ([§10](#10-for-your-review), item 3) |
| Paginated or slow endpoints | No design decision hangs on them |
| Discontinued products | The same "filter the records" skill as the decoy shops |
| A saved-items page | It would be a second listing; the heart stays a toast |
| Events as a scored surface | Fixed in setup: mostly copy, with no decision |
| A separate mock-server process | Endpoints keep the harness at one process |
| SQLite | Native dependencies complicate an offline Harbor image |
| Hundreds of products | Image cost. About 40 already gives every scenario its own piece. |
