# Step 8: the deslop pass on V3's tip (2026-11-28)

**What this is:** step 8 of the handoff, the deslop pass on copy and docs, with R139 folded in. It went on top of `c717479`, which is step 7a's tip. The owner's go: "let's start with the stage 8 on codex". The pass may touch copy in step 7a's files, but not their look; his UI review resumes after it.

**How it was run:** five editors worked in parallel from one brief ([brief.md](brief.md)). Each editor had its own scratch clone of `c717479` and one area, and wrote a findings file and a patch. The author merged the five patches, read every hunk, made the changes listed below and ran every check. The result is note 23 and its patch in [staging/](staging/), the same shape as note 22. **For us only:** the findings files explain why each edit was made, so they never go to Codex.

| Area | Findings | Known items (fixed / already fixed / left) | New edits |
|---|---|---|---|
| Core docs: README, engineering, decisions, support | [docs-core.md](docs-core.md) | 12 / 29 / 1 | 24 |
| Specs and release notes | [specs-releases.md](specs-releases.md) | 7 / 30 / 1 | 9 groups |
| Page guides | [page-guides.md](page-guides.md) | 13 / 23 / 0 | 24 rows |
| App copy and client code | [app-copy.md](app-copy.md) | 10 / 14 / 2 | 3 + 14 groups of Spanish |
| Server, seed, tests, scripts | [server-seed-tests.md](server-seed-tests.md) | 10 / 6 / 8 | 8 |

## The result

- **The patch** (restaged in round 133): `staging/2026-11-28-23-tidy-docs-copy-seed.patch`, SHA-256 `daa1eed87599de101a6938cda2a5d7436becd33275305310eb8c06f059c9cfd6`, 12.3 MB. Round 131's version was `8a1729aa…626a`, with 144 files.
  - 149 files, +31,834/−32,076. Most of the size is `messaging/seed/history.json`, because the newsletter rewrite and the phone remap change its envelopes.
  - It applies cleanly to a fresh clone of `c717479`.
  - With note 23's commit (Theo Marsh, 2026-11-27 09:50:00 -0500), the expected tip tree is **`64601e45dcb29dedcec0bfc61dfedf4a5a31f106`**. My scratch commit was `dac23eb`, which Codex's commit should match exactly. Round 131's tree was `37adf05`.
- **The note:** `staging/2026-11-28-23-tidy-docs-copy-seed.md`. **The prompt:** `staging/codex_prompt.md`.

## What changed, in short

- **Docs:**
  - **Decisions 0010–0018:** all are now dated October 2026, so number order matches date order. 0010 says the setup dates from 2024 but was never written down. They're rewritten in 0001–0009's plain shape, with shorter file names. Oskar Lund, who isn't on the staff list, is replaced by Theo Marsh, the engineer.
  - **STYLING:** 16 "Open… Check…" closers are gone and 7 are reworded. The duplicate chart section is gone, and the headings now match their content.
  - **PLAYBOOK:** "store" for the database is gone, and the release section no longer reads like a verification protocol.
  - **README:** `npm run reset` is described once, and Jobs and Local services each have their own section.
- **Specs and releases:**
  - 7 of 30 notes now open with "X now…", down from 14;
  - Oskar Lund's six specs now name staff-list people;
  - the buying-desk title and the webhook note's stray sentence are fixed;
  - apostrophes are straight throughout.
- **Page guides:**
  - about 25 guides are reshaped, so the "paragraph / Checks / paragraph" skeleton is down from 18 guides to 8;
  - the office guides follow step 7a's grouped sidebar and Sign out;
  - "batch" is gone from today.md, and "held pieces" is now "open lines";
  - wrong facts are fixed in search, catalog and brand;
  - "preserves" and "retains" are now "keeps".
- **App copy:**
  - the storefront's Spanish is consistent with the product names (suéter, jeans) and uses the preterite. "Notificaciones" is no longer "Avisos";
  - the Spanish `transferNote` now says the whole English sentence;
  - unused code is gone: `journalItems` (never read), two loading keys, `useAccountPurchases` and the inert `data-store-*` attributes;
  - the office preview has its own empty state for reservations.
- **Seed:**
  - hem tickets are re-timed by shop and day, which ends the lock-step;
  - customer phones are remapped across seven files, so there are no more runs of four;
  - returns, customer requests and pre-opening counter issues are re-timed within the same day;
  - 60 of the 64 newsletter editions have their own copy, where before they cycled through four letters;
  - four event recap lines are fixed.
- **Scripts and tests:**
  - **R139:** `scripts/dev.mjs` sets `SHOP_SYSTEM_MAX_PER_MINUTE` to 10,000 unless it's already set, and README.md:114 says so;
  - both history audits now use the same loader as the others;
  - `counter` is no longer used as a shop id in the tests;
  - "dates intake to" and three fixture ids are fixed.

## The author's changes on top of the editors' patches

1. **`docs/decisions/0018-staff-sign-in.md`:** cut "and at which shop" from "The desk shows who is signed in and at which shop". The desk's top bar shows the name and role. Its counter block shows the counter's own shop (`DESK_SHOP`), whoever is signed in. So the sentence contradicted the screen in a way that points at a planted part.
2. **`docs/engineering/STYLING.md`:** changed "beside the shop name" to "beside the brand and app name", which is what the staff top bar shows.
3. **`docs/pages/desk/sign-in.md`:** made one curly apostrophe straight.
4. **`apps/office/src/features/reports/Reconciliation.tsx`:** reverted D's "Platform" to "Website" column rename, so the columns still match the guide ("the platform's confirmations") and the spec.
5. **`packages/ui/src/ProductCard.tsx`:** removed the last inert `data-store-stock` (D had left it), then ran Prettier.
6. **README.md:114:** added E's R139 sentence.
7. **`tests/e2e/public-storefront.spec.ts:91`:** changed the expected Spanish event title to "Prueba de jeans Halden", following D's copy change.

