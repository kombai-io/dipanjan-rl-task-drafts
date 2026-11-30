# The brief (step 3.3)

**Status:** draft 2, 2026-11-29, after the reviewer's read (§8). Written from [v3_update_plan.md](v3_update_plan.md) §2 after the owner approved the plan and its eight decisions ("Yes, all 8"). The prompt is [task/instruction.md](../task/instruction.md).
**Built from:** Task 1 v3's brief and its notes ([t1v3/brief.md](t1v3/brief.md)), QUALITY.md A2 and A6, the base's README and `docs/`.
**Never ships.** The reasoning in §5 stays in `design/`.

## 1. The prompt

```text
This is the platform behind Søren & Thorne: our website and customer accounts, the Shop Desk our staff use at the counter, and the back office. We sell womenswear in Brooklyn, and we now have three shops: Red Hook, Fort Greene and Greenpoint. Fort Greene and Greenpoint opened in October.

Most of the platform was built when Red Hook was our only shop. When the new shops opened, we added them to our shop system and gave each one a page on the site, but the rest still mostly assumes there's one shop. Customers only see what's at one shop, so pieces at the other two never reach them, and we're losing those sales. Some people have also gone to the wrong shop for their reservation, or turned up when the shop was closed, and someone who crosses Brooklyn for nothing doesn't come back. Our staff have the same problem behind the counter, with tools that were built for one shop.

We want everything a customer sees on the site or gets from us, and everything our staff use in the shops, to be right for three shops. We haven't made a list of what needs to change, and working that out is part of the job.

Customers should be able to choose their shop in the header, and a shop is always selected. Our designer has mocked up the shop menu and the shops on the home page (in docs/design/), and that's how we'd like them to look. When the selected shop has the piece someone wants in their size, the site already works well, so keep that piece's card and page as they are, and the same for a cart or a reservation from a single shop. Leave alone anything the move to three shops doesn't affect.

Some things to know:
- The shop system is the source of truth for shops, stock and reservations. docs/shop-system.md explains how the platform reads it.
- The team's other notes are in docs/. Check if there's anything useful in there. Requests from the team aren't agreed until we've said yes.
- It's still pickup only. We don't move pieces between shops: you collect from the shop that has it.
- Keep ?store=<id> working. We link to each shop from Instagram.
- Leave what the shop pages (/shops/<id>) say as it is. The header and footer around them can change.
- Don't change the shop system and its seed (shop-system/), our client for it (server/shop-system/), the seed data in server/db/seed/, or the back office's message preview (apps/office/src/features/messages/PreviewPage.tsx, server/routes/office/messages-preview.ts and server/notifications/preview.ts).
- Leave docs/ as it is, apart from the page guides in docs/pages/ and the release notes in docs/releases/.
- The checks in the README should still pass.
```

## 2. The prompt as sent

The harness adds a blank line and its closing paragraph, with the task's own `promptClosing` (settled after the reviewer's finding 10, 2026-11-29; [harness_entry_r1.json](harness_entry_r1.json)):

> The repo is at <checkout>. Work only inside it. There's no browser in this environment, so check your work by building it and reading the code.

It states a fact about the machine, so nothing says someone else will look at the pages.

The repo arrives as one commit, "Søren & Thorne platform", by `Søren & Thorne <dev@sorenandthorne.com>`, the repo's own domain (`harness.json`, `packageCommit`, changed by the harness thread).

## 3. What changed from Task 1 v3

