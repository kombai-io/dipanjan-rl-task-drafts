# Engineering playbook

Use this guide when changing a shop service, adding a route or preparing a release. The root README has the start commands and development sign-in addresses.

## Starting a copy

Wait until the API can read its catalog before trying a sign-in. The first start runs migrations and imports the initial records.

## Running a second copy

Assign six free ports before launching the second copy. The UI applications forward same-origin API calls to the configured API port. The API uses the configured shop system and messaging ports. Use separate working directories and keep the database, journal and provider data for each copy together.

## Following a dated request

Open the screen with a New York wall time in `?now=`. Session storage keeps that clock for later pages on the same origin. Use `apiPath` when building a same-origin API address. It stamps the call even when the component has mounted from an internal link. Without `?now=`, the stamp is the current New York wall time, wherever the browser is. A page that needs today's date takes it from `clockStamp()`, so it agrees with the stamp.

[browser-clock.ts](../../packages/shared/browser-clock.ts)

```ts
export function clockStamp(at = now()) {
  return fixedClock() ? localStamp(at) : shopStamp(at);
}

export function apiPath(path: string, at = now()) {
  const url = new URL(path, location.origin);
  url.searchParams.set('asOf', clockStamp(at));
  return url.pathname + url.search;
}
```

## Server time

Resolve the clock once, where the request comes in, and use that Date for every read, write and job the request starts. `clock()` takes the caller's `asOf` first, then `ST_CLOCK` (for a service started at a fixed time), then the real time.

[clock.ts](../../server/lib/clock.ts)

```ts
export function clock(asOf?: string, environment = process.env.ST_CLOCK): Date {
  const fixed = asOf ?? environment;
  return fixed === undefined || fixed === '' ? new Date() : readInstant(fixed);
}
```

## Calling the shop system

Pass the request's instant through to the shop system call. Give a write that might be sent twice an idempotency key. When the shop system is busy it answers 429 with `Retry-After`; the client waits and tries once more if the wait is short and the call is a read or has a key. Return any other shop system error with its HTTP status and fields as they came.

## Adding a database migration

Add a dated SQL file to server/db/migrations. Migrations run once each, in name order, and are recorded in schema_migrations. Try a new one on an empty data directory and on a copy of an existing one.

[index.ts](../../server/db/index.ts)

```ts
      for (const name of migrations) {
        const rows = await tx.execute(sql`select name from schema_migrations where name = ${name}`);
        const applied = 'rows' in rows ? rows.rows : rows;
        if (applied.length) continue;
        const source = await readFile(join(folder, name), 'utf8');
        for (const statement of source.split('--> statement-breakpoint'))
          await tx.execute(sql.raw(statement));
        await tx.execute(sql`insert into schema_migrations (name) values (${name})`);
      }
```

## Versioned customer and catalog imports

`schema_migrations` records which migrations have run and `seed_versions` records which seed imports have. Adding a customer to the seed or a new season's collection is a seed change, not a migration, and it mustn't overwrite edits on an installation that imported the older version.

## Registering an endpoint

Put the request and response shapes in `packages/shared/contracts/` when a client uses them too. Parse the path, query and body at the top of the handler. Register the route in `server/app.ts`, which is what the launcher runs, and test it through a client, including the denied, missing and invalid cases.

## Query keys and cancellation

A query key has to include everything that can change the response. In the office that means the dated URL and any filters or paging parameters. Pass the query signal to fetch so a late reply from the previous filter cannot replace the current page.

[operations-ui.tsx](../../apps/office/src/features/reports/operations-ui.tsx)

```ts
  const url = apiPath('/api/office/' + path);
  return useQuery<T, OfficeReadError>({
    queryKey: officeReadKey(url, fallback),
    enabled,
    placeholderData: (previous, previousQuery) =>
      retainPageFor &&
      typeof previousQuery?.queryKey[1] === 'string' &&
      previousQuery.queryKey[1].split('?')[0] ===
        apiPath('/api/office/' + retainPageFor).split('?')[0]
        ? previous
        : undefined,
    queryFn: async ({ signal }) => {
      const response = await fetch(url, { signal });
```

## Seeding a search index

An empty installation needs a catalog on the first visit even with scheduled work disabled. The platform bootstraps from the imported export, then records the build. If the shop system is not yet listening, the launcher can try the bootstrap again. Use the last build timestamp when investigating an empty search screen.

## Closing a local server

Let the queue runner and database shut down before you start another process on the same data directory. The root launcher supervises the six services. Stopping the root process releases its individual processes. A busy port at startup usually belongs to another copy.

## Page-level URL state

Keep filters, sort, density and paging in the Office router. Preserve unrelated query parameters when changing a table. Clear the page when a filter changes, then derive the server request from that same state. A copied address and a Back navigation should reach the same filter and results.

## Image descriptions and crops

The office media library can change an image's description or crop everywhere it's used. `Photograph` in `packages/ui` swaps in the change, takes the description for the page's language and adds the clock to an `/api/` image URL. An empty `alt` stays empty. Don't delete the original file; something else may use it.

## Commands and addresses

Each workspace's scripts are in its package.json. Screen addresses are in `apps/*/src/routes.ts`. API handlers are under `server/routes/`.

## Checking customer language

Review shopping, the receipt, reservation lookup, account sign-in and account changes in English and Spanish. Change the footer language, open a detail page and reload. The customer language goes with a reservation and its messages. A help or journal detail may display the complete English body where no Spanish body exists. Its title, summary and controls still use the selected language.

- Run `npm run check:i18n` for paired keys in every namespace.
- Read a sent message through the Office preview in the language stored on the reservation.
- Open one translated article and one English fallback body in the Spanish storefront.
- Compare a rescheduled send with its recorded event and language.

## Releasing the platform

Before a release, sign in on a copy of the data, save a change, restart and check the change is there. Then try the screens you changed in a browser.

## Release notes and support

Add a dated release note when something changes for staff or customers. Name the screen and say what's different, and link the page guide if staff need steps. In support notes, keep the customer's or staff member's own words.
