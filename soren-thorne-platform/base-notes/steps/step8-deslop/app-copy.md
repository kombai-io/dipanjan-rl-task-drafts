# Step 8 deslop: app-copy, at `c717479`

- **Patch:** `<scratch>/…` (from the clone beside it, uncommitted).
- **`git diff --shortstat`:** 19 files changed, 55 insertions(+), 221 deletions(-). Most of the deletions are the dead `journalItems` block (77 lines in each `public.json`).
- **TS/TSX lines:** non-test +10 / −18 (net −8); tests +2 / −2. The strict count moves from 51,548 to about 51,540.
- **Count:** known items 26 (fixed here 10 / already fixed 14 / left 2); new edits 3 outside the known lists, plus 14 groups of Spanish edits under the known "two terms and register" item.

`npm run check:i18n` passes on the clone (1,842 keys in both locales). Prettier (the repo's 3.10.1 and config) is clean on every changed TS/TSX file. I didn't run the build, typechecks or tests.

## Known items

| Item | Status on the tip | File:line | What you did |
|---|---|---|---|
| Spanish `transferNote` drops the English first clause | still there | `apps/web/src/i18n/es/public.json:38` | Added the clause: "No podemos trasladar prendas entre tiendas, así que recoge tus prendas en la tienda que las tiene." The English is carried from V2 (`shops/[id].astro:88`) and stays as it is |
| Two unused loading keys | still there | `public.json:13` (`loadingEvents`), `:326` (`loadingJournal`), en and es | Deleted from both languages. Grepped the whole clone first: only the JSON had them |
| `useAccountPurchases` unused | still there | `apps/web/src/features/account/api.ts:49` | Deleted it and its now-unused `AccountPurchase` import (−7 lines). The purchases page reads through `useAccountPage`, so nothing changes |
| Office preview's empty state uses hem copy for reservations | still there | `apps/office/src/features/messages/PreviewPage.tsx:172` | Hem previews keep their text (asserted in `tests/e2e/hem-states.spec.ts:78`). Reservation previews now say "No messages for this reservation." This file is one of the three preview files the harness restores. The restored copy will be the new base, so the change carries through |
| Inert `data-store-*` attributes | still there | `ProductPage.tsx:369, 402, 513, 520`; `packages/ui/src/ProductCard.tsx:52` | Removed the four in `ProductPage.tsx`. Nothing reads them: no CSS, script or test. Left `ProductCard.tsx`, since `packages/ui` is copy-only here (listed below) |
| Home poster hard-coded to November | still there | `Home.tsx:36` (`'2026-11'`), `:238` (`t('november')`); `home.json` `programLabel`, `date`, `thu`, `fri`, `satStyling` | Left. It's carried from V2 (`index.astro:116-119, 137, 211, 220`), and product.md dictates the `'2026-11'` filter. Making it follow `now()` would change what the home page shows at the 6 Dec clock (listed) |
| post_m4 #30 `pickup.ts` dead path | already fixed | `packages/shared/pickup.ts:3` | Points at `apps/web/src/shop/index.ts` |
| post_m4 #31 `types.ts` dead path | already fixed | `packages/shared/types.ts:1` | "(shop-system/seed/)" |
| post_m4 #32 `.store-pending` rules | already fixed | none | Gone from the CSS |
| post_m4 #38 Spanish hems term | already fixed | `es/account.json` `hems`, `es/hems.json` | "Bajos de pantalón" in both |
| post_m4 #39 Spanish shop credit | already fixed | `es/account.json`, `es/receipt.json` | "Crédito en tienda" in both |
| post_m4 #40 Spanish journal summaries shortened | moved | `public.json:172-248` (`journalItems`), en and es | The block is dead: journal posts render from `server/db/seed/journal.json` (`post.spanish`), and no code or script names `journalItems`. Deleted it from both languages. The seed's Spanish summaries are also shorter than the English (editor E, listed) |
| post_m4 #41 `help/returns.mdx` "317 Van Brunt Street" | still there | `apps/web/src/content/help/returns.mdx:1` | Left: carried help folder (listed) |
| post_m4 #42 "Store credit" / "In-store" | already fixed | none | "Shop credit", "In-shop label" |
| post_m4 #43 mixed Spanish register | partly | see edits S9 | Fixed the outliers (below) |
| post_m4 #44 retry labels | already fixed | none | "Volver a intentar" on every button |
| post_m4 #46 `shell.english` | already fixed | none | "English" |
| post_m4 #47 duplicate condition keys | already fixed | `receipt.json` | Three keys left: `as-new`, `worn`, `damaged` |
| post_m4 #48 vague "few attempts" | already fixed | none | "Too many tries…" |
| post_m4 #49 "designer" | partly | `es/catalog.json:79`, `es/product.json:82` | The English was fixed earlier; the Spanish still said "diseñador". Now "marca" (S1) |
| post_m4 #50 "Bulk Prepared" | already fixed | none | "Mark prepared" |
| post_m4 #58 empty-catch narration | already fixed | none | `/* private mode */` throughout |
| post_m4 #62 Reconciliation jargon | partly | `apps/office/src/features/reports/Reconciliation.tsx:128, 130` | The panel says "Website confirmations", but the columns still said "Platform lines" and "Platform status". Now "Website lines" and "Website status" |
| post_m4 #63 "suscrita" | already fixed | none | |
| post_m4 #64 "(in)" against "(pulg.)" | already fixed | none | |
| Spanish: two terms for one thing, drifting register (desk, office, storefront) | still there | see S1–S14 | The desk and office have no Spanish UI: every string is English, and the only Spanish they show comes from the server and seed. So I did the pass on the storefront's Spanish, the only Spanish in this area |

Rows #21, #33, #55–57 (README, `.env.example`, a server comment), #60 (`digest.ts`) and #65 (a cue) aren't in this area.

## Edits

| # | File:line | Kind | Before (short quote) | After (short quote) | Why it read as slop |
|---|---|---|---|---|---|
| 1 | `apps/web/src/i18n/en/home.json:84` | contradiction | "this month’s programme." | "this month’s program." | It shows inside the poster that says "November program" (carried, V2's spelling), above "This month’s program". The events pages keep "programme", which is consistent there |
| 2 | `apps/office/src/features/content/StudioTools.tsx:213` (+ test) | uniform | "No studio versions yet. Save a draft to record the first." | "Each draft you save is kept here as a version." | Third copy of the office's "No X yet. <Verb> the first X." empty state. The lookbook and newsletter copies stay |
| 3 | `es/public.json:63` | wrong | "o haya algo en las tiendas" | "o haya algún evento en las tiendas" | The English is "there’s something on at the shops" (an event). The Spanish said "there's something in the shops" |
| S1 | `es/catalog.json:79`, `es/product.json:82` | wrong | "Prueba otro diseñador…", "Las notas del diseñador…" | "Prueba con una marca, un color u otra forma de escribirlo.", "Las notas de la marca…" | The English says "label". Everywhere else the site's Spanish says "marca" |
| S2 | `es/catalog.json:19, 52, 53`; `es/home.json:20, 30, 66`; `es/shell.json:19`; `es/product.json:4, 5`; `es/public.json:284, 288, 307, 312` (13 strings) | contradiction | "jersey", "vaqueros", "Pantalones y vaqueros" | "suéter", "jeans", "Pantalones y denim" | The product names say "Suéter polo de cachemira" and "Jeans rectos…" (`merchandise.json`; `catalog.test.ts:111` searches "suéter"). Meanwhile the link to that piece read "Ver el jersey", and its gallery alt read "El jersey…". The nav now matches the English "Trousers & Denim" and the "Denim" category |
| S3 | `es/public.json:259, 260, 272` | contradiction | "AW26" | "OI26" | `home.json`'s Spanish already says "OI26" ("Otoño Invierno ’26"). The event copy for the same trunk show said "AW26" |
| S4 | `es/public.json:251` | contradiction | "Introducción al vino natural con maceración en pieles" | "Introducción al vino natural: maceración con pieles" | The same event's title on the home page (`home.json` `wineEvent`) said it the other way |
| S5 | `es/account.json:151`, `es/notifications.json:2, 3` | contradiction | "Avisos y privacidad", "Preferencias de avisos" | "Notificaciones y privacidad", "Preferencias de notificaciones" | "Avisos" was also the back-in-stock alerts ("Avisos de reposición"), so the account nav had two different pages both called "Avisos" |
| S6 | `es/lookup.json:3`, `es/account.json:7` | uniform | "Introduce la referencia…", "Ingresa el correo…" | "Escribe…" | There were three verbs for "Enter". Every field error already says "Escribe" |
| S7 | `es/lookup.json:33`, `es/reservationChange.json:22` | contradiction | "volverán a la tienda" | "volverán al perchero" | The English is "go back on the rail", which the lookup's own `endedNote` and `product.hold` translate as "perchero" |
| S8 | `es/lookup.json:22` | contradiction | "No cobramos nada por internet." | "No cobramos nada en línea." | Cart, gift cards and home all say "en línea" |
| S9 | `es/account.json:11, 61, 86, 141`; `es/lookup.json:15, 16`; `es/public.json:416` | tell (register) | "se ha cancelado", "se ha guardado", "ha vencido o ya se usó", "Ha terminado…", "Te hemos guardado…", "No se han podido…" | "se canceló", "Guardamos tu perfil.", "venció o ya se usó", "Terminó…", "Te guardamos…", "No se pudieron…" | The Spanish uses the preterite almost everywhere ("No pudimos", "Guardamos tu talla", `lookup.cancellationSaved` "Tu reserva se canceló"). These were the present-perfect outliers, one of them mid-sentence |
| S10 | `es/account.json:61` | uniform | "Mantener mi reserva" | "Conservar mi reserva" | Every other "Keep …" button says "Conservar" (`lookup.keep`, `rsvp.keep`, `keepPiece`, `keepAlert`, `keepAccount`) |
| S11 | `es/hems.json:25` | uniform | "Quitar filtros" | "Borrar filtros" | Same English ("Clear filters") as `catalog.clear` and `account.resetFilters`, which say "Borrar filtros" |
| S12 | `es/product.json:41` | wrong | "a partir de las 12." | "a partir del mediodía." | It read as a truncated time. `shopItems.greenpoint.ready` already says "a partir del mediodía" |
| S13 | `es/home.json:8`, `es/shell.json:6, 28` | contradiction | "Moda de mujer…", "Cómo recoger tu reserva", "Accesorios y zapatos" | "Moda femenina…", "Cómo funciona la recogida", "Accesorios y calzado" | Each one translated identical English in two ways (`shell.defaultTitle`, `catalog.pickupHow`, `catalog.accessories`) |
| S14 | `es/public.json:38` | wrong | (known item: `transferNote`) | | Above |

None of the S edits changes what a sentence says about a shop, stock, pickup, the cart, the confirmation, the lookup or the account. They're word choice and tense in the Spanish only.

## Listed, not edited

- **Home poster and event cards are fixed to November** (`Home.tsx:36, 238`; `home.json` poster and card keys). Carried from V2, and product.md fixes the `'2026-11'` filter. At the 6 Dec clock the home page still shows November's program. A month-following poster changes the home page at a capture clock, so it's the author's call.
- **`help/returns.mdx:1`** says "Bring it back to 317 Van Brunt Street", against `shopReturns_*` ("at any of our shops") and decision 0009. It's in the carried help folder.
- **For the UI thread:**
  - `packages/ui/src/ProductCard.tsx:52` still carries an inert `data-store-stock=""`; `packages/ui` is copy-only in this pass;
  - unused kit exports, none imported anywhere: `Drawer` (`Dialog.tsx`), `ProductGrid` (`collections.tsx`), `SizePicker` (`controls.tsx`) and `meanings` (`icons/meanings.ts`);
  - the step 7 read's six unused CSS classes are all still unused: `office-record-switcher`, `office-record-list` and `office-record-scroll` (`records.css`), `work-no-print` (`work.css`), `account-pagination` (`account.css`) and `desk-customer-list` (desk `styles.css`).
- **Spanish times come in three styles.** There's "15:00" (the cart's `after`/`from`/`when1`/`when2`, and the server's Spanish messages through `timeEs`), "N h" (the home cards, `sat`, `mulled` and `cutoff`) and "N p. m." (the shop pages through `hoursWords`, the `eventItems` notes and `barShopNote`). The home page shows two of them at once. Unifying means picking one, touching `server/notifications/index.ts` (editor E) and `tests/e2e/pickup.spec.ts:207`, which asserts "después de las 15:00". It needs a decision, so I left it.
- **Spanish vocabulary is largely peninsular** (móvil, cesta, añadir, probador, apuntarse, plazas, caducar, resguardo) over Latin American grammar. I fixed the outliers within each pattern and aligned the garment nouns with the product names. A full re-register would be a translator's job, and it's consistent within itself.
- **Editor E's Spanish:**
  - `server/db/seed/journal.json` uses "jersey", where the storefront now says "suéter";
  - its Spanish summaries drop the English second sentence (post_m4 #40, now living in the seed).
- **`merchandise.json` (es)** uses "piel" 38 times and "cuero" 19 times for leather. Search indexes the Spanish product terms (`catalog.test.ts:111`), so I left the product copy alone.
- **`Lookup.tsx:136-145`** hard-codes a Spanish payment-word map that duplicates `public:payment.*`, where `Visit.tsx` uses `Intl.ListFormat`. It's code on the lookup, a one-shop surface, so I left it.
- **Hard-coded shop-name maps** in desk `GiftCards.tsx:30-32` and office `RotaPage.tsx:16-18` duplicate the shops data and `shopName` in `operations-ui.tsx`. Both are October features (already right), so I left them.
- **`HemIntake.tsx:182`:** "Other alterations we can recommend someone for, but we don’t do them." It's decision 0007's sentence word for word, and the server throws the same text (`server/db/queries/hems.ts:217`, asserted in `hems.test.ts:71`). It's awkward as a status line, but it's shared, so I left it.
- **`CollectionsReportPage.tsx:39`:** "Each pickup shop’s hold window determines when its lines expire." It's explanatory copy on an already-right report, and it echoes the office guides that step 7's S7-3 note set against the desk guides. Not slop enough to touch. I'm flagging it only because it sits near that contrast.
- **Clock-relative empty states:** office customers' "No customer accounts on this date." and the send log's "No messages sent at this time." (asserted in `hem-states.spec.ts:86`). Both are plain enough, so I left them.

## Cross-area

- `tests/e2e/account.spec.ts:52`: "Tu perfil se ha guardado." → "Guardamos tu perfil." (S9).
- `apps/office/src/features/work/OfficePages.test.tsx:239`: the studio-versions empty-state text (edit 2).
- **The office reads the `eventItems` Spanish too:** `server/office/catalog-records.ts:171` falls back to it for events with no `spanish` field, and so does `copy-sources.ts`. S2–S4 therefore also change that fallback Spanish in the office's event records. That needs no server change. No copy-review signatures are seeded, so no "Reviewed" state flips.
- **Not in the repo:** `expansion/sizing_sketch_m4c.patch` has context lines on the `ProductPage.tsx` `data-store-text` lines, `en/home.json` `noEvents` and `es/shell.json` `how`. A re-run of the sketch on the new base needs those hunks refreshed. Step 7's edits have probably made it stale already.

## Self-check

I grepped the diff's 55 added lines for task, agent, test, rubric, scor, captur, multi-shop, for now, still, TODO, not yet, supports, milestone, batch, phase, carried, padding, top-up, Codex and Claude. I also grepped them for Fort Greene, Greenpoint, Red Hook and pop-up, and in Spanish for todav, aún and por ahora. **No hits.**

"tiendas" appears in three added Spanish lines:
- `transferNote`, a translation of the carried English about decision 0008;
- `newsletterNote`, which translates "at the shops";
- an unchanged clause of the winter-coats event note.

Nothing in the diff touches a planted part's behaviour, a route, an ID, a date, a key name (apart from deleting unused keys in both languages) or an exported name another file imports.