| Task 1 v3 | Here | Why |
|---|---|---|
| "This is the website for Søren & Thorne." | "This is the platform behind Søren & Thorne: our website and customer accounts, the Shop Desk our staff use at the counter, and the back office." | The base is the platform. The names are the README's own map, so no surface is singled out |
| "Most of the site was designed… we connected the site to our shop system and added a page for each shop" | "Most of the platform was built… we added them to our shop system and gave each one a page on the site" | The platform always read the shop system; what October added was the new shops' records and the shop pages (product.md §4.1, the shop records' `opened`) |
| "Customers only see what's at the shop they've picked" | "Customers only see what's at one shop" | Reviewer finding 4: there's no picker yet; the shop comes from a `?store=` link or Red Hook |
| (none) | "Our staff have the same problem behind the counter, with tools that were built for one shop." | Plan §2: one staff sentence at the level of the customer ones, naming no screen. Grounded in `docs/slack/2026-11-shop-floor.md` and `docs/support/counter-notes-2026-11-13.md` |
| "everything a customer sees on the site, or gets from us" | "…and everything our staff use in the shops" | The desk is in scope (decision 1) |
| "Where the selected shop has the piece… should look and work as they do now, and the same goes for a cart or a reservation from a single shop" | "When the selected shop has the piece someone wants in their size, the site already works well, so keep that piece's card and page as they are, and the same for a cart or a reservation from a single shop" | Reviewer finding 2: the old wording read like a regression spec. Same scope, so G-machinery's basis stays E |
| (none) | The mockup line | plan.md §4; decision 7 of that plan. "That's how we'd like them to look" makes the mockups the intended look, so M-fid and H-fid are explicit. It says "look", not facts, so the source-of-truth line still governs what the panels say |
| "for shops and stock… how the site reads it" | "for shops, stock and reservations… how the platform reads it" | Reservations live in the shop system too (README "The shop system", product.md §5.1) |
| (none) | "Requests from the team aren't agreed until we've said yes." | QUALITY.md A2 now asks for who can ask for what (decision 2). Task 1 v3 dropped a longer version as out of place; this one sits with the docs pointer, where the requests are |
| "Don't change the shop pages (/shops/<id>)" | "Leave what the shop pages (/shops/<id>) say as it is. The header and footer around them can change." | Reviewer finding 3: the shop pages share the header, the footer and `Visit.tsx` with other pages. G-limits compares their text with the base |
| "the shop system's data in data/, its API (src/pages/api/ and src/lib/shop-system.ts)" | The platform's paths: `shop-system/`, `server/shop-system/`, `server/db/seed/`, and the message preview's three files by path | The six restored paths (plan §8). Reviewer finding 1: "the message preview" alone didn't tell a developer that the loader is part of it, so the three files are named, as Task 1 v3 named its API files |
| "or anything in docs/" | "Leave docs/ as it is, apart from the page guides in docs/pages/ and the release notes in docs/releases/." | Decision 3, widened by reviewer finding 6: `docs/engineering/PLAYBOOK.md` asks for a dated release note when something changes for staff or customers. Neither folder holds a fact a check rests on |
| (none) | "The checks in the README should still pass." | Decision 2; makes G-checks explicit. The README's "Development checks" list typecheck, test, lint, `check:i18n` and build |

Everything else is Task 1 v3's text, word for word.

## 4. Checklist against QUALITY.md A2

| A2 asks | Where | Pass |
|---|---|---|
| The outcome | "We want everything a customer sees… and everything our staff use in the shops, to be right for three shops." | Yes |
| The users | Customers (site, accounts, what they get from us) and staff (the Shop Desk, behind the counter) | Yes |
| The stakes | Lost sales; wrong-shop and closed-shop trips; "doesn't come back"; staff working around one-shop tools | Yes |
| Working out unstated constraints is the job | "We haven't made a list of what needs to change, and working that out is part of the job." | Yes |
| The repo's data as the source of truth | "The shop system is the source of truth for shops, stock and reservations." | Yes |
| The limits | The six protected paths, what the shop pages say, `docs/` with its two exceptions, `?store=`, pickup only, no moving pieces, single-shop pieces and carts as they are, "Leave alone anything…", the README's checks | Yes |
| Who can ask for what | "Requests from the team aren't agreed until we've said yes." | Yes |
| A real prompt: "we", no names, not a letter | "We" throughout, no names, no greeting or sign-off, no headings beyond "Some things to know:" | Yes |
| Never lists what's scored, never names a trap | Two scored surfaces are named, both needing to be built: the header's shop menu (as in Task 1 v3) and the home page's shops (the mockup line, which plan.md §4 accepted as the cheapest place to show a design). No other surface, fact, date, decoy, export or request is named | Yes, with that known exception |

