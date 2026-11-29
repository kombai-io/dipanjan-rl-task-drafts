# Søren & Thorne

The retail platform for Søren & Thorne (storefront, Shop Desk and back office): independent womenswear, mostly from Nordic labels, in three Brooklyn shops (Red Hook, Fort Greene and Greenpoint), with a natural wine bar at the back of the Red Hook shop. There is no shipping: customers reserve pieces online and collect them in the shop.

## Run locally

Use Node 22.12 or later in the Node 22 series. From the repository root:

```sh
npm ci
npm run dev
```

To serve the built apps, run `npm run build` and then `npm start` from the same directory. Both modes use the local API and shop system.

The storefront opens on port 5173, Shop Desk on 5174 and back office on 5175. Vite proxies API requests to port 4000. The local shop system runs on port 4100 and the messaging provider on 4200. Override those ports at startup with `WEB_PORT`, `DESK_PORT`, `OFFICE_PORT`, `API_PORT`, `SANDBOX_PORT` and `MESSAGING_PORT`. Each copy keeps its local database and shop journal under `.data/`. The platform opens PGlite and imports its catalog and events on the first start. Set `DATABASE_URL` for PostgreSQL in production. With the services stopped, `npm run reset` deletes the local database (the job queue with it), the messaging inbox and the shop journal, and the next start loads the seed again.

Sign in to a customer account at `/account/dev-login?as=maeve.lindgren@example.net`. Use `june.chen@example.org` for a Spanish-language account. Open the desk at `/desk/dev-login?as=maya@sorenandthorne.com` or the office at `/office/dev-login?as=sofie@sorenandthorne.com` on the corresponding app. The root dev and start commands set `ST_DEV_LOGIN=1`. When running the services separately, development sign-in is available only with that setting.

Customer sign-in emails a one-time link. In development, open the inbox at `http://127.0.0.1:4200/inbox`, filter by the address and follow the latest link. It works once and expires after 20 minutes. Set `ST_WEB_ORIGIN` behind a proxy.

## Development checks

```sh
npm run typecheck
npm test
npm run lint
npm run check:i18n
npm run build
```

## The clock

Add `?now=2026-11-19T11:30` to an app URL to fix the clock for that origin's browser session. Requests carry it as `asOf`. Routes and jobs use `server/lib/clock.ts`, which takes the request's `asOf`, then `ST_CLOCK`, then real time. Shop system writes carry the chosen instant as `at`. The services and jobs use New York time. Browser wall times are local to the browser.

## The shop system

Shops, stock and reservations live in the shop system. `docs/shop-system.md` has the details. In short:

- Live stock comes from `/api/web/stock`. Client scripts read it with `fetchStock()`. It's the system's current count.
- The nightly export (`stock-export.json`) is what the build uses, so pages have something to show before live stock arrives. By the afternoon it's out of date.
- Shop records have a `status`. Only `open` shops can be selected or collected from. The system also keeps a closed pop-up and a planned shop.
- A shop's hours and details can change on a set date (`scheduled` in its record). `shopOn(id, at)` gives the record as it stands at a moment.

## Shops on the site

One shop is always selected: Red Hook unless `?store=<id>` on a URL has selected another, which is then remembered. The header names the selected shop (inside the menu on phones).

The site shows only the selected shop's stock, with its address, hours and pickup times:

- A piece with no stock at the selected shop has no card on `/shop` or in the rails on the home and product pages. The item count on `/shop` and the "View all" count on the home page count only the pieces listed.
- Every product page still opens by its URL. A piece with no stock at the selected shop looks sold out there, and a customer can ask to be emailed when a size is back.
- The home page and the footer are about Red Hook whichever shop is selected.

### Naming a shop

The site names a shop the same way wherever it mentions one. The three forms are keys in `storeText()` in `packages/shared/naming.ts`:

| Key | Use it to | Reads |
| --- | --- | --- |
| `place` | identify a shop | Fort Greene, Brooklyn |
| `where` | say where to go, in a label | Fort Greene · 212 DeKalb Ave |
| `shopAt` | say where to go, in a sentence | our Fort Greene shop at 212 DeKalb Ave |

The header uses `place`. The listing's intro and note and the product page's pickup accordion use `shopAt`. The home page's Visit us caption and the footer's Visit block use `where`. The short address is each shop's `shortAddress` in the shop record.

The product page's pickup box is the one exception. Its heading is "Collect at Fort Greene" (`name`), because the full address and city (`address`) sit right below it.

### How pages follow the selected shop

The web app uses the selected shop's details and live stock on cards and product pages. Red Hook is the initial shop, and the export supplies stock for builds and the search index.

Client scripts get the shop, the time, pickup times and stock from `apps/web/src/shop/`:

