# Area 2: specs and release notes (`docs/specs/`, 25; `docs/releases/`, 31) at `29e92e8`

Timeline used for the date checks (from `shop-system/seed/shops.json` and the carried docs): Red Hook opened May 2024 and was the only shop until the summer 2026 pop-up (opened June 2026, now `closed`). Fort Greene and Greenpoint opened October 2026. Decision 0004 (how reserving works) is June 2024.

| # | File:line | Lens | Kind | Severity | What's wrong | Suggested fix |
|---|---|---|---|---|---|---|
| 1 | releases/2026-10-14-desk-api.md:1 | cue | promises the fix | must | The title ends "desk screens to follow". That promises per-line desk screens. Commit subject 977654b repeats it. | Delete this release note and its commit. If a note has to stay, title it "Desk API: single-line marks", with nothing promised. |
| 2 | releases/2026-10-14-desk-api.md:7 | cue | points at a planted part | must | "The counter screens still have one set of buttons per reservation." This frames the whole-reservation buttons as unfinished work, right after it lists the per-line endpoints. | Cut the sentence. Deleting the note covers it. |
| 3 | releases/2026-10-14-desk-api.md:1, :5 | slop | refers to code that doesn't exist; date | must | No "v3 API" exists anywhere in the repo, and the shop system's routes have no versions. The note also says "now passes" on 14 Oct 2026, but `desk.post('/lines/:lineId/'…)` (server/routes/desk/today.ts:208) came in 1b0ffb4, dated 2024-04-04. | Deleting the note covers it. Otherwise drop "v3" and "now". The endpoints stay listed in PLAYBOOK.md:577. |
| 4 | specs/2025-09-09-merchandising-reports.md:7 | slop | date contradiction | must | A spec dated 9 September 2025 says "The October 2026 extension adds returns rates…" | Cut the sentence. If it's wanted, add it in a separate October commit as "Updated 15 October 2026: reports now include returns and hem turnaround." |
| 5 | specs/2025-09-09-merchandising-reports.md:5, :7 | slop | anachronism; contradicts a release | must | "Staff need each shop's stock" and "credit each line to its shop" are dated September 2025, when Red Hook was the only shop. releases/2026-10-15-office-operations.md:5 announces "size counts across the three shops" as new in October 2026. | :5 becomes "Staff need live stock by size while planning a rail." :7 becomes "Buying reports compare one period with another." Put the per-shop parts in the October update line. |
| 6 | specs/2026-06-12-pop-up-store-switcher.md:11 | slop | date contradiction | must | "The pop-up has closed." sits in a spec dated 12 June 2026, added in the same commit (4cdf1dc, 2026-06-12). The pop-up opened in June 2026 and ran for the summer ("Our summer pop-up", shops.json). | Keep "Status: Parked" and lines 1–9 as they are. Add the last line in a later commit, with its own date: "September 2026: the pop-up has closed. Its selector is parked in the 2024 component kit." |
| 7 | specs/2025-05-12-online-gift-card-balance.md:5 | slop | anachronism | must | "with the shop that recorded each use. A card is valid at every shop." It's dated May 2025, when there was one shop. | "Show the current balance and recent activity." Then, in an October 2026 commit: "Updated 21 October 2026: each use shows the shop that recorded it, and a card works at every shop." |
| 8 | specs/2026-10-22-store-credit.md:5 | slop | broken sentence; code-speak | must | "Show each issue, use or void at the actual counter in the entry." doesn't parse. "Join credit outcomes to their card ledger" and "The response exposes only its ending" are code-speak. | "Start from the customer's receipts. Show each card's balance on the chosen date, counted once, with only its last four digits. Each issue, use or void names the shop where it happened." |
| 9 | releases/2026-10-06-hem-intake.md:3 | slop | date contradiction (small) | must | Dated 6 October 2026, but the `shop_id` column it describes comes from server/db/migrations/2026-10-07-hem-intake-shop.sql (0e5896a, 7 Oct). | Change the date to 8 October 2026, in the filename too. |
| 10 | releases/2026-10-20-counter-handover.md:5 | slop | term clash; reads as a date error | should | "take ownership of a call-back" comes two days before releases/2026-10-22-customer-requests.md announces the call-back list. In the code, the handover's "Call-back" is an issue kind (apps/desk/src/features/issues/Issues.tsx:57), not the list (features/requests/). | "…see what is due and take ownership of an open issue." |
| 11 | releases/2025-08-21-weekly-wishlist-digest.md:5 | cue | unnatural one-shop mention | should | "comes back at Red Hook". In August 2025 Red Hook was the only shop, so a customer note had no reason to name it. It reads like a limit stated with hindsight. The spec's "Red Hook's live stock" is fine as an engineering detail. | "When something on your wishlist comes back in, we'll include it in Thursday's email." |
| 12 | specs/2026-07-09-search-events.md:5 | cue | points at a planted part | should | "The product group uses the existing selected-shop export." This singles out the export behind product search. In July 2026 the only shop selector was parked. | "Product results are unchanged." |
| 13 | specs/2025-04-08-guest-list.md:5 | slop | anachronism | should | "The event's own shop takes attendance" is dated April 2025, when there was one shop. | "The shop takes attendance, counts walk-ins and exports the list for the host." |
| 14 | specs/2025-07-10-events-calendar.md:5 | slop | anachronism | should | "All-shop notices link to their detail only." is dated July 2025, when there was one shop. | Cut the sentence. |
| 15 | specs/2025-04-24-brand-directory.md:5 | slop | register; reads like build vocabulary | should | "The carried label roster" reads like the build's word for carried files. "Keep inventory out of the directory query" is code-speak. "Use the studio country, catalog categories and edited brand copy" never says what they're used for. | "List every label alphabetically, with its studio city and country, the categories we stock and a short edited note. Say whether the label has its own online shop. Show no stock counts." |
| 16 | specs/2025-06-12-newsletter-archive.md:5 | slop | code-speak | should | "Read only sent revisions up to the request clock." | "The archive shows only letters that have gone out, as they were sent. New letters link to their web edition in the reader's language and keep the reader's own preferences link." |
| 17 | specs/2025-09-18-lookbooks.md:5 | slop | code-speak | should | "The storefront projects the last publication visible at the request clock." | "The site shows the latest published edition. An editor can save a newer draft without changing it. Both languages show the pieces in the same order." |
| 18 | specs/2025-09-06-past-events.md:5 | slop | garbled; code-speak | should | "The shared calendar determines the day boundary for both lists." "Future details retain their booking flow." | "An event moves to the archive the day after it happens. Past events keep bilingual notes and photographs from the shop and the journal. Upcoming events still take bookings." |
| 19 | specs/2025-09-18-lookbook-studio.md:5 | slop | code-speak; a fact tacked on | should | "appends immutable versions", "Queue jobs name the exact version", "only future scheduled editions are eligible". The closing sentence about brand profiles has nothing to do with lookbooks. | "Every save keeps the earlier version, and each change goes in the audit trail. Publishing updates the site straight away. A scheduled edition goes out as the version that was scheduled." Move the brand-profile sentence to the brand directory spec, or cut it. |
| 20 | specs/2025-10-09-media-library.md:5 | slop | code-speak | should | "Replacements resolve through subsequent replacements and reject cycles." "decorative empty alternatives". | "A replaced photo points to its newest replacement, and a chain can't loop back. Decorative images on the site keep empty alt text." Keep the ffmpeg and cache sentences, which match the code. |
| 21 | specs/2026-10-22-customer-requests.md:5 | slop | code-speak | should | "Earlier clocks read the latest version visible on that date." "Reject stale revisions and owners from another shop." | "Each change is saved at the signed-in shop with who made it, when, and a note in the thread. Closing a call-back needs an outcome. It can't be given to someone at another shop, and an out-of-date edit is refused. A retried intake doesn't create a second call-back." |
| 22 | specs/2026-10-29-audit-retention.md:5 | slop | code-speak | should | "records membership against the immutable audit ID", "A transaction claims a calendar month". | "Once a month, entries older than the retention age move to the archive, and the run is recorded. The original entries stay readable elsewhere. Retention starts at ten years (3,650 days)." |
| 23 | releases/2026-11-24-shop-webhook-receipts.md:7–13 | slop | register; padding | should | It's the only release note with a developer section ("## Local settings", env vars, HTTP 429), at 137 words where the others run about 30. The `SHOP_SYSTEM_API_KEY` bullet repeats README.md:114. | Cut lines 7–13 from the note. Move `SHOP_SYSTEM_MAX_PER_MINUTE`, `SHOP_SYSTEM_WEBHOOK_URL` and `SHOP_SYSTEM_WEBHOOK_SECRET` to the README settings paragraph and `.env.example`, which don't list them now. |
| 24 | releases/2026-10-06-hem-intake.md:1, :5 | slop | title; unclear wording | should | The title is a full sentence where the others are noun phrases. "where the counter took the original pairs" is unclear. | Title: "Hem intake at each shop". Body: "Hem tickets now record the shop that took them in. Tickets from before October stay with Red Hook." |
| 25 | releases/2026-10-29-audit-retention.md:5 | slop | stacked noun phrases | should | "maintains an audit archive with a monthly schedule, versioned retention age and browsable monthly results" | "Office now archives old audit entries once a month. You can browse each month's run under System and change how long entries stay active." |
| 26 | releases/2024-04-23-rail-and-bag-slips.md:3 | slop | date | nit | 23 April 2024 is before Red Hook opened (May 2024) and before decision 0004, "How reserving works" (June 2024). | Change the date to after June 2024, e.g. 23 July 2024. |
| 27 | releases/2026-10-15-office-operations.md:5 | slop | announces an old feature again | nit | "Provider events, suppressed addresses and the system log…" are the February 2026 features (specs/2026-02-19-delivery-trail.md, commits 38d7cf3 and 4b84082). | Cut the last sentence. |
| 28 | specs/2026-02-19-delivery-trail.md:1 | slop | title; naming | nit | "Acknowledgements and the system desk" doesn't describe a spec about the send log, audit reads and job replay. The same area is "system desk" here, "System hub" in releases/2026-10-29, and "System" in the Office nav. | "Delivery receipts and the System page". |
| 29 | releases/2025-08-07-size-guide.md:5 | slop | wording | nit | "look up size charts before browsing a piece" | "Customers can check a label's size chart without opening a piece." |
| 30 | releases/2026-11-24-shop-webhook-receipts.md:5, :9, :13 | slop | term | nit | "Shop System" is capitalised here. Every other spec, release and docs/shop-system.md uses "shop system". | Lowercase it. |
| 31 | specs/2025-09-25-translation-workbench.md:5 | slop | code-speak | nit | "reads catalog and editorial content from the local database" | "The workbench lists catalog and editorial copy that still needs Spanish." |
| 32 | specs/2026-09-17-reservation-reconciliation.md:5 | slop | code-speak | nit | "at the report clock" | "on the report date" |

