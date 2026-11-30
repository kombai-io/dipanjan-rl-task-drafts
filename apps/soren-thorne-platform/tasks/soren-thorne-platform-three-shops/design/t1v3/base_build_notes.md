# Step 1.2: building the v3 base

**What this is:** what was built for the Søren & Thorne v3 base, where it lives, and the small decisions taken while building it. Read it next to [repo_plan.md](repo_plan.md).

**Where things are:**

| What | Where |
|---|---|
| The new site repo | `<workspace>/20261108_Working Repos for RL Problems/1_V2. SørenAndThorne` (local only; no GitHub repo) |
| Setup-only tooling (never in the site repo) | [setup/](setup/): `data/build_data.py` (the shop-system seed), `images/` (Higgsfield prompts, a runner and its log), `history/build_history.py` (the git history) |
| Fact generator and its output | [facts/](facts/): `generate_facts.mjs`, `facts.json`, `facts.md`, `hand_check.md` |
| The old base | `1. SørenAndThorne` at `tasks-base`: untouched |

## What the base has

- **Shop system** (`data/shop-system/`, served by `src/pages/api/`):
  - 5 shop records: 3 open, the closed Fort Greene pop-up, and Williamsburg (opening).
  - The nightly export of 14 November, 2am.
  - 117 movements to 6 December: 87 sales, 18 deliveries, 9 holds and 3 releases.
  - 7 seeded reservations.
- **API routes:** `GET /api/shops`, `GET /api/stock?asOf=&slug=`, `GET`/`POST /api/reservations`, `POST /api/alerts`. Astro server routes through `@astrojs/node` 11.1.14 (pinned). `npm run build` then `npm run preview` serves pages and routes in one process.
- **Shared logic** in `src/lib/`:
  - `pickupWindow()` now honours holiday hours and scheduled changes.
  - `shopOn()`.
  - live stock;
  - time-zone conversion, so the server answers in New York time whatever its own zone.
- **Catalogue:** 40 products (24 new), with 24 new product photos and 2 shop photos from Higgsfield. That was 26 images at 7 credits each, about 182 credits.
- **Pages left in their one-shop state:** header, listing, product page (with a new back-in-stock alert), cart and confirmation, home Visit us, footer. Plus four features new in setup: a reservation lookup, customer messages (email and texts, with a preview page), a help page, and back-in-stock alerts.
- **Pages already right for three shops (guards):** shop pages (with photos, the December change and per-shop policies), gift cards, journal (three dated posts), events with venues.
- **Docs:** 16 files in `docs/`: the 12 planned in the repo plan, plus four short decision records (0003, 0005–0007) that fill the numbering gaps.
- **README:** rewritten as a working team's file. It also carries the design direction and conventions. The base has no `CLAUDE.md`: it was removed on 2026-11-22 (decision 12).

## Decisions taken while building

1. **The existing shop copy swap uses the shop's record as of today** (`shopOn(id, now())`). Without it, Greenpoint's product-page pickup box would show "closed Mon" after 1 December: a bug in setup code, not a one-shop assumption. Trap 2 now bites only on copy the agent writes itself.
2. **The home page's "View all N" count is computed from live stock.** The old `storeText().pieces` read the export, which would have planted a stale-export bug in setup code.
3. **Reservations hold stock.** Seeded reservations add `hold` movements (and `release` when uncollected), so a reserved piece isn't still shown as available. A reservation made during capture is held in memory only and doesn't move stock.
4. **The stale export stays honest.** Pages are built from the export for first paint, and client scripts swap in live stock and keep stock elements hidden until it arrives. `docs/shop-system.md` and the README both say live stock is authoritative.
5. **The local seed runs ahead of today.** The movement log and two reservations are dated after the last commit (to 6 December), so the December clock has data. The docs describe the local copy as the shop system's development seed, which runs a few weeks ahead so dates can be previewed with `?now=`.
6. **People** (used consistently in docs, journal and history):
   - Sofie Thorne, owner;
   - Theo Marsh, the developer;
   - Maya Lindqvist, Jonas Berg and Ines Holm, the managers;
   - Kat Delaney, the marketing contractor;
   - Priya Natarajan, the analyst.
