# Step 7a: UI pass on the Shop Desk and the back office

**Us only.** Not for Codex. The note to Codex is written from this, without the guardrail reasoning below.

| | |
|---|---|
| **Status** | **Landed.** Codex applied note 22 on 2026-11-28: V3's `main` is `c717479` (sole parent `0b25731`, tree `bde92fb`, main the only ref, worktree clean, `base_commit.txt` still `0402b88`). Its report (`wip/staff-frame_report.md`) has every check passing: 222 unit, 61/61 browser, 51,548 strict. **Our check of the tip:** the commit's diff is byte-identical to [staging/](staging/)'s patch. On a fresh clone of `c717479`, all 32 [screens/after](screens/after/) views are pixel-identical. Of the 60-screen survey, 56 are identical to the last prototype survey. The other four are later fixes or test data: the slip and return-receipt headings keep their paper size, chart dots are ink, and one suppression row came from test data in the older stack. Next: the owner reviews, then step 8. Earlier: pre-review and copy-in were review_log rounds 125–128 |
| **Decided** | The owner, 2026-11-28 ("Codex applies patch"): Codex applies our patch exactly as it is and commits it, rather than re-implementing from a description. Codex stays V3's only writer |
| **Owner** | The UI thread, under the author thread ("Søren & Thorne authoring step 7") |
| **Lands in** | One commit at V3's tip on top of note 21's four, before step 8's deslop edits. The freeze comes once, after step 8 |

## Staged for Codex

| File | SHA-256 |
|---|---|
| [staging/2026-11-28-22-staff-frame.md](staging/2026-11-28-22-staff-frame.md) (the note) | `04e1b3e874178d33631f0b385dbf10e8dd5b098e71d8c287f4b50fa49df16800` |
| [staging/2026-11-28-22-staff-frame.patch](staging/2026-11-28-22-staff-frame.patch) (the change) | `99f96f6a8e0f8c963d6e5d8029bd7c8edb9392f2b66e75de2bf737682feba099` |

- **The patch:** 20 files, +1,441/−257 against `0b25731`. It's the prototype below, plus kit docs and tests for `StaffShell`, `NavGroup` and `NavIcon`. It also brings `STYLING.md`'s quoted CSS back in line: 5 quoted blocks would have gone stale, and every quoted rule now matches the source verbatim. Line-chart dots stay in ink so the guide's sentence about them stays true, and only bars take `--wine`.
- **Checked on a fresh clone of V3 at `0b25731` with the patch applied:**
  - it applies cleanly;
  - `npm ci`, the build, typecheck, lint, the audits and `check:i18n` pass, with 1,889 keys in both locales;
  - unit tests: 222 of 222;
  - e2e, all 21 specs against `npm run start`: 61 of 61 with `SHOP_SYSTEM_MAX_PER_MINUTE=100000`.
- **The default sandbox limit trips at this tip.** At the default limit, a full run fails 4–6 tests late in the suite: `pickup.spec.ts` and two in `office-trading-and-studio.spec.ts`, with "The shop system is busy". Note 21's `office-operations.spec.ts` now calls the sandbox directly, which adds to the load. The reviewer confirmed the base fails the same way (5 of 61 at the default limit) and carried it as R139 to steps 8 and 10. The note tells Codex to raise the limit for its run.
- **Strict count:** 50,494 at `0b25731`, and 51,548 with the patch (+1,054). Counted with Codex's `count_lines.sh` and its bundled cloc, from a scratchpad copy.
- **Leak scan:** none of the patch's added lines or the note's text contains planning terms, trap words or names from our side. The only shop names are the rota's three, moved from its select into a list.
- **A slip on my side:** in one e2e run I didn't set `SANDBOX_PORT`. `office-operations.spec.ts` then posted one "line collected" call to the default port 4100, where another stack runs from V3's own folder. The sandbox rejected it, the test failed on that step, and V3's worktree stayed clean. The later runs set every port.

## The problem

The owner, 2026-11-28: the desk and the office "look absolutely minimal" and don't come across as credible software. What causes it:

1. **No app frame.** The nav is a row of text links: 14 on the desk, and two underlined rows on the office.
2. **Storefront display type in a tool.** Page titles run up to 64 px.
3. **Wasted width at 1440.** The office stops at 1200 px, left-aligned. The desk sits in a centred 1200 px column.
4. **No surfaces.** Nothing groups a filter bar, a table or a summary.
5. **Loose controls:**
   - filters float on their own, and "Table options" is plain text at the far right;
   - tool switches and audit records show as solid black buttons;
   - one-field searches stretch a black button full width;
   - textareas fall back to a monospace font;
   - the audit log and newsletter show raw ISO timestamps;
   - the rota prints the shop's id.