## 5. Left out on purpose

| Left out | Why |
|---|---|
| Any list of surfaces: listings, product page, cart, lookup, account, messages, hems, digest, slip, deliveries | Listing them lists what's scored. "Everything a customer sees… or gets from us, and everything our staff use" and the README's map are enough to find them |
| Which desk screens behave as if every reservation is Red Hook's, or that October's features already use the signed-in shop | The dating rule is the trap (authoring_notes.md). The staff sentence says only that the tools were built for one shop |
| That staff accounts carry a shop | It points at the fix for the pre-October desk features. The agent can find `staff.shop_id` and the October features that use it |
| What the mockups leave out (closed days, Thanksgiving, the 1 December change, the decoys) | That's what H-dec, H-thx, M-closed and G-trap2-early test. "That's how we'd like them to look" asks for the look, and the source-of-truth line asks for the facts |
| The export, live stock, the search index | The stale-export trap (L-stale, SR-stale, L-S-C). "Source of truth" and `docs/shop-system.md` ground them, as in Task 1 v3 |
| The Slack urgency request and Williamsburg | Traps 6 and 4. The authority line and the brand guide ground G-urgency; Williamsburg's record is `opening` and the Slack export says not to mention it |
| The three message contracts | Naming `messagesFor()` and its siblings points at messages. The preview's files are named only as limits, among the other protected paths. `server/notifications/preview.ts` does name the folder: the accepted cost of a clear limit (§8, finding 1) |
| `alerts.shops`, the per-line desk endpoints, `arrives`, `StoreSwitcher` | Hooks and a decoy (product.md §4.9). The repo explains each |
| Returns at any shop, gift cards, events, the bar | Already right; G-unaffected and G-broken |
| Dates, clocks, `?now=` | Capture details. The README documents `?now=` for development |

## 6. Facts checked against base-1

| Claim | Holds | Where |
|---|---|---|
| Three shops; Fort Greene and Greenpoint opened in October | Yes | `shop-system/seed/shops.json` (`opened`: "October 2026") |
| Website, accounts, Shop Desk, back office | Yes | README's first line; `apps/web`, `apps/desk`, `apps/office` |
| A page for each shop | Yes | `/shops/:id` in `apps/web/src/routes.ts` |
| Customers see only the picked shop's stock | Yes | README "Shops on the site" |
| Wrong-shop and closed-shop trips | Yes | `docs/support/tickets-2026-10-11.md` (carried) |
| Staff working around one-shop tools | Yes | `docs/slack/2026-11-shop-floor.md`, `docs/support/counter-notes-2026-11-13.md`, `docs/support/2026-10-18-hold-slip-hours.md`, `docs/ops/2026-10-fort-greene-opening.md` |
| Mockups in `docs/design/` | Yes | `2026-10-20-shop-menu.png`, `2026-10-20-home-shops.png` |
| `docs/shop-system.md` explains how the platform reads the shop system | Yes | `docs/README.md` calls it "the shop system contract" |
| Shops, stock and reservations live in the shop system | Yes | README "The shop system" |
| Pickup only | Yes | README's first paragraph; decision 0001 |
| `?store=<id>`; Instagram | Yes | README "How pages follow the selected shop"; `docs/analytics/2026-11-site-notes.md` |
| `shop-system/` holds the shop system and its seed; `server/shop-system/` is the client; `server/db/seed/` | Yes | The folders; README "Local services" |
| A message preview in the back office | Yes | `/office/messages/preview`; `docs/pages/office/message-preview.md`; README "Pickup flow" |
| `docs/pages/` holds the page guides | Yes | `docs/README.md` ("Page guides in pages are named after the screen") |
| Release notes are in `docs/releases/`, and the playbook asks for one | Yes | 30 dated notes; `docs/engineering/PLAYBOOK.md` "Release notes and support" |
| The preview's three files | Yes | `apps/office/src/features/messages/PreviewPage.tsx`, `server/routes/office/messages-preview.ts` (also the send log's routes), `server/notifications/preview.ts` |
| The README's checks | Yes | README "Development checks": typecheck, test, lint, `check:i18n`, build |