7. **Time zones:** pages read `?now=` and reservation times in the browser's own zone, as before. The harness capture runs in New York time, so captures are right. Checking in a browser on Pacific time shows reservation times 3 hours early.
8. **History:** 35 commits from April 2024 to 20 November 2026, by Theo Marsh and Sofie Thorne. Most files enter in their final form, with earlier versions only of the README, products, shop records and brand guide, so intermediate commits don't all build. The tip commit, the only one the agent sees, is "README: preview command and what's where". The base tag is lightweight: `release-2026-11-20`.
   - **Verified** with a clone made the harness's way (depth 1, origin removed, tags deleted, gc). It has one commit and one branch (`main`), 107 files, builds clean, and serves every page and API route.
   - **Rebuilt 2026-11-22** (step 1.3, with the owner's OK) to fix the styling-hour line in the Slack export: Sofie now asks for the Greenpoint post. `.git` was recreated with the same script, and the tag was moved to tip `7934482`. Same 35 commits, messages, authors and dates, and the same tip message. `facts.json` is unchanged.
9. **The image scripts are setup-only**, in `setup/images/`. The README says product photos come from the studio.
10. **Owner instruction on Williamsburg:** the Slack export has Sofie saying not to mention Williamsburg publicly. Any customer-facing mention of it is therefore a guard, not just "offering it as a pickup option".

11. **The reviewer's fixes** (helpdesk volume, Slack, place ids, opening dates and the rest) are listed in [deslop_report.md](deslop_report.md).
12. **No `CLAUDE.md` in the base** (The owner, 2026-11-22).
    - **Why:** only Claude Code reads it, and inconsistently: the harness's task-runner is told to ignore it, but nested `CLAUDE.md` files can still be loaded. Other agents in Harbor and the cross-family checks never see it. It also carried a stale-export hint ("read stock with `fetchStock()`; the export is only for building pages") that the brief no longer gives.
    - **What moved:** its design direction and conventions went into the README's "Design and conventions" section. The live-stock note was already in the README's "The shop system" section.
    - **The rebuild:** history rebuilt with `build_history.py`, without the "Notes for working on the site" commit. That leaves 34 commits, with the same messages, authors and dates otherwise. The tag `release-2026-11-20` (lightweight) is now on tip `ae4c10f`, still "README: preview command and what's where".
    - **Verified:** the old and new tags differ only in `CLAUDE.md` (removed) and the README (the new section). `facts.json` is unchanged. A harness-style depth-1 clone has one commit, 106 files, and builds. The old `.git` is in the session scratchpad.
13. **The example time no longer matches a capture clock** (The owner, 2026-11-22; QC 6, raised in the 2.5a screen).
    - **Why:** the README's `?now=` example was `2026-11-14T14:00`, which is capture clock A to the minute. Three comments in `src/lib/time.ts`, one in `src/lib/shop-system.ts` and one in `docs/shop-system.md` used the same time. An agent could read it as a hint about when it will be checked.
    - **The change:** all six now read `2026-11-19T11:30`: a weekday morning inside the seed's range, with no capture, closure, holiday or scheduled change on it. Nothing else changed.
    - **The rebuild:** history rebuilt with `build_history.py`: the same 34 commits, messages, authors and dates, and the same tip message. The new tag `release-2026-11-21` (lightweight) went on tip `671b7c9`, then moved to `e85b8c9` with decision 14's tickets before any run used it. The old tag `release-2026-11-20` (`ae4c10f`) stays, so runs made on it can be replayed.
    - **Verified:** the two tags differ only in those six lines. No capture time (local or UTC) appears outside `data/`; inside it, only ordinary movements at 17:30Z and a dropped-clock reservation's `collectedAt`. `facts.json` (4 clocks, 122 invariants, 0 failed) and `facts/base_text.json` are unchanged, and the rubric lint passes. A harness-style depth-1 clone of the new tag has one commit, 106 files, and builds. The old `.git` is in the session scratchpad.
    - **For the harness:** the site entry's `tag` and `nowParamTags` move to `release-2026-11-21`, then a fresh floor run before any 2.5b run.
14. **Two support tickets for rubric revision 10** (The owner, 2026-11-22, "Yes, add them", in the rubric session; wording in [rev10_tickets.md](rev10_tickets.md), whose §4 says what they ground and stays out of the base).
    - **The change,** in `docs/support/tickets-2026-10-11.md`: the header's count goes from 37 to 39; a 1 November email (two pieces at two shops, one collected, the other back on the rail when its hold ended) goes between Dana W. and Leah N.; a 4 November DM (reserved at Red Hook, the site's default, then saw the piece at Fort Greene) goes between Rob K. and Carmen D.
    - **Deslop changes to the approved text:** the first customer is "Rosa M." instead of "Ines M.", because Ines Holm runs Greenpoint and signs the reply (IH). ML's reply loses its exclamation mark ("sorry about the trek."), since none of the export's 37 staff replies uses one.
    - **Checked against the base:** Greenpoint is ready from 12 on the next open day (`readyNextOpenDay`), so a Thursday-night reservation is ready Friday 12 and held until Sunday 12, as IH says. Red Hook is ready two hours after Friday's 11am opening and is open Saturday, so "could have done both then" holds. The site's default shop is Red Hook. The three pieces are in the catalogue, and neither name is used elsewhere in the repo. The confirmation email does say "48 hours" (with a time computed for Red Hook, the existing one-shop assumption that Hannah K.'s 14 October ticket already shows). No other file counts the tickets.
    - **Cue scan:** the new lines name no capture day, time, cart piece, Thanksgiving or test word. The only hit is the piece name "check trousers".
    - **The rebuild:** no harness run had used `release-2026-11-21`. History rebuilt with `build_history.py`; the tickets enter with the "Support log export" commit (16 November). Same 34 commits, messages, authors, dates and per-commit file lists. The tag moved to tip `e85b8c9`; `release-2026-11-20` (`ae4c10f`) stays.
    - **Verified:** against `671b7c9` only the ticket file differs; against `release-2026-11-20`, the ticket file and decision 13's six lines. No capture time outside `data/`. `facts.json` (4 clocks, 122 invariants, 0 failed) and `facts/base_text.json` are unchanged, and the rubric lint passes. A harness-style depth-1 clone has one commit (`e85b8c9`), one branch, no tags, 106 files, and builds. The `.git` from before is in the session scratchpad.
    - **Now frozen:** runs have used `release-2026-11-21` since 2026-11-22 (the floor `20261122-101703` and five Opus runs from 10:38). Any further change to the base, such as a rewording of decision 0008 for rubric revision 11, goes on a new tag, with the same rebuild and checks.

## Step 1.2's "done when", checked

| Condition | Status |
|---|---|
| Builds clean | Yes, in the repo and in a harness-style clone |
| The fact generator matches a hand check of 3 states | Yes ([facts/hand_check.md](facts/hand_check.md)); 75 invariants pass |
| Every affected surface still shows its one-shop assumption | Yes: the locked strings were checked by grep after the deslop and the reviewer fixes. S1's "linger" line was reworded but still implies a bar wherever you visit. |
| The deslop pass is done and no fact changed | Done. Facts unchanged apart from renamed reservation references. The owner's spot check is still to do. |

## Status

See [plan.md](../_wipFiles/plan.md) for where step 1.2 stands.