## Checks, on the merged tree (all mine, on Node 22.16.0)

- `npm ci`, build, typecheck, lint, `npm test` (222 tests in 60 files), `npm run audit` and `check:i18n`: all exit 0. The i18n check counts 1,842 keys in both locales. That's down from 1,889 because unused keys were removed.
- **Browser specs: 61 of 61 pass on a default `npm run start`,** with `SHOP_SYSTEM_MAX_PER_MINUTE` unset, on my own ports, with one worker. The first full run had one failure, the Spanish event title, which is fixed in change 7 above. Then the whole suite was rerun. Before step 8, 5 of 61 failed at the default limit (R139).
- **Strict count:** 51,538, against 51,548 at `c717479` (−10). The 50k floor holds.
- **Seed times against the four clocks:** every seed file with a changed timestamp was paired record by record with its `c717479` version.
  - **The clocks:** no changed time crosses any of the four, and none moves to another New York day. That's 38 changed in the messaging history, 16 in counter issues, 9 in customer requests, 153 in hem tickets, 26 timestamps in the movement history (27 records by the reviewer's count, since RT-1061 has both a return and a sale) and 42 in retail.
  - **Hem tickets:** each still runs taken → out → back → ready → collected in order.
- **Returns against back-in-stock alerts:** three moved returns share a piece and size with an alert (RT-1073, RT-1074, RT-1076). Each alert was set days earlier, so the same emails still go out, on the same day as before (17 and 20 November, not a clock date). Only their time of day moves.
- **Cue scan:** the merged diff's added lines, apart from the messaging history, turn up no setup or build words, no shop names in non-seed files and no clock times. The editors scanned their own areas too, the history included.

## Restaged in round 133

1. **"Rail" in V3's own copy** (The owner, 2026-11-29: "just changing in V3 is fine", and "Fold into the patch"). "Rail" now stays only where it means a rail you could point to: the rail by the door, the back rail, the hold rail, and "back on the rail" for a returned piece, which is how V2 says it. It goes wherever it stood for the shop or its stock:
   - "Checking the rails…" is now "Checking stock…";
   - the shops intro is now "each with its own mix of pieces";
   - the labels and visit lines now say "in the shop" and "to see what we have";
   - the Halden fitting note is now "out to try";
   - "everything on the rail" in a journal post is now "in the shop";
   - the coat post is retitled "Maren's coats" ("Los abrigos de Maren"). Its slug and image are unchanged;
   - the lookbooks' "autumn rail" and "spring rail", the Fjeld recap and the studio draft's "wool rail" are reworded;
   - newsletter titles: "Three weights of wool", "Washed and raw denim", "January markdowns" and "Maren's coats". The summer letter's "summer rail" is now "summer pieces";
   - the Spanish for each changed in step.

   The newsletter subjects and bodies are updated in the messaging history too. One browser spec used the coat post's old Spanish title, so it's updated.

   **Left on purpose:**
   - the V2 lines (product page, listing, gift cards, home labels, carried journal posts, help, decisions, ops notes);
   - V3's two "go back on the rail" lines in reservation changes, which sit beside V2's "Your pieces have gone back on the rail".
2. **R140:** letter-2026-08-20 no longer points to a journal post published the next day. It now reads "We've been wearing them with the heavy jersey tee", and in Spanish "Las llevamos con la camiseta de punto grueso". All 393 copies in the messaging history are updated. Every other letter that mentions the journal goes out on or after its post's date.
3. **R141:** the note's storefront line now names `src/shop/shop.test.ts`. Its file counts follow the restage (149 files: storefront 16, server 14).

**Checks on the restaged tree:** all exit 0. That's the build, typecheck, lint, 222 unit tests, `npm run audit` and `check:i18n` (1,842 keys). The browser specs pass 61 of 61 on a default `npm run start` with the limit unset. The strict count is unchanged at 51,538. The patch applies to a fresh clone of `c717479`, and gives tree `64601e4`.

## Left, and why

- **Spanish in the seed's editorial text:** the journal and the newsletters say "vaqueros" and "jersey", where the storefront and the product names now say "jeans" and "suéter". It's staff-written content and reads as two writers, so I left it.
- **Seed patterns that need date or ID changes, beyond the brief's rules:**
  - the counter issues' shared kinds and days, three of them on a closed day;
  - customers' join dates and names that cycle alphabetically;
  - hem refs in steps;
  - reservation refs in hex steps;
  - deliveries that sell out exactly two days later;
  - the rota templates against Fort Greene's and Greenpoint's hours;
  - event check-ins at 12:15, 19 seconds apart;
  - subscriber and alert times in lock-step, which show on no screen.
- **Carried:**
  - the November home poster, which product.md fixes to `'2026-11'`;
  - `help/returns.mdx` naming Van Brunt Street.
- **Journal posts:** a mild template (two paragraphs, and a summary that repeats the first).
- **For step 13:** `expansion/sizing_sketch_m4c.patch` has context lines that this pass changes, among them ProductPage's `data-store-text` and `home.json`'s `noEvents`. Rebase it when the reference solution is sized.
