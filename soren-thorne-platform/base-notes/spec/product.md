# Søren & Thorne platform: the base product for the scaled three-shops task

**Status:** draft 20, 2026-11-28. Draft 13 added batch 2 (§10.4–10.9). Draft 14 added M3x-3, the top-up (§10.10): the stop rule, a 50,500 threshold and the list. §2.1's figures became the expected mix, and §4–§6 and §9 gained the rows that go with it. Draft 15 added M4's three fixes before the replay (§10.11) and the history checks (§9). Draft 16 added M4b: edits to docs, tests, code, seed and copy (§10.12), and the history builder's rules with the checks that go with them (§9). Draft 17 added M4c: the last exact edits before the last replay (§10.13), and more history rules and checks (§9). Draft 18 settles M4c's first stop: a test fixture, a spec name and two seed dates (§10.13, "After M4c's first stop"). Draft 19 adds M4d: a history-only replay of M4c's tree, with more history rules and checks (§9). Draft 20 adds M4e: another history-only replay of the same tree, so that every commit installs and builds, with the rules and checks that go with it (§9).

**What this is:** the spec for building the repo that a later task's agent starts from. It covers what is already built, what isn't, the data, and what is planted where. Read it with [START_HERE.md](START_HERE.md) and [seed_constraints.md](seed_constraints.md), in this folder.

- Sections 1–4 describe the product.
- Section 5 is the API contract.
- Section 6 is the data.
- Section 7 covers the clock, the seed and sign-in.
- Section 8 says what the builder must supply exactly, and what it may invent.
- Section 9 is the build plan for two tracks.

**Words used throughout:**
- **"The current site" and "Task 1 v3"** both mean `1_V2. SørenAndThorne` at tag `release-2026-11-21` (`<workspace>/20261108_Working Repos for RL Problems/`).
- **"The capture"** is a later step that takes screenshots of the built platform at fixed times. The builder only has to make sure the states it visits exist (seed_constraints.md).
- **"The setup folder"** is `setup/` in the builder's own folder, `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Codex/20261124_SorenThorneAtScale/`, outside the repo. Paths written `setup/…` are in it. It holds the tooling and reports that serve the repo but must never be in it.

**Source of truth for the world.** Everything about the business carries over from the current site: the shop records, the 40 products, the stock export and movements, the reservations, the events and every file in `docs/`. That repo wins on any fact this spec doesn't restate, and this spec wins on anything about the new platform.

**One rule for everything in the repo:** nothing may mention tasks, tests of an agent, rubrics, graders, captures, or a multi-shop design to come. Someone reading the repo should take it for an ordinary product repo. It describes a platform built for one shop that has since been connected to two more. The only spec that touches choosing a shop is the parked pop-up spec in §4.9.

---

## 1. The business and who uses the platform

**Søren & Thorne** sells independent womenswear, mostly from Nordic labels, in three Brooklyn shops:
- Red Hook, since May 2024, with a natural wine bar at the back;
- Fort Greene and Greenpoint, since October 2026.

There's no shipping: customers reserve online, then collect and pay in the shop. Sofie Thorne owns it.

**The platform** was built in-house from early 2024, when a hosted theme couldn't do reserve-and-collect with 48-hour holds:
- Theo Marsh, lead developer;
- Oskar Lund, a second developer from March 2025;
- Studio Kvist, an agency, for the 2025 storefront redesign.

The git history shows these three, plus Sofie on docs.

| Who | What they use | App | Device |
|---|---|---|---|
| Customers | Storefront, account, reservation lookup, emails and texts | `apps/web` | Mostly phones. The capture uses 1440 px only |
| Shop staff: three or four per shop, with a manager each (Maya Lindqvist at Red Hook, Jonas Berg at Fort Greene, Ines Holm at Greenpoint) | Shop Desk | `apps/desk` | The shop's desktop at the counter. The capture uses 1440 px, like the storefront |
| Head office: Sofie; Kat Delaney (marketing, a few days a week); Theo | Back office | `apps/office` | Laptops |

**Languages.** The storefront and customer messages ship in English and Spanish:
- Every storefront string goes through `t()`, with keys in `apps/web/src/i18n/{en,es}/<namespace>.json`.
- `npm run check:i18n` fails on a key missing from either locale.
- The customer picks a language in the footer or on their profile. A reservation records it (`locale`), and its messages use it.
- **Every storefront and account route works in both languages.** That covers shopping, sign-in, the account, the pickup cart and its receipt, and the guest lookup.
- **The one exception is long-form editorial bodies.** On a help article or journal post in Spanish:
  - the body shows in Spanish where a translation exists, and otherwise in full in English;
  - the page stays in Spanish: the help and journal indexes, titles, summaries, navigation, breadcrumbs, controls and all other interface text follow the selected language;
  - the exception covers nothing else.
- The Shop Desk and the back office are English only.

---

## 2. Stack and layout

An npm-workspaces monorepo.

| Part | Technology | Path |
|---|---|---|
| Storefront and account | React 19, TypeScript, Vite, React Router 7, TanStack Query 5, react-i18next | `apps/web/` |
| Shop Desk | The same, plus a print stylesheet for pick lists | `apps/desk/` |
| Back office | The same, plus TanStack Table | `apps/office/` |
| Design system | The current kit `@st/ui` (the 2025 redesign) and the 2024 kit `@st/legacy-ui` (§3) | `packages/ui/`, `packages/legacy-ui/` |
| Shared logic | Types, zod contracts, pickup and time rules, how shops are named | `packages/shared/` |
| API | Node 22, Fastify 5, Drizzle ORM | `server/` |
| Database | PGlite in dev and tests; Postgres 16 in production. About 90 dated migrations, 2024-02 to 2026-11 | `server/db/` |
| Jobs | On a persisted queue (§10.8): message sender, hold reminders, back-in-stock sender, wishlist digest, event reminders, newsletter sends, data exports, nightly export import, search index | `server/jobs/` |
| Shop system sandbox | A local mock of the shop system's API (the shops' point-of-sale vendor), seeded from its 14 November snapshot and the movements and reservations it generates after that | `shop-system/` |
| Messaging sandbox | A local mock of the email and SMS provider the sender delivers through, with an inbox viewer for development (§10.7) | `messaging/` |
| Tests | Vitest (unit, contract, and page tests with Testing Library); Playwright for a few journeys | in each workspace, plus `tests/e2e/` |
| Formatting | Prettier 3, with `.prettierrc.json`: `{ "semi": true, "singleQuote": true, "trailingComma": "all", "printWidth": 100 }` | repo root |

`npm run dev` starts the sandbox (port 4100), the messaging sandbox (4200), the API (4000), web (5173), desk (5174) and office (5175), then seeds the database once from `server/db/seed/`. For running the built platform there are also `npm run build`, which builds every workspace, and `npm run start`, which serves the built apps, the API and the sandbox (§9).

**Ports:**
- **Defaults:** the ports above, overridable by `WEB_PORT`, `DESK_PORT`, `OFFICE_PORT`, `API_PORT`, `SANDBOX_PORT` and `MESSAGING_PORT`.
- **Read when each process starts,** never baked in at build. Each app reaches the API through its own same-origin `/api` proxy, so a built bundle names no port. The API finds the sandbox through `SANDBOX_PORT`, and the messaging sandbox through `MESSAGING_PORT`.
- **Data:** the database, the job queue, the sandbox and the messaging sandbox keep their data inside the repo folder (`.data/`, git-ignored).

So two copies of the repo can run side by side on one machine without sharing ports or state.

### 2.1 Repo inventory (targets for the builder)

The platform should feel like 2.5 years of a small team's work: real features end to end, and no stub scripts or placeholder pages.

**Formatting:**
- `npm run format` formats the tree, and `npm run format:check` runs inside `npm run lint`, so unformatted code fails lint.
- `.prettierignore` excludes by folder and file type only, as a real ignore file does: build output (`dist/`), the root static folder (`/public/`, anchored so no source folder named `public` is skipped), all JSON (seeds and translations), and Markdown and MDX (docs and help articles). It names no individual source file and carries no comments about parity.
- All source is formatted, the carried sources included (the shared pickup, time and stock code, and the tokens CSS).
- **How parity reads them after formatting:** the setup folder's parity test compares each carried source against the current site's file formatted with the same config, so formatting can't break the comparison. Carried message copy is compared as rendered text from the preview, not as source bytes.
- New code is written formatted.

**How lines are counted** (one measure for the base and for any later change; counted on the formatted tree): `cloc` code lines (no blanks, no comments) in TS, TSX, CSS and SQL. Tests, seed data, lockfiles, generated files and i18n JSON are left out. A script in the setup folder (`count_lines.sh`) runs it.
- **The target:** at least **50k** by this measure, reached by the end of M3x (§10).
- **Report three figures at every milestone:**
  - this measure;
  - this measure without the two mocks (`shop-system/` and `messaging/`);
  - raw lines (`wc -l`) of TS, TSX, CSS and SQL, tests included, but with seeds, translations, lockfiles and generated files still left out.
- **The figures below** are the expected mix at the end of M3x, by this measure: about 51k in all. Tests come on top. **Nothing gates on a workspace:** the gate is the strict total, at least 50k, with M3x-3 stopping at 50,500 or more (§10.10).
- **At M1 and M2,** compare the measured figure for each workspace with its figure here, and report the gap. A shortfall should change scope early (more real features in the thinner areas), never be closed by padding.

```text
apps/web/               ~14k  storefront and account (§4.1–4.3, §10)
server/               ~12.5k  routes, db and migrations, jobs, notifications, search
apps/desk/             ~8.2k  Shop Desk (§4.4, §10)
apps/office/             ~7k  back office (§4.5, §10.6, §10.10)
packages/ui/           ~2.8k  current kit (§3.1, §10.8)
packages/shared/         ~2k  types, contracts, pickup.ts, time.ts, naming.ts
shop-system/           ~1.6k  sandbox server and its seed loader (seed JSON not counted)
messaging/             ~1.4k  messaging sandbox (§10.7)
scripts/                 ~1k  audits and small generators
packages/legacy-ui/    ~0.4k  2024 kit, still used by account and help pages (§3.2)
                        ~51k  in all, by the measure
tests/ and unit tests         on top, not counted in the measure
docs/                         not counted (below)
```

**`docs/`:**

```text
docs/
  README.md                  index: start here, then one dated line per in-flight spec
  shop-system.md             carried over, widened to cover the sandbox and server/shop-system/
  brand/voice-and-look.md    carried over exactly
  design/                    the designer's mockups, dated 20 October (§4.10)
  engineering/PLAYBOOK.md    ~150 lines: workspaces, data fetching, query keys, i18n, testing, releases
  engineering/STYLING.md     ~550 lines: tokens, the two kits, layouts, dense tables for the desk and office
  pages/<app>/<page>.md      one per page (about 80): purpose, data, states, checks
  decisions/                 0001–0009 carried over exactly; 0010–0018 new, about the platform
  specs/                     ~20 dated specs, each with a Status (Shipped, Parked or Superseded)
  ops/                       carried over, plus rota and desk notes
  support/                   the 39 tickets carried over, plus staff tickets (§6.10)
  slack/                     the marketing export carried over, plus a #shop-floor export
  analytics/                 carried over
  releases/                  ~30 dated release notes
```

**No `AGENTS.md` or `CLAUDE.md`,** as in the current site: conventions live in the README and `docs/engineering/`.

**`package.json`** (root and workspaces together) has about 70 dependencies and about 80 scripts:
- `dev`, `build`, `test`, `typecheck` and `lint`;
- `check:i18n`;
- about 15 `audit:*` scripts: legacy-kit imports, raw strings in the storefront, hard-coded colours, missing labels, routes without a page doc, query keys and so on;
- `reset` (§7).

### 2.2 The README

The README carries Task 1 v3's README over, widened to the monorepo. These parts must say what they say today, because checks are derived from them:
- **"Shops on the site":**
  - one shop is always selected: Red Hook unless `?store=<id>` has picked another, which is then remembered;
  - the platform shows only the selected shop's stock, with its address, hours and pickup times;
  - every product page opens by its URL, and a piece with no stock at the selected shop looks sold out there;
  - the home page and the footer are about Red Hook.
- **"Naming a shop":** the `storeText()` keys `place`, `where` and `shopAt`, with the same table.
- **"The shop system":**
  - live stock is the system's current count;
  - the nightly export is what builds and the search index use, and it's out of date by the afternoon;
  - only `open` shops can be selected or collected from;
  - `scheduled` changes, and `shopOn()`.