6. **Three CSS bugs:**
   - `var(--line)` is used 30 times in the kit's and the office's `work.css`, but it's never defined, so kit table rules, rota cells, chart baselines and file-drop borders vanish;
   - `.sr-only` is used by the kit's DataTable but never defined, so the merchandising grid shows its row-select labels;
   - chart bars are filled with `--ink` at 74% of their slot, so Trading reports draws black slabs.

## The approach

Central, not page by page. Colour tokens alone can't do it: the problem is structure, and §3 allows no new colours or fonts. Everything below uses existing tokens only, so §3 needs no edit.

1. **A shared shell in `@st/ui`** (`StaffShell`, `NavGroup`, `NavIcon`):
   - a black top bar: the brand, the app name, the person and Sign out;
   - a white sidebar with grouped links, each with a lucide icon (§3.3 already names lucide-react);
   - the page on a white canvas.

   The desk's `DeskApp` and the office's `StaffEntry` both use it. The office gains Sign out on its existing `/api/office/logout`.
2. **Central CSS in `packages/ui/src/staff.css`,** scoped to `.shell` so the storefront is untouched:
   - type on screen only: page titles 24 px/600, section titles 15 px/600. Print keeps its own sizes;
   - panels: white with a `--hair` border, for desk sections, kit tables, filter bars and charts;
   - tables: a `--field` header band in mono caps, row rules, row hover, underlined links, small secondary buttons in cells, times on one line;
   - fields and buttons at 36 px, textareas in the body font at full width, and a subtle border on secondary buttons;
   - forms:
     - toolbars (`desk-form-row`, `work-controls`, `office-operations-controls`, `office-message-controls`, `hem-controls`) sit in one row;
     - editors get 64 rem and plain forms 40 rem;
     - every field reserves a line for its message;
   - tabs for the office's sub-navigation, cards for a hub page with only links, and filter bars as one panel;
   - status pills from `--wine-ink`/`--wine` (overdue) and `--tag` (low stock).
3. **Desk CSS** (`apps/desk/src/styles.css`, `hems.css`):
   - the page head;
   - a connected KPI strip for the queue counts;
   - the counter strip, tabs and pills;
   - the record facts (customer, pickup) as two panels;
   - the form-summary column;
   - the print fixes.
4. **Small code changes in the office:**
   - audit, dead-letter, retention, suppression and newsletter times go through the existing `OfficeDate`, as a `render` or `content` cell. The raw value still sorts;
   - the rota's week label names the shop, from the same list as its select.
5. **The three bug fixes** above.

**Design decisions taken with the owner (2026-11-28):**
- **All white, not a grey canvas.** `--field` is warm, so it read as cream behind white panels. Hairlines carry the structure.
- **No thick selected bar on the tiles.** The queue counts are one strip with hairline dividers. The selected count gets a `--field` fill and a bold label.
- **References are dense, credible admin screens,** mainly Shopify's admin and Stripe (below), for layout only.

**Tried and dropped: a two-column reservation page** (facts in a side column, as Shopify does). The lines table got too narrow, and "Back to the floor" and "Cancelled" scrolled out of view. The per-line columns must stay visible as they are, so the facts sit as two panels above a full-width lines table.

## Prototype

- **Diff:** [prototype.patch](prototype.patch), against `0402b88`. 17 files, +1,355/−237 (+1,260/−142 ignoring whitespace): 998 changed lines of CSS and 594 of TS/TSX. Every line is counted UI code, so the strict count rises; re-count at the freeze.
- **Screens:**
  - `screens/before/` and `screens/after/`: 16 views at 1440, each in viewport and full-page versions. The desk is signed in as Jonas at Fort Greene and the office as Sofie, at `?now=2026-11-19T11:30`;
  - `screens/compare/`: 10 views side by side;
  - `screens/print/print-before-after.png`: the pick list, hold slip, round, return slip and hold rail in print mode, base against prototype.

  The scratchpad also has a full survey of 60 screens, not kept.
- **Checks, on the scratch clone, final state:**
  - typecheck, lint (Prettier and ESLint) and every audit pass;
  - unit tests: 219 of 219;
  - e2e, all 21 specs on fresh seed data: 60 of 61 in the full run. The one failure was "buyer compares trading periods", the same test at the same step as in the earlier run. That run showed it was the shop-system sandbox's per-minute rate limit ("The shop system is busy"). Rerun alone after a minute, the spec passes 4 of 4. The full run wasn't repeated on the base;
  - form probe: on 10 forms, the submit button stays put when errors appear (request, issue, gift card, hem intake, reservation note, delivery receipt, brand, product, collection, journal post);
  - print: the hold slip and return slip print as on the base, and the pick list, round and rail keep their content and sizes.