| Export | What it does |
| --- | --- |
| `getStoreId()` | Returns the selected shop's id: `red-hook`, `fort-greene` or `greenpoint`. Adding `?store=<id>` to any URL selects that shop and saves it in `localStorage`. Unknown ids, and shops that aren't open, are ignored. With nothing saved, it's `red-hook`. |
| `setStoreId(id)` | Saves the shop and reloads the page, keeping the other query params. Nothing on the site calls it at the moment. |
| `now()` | Returns the current time. Adding `?now=YYYY-MM-DDTHH:mm` to a URL (local time, for example `?now=2026-11-19T11:30`) fixes the time, and it stays fixed for the rest of the browser session. Use it to check copy that depends on the time. Times are read in the browser's time zone; the shops are on New York time. |
| `shopOn(id, at)` | A shop's record as it stands at `at`, with its scheduled changes applied. |
| `pickupWindow(storeId, at, arrives?)` | Works out when a piece reserved at `at` can be collected from a shop, and returns `{ ready, holdEnds, open }`. `open` lists the shop's opening periods between `ready` and `holdEnds` as `{ from, to }` pairs. Pass `arrives` for a piece sent from another shop. The rules are in `packages/shared/pickup.ts`; they use each shop's `pickupRules`, `openHours`, `closures`, `holidayHours` and `scheduled` changes. |
| `fetchStock(at?)` | Live stock as `slug → shop id → size → count`, for the open shops, as of `now()` unless you pass a time. |
| `fetchReservation(ref, code)`, `createReservation(body)` | Read and make reservations in the shop system. |
| `stores` | The open shops' records. |

Each cart item has a `storeId`: the shop the piece is collected from. `stAddToCart()` takes it from the caller, and the product page passes the selected shop. The cart is saved under the `localStorage` key `st-pickup-cart`.

## Pickup flow

1. Choose a size. The product page shows how many are on the rail in that size.
2. Click **Add to pickup cart**. The cart drawer opens.
3. Pick a collection slot, enter a name and mobile number, then **Reserve for pickup**. The reservation goes to the shop system, and the confirmation gives a reference and a link to look it up.
4. The platform's message job sends the confirmation email and texts from `server/notifications/`. Preview them at `/office/messages/preview?ref=<ref>&code=<code>`.

## Design and conventions

`docs/brand/voice-and-look.md` is the brand guide for copy and look. In the code:

- The look is inspired by ARKET: white page, black type, one regular-weight grotesk, 1px black rules under the header and breadcrumbs, 2px gutters in grids, 3:4 product images on a pale warm-grey surface, uppercase centred product names.
- Home page sections, in order: split hero, new-in rail, brand wall, category tiles, "This month" posters, Visit us, manifesto, events, newsletter band, footer.
- Type is Schibsted Grotesk Variable for UI and display, and DM Mono for micro labels, hours and addresses. Both are self-hosted through @fontsource.
- Colour is mostly ink on white. Bordeaux `--wine: #5a1d28` is the one accent: newsletter band, poster blocks, cart badge, low-stock dot. Oat paper `--paper` is for posters and pickup notes. The tokens are in `packages/ui/src/tokens.css`.
- Product photos come from the studio on the `--surface` backdrop (#e7e3de), so the grid stays consistent. They're in `public/images/`. Don't add other photography to the grid.
- The CTA is "Add to pickup cart". There's no shipping or delivery language anywhere.
- Shop filters use URL params: `?cat=<group in categoryGroups>`, `?brand=<name>`, `?q=<text>`.
- Brands with `online: false` are shown as "In shop" only and link nowhere.

## Jobs

Both `npm run dev` and `npm start` start the persisted queue. Set `JOBS=off` to suspend workers. The queue uses New York time for the nightly catalog export and search index, Thursday wishlist digest and daily event reminders. Reservation messages, hold reminders and back-in-stock emails go out from jobs that run every minute. Customer data exports and newsletter sends run at the time they were requested for. Jobs that came due while the services were stopped are marked missed and don't run on their own; replay them from the office's System page. A fresh installation imports the current stock export to initialize search.

## Local services

The shop system authenticates platform requests with `SHOP_SYSTEM_API_KEY` in the `x-shop-api-key` header. Both processes read the same setting. `SHOP_SYSTEM_MAX_PER_MINUTE` sets the request limit. The shop system allows 300 requests a minute by default; `npm run dev` and `npm start` raise that to 10,000 unless the variable is set. `SHOP_SYSTEM_WEBHOOK_URL` defaults to `/api/hooks/shop-system` on the API port. Set the same `SHOP_SYSTEM_WEBHOOK_SECRET` on the sender and receiver. The two local messaging processes use `MESSAGING_API_KEY` and `MESSAGING_WEBHOOK_SECRET` to authenticate submissions and delivery receipts. The [local inbox](http://127.0.0.1:4200/inbox) stores its data in `.data/messaging/`. Set `MESSAGING_DATA_DIR` for a separate development instance. The provider accepts email and SMS with an idempotency key. A permanent bounce suppresses that destination. A temporary carrier refusal can be retried from the delivery timeline.