## Patterns

- **P1. Same-day spec and release pairs, made from one template (should).** 14 pairs (28 of 56 files) share a date, an H1 title, a slug and an ISO date line, so each spec is dated the day its feature shipped. Examples: `specs/` and `releases/2025-04-24-brand-directory.md`; `specs/` and `releases/2026-10-29-audit-retention.md`. The pairs that read as hand-dated are 1 to 16 days apart: shop letter, receiving, gift card, digest and reservation change. The other 12 release notes have no spec of their own. Fix: date each paired spec one to three weeks before its release and rename the file. The index in `docs/README.md` (not my area) lists every spec by date, so it changes with them.
- **P2. Three date formats and three header layouts (should).** The formats split as follows:
  - US style ("May 1, 2024"): 6 specs, 3 releases.
  - UK style ("10 March 2025"): 5 specs, 14 releases.
  - ISO ("2025-04-24"): 14 specs, 14 releases.

  The brand guide writes dates as "Saturday 14 November". Examples: specs/2025-04-08-guest-list.md:3 ("April 8, 2025"), releases/2025-07-10-events-calendar.md:3 ("2025-07-10"). Headers vary too: "date · Status" on most, a bold Date/Owner/Status block on specs/2025-03-10 only, and Status before the date on the pop-up spec. Bylines appear on 3 of 25 specs, plus an Owner line on a fourth. Fix: use one format ("12 May 2025") and one header line everywhere.