**Found on the way: forms that jump when you press submit.** The first e2e run failed two desk "create" forms (a customer request and a counter issue).
- **Cause:** blur re-validates and clears the error summary above the form, plus an inline field error. The button jumps up to 126 px between mouse-down and mouse-up, so the click lands on empty page.
- **Why the base passed:** its page was scrolled, so the browser's scroll adjustment kept the button under the pointer. The denser layout fits without scrolling and exposed the shift. It's a real misclick for staff, not just a test quirk.
- **The fix, CSS only:**
  - **every non-toolbar form:** each field reserves a line for its message;
  - **desk forms with a summary** (`desk-counter-form`, `desk-note-form`, `hem-intake`, the unclassed receive and return forms): the summary sits in a column beside the fields;
  - **toolbars:** a field message hangs under its field, and a form message follows the button.

  The note must carry this as a rule.
- **One more e2e lesson:** CSS `::after` text becomes part of a link's accessible name in Chromium. An arrow on the Reports hub cards broke an exact-name lookup, so the cards carry no generated text.

## Guardrails (the reason they exist stays here)

- **The counter strip** keeps Red Hook's name, address and hours, at the top of every desk page, as before (one line on screen, a block in print). The shell shows only the person's name and role. It never shows the session's shop, and nothing sets "Jonas Berg" beside "Red Hook".
- **No shop switcher** anywhere in the shell, though most retail admin references put a location picker in the sidebar.
- **Group labels name no shop:** Counter, Back room, Service, Shift; Communications, Team, Settings.
- **Stock** keeps one column headed Red Hook. **Deliveries** keeps its "Red Hook" label and "Shop Red Hook". **Customers** keeps "Red Hook" on purchases.
- **Reservation detail** keeps the whole-reservation buttons as one group. The lines table keeps all its per-line columns visible and has no row actions.
- **Today** has no shop column, filter or grouping.
- **The hold slip** prints as before. Its on-screen heading keeps its paper size.
- **`PreviewPage.tsx`** is untouched. Its form takes the toolbar style from CSS only.
- **The rota is already right per shop.** Only its label changes, from id to name.
- **E2E selectors** are kept: the navs are still labelled "Shop Desk" and "Back office", there's one `h1` per page, the icons are `aria-hidden`, and the labels and button names are unchanged.

## For the author thread: page guides

None needs an edit for accuracy. Two read slightly differently now, so they're optional:
- **`docs/pages/office/entry.md`** lists the office's links in the old order ("staff, newsletter and rota"). The sidebar now groups them: Newsletter sits under Communications, and Staff and Rota under Team.
- **`docs/pages/office/send-log.md`** has a step "Sign out and confirm that both views close". The office had no Sign out until now, so the step becomes possible.

The desk guides that mention the header and print (sign-in, today, picklist, reservation) still read true. Note 21 edits several of these guides. Re-check them against the post-note-21 text before the note.

## Still to do before the note

- Rebase onto V3's tip after note 21, re-run every check, and re-check each cited file.
- Kit page docs and tests for `StaffShell`, `NavGroup` and `NavIcon` (§3.1: every component has both).
- Optional: a shared office PageHeader (title, actions, tabs) in place of 21 raw `h1`s. CSS already covers the look, so it's cleanup, not a visual need.
- The Reports hub cards could carry a one-line description each, but that's new copy, so it waits for step 8.
- Decide with the author thread whether the note gives Codex this patch as a reference, or only the rules and the target screens.

## References (Mobbin)

- [Shopify, orders list](https://mobbin.com/screens/ed22dc70-0f9f-468f-9aa9-3e3dc43cc7c0?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp): the KPI strip, the toolbar inside the table panel, status pills
- [Shopify, order detail](https://mobbin.com/screens/f75c183f-66e8-4fd2-b692-a3411e95b4f1?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp): main column and a side column of facts
- [Shopify, edit order](https://mobbin.com/screens/ff1a8733-4b99-493a-bbe6-6256158d797f?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp): cards and a summary panel
- [Stripe, transactions](https://mobbin.com/screens/f706524f-2964-47a5-ba06-4fdf75779e0f?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp): a dense list, filter chips, tabs under the title
- [Stripe, Terminal orders](https://mobbin.com/screens/cd631da7-b35f-49d4-9323-adbb5d21e267?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp): the grouped sidebar
- [Productboard, feedback insights](https://mobbin.com/screens/c5a55b97-f1aa-4cfb-8349-b1eb3369f6f8?utm_source=claude&utm_medium=ai-assistant&utm_source_platform=mcp): KPI cards over a chart panel
