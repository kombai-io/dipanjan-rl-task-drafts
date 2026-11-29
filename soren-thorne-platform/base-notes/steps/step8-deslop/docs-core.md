# Step 8 deslop: docs-core (V3 `c717479`, tree `bde92fb`)

- **Patch:** `<scratch>/…` (845 lines). It checks clean with `git apply --check` on a fresh clone of the tip.
- **Made with** `git add -A && git diff --cached -M`. The nine decision renames are staged, so a plain `git diff` would leave out the new files. The bodies are rewritten, so git shows each rename as a delete plus an add.
- **Shortstat:** 24 files changed, 202 insertions(+), 258 deletions(-).
- **Count:** 42 known items: 12 fixed here, 29 already fixed, 1 left. New edits: 24, in rows 5–13 of the Edits table. Rows 1–4 are fixes for known items.

## Known items

Line numbers on the left are from the tip. "Now" is the line in my clone.

| Item | Status on the tip | File:line | What you did |
|---|---|---|---|
| Decisions 0010–0016 are numbered after 0009 but dated Feb 2024 to Jun 2025, before 0001 (Apr 2024). 0017 is dated Feb 2026, also before 0008 and 0009 (Oct 2026) | Still there | docs/decisions/0010–0017, line 4 | Every decision from 0010 to 0018 is now dated **October 2026**, so number order matches date order. No file had to be renumbered. 0010's context says the setup goes back to 2024 and was never written down, which explains why so many records land in one month. The old dates also had 0010 (three apps) and 0011 (desk hand-over) before 0001's "We're putting the shop online" |
| "Oskar Lund" isn't on the staff list (`server/db/seed/staff.json`) | Still there | 0017:5, 0018:5 | Theo Marsh on both, matching B's choice for the specs. Neither decision is about receiving |
| Decision shapes (rounds 72–79): 0010–0018 all had the same 2/3/2-sentence shape, impersonal sentences like "An engineer changing a contract can typecheck its readers", and imperative "Keep…" titles. Also post_m4 #7 | Still there (the format part was already fixed) | 0010–0018 | Rewrote all nine in Theo's first-person "we/I", in the plain shape of 0001–0009, each with code facts I checked. Lengths and layouts vary: bullets in some, paragraphs in others, a two-paragraph context in 0010, one-line consequences in 0014 and 0015. Titles are now plain noun phrases or statements like the carried ones, with short slugs in 0001–0009's style (`0010-one-workspace.md` … `0018-staff-sign-in.md`). Nothing links to any of the old file names (grepped the whole clone). The meaning of 0013, 0015 (the export and search) and 0018 is kept sentence by sentence |
| STYLING double space where a sentence was cut | Still there | STYLING:294 (now :274) | Single space |
| STYLING repeats the `.kit-chart` excerpt | Still there | STYLING:359–382 and :505–528 | Dropped the second section ("Charts inside a report"). Its one fact that wasn't already in the first section went into "Displaying comparisons" (now :331): "Bars are wine, and the points and line are ink; the line keeps its weight when the chart scales." That matches step 7a's excerpt |
| STYLING garbled line: "Import the application on a deep link…" | Still there | STYLING:17 (now :19) | "Check a deep link as well as the home page: a native control should get the kit's font and colour on both." |
| STYLING: an "Open…/Check…/Confirm…" closing line on most sections (post_m4's section-template pattern) | Still there (24 of 25 sections) | STYLING throughout | Dropped 16. Kept 7 that carry a real check, reworded, and merged some into their paragraph: deep link (:19), skip link (:80), form fix (:164), dialogs (:168), cart in both orientations (:221), long staff name (:229), print preview (:390). Dropping step 7's queue line (:334) also removes the last of S7-12's wording |
| PLAYBOOK says "store" for the database | Still there | PLAYBOOK:98, :123 | "data directory" at :98. :123 is rewritten (next row) |
| PLAYBOOK "Releasing the platform" reads like a verification protocol | Still there | PLAYBOOK:123 | "Before a release, sign in on a copy of the data, save a change, restart and check the change is there. Then try the screens you changed in a browser." Cut "A successful TypeScript build alone cannot establish…" and the garbled "Inspect checks that exercise the same route" |
| `npm run reset` described two ways | Still there | README:16, :110 | One description at :16, checked against `scripts/reset.mjs`: "deletes the local database (the job queue with it), the messaging inbox and the shop journal, and the next start loads the seed again". Cut the :110 sentence |
| post_m4 #23: PLAYBOOK "formats a dated crop address" | Still there | PLAYBOOK:104–106 | Heading is now "Image descriptions and crops". The body says what `Photograph` (packages/ui) actually does: swaps in the change, picks the description for the page's language, and adds the clock to an `/api/` image URL |
| post_m4 pattern "one app, four names" (counter / desk) | Partly there | 0011:9, 0018:1,9,13,17, PLAYBOOK:127 | Engineering docs now say "the desk". Staff notes keep "the counter" and "the till" |
| post_m4 #3 (broken handler list), #12 (dumped lists) | Already fixed | PLAYBOOK:108–110 | None |
| post_m4 #6 (desk-usage note) | Already fixed (file deleted) | none | None |
| post_m4 #8 (STYLING §1–5), #10 (bare links), #11 (agreement drawer), #24 (`/* Announcement */`) | Already fixed | STYLING | None. #11's QA line is now dropped anyway |
| post_m4 #9 ("sold size treatment") | Already fixed | STYLING:104 on the tip | None. Planted wording, untouched |
| post_m4 #13 (shop-floor format) | Already fixed | slack/2026-11-shop-floor.md:49–53 | None |
| post_m4 #15, #16, #27, #28 (README facts, placement, title, System page) | Already fixed | README:3, :20, :93, :110 | None |
| post_m4 #17, #20, #21, #22 (PLAYBOOK migrations, six services, heading, npm lines) | Already fixed | PLAYBOOK:9, :46, :98 | None |
| post_m4 #18 (rota note), #32 (pipe titles), #33 (tailor byline) | Already fixed | docs/ops | None |
| post_m4 #25, #26 (docs/README kits, phrasing) | Already fixed | docs/README.md:3, :35 | None |
| post_m4 #29 (0011 dev clock example) | Already fixed | 0011 | None |
| post_m4 #30 (decision file names vs titles) | Already fixed | 0010–0018 | Renamed again, to short slugs that match the new titles (above) |
| post_m4 #31 (shop-system.md undated addendum) | Already fixed: one dated line at :47 | docs/shop-system.md (not in my area) | None |
| post_m4 #34, #35 (counter notes byline, file name, muddled line) | Already fixed | support/counter-notes-2026-11-13.md | None |
| post_m4 patterns: hard wrapping, curly quotes | Already fixed in this area | none | None. The only non-ASCII marks left are README:82's arrows, which are V2 text |
| post_m4 pattern: four formats in docs/support | Left | docs/support | The read marked it "not required". Three of the four are fine as staff voices |

The total of 42 counts every row above, with each grouped post_m4 row counted per item.

## Edits

| # | File:line | Kind | Before (short quote) | After (short quote) | Why it read as slop |
|---|---|---|---|---|---|
| 1 | 9 decisions, 0010–0018 | uniform / tell / wrong | 17 lines each; e.g. "Acceptance of an email or text is distinct from its delivery"; "Our send log shows the office who can retry a message" | e.g. 0017: "The provider accepting an email or a text doesn't mean it arrived. When a customer says their ready text never came, "we sent it" doesn't help anyone." | One template across nine files, written in an abstract register; one garbled sentence (0017). The dates contradicted the numbering. The author wasn't on the staff list |
| 2 | 0018:17 | wrong | "We can resume a shift at our assigned counter." | "A desk sign-in stays open for ten hours after the last request, which covers a shift." | Unclear. The new fact is from `server/lib/session.ts` (`deskIdleMs = 10h`, renewed on each request) |
| 3 | 0011, 0012, 0014, 0016, 0017 | tell | "A later collection mark does not close a line in an earlier view"; "A delayed send renders the reservation language independently of the operator viewing the log" | "A reservation read at an earlier time shows it as it stood then"; "`npm run check:i18n` fails when a key exists in one language and not the other" | Nominalised, impersonal consequences. The new ones name the real mechanisms: `apiPath`/`audit:api-clock`, `.data/db`, `apps/web/src/i18n`, the suppression list |
| 4 | STYLING: 16 sections | uniform | "Open…/Check…/Confirm…/Verify…" closer after every excerpt | Dropped. 7 kept, reworded | The same closer on every section (Known items) |
| 5 | STYLING:46, :82, :268 | tell (heading doesn't match content) | "Reading the hero and overlays"; "The product rail"; "Office forms and totals" | "Overlay colours"; "Product cards"; "Office filters and editors" | The sections cover overlay tokens, the card grid (`.product-grid`, not the rail) and filters and row errors (no totals) |
| 6 | STYLING:84 | wrong / tell | "Brand, name, colour and price travel with the garment. The four-column grid contracts at the kit breakpoint… so opening a drawer does not move the next card" | "…with the brand, name, colour and price inside it. The four-column grid drops to two at the kit breakpoint… so the grid doesn't shift as images load" | A drawer doesn't move cards; reserving the aspect ratio stops layout shift as images load. Two columns is checked against components.css:81 |
| 7 | STYLING:23, :127, :233, :270 | tell | "keep the reading measure usable"; "The selected thumbnail responds to selection state"; "Right-size the density to the work… retain… focus visibility"; "report an error independently of the rest of the register" | "stand in while the font files load"; cut; "Compact rows need clickable headings and a visible focus ring too"; "show its own error without disturbing the rest of the list" | Stock phrasing, a tautology, jargon |
| 8 | STYLING:3, :373 | wrong placement | Print section opened with "Check the colour, label and image-alt audits before merging a screen." | Moved to a one-line intro naming the three `npm run audit:*` commands | It had nothing to do with print |
| 9 | PLAYBOOK:29, :42, :64, :68 | tell | "A caller can supply asOf. ST_CLOCK supplies a default… The real clock supplies the ordinary shop day"; "A busy shop system can ask its caller to retry after a short wait"; "The schema ledger describes tables and columns. The seed version describes a successful data import"; "Exercise the ordinary route… the app used by the normal launcher" | Plain sentences that name `clock()`, 429 with `Retry-After` and the client's one retry for reads and keyed writes (`server/shop-system/client.ts:72-78`), `schema_migrations`/`seed_versions`, `packages/shared/contracts/` and `server/app.ts` | A forced parallel triad, and abstractions standing in for the facts |
| 10 | PLAYBOOK:15, :72, :116, :127 | tell | "in the now query parameter… Use apiPath"; "A page key must distinguish all inputs that can alter its response. In Office"; "Run npm run check:i18n"; "Include the affected counter or screen and what the reader can verify… Retain the original customer or staff wording" | "`?now=`… `apiPath`"; "A query key has to include everything that can change the response. In the office"; backticks; "Name the screen and say what's different… keep the customer's or staff member's own words" | Unformatted code names, a spec register, "counter" used for the app |
| 11 | README:108, :112 | tell (heading doesn't match content) | "### Jobs" and "### Local integrations" nested under "## Design and conventions" | "## Jobs", "## Local services" | Neither is a design convention |
| 12 | README:110 | tell | "Minute jobs send…"; "use their own requested run times"; "missed work stays available for explicit replay" | "go out from jobs that run every minute"; "run at the time they were requested for"; "Jobs that came due while the services were stopped are marked missed and don't run on their own; replay them from the office's System page" | Clipped jargon. Checked against `server/jobs/calendar.ts` and `queue.ts:markMissed` |
| 13 | docs/README.md:33; .env.example:7–10; counter-notes:15, :23 | tell / contradiction | "## Finding an operating decision" over a paragraph that covers four folders; a blank line splitting the six ports; "I asked Jonas to check the jacket by the window"; "I put her through to Maya" | "## Other folders"; ports grouped, blank line before `JOBS`; "Maya asked Jonas about the jacket, and he found it by the window"; "Ines could hand her the scarf, then put her through to Maya…" | The heading didn't match. The ports looked like a slip. Theo's notes contradicted the `#shop-floor` export on who did what: Maya messaged Jonas (24 Oct 13:06), and Maya told Ines "Put her through to me" (4 Nov). The grounding facts are unchanged: two lines prepared from one shirt, half an order at Franklin Street |

## Listed, not edited

- **Counter notes keep eight entries in one shape** (`**date · shop**` and two or three sentences). Step 7's L1 ruled to keep all eight as grounding. I fixed only the two pronoun contradictions.
- **The tailor-round note** (`docs/ops/2026-10-tailor-round.md`) is dated Tue 6 October and says the tailor visits all three shops "this week". Greenpoint's carried note of Thu 8 October is addressed to staff "before your first shift", so Greenpoint may not have been open on Wed 7 October. Low confidence, and the note is §10.3 grounding, so I left it.
- **Carried analytics note:** "Priya Natarajan" isn't on the staff list. It's word for word from V2, and she reads as an outside analyst. Leave.
- **Carried STYLING "Boxed account forms":** it names `audit:legacy-ui` in both its first and last sentences. I left it, because it describes the two kits (planted, §3.2).
- **For editor E, `scripts/reset.mjs`:** it refuses to run when `ST_MAIL_DIR` is set and deletes `.data/mail`, but nothing else in the clone reads `ST_MAIL_DIR` or writes `.data/mail`. It looks like an unused leftover.
- **README:78** `setStoreId` "Nothing on the site calls it at the moment": V2 text, left as L5.
- **For the UI thread:** nothing.

## Cross-area

- **docs/README.md:** B edited line 21 (the buying-desk index line). My only edit there is the heading at line 33. The hunks are separate, so they should merge cleanly. I left line 21 to B.
- **No other file outside my area was touched.** Only docs changed, so no test or audit asserts a string I changed. `scripts/` and `tests/` have no reference to README, decisions or the engineering docs.
- **Decision renames:** I grepped the whole clone for each old file name, for "0010"–"0018" and for `decisions/`. The only links found are `docs/README.md`'s link to the folder and `packages/shared/pickup.ts:72`'s link to 0008. Neither is affected.
- **Consistent with B:** 0017 and 0018 now name Theo Marsh, as B's specs do.

## Self-check

- **Cue words:** I grepped the patch's added lines, whole-word and case-insensitive, for task(s), agent(s), test(s), rubric(s), score/scoring, capture(s), screenshot, "for now", still, TODO, "not yet", milestone(s), batch(es), phase(s), carried, padding, top-up, Codex, Claude. **One hit:** PLAYBOOK:68, "test it through a client, including the denied, missing and invalid cases". That's ordinary advice on testing a new endpoint, reworded from the existing "Exercise the ordinary route through a client and cover the denied, missing and invalid cases".
- **Shop names:** "Fort Greene", "Greenpoint", "Red Hook" and "pop-up" have **no hits** in added lines. The counter-notes headers that name shops are unchanged context.
- **Other words checked:** yet, later, until, lines, whole, split, per line, counter, store. Only neutral hits: "hours later" for the job send (0014), "later pages" (PLAYBOOK:15), "line chart" (STYLING), and the unchanged "two lines marked prepared".
- **Date rule:** the decisions are now dated October 2026 and name no shop. No new date before October 2026 names Fort Greene or Greenpoint. No clock time was added.
- **Planted text:** I didn't touch README's "Shops on the site", its client exports table or line 71 (the export behind builds and search). STYLING "Selecting a size" and the legacy-kit section are unchanged. 0013 and 0015 say what they said before (the export as a snapshot; search built from the export, may not be reservable; live stock on listings, product pages and reservations). 0018 keeps step 7's context and decision sentences, with "counter" changed to "desk" and no list of features.
- **Excerpts:** every STYLING and PLAYBOOK code excerpt still matches its source file verbatim (scripted check).
