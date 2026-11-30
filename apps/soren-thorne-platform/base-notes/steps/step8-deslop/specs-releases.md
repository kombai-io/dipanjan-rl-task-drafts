# Step 8 deslop: specs and releases (`docs/specs/`, 25; `docs/releases/`, 30) at `c717479`

- **Patch:** `<scratch>/…`
- **`git diff --shortstat`:** 27 files changed, 35 insertions(+), 33 deletions(-) (26 in my area, plus `docs/README.md`)
- **Count:** known items: 7 fixed here, 30 already fixed, 1 left. New edits: 9 groups.

Nothing in either folder is carried: V2 at `release-2026-11-21` has no `docs/specs/` or `docs/releases/`, and none of the sentences match V2 text. Line numbers are at the tip; every file is short (title on 1, header on 3, body from 5).

## Known items

| Item | Status on the tip | File:line | What I did |
|---|---|---|---|
| Size-guide release: "look up size charts before browsing a piece" (step 7 list; post-M4 #29) | Still there | releases/2025-08-07-size-guide.md:1, :5 | "You can check a label's size chart without opening a piece." Title "Size guide page", so it no longer copies the spec's title |
| "The buying desk" title (step 7 list) | Still there | specs/2025-09-09-merchandising-reports.md:1; docs/README.md:21 | "Merchandising grid and buying reports", matching the Office screen and the October release. Same in the index |
| Webhook release: stray last sentence, and "sales from an exchange" (step 7 list) | Still there | releases/2026-11-24-shop-webhook-receipts.md:5, :7 | Cut "Staff pages read live inventory…". Rewrote :5 from the code: the sandbox sends events for a received delivery and for the replacement piece in an exchange (`shop-system/ledger.ts:244`, `:315`, `retail.ts:282`). The ambiguous "retries delivery" became "tries again if the platform doesn't accept it" |
| Mixed apostrophes (step 7 list; post-M4 P6) | Still there: 7 files curly, 15 straight; the rest of `docs/` is almost all straight | specs/2025-05-29-guest-list.md:5; releases 2024-05-02, 2025-04-24, 2025-09-18-lookbook-studio, 2025-10-09, 2026-03-19, 2026-09-17 (all :5) | All straight now. I left the pop-up spec's curly double quotes and en dash (quoted UI copy in the parked spec, kept by §10.12) |
| Release-note openings (R108: 14 of 30 open "X now…") | Still there | 7 notes | 7 of 30 now open with "now". I reworded: first shop letter (Office as subject), book a shop event (imperative), past events, reconciliation ("New under Reports:"), check-in (word order), call-backs ("There's a call-back list…"), audit retention (dropped "now"). Hem intake and digest kept: §10.12 set their wording |
| Oskar Lund isn't on the staff list (step 7 list, docs line; six specs in my area) | Still there | specs 2025-03-03, 2025-05-12, 2026-02-19, 2026-09-03, 2026-10-13, 2026-10-19 (all :3) | Receiving went to Maya Lindqvist (Red Hook's manager, who writes the ops notes). The other five, all engineering rules, went to Theo Marsh |
| The desk named in different ways (post-M4 P7) | Partly: "Find a receipt from any shop in the Desk" | releases/2026-10-21-counter-returns-and-gift-cards.md:5 | "on the Desk", like the other notes. "newsletter desk" was cut in the first-letter rewrite (below) |
| Specs written as code summaries (post-M4 P3; R108 words) | Already fixed: no "request clock", "retain", "immutable", "worker", "renderer", "supersede", "stale" | none | Three leftovers fixed as new edits 5–8 |
| Same-day spec and release pairs (post-M4 P1) | Already fixed: gaps 9–17 days. 16 pairs still had identical titles | none | Dates untouched. Four release titles varied (edit 9) |
| Three date formats and header layouts (post-M4 P2) | Already fixed: "D Month YYYY" everywhere, one header per folder | none | None |
| Post-M4 slop rows #3–#10, #13–#28, #30–#32 | Already fixed (27 rows): desk-API note gone, merch and gift-card anachronisms gone, pop-up closing line dated September, store-credit sentence rewritten, hem date and title fixed, handover says "open issue", code-speak rewritten in 11 specs, webhook developer section cut, rail slip dated July 2024, office-tools re-announcement cut, delivery-trail title fixed, "Shop System" lowercased, "report clock" gone | various | None |
| Pop-up spec header ("Status: Parked" then date) (step 7 note) | Still there | specs/2026-06-12-pop-up-store-switcher.md:3–5 | Left. It's the parked decoy and §10.12 kept its lines 1–9 |