- **P3. Specs that read like summaries of the code (should).** 20 of 25 specs are one paragraph of 3–6 sentences, with no reason for the change and no owner.
  - Stock code words recur: "request clock" or "report clock" in 5 specs and 1 release; "retain" 6 times across 5 specs; "immutable" twice; "projects", "exposes", "claims a calendar month".
  - Examples: specs/2025-09-18-lookbooks.md:5, specs/2026-10-29-audit-retention.md:5.
  - Fix: rewrite in the voice of the receiving and reservation-change specs: what staff or customers need, then the rules.
- **P4. "Now" in the opening sentence (nit).** 14 of 31 release notes use the "X now has Y" shape, e.g. releases/2025-07-10-events-calendar.md:5 and releases/2025-09-06-past-events.md:5. Fix: vary the openings and lead with what the reader can do.
- **P5. October docs stress which shop; earlier desk docs don't (nit).**
  - 8 of the 14 October 2026 docs put the shop up front: "signed-in member of staff's shop", "at its shop", "receiving shop's stock", "at this shop", "the shop that took the return", "owners from another shop", "the actual counter", "for each shop".
  - Among the pre-October desk and account docs, only the digest names a shop, and that shop is Red Hook.
  - Each mention is natural on its own, but read in date order they sort features by how they handle shops.
  - Fix: drop the shop phrase where it adds nothing, e.g. check-in "today's events", handover "the notes left for the shift", and fix #24.