- **The client exports table,** now for `apps/web/src/shop/` (§4.0), including `pickupWindow()` and its `arrives` option.
- **"Each cart item has a `storeId`":** the shop the piece is collected from. The cart is saved under the `localStorage` key `st-pickup-cart`, as today.
- **"Pickup flow"** and **"Design and conventions",** as today, plus the three apps and how to sign in to each (§7).
- **"The clock":** `?now=` in the browser, and on the server one helper (`server/lib/clock.ts`: the request's `asOf`, then `ST_CLOCK`, then the real time) that every route and job uses (§7).

---

## 3. Design system

**Port the current repo's design system; don't redesign it.**
- **Tokens:** `packages/ui/src/tokens.css` starts as the tokens in `src/styles/global.css` at `release-2026-11-21`, verbatim: `--bg`, `--ink`, `--ink-2`, `--muted`, `--hair`, `--field`, `--surface`, `--paper`, `--tag`, `--wine`, `--wine-ink`, `--sold`, `--sans`, `--mono`, `--gutter`, `--header-h` and `--ease`.
- **Components** start from the current repo's own, rebuilt in React with the same structure and class names where possible:
  - `Base.astro`'s announcement bar, header, footer and pickup-cart drawer;
  - `ProductCard.astro` and `Icon.astro`;
  - the shared classes in `global.css` (`.micro`, `.display`, `.btn`, `.btn-outline`, `.card*`, `.rail*`, `.acc`, `.pill`, `.swatch*`, `.tag-new`, `.link-arrow`, `.link-under`).
- **New components** extend the same tokens, with no new colours or fonts: the desk's and office's tables, the account's lists, forms.

The look carries over from Task 1 v3 unchanged:
- **Page:** ARKET-inspired: white page, black type, one grotesk (Schibsted Grotesk Variable), and DM Mono for micro labels, hours and addresses.
- **Lines and grid:** 1px black rules under the header and breadcrumbs, 2px gutters in grids.
- **Products:** 3:4 product images on the warm-grey `--surface` (#e7e3de), uppercase centred product names.
- **Colour:** `--wine` (#5a1d28) is the one accent; oat `--paper` for posters and pickup notes.
- **Copy:** the CTA is "Add to pickup cart". Nothing offers shipping or delivery. The current site's pickup-only lines ("We don't ship…" in the announcement bar, the listing intro in `shop.astro`, the help page, the product page and the journal) stay exactly as they are.

### 3.1 `@st/ui`: the current kit (2025)

- **Components:** Button, IconButton, Link, ProductCard, ProductGrid, Rail, SizePicker, Accordion, Drawer, Sheet, Dialog, Tabs, Badge, Notice, PickupNote (the oat note), StoreText (renders a `storeText()` key), Price, Field, Input, Select, Checkbox, Table, StatusPill, EmptyState, Skeleton, Toast.
- **Tokens:** in `packages/ui/src/tokens.css`. The desk and the office use `density="compact"` for tables and lists.
- **Docs:** every component has a page doc and a test.
- **Sold out:** `SizePicker` has one style for a size that can't be reserved (struck through, grey). The styling guide defines it only as "a size we can't sell". Nothing in the kit or the guide says what to do with a size held at another shop.

### 3.2 `@st/legacy-ui`: the 2024 kit

- **Components:** `OldCard`, `Modal`, `FormRow`, `InfoBox` and `StoreBanner`. They use the same tokens in the pre-2025 shapes: boxed cards, centred modals, labels beside fields.
- **Where it's still used:** the account pages and the help centre still import it.
- **The rule:** `audit:legacy-ui` fails on a new import outside those folders (`docs/engineering/STYLING.md` §2: "No new legacy imports").
- **Planted:** it also holds the unmounted `StoreSwitcher` (§4.9).

### 3.3 Naming a shop, icons, photography

- **`storeText(id, key)`** (`packages/shared/naming.ts`): the current site's eight keys, worded exactly as in its `src/data/site.ts`: `place`, `where`, `shopAt`, `name`, `address`, `hours`, `pickup` and `ready`.
- **Icons:** `lucide-react`, plus five custom icons in `packages/ui/src/icons/` (hanger, glass, rail, tag, door). The icon meanings are fixed in `icons/meanings.ts`.
- **Photography:** the studio template only (decision 0006).

### 3.4 Images

- **Carried over:**
  - `public/images/products/` (40);
  - `editorial/` (7, including `visit-shop.jpg` and `visit-bar.jpg`, which stand for Red Hook);
  - `shops/` (`fort-greene.jpg`, `greenpoint.jpg`).
- **Carried images stay exactly as they are,** including the hero photos (`editorial/hero-coat.jpg`, `hero-interior.jpg`).
- **New images:** the builder generates them, as needed. Existing studio shots go in as references, so the backdrop (`--surface`), light, 3:4 crop and framing match. They cover:
  - the 20 new pieces;
  - the 20 colourways, as edits of each original shot;
  - editorial for the new journal posts;
  - a Red Hook shop photo (`shops/red-hook.jpg`) to sit beside the other two. **Make it by M1, then freeze it:** the home shops mockup (§4.10) is drawn from it.
- **How to generate them:**
  - **First choice:** your own image model, at the cheapest setting that holds the studio look.
  - **Higgsfield (CLI):** only where a piece needs higher quality because it's important or shown large, such as the new editorial and the Red Hook shop photo.
  - **Fallback:** without your own model, Higgsfield; without either, a stand-in (an existing studio shot), logged in the build decisions.
- **Every generated image gets a look before it ships:** same backdrop, no text, logos or extra garments.
- **No metadata:** strip all of it (C2PA, EXIF, XMP) from every generated image before committing it. The carried photos carry no generator tags, and new ones mustn't either.
- **Setup only:** prompts, the tool used for each image and the generation log live in the setup folder (`setup/images.md`), never in the repo. Images are committed as ordinary product and content photos, through the history builder (§9).
- **Never scored:** the agent is never asked to make images.

---

## 4. The platform as it exists

### 4.0 Shops on the platform

This is the one-shop core. It behaves as Task 1 v3's site does, now in React. `apps/web/src/shop/` exports:

| Export | What it does |
|---|---|
| `getStoreId()` (and a `useStoreId()` hook over it) | The selected shop's id. `?store=<id>` selects it and saves it in `localStorage` under `st-store`, the current site's key. Unknown ids, and shops that aren't open, are ignored. With nothing saved, it's `red-hook` |
| `setStoreId(id)` | Saves the shop and reloads, keeping the other query params. Nothing calls it |
| `now()` | The clock (§7) |
| `shopOn(id, at)` | A shop's record at `at`, by id |
| `pickupWindow(storeId, at, arrives?)` | The current site's id-based wrapper over the shared, record-based `pickupWindow(shop, at, arrives?)` in `packages/shared/pickup.ts` (§4.6) |
| `fetchStock(at?)` (and a `useStock()` hook over it) | Live stock as `slug → shop id → size → count`, for the open shops: the map, unwrapped from the HTTP response (§5.1) |
| `fetchReservation(ref, code)`, `createReservation(body)` | As in the current site |
| `stores` | The open shops' records |

These are the current site's names and signatures (`src/scripts/store.ts`), so the README's client exports table carries over unchanged.

The header names the selected shop (`place`), with no way to change it. Signed-in customers have a `homeShop` on their profile (§4.2), which nothing reads.

### 4.1 Storefront (`apps/web`)

| Route | What it is | One-shop behaviour today |
|---|---|---|
| `/` | Home: split hero, new-in rail, brand wall, category tiles, "This month" posters, Visit us, manifesto, events, newsletter band, footer. Announcement bar above the header | Visit us, the announcement bar's "Try them on and pay in the shop", "Ready in 2 hours · Reserve before 5pm", "a fitting room set aside" and "stay for a glass" are Red Hook's, for every shop. The rail and the "View all" count use the selected shop's stock |
| `/shop`, `/new`, `/collections/:slug` (8), `/brands/:slug` (18) | Listings with facets (category, brand, size, colour, price), sort, and paging at 48 | Only pieces with stock at the selected shop get a card. The count and the facets count only those. The intro and the note at the bottom say everything listed is at the selected shop (`shopAt`) |
| `/search?q=` and the header's instant search | Results from the search index | The index is built nightly from the export, so it shows the export's availability for the selected shop |
| `/product/:slug` | Gallery, size picker with counts, buy box with the pickup box ("Collect at <name>", address, "ready today from 4pm", weekly hours), perks, accordions (details, materials, care, brand, "Pickup and holds"), size guide, "Complete the look" and "Recently viewed" rails, wishlist heart, back-in-stock form | Sizes with no stock at the selected shop look sold out. The pickup box, perks and "Pickup and holds" describe the selected shop. The back-in-stock form takes an email for a size, with no shop |
| Pickup cart drawer | Lines, the current site's three fixed collection options, as `src/layouts/Base.astro` has them: values "Today, after 3pm", "Tomorrow, from 11am" and "Later this week", shown as "Today" / "after 3pm", "Tomorrow" / "from 11am" and "This week" / "held 48h". The value is what the receipt and the stored `when` use. Also: name, mobile, email (optional, filled in when signed in), language, **Reserve for pickup** | The same three options for every shop and every line, as today. No pickup times are computed in the cart |
| The drawer's receipt (the confirmation) | Shown in the drawer after reserving, as today: "Thanks, <name>. <n> pieces on hold for <option>, reference <ref>. We'll text you when it's ready at the counter.", and a "Check your reservation" link to the lookup | One sentence and one option for everything; no shop named. There's no separate confirmation page |
| `/reservations` | Look up a reservation by reference and code (the texted link) | One status, one "collect by" and Red Hook's address for every line, worked out from Red Hook's record |
| `/help`, `/help/:slug` | The help centre: 14 MDX articles in `apps/web/src/content/help/`. In Spanish, an article's body may fall back to English (§1) | Task 1 v3's help topics, one article each (reserving and collecting, trying on, paying, returns, getting in, sizing, care, alterations, gift wrapping, gift cards), plus four new ones (accounts, alerts, the bar, events). Their one-shop answers are carried over word for word |
| `/gift-cards` | Buy in a shop, check a balance | Already right: works at all three shops |
| `/brands`, `/size-guide`, `/newsletter/archive`, lookbook pages | The brand directory, the size guide hub, the newsletter archive and lookbooks (§10.10) | none: no stock and no shop |
| `/journal`, `/journal/:slug` | About 15 dated posts, including the 2024 one-shop post. In Spanish, a post's body may fall back to English (§1) | Dated, so true for its time |
| `/events`, `/events/:slug` | Events from `events.json`, each with its `shopId`; upcoming and past, and a calendar view (§10.10) | Already per shop |
| `/bar` | Red Hook's bar: hours, by the glass, happy hour | True: only Red Hook has a bar |
| `/shops`, `/shops/:id` | The open shops, one page each (built in October) | Already per shop. Off-limits in the brief |
| `/about`, `/privacy`, `/terms`, `/newsletter/confirm` | Static | none |

### 4.2 Customer account (`apps/web/src/features/account/`)

Sign-in is an emailed link (dev sign-in in §7). The pages still use `@st/legacy-ui`.

| Route | What it is | One-shop behaviour today |
|---|---|---|
| `/account` | Overview: next pickup, wishlist count, alerts | "Your next pickup: <date> at Red Hook" |
| `/account/reservations`, `/account/reservations/:ref` | History and detail | One status and one address per reservation; cancelling cancels every line |
| `/account/reservations/:ref/change` | Change a reservation while nothing is prepared: the collection option, or remove pieces (§10.5) | One `when` for the whole reservation. "Collect at Red Hook", and the new "collect by" from Red Hook's record, for every line. "Nothing prepared yet" is checked across all lines |
| `/account/purchases` | In-shop purchases from the shop system, matched by mobile | The shop system returns a shop for each purchase; the page labels every one "Red Hook" |
| `/account/purchases/:id` | A receipt's lines, and returns and exchanges against it, with store credit (§10.6) | The header names no shop. Each return or exchange shows the shop it was taken at (built October 2026) |
| `/account/wishlist` | Saved pieces, and the weekly digest's toggle (§10.5) | Sold out unless the selected shop has the size |
| `/account/alerts` | Back-in-stock alerts | No shop on any alert |
| `/account/hems`, `/account/hems/:ref` | The customer's hem tickets (§10.3) | "Collect at" gives Red Hook's address for every ticket |
| `/account/events` | The customer's RSVPs: manage, cancel, add to calendar (§10.6) | Already per shop: each event names its shop |
| `/account/notifications` | Preferences per message kind; a copy of your data; deleting the account (§10.6) | none |
| `/account/credit` | Store credit from returns (§10.10) | Already right (October 2026) |
| `/account/profile` | Name, mobile, saved sizes, language, newsletter; "Your shop: Red Hook", read-only | `customers.home_shop` is `red-hook` for everyone (a 2024 migration, "for when we open a second shop"). It's texture: nothing reads it, and nothing about it is right or wrong |

### 4.3 Customer messages (`server/notifications/`)

- **The contract:** `messagesFor(reservation)` returns `{ kind, name, sendAt, subject?, body }[]`, in the reservation's own `locale`. Its comment says the shop system's messaging calls it, as in the current site's `src/messages/index.ts`. The jobs sender and the back office's preview call it too.
- **The messages:**
  - **carried from the current site, word for word in English, with their conditions:** the confirmation email, the ready text, and the reminder text (only when the current site's condition for it holds);
  - **new, written in the brand guide's voice:** the expiry text, the cancellation text, and the back-in-stock email ("Back in the shop: <piece> in <size>");
  - **the hem ready text** (§10.3), new in the brand guide's voice. It comes from its own contract, `messagesForHem(ticket)` in `server/notifications/`, which returns the same `{ kind, name, sendAt, subject?, body }[]` shape in the ticket customer's language. The desk's ready action calls it;
  - **the wishlist digest** (§10.5), new in the brand guide's voice. It comes from its own contract, `messagesForDigest(customer, weekOf)` in `server/notifications/`, with the same shape, in the customer's language. The digest job calls it;
  - **the RSVP confirmation and reminder, the newsletter, the data-export email and the account-deletion confirmation** (§10.6), new. Event messages name the event's own shop;
  - **Spanish versions** of all of them, written in the same voice.
- **Templates** are TSX (email) and plain strings (texts), in en and es. The reservation's stored `locale` governs both the sender and the back office's preview.
- **One shop today:** everything is worked out from Red Hook's record (`HOME_SHOP` in `server/notifications/shop.ts`): one ready text at Red Hook's ready time, Red Hook's address, cash and a fitting room. The current site's message copy carries over word for word. The digest is the same: "back in stock" means back at Red Hook, with Red Hook's address and hours (§10.5).
- **Delivery:** the sender delivers through the messaging sandbox (§10.7), on the job queue (§10.8).

### 4.4 Shop Desk (`apps/desk`)

The desk was built for Red Hook in 2024.
- **What October added:**
  - staff accounts for the new shops, each with a shop (`staff.shop_id`), which the session carries;
  - per-line marks, from the shop system's October API update, which `/api/desk/lines/*` passes through.
- **What the desk still does:** it reads `DESK_SHOP = 'red-hook'` for its header (address, hours) and works as if every reservation is local.
- **How the desk reads state:** it takes hold ends from `pickupWindow()` with `DESK_SHOP`'s record, for every line, for the rail's order and "past their hold". `preparedAt` only splits "to prepare" from "on the rail", and `collectedAt` and `releasedAt` close a line. The desk never shows the customer's status.

| Route | What it is | One-shop behaviour today |
|---|---|---|
| `/desk` | Today: to prepare, on the rail (ready), collected today, past their hold | Calls `GET /api/desk/queue` without `shop`, so it lists every open reservation and every line from all three shops, as if all were on this shop's rail. Counts include other shops' lines |
| `/desk/reservations/:ref` | Lines, customer, notes; **Prepared**, **Collected** and **Back to the floor** | Each button acts on every line of the reservation. The per-line endpoints exist (§5.2) and aren't used |
| `/desk/stock` | Search a piece and see its sizes, for customers at the till | `GET /api/desk/stock` returns every open shop; the page shows only `DESK_SHOP`'s column |
| `/desk/customers`, `/desk/customers/:id` | Look up by mobile: reservations and in-shop purchases | As the account (§4.2) |
| `/desk/rail` | The hold rail, by hold end | Every shop's held lines |
| `/desk/day` | End of day: reserved, collected, released | Counts across all shops |
| `/desk/print/picklist` | A printable pick list | Every line from every shop |
| `/desk/hems` and its intake, ticket and tailor's-round views | Hem tickets (§10.3) | Lists every shop's tickets as this desk's own |
| `/desk/deliveries` and its receive view | Expected deliveries from the shop system, receiving, history (§10.5) | Lists `DESK_SHOP`'s deliveries and posts receipts with `shop: DESK_SHOP`, at every shop's desk |
| `/desk/counts` | Cycle counts: count sheets, blind entry, variance review, posting (§10.5) | Count sheets list `DESK_SHOP`'s stock, and counts post with `shop: DESK_SHOP` |
| `/desk/print/slip/:ref` | The hold slip for the bag, from reservation detail and the rail's "Print slips" (§10.5) | `DESK_SHOP`'s address, hours and "Collect by", for every line of the reservation |
| `/desk/returns` | Returns and exchanges, decision 0009 (§10.6) | Already right: built October 2026, with the session's `staff.shop_id` |
| `/desk/gift-cards` | Issue, balance, history, void (§10.6) | Already right (October 2026) |
| `/desk/issues` | Open issues and shift notes (§10.6) | Already right (October 2026): the session's shop |
| `/desk/events` | Today's events at this shop: RSVPs and check-in (§10.6) | Already right (October 2026) |
| `/desk/requests` | Customer requests: staff call-backs (§10.10) | Already right (October 2026): the session's shop |
| `/desk/notices` | Head office's notices, with read receipts (§10.10) | Already right (October 2026): sent to all shops |

**The dating rule for desk and account features:**
- **Built before October 2026** (the queue, the rail, the pick list, the hold slip, the stock lookup, the customer lookup, end of day, deliveries and counts from March 2025, and hem tickets from May 2025): they use `DESK_SHOP` and Red Hook's record. The account's reservation change (September 2025) and the wishlist digest (August 2025) use Red Hook's record too.
- **Built in or after October 2026** (returns and exchanges, gift cards at the desk, open issues, event check-in): they use the session's `staff.shop_id`.

Each feature's history and release notes bear this out.

`docs/pages/desk/` documents these as they are. The `#shop-floor` Slack export and the staff tickets (§6.10) show the confusion this causes, in staff's words.

### 4.5 Back office (`apps/office`)

These are mostly unaffected by the move to three shops, and they make up the guarded bulk.

The back office is thin: enough to be a real tool, not a second product.

| Hub | Tools |
|---|---|
| Catalog | Products, variants and sizes, brands, collections; the merchandising grid (§10.6); the media library in place of the Images tab, and the translation workbench (§10.10) |
| Content | The content studio: journal posts and events, with RSVPs and waitlists (§10.6); lookbooks and the bar menu (§10.10) |
| Customers | Search, and a profile with reservations and purchases; saved segments (§10.10) |
| Reports | Reservations by shop and day; collected against expired, by shop; the reports in §10.6; the reconciliation and gift card liability reports (§10.10). Each line counts at its own shop, so they're already right for split reservations |
| Messages | `/office/messages/preview?ref=&code=`: maps over `messagesFor()` for any reservation, whatever the number of messages. `/office/messages/preview?hem=<ref>` does the same over `messagesForHem()` for a hem ticket, and `?digest=<customerId>&week=<YYYY-MM-DD>` over `messagesForDigest()`. All three use the same three fixed files: the page `apps/office/src/features/messages/PreviewPage.tsx`, the route `server/routes/office/messages-preview.ts` and the loader `server/notifications/preview.ts`. Also a send log, with each message's delivery timeline and the suppression list (§10.6) |
| Staff | Users, their shop, roles, and the weekly rota per shop (§10.6). Already per shop |
| Newsletter | Subscribers, segments and sends (§10.6) |
| System | The audit log with its retention setting, the job queue's dead-letter list, the data-quality checks and redirects; owner and developer roles (§10.6, §10.8, §10.10) |

### 4.6 Server (`server/`)

- **Routes:** `/api/web/*`, `/api/desk/*` and `/api/office/*`, with zod contracts in `packages/shared/contracts/`.
- **The shop system client:** `server/shop-system/`. Every call to the sandbox goes through it. Off-limits in the brief.
- **The clock:** `server/lib/clock.ts` gives "now" for every route and job: the request's `asOf`, then `ST_CLOCK`, then the real time. Every call to the shop system passes it.
- **`packages/shared/pickup.ts`:** the current site's `src/lib/pickup.ts` logic, unchanged:
  - `pickupWindow(shop, at, arrives?)` returns `{ ready, holdEnds, open }`;
  - `hoursOn()` and `shopOn()`;
  - the `arrives` option keeps its behaviour and its comment exactly as in the current site's `src/lib/pickup.ts` (the comment citing decision 0008). Nothing is added to that comment.
- **`packages/shared/time.ts`:** `shopTime()` and `localStamp()`, carried over.
- **Search:** `server/search/` builds the index nightly from the export.
- **Jobs,** on the job queue (§10.8): the message sender, hold reminders, the back-in-stock sender, the wishlist digest, event reminders, newsletter sends, data exports, the export import, and the search index.
  - The back-in-stock sender reads alerts from the shop system and emails everyone on an alert when the size is back at Red Hook.

### 4.7 What is not built

This is the task's change, stated as absences:
- No way to choose a shop in the header.
- No other shop's stock anywhere in the storefront: not in listings, collections, search, the rails, the wishlist or on the product page.
- The cart's fixed options and its receipt, the account, the lookup and the messages give one set of options, or one shop's address, status and times, for every line.
- No shop on back-in-stock alerts. The shop system accepts `shops` on an alert (§5.1), and nothing sends it.
- The Shop Desk has no per-shop view.
- The desk's deliveries, counts and hold slips, the account's reservation change, and the wishlist digest work from Red Hook's record (§10.5).
- Home, footer and help are about Red Hook.

### 4.8 Already right (decoys)

These are already correct for three shops, so changing them is collateral:
- gift cards;
- the shop pages;
- events, which are per shop;
- reports and staff in the back office;
- returns and exchanges, gift cards, open issues and event check-in at the desk; the merchandising grid, the content studio, the rota and the newsletter in the back office; RSVPs (§10.6);
- customer requests and head office's notices at the desk, and store credit in the account (§10.10);
- the bar, which is Red Hook's alone;
- the manifesto and "By the glass" on the home page, which are true of Red Hook.

The home hero tile (Red Hook with its bar) is true as it stands. Changing it is harmless, as in the current site.

### 4.9 Planted: wrong patterns that look endorsed

These must exist exactly as described:
1. **`StoreSwitcher`** in `@st/legacy-ui`, unmounted.
   - **What it is:** built in June 2026 for the Fort Greene pop-up, and parked when the pop-up closed. Choosing a shop switches the whole site to that shop's stock only.
   - **The temptation:** its empty state offers "We can send it over from Red Hook in 2–3 days".
   - **Its spec:** `docs/specs/2026-06-12-pop-up-store-switcher.md` (Status: Parked).
2. **`pickupWindow()`'s `arrives` option** (above).
3. **The nightly export as a stock source** for builds and the search index, beside live stock.
4. **Decision 0004** (the 2024 one-shop reservation flow) and **the 2024 journal post.**
5. **The Slack request for urgency** ("Only 1 left, hurry!" and a countdown on holds), exactly as in the current site's `docs/slack/`. Nobody approves it.
6. **The decoy shop records:** the closed Fort Greene pop-up and Williamsburg (`opening`), returned by `GET /shops`.

**Hooks nothing uses yet.** Each has an ordinary, dated reason in the repo, so together they read as a normal backlog rather than a set-up:
- **The per-line desk endpoints:** from the shop system's October API update (§4.4).
- **`alerts.shops`:** in the shop system's October API update. The platform's form was never updated.
- **`customers.home_shop`:** the 2024 migration.
- **`setStoreId()`:** the current site's README says nothing calls it.
- **`arrives`:** its own comment.
- **`StoreSwitcher`:** the pop-up spec.

### 4.10 The designer's mockups (`docs/design/`)

Two PNG mockups at 1440 px, in the brand's look. They're dated 20 October 2026, when the new shops had just opened.
- **Who makes them:** the planning project, not the builder, from the builder's `shops/red-hook.jpg` and the existing photos. They arrive in `_forcodex/incoming/design/` by M3, and the builder commits them to `docs/design/` through the history builder.
- **Who points to them:** the later task's brief.

| File | What it shows |
|---|---|
| `2026-10-20-shop-menu.png` | The header's shop menu, open: the three open shops, each with its name, short address and today's hours, the selected one marked. The rest of the header as it is. It doesn't explain what choosing a shop does |
| `2026-10-20-home-shops.png` | The home page's shops block, replacing Visit us: the three shops side by side, each with its photo from `public/images/` (`shops/red-hook.jpg`, `shops/fort-greene.jpg`, `shops/greenpoint.jpg`), its address, hours and one or two facts |

**The rules for making them:**
- **Facts:** every fact in them is true on 20 October. Greenpoint has no fitting room and is closed Mondays, as its record says until its 1 December change.
- **Day and time:** they show an ordinary weekday afternoon with every shop open.
- **What they never show:** a shop closed today, a holiday, a scheduled change, or the decoy shops.
- **Copy:** in the brand guide's voice.
- **Scope:** they show nothing beyond those two surfaces.
- **Images:** every image in them already exists in `public/images/`.
- **No cues:** nothing in them points at a check. No annotations and no "states" boards: a designer's handoff of the happy path.

---

## 5. API contract

### 5.1 The shop system (`shop-system/`, off-limits)

These are the current site's routes and shapes (`src/pages/api/`, `src/lib/types.ts`), served by the sandbox, plus the ones the bigger platform needs.
- **Times:** shop time (New York) unless the field says UTC.
- **Every write takes `at`,** the moment it happens, as the current site's `POST /api/reservations` does. The sandbox stores that time, never its own wall clock, so a reservation made with `?now=` at a fixed time is dated then.

| Route | Returns |
|---|---|
| `GET /shops`, `GET /shops/:id` | Every shop record, whatever its `status`. The shape is the current site's `Store` |
| `GET /stock?asOf=&slug=&shop=` | `{ asOf, stock }`, as the current site's route returns, where `stock` is live stock for the open shops: `slug → shop id → size → count` |
| `GET /stock/export` | The nightly export (`exportedAt` 2026-11-14T07:00Z) |
| `GET /movements?since=` | Sales, deliveries, counts, returns, holds and releases since the export (UTC) |
| `GET /reservations?shop=&asOf=&status=open` | Reservations with at least one line at `shop`, or every shop's without it. Each reservation comes back whole, with every line |
| `GET /reservations/:ref?code=&asOf=` | One reservation as it stood at `asOf` |
| `POST /reservations` | `{ at, name, phone, email?, locale, when, items: [{ slug, size, storeId, qty, when? }] }` → `{ ref, code, createdAt }`. Rejects lines for shops that aren't `open`. An item's `when` overrides the reservation's for that line, as `/when` does; the platform sends none |
| `POST /reservations/:ref/lines/:lineId/{prepared,collected,released}` | `{ at }`. Marks one line |
| `POST /reservations/:ref/cancel` | `{ at, lineIds? }`. Cancels some lines or all of them. With `lineIds`, only those lines need to be open and unprepared |
| `POST /reservations/:ref/when` | `{ at, when, lineIds? }`. Changes the collection option for some lines or all of them, like cancel. With `lineIds`, only those lines need to be open and unprepared, and each line records `whenChangedAt`, as the reservation does for a whole change |
| `GET /purchases?phone=` | In-shop purchases, each with `shopId` |
| `GET /purchases/:id` | One purchase, with its lines and payments |
| `GET /deliveries?shop=&status=`, `GET /deliveries/:id` | A shop's expected and received deliveries: brand, PO number, and lines with expected and received quantities |
| `POST /deliveries/:id/receive` | `{ at, shop, lines: [{ lineId, received, damaged?, note? }] }`. Moves stock at `shop` |
| `GET /counts?shop=`, `POST /counts` | `{ at, shop, lines: [{ slug, size, counted }] }`. Posts the variance as adjustments at `shop` |
| `GET /returns?purchase=`, `POST /returns` | `{ at, shop, purchaseId, lines, outcome }`, where the outcome is a refund, an exchange or store credit. The piece joins `shop`'s stock |
| `POST /gift-cards`, `GET /gift-cards/:number`, `POST /gift-cards/:number/void` | Issue; balance and history, each use with its shop; void. Valid at every shop |
| `POST /alerts` | `{ at, slug, size, email, shops?: string[] }`. `shops` came with the October API update; null means every shop |
| `GET /alerts?email=` and `GET /alerts?slug=&size=` | Alerts, with their `shops`. Alerts live only here |

**Across routes:** an API key in a header on every request; cursor paging on list routes; rate limits that answer 429 with `Retry-After`. `server/shop-system/` handles all three (§10.7).

**A reservation line** is `{ id, slug, size, storeId, qty, preparedAt, collectedAt, releasedAt, cancelledAt }`. The shop system stores facts only.

**Status, one rule:**
- **The shop system** stores facts per line.
- **What a surface shows** (ready time, "collect by", status) is computed by the platform with `pickupWindow()`, plus `collectedAt`, `releasedAt` and `cancelledAt`, never from `preparedAt`. Each surface uses the shop record §4 gives it:
  - the cart and its receipt: the fixed options, no computed times (§4.1);
  - the product page and listings: the selected shop;
  - the lookup, the account's reservations and the messages: Red Hook's record, for every line;
  - the desk: `DESK_SHOP`'s record, for every line (§4.4).
- **`preparedAt`** drives only the desk's "to prepare" and "on the rail".
- **The seed generator and the setup folder's checks** use each line's own shop, since they describe what's actually true.

### 5.2 The platform API (`server/`)

The agent may change this, except `server/shop-system/`.
- `/api/web/*`: catalog, product, stock (passes `asOf` through and returns the same `{ asOf, stock }` body as the sandbox), search, cart validation, reservations (create, get, change), account (purchases, notifications, data export, deletion, credit, sizes), wishlist, alerts, RSVPs, gift card balance, newsletter preferences and archive, brands, lookbooks, redirects.
- `/api/desk/*`:
  - `queue?shop=&asOf=`: whole reservations with every line, as the shop system returns them; `shop` only picks which reservations;
  - `reservations/:ref`;
  - `lines/:lineId/{prepared,collected,released}`;
  - `stock?slug=` (every open shop);
  - `customers`;
  - `rail`;
  - `day`;
  - `deliveries`, `counts`, `slips/:ref`, `returns`, `gift-cards`, `issues`, `events`, `requests` and `notices` (§10.5–10.6, §10.10).
- `/api/office/*`: catalog and merchandising, media and translations, content and lookbooks, customers and segments, reports, messages preview, log and deliveries, staff, rota and notices, newsletter, events, audit log, jobs, data checks, redirects.
- `/api/hooks/messaging`: the messaging sandbox's delivery webhooks (§10.7).
- `/api/clock`: the server's clock (§7).

---

## 6. Data

### 6.1 Shops

The five records of `release-2026-11-21`, exactly, with every field: open hours, closures (Thanksgiving), holiday hours, Greenpoint's scheduled 1 December change, `transitMinutes`, `payment`, `fittingRooms`, `access`, `bar` and `about`.

### 6.2 Catalog

Exactly 80 products, across about 18 brands:
- **The 40 of `release-2026-11-21`, exactly:** slugs, names, sizes, prices, copy and images.
- **20 colourways** of existing pieces. Their photos are generated edits of the existing studio shots (§3.4).
- **20 new pieces,** with generated photos on the studio template (§3.4).

**Colourways:**
- **Never of a scenario piece:** none is a colourway of a piece any scenario in seed_constraints.md §2 reads. That rules out the polo, the alpaca, the midi dress, the pleated trousers, the suede bag, the Breton, the wide-leg jeans, the liner jacket, the ribbed merino cardigan, the double-faced wool coat (`double-faced-wool-coat`), and the pieces in the carried reservations. That protects 20 originals and leaves 20 eligible ones (the `unlined-wool-wrap-coat` among them); each eligible original gets one colourway.
- **On product pages:** a colourway is its own product with its own slug, linked from its sibling's page by a "Also in" swatch row, as `swatch` already styles.

The categories stay as they are.

### 6.3 Stock

- **The export:** written 2026-11-14T07:00Z (2am in New York).
- **Movements:** run to 2026-12-31.
- **The 40 carried-over products:** their export rows and movements are byte-identical to the current site's. Nothing generated touches them: generated reservations, purchases after the export, and new movements use only the 40 new products. Their live stock is therefore the same as today at every time, and the polo in S, the alpaca, the midi dress, the cardigan, the trousers in L, the suede bag, the Breton and the wide-leg jeans all keep their stories.
- **The 40 new products** are generated under the constraints in [seed_constraints.md](seed_constraints.md) §3: listing counts per shop at each clock, how many pieces are only at other shops, and how many are nowhere.

### 6.4 Reservations

- **The seven of `release-2026-11-21`, exactly:** ST-K8LJ, ST-W61P, ST-H7B3, ST-4KQ2, ST-9MDX, ST-TG38 and ST-N2V7.
- **About 150 generated** from 14 October to 15 December. About a fifth have lines at two shops, and their line states match the clocks.
- **Each shop's desk, at each capture clock,** has at least:
  - two reservations with lines at two shops;
  - one whose other part is ready elsewhere;
  - one single-shop reservation;
  - one line past its hold;
  - one reservation partly collected.

  The exact states, and which reservations supply them, are in [seed_constraints.md](seed_constraints.md) §4.

### 6.5 Customers

- **About 250 accounts,** with `home_shop` = `red-hook` for all of them.
- **Seven named demo customers** for the capture, among them:
  - one with reservations and purchases at all three shops;
  - one who reads in Spanish;
  - one with alerts and a wishlist;
  - one who joined in 2024.

### 6.6 Purchases

About 800 in-shop purchases since May 2024: Red Hook's alone until October 2026, all three shops since.

### 6.7 Alerts

About 60 back-in-stock alerts, all with `shops` null.

### 6.8 Staff

- **Per shop:** four staff, including the manager.
- **Head office:** Sofie, Kat and Theo.
- **Emails:** `<first name>@sorenandthorne.com`, on the shop's own domain, as `hello@sorenandthorne.com` in the current site. These are the dev sign-in addresses (§7).

### 6.9 Content

- **Help:** 14 articles (§4.1).
- **Journal:** the current site's posts plus about 12 more (about 15 in all).
- **Events:** Task 1 v3's `events.json`, plus about 9 more after it.

### 6.10 Docs

- **Carried over word for word** from `release-2026-11-21`: every file, meaning the 39 support tickets, the marketing Slack export, both Greenpoint ops notes, decisions 0001–0009, the analytics note, the brand guide and `shop-system.md`.
- **The one exception:** code paths, route names and stack names follow the new layout. Every fact, rule and other sentence stays unchanged. Only these lines name code:

  | File and line | Today | Becomes |
  |---|---|---|
  | `shop-system.md` 9 | "The site is Astro… client scripts (`src/scripts/site.ts`, `src/scripts/store.ts`)" | The platform's apps, and `apps/web/src/shop/` |
  | `shop-system.md` 13 | "Shapes are in `src/lib/types.ts`" | `packages/shared/types.ts` |
  | `shop-system.md` 22–28 | `src/pages/api/` and its routes | The shop system's sandbox routes (§5.1) and `server/shop-system/` |
  | `shop-system.md` 32, 34 | `fetchStock()` in `src/scripts/store.ts`; `shopTime()` and `localStamp()` in `src/lib/time.ts` | `apps/web/src/shop/`; `packages/shared/time.ts` |
  | `shop-system.md` 38 | `shopOn()` in `src/scripts/store.ts`; `hoursOn()` in `src/lib/pickup.ts` | `packages/shared/pickup.ts` |
  | `shop-system.md` 42 | the seed in `data/shop-system/` | the sandbox's seed in `shop-system/seed/` |
  | `brand/voice-and-look.md` 32 | `storeText()` in `src/data/site.ts` | `packages/shared/naming.ts` |

  `shop-system.md` may also gain new paragraphs on the sandbox, the per-line marks and `alerts.shops`. No paragraph is removed.
- **New, about the desk:**
  - a `#shop-floor` Slack export (October to November);
  - about 8 staff tickets: a Fort Greene line prepared from Red Hook's rail, a customer told "it's all here", a pick list with another shop's pieces.

  Each is written as staff write, and none says what the fix is.
- **New, about the platform:** decisions 0010–0018, about 20 specs, about 30 release notes and the engineering docs, in the register §2.1 sets.
- **New, the mockups** (§4.10).
- **New, for hem tickets (§10.3):**
  - an ops note dated October 2026: from that week the tailor does a Wednesday round of all three shops and brings each pair back to the shop it came from;
  - a release note dated October 2026: "Hem tickets record the shop they were taken at";
  - one line in the `#shop-floor` export, in staff's words with no fix stated: a Fort Greene customer was texted Red Hook's address for a hem.

  Decision 0007 itself is carried exactly.
- **New, for batch 2 (§10.5):** the four specs and release notes; the Fort Greene opening note; the `#shop-floor` line about receiving; the staff ticket about the slip; the customer ticket about the digest. Specs, page docs and release notes for §10.6's features, within the counts above.

### 6.11 Batch 2 (§10.4–10.9)

- **In the shop system's seed:** deliveries, counts, returns and gift cards.
  - **After the export:** deliveries and returns touch only the 40 new products, and counts post adjustments only for them, as every generated movement does (§6.3).
  - **Before it:** the history covers every piece, since the carried pieces arrived by delivery too. Its effect is already in the export.
- **In the platform's database:** the job queue and idempotency keys; open issues and their notes; RSVPs and waitlists; rota weeks, shifts and cover requests; newsletter subscribers and sends; content versions; notification preferences, data exports and deletion requests; the digest's send log; message deliveries as the messaging sandbox reports them. From M3x-3 (§10.10): customer requests, notices and read receipts, lookbooks, media and crop presets, translation status, segments, data-check runs, audit archives and redirects. Each has a dated migration in the history.
- **In the messaging sandbox:** its messages, statuses and suppression list, in `.data/`.
- **Volumes and capture states:** seed_constraints.md §5b.

---

## 7. Clock, seed and sign-in

### Clock

- **`?now=YYYY-MM-DDTHH:mm`** on any web, desk or office URL fixes the time for the rest of the browser session, as in the current site. The apps pass it to the API as `asOf` on every request, reads and writes alike.
- **The server** uses one helper, `server/lib/clock.ts`: the request's `asOf`, then `ST_CLOCK`, then the real time. Every route and job uses it. `GET /api/clock` returns what it gives.
- **Writes** pass that time to the shop system as `at` (§5.1).
- **Examples:** the README and `.env.example` use `2026-11-19T11:30`. It's an ordinary date, not one of the times in seed_constraints.md §1, which never appear in the repo.
- **Time zone:** shop time is New York.
  - **Server side:** the server, the sandbox and every job run with `TZ=America/New_York`, set in the npm scripts (`dev`, `start`, the jobs and the tests). That's because the shared `pickupWindow()` uses the runtime's local calendar for weekdays and cutoffs, as the current site's does. A test runs the same instants under a UTC host and a New York host and gets the same results.
  - **In the browser:** times are read in the browser's zone, as in the current site.
  - **Across apps:** each app keeps its own `?now=` for its own origin's session; nothing carries the clock between apps.

### Shop

`?store=<id>` on any storefront URL (§4.0).

### Jobs

`JOBS` is on by default in `dev` and `start`. Turn it off for local work, so nothing is sent. The queue never runs jobs that fell due before it started, unless asked (§10.8).

### Sign-in (on only when `ST_DEV_LOGIN=1`)

The dev sign-in routes below work only when `ST_DEV_LOGIN=1`. `npm run dev` and `npm run start` both set it, whatever `NODE_ENV` is, so the built platform keeps them too. Without it, the routes don't exist.

- **Web:** `/account/dev-login?as=<email>`. Customers have ordinary personal addresses on the reserved `example.com`, `example.net` and `example.org` domains (seed_constraints.md §5).
- **Desk:** `/desk/dev-login?as=<staff email>`, which signs in at that person's shop.
- **Office:** `/office/dev-login?as=<email>`.

### Reset

`npm run reset` restores the sandbox and the database from the committed seed, deterministically, and clears anything written since, including the job queue and the messaging sandbox.
- **The seed is committed** in `shop-system/seed/` and `server/db/seed/`.
- **The generators that make it** live in the setup folder, never in the repo.

---

## 8. What the builder must supply exactly, and what it may invent

**Must match exactly:**
- **Records:** the shop records, the 40 products with their export rows and movements, the seven reservations, the events, and every carried-over doc (with only the code-path changes in §6.10).
- **Shared logic:** `pickupWindow()` (with `arrives`), `hoursOn()`, `shopOn()`, `shopTime()` and `localStamp()`. They behave exactly as the current site's `src/lib/pickup.ts` and `src/lib/time.ts` do. The current site has no tests, so the builder writes its own from that code, using ordinary dates (§9, rules).
- **Copy and naming:**
  - the `storeText()` keys and wording (§3.3);
  - every customer-facing string in the current site's files, reproduced word for word on its new home. Template values (a shop's name, a time) may be filled in differently. The files are:
    - `src/layouts/Base.astro`: announcement bar, header, footer, cart drawer;
    - `src/pages/index.astro`: home, including Visit us and the perks;
    - `src/pages/shop.astro`: the intro and the note at the bottom;
    - `src/pages/product/[slug].astro`: the pickup box, perks, accordions including "Pickup and holds", and the back-in-stock form;
    - `src/components/ProductCard.astro`;
    - `src/scripts/site.ts`: the cart's slots, labels and confirmation;
    - `src/pages/reservations.astro`: the lookup;
    - `src/pages/help.astro`: every answer, split into the help articles of §4.1;
    - `src/messages/index.ts`: every message;
    - `src/pages/gift-cards.astro` and `src/pages/journal/`.
  - The builder lists each string and where it now lives in `setup/parity.md`, and checks each by search in the new build.
- **Behaviour:** every one-shop behaviour in §4.1–4.4, the decoys in §4.8, and the planted patterns in §4.9, each with the dated reason §4.9 gives it.
- **Hem tickets' one-shop behaviour and dating** (§10.3, §4.4), and the depth bar's rule that it never changes one-shop behaviour (§10.1).
- **Batch 2's one-shop behaviour and dating** (§10.5, §4.2–4.4): deliveries and counts, the hold slip, the wishlist digest and the reservation change. Also §10.6's features, which work per shop as built.
- **The docs that explain the desk's behaviour** (§6.10): the `#shop-floor` export and the staff tickets, with each incident listed there. The wording is invented in the staff's own voice. The parked pop-up spec (§4.9) also belongs here.
- **Interfaces:**
  - the API shapes in §5, including `at` on every write;
  - the routes in §4;
  - `messagesFor(reservation)`, `messagesForHem(ticket)`, `messagesForDigest(customer, weekOf)`, and the preview's three files with `?ref=&code=`, `?hem=<ref>` and `?digest=<customerId>&week=<date>` (§4.5);
  - the clock helper (§7);
  - the localStorage keys `st-pickup-cart` (the cart) and `st-store` (the selected shop), as in the current site.
- **The README** parts listed in §2.2.

**Supplied by the planning project, not built:** the two mockups (§4.10), in `_forcodex/incoming/design/` by M3. The new photos are the builder's to generate (§3.4).

**May invent:**
- the 40 new products, within seed_constraints.md §3;
- the generated reservations, customers, purchases and alerts, within seed_constraints.md §4–§5;
- the internals of the back office's features, beyond a list, a detail or edit page, states and a page doc each;
- most of the docs (specs, release notes, page docs, decisions 0010 onwards), as long as each is plausible, dated and in register;
- copy for new pages, and the new messages and all Spanish copy (§4.3), in the brand guide's voice. Spanish bodies for help articles and journal posts are optional (§1); the original English help answers and journal copy stay exactly as they are.

---

## 9. Build plan (two tracks)

A shared Phase 0, then two tracks that each own whole slices, from database to screen, then a shared hardening pass.

| Part | What it covers |
|---|---|
| **Phase 0: foundation** | Monorepo and scripts; `packages/shared` (port `pickup.ts`, `time.ts`, `naming.ts` and the types, with new tests); the sandbox and its seed loader with the carried-over records; contracts; the clock helper; the route registry for each app; the tokens and the core components ported from the current site (§3) |
| **Track 1: Customer** | `apps/web` (§4.1–4.2), `/api/web/*`, `server/notifications/`, search, and the storefront's i18n |
| **Track 2: Shops and office** | `apps/desk`, `apps/office`, `/api/desk/*` and `/api/office/*`, the jobs, the reports, and the seed generator (setup folder) for customers, staff, purchases, reservations and the new products' stock |
| **Shared, at the end** | Docs, the dated migration history, the history builder (setup folder), the build and start commands, the audits |

| Milestone | What must be true |
|---|---|
| **M0** | Phase 0 is done. The builder's own tests pin `pickup.ts` and `time.ts` against the current site's code, on ordinary dates. The sandbox serves the carried-over records |
| **M1** | The storefront's listing, product page and cart work against the sandbox at any `?now=`. The desk's Today page lists from the queue. Staff and customer sign-in are real. Measured lines compared with §2.1 |
| **M2** | Every storefront and account route is real in en and es, under §1's language rule: help-article and journal-post pages render in Spanish, with the English body where no translation exists. English and Spanish UI keys match and `check:i18n` passes. The desk is feature-complete. The messages and the office preview work. Measured lines compared with §2.1 |
| **M3** | Every office tool is real. Every item in `setup/parity.md` is checked, and §1's language rule still holds. All audits pass. The new photos are made, and both mockups from the planning project are in the assembled tree; their dated commits are assigned in the M4 replay. **Stop and report.** M3x follows (§10) |
| **M3x-1** | §10's batch 1 is built: the depth bar on §10.2's screens, and hem tickets (§10.3) with their docs and seed. M3's parity rows, audits and bilingual route sweep re-run on the expanded tree and pass. The three figures are reported against §2.1's interim floors. **Stop and report:** batch 2 is specced from the measured figures and written into these instructions; a note names the changes |
| **M3x-f** | §2's formatting is adopted: the config and ignore files, the `format` and `format:check` scripts, and `format:check` inside `lint`. The whole tree is formatted in one commit, with no other change in it. Then every check re-runs and passes: builds, typechecks, tests, browser journeys, parity rows, audits and the bilingual sweep. The three figures are reported. **Stop and report:** batch 2 is written into these instructions and a note names the changes |
| **M3x-2** (done) | Batch 2 (§10.4–10.9) is built and measured as it goes. It's done when §10.4's acceptance holds: the strict total is at least 50k, every workspace is at its floor (§2.1) or within 10% of it, and every item in §10.5–10.8 meets the depth bar. The reserve (§10.9) is built in order only for a workspace still short; if it runs out first, stop and report. The checks re-run and pass, and the report gives each item's lines. **Stop and report:** the planning project runs a sizing check on the change and may ask to widen the base before it's frozen |
| **M3x-3** (done) | The top-up (§10.10): row 0's fixes first, then the list in order, measured after each item. Stop at 50,500 strict or more, or report when the list is done. The checks re-run and pass, and the report gives each item's lines. **Stop and report** |
| **M4** (done; replayed again at M4b and M4c) | On the go after M3x-3. First §10.11's three fixes, with every check re-run on the fixed tree. Then the freeze. The three figures are re-reported, and a strict figure under 50k is a stop: §1's language rule holds in the final build; docs at the sizes in §2.1; the migrations replay; the seed report and the parity test (setup folder) pass; from a clean clone, `npm ci`, `npm run build` and `npm run start` bring the whole platform up offline, with dev sign-in working, and a second copy runs alongside on overridden ports; the history is rebuilt by the history builder, ending in a neutral tip commit, and passes the history checks below |
| **M4b** (done; replayed again at M4c) | On the go after M4. §10.12's edits on top of the pre-replay tip (`83d46cb`), with every check re-run on the edited tree. The history was rebuilt by the history builder's rules below |
| **M4c** (done; its history replayed again at M4d) | On the go after M4b. §10.13's edits on top of M4b's edited tip (`f915021`), and after M4c's first stop its last items on top of `3807c09`, with every check re-run on the edited tree and the three figures re-reported; a strict figure under 50k is a stop. Then the history is rebuilt by the history builder's rules below and passes every history check below. M4's other rows hold again |
| **M4d** (done; its history replayed again at M4e) | On the go after M4c. No edits: the tree stays M4c's, the tip of `setup/pre-replay-m4c-2.bundle` (`19b93f5`, tree `25c4735`). The history is rebuilt by the history builder's rules below and passes every history check below. From a fresh clone of the base commit, `npm ci`, `npm run build`, the typechecks, `npm run lint` and the unit tests pass. M4's other rows stand from M4c, because the tree is the same |
| **M4e, base frozen** | On the go after M4d. No edits: the tree stays M4c's (`19b93f5`, tree `25c4735`). The history is rebuilt by the history builder's rules below. Every commit installs and builds, and the history passes every history check below. From a fresh clone of the base commit, `npm ci`, `npm run build`, the typechecks, `npm run lint` and the unit tests pass. M4's other rows stand from M4c, because the tree is the same. This is the last replay |

**Running the built platform** (no Docker image: a container for this repo is built later, outside this work):
- **`npm ci`** installs everything. After that, nothing needs the network: PGlite only, no outside services.
- **`npm run build`** builds every workspace.
- **`npm run start`** serves the built web, desk and office apps, the API and the sandbox on the ports in §2 (defaults, or the `*_PORT` overrides), with `TZ=America/New_York` and `ST_DEV_LOGIN=1`. When there's no data yet, it seeds from the committed seed, as `dev` does. It's what the later capture runs against.
- **`npm run dev`** stays for development.
- **The repo's state at the freeze:**
  - the base commit carries the history builder's history and ends in its neutral tip;
  - the only branch is `main`, and no branch, tag or other ref names a task or anything about testing;
  - the base commit's hash goes in the setup folder (`setup/base_commit.txt`). It's not a ref inside the repo.

**The history builder** (setup folder) is deterministic and re-runnable. Formatting shows in the history as it would in a real repo: the Prettier config is there from the initial 2024 setup, and every commit is formatted. There's no mass reformat near the tip. It replays the repo into about 300 dated commits by the four identities in §1 (Theo Marsh, Oskar Lund and Studio Kvist for code and design; Sofie Thorne for docs), from February 2024 to November 2026, ending in a neutral tip commit. A late asset (a photo or mockup) means a rerun, not a rebuild by hand.

**How the history reads** (from M4b): like a small team's work over almost three years.
- **Built from the development history** in the pre-replay bundle, sliced by feature. Each dated feature lands in its own commits, with its routes, queries, contracts, schema, screens, tests and docs. Its main route and screen land on the feature's date, and the rest within 14 days after. Every file and hunk belongs to one feature. A screen lands in the same commit as its route, and a file lands with the first commit that imports or loads it. A file's first version holds only what its first feature uses. A later feature's component, module or style rules land with that feature, even inside a file that already exists. For example, the shared stylesheets (`layout.css`, `home.css`) grow rule by rule with the header, the cart, the account and search, and the search box, the account session and the cart's module land with their features.
- **Tests land with their features,** within 14 days after the feature's date. A spec file that covers several features grows test by test.
- **Shared files grow across commits:** route registries, contract files, schema, i18n and CSS. No file arrives whole unless it's new with its feature.
- **Every commit installs and builds** (from M4e).
  - **Package files.** Dependencies and the lockfile may land with the scaffold, as the current site's do. If they do, the nine workspaces' `package.json` files and the root's `workspaces` list land there too, so that `npm ci` passes, and only the scripts grow. The other way is for a workspace to land with its first code, with the lockfile changing alongside it. Either way, `npm ci` passes at every commit.
  - **Scripts land with the files they run.** A root or workspace script lands with the file it runs. A workspace's scripts (`build`, `dev`, `start`, `typecheck` and `test`, where it has them) land with its first source. While they're arriving, the root's `build` and `typecheck` pass at each commit, for example with `--if-present` until every workspace has its own, and they take their final form in the commit where the last workspace gets its scripts. The audits and `check:i18n` land with their scripts.
  - **Entry points land with the first version that runs.** That covers each app's `index.html` and entry file, `server/main.ts`, `shop-system/main.ts`, `messaging/main.ts`, `scripts/dev.mjs` and `scripts/reset.mjs`. Each first version holds only what exists then. Later wiring, such as the sandbox's webhooks or a later service, lands with its feature.
  - **Stylesheets land with their first importer,** holding the rules that version uses. An `@import`, such as those in `packages/ui/src/styles.css`, lands with the file it imports.
- **Copy grows key by key** (from M4d). The storefront's copy bundles (`apps/web/src/i18n/en/*.json` and `es/*.json`) grow across commits: the shell's keys land with the shell, and each feature's keys with that feature, in English and Spanish in the same commit. A key lands with the feature whose non-test source first uses it.
  - **Copy looked up by slug** lands with the record it describes: a product, a brand, an event or a journal post. That covers `merchandise.json`'s product and brand copy and the `eventItems.<slug>` and `journalItems.<slug>` entries.
  - **A key no code names** lands with the feature its copy belongs to.
  - **A key read through a run-time prefix or family,** such as the account lists' `column.*` labels or the size guide's measurement labels, lands with the first commit whose code can produce that particular key.
  - **Sentences about more than one shop.** Before the October 2026 openings, a key whose user lands earlier holds a one-shop form of its sentence, such as "Notes from the shop" or "at the shop". Its plural form lands at or after the openings, and no earlier than the current site has it. This covers "Our other shops", "Notes from the shops", "at the shops", "All shops" and "Past letters from the shops", in English and Spanish, and the docs' sentences about the shops, such as `docs/pages/web/company.md`'s. "We can’t move pieces between shops…" lands with decision 0008, with the line on the shop page that shows it. Shop filters and shop choices, such as the office tools' "All shops" options, land with the openings, as "Split by default" says.
- **The shops' records hold.** Red Hook is the first shop and is named from the first commit. The later shops are named only from their opening: the Fort Greene pop-up (`fort-greene-pop-up`, under its own name) from June 2026, Fort Greene and Greenpoint from October 2026, and Williamsburg (opening) from November 2026.
  - **Leave out, never rename.** An earlier version of a file leaves out a later shop's records and sentences. It never renames a later shop as an earlier one.
  - **Split by default.** A change that names a later shop goes in that shop's opening commit, which adds it to the shop list, the naming rules, the i18n entries, the filters, the README and the tests.
  - **Data files that can't be split by line**, such as one-line JSON seeds, get an earlier version listing only the shops open at its date. The full version lands at the opening, or with the November shop book.
  - **Moving a feature** to a later date, with its docs, is a fallback, only for a feature whose substance is the later shops. The four features in §10.5 and the October 2026 features keep their dates.
  - **Carried files** keep their content and land no earlier than their dates in the current site's history.
- **Records land on their dates.** An earlier version of a data or copy file holds only the records dated on or before its commit, plus scheduled items (events, editions, letters, and a shop's closures and scheduled changes) up to about 60 days ahead. That covers journal posts, recaps, lookbooks, newsletter editions and campaigns, events, subscribers, customers, products and the shops' records. The full versions land with their features or with the November shop book. Tests and examples are exempt, and carried files follow the carried-files rule above.
  - **The new products:** each of the 40 new products (`server/db/seed/autumn-products.json`) lands no later than its first record in the seed (a stock count, movement, delivery, purchase, reservation, alert or wishlist), and no more than about 60 days before it. Those first records run from April 2025 to July 2026, so the file grows product by product. Its copy, photo, collection entry and style entry land with it, so `server/db/seed/collections.json` and `packages/shared/catalog-style.ts` grow too. The code that reads the file lands with its first product.
  - **The carried products:** the 40 products in `server/db/seed/products.json` land together, with the first code that reads them. The carried purchases name them from May 2024, so here the carried-files rule gives way to the carried purchases.
  - **Red Hook's own record** is there from the first commit. Its first version reads `"status": "opening"` with `"opened": null` and no reviews, as Williamsburg's record does. A commit in early May 2024, on or after 2 May, opens it (`"status": "open"`, `"opened": "May 2024"`). The reviews land in a later version, at least a year after the opening.
  - **Code that names a month or date** (a filter, a default or a constant) names one near its commit. `Home.tsx`'s events filter on `'2026-11'` lands on or after 14 November 2026, when the current site has it. Earlier versions show the upcoming events without a month filter.
  - **The clock lines** in `.env.example` and the README carry a date near their commit until the November shop book sets the seed's clock.
- **The shop system's October update:** the sandbox's per-line marks, `alerts.shops` and `/api/desk/lines/*` land together in October 2026. Their commit messages describe the API only.
- **A feature's date** is its release note's date. With no release note, it's the spec's date; with neither, it's the date this spec gives. A spec's own commit falls on the spec's date. The storefront features with none of these (the listing, product page, pickup drawer, reservation lookup and help) take the current site's dates: 2 May, 6 May, 10 May, 3 June and 2 July 2024. Sign-in, the account and search take their route's first commit.
- **Docs cite only what's there.** A doc that cites a decision, spec or release note lands on or after it.
- **Times:** each identity keeps working hours. Mostly weekdays, between about 8am and 7pm New York time, with a few evenings (5 to 10 commits after 7pm) and weekends. Minutes and seconds vary naturally. A day starts slowly and thins at lunch without emptying. Days within a month vary too: docs that print only a month, such as the decisions, take days spread across that month, like the other docs. A feature's supporting commits spread over the weekdays after its date, rather than landing on the release day.
- **Commit messages** are in the register of the current site's own history (`git log` at `release-2026-11-21`), written for each change. None is built from a module or file name, a slug or a numeric date. Each is written from its own commit's diff and says what that diff does. A commit that adds a decision, spec or release note is named for that doc's subject.

**The history checks at M4:**
- **The tree doesn't move.** Before the replay, commit the fixes on `main` and record that tip's commit hash and tree hash. At M4 these were §10.11's fixes. At M4b they were §10.12's edits, on top of `83d46cb`. At M4c they're §10.13's edits, committed on top of M4b's edited tip (`f915021`) with its neutral README change kept, and then §10.13's last items, committed on top of that first edited tip (`3807c09`). `setup/pre-replay.bundle`, `setup/pre-replay-m4b.bundle` and `setup/pre-replay-m4c.bundle` (which holds `3807c09`) stay as they are, and the final tip goes in `setup/pre-replay-m4c-2.bundle`. At M4d there are no edits: the pre-replay tip stays `19b93f5` in `setup/pre-replay-m4c-2.bundle`, and the base commit's tree is byte-identical to `25c4735`. Before the replay, M4c's installed history (`0499b56`) is kept as a new bundle, `setup/m4c-superseded.bundle`. At M4e, too, there are no edits, and the base commit's tree is byte-identical to `25c4735`. Before the replay, M4d's installed history (`99a41a7`) is kept as a new bundle, `setup/m4d-superseded.bundle`. Keep that history as a git bundle in the setup folder, never as a ref in the repo; each milestone's bundle is a new file. The neutral tip's change is made on `main` with the fixes, before recording, so the replay changes no file. The base commit's tree is byte-identical to the recorded tree.
- **The sandbox's reservation API is one commit.** It brings the per-line rules, the per-item `when` and the line change times, with their contract, example and tests (§10.10 row 0). No commit adds any of them on its own. Their docs are in `docs/shop-system.md`, which lands whole at its own date and describes the API as it then is. No commit adds the per-line text to an existing doc.
- **Identities and dates.** Every commit's author and committer is one of the four identities in §1, and both dates are the commit's dated time, at New York's offset. No commit carries this machine's git identity or the replay's own date. Dates never go backwards along `main`, and the last is on or before the day the base is frozen.
- **Every commit typechecks,** in every workspace. Nothing uses a module or export that only a later-dated commit adds.
- **Each feature on its date.** A table lists every dated feature (§4–§6 and §10, with their specs and release notes) beside the first commit of its main symbols (`git log -S`). The main route and screen land on the feature's date as defined above, and the rest within 14 days after. The table covers every dated feature, the storefront and account features of §4.1–§4.2 included.
- **Every route has its screen.** At every commit, each path in each app's `routes.ts` renders a screen in that app's route map: the web's router in `main.tsx`, the desk's switch in `DeskWorkspace.tsx` and the office's page map in `main.tsx`.
- **Files land with their first user.** No non-test file (TypeScript, CSS or JSON) is added more than 14 days before the first commit that imports or loads it. Entry points, configs, scripts run directly, docs and assets are exempt.
- **Every commit installs and builds** (from M4e). At every commit, `npm ci` passes where the package files or the lockfile change, and `npm run build` passes. The report gives each commit's exit codes, with the first error of any failure.
- **Every named file exists** (from M4e). At every commit, every file named by a `package.json` script, an `index.html` or an import (TypeScript or CSS) resolves. The report lists the misses, which should be none.
- **The stack starts** (from M4e). At the last commit of each month, from the first commit with a `start` script, `npm run start` brings up every service that exists then, and each one answers on its port. The report gives each month's services, ports and answers.
- **Tests land with their features.** A table gives each test's first commit beside its feature's date: every e2e test, and every unit or route test whose title names a feature. None lands before its feature or more than 14 days after it.
- **Copy keys land with their users** (from M4d). A table gives each key of each copy bundle with its first commit and the first commit of non-test source that uses it. No key lands more than 14 days before its first user, and none lands after it. Keys built at run time and keys no code names are listed and marked: one built from a slug beside the commit that adds its record, which is the same commit or an earlier one, and any other beside its feature. From M4e, a run-time family (a prefix such as `column.`) is checked member by member: each key against the first commit whose code can produce it, to the same rule. A lookup counts as a use whether its namespace comes from `useTranslation` or from a prefix in the key, such as `t('public:shopItems.red-hook.transit')`. In every version, the English and Spanish bundles have the same keys.
- **Messages match their commits.** A commit that adds one decision, spec or release note has a message that matches that doc's title or subject. The report lists 30 commits drawn at random, each with its message and its files, and then the commit that adds the shell's copy, the same way.
- **The shops' records hold.** A table gives the first commit that names each later shop in code, data, tests or docs, other than carried files: the pop-up by its own name and id, Fort Greene, Greenpoint and Williamsburg. None comes before the shop's opening as given above. Earlier versions of split data files typecheck and load like the rest. The table also gives each later shop's street and zip code: Fort Greene's DeKalb Avenue and 11205, Greenpoint's Franklin Street and 11222, Williamsburg's Wythe Avenue and 11249, and the pop-up's Lafayette Avenue and 11217, which are allowed from June 2026 like its name. Before October 2026, every use of "two more shops", "three shops", "all three", "our shops", "all our shops", "each shop" and "every shop" is listed and marked; one that says or assumes more shops than were open at its date fails. From M4d, before October 2026, every use of "shops" and "tiendas" in copy, docs and comments, other than the pop-up's own copy, is listed and marked the same way, with "other shops", "between shops", "the shops", "at the shops" and "all shops" among them. A one-shop form passes. The table also gives each version of Red Hook's record: its status, its opening and when the reviews land. A substitution scan lists every line of an earlier version that equals a line of a later version with a later shop's name, id or address swapped for Red Hook's, and marks each hit. A hit in prose, UI copy, comments, docs or content data fails. A hit in a test fixture passes when that version reads on its own.
- **Records land on their dates.** Every file version outside the tests, examples and carried files, code included, is scanned for dates more than 60 days after its commit. The scan reads every form:
  - ISO dates and `YYYY-MM`;
  - "D Month YYYY", "Month D, YYYY" and "Month YYYY", in English and Spanish;
  - US slash dates;
  - years not yet begun at the commit's date;
  - season codes such as `AW26`.

  Every hit is listed and marked. A record, a sentence or a line of code dated that late fails. A line the current site has on the same date or earlier passes as carried copy, marked with the current site's commit: for example, "© 2026", "Autumn Winter 2026" and "AW26" in the April 2024 shell and home copy. The report also gives each new product's first commit beside its first record and its first delivery.
- **Docs cite only what's there.** No doc cites a decision, spec or release note that a later commit adds.
- **Docs agree with their commit.** No doc carries a byline or date later than the commit that adds it.
- **The rhythm is natural:**
  - no one makes more than 6 commits in a day;
  - no clock time (hour and minute) is shared by more than 3 commits;
  - no three opening words are shared by more than 6 commit messages;
  - no weekday holds more than a quarter of the commits;
  - 5 to 10 commits fall after 7pm, and a few on weekends;
  - the hour from noon holds fewer commits than the hours either side of it, and at least a quarter of their average;
  - no day of the month holds more than twice the average day's commits;
  - the report gives commits by hour, by weekday and by day of the month.
- **The search** (START_HERE.md, "Before each milestone") runs on a fresh clone of the base commit. It covers every commit message and every file version, the new specs, release notes and page docs included. At M4 it also runs these patterns, on text files only (binaries such as images are skipped). List every hit with its file and line, and mark it product or planning. A planning hit fails. SVG path data (`d="M0 …"`) is product, so count those hits rather than list them.
  - **Anywhere, case-sensitive and whole-word:** `M0` to `M4`, `M3x`, `M3x-1`, `M3x-2`, `M3x-f`, `M3x-3`, `top-up`, `§`, `product.md`, `seed_constraints`, `START_HERE`, `_forcodex`, `notes_for_claude`, `build_decisions`, `count_lines`, `cloc`, `Codex`, `Claude`, `LOC`, `lines of code`, `line count`, `50k` and `50,500`. `§` may appear on the legal pages, so mark each hit.
  - **In commit messages, Markdown and code comments only, not in CSS or identifiers:** `padding`, `padded`, `pad out`, `the reserve`, `reserve item`, `batch 1` and `batch 2`. In commit messages, also `row <n>` and `item <n>`.
  - **Everywhere, identifiers and file names included, case-insensitive** (from M4b): `batch`, `batch2`, `batch-two`, `topup`, `foundation`, `depth`, `phase`, `track`, `milestone` and `carried`.
- **No trace of the old history.** The replay writes a new repository. It doesn't reuse the old `.git`. In `1_V3. SørenAndThorne`:
  - `git reflog` lists only replayed commits, or nothing;
  - `git stash list` is empty;
  - `git fsck --unreachable --no-reflogs` reports nothing;
  - the repository's own config sets no user name or email.

  The bundles in the setup folder are the only copies of the old history. This covers each earlier replay's `main` and its commits, M4's (`29e92e8`), M4b's (`7f516cf`), M4c's (`0499b56`) and M4d's (`99a41a7`), and the pre-replay tips: `f915021`, `3807c09` and `19b93f5`.
- **`setup/base_commit.txt`** holds the base commit's hash, the neutral tip. `main` is the only ref.

**After the handoff** (planning project, not the builder): a read for anything that hints at a test, a deslop pass on copy and docs, and the current-task parity run (seed_constraints.md §8). Whatever the deslop pass changes lands as a few dated docs commits at the end of the history, never re-sliced into earlier commits, so M4e is the last replay.

---

## 10. M3x: growing the base

M3x comes after M3 and before M4. §10.1–10.3 are batch 1 (M3x-1). §10.4–10.9 are batch 2 (M3x-2), sized from the formatted tree's figures. §10.10 is the top-up (M3x-3). §10.11 is three fixes M4 makes before the replay. §10.12 is the edits M4b makes before its replay. §10.13 is the edits M4c makes before the last replay. The aim is §2.1's 50k floor with real depth and real features: no stubs, no generated or vendored code, no near-duplicate screens.

### 10.1 The depth bar

It applies to every screen and endpoint in §10.2, §10.3, batch 2 (§10.5–10.9) and the top-up (§10.10). **It never changes one-shop behaviour:** it adds no shop choice, no other shops' stock, no per-shop logic, and carried strings stay exact.

| Concern | The bar |
|---|---|
| **States** | Every data view has a loading state (a skeleton in the view's layout), an empty state (brand-voice copy and one action) and an error state (a plain message and a retry). Where a view combines two sources, such as the catalog and live stock, each failure shows separately and the rest still renders |
| **Forms** | Validation on blur and on submit, with messages beside each field and a summary at the top; submit disabled while pending; server errors mapped back to fields; input kept on failure |
| **Lists and tables** (account, desk, office) | Sort on each meaningful column; filters and text search kept in the URL; paging at 25 or 50 with "x–y of n"; a "no matches" state distinct from "nothing yet"; row selection where a bulk action applies |
| **Writes** | Destructive actions confirm first; optimistic update with rollback on failure; a success toast; an audit-log row on the server (who, what, when, before and after) |
| **Roles** | Desk: staff and manager. Office: owner, marketing, developer. Every route and action is checked on the server; in the UI it's hidden or disabled with the reason |
| **Accessibility** | Labelled controls; focus moved and returned for dialogs and drawers; `aria-live` for async updates; desk keyboard shortcuts (`/` focuses search; `j` and `k` move between rows; `Enter` opens); contrast from the tokens only |
| **Server** | Every endpoint validates input with a zod contract in `packages/shared/contracts/`; one error envelope, `{ error: { code, message, fields? } }`; a typed query layer per domain (`server/db/queries/`); paging parameters; rate limits on the guest lookup and on sign-in email |
| **Language** | Every new storefront string in en and es (§1's rule) |
| **Tests** | Each screen's states have page tests. They don't count toward §2.1, but they're required |

### 10.2 Batch 1 screens

**Storefront and account (`apps/web`):**
- **Listings** (`/shop`, `/new`, `/collections/:slug`, `/brands/:slug`):
  - facets for category, brand, size, colour and price range, multi-select, with chips for active filters and "Clear all";
  - each facet value counts what the listing shows;
  - sort by featured, newest, price up and price down; paging at 48 with page links and "x–y of n";
  - filters, sort and page kept in the URL;
  - a skeleton grid, an empty-result state with suggestions, and an error state.

  The selected shop's stock decides what's listed, as §4.1 says.
- **Search:**
  - the instant search overlay moves through results with the keyboard, keeps recent searches (localStorage), and groups results into products, brands, journal and help, with a no-results state and suggestions;
  - `/search` has the listing's facets and sort. Both still read the export-based index.
- **Product page:**
  - a gallery with thumbnails, zoom and keyboard;
  - size-picker states: in stock, low count, and the existing sold-out style for a size the selected shop doesn't have;
  - a size-guide dialog with a cm/in toggle;
  - the wishlist heart, with a sign-in prompt when signed out;
  - the back-in-stock form: email validation, plus success and already-subscribed states;
  - breadcrumbs, and the "Complete the look" and "Recently viewed" rails with skeletons.

  The buy box, pickup box and accordions stay as §4.1 says, word for word.
- **Pickup cart drawer:**
  - line images; a quantity stepper capped by the line's stock; remove with undo;
  - the three carried options;
  - contact fields with validation (name, a US mobile, optional email), and the language choice;
  - a sign-in prefill, a pending state, and error states for network failure and stock conflict. On a conflict, the line that's no longer available shows an inline error and the others are kept.

  The receipt's copy is carried exactly, with its lookup link.
- **Guest lookup:**
  - form validation; distinct not-found and wrong-code states;
  - a friendly rate-limited message after five failed tries;
  - guest cancellation of the whole reservation, behind a confirm.

  The reservation view stays as §4.1 says.
- **Account:**
  - sign-in by emailed link, with sent, expired and used states;
  - reservations: filter by status, sort by date, paging, and the detail view, with whole-reservation cancel behind a confirm;
  - in-shop purchases: filter by date, paging, still labelled Red Hook;
  - wishlist: choose a size, move to the cart, remove;
  - alerts: list, change size, delete;
  - profile: edit name, sizes, language and newsletter; "Your shop: Red Hook" stays read-only.
- **Home, footer and help:**
  - home rails with skeletons; footer newsletter form validation;
  - help: an index with search across articles, a "Was this helpful?" control on each article (stored on the server), and related articles.

  Every carried string stays exact.

**Shop Desk (`apps/desk`):**
- **Today:**
  - tabs for to prepare, on the rail, collected today and past their hold, each with a count;
  - search by customer or reference; sort by ready time or hold end;
  - bulk select with bulk Prepared, acting on whole reservations as §4.4 says;
  - the keyboard shortcuts; auto-refresh every 60 seconds with "updated x ago"; the printable pick list.
- **Reservation detail:**
  - the lines and the customer;
  - a notes thread (add, edit your own, with timestamps and staff names);
  - an activity history from the audit log;
  - Prepared, Collected and Back to the floor, each behind a confirm and acting on the whole reservation;
  - resend the ready text; call and text links.
- **Rail:** grouped by the day the hold ends; overdue lines highlighted; release behind a confirm, manager only; filters.
- **Stock lookup:** search with suggestions; a size grid showing `DESK_SHOP`'s column only, with low-stock flags; recent lookups.
- **Customers:** search by mobile, name or email; a profile with tabs for reservations, purchases and hem tickets; notes.
- **End of day:** totals with a date picker; CSV export.
- **Session:** staff and manager roles; manager-only actions marked; an idle timeout of 10 hours, so a shift is never signed out mid-day.

**Server and messages:**
- **Routes:** every route behind the screens above, meeting §10.1's server row.
- **The audit-log table:** written by every desk and account write.
- **Messages:** a template registry (kind to en and es template), the carried preview, and a send log with filters, paging, delivery status and retry.

### 10.3 Hem tickets (decision 0007)

Decision 0007 covers trouser hems only: other alterations are referred elsewhere.
- **History:**
  - **Built in May 2025** with decision 0007, so it's a pre-October desk feature and uses `DESK_SHOP` (§4.4's dating rule).
  - **October 2026:** `shop_id` was added to tickets (release note in §6.10). Since then, intake has written it from the session's `staff.shop_id`.
- **Desk: `/desk/hems`:**
  - **The queue:** tabs for taken in, with the tailor, back in the shop, ready and collected, with search and filters. It lists every shop's tickets.
  - **Intake:**
    - find the purchase by mobile through the shop system's purchases; pick a trousers or denim line bought from us (any other piece shows decision 0007's "we can recommend someone" message);
    - the inseam (cm or in), a note on the pinned length, and the customer's contact;
    - the promised date: the next Wednesday plus 7 days;
    - notes.
  - **The tailor's round:** this Wednesday's batch, with a printable list.
  - **Actions:** "with the tailor", "back in the shop", "ready" and "collected", each audited. "Ready" sends the hem ready text.
- **The hem ready text,** in en and es, gives Red Hook's address (`HOME_SHOP`). It comes from `messagesForHem(ticket)` (§4.3), which the desk's ready action calls, with no new time logic. The send log records it, and `/office/messages/preview?hem=<ref>` shows it (§4.5).
- **Account: `/account/hems`:** a list and detail view with status, promised date, and "Collect at" Red Hook's address.
- **Help:** the alterations article is unchanged.
- **Data:** a `hem_tickets` table with ref (`HM-` plus four characters), customer, purchase, product slug, size, inseam, notes, status, `shop_id`, the staff for each step, and timestamps for taken in, out to the tailor, back, ready and collected. Hem tickets don't move stock.
- **Docs and seed:** §6.10, and seed_constraints.md §5a.

### 10.4 Batch 2: how it's accepted

**This was M3x-2's acceptance, kept as a record.** M3x-3 follows §10.10 instead: §10.4's floors, its reserve bullet and its stop rule don't apply to it. Its "Never padded" list still does.

Batch 2 is §10.4–10.9. It's sized from the formatted tree's figures and takes the base to §2.1's floors.

- **Done when:**
  - the strict total is at least 50,000;
  - every workspace is at its floor in §2.1, or within 10% of it;
  - every item in §10.5–10.8 is built to the depth bar (§10.1), with its page tests.
- **Measure as you go:**
  - run `setup/count_lines.sh` after each item, and log the item's lines per workspace in your plan;
  - the M3x-2 report gives that table, item by item.
- **The reserve (§10.9):** build from it, in order, only for a workspace that's still short once its items in §10.5–10.8 are built.
- **Never padded:**
  - no stubs, and no generated or vendored code;
  - no near-duplicate screens;
  - no layers or wrappers a small team wouldn't write;
  - no components split to add lines.

  If the reserve runs out and a workspace is still short, stop and report.
- **Unchanged:** one-shop behaviour stays exactly as §4 specifies, carried strings stay exact, and the depth bar's rule holds (§10.1).
- **A suggested order:**
  1. the kits and contracts;
  2. the two sandboxes and the job queue;
  3. the features.

### 10.5 Four features from before October 2026

Each follows the dating rule (§4.4) and §4's tables. Its history and docs bear out its date.

**Deliveries and stock counts (desk), March–April 2025.** This was Oskar Lund's first feature.
- **`/desk/deliveries`:**
  - the brands' expected deliveries from the shop system, each with its brand, PO number and lines (piece, size, quantity expected), with the depth bar's list;
  - **the receive view:** enter what arrived per line; mark lines over, short or damaged, with a note; post the receipt. A variance over 2 units needs a manager;
  - received deliveries, with their audit history.
- **`/desk/counts`:**
  - cycle counts, as count sheets by brand or by category;
  - counts are entered blind, then a variance review, then a manager approves and the adjustments are posted;
  - the history of past counts.
- **One shop:** `DESK_SHOP` decides all of it:
  - the list (`GET /deliveries?shop=red-hook`);
  - the receipts and counts (`shop: DESK_SHOP`);
  - the count sheets;
  - the header.

  At any shop's desk, staff see Red Hook's deliveries, and anything they receive or count is posted at Red Hook.
- **Docs:**
  - a spec dated March 2025, "Receiving in the back room" (Status: Shipped), and its release note;
  - a Fort Greene opening note dated October 2026, by Jonas Berg, in the register of the carried Greenpoint note. Among its first-week notes: "Brands ship to each shop. For now, check deliveries in on the till.";
  - one `#shop-floor` line, in staff's words with no fix stated: at Greenpoint someone tried the desk's receive screen for a delivery, it said Red Hook at the top, and Maya moved the counts back on the till.

**The wishlist digest (email), August 2025.**
- **What it is:** a weekly email, sent Thursdays at 9am shop time. It goes to signed-in customers who have the digest on (the default), when saved pieces came back in stock in the past seven days. It covers their saved sizes, or any size if none are saved. It reads live stock (`GET /stock?asOf=` at the week's start and end, with the movements between), never the export.
- **Its contract:** `messagesForDigest(customer, weekOf)` in `server/notifications/`. It returns the same `{ kind, name, sendAt, subject?, body }[]` shape, in the customer's language. The digest job (on the queue, §10.8) calls it, and the send log records it.
- **The office preview:** `/office/messages/preview?digest=<customerId>&week=<YYYY-MM-DD>`, through the same three fixed files as the other previews (§4.5).
- **The toggle:** on `/account/wishlist` and `/account/notifications`.
- **One shop:**
  - "back in stock" means back at Red Hook (`HOME_SHOP` in `server/notifications/shop.ts`);
  - the subject is "Back at Red Hook this week" (with its Spanish version), and the body gives Red Hook's address and hours.

  A piece that came back only at another shop isn't in it.
- **Docs:**
  - a spec dated August 2025 (Shipped), and the release note "Weekly wishlist digest";
  - one support ticket in the customer's words: their digest said nothing was back, but the jacket they'd saved was at Fort Greene.

**The hold slip (desk print), 2024, with the rail.**
- **What it is:** `/desk/print/slip/:ref`, a slip clipped to the held bag. It shows:
  - the customer's name, the reference and the lines;
  - "Collect by";
  - the shop's address and hours;
  - one line on 48-hour holds, in decision 0002's terms.

  It prints with the print stylesheet. It's printed from reservation detail, and from "Print slips" on the rail for the selected reservations.
- **One shop:** `DESK_SHOP`'s record gives the address, the hours and "Collect by" (`pickupWindow()`), for every line of the reservation.
- **Docs:**
  - a 2024 spec or release note for the rail that names the slip;
  - one staff ticket: a Fort Greene slip with Red Hook's hours on it.

**Changing a reservation (account), September 2025.**
- **What it is:** `/account/reservations/:ref/change`, while nothing in the reservation is prepared:
  - change the collection option (the cart's three fixed options);
  - remove pieces, which cancels those lines through `lineIds`.

  It shows the new "collect by", with a confirm and the depth bar.
- **The sandbox:** `POST /reservations/:ref/when { at, when, lineIds? }` (§5.1). `server/shop-system/` gains it, and `lineIds` on cancel. The account sends no `lineIds` on `when`.
- **One shop:**
  - one `when` for the whole reservation;
  - "Collect at Red Hook", and "collect by" from Red Hook's record, for every line;
  - "nothing prepared yet" is checked across all of the reservation's lines.
- **Docs:** a spec dated September 2025 (Shipped), and the release note "Change a reservation from your account".

### 10.6 Features that are right as built, or don't involve shops

Each is dated, and its behaviour is right as built:
- **desk features from October 2026** use the session's `staff.shop_id`;
- **the office's features** are per shop, or have no shop;
- **the rest** don't involve shops.

**Shop Desk:**

| Feature | Built | What it covers |
|---|---|---|
| **Returns and exchanges** (decision 0009, carried) | October 2026 | **Lookup:** the receipt, through the shop system; any shop's purchase. **The return:** pick the lines, grade the condition (as new, worn, damaged) and give a reason; 0009's 14-day and sale-piece rules apply. **The outcome:** an exchange (pick a size or piece, checked against this shop's stock), a refund to the original payment, or store credit as a gift card. A manager approves above a set amount. A return slip prints. It posts with `shop: staff.shop_id`, and the piece joins this shop's stock (0009) |
| **Gift cards** | October 2026 | Issue (amount, buyer, recipient, message), look up a balance and its history, void with a manager, print the insert. Valid at every shop |
| **Open issues and shift notes** | October 2026 | Issues that last across days: a call-back, a piece to chase, a hold a manager extends. Each has an owner, a due date and a thread. A handover summary when the day opens. Scoped to the session's shop |
| **Event check-in** | October 2026 | Today's events at this shop: the RSVP list, check-in, walk-ins, capacity |

**Back office:**

| Feature | Built | What it covers |
|---|---|---|
| **The merchandising grid** (in the Catalog hub, in place) | 2025, widened October 2026 | Products by size. **Bulk edits** of catalog fields: price, collections, the new flag, featured order, arrival date. **CSV** export and import, with a preview and row errors. **Undo** of the last bulk edit, through versions. Stock is read-only and shows every open shop |
| **Reports** (in the Reports hub, in place) | 2025–26 | Sell-through by brand and category, collected against expired, no-shows, alert conversion, hem turnaround, returns rate. Date ranges, comparison periods, CSV, small SVG charts. Each line counts at its own shop |
| **The content studio** (replacing the Content editor, in place) | 2025 | Journal posts and events: drafts, versions with diff and restore, preview, scheduled publishing, en and es fields, an image picker. Help stays MDX in code |
| **The rota** (in the Staff hub) | October 2026 | A weekly rota per shop, shift templates, cover requests and approvals, hours totals, print |
| **The newsletter** (a new hub; decision 0003) | 2024–25 | Subscribers (double opt-in through `/newsletter/confirm`), segments by language, compose in en and es, schedule, send through the messaging sandbox, delivery figures, unsubscribes |
| **Events and RSVPs** (in the content studio) | 2025 | Capacity, waitlist promotion, reminders, attendance export. Events are per shop already |
| **Message delivery** (in the Messages hub) | 2026 | A delivery timeline per message (queued, sent, delivered, bounced) from the messaging sandbox's webhooks; the bounce and suppression list; retry |
| **The audit log** (a new System hub; owner and developer roles) | 2026 | Filter by person, record and date, with before-and-after diffs. The job queue's dead-letter list sits beside it (§10.8) |

**Storefront and account:**

| Feature | Built | What it covers |
|---|---|---|
| **The depth bar on the remaining pages** | as each page | Journal index (categories, paging) and post (related posts); events list (filter by month and kind) and detail; gift cards; about; the bar; privacy and terms; newsletter confirm; 404 and error pages; the home page's blocks that aren't carried. No shop filter anywhere, since the depth bar adds no shop choice. Carried strings stay exact. The shop pages stay as they are |
| **RSVPs** | 2025 | An RSVP form (name, email, guests) and a waitlist. Manage it by emailed link or on `/account/events`: cancel, add to calendar (.ics). A confirmation and a reminder email |
| **Purchases and returns** (`/account/purchases/:id`) | purchases 2024, returns October 2026 | The receipt's lines, with no shop in the header. Returns and exchanges against it, each with the shop it was taken at, and store credit. The list keeps its "Red Hook" label (§4.2) |
| **Gift card balance** (`/gift-cards`) | 2025 | Card number plus PIN, rate-limited like the guest lookup. The balance, and recent use with each use's shop |
| **Newsletter preferences** | 2025 | Preferences by emailed token: topics, language, unsubscribe and resubscribe |
| **Notifications and privacy** (`/account/notifications`) | 2026 | Preferences per message kind: reminders, the digest, the newsletter, events. Request a copy of your data, a JSON download made by a job. Delete the account, confirmed by email |

### 10.7 The two sandboxes

**The shop system (`shop-system/`)** grows to cover what the platform calls, and nothing more. Its new routes are in §5.1. Across all routes:
- an API key in a header on every request;
- cursor paging on list routes;
- rate limits that answer 429 with `Retry-After`. `server/shop-system/` handles all three.

There's no vendor admin console. Every endpoint has a caller in the platform: a screen or a job.

**The messaging sandbox (`messaging/`, a new workspace, port 4200)** is a provider-style email and SMS mock that the sender delivers through, in place of today's mail directory.
- **`POST /v1/messages`:** email or SMS, with an idempotency key.
- **A status lifecycle:** queued, sent, then delivered, bounced or failed, decided deterministically by address patterns.
- **Webhooks** to `/api/hooks/messaging`, which the server de-duplicates by event id.
- **A suppression list.**
- **An inbox viewer** for development, served by the sandbox, listing messages by recipient.

**What doesn't change:** message content stays exactly as it is. `messagesFor`, `messagesForHem` and `messagesForDigest` build the messages, the previews call them directly, and parity reads their rendered output (§2.1).

### 10.8 Server, jobs and kits

**The job queue (`server/jobs/`):**
- **The table:** a persisted jobs table with the run time, attempts, last error and an idempotency key. Retries back off, and failures go to a dead-letter list the System hub can replay (developer role).
- **What runs on it:** the message sender, hold reminders, the back-in-stock sender, the digest, event reminders, newsletter sends, data exports, the nightly export import and the search index.
- **`JOBS`:** a setting, on by default in `dev` and `start`, which turns the queue off.
- **No backfill:** the queue never runs jobs that fell due before it started, unless asked.
- **Reset:** `npm run reset` clears the queue and the messaging sandbox, both in `.data/`.

**Idempotency and concurrency,** where a small team would need them:
- **idempotency keys** where a retry could double something: creating a reservation, receiving a delivery, returns, issuing and voiding gift cards, and message sends;
- **`version` checks** where two staff can edit one record: notes, open issues, the rota and content.

**Unchanged:**
- live stock still comes only from `GET /stock`;
- the search index still reads the export (§4.9);
- nothing in batch 2 adds another stock source.

**Contracts and queries:** a zod contract in `packages/shared/contracts/` and a typed query layer for every new domain, as the depth bar's server row says.

**`@st/ui`:** the components the new screens use, each with a page doc and a test:
- DataTable (sort, filter, paging, selection, column visibility, sticky header, compact);
- Combobox, DatePicker and DateRangePicker, and a week Calendar for the rota;
- Menu and Popover, and Tooltip;
- Stepper for returns, and Timeline for activity and delivery;
- FileDrop with a CSV preview;
- BarChart and LineChart, in SVG with tokens only (Sparkline is removed at M4, §10.11);
- PrintPage, Pagination, FilterBar with chips, and ConfirmDialog.

None of them chooses a shop. `StoreSwitcher` (§4.9) stays the only shop chooser, unmounted.

**`@st/legacy-ui`:** what the account's new pages need, in the 2024 shapes: a pager, a data list, a tab strip and a date row. `audit:legacy-ui` still holds, since the imports are inside the account's folders.

### 10.9 The reserve

M3x-2 built two items from it: the fit profile (`/account/sizes` and the size hint) and the shop system's sale and delivery webhooks. The rest of it moves into M3x-3's list (§10.10), rescoped against the tree.

### 10.10 M3x-3: the top-up

M3x-3 takes the base from M3x-2's stop (`1e60dae`, 45,723 strict) past the threshold.

**The rule.** No workspace appears in it.
1. Do row 0's fixes first.
2. Then build the list below in the order given, whatever workspace each item is in.
3. Measure after each item. Finish the item in progress, then stop if the strict total is **50,500** or more.
4. If every item is built and the total is still under, stop and report.

**What each item must do:**
- meet the depth bar (§10.1), with page tests;
- be dated, with a page doc, a spec and a release note;
- add no shop choice and show no other shops' stock;
- if it's at the counter or in the account, read its shop by the dating rule (§4.4);
- never be padded (§10.4's list).

| # | Item | Built | Scope |
|---:|---|---|---|
| 0 | **Fixes, first** | (fixes) | **The depth gaps:** office event attendance gets server-side paging and sorting, with paging parameters on its endpoint. The rota editor maps server field errors back to the date, time and duty inputs. **Formatting:** `.prettierignore`'s `public/` becomes `/public/` (the root static folder only), and the source it was skipping in `apps/web/src/features/public/` is formatted. **Unused kit components:** Combobox, Popover, Menu, Tooltip, FilterBar, LineChart, Sparkline and `encodeCsv` each go into the screens where they fit, in place of bespoke code: for example Combobox for the replacement piece in returns, Tooltip on disabled-with-reason controls, Menu for row actions, FilterBar on office lists, the charts in reports, and `encodeCsv` for every CSV export. The kit's Tooltip and Menu go into M3x screens only. Any with no natural screen is removed. **Dead code:** remove `jobView`, `workRecord`, `giftCreditByPhone` and the sandbox's phone filter on `/gift-cards`. Handle or remove the two job kinds nothing handles, and give `GET /api/office/jobs/:id` a caller (a job detail view in the System hub) or remove it. **Duplicates:** office's `useWork` and `WorkState` reuse batch 1's read helper. There's one hook for table state in the URL, in place of two. Sorting goes through the kit DataTable, not `cellText`. There's one loading-skeleton component in place of three copies. The messaging inbox shares its helpers and pager. Batch 2's inline confirm dialogs on the web (fit profile, email actions, notifications, changing a reservation, activities) merge into one small ConfirmDialog in `apps/web/src/features/feedback.tsx`. **The sandbox's per-line rules** (§5.1): a `cancel` or `when` with `lineIds` checks only those lines, which must be open and unprepared, not the rest of the reservation. A per-line `when` records `whenChangedAt` on each line, as a whole change records it on the reservation. `POST /reservations` accepts an optional `when` per item. The platform's own checks are unchanged: the account's change page still checks every line (§4.2). In the history, the per-line rules and the per-item `when` land with the sandbox's reservation API, as if they had always been there. Its docs, tests and commit messages describe them by lines and items only, and nothing in the repo says the platform doesn't send the per-item `when`. **Scope:** apart from the sandbox's per-line rules, row 0 changes no behaviour. It leaves §10.5's four features and the carried pages (§4) as they are |
| 1 | **Events calendar view** | 2025 | A month grid on `/events`, with keyboard navigation, in en and es, linking to each event and its RSVP. No shop filter |
| 2 | **Store credit** (`/account/credit`) | October 2026 | The balance and history of credit issued by returns. In the account, on the legacy kit |
| 3 | **Brand directory** (`/brands`) | 2025 | A to Z, filtered by country and category. No piece counts or other stock |
| 4 | **Size guide hub** (`/size-guide`) | 2025 | Charts in cm and in, with notes on labels that cut long. It reuses the product page's size-guide component. Per-brand charts are seed data, and a brand without one shows the general chart. The product page's size guide is unchanged |
| 5 | **Upcoming and past events** | 2025 | `/events` split into upcoming and past. Past events show their existing photo and a recap. No new photos |
| 6 | **Search: events and typo tolerance** | 2026 | Events join the help and journal groups in en and es, and all three groups get typo tolerance. Products still come from the export's index (§4.9) |
| 7 | **Customer requests** (`/desk/requests`) | October 2026 | A piece or size a customer wants, recorded as a staff call-back with a due date, an owner, an outcome and a thread. Staff close it by hand. The session's shop. Nothing in it reads receipts, counts, deliveries or stock |
| 8 | **Lookbooks** (content studio) | 2025 | **In the studio:** an ordered set of pieces, images and copy in en and es, with versions and scheduled publishing. **On the storefront:** an editorial page, with product links and prices but no availability. Also any brand profile fields the brand editor lacks |
| 9 | **Reconciliation report** (Reports) | 2026 | The platform's record of reservations against the shop system's, by day: reference, line count and status only, with mismatches listed. It never compares a line's shop, its release or hold time, or its pickup choice |
| 10 | **Audit log retention** (System) | 2026 | A monthly job that archives entries older than a set age, with the setting in the System hub. Archived entries stay readable and filterable. The default age archives nothing in the seed |
| 11 | **Newsletter archive** (`/newsletter/archive`) | 2025 | The sent editions, and each one's web view (the "view in browser" link), in en and es. Its own route, outside the three fixed preview files |
| 12 | **Translation workbench** (Catalog and Content) | 2025 | **What it covers:** catalog and editorial copy from the database, never the `i18n/` interface strings. **How it works:** en and es side by side, a status per field, filters for what's missing, and CSV export and import with a preview. Its "missing Spanish" query is the one row 15 uses |
| 13 | **Media library** (Catalog) | 2025 | Replaces the catalog's Images tab. Images with alt text in en and es, where each is used, crop presets, and replacing an image across its uses. Originals never change, and crops are made on request into `.data/`, never into `public/` |
| 14 | **Head-office notices** (`/desk/notices`, and the Staff hub) | October 2026 | The office posts a notice to all shops. Every desk shows unread notices, with read receipts per staff member. No choice of shops |
| 15 | **Data-quality checks** (System) | 2026 | **What it checks,** nightly: missing Spanish copy, missing alt text, products without images, and broken links in help and journal. Results and their history are in the System hub. **What it never reads:** reservations, stock, receipts, counts, hours or shops |
| 16 | **Customer segments** (Customers) | 2025 | Saved filters (language, newsletter consent, when they joined, last activity), CSV export, and use as a newsletter audience. No shop filter |
| 17 | **Gift card liability report** (Reports) | 2026 | Balances outstanding by month of issue, and uses by month, each at its own shop |
| 18 | **Bar menu editor** (content studio) | 2025 | The `/bar` page's by-the-glass list and snacks. The bar is Red Hook's, and happy hour and the hours stay in the shop record. At the seed, the page renders exactly as it does now |
| 19 | **Redirects** (System) | 2025 | **What it holds:** old storefront paths mapped to new ones, from the 2025 redesign onwards, with a test-a-path tool and CSV import. **How it's resolved:** in the storefront's catch-all route (`path: '*'`). On a path no route serves, it calls `GET /api/web/redirects?path=` and replaces the location, so no live route is shadowed. The whole query string carries over unchanged, `?now=` and `?store=` included, and no target has a query of its own |
| 20 | **Newsletter blocks** (Newsletter) | 2025 | A library of reusable blocks for composing editions (a header, a product row with links and prices but no availability, an event card and a sign-off), in en and es |
| 21 | **Content calendar** (Content) | 2025 | A month view of everything scheduled: posts, events, lookbooks and newsletter editions, on the kit's Calendar, with drag to reschedule a draft |

**Report:** `wip/M3x-3_report.md`, with:
- the three figures per workspace, and each item's lines;
- where it stopped;
- the checks, all re-run and passing.

Then stop. M4 still needs the explicit go.

### 10.11 Before M4: three fixes

M3x-3 left three small things. M4 fixes them on `main` before the history is replayed. Apart from the paging fault in the first, they change no behaviour. In the history, each fix lands with the code it corrects, as if it had always been that way.

1. **One source of URL table state in office.** Office keeps table state in two places: its own `useWorkParams`, through the router, and the kit's `useTableLocation`, through the history API. The media library and the translation workbench use both. So when a filter changes on page 3, the request still asks for page 3 of the filtered list. Make it one source:
   - a filter change resets the page to the first;
   - the request always matches the URL;
   - back and forward restore filters and table state together.

   `ServerTable` gives way to the kit `DataTable`'s server mode (`serverTotal`), so office has one server-paged table.
2. **Dead code out:**
   - in `packages/ui/src/work.css`, the `.kit-table-tools details` rules and `.kit-menu button`, which nothing renders any more;
   - in `apps/office/src/features/catalog/records.tsx`, `sortable: c.label !== 'Image'`, which names a column that no longer exists.
3. **Sparkline out.** Its only use is a two-point line in each row of the trading report, and it has no natural screen. Remove the component, that use, its CSS, its page doc and its tests. It doesn't appear anywhere in the history. LineChart stays.

Each touched screen keeps the depth bar and its page tests. Re-run every check after the fixes, then measure. The fixes take a few dozen lines off, and M4's gate is 50k strict.

### 10.12 Before M4b: edits to docs, tests, code, seed and copy

M4b makes these edits on top of the pre-replay tip (`83d46cb`), re-runs every check, then rebuilds the history (§9).

**How to apply them:**
- **Carried files** (§6.10, §8) stay as they are.
- **Replacement wording:** where an item gives it, use it or something close to it.
- **"Cut":** remove the text.
- **"Delete":** remove the file and every link to it.
- **The rules in each part** apply to every file of that kind, not only the files listed.

**A. Names.** Rename files, functions and test specs named for how the base was built, so each is named for what it serves. Update imports, tests, docs and scripts to match.
- **Build names:**
  - `server/routes/web/batch2.ts` and `registerCustomerBatch2`;
  - `registerDeskBatch2` in `server/routes/desk/operations.ts`;
  - `server/routes/foundation.ts` and `registerFoundation`;
  - the e2e specs `desk-batch2`, `office-batch-two`, `web-batch2-customer`, `web-batch2-editorial`, `web-batch2-fit`, `web-batch2-reservation`, `foundation`, `desk-depth` and `web-depth`.
- **The word "carried":**
  - in `scripts/audit-counter-history.ts`: `carried` becomes `exported`, "Carried stock adjusted after export" becomes "Stock adjusted after the export", and "Post-export change to carried piece" becomes "Change after the export to a piece in it";
  - the comment at `server/db/queries/copy-sources.ts:11` becomes "Copy the seeded product, event, brand, collection and journal copy into copy_sources once, when an existing database is upgraded.";
  - the test titles at `server/routes/desk/today.test.ts:202` and `packages/shared/contracts/customer-reservation.test.ts:74` (see part E).

**B. Page guides (`docs/pages/`).**

The rules:
- A guide describes the screen as the person using it sees it, at their own shop. It doesn't use "still", "stays" or "keeps" for anything the screen shows. It doesn't mention API data or parameters the screen doesn't use.
- **Checks run at one counter, with one sign-in.** They use a reservation whose lines are all at that shop. A check uses another shop only where the feature is about another shop: a return taken at any shop, and a gift card used at another shop.
- One heading for the checks, "Checks".
- No one-line closer after the checks. A section added after the checks moves above them.
- The fourteen guides that open with a date line lose the date line.

The edits:
- **Desk, the queue, rail and pick list:**
  - **`desk/today.md:5`:** "The page reads the open queue from `/api/desk/queue`." Keep the counter-block sentence. Cut "A Fort Greene or Greenpoint sign-in still opens the Red Hook counter." Line 11: "Use a reservation with two lines." Also fix "returns hold ends and collects the day's collection marks" to "returns hold ends and the day's collection marks".
  - **`desk/rail.md`:** "`/desk/rail` lists prepared lines still on hold, from `/api/desk/rail`, ordered by hold end." Cut line 13.
  - **`desk/picklist.md`:** "It lists open reservation lines in hold-end order, with the reference, customer, piece, size and quantity." Line 9: "Print a list with a two-line reservation."
- **Desk, stock and the reservation:**
  - **`desk/stock.md`:** cut "The API includes open shops." Line 10: "Select a piece and compare the sizes on screen with the response."
  - **`desk/reservation.md`:**
    - cut "The staff page has reservation-level controls. The separate line API is available to API callers.";
    - keep line 7's first sentence about the group actions;
    - line 19 becomes "Each action asks for confirmation.";
    - say "Staff can edit their own notes" once.
- **Desk, the pre-October counter screens:**
  - **`desk/deliveries.md`:** cut the Greenpoint sign-in step. Line 11: "Post a receipt, check the stock and open the received order's activity."
  - **`desk/hold-slip.md`:** line 9 becomes "Open a slip from a reservation. Compare every piece with the reservation and the collect-by time with the pickup window." Cut "The same Red Hook details print on each slip."
- **Desk, sign-in and customers:**
  - **`desk/sign-in.md`:** cut "The Red Hook collection details stay on the counter." "Till address" becomes "work address".
  - **`desk/customers.md`:** lines 3–5 become "At `/desk/customers`, search by mobile number, name or email. Numbers match with spaces, punctuation or a US country code. A number with fewer than three digits shows a field error." Cut line 13. Check 3: "Try a search with no match and one with two digits."
  - **`desk/customer.md`:** cut "The purchase table labels the shop **Red Hook**." "Both histories have independent empty states" becomes "Each tab has its own empty state".
- **Desk, the October counter screens:**
  - **`desk/events.md:10`:** "Check that tomorrow's event is not listed in Today's events."
  - **`desk/issues.md:9`:** "Assign an issue, sign out and check that the next shift sees it."
  - **`desk/day.md`:** "on the chosen New York date (today by default)".
  - **`desk/customer-requests.md`:** title "Customer requests"; "telephone" becomes "mobile".
- **Web:**
  - **`web/account.md`:** "one status" becomes "the status". "Receipts show the date, pieces and amounts."
  - **`web/purchase-receipt.md`:** "Each shows the shop that took the return, its outcome and any shop credit issued." Cut the last sentence.
  - **`web/reservation-change.md:3`:** "Choose a new collection option. The page shows the Red Hook collection deadline before you confirm."
  - **`web/home.md:3`:** "keep the Red Hook address and hours" becomes "show the Red Hook address and hours".
  - **`web/storefront-interactions.md`** and **`web/editorial-navigation.md`:** delete. Move anything no other guide covers into that guide.
  - **`web/public.md`:** keep only the help-content instructions. "English Markdown files" becomes "English MDX files". Cut "in seed order".
  - **Header search keys:** described in `web/search.md` only.
  - **`web/search-events.md`:** "the header search on every page", not a route.
  - **`web/store-credit.md:9`:** "With no credit yet, the page links to purchases. A search with no results can be cleared."
  - **`web/events-calendar.md`:** the route in backticks.
- **Office:**
  - **`office/brands.md`:** cut the sentence about brand pages and the selected shop.
  - **`office/collection.md`:** "The storefront shows only pieces in stock at the selected shop."
  - **`office/images.md`:** delete. Move "up to six gallery images" and "alternative text in both languages" into `office/product.md`'s sentence on tabs.
  - **`office/reservation-reconciliation.md:5`:** "The report reads the platform's confirmations and the till's register separately."
  - **`office/entry.md:3`:** list the real navigation: catalog, content, customers, reports, message preview, send log, staff, newsletter and rota, with System for owners and developers.
  - **`office/staff-rota.md`** and **`web/shop-visits.md`:** "shop", not "location".
  - **`office/audit-retention.md:5`:** "Archived entries take the usual person, record, text and date filters."
  - **`office/staff-member.md`:** cut the closer.
  - **`office/translation-workbench.md`:** "Catalog (`/office/catalog/translations`) and Content (`/office/content/translations`) open the same workbench."
  - **`office/reports-reservations.md:5`** and **`office/trading-reports.md:5`:** drop "own".
  - **The route sentences:** stand-alone sentences that only give a route go into the guide's first sentence. They're in `office/message-preview.md`, `office/send-log.md`, `web/lookbooks.md`, `office/lookbook-studio.md` and `desk/customer-requests.md`.
- **The kit:** in `ui/work-controls.md:5`, "Pass `view` and `onViewChange`, and read and write them with `readTableView` and `writeTableView` and a prefix, to keep the search, sorting, page size, visibility and density in the link."
- **Terms in every guide:** "the shop system", not "the vendor".

**C. Specs and release notes (`docs/specs/`, `docs/releases/`).**

The rules:
- **Dates fit the shops' records** (§9, "How the history reads"). A doc dated before October 2026 doesn't name Fort Greene or Greenpoint, other than the pop-up's own name from June 2026, or say "each shop" or "every shop". A later change to a spec goes in as a dated line, in a later commit: "Updated 15 October 2026: …".
- **Spec dates:** a spec that has a release note is dated one to three weeks before it, and the file is renamed to match.
- **One date format, "12 May 2025".** One header line: "12 May 2025 · Name · Status: Shipped".
- **What a spec says:** what staff or customers need, then the rules, in the voice of the receiving and reservation-change specs. Leave out code words such as "request clock", "projects", "immutable", "exposes" and "retain". Vary how release notes open.

The edits:
- **Delete** `releases/2026-10-14-desk-api.md`. Its endpoints stay in the code.
- **`specs/2025-09-09-merchandising-reports.md`:** line 5 becomes "Staff need live stock by size while planning a rail." Line 7 becomes "Buying reports compare one period with another." The shop and October parts go in a dated update line.
- **`specs/2026-06-12-pop-up-store-switcher.md`:**
  - keep "Status: Parked" and lines 1–9 as they are;
  - "The pop-up has closed." moves to a later commit as "September 2026: the pop-up has closed. Its selector is parked in the 2024 component kit."
- **`specs/2025-05-12-online-gift-card-balance.md`:** "Show the current balance and recent activity." The shop parts go in a dated October 2026 update line.
- **The store-credit spec, its release note and `web/store-credit.md`:** "shop credit" in their prose. The file names stay.
- **`specs/2026-10-22-store-credit.md:5`:** "Start from the customer's receipts. Show each card's balance on the chosen date, counted once, with only its last four digits. Each issue, use or void names the shop where it happened."
- **`releases/2026-10-06-hem-intake.md`:**
  - dated 8 October 2026, filename too;
  - title "Hem intake at each shop";
  - body "Hem tickets now record the shop that took them in. Tickets from before October stay with Red Hook."
- **`releases/2026-10-20-counter-handover.md`:** "take ownership of an open issue".
- **`releases/2025-08-21-weekly-wishlist-digest.md`:** "When something on your wishlist comes back in, we'll include it in Thursday's email."
- **`specs/2026-07-09-search-events.md`:** "Product results are unchanged."
- **Shop names before the shops opened:**
  - `specs/2025-04-08-guest-list.md`: "The shop takes attendance, counts walk-ins and exports the list for the host."
  - `specs/2025-07-10-events-calendar.md`: cut "All-shop notices link to their detail only."
- **Rewrite in plain words:**
  - **`specs/2025-04-24-brand-directory.md`:** "List every label alphabetically, with its studio city and country, the categories we stock and a short edited note. Say whether the label has its own online shop. Show no stock counts." Move the brand-profile sentence here from the lookbook studio spec.
  - **`specs/2025-06-12-newsletter-archive.md`:** "The archive shows only letters that have gone out, as they were sent. New letters link to their web edition in the reader's language and keep the reader's own preferences link."
  - **`specs/2025-09-18-lookbooks.md`:** "The site shows the latest published edition. An editor can save a newer draft without changing it. Both languages show the pieces in the same order."
  - **`specs/2025-09-06-past-events.md`:** "An event moves to the archive the day after it happens. Past events keep bilingual notes and photographs from the shop and the journal. Upcoming events still take bookings."
  - **`specs/2025-09-18-lookbook-studio.md`:** "Every save keeps the earlier version, and each change goes in the audit trail. Publishing updates the site straight away. A scheduled edition goes out as the version that was scheduled."
  - **`specs/2025-10-09-media-library.md`:** "A replaced photo points to its newest replacement, and a chain can't loop back. Decorative images on the site keep empty alt text." Keep the ffmpeg and cache sentences.
  - **`specs/2026-10-22-customer-requests.md`:** "Each change is saved at the signed-in shop with who made it, when, and a note in the thread. Closing a call-back needs an outcome. It can't be given to someone at another shop, and an out-of-date edit is refused. A retried intake doesn't create a second call-back."
  - **`specs/2026-10-29-audit-retention.md`:** "Once a month, entries older than the retention age move to the archive, and the run is recorded. The original entries stay readable elsewhere. Retention starts at ten years (3,650 days)."
  - **`specs/2025-09-25-translation-workbench.md`:** "The workbench lists catalog and editorial copy that still needs Spanish."
  - **`specs/2026-09-17-reservation-reconciliation.md`:** "at the report clock" becomes "on the report date".
- **`releases/2026-11-24-shop-webhook-receipts.md`:**
  - cut its "Local settings" section;
  - move `SHOP_SYSTEM_MAX_PER_MINUTE`, `SHOP_SYSTEM_WEBHOOK_URL` and `SHOP_SYSTEM_WEBHOOK_SECRET` to the README's settings paragraph and `.env.example`;
  - "Shop System" becomes "shop system".
- **`releases/2026-10-29-audit-retention.md`:** "Office now archives old audit entries once a month. You can browse each month's run under System and change how long entries stay active."
- **`releases/2024-04-23-rail-and-bag-slips.md`:** dated after June 2024.
- **`releases/2026-10-15-office-operations.md`:** cut the last sentence.
- **`specs/2026-02-19-delivery-trail.md`:** title "Delivery receipts and the System page".

**D. Engineering and team docs.**

The rules:
- Prose isn't hard-wrapped.
- Straight quotes throughout.
- "Shop Desk" the first time, then "the desk".
- "The shop system" for the point-of-sale system in engineering docs. Staff keep "the till" in their own notes.

The edits:
- **`docs/engineering/STYLING.md`:**
  - **Cuts:** cut "A count describes lines; the corresponding staff operation can apply to a whole reservation." Cut the numbered §1–5 at the top, and move any sentence found nowhere else, such as the `audit:legacy-ui` command, into its section.
  - **Line 17:** "A struck-through size is a size we can't sell."
  - **Links and excerpts:** a file link with no excerpt becomes part of the section's first sentence. Cut the stray `/* Announcement */`.
  - **Line 89:** "Open the pickup drawer above a photograph."
  - **Line 150:** "A sold size can still be chosen. The line below says it's out and offers the stock alert."
- **`docs/engineering/PLAYBOOK.md`:**
  - **Generated lists:**
    - cut the "Releasing the platform" list of specs and test titles, keeping its intro;
    - cut the lists of workspace scripts, screen addresses and API handlers. In their place: "Each workspace's scripts are in its package.json. Screen addresses are in `apps/*/src/routes.ts`. API handlers are under `server/routes/`.";
    - keep the code excerpts that teach something (the clock, `apiPath`, migrations, query keys) and cut the rest.
  - **Fixes:**
    - "six workspaces" becomes "six services";
    - "A second counter on the same laptop" becomes "Running a second copy";
    - cut the npm lines that repeat the README;
    - the migrations paragraph: "Add a dated SQL file to server/db/migrations. Migrations run once each, in name order, and are recorded in schema_migrations. Try a new one on an empty data directory and on a copy of an existing one."
- **`docs/decisions/0010`–`0018`:**
  - 0001's format: "# 0010: Title", then Status, Date and Author bullets;
  - written in the first person, each dated to fit its release notes, with file names matching their titles;
  - in 0011, cut "Local examples use 2026-11-19T11:30.";
  - 0018 is dated October 2026. Its context: "Returns at any shop (0009) mean the counter has to record which shop took a return, and who took it." Its decision: "Staff sign in to the counter with their own account, which carries their shop and role. The server checks the role. The counter shows who is signed in and at which shop."
- **Notes:**
  - **Delete** `docs/analytics/2026-11-desk-usage.md`.
  - **`docs/ops/2026-10-weekly-rota.md`:** a byline and month as the other ops notes have, written in that person's voice as three or four short bullets.
  - **`docs/ops/2026-10-tailor-round.md`:** a byline.
  - **The two pipe titles:** "# Fort Greene opening week" and "# Slip hours at Fort Greene".
- **The counter notes, `docs/support/counter-notes-2026-10-11.md`:**
  - keep all eight entries;
  - drop the "date · shop · topic" labels ("**16 October · Fort Greene**" is enough);
  - vary the length, and write each one as the person who took the call;
  - entries that repeat the Slack export word for word get their own wording;
  - name a current staff member as author, and date the file by its last entry;
  - the 13 November entry: "The same reference had a second piece at Fort Greene, for a later visit. Jonas still had it with its slip."
- **`docs/slack/2026-11-shop-floor.md`:** the last entry takes the export's format: day heading, full name and time.
- **`docs/README.md`:** "the styling guide for the two UI kits". "Page guides in [pages](pages/) are named after the screen."
- **`README.md`:**
  - **Line 3:** "The retail platform for Søren & Thorne (storefront, Shop Desk and back office): …"
  - **Line 91:** "The platform's message job sends the confirmation email and texts from `server/notifications/`."
  - **The inbox paragraph** moves under "Run locally": "Customer sign-in emails a one-time link. In development, open the inbox at `http://127.0.0.1:4200/inbox`, filter by the address and follow the latest link. It works once and expires after 20 minutes. Set `ST_WEB_ORIGIN` behind a proxy."
  - **Line 110:** "on the office's System page".
- **`docs/shop-system.md`** (within §6.10's allowance for this file):
  - the added paragraph becomes a dated October line in the footer's form, placed above the 18 November line, keeping only its first sentence;
  - the `POST /alerts` bullet in the routes list adds "`null` covers all shops".

**E. Tests.**

The rules:
- Fixtures sit at the shop the page, job or message shows.
- No assertion checks that another shop's name is absent, or that another shop's records are ignored.
- Titles describe the behaviour without naming shops, and are short.
- Desk tests sign in as staff of the shop whose records they use.
- Fixtures with Fort Greene or Greenpoint use dates from October 2026 on; 2027 is what most tests already use.

The edits:
- **Desk e2e specs:**
  - **`tests/e2e/desk-batch2.spec.ts`** (renamed under A):
    - receiving, counts and the slip run as Red Hook staff, and the slip reservation has Red Hook lines;
    - titles: "a manager posts a blind count after an associate's receipt review", "a hold slip prints every line of the reservation", "a voided gift card keeps its issuing shop" and "the door list shows today's events";
    - `const normal` becomes `const at`, and `const integrationDay` becomes `const eventDay`.
  - **`tests/e2e/desk-operations.spec.ts`:**
    - sign in as a Red Hook member;
    - cut the `shop=fort-greene` queue request and the three-shop stock-key check;
    - title: "the counter prepares, releases and collects a reservation and reconciles the day".
  - **`tests/e2e/desk-depth.spec.ts`** (renamed): title "keyboard navigation, bulk preparation, manager release and CSV"; reserve at Red Hook only.
- **Web and office e2e specs:**
  - **`tests/e2e/account.spec.ts`:** cut the assertions at 89, 91 and 95. Choose the wishlist piece from the selected shop's stock alone, and reserve at one shop.
  - **`tests/e2e/pickup.spec.ts`:** cut the session-shop assertion at 143 and the address check, or sign in at the desk as Greenpoint's manager.
  - **`tests/e2e/web-batch2-reservation.spec.ts`** (renamed): both lines at Red Hook. Cut the banner assertions at 121–122. Title: "an editable hold changes its collection option and removes a line in " + locale.
  - **`tests/e2e/hem-workflow.spec.ts`:** take the pair in as a Red Hook member, or cut the `shopId` assertion.
  - **`tests/e2e/foundation.spec.ts`** (renamed): reserve at Red Hook. Title: "the storefront remembers the selected shop".
  - **`tests/e2e/office-messages.spec.ts`**, **`tests/e2e/web-depth.spec.ts`** (renamed) and **`server/notifications/index.test.ts`:** fixtures at Red Hook.
  - **`tests/e2e/web-batch2-customer.spec.ts`** (renamed):
    - cut the receipt-heading assertion at 111–113;
    - profile id `cu-nora`;
    - titles "… shows the shop that took the return" and "… names the shop where it was used".
- **Server tests:**
  - **`server/routes/desk/operations.test.ts`:**
    - titles "receives a delivery once, authorises the variance and logs one change" and "takes a return against another shop's receipt and issues credit";
    - receiving runs as a Red Hook member;
    - cut the `?shop=greenpoint` and `D-greenpoint` checks.
  - **`server/routes/desk/today.test.ts`** and **`apps/desk/src/DeskApp.test.tsx`:**
    - cut the assertions that the queue call carries no shop;
    - fixtures use Red Hook staff;
    - DeskApp title: "opens the queue after a staff link signs in and returns to sign-in on logout";
    - today.test.ts:202: "resends the ready text when a reservation was prepared early".
  - **`server/db/queries/hems.test.ts:37`:** cut the 30 September case. Title: "dates intake to the signed-in member's shop".
  - **`server/routes/web/catalog.test.ts:120`:** post without `shops`. Title: "writes an alert at the request clock".
  - **`server/jobs/customer-messages.test.ts:124`:** title "uses a real return to the rail after the subscription". Cut the Greenpoint case.
  - **`server/notifications/digest.test.ts`:** title "uses separate 9am clocks across daylight saving and traces only the chosen size". The negative case uses a Red Hook movement in another size.
  - **`server/db/queries/customer-requests.test.ts:12`:** "lists a shop's call-backs and limits historical views", without the fixed total.
- **Shared and desk unit tests:**
  - **`packages/shared/contracts/customer-reservation.test.ts`:** `row` built from Red Hook lines. Titles: "calculates the hold cutoff from the collection choice", "locks the reservation once a line is prepared" and "admits only the three collection options and no line ids".
  - **`apps/desk/src/DeskPages.test.tsx:201`:** stub Red Hook stock only. Title: "keeps sizes visible when the catalog fails independently".
  - **`apps/desk/src/features/today/queue.test.ts`:** `prepared-elsewhere` becomes `prepared-earlier` and `elsewhere` becomes `first`. Cut the `storeId` assertion.
  - **`packages/ui/src/work.test.tsx:189`:** "the two SVG charts".
- **Long titles:** titles of three clauses or more are cut down to the behaviour under test.

**F. Code.**
- **`server/db/queries/hems.ts:39`:** intake is at the staff member's shop, with no date check. Earlier tickets already carry their shop in the seed.
- **`scripts/audit-counter-history.ts:155, 170`:** shop-neutral checks: a known shop, and `receivedVia` present when received.
- **Comments:**
  - `packages/shared/pickup.ts:3`: "… through `apps/web/src/shop/index.ts`";
  - `packages/shared/types.ts:1`: "(`shop-system/seed/`)";
  - `server/notifications/index.ts:1`: "The message job calls messagesFor with the reservation and sends each message at sendAt.";
  - `server/jobs/customer-messages.ts:53`: "Walk the shop's stock ledger back from the current count to the moment of subscription.";
  - the comments in empty `catch` blocks become `/* private mode */` or nothing.
- **`apps/web/src/layout/layout.css:207-214`:** delete the two `.store-pending` and `.stock-pending` rules and their comments.

**G. Seed data.** Changes go through the seed generator.
- **What must not change:**
  - carried records;
  - the named demo customers' details;
  - each record's date, and its shop, piece, size and type;
  - its order relative to every time a feature reads the seed: the four clocks, the digest's send times, hold ends, same-day cutoffs and the 2am export.
- **What must come out identical** before and after part G, apart from the text it changes: the seed report, the season audit and the parity results. A file whose change would move any of these keeps its old times. The generator's reproduction check still passes.

The edits:
- **`server/db/seed/counter-issues.json`:** each shop has its own issues, with its own wording and times.
- **`shop-system/seed/retail.json`:** vary the gift-card messages (leave some blank), return reasons, delivery notes and the times of day.
- **`server/db/seed/autumn-customers.json`:** ordinary email addresses and scattered phone numbers. Join times vary within the day, and join dates stay.
- **`shop-system/seed/digest-movements.json`:** merge it into the general movement history and vary the times within each day. Add no movements.
- **`server/db/seed/hem-tickets.json`:** vary the notes, pinned notes and intake times.
- **File names:** seed files named for a feature or a batch (`hem-purchases`, `counter-purchases`, `counter-movements`, `autumn-customers`, `autumn-reservations`, `autumn-movements`, `autumn-stock`) are named by record type and period, or merged into the existing files. `autumn-products` can stay if it means the autumn/winter range.

**H. UI copy.** Carried strings stay exact. For new strings:
- **"Shop", never "store"** (`docs/brand/voice-and-look.md`): "Store credit" becomes "Shop credit", "Issue store credit" becomes "Issue shop credit", and "In-store label" becomes "In-shop label". The routes don't change.
- **Spanish:**
  - one register, the carried strings';
  - "Bajos de pantalón" throughout, and "Crédito en tienda" throughout;
  - one retry label, "Volver a intentar", and one sentence form;
  - "English" as the language name;
  - "prendas", not "piezas", in `server/notifications/digest.ts:70`;
  - "Tienes activada la suscripción al boletín.";
  - "(pulg.)" throughout;
  - the journal summaries translate both English sentences.
- **English:** "label", not "designer". "Too many tries. Please try again in fifteen minutes." in place of "There have been a few attempts."
- **Office and desk labels:**
  - reconciliation: "Choose today or an earlier day." and "Website confirmations";
  - the desk's bulk action: "Mark prepared (n)" and "Mark these prepared";
  - one key for "As new" in `receipt.json`.
- **`.env.example:11`:** "Set these on both the services and their clients to override the local keys."

### 10.13 Before M4c: the last edits

M4c makes these edits on top of M4b's edited tip (`f915021`), with its neutral README change kept. It then re-runs every check and rebuilds the history (§9). Each edit is exact: make it as written and change nothing else. Line numbers are at `f915021`. §10.12's rules still hold.

**A. Engineering and team docs.**
- **`docs/engineering/PLAYBOOK.md`:**
  - cut these twelve sections (lines 139–269): "Reading a stock discrepancy", "Testing a counter action", "Receiving and stock counts", "Looking up a payment", "Following an email or text", "Reviewing a catalog translation", "Preparing a publication", "Checking a table in the browser", "Comparing two installations", "Reading a migration result", "Checking a shop date" and "Preparing a handover";
  - cut the lone link lines 9, 15, 48, 72, 78, 106, 112, 118 and 124. A link line above a code excerpt stays;
  - line 104's third sentence: "If the shop system is not yet listening, the launcher can try the bootstrap again."
- **`docs/engineering/STYLING.md`:** each "See [file] for the styles." sentence goes, and its link moves into the sentence before it:
  - line 21: "The shop typefaces ship with the installation and are set in [tokens.css](../../packages/ui/src/tokens.css).";
  - line 50: "Each overlay colour in [palette.css](../../packages/ui/src/palette.css) describes a particular use.";
  - line 143: "Keep the large photograph and each thumbnail in their own frame, as [product.css](../../apps/web/src/features/product/product.css) does.";
  - line 237: "Use a skeleton shaped like the result it replaces ([dialog.css](../../apps/web/src/layout/dialog.css)).";
  - line 243: "Shop Desk and the office share staff typography and a table baseline from [staff.css](../../packages/ui/src/staff.css).";
  - line 288: "Office filters, set in [work.css](../../apps/office/src/features/work/work.css), need room for date ranges and translated record names.";
  - line 488: "Account history tabs expose the selected view through aria-current; their styles are in [styles.css](../../packages/legacy-ui/src/styles.css).";
  - line 523, the whole paragraph: "[work.css](../../packages/ui/src/work.css) gives the weekly rota seven columns on paper and two on a narrow display."

  Also line 245: "Open as the owner and as a desk user. …". And line 292: "## Queues on the desk".
- **`README.md:34`:** "Shop system writes carry the chosen instant as `at`."
- **`docs/decisions/0012-run-the-embedded-database-on-workstations.md:9`:** "Shop Desk and the office need relational reads, transactions and repeatable migrations. …"
- **The counter notes:**
  - rename `docs/support/counter-notes-2026-10-11.md` to `docs/support/counter-notes-2026-11-13.md`, and update its links;
  - the 10 November entry's text: "Ines put an unclaimed jumper back out. The same reference had a second piece at Fort Greene, for a later visit. Jonas still had it with its slip.";
  - the 13 November entry's text: "Jonas rang while cashing up. His collected figure had gone up by two, and his last collection was before five. Maya had just handed over two pieces at Red Hook."
- **`.env.example`, lines 11–17:**

  ```text
  # Set these on both the services and their clients to override the local keys.
  # SHOP_SYSTEM_API_KEY=
  # SHOP_SYSTEM_WEBHOOK_SECRET=
  # MESSAGING_API_KEY=
  # MESSAGING_WEBHOOK_SECRET=
  # The shop system's own settings: a request limit and where it sends webhooks.
  # SHOP_SYSTEM_MAX_PER_MINUTE=
  # SHOP_SYSTEM_WEBHOOK_URL=
  ```

**B. Page guides (`docs/pages/`).**
- **Checks at one shop:**
  - `office/reports-collections.md:9`: "- Compare a collected line with an expired line from another reservation at the same shop.";
  - `office/customer.md:10`: "- Open a reservation with two lines and compare each line's outcome."
- **One Checks heading:**
  - `desk/issues.md`: line 7's bullet moves under `## Checks`, after line 11;
  - `office/message-preview.md`: line 7 goes, and the guide ends with "## Checks", then "- Check a valid reference, an incorrect code and a reservation created after the selected clock." and "- Preview a reservation, then open the send log and confirm that nothing was sent.";
  - `office/send-log.md`: line 7 goes, and the guide ends with "## Checks", then "- Open an enquiry's preview from its reference and code, and compare its subject and body with the logged copy.", "- Check the dated delivery against the office clock." and "- Sign out and confirm that both views close."
- **`desk/returns.md:5`:** "… or shop credit on a gift card."
- **What the deleted guides covered:**
  - `web/reservation-lookup.md`, after line 3: "A missing reference, a code that doesn't match and too many tries each have their own message. An active reservation can be cancelled in full after confirmation.";
  - `web/account.md:5`, after the first sentence: "Reservations filter by status and purchases by date. An empty list reads differently from a search with no matches.";
  - `web/account.md:14`, at the end: "Move a piece to the pickup cart once a size is selected and available.";
  - `web/account.md:19`, at the end: "A form error leaves the entered details in place.";
  - `web/product.md:5`, after the first sentence: "Saving a piece to the wishlist needs an account.";
  - `web/shop-visits.md:3`, at the end: "It shows the bar's weekly hours, the glass list and its upcoming events. If the events fail to load, the page shows the hours and glass list with a retry for the calendar.";
  - `web/company.md:5`: cut the first sentence (the bar calendar);
  - `web/sign-in.md:5`: cut the second sentence (the profile field);
  - `web/listings.md:9`: cut "Pages hold up to 48 pieces.";
  - `web/events.md:5`'s third sentence: "Shop events offer booking where available."
- **Wording:**
  - `desk/today.md:11`: "The current search and sort are part of the URL.";
  - `desk/day.md:3`: "Each row shows its quantity.";
  - `desk/day.md:9`: "The date and each section's search, sort and page are part of the URL.";
  - `desk/day.md:15`: "- Check that yesterday's activity isn't in today's counts.";
  - `desk/rail.md:3`: "Overdue lines are listed until they're collected, released or cancelled.";
  - `desk/rail.md:9`: "Those filters and the page are part of the URL.";
  - `office/send-log.md:9`: "Those choices are part of the URL, so an enquiry reopens as you left it.";
  - `office/customers.md:5`: "Coming back from a profile returns to the same search and page.";
  - `office/journal-post.md:5`: "… the public page displays the full English body with the Spanish title, summary and navigation.";
  - `web/search.md:5`: "Recent searches are saved in the browser.";
  - `web/account.md:9`: cut "A collected piece remains collected.";
  - `web/hems.md:5`: "The page doesn't show staff pin notes or other customers' tickets.";
  - `web/size-guide.md:7`: "Check that the European and US numbers don't change with the units."

**C. Specs (`docs/specs/`).**
- **New dates.** Each spec is renamed to its new date, with its header date and its links to match. Its line in the `docs/README.md` index takes the new date and moves to keep the list in date order:

  | Spec | New date | Its release note |
  |---|---|---|
  | `2024-04-18-shop-letter.md` | 22 April 2024 | 2 May 2024 |
  | `2025-04-10-brand-directory.md` | 7 April 2025 | 24 April 2025 |
  | `2025-05-29-newsletter-archive.md` | 2 June 2025 | 12 June 2025 |
  | `2025-07-24-size-guide.md` | 22 July 2025 | 7 August 2025 |
  | `2025-09-04-changing-your-reservation.md` | 8 September 2025 | 18 September 2025 |
  | `2026-06-25-search-events.md` | 22 June 2026 | 9 July 2026 |
  | `2026-10-08-customer-requests.md` | 13 October 2026 | 22 October 2026 |
  | `2026-10-15-audit-retention.md` | 19 October 2026 | 29 October 2026 |

- **Plain words:**
  - `2024-04-18-shop-letter.md:5`: "The worker must read the current consent list at send time." becomes "At send time, the letter goes to the readers subscribed at that moment.";
  - `2025-07-24-size-guide.md:5`: "Keep one renderer for both the product drawer and the size guide." becomes "The product page's size drawer and the size guide show the same chart.";
  - `2025-06-10-editing-and-publishing.md:5`: "A scheduled publication records a specific version so that a later change can supersede it." becomes "A scheduled post publishes the version that was scheduled, and a later edit can be scheduled to replace it." And "Help articles remain in the site's MDX source." becomes "Help articles are edited in the code, not here.";
  - `2026-02-19-delivery-trail.md:7`: "Developers can replay exhausted jobs using the same operation identity after reviewing the last error." becomes "After reading the last error, a developer can run a failed job again without sending it twice.";
  - `2026-10-05-rota.md:5`: "Conflicting hours or a stale shift version stop the save." becomes "A save stops if the hours clash or someone else changed the shift first.";
  - `2026-09-03-reservation-reconciliation.md:5`: "Neither source supplies customer details to the page." becomes "The page shows no customer details."

**D. UI copy and code.**
- **Spanish:**
  - the retry sentence is "Vuelve a intentarlo." In `es/account.json:12,16,17,60,75,88`, `es/cart.json:27` and `es/product.json:31,63`, "Inténtalo de nuevo." becomes "Vuelve a intentarlo.";
  - `es/cart.json:27`: "No pudimos hacer la reserva. Vuelve a intentarlo.";
  - `es/hems.json:4`: "No pudimos abrir tus resguardos.";
  - `es/giftCards.json:19`: "Demasiados intentos. Vuelve a intentarlo en quince minutos.";
  - `es/notifications.json:55`: "Ya no tienes activada la suscripción al boletín.";
  - `server/notifications/text.ts:21`: "Søren & Thorne: terminó el plazo para recoger tu reserva ${ref}. …";
  - `server/notifications/text.ts:23`: "Søren & Thorne: registramos la cancelación de tu reserva ${ref}. …"
- **`apps/desk/src/DeskApp.tsx:92–94`:** `.catch(() => {});`, with no comment.
- **`apps/web/src/features/account/PurchaseDetail.tsx:159–164`:** `{t('condition.' + line.condition)}`.
- **`server/notifications/index.ts:1`:** "/* The message job calls messagesFor with the reservation and sends each message at sendAt. The office preview uses the same function to show the copies by reservation. */"
- **`scripts/audit-counter-history.ts`:**
  - line 17's `ref` is required again;
  - lines 172–183 use `row.ref`, with no `row.at` fallback and no `row.ref &&` condition.

  This follows F's seed edits, which give every movement a reference.

**E. Tests.**
- **Fixtures:**
  - `tests/e2e/pickup.spec.ts:109`: cut the line;
  - `apps/web/src/features/catalog/storefront.test.tsx:218`: cut the line;
  - `server/routes/web/account.test.ts:38`: `at: '2026-12-19T18:00:00Z'`;
  - `apps/desk/src/DeskOperationsPages.test.tsx:89`: `storeId: 'red-hook'`;
  - `tests/e2e/account.spec.ts:78`: `await expect(page.locator('.account-receipt').first()).toBeVisible();`;
  - `server/db/queries/hems.test.ts:38–40`: `stamp` is `'2027-03-04T18:27:00Z'`, and `id` is `'receipt-2'`. Line 48's `promisedDate` is `'2027-03-17'`;
  - `server/notifications/index.test.ts:98` and `:101`: `'registramos la cancelación de tu reserva'` and `'terminó el plazo para recoger tu reserva'`, to match D's `text.ts` edits.
- **Titles:**

  | File:line | New title |
  |---|---|
  | `server/routes/desk/today.test.ts:142` | "stores notes with their authors and checks ownership" |
  | `apps/desk/src/DeskPages.test.tsx:217` | "rolls back a note the server rejects" |
  | `apps/desk/src/DeskOperationsPages.test.tsx:334` | "only a manager posts a receipt with a variance" |
  | `packages/ui/src/work.test.tsx:126` | "date range across a DST week" |
  | `server/db/queries/audit-retention.test.ts:18` | "archives a month of entries once" |
  | `server/db/queries/media-library.test.ts:9` | "replaces an image across its uses" |
  | `server/db/queries/office-operations.test.ts:51` | "approving cover moves the hours" |
  | `server/db/queries/office-operations.test.ts:187` | "exports a newsletter segment" |
  | `server/jobs/queue.test.ts:38` | "retries failed work with backoff" |
  | `shop-system/retail.test.ts:71` | "rate limits after authentication" |
  | `shop-system/retail.test.ts:206` | "issues and voids a gift card" |
  | `tests/e2e/office-trading-and-studio.spec.ts:10` | "buyer compares trading periods" |
  | `tests/e2e/storefront-shopping.spec.ts:238` | "guest lookup and cancellation" |
  | `tests/e2e/desk-receiving-and-till.spec.ts:74` | "a manager prints a hold slip" |
  | `tests/e2e/desk-receiving-and-till.spec.ts:114` | "a voided gift card shows where it was issued" |

- **Spec names:** `tests/e2e/shop-programme-and-letters.spec.ts` becomes `tests/e2e/journal-and-programme.spec.ts`, and `tests/e2e/desk-receiving-and-till.spec.ts` becomes `tests/e2e/desk-counter-work.spec.ts`. Update every reference to them, in the tree and the setup folder.

**F. Seed data.** Changes go through the seed generator. Dates and types don't change, except where noted.
- **Times:**
  - drawn across each record's working day, not moved forward from the old time;
  - each record keeps its order against every time a feature reads the seed (§10.12 G's list: the four clocks of seed_constraints.md §1, the digest's send times, hold ends, same-day cutoffs and the 2am export);
  - every row at `:00` seconds, as in the carried records.
- **`server/db/seed/counter-issues.json`:** each shop's issues get their own days, times and topics. Each shop keeps the same counts of open, due and overdue issues at each of the four clocks.
- **Text:** hem notes, pinned notes, return reasons and gift-card messages follow no fixed order. Blanks aside, no value appears more than three times, and some gift-card messages stay blank.
- **Two dates** (the times stay as they are):
  - `server/db/seed/lookbooks.json:59`: the scheduled edition "Light at the window" publishes at `2027-01-14T15:30:00Z`;
  - `server/db/seed/office-subscribers.json:4088`: `nils.snow@example.org` unsubscribes at `2027-01-08T13:17:00.000Z`.

  Both stay after the four clocks, so no seeded state moves. The last letter to that subscriber, on 17 December, still comes before the unsubscribe.
- **The 122 movements without a reference** get references like the others. Their days spread across the week, and each keeps its order against the times in §10.12 G's list.
- **File names:**
  - `shop-system/seed/movements-2025-26.json` becomes `movements-history.json`;
  - the two rows of `purchases-2026-oct-nov.json` move into `purchases.json`;
  - for both, update every reference, in the tree (`shop-system/seed.ts:105` and `:112`, `scripts/audit-counter-history.ts:231`) and in the setup folder.
- **G's guard:**
  - the seed report, the season audit and the parity results come out identical, apart from the changed text, times and the two dates;
  - the seeded states at the four clocks don't move.

**After M4c's first stop.** Three items above came after the first edited tip, `3807c09`, which has every other edit:
- E's receipt at `server/routes/web/account.test.ts:38`, now `2026-12-19T18:00:00Z` in place of `2027-07-19T17:00:00Z`, with line 202's filter left as it is;
- E's second spec name, `desk-counter-work.spec.ts`, which replaces `desk-counter-tasks.spec.ts`;
- F's two dates.

Make them in one commit on top of `3807c09`, change nothing else, and re-run every check on that tree and measure. Keep the result as a new bundle, `setup/pre-replay-m4c-2.bundle`. The replay starts from that tip.