## Edits

| # | File:line | Kind | Before (short quote) | After (short quote) | Why it read as slop |
|---|---|---|---|---|---|
| 1 | releases/2025-08-07-size-guide.md:5 | tell | "look up size charts before browsing a piece" | "check a label's size chart without opening a piece" | Awkward, and "before browsing" says the wrong thing |
| 2 | specs/2025-09-09-merchandising-reports.md:1; docs/README.md:21 | wrong | "The buying desk" | "Merchandising grid and buying reports" | Matches neither the file, the screen nor the release, and "desk" clashes with Shop Desk |
| 3 | releases/2026-11-24-shop-webhook-receipts.md:5, :7 | wrong / unrelated | "sales from an exchange produce signed shop events… retries delivery… Staff pages read live inventory…" | "When a delivery is received, or an exchange hands over a replacement piece… tries again if the platform doesn't accept it… logs each event once, however many times it arrives." | Ambiguous trigger, "delivery" meaning two things, and a last sentence about something else |
| 4 | 6 specs:3 | wrong | "Oskar Lund" | "Maya Lindqvist" (receiving), "Theo Marsh" (5) | Author not on the staff list |
| 5 | specs/2026-10-19-audit-retention.md:5 | contradiction | "move to the archive… The original entries stay readable elsewhere." | "are archived… Archiving deletes nothing: archived entries keep their original values and stay searchable." | "Move" against "stay readable elsewhere" contradicts itself, and "elsewhere" is vague. The code only marks rows archived (`audit-retention.ts:56–63`), and the page guide says archived entries take the usual filters |
| 6 | specs/2025-09-03-lookbook-studio.md:5 | uniform | "A scheduled edition goes out as the version that was scheduled." | "An edition goes out as it was when it was scheduled." | Nearly the same sentence as the editing spec's "A scheduled post publishes the version that was scheduled". Same meaning, new wording |
| 7 | specs/2025-09-09-merchandising-reports.md:5 | tell | "…while planning a rail. The shop system records the stock." | "…live stock by size from the shop system while planning a rail." | A tacked-on fact sentence |
| 8 | specs/2025-09-26-media-library.md:5–7 | uniform / tell | one paragraph mixing the need and the cache; "ST_MEDIA_DIR can isolate the cache." | Split into two paragraphs; "Set ST_MEDIA_DIR to keep a separate cache." | Every spec was one block; this one reads better as the need, then a technical note. "Isolate" is vague |
| 9 | releases: events calendar :1, size guide :1, past events :1, lookbook studio :1 | uniform | "Events calendar", "Size guide", "Notes from past events", "Lookbook studio" | "Events by month", "Size guide page", "Past events archive", "Lookbooks in the content studio" | 16 of 19 spec–release pairs shared a title, like one template. Now 12 |
| 10 | releases/2024-05-02-first-shop-letter.md:5 | tell / opening | "The newsletter desk now keeps…" | "Office keeps subscriber consent, language and both editions of each letter together." | A "now" opening, and a second "desk" that isn't Shop Desk |
| 11 | releases/2025-09-06-past-events.md:5 | uniform / opening | "The programme now has an archive of past events with photographs and notes in English and Spanish." | "Events stay on the site after they happen, in an archive with…" | The same shape as the events-calendar note ("The events programme now has a month view in English and Spanish") |
| 12 | releases/2025-09-18-lookbook-studio.md:5 | tell | "The content studio supports drafting, scheduling and publishing lookbooks. Catalog staff can maintain…" | "Draft a lookbook, schedule it or publish it straight away. Catalog staff can also edit…" | "Supports" and "maintain" are stock verbs |
| 13 | releases: book a shop event, reconciliation, check-in, call-backs, audit retention (all :5) | uniform (openings) | "You can now save…", "Reports can now reconcile…", "The Desk now has…", "Shop Desk now keeps…", "Office now archives…" | "Save places…", "New under Reports: …checked against the till…", "The RSVP list for today's events at this shop is on the Desk.", "There's a call-back list on Shop Desk…", "Office archives…" | Part of the openings item. What each feature does is unchanged. The check-in note keeps "at this shop" word for word |
| 14 | specs/2025-07-22-size-guide.md:5 | tell | "the familiar general chart" | "the general chart" | Filler adjective |
| 15 | 7 files (listed under known items) | uniform | "guest’s", "reader’s", "label’s", "Catalog’s", "account’s", "day’s" | straight `'` | Part of the apostrophe item: files in one folder split between curly and straight |
| 16 | releases/2026-10-21-counter-returns-and-gift-cards.md:5 | tell | "from any shop in the Desk" | "from any shop on the Desk" | Part of the desk-naming item (P7) |

