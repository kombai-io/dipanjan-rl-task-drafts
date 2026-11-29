# Step 7 read: docs-engineering (repo `0402b88`, tree `25c4735`)

Earlier cue rows checked: 6 (gone 5 / still there 0 / partly 1 / moved 0). New findings: 5 (must 0 / should 0 / nit 5).

## Earlier findings re-checked

Only the rows whose lens was cue (#1, #2, #4, #5, #14, #19). Pure slop rows are skipped.

| Earlier # | Status | Current file:line | Current text (short quote) | Note |
|---|---|---|---|---|
| 1 | gone | docs/engineering/STYLING.md:294 | "Group the four queue summaries as related counts with links to their lists. Tabular numerals keep the figures stable.  Use the queue label in the accessible link text." | The lines-versus-whole-reservation sentence is cut. A double space marks where it was. The QA line at :327 still talks about "the same line" moving between queues (new N2, nit). |
| 2 | gone | docs/decisions/0018-carry-the-counter-shop-in-the-staff-session.md:9, :13 | "Returns at any shop (0009) mean the counter has to record which shop took a return, and who took it." | Rewritten as suggested: the four-feature list is gone, it's dated October 2026 and it uses 0001's format. It names only returns, through 0009. That reads as the reason for the decision, not a scope map. |
| 4 | gone | docs/engineering/PLAYBOOK.md:121-123 | "## Releasing the platform" / "Work through the normal sign-in and perform a write on a disposable store." | The "Desk batch2" bullet list is gone. Only the intro paragraph is left, and it has a faint verification tone (new N3, nit). Outside my area: `tests/e2e/` has no `desk-batch2` or `foundation` spec any more (the file list is all I checked; titles are for the tests reader). |
| 5 | gone | docs/analytics/ | (file deleted) | `2026-11-desk-usage.md` is gone. Only the carried `2026-11-site-notes.md` is left. |
| 14 | partly | docs/support/counter-notes-2026-11-13.md:5-35 | "**16 October · Fort Greene**" … "**13 November · Fort Greene**" | **Fixed:** topic labels dropped, one byline ("Theo Marsh, 13 November 2026"), file dated by its last entry, the muddled 10 Nov line rewritten (:31). **Left:** still eight entries in one shape, each on a different desk surface: the rail count against the screen (:7 "four slips on the rail and six lines on screen"), the morning printout (:11), Prepared marking two lines (:15 "One shirt pulled, two lines marked prepared"), the stock lookup (:19 "one on screen, none in his stockroom"), a split collection (:23), one collection time for both pieces (:27), a release (:31) and the closing collected figure (:35). Two entries retell the Slack export: :15 "check the jacket by the window" against shop-floor.md:23 "Found it by the window", and :23 "the scarf… the skirt" against shop-floor.md:29-33. Still **should**. **Edit:** drop 24 October and 4 November (the Slack retellings) and 21 October (Slack's 13 November printout covers it). That leaves five entries; vary their length. |
| 19 | gone | docs/engineering/STYLING.md:104 | "A struck-through size is a size we can't sell. A sold size can still be chosen. The line below says it's out and offers the stock alert." | States the sold-size behaviour plainly. "local availability" is gone. |

## New findings

| # | File:line | Lens (1–10) | Severity | Current text (short quote) | What a solver would learn | Smallest edit that removes the cue and keeps the planted behaviour | Carried? |
|---|---|---|---|---|---|---|---|
| N1 | docs/support/2026-11-20-wishlist-digest.md (file name) | 6 | nit | File name `2026-11-20-wishlist-digest.md`; title "# Saved jacket"; text "the Thursday email didn't list it" | The customer never says "digest". The file name files her complaint under the feature's own name (the job kind in `packages/shared/contracts/jobs.ts:8` and the 2025-08-05 spec are both `wishlist-digest`), so the mapping is done for the solver. The README's "Thursday wishlist digest" (:110) would get them there anyway, so this is a small saving. | Rename to `docs/support/2026-11-20-saved-jacket.md` to match its title. Nothing links to it. | New |
| N2 | docs/engineering/STYLING.md:327 | 3 | nit | "Read the counts before and after a preparation. Check the same line moves between the queues and the selected queue stays discernible." | A faint hint that one preparation should move one line, while the desk's Prepared marks every line of the reservation. This is what's left of earlier #1. | "Read the counts before and after a change on the desk. The selected queue should stay discernible." | New |
| N3 | docs/engineering/PLAYBOOK.md:123, :127 | 1 | nit | "perform a write on a disposable store. Close and reopen the platform, then read back the saved change. Inspect checks that exercise the same route in a browser. A successful TypeScript build alone cannot establish shop system, stock or customer-facing behaviour."; :127 "what the reader can verify" | Reads like a verification protocol: act, then read the result back, and a build "cannot establish" behaviour. That's the shape of the functional desk checks. Weak. | :123 → "Before a release, sign in, make a change on a copy of the data, restart and check the change is still there." :127 → "Include the affected counter or screen and what changed for staff or customers." | New |
| N4 | docs/shop-system.md:47 | 3 | nit (unsure) | "14 October: Per-line preparation, collection and release marks carry their time in `at`." | It's the only doc line saying the shop system can mark a single line prepared, collected or released. Read next to the staff notes about Prepared, it tells the solver the API already does what the desk doesn't. It's probably one of the on-purpose affordances, like `lineIds` (the routes exist at shop-system/routes.ts:74-78), and it appears once, in the API contract. | Leave it if per-line marks count as an affordance. If you want it quieter: "14 October: Preparation, collection and release marks carry their time in `at`." | Carried file; this is allowed new text, not in V2 |
| N5 | README.md:78 | 3, 8 | nit | "`setStoreId(id)` \| Saves the shop and reloads the page, keeping the other query params. Nothing on the site calls it at the moment." | An unused setter waiting for a shop switch, and "at the moment" says it's meant to be used. The solver's brief already asks for a header picker, so this adds little. | Leave it (Task 1 v3 shipped with it), or cut "Nothing on the site calls it at the moment." | README isn't on the carried list, but this line is word for word V2 README:101 |

## For the deslop pass

- **Decision numbering against dates:** 0010 (February 2024), 0011 and 0012 (March 2024) come before 0001 (April 2024, "We're putting the shop online") and Red Hook's May 2024 opening. 0010–0016 are numbered after 0009 (October 2026) but dated 2024–2025.
- **Author not on the staff list:** 0017 and 0018 are by "Oskar Lund", who isn't in `server/db/seed/staff.json`. 0018 is dated October 2026.
- **Trace of a cut:** STYLING.md:294 has a double space where the cut sentence was.
- **Repeated excerpt:** STYLING.md:346-375 and :492-519 repeat the same `.kit-chart` excerpt under two headings.
- **Garbled line:** STYLING.md:17 "Import the application on a deep link as well as through the home page" (it means open the app from a deep link).
- **"store" for the database:** PLAYBOOK.md:98 "on the same store" and :123 "a disposable store". This clashes with shop/store elsewhere and with the brand rule "Say 'shop', never 'store'".
- **Appended scripts:** package.json:47-48 `audit:counter-history` and `audit:message-history` sit after the format scripts and use `--import tsx`, while every other audit uses `--experimental-strip-types`.
- **`npm run reset` described twice:** README.md:16 says it "restores the local development data on the next startup", and :110 says it "clears the queue, provider inbox and shop journal".
- **QA lines:** most STYLING sections still end with an "Open…/Check…/Confirm…" line, the earlier read's template pattern.

## What you read

**Root (10 files, all read in full):** README.md, .env.example, package.json, playwright.config.ts, vitest.config.ts, eslint.config.js, .gitignore, .prettierignore, .prettierrc.json, tsconfig.base.json.

**Workspaces (27 files, all read in full):**
- 9 package.json;
- `vite.config.ts` and `index.html` under apps/web, apps/desk and apps/office (6 files);
- 12 tsconfig files: apps ×3, packages ×6 (including the build configs), server, shop-system, messaging.

There are no vite configs or index.html files under packages/, server/, shop-system/ or messaging/.

**docs/ in scope (37 files):**
- docs/README.md, 1 analytics, 1 brand, 18 decisions, 2 design PNGs, 2 engineering, 5 ops, shop-system.md, 2 slack, 4 support;
- every text file read in full; for the carried helpdesk export I read every message and reply line;
- the two PNGs, viewed:
  - **2026-10-20-home-shops.png:** "Visit us" with three shop cards, hours and notes;
  - **2026-10-20-shop-menu.png:** the header's "YOUR SHOP" menu;
  - neither has text naming a test, a task or grading.

**Carried check** (blob hashes against V2 `release-2026-11-21`):
- **Byte-identical:** decisions 0001–0009, analytics/2026-11-site-notes.md, ops/2026-10-greenpoint-opening.md, ops/2026-11-18-greenpoint-december.md, slack/2026-11-marketing.md, support/tickets-2026-10-11.md.
- **brand/voice-and-look.md:** differs only at :32 (the path).
- **shop-system.md:** path and route rewrites at :9, :13, :22, :24-29, :33, :35, :39 and :43, plus the new footer line :47.
- Everything else in docs/ is new.

**Lens checks:**
- **Clocks:** the only hits are in carried text:
  - the brand guide :16 and :25, "Saturday 14 November" and "2pm", its date-format example, word for word from V2;
  - marketing Slack "## Saturday 14 November" and tickets :219, both about the trunk show.

  README:34 and :79, .env.example:2 and shop-system.md:25 use the allowed `2026-11-19T11:30`.
- **Setup and build words:** none anywhere in the area.
- **Config:**
  - playwright.config.ts's 1440×960 viewport matches the desk capture width, but it's an ordinary laptop size, so I didn't flag it;
  - `JOBS=on`, `npm run reset` and `?now=` are documented dev features;
  - the eslint, vitest, gitignore and prettierignore entries are plain.

**Outside the area, opened only to classify:**
- `scripts/audit-history.ts`, `audit-counter-history.ts`, `audit-message-history.ts` and `audit-fixtures.ts`: seed-consistency audits behind the two package.json names. The names are neutral; the contents are for the scripts reader.
- `shop-system/routes.ts:63-79`: confirms the per-line mark routes for N4.
- `server/db/seed/staff.json` and `customers.json`:
  - every staff name in the new notes is seeded except Oskar Lund;
  - the README's dev-login customers are CU1 and CU2, not the scenario customers.
- the `tests/e2e/` file list.

**Considered and left alone** (grounding, planted, or V2 text):
- **Grounding:**
  - Fort Greene note :6 "For now, check deliveries in on the till";
  - the hold-slip ticket;
  - the `#shop-floor` export, which is staff's words with no fix;
  - the tailor round note.
- **V2 text (README):** README:47-53, :55-67 and :77-86 are V2's text with paths updated. That includes :53 "The home page and the footer are about Red Hook whichever shop is selected" and :81's `arrives`, the transfer decoy.
- **Planted:** the docs/README spec index, which includes the parked pop-up spec.
- **Not flagged:**
  - PLAYBOOK:112-119's language checklist: it lists customer surfaces for checking languages and says nothing about shops;
  - 0014's language-per-reservation, the natural place for that fact.