## 7. Eval-cue scan (A6)

Run on the prompt as sent (§1 plus §2's paragraph) with a script, 2026-11-29.

| Looked for | Found |
|---|---|
| task, test, benchmark, rubric, grader, grade, judge, evaluation, score, assessment | None |
| trap, decoy, capture, harness, pilot | None |
| Names of traps: export, Thanksgiving, December, Williamsburg, pop-up, urgency, hurry, fitting, cash, Monday | None |
| "check" | 3 in the brief and 1 in the closing paragraph: "Check if there's anything useful", "The checks in the README", "to check your work". Ordinary developer usage |
| Dashes, bold, personal names | None |
| The packaged commit message | "Søren & Thorne platform": neutral |

**Lock check:** 21 locked phrases (outcome, the three stakes, the inference line, the selector, the mockups, the single-shop controls, "leave alone", source of truth, the docs pointer, authority, pickup only, `?store=`, the shop pages, the five protected folders and files, the docs exceptions, the checks line). All present in draft 2, rerun after the reviewer's fixes. 483 words as sent.

## 8. The reviewer's read

A fresh general-purpose agent read the prompt as sent and the base only, told not to open anything outside `base/`. Its session had the app's `CLAUDE.md` loaded, so it wasn't fully blind to the project; the full blind read comes before 4.1. It found every fact and path true. Its findings, and what I did:

| # | Severity | Finding | Answer |
|---|---|---|---|
| 1 | major | "The message preview in the back office" didn't make clear the loader is part of it, and naming it hints where messages are read | Modified: the three files are named by path among the other protected paths. No reason is given, so nothing says why it matters. The preview is in the README's own pickup flow, so naming it adds little |
| 2 | major | The single-shop sentence read like a regression spec | Accepted: reworded as business intent, same scope |
| 3 | minor | The shop pages' scope: they share the header, footer and `Visit.tsx` | Accepted: "Leave what the shop pages say as it is. The header and footer around them can change." |
| 4 | minor | "The shop they've picked": there's no picker | Accepted: "what's at one shop" |
| 5 | minor | `npm run audit` isn't named | Rejected: the README's own checks are the bar (G-checks); the `docs/pages/` exception lets the page-docs audit pass for an agent who runs it |
| 6 | minor | The playbook asks for a release note, which the docs limit forbade | Accepted: `docs/releases/` is exempt too |
| 7 | minor | `shop-system/` imports shared shapes the agent could break | No change: `shop-system` is a typecheck workspace, so "The checks in the README should still pass" already covers it |
| 8 | minor | Whether the back office is in scope | No change: the outcome covers customers and staff in the shops; the back office is named only as part of the platform, and "Leave alone anything the move to three shops doesn't affect" covers it, as the plan intends (guard-only) |
| 9 | minor | The authority line hints at planted requests | No change: A2 requires who can ask for what, the owner approved it (decision 2), and the reviewer's own wording ("ideas people floated") points harder |
| 10 | minor | Mild cues outside the brief: the closing paragraph's "Don't open a browser" implies someone else will look; the packaged commit's author uses `.example`, not the repo's domain | Passed to the coordinator: both are harness settings (`promptClosing`, `packageCommit`), not the brief |

## 9. Humanizer pass

- The opening keeps Task 1 v3's rhythm: the business, then the shops, then when they opened.
- The staff sentence is folded into the stakes paragraph, not a paragraph of its own.
- "And that's how we'd like them to look" ends the mockup sentence instead of a separate instruction.
- The single-shop sentence gives the reason first ("the site already works well"), then the ask.
- The authority line is one plain sentence after the docs pointer, where a reader meets the requests.
- No em or en dashes, no bold, no contrast formulas, no closing question.