## Listed, not edited

- **The pop-up spec** (`specs/2026-06-12-pop-up-store-switcher.md`): its odd header, curly quotes and "Fort Greene pop-up" in a June 2026 doc. It's the planted decoy (product.md §4.9), and the name is the closed pop-up's own record, not the October shop.
- **Studio Kvist** writes four specs (size guide, lookbook studio, lookbooks, media library), and nothing else in the repo names it. As an outside studio it's plausible, so I left it. The media library spec's ffmpeg and cache-directory detail is odd for a design studio. If you want it on the staff list, give that spec to Theo Marsh.
- **The brand directory spec's last sentence** ("The label's profile includes its display name, city, country and directory link.") reads like a field list moved in from the old lookbook-studio spec. It's plain and accurate, so I left it.
- **The October notes' shop phrases** (handover "at its shop", check-in "at this shop", returns "receiving shop's stock"). Step 7 accepted them (P5). I didn't change them; they're part of the planted already-right features.
- **The hem intake and digest releases:** §10.12 dictates their text, so I left them, including the hem note's "now".
- **The webhook receipt log is write-only.** Nothing reads `shop_webhook_events`. That's the server area (step 7 seed list). The release now says only that the platform logs each event once, which is true.
- **Nothing for the UI thread,** and no seed or planted-part fixes.

## Cross-area

- **`docs/README.md:21`:** the spec index line, retitled to "Merchandising grid and buying reports" to match the spec. It's one line in the Specifications list. If the docs editor also touched that file, merge by hand.
- **Decisions 0017 and 0018** (docs editor's area) still name Oskar Lund. 0017 (February 2026) goes with the delivery-trail spec, which I gave to Theo Marsh. Theo Marsh for both decisions would keep the folders consistent.
- I touched no tests. No test, audit or script reads `docs/specs/` or `docs/releases/`. The only "suppression register" hit outside docs is a test-case name, so I left that phrase in the delivery-trail spec.

## Self-check

- **Cue words:** I grepped the patch's added lines for: task, agent, test, rubric, scor, captur, multi-shop, for now, still, TODO, not yet, supports, milestone, batch, phase, carried, padding, top-up, Codex, Claude, Fort Greene, Greenpoint, Red Hook, pop-up, every shop, each shop, three shops, this shop, signed-in, one shop.
- **Hits: two, both in text that was already there.**
  - The returns note, where only "in" became "on". It keeps "any shop", "receiving shop's stock" and "every shop".
  - The check-in note, where only the word order changed. It keeps "at this shop".
- **Everything else:**
  - No added line names a shop or the pop-up.
  - No dates changed, and no doc moved across June or October 2026.
  - No planted feature's note changed: the rail slips, receiving, digest and reservation-change releases and specs keep their wording apart from the receiving spec's author.