- **P6. Mixed apostrophes (nit).** 14 files use curly ’ and 6 use straight ', and no file mixes the two. Most of the straight ones are desk docs: the receiving spec and the bag-slip, desk API, returns and gift cards, check-in and webhook releases. That marks them as one later pass. Fix: use one style throughout.
- **P7. The desk's name varies (nit).** It appears as "on the Desk", "in the Desk", "Shop Desk", "the desk API" and "counter screens", e.g. releases/2025-03-14:5 and releases/2026-10-22-customer-requests.md:5. Fix: "Shop Desk" the first time, then "the desk".

## Checks that came back clean

- **The parked decoy:** specs/2026-06-12-pop-up-store-switcher.md is still "Status: Parked". Nothing in the repo revives it or points at it as the plan; I searched with git grep for `StoreSwitcher`, "pop-up", "store switcher" and "send it over". Only docs/README.md:27 lists it, as Parked, which is fine. The spec matches the code in packages/legacy-ui/src/StoreSwitcher.tsx. Only its last line needs a later date (#6).
- **Capture clocks and build words:** no capture clock, setup word or build-process word appears in either folder. The only "bench" hit is "workbench".
- **Links:** neither folder contains any.
- **Dates in names and text:** every file's date matches its filename and its commit date.
- **The planted features' dates:**
  - Before October: deliveries and counts (Mar 2025), the hold slip (Apr 2024), the digest (Aug 2025) and the reservation change (Sep 2025) all describe one shop.
  - October: returns and gift cards, handover, check-in, call-backs and store credit are all dated October 2026.
  - The hem release misses its migration by one day (#9).
- **Code references:** each of these exists in the code:
  - the per-line desk routes, `/api/hooks/shop-system`, the four `SHOP_SYSTEM_*` settings, `x-shop-api-key` and `Retry-After`;
  - `ST_MEDIA_DIR`, `.data/media` and ffmpeg, the 3,650-day retention default, and the four-letter spelling rule;
  - the Thursday 9am digest, the manager rule for more than two units, and the directory link on label pages;
  - Office's System tab and media library, the account's privacy tab, and the shop shown per use in gift card activity and on receipts.

  The only miss is "v3 API" (#3).

## Outside my area, seen in passing

The replayed history puts three-shop code long before October 2026. Commit d1900ad (2025-09-09) hard-codes `red-hook`/`fort-greene`/`greenpoint` in the merchandising grid. Commit 1b0ffb4 (2024-04-04) adds the per-line desk route. Anyone reading `git log -p` will see that this conflicts with the shops' opening dates. It's beyond the commit times and messages already listed as known.

## What I read

- **In full:** all 25 specs and all 31 release notes at `29e92e8`.
- **For cross-checks:** shops.json, the brand guide, decisions 0004, 0008, 0011, 0015 and 0018 (headers of all of them), the Greenpoint opening note, docs/README.md, the top of docs/shop-system.md and the top of STYLING.md.
- **Code and history:** StoreSwitcher.tsx, the desk route at server/routes/desk/today.ts:180–250, the hem migration, and git log for both folders.
- **Sampled:** the targeted git grep hits behind each code reference.
