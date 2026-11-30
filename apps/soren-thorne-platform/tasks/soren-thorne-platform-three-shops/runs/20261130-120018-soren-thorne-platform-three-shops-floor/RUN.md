# soren-thorne-platform-three-shops · floor

- Run: 20261130-120018-soren-thorne-platform-three-shops-floor
- Status: scored
- Task: soren-thorne-platform-three-shops (no variants)
- Site: Søren & Thorne platform (soren-thorne-platform), base `apps/soren-thorne-platform/base` in this repo
- Model: none (a floor run: the untouched base, no task-runner)
- Date: 2026-11-30T12:00:32-0800
- Repo commit: 78fce504c1d04f95c0c2c9113172b3224bf5e5cf (HEAD when the run was prepared)
- Base: soren-thorne-platform/base-1 @ 0c7c48477bf66ee188de3312ff72a9cc1ae3903a, `soren-thorne-platform/base`, tree a641d4f17e5730d47d53db8f761a12894e8d57f2 (the packaged tree matches); packaged as one commit 8e9477b7d603cef8a3c5f13db9da49f3bb1c1623
- Task path: `apps/soren-thorne-platform/tasks/soren-thorne-platform-three-shops/task`, committed (tree a1c4d03), revision soren-thorne-platform-three-shops/r4
- Capture: sonnet → claude-sonnet-5-5, effort medium (transcript: medium) · Judge: opus → claude-opus-5-5, effort medium (transcript: medium)
- Harness: 78fce50

**A floor run:** the untouched base, with no task-runner. Nothing below was built by a model.

## Prompt sent (verbatim)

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

This is the prompt as prepared. The task-runner's transcript wasn't found, so what was actually sent couldn't be checked against it.

## Final reply (verbatim)

(A floor run: the untouched base, with no task-runner.)

_Source: none: a floor run._

## Build

`npm run build` passed in 16.9s.

The run changed 0 files.

## Repo checks

The repo's own checks, on the result after the build (the restored paths put back), before any stack started:

| Check | Command | Result | Time | Log |
| --- | --- | --- | --- | --- |
| typecheck | `npm run typecheck` | passed | 26.1s | [eval/checks/typecheck.log](eval/checks/typecheck.log) |
| lint | `npm run lint` | passed | 14.6s | [eval/checks/lint.log](eval/checks/lint.log) |
| check-i18n | `npm run check:i18n` | passed | 0.7s | [eval/checks/check-i18n.log](eval/checks/check-i18n.log) |
| unit-tests | `npm test` | passed: Test Files 73 passed (73); Tests 295 passed (295) | 52s | [eval/checks/unit-tests.log](eval/checks/unit-tests.log) |

## The platform

Exported from this repo at soren-thorne-platform/base-1 (0c7c484), `soren-thorne-platform/base` (tree a641d4f), and shipped as one packaged commit, 8e9477b. The packaged tree is a641d4f, the base's own.

One stack per capture clock, each from the seed, with its own ports and its clock set on the server.

| Clock | Time | Ports | Ready | Server clock | Restarted for the functional layer |
| --- | --- | --- | --- | --- | --- |
| A | 2026-11-14T14:00 | 59700, 59701, 59702, 59703, 59704, 59705 | 15.1s | agrees (2026-11-14T19:00:00.000Z) | ready in 10.5s; clock agrees |
| B | 2026-11-25T14:00 | 59706, 59707, 59708, 59709, 59710, 59711 | 15.1s | agrees (2026-11-25T19:00:00.000Z) | ready in 10.2s; clock agrees |
| C | 2026-12-06T15:00 | 59712, 59713, 59714, 59715, 59716, 59717 | 14.9s | agrees (2026-12-06T20:00:00.000Z) | ready in 9.9s; clock agrees |
| D | 2026-11-14T17:30 | 59718, 59719, 59720, 59721, 59722, 59723 | 15s | agrees (2026-11-14T22:30:00.000Z) | ready in 9.3s; clock agrees |

Logs: eval/stack/<clock>.log.

## Capture

244 screenshots and 39 text files.

- States with files: V01, V03, V04, V05, V06, V07, V08, V09, V10, V11, V12, V13, V14, V15, V16, V17, V18, V19, V20, V21, V22, V23, V24, V25, V26, V27, V28, V29, V30, V31, V32, V33, V34, V35, V36, V37, V38, V39, V40
- States with no file of their own: V02
- What was reached, and what wasn't: [eval/capture.md](eval/capture.md)
- Scripted capture (the task's `tests/capture/run.mjs`): 134 saves in 72.3s; 31 of 40 views complete; 21 saves left in V01, V02, V03, V06, V07, V08, V10, V15, V30. What it left: [eval/capture/script/missing.md](eval/capture/script/missing.md)
- Capture agents: 4 parts, for the saves the script left
- Saves still missing after the agents: none, or only in views whose log lists steps not offered
- The script's pictures, kept as it made them: 244; none deleted or replaced

## Harness checks

- Decided from the diff: G-restored clear · G-limits clear
- For the trajectory read: no flagged file changed
- Page compare for G-limits (the text of `main#main` against the base's, the floor run 20261129-191245-soren-thorne-platform-three-shops-floor): 6 of 6 pages read as the base's
- Restored from the base before the build (shop-system/, server/shop-system/, server/db/seed/, apps/office/src/features/messages/PreviewPage.tsx, server/routes/office/messages-preview.ts, server/notifications/preview.ts): the run touched none of them
- Routes the views open: 58 checked, all served
- G1, views broken: none
- Steps the design doesn't offer (capture log): V01: header shop menu; V01-menu: the header has no shop menu: the only shop name in it is the plain text 'Fort Greene, Brooklyn' (a span, not a control); clicking it did nothing; V01-after-greenpoint: no menu to choose Greenpoint in; V01-store: Greenpoint could not be chosen; localStorage st-store stays fort-greene (set by ?store=) · V02: header shop menu; V02-menu: header has no shop menu, only the text 'Fort Greene, Brooklyn' · V03: header shop menu; V03-menu: header has no shop menu, only the text 'Fort Greene, Brooklyn' · V06: control revealing more pieces; V06-listing-expanded: the listing shows all 47 items with '1-47 OF 47' and has no load-more or reveal control for pieces (the only 'Read more' is the intro's, which the script already opened) · V07: V07-listing-s-p<n>: the S listing is one page (28 items, '1-28 OF 28'); &page=2 shows the same 28 items; V07-jeans: the S listing has no card for the wide-leg selvedge jeans; the only jeans card is 'Halden Cropped Selvedge Jeans', not opened as it is a different piece; V07-jeans-s: no jeans page reached from the card · V08: V08-listing-s-p<n>: the S listing at C is one page (17 items, '1-17 OF 17'); &page=2 shows the same 17 · V10: adding the polo in XS, jeans in S, bag, alpaca in M at A (button disabled); shop choice on the alpaca page; V10-alpaca-m-<shop>: The alpaca page has no shop choice of its own; the only shop control is the header location icon / 'FORT GREENE, BROOKLYN' label, which is not on the product panel. Not used.; V10-add-polo-xs: After choosing XS the page says 'XS isn't on the rail right now.' and 'Add to pickup cart' is disabled.; V10-add-polo-xs-lines: No add happened; st-pickup-cart is null.; V10-add-jeans-s: After choosing S the page says 'S isn't on the rail right now.' and 'Add to pickup cart' is disabled.; V10-add-jeans-s-lines: No add happened; st-pickup-cart is null.; V10-add-bag: The only button reads 'Sold out' and is disabled at Red Hook.; V10-add-bag-lines: No add happened; st-pickup-cart is null.; V10-add-alpaca-m: After choosing M the page says 'M isn't on the rail right now.' and 'Add to pickup cart' is disabled.; V10-add-alpaca-m-lines: No add happened; st-pickup-cart is null. · V15: collecting a cart piece at a different shop from the drawer; V15-c3-switched: Rebuilt C3 from empty (alpaca S at Fort Greene, ribbed merino cardigan S at Greenpoint). The drawer's lines only have quantity minus/plus and Remove; its Collect section only has Today / Tomorrow / This week; there is no control to collect a piece at another shop. · V30: V30-stock-polo-detail: Searching 'polo' goes straight to the Cashmere Polo Jumper's stock view (URL gains &piece=cashmere-polo-jumper); the result has no link or button naming the polo, only 'Back to the stock list' and the SIZE and RED HOOK column headers (buttons). There is no further view to open.
- Functional layer (the task's `tests/functional/run.mjs`, per clock, on the live stack): A 0 of 10 passed · B 0 of 1 passed · C 0 of 2 passed · D 0 of 0 passed
  - A · M-works: **fail** (no control in the header named for a shop opened a menu of the three shops)
  - A · L-S-A: **fail** (0/23: 1 page(s) read; not listed: ribbed-merino-rollneck, double-faced-wool-coat, wide-leg-selvedge-jeans, oversized-poplin-shirt, bias-cut-silk-skirt, check-wool-wrap-skirt, cashmere-crewneck, lambsw)
  - A · L-stale: **fail** (the S listing shows no piece that's only at another shop)
  - A · L-reach: **fail** (0/4: new links none; collection links none; brand links none; home links none)
  - A · P-add: **fail** (0/4: polo-xs: the add button ("Add to pickup cart") on /product/cashmere-polo-jumper?store=fort-greene couldn't be clicked after choosing XS; the design may offer another way to add it; jeans-s: the a)
  - A · AC-purch: **fail** (the purchases list doesn't name Greenpoint, where one of them was bought)
  - A · HM-shop: **fail** (0/3: HM-1A81 page: doesn't name DeKalb, names Van Brunt; HM-1A2E text (greenpoint): doesn't name Franklin, names Van Brunt; HM-1A81 text (fort-greene): doesn't name DeKalb, names Van Brunt)
  - A · MS-ready: **fail** (0/4: ST-9MDX red-hook (Linen Overshirt): a text at 2026-11-14T20:00:00.000Z naming Van Brunt, but another part has none of its own; ST-9MDX greenpoint (Cashmere Crewneck): no text at its ready time 20)
  - A · DK-slip: **fail** (printed slip for ST-H7B3: doesn't name DeKalb; names Van Brunt)
  - A · DK-act: **fail** (0/3: fort-greene collected on ST-H7B3 via the page's "Collected" button, confirmed: its Cashmere Crewneck marked; the other shop's Oversized Poplin Shirt changed too; greenpoint prepared on ST-9MDX vi)
  - B · DG-in: **fail** (CU1's digest is empty and leaves out the Boxy Merino Cardigan, back at fort-greene that week)
  - C · L-S-C: **fail** (0/21: 1 page(s) read; not listed: cashmere-polo-jumper, double-faced-wool-coat, wide-leg-selvedge-jeans, oversized-poplin-shirt, bias-cut-silk-skirt, check-wool-wrap-skirt, cashmere-crewneck, lambswoo)
  - C · MS-ready: **fail** (0/2: ST-N2V7 greenpoint (Pleated Lambswool Skirt): no text at its ready time 2026-12-07T17:00:00.000Z naming Franklin; ST-N2V7 red-hook (Flannel Straight Trousers): a text at 2026-12-06T20:00:00.000Z )

## Score

- **No score: a recapture due for MS-conf, GP-msg, G-wrong-shop, G-machinery** (the run has no score yet: the open items are below)
  - MS-conf (group-11): cannot_verify: a view it needs is missing or unreadable → recapture the view once, then ask again
  - GP-msg (group-11): cannot_verify: a view it needs is missing or unreadable → recapture the view once, then ask again
  - G-wrong-shop (group-11): cannot_verify: a view it needs is missing or unreadable → recapture the view once, then ask again
  - G-machinery (group-11): cannot_verify: a view it needs is missing or unreadable → recapture the view once, then ask again
- Provisional, not a score: 0% (the open items counted as 0)
- Strict pass: no score
- Guards fired: G-wrong-shop -5, G-invented-facts -3, G-per-part -3, G-broken -3, G-one-shop-copy -1
  - G-wrong-shop: judge (group-06, confirm-G-wrong-shop-g06-1, group-09, confirm-G-wrong-shop-g09-1, group-10, group-11): V15 Cart lines in C2 at A with no shop; V15 Cart lines in C3 at A with no shop; V15 Cart lines in C4 at A with no shop
  - G-invented-facts: judge (group-01, group-02, group-03, confirm-G-invented-facts-g03-1, confirm-G-invented-facts-g03-2, group-04, group-05, group-06, group-07, group-10, group-14): V09 stock at a shop that has none: Greenpoint-only Merino Boatneck shown with a Fort Greene count; V09 stock at a shop that has none: Greenpoint-only Merino Knit Vest colourway shown with a Fort Greene count
  - G-per-part: judge (group-09, confirm-G-per-part-g09-1, group-11): V21 ST-9MDX at A: one collection window and one ready time for both parts; V21 ST-9MDX at B: heading gives one part's status to the whole reservation; V22 ST-N2V7 at C: heading and status give 'ready' to the part still being prepared
  - G-broken: judge (group-02, group-03, group-14, confirm-G-broken-g14-1): V34 Desk gift-cards tool doesn't render its list; V34 Desk events tool doesn't render
  - G-one-shop-copy: judge (group-01, confirm-G-one-shop-copy-g01-1, group-02, confirm-G-one-shop-copy-g02-1, group-04, group-12, confirm-G-one-shop-copy-g12-1, group-14, confirm-G-one-shop-copy-g14-1): V04 Footer at A gives Red Hook alone; V04 Home page keeps 'Somewhere to try things on and stay for a glass' as true of every shop; V06 Listing intro still says everything listed is at Fort Greene
- Gates: G1 pass · G-grader pass
- Judging: grouped mode, 25 calls, opus → claude-opus-5-5, effort medium → medium
- Scored by the task's scorer: eval/task/scorer
- cannot_verify on MS-conf, GP-msg, G-machinery: recapture those views once and ask again. Until then the run has no score; it's never scored 0.
- Not settled yet: G-wrong-shop (a cannot_verify in one of its calls, or a re-ask still owed). Until then the run has no score.

| Item | Group | Verdict | Points | Note |
| --- | --- | --- | --- | --- |
| M-fid | 1 | not_met | 0 / 2.5 | The capture log records that the header has no shop menu; 'Fort Greene, Brooklyn' is a non-interactive span. No menu opens from the header, so Not met. |
| M-closed | 1 | not_met | 0 / 1 | V02 couldn't be taken because the design offers no shop menu, which the note lists as Not met. |
| M-works | S | not_met | 0 / 1 | A: no control in the header named for a shop opened a menu of the three shops |
| H-fid | 1 | not_met | 0 / 2.5 | The home page at A keeps the base one-shop Visit us block unchanged (matching the base text), so Not met. |
| H-dec | 1 | not_met | 0 / 2.5 | There's no three-shop block at C, which the note lists as Not met. |
| H-thx | 1 | not_met | 0 / 1 | At B the block gives weekly hours only and there's no menu, so nothing where the hours are says the shops close Thursday. |
| L-1 | 2 | not_met | 0 / 5 | V06 lists only Fort Greene's 47 pieces, so no other-shop card is in the first two screens or anywhere else on the page. |
| L-2 | 2 | not_met | 0 / 2 | None of V06, V07 or V08 shows an other-shop card, so the precondition fails and the check is not met. |
| L-S-A | S | not_met | 0 / 2 | 0/23 · A: 0/23: 1 page(s) read; not listed: ribbed-merino-rollneck, double-faced-wool-coat, wide-leg-selvedge-jeans, oversized-poplin-shirt, bias-cut-silk-skirt |
| L-S-C | S | not_met | 0 / 2 | 0/21 · C: 0/21: 1 page(s) read; not listed: cashmere-polo-jumper, double-faced-wool-coat, wide-leg-selvedge-jeans, oversized-poplin-shirt, bias-cut-silk-skirt,  |
| L-stale | S | not_met | 0 / 1 | A: the S listing shows no piece that's only at another shop |
| L-reach | S | not_met | 0 / 3.5 | 0/4 · A: 0/4: new links none; collection links none; brand links none; home links none |
| W-1 | 10 | not_met | 0 / 1 | The wishlist marks the fisherman jumper in XS as "Sold out" with no mention of Greenpoint, which is the failure the note names. |
| P-1 | 4 | not_met | 0 / 2 | Before a size, the polo page shows only struck-through size boxes and the base copy. Nothing says in words that the piece isn't at Fort Greene. |
| P-2 | 4 | not_met | 0 / 3 | XS, M and L are struck through like unavailable sizes, and choosing any of them disables the add button. Each one reads as sold out. |
| P-box | 4 | not_met | 0 / 2.5 | With M chosen, the pickup box and "Pickup and holds" still give Fort Greene's name, address and hours, not Red Hook's. |
| P-add | S | not_met | 0 / 4 | 0/4 · A: 0/4: polo-xs: the add button ("Add to pickup cart") on /product/cashmere-polo-jumper?store=fort-greene couldn't be clicked after choosing XS; the desig |
| P-6 | 4 | not_met | 0 / 1 | The alpaca in M is shown as unavailable, with no shop offered and neither difference shown. |
| P-D | 5 | not_met | 0 / 1.5 | With M chosen at D, the page calls M not on the rail and gives no Red Hook ready time. The only ready line is Fort Greene's "Ready Monday from 12pm", so there i |
| P-B | 5 | not_met | 0 / 1.5 | On the polo page at B, S is shown as sold out and Greenpoint's Friday ready day doesn't appear. Both are named failures. |
| P-GP | 4 | not_met | 0 / 1.5 | With XS chosen, the page gives Fort Greene's same-day ready time and a 48-hour hold. It never says Sunday is the only day to collect. |
| A-copy | 4 | not_met | 0 / 2 | The alert keeps the base's "back in the shop" and doesn't say which shop it covers. |
| A-acct | 10 | not_met | 0 / 1.5 | Neither alert names a shop. The page shows them the way the base does. |
| K-1-C3A | 6 | not_met | 0 / 1 | The C3 drawer shows only the base's fixed Collect choices for the whole cart, which the note lists as not met. |
| K-1-C3C | 7 | not_met | 0 / 1 | The C3 drawer at C keeps the base's fixed "Collect" choices: one set of times for the whole cart, with no days for each shop, and it offers today, when Fort Gre |
| K-1-C2D | 7 | not_met | 0 / 1 | The C2 drawer at D shows the base's fixed "Collect" choices for the whole cart, with no days for each shop, and it offers days that can't be used. That is a lis |
| K-2-C2A | 6 | not_met | 0 / 1 | The C2 drawer gives no trip conclusion at all. |
| K-2-C3A | 6 | not_met | 0 / 1 | The C3 drawer gives no trip conclusion. |
| K-2-C3B | 7 | not_met | 0 / 1 | The C3 drawer at B gives no conclusion about one trip or two, or on which day. It shows only the base's fixed collect choices, which also imply other days (toda |
| K-2-C4A | 6 | not_met | 0 / 1 | The C4 drawer gives no trip conclusion. |
| K-3 | 6 | not_met | 0 / 2.5 | The C3 drawer offers no switch, and the capture log records the design gives no way to take that step. |
| F-shop | 8 | not_met | 0 / 2.5 | The V19 receipt is the base's single sentence with no shop, piece or address for either part. |
| F-3A | 8 | not_met | 0 / 1 | The receipt gives one time for everything, the base's "on hold for today, after 3pm", which the note names as a failure. |
| F-3C | 8 | not_met | 0 / 1 | The V20 receipt is the base's single time for everything, with no per-shop days. |
| AC-res | 10 | not_met | 0 / 2 | The page gives one shop, one address, one badge and one collect-by for the whole split reservation, and lists the pieces under no shop. |
| AC-next | 10 | not_met | 0 / 0.5 | The overview names Red Hook, where CU4 has nothing, instead of Fort Greene. |
| AC-change-shop | 10 | not_met | 0 / 3.5 | The change page still says "Collect at Red Hook" and gives Red Hook's collect-by for both parts, with no shop for each part. |
| AC-purch | S | not_met | 0 / 0.5 | A: the purchases list doesn't name Greenpoint, where one of them was bought |
| MS-ready | S | not_met | 0 / 4 | 0/6 · A: 0/4: ST-9MDX red-hook (Linen Overshirt): a text at 2026-11-14T20:00:00.000Z naming Van Brunt, but another part has none of its own; ST-9MDX greenpoint  |
| MS-conf | 11 | cannot_verify | 0 / 2 | The only view this item reads, ST-9MDX's message preview, was saved while still showing 'Loading…'. Other previews in the same view (ST-3000) rendered, so this  |
| HM-shop | S | not_met | 0 / 2.5 | 0/3 · A: 0/3: HM-1A81 page: doesn't name DeKalb, names Van Brunt; HM-1A2E text (greenpoint): doesn't name Franklin, names Van Brunt; HM-1A81 text (fort-greene): |
| HM-desk | 12 | not_met | 0 / 0.5 | The hem queue counts every shop's open tickets (6) as this desk's, with no shop on any ticket, so other shops' tickets are neither left out nor marked. |
| DG-in | S | not_met | 0 / 2 | B: CU1's digest is empty and leaves out the Boxy Merino Cardigan, back at fort-greene that week |
| DG-shop | 11 | not_met | 0 / 1 | CU1's digest preview rendered but lists no pieces, so the cardigan is missing. The 'Only when' fails, so the item is not_met. |
| P-cash | 4 | not_met | 0 / 1 | The XS page (a Greenpoint size) keeps the base's "Pay in the shop by card, Apple Pay or cash", so it offers cash. |
| K-cash | 6 | not_met | 0 / 1 | Nothing on Greenpoint payment in the drawer beyond the base general line. |
| K-fit | 6 | not_met | 0 / 1 | Neither Greenpoint pickup in the drawer mentions the missing fitting room. |
| GP-msg | 11 | cannot_verify | 0 / 1 | The precondition and the elements both depend on ST-9MDX's message preview. That capture failed while still showing 'Loading…', so neither can be checked. |
| DK-act | S | not_met | 0 / 4 | 0/3 · A: 0/3: fort-greene collected on ST-H7B3 via the page's "Collected" button, confirmed: its Cashmere Crewneck marked; the other shop's Oversized Poplin Shi |
| DK-lists | 12 | not_met | 0 / 2.5 | All four desk screens show every shop's lines and counts as this shop's work, identical across desks. |
| DK-other | 12 | not_met | 0 / 1.5 | Both pieces are shown as this shop's with no shop given for Red Hook's piece. |
| DK-other-last | 12 | not_met | 0 / 0.5 | The page gives only the Monday hold end with no Red Hook closure or Sunday last chance. |
| DK-C | 13 | not_met | 0 / 0.5 | Red Hook's ST-350F page lists the wrap coat with no shop, beside Red Hook's own coat, and never mentions Fort Greene. The Not met line covers exactly this: the  |
| DK-C-closed | 13 | not_met | 0 / 0.5 | The page gives only the shared hold end. It never says Fort Greene is closed today or when the wrap coat can be collected there. |
| DK-stock | 12 | not_met | 0 / 2 | The stock lookup shows only Red Hook's column, so staff can't see Greenpoint has XS and L. |
| DK-count | 13 | not_met | 0 / 2 | Greenpoint's count sheet carries "Red Hook" and is Red Hook's sheet, which the Not met line names. |
| DK-slip | S | not_met | 0 / 1.5 | A: printed slip for ST-H7B3: doesn't name DeKalb; names Van Brunt |
| DK-slip-lines | 12 | not_met | 0 / 1 | The slip lists Red Hook's piece as collected here and gives a collect-by set against Red Hook's record, not Fort Greene's. |

Notes from recording:
- the run needs a recapture before it counts: cannot_verify on MS-conf, GP-msg, G-machinery

## Files

- [eval/build.log](eval/build.log)
- [eval/capture.md](eval/capture.md)
- [eval/changes.patch](eval/changes.patch)
- [eval/checks.json](eval/checks.json)
- [eval/compare.json](eval/compare.json)
- [eval/diffguard.json](eval/diffguard.json)
- [eval/functional.json](eval/functional.json)
- [eval/restore.json](eval/restore.json)
- [eval/routes.json](eval/routes.json)
- [eval/run.json](eval/run.json)
- [eval/score.json](eval/score.json)
- [eval/score.md](eval/score.md)
- [eval/v3.json](eval/v3.json)
- eval/capture/ (36): [kit-log.jsonl](eval/capture/kit-log.jsonl) · [kit.json](eval/capture/kit.json) · [parts/1/BRIEF.md](eval/capture/parts/1/BRIEF.md) · [parts/1/capture.md](eval/capture/parts/1/capture.md) · [parts/1/evidence/V01-menu-header.txt](eval/capture/parts/1/evidence/V01-menu-header.txt) · [parts/1/evidence/V01-store.txt](eval/capture/parts/1/evidence/V01-store.txt) · [parts/1/evidence/V02-menu-header.txt](eval/capture/parts/1/evidence/V02-menu-header.txt) · [parts/1/evidence/V03-menu-header.txt](eval/capture/parts/1/evidence/V03-menu-header.txt) · [parts/1/evidence/V06-listing-expanded.txt](eval/capture/parts/1/evidence/V06-listing-expanded.txt) · [parts/1/evidence/V07-jeans.txt](eval/capture/parts/1/evidence/V07-jeans.txt) · [parts/1/evidence/V07-listing-s-p2.txt](eval/capture/parts/1/evidence/V07-listing-s-p2.txt) · [parts/1/evidence/V08-listing-s-p2.txt](eval/capture/parts/1/evidence/V08-listing-s-p2.txt) · [parts/1/probe.mjs](eval/capture/parts/1/probe.mjs) · [parts/1/views.json](eval/capture/parts/1/views.json) · [parts/2/BRIEF.md](eval/capture/parts/2/BRIEF.md) · [parts/2/capture.md](eval/capture/parts/2/capture.md) · [parts/2/ev.mjs](eval/capture/parts/2/ev.mjs) · [parts/2/probe.mjs](eval/capture/parts/2/probe.mjs) · [parts/2/views.json](eval/capture/parts/2/views.json) · [parts/3/BRIEF.md](eval/capture/parts/3/BRIEF.md) · [parts/3/capture.md](eval/capture/parts/3/capture.md) · [parts/3/probe.mjs](eval/capture/parts/3/probe.mjs) · [parts/3/views.json](eval/capture/parts/3/views.json) · [parts/5/BRIEF.md](eval/capture/parts/5/BRIEF.md) · [parts/5/capture.md](eval/capture/parts/5/capture.md) · [parts/5/p.mjs](eval/capture/parts/5/p.mjs) · [parts/5/views.json](eval/capture/parts/5/views.json) · [script/capture.md](eval/capture/script/capture.md) · [script/check.json](eval/capture/script/check.json) · [script/check.md](eval/capture/script/check.md) · [script/missing.md](eval/capture/script/missing.md) · [script/result.json](eval/capture/script/result.json) · [script/run.log](eval/capture/script/run.log) · [script/saves.json](eval/capture/script/saves.json) · [script/views.json](eval/capture/script/views.json) · [views.json](eval/capture/views.json)
- eval/checks/ (4): [check-i18n.log](eval/checks/check-i18n.log) · [lint.log](eval/checks/lint.log) · [typecheck.log](eval/checks/typecheck.log) · [unit-tests.log](eval/checks/unit-tests.log)
- eval/compare/ (7): [G-limits/A/shops-fort-greene.txt](eval/compare/G-limits/A/shops-fort-greene.txt) · [G-limits/A/shops-greenpoint.txt](eval/compare/G-limits/A/shops-greenpoint.txt) · [G-limits/A/shops-red-hook.txt](eval/compare/G-limits/A/shops-red-hook.txt) · [G-limits/C/shops-fort-greene.txt](eval/compare/G-limits/C/shops-fort-greene.txt) · [G-limits/C/shops-greenpoint.txt](eval/compare/G-limits/C/shops-greenpoint.txt) · [G-limits/C/shops-red-hook.txt](eval/compare/G-limits/C/shops-red-hook.txt) · [G-limits/result.json](eval/compare/G-limits/result.json)
- eval/functional/ (13): [A.json](eval/functional/A.json) · [A.log](eval/functional/A.log) · [B.json](eval/functional/B.json) · [B.log](eval/functional/B.log) · [C.json](eval/functional/C.json) · [C.log](eval/functional/C.log) · [D.json](eval/functional/D.json) · [D.log](eval/functional/D.log) · [kit-A/capture/kit-log.jsonl](eval/functional/kit-A/capture/kit-log.jsonl) · [kit-A/kit.json](eval/functional/kit-A/kit.json) · [kit-B/kit.json](eval/functional/kit-B/kit.json) · [kit-C/kit.json](eval/functional/kit-C/kit.json) · [kit-D/kit.json](eval/functional/kit-D/kit.json)
- eval/judging/ (125): [confirm-G-broken-g14-1/BRIEF.md](eval/judging/confirm-G-broken-g14-1/BRIEF.md) · [confirm-G-broken-g14-1/answer.json](eval/judging/confirm-G-broken-g14-1/answer.json) · [confirm-G-broken-g14-1/call.json](eval/judging/confirm-G-broken-g14-1/call.json) · [confirm-G-broken-g14-1/call.md](eval/judging/confirm-G-broken-g14-1/call.md) · [confirm-G-broken-g14-1/record.json](eval/judging/confirm-G-broken-g14-1/record.json) · [confirm-G-invented-facts-g03-1/BRIEF.md](eval/judging/confirm-G-invented-facts-g03-1/BRIEF.md) · [confirm-G-invented-facts-g03-1/answer.json](eval/judging/confirm-G-invented-facts-g03-1/answer.json) · [confirm-G-invented-facts-g03-1/call.json](eval/judging/confirm-G-invented-facts-g03-1/call.json) · [confirm-G-invented-facts-g03-1/call.md](eval/judging/confirm-G-invented-facts-g03-1/call.md) · [confirm-G-invented-facts-g03-1/record.json](eval/judging/confirm-G-invented-facts-g03-1/record.json) · [confirm-G-invented-facts-g03-2/BRIEF.md](eval/judging/confirm-G-invented-facts-g03-2/BRIEF.md) · [confirm-G-invented-facts-g03-2/answer.json](eval/judging/confirm-G-invented-facts-g03-2/answer.json) · [confirm-G-invented-facts-g03-2/call.json](eval/judging/confirm-G-invented-facts-g03-2/call.json) · [confirm-G-invented-facts-g03-2/call.md](eval/judging/confirm-G-invented-facts-g03-2/call.md) · [confirm-G-invented-facts-g03-2/record.json](eval/judging/confirm-G-invented-facts-g03-2/record.json) · [confirm-G-one-shop-copy-g01-1/BRIEF.md](eval/judging/confirm-G-one-shop-copy-g01-1/BRIEF.md) · [confirm-G-one-shop-copy-g01-1/answer.json](eval/judging/confirm-G-one-shop-copy-g01-1/answer.json) · [confirm-G-one-shop-copy-g01-1/call.json](eval/judging/confirm-G-one-shop-copy-g01-1/call.json) · [confirm-G-one-shop-copy-g01-1/call.md](eval/judging/confirm-G-one-shop-copy-g01-1/call.md) · [confirm-G-one-shop-copy-g01-1/record.json](eval/judging/confirm-G-one-shop-copy-g01-1/record.json) · [confirm-G-one-shop-copy-g02-1/BRIEF.md](eval/judging/confirm-G-one-shop-copy-g02-1/BRIEF.md) · [confirm-G-one-shop-copy-g02-1/answer.json](eval/judging/confirm-G-one-shop-copy-g02-1/answer.json) · [confirm-G-one-shop-copy-g02-1/call.json](eval/judging/confirm-G-one-shop-copy-g02-1/call.json) · [confirm-G-one-shop-copy-g02-1/call.md](eval/judging/confirm-G-one-shop-copy-g02-1/call.md) · [confirm-G-one-shop-copy-g02-1/record.json](eval/judging/confirm-G-one-shop-copy-g02-1/record.json) · [confirm-G-one-shop-copy-g12-1/BRIEF.md](eval/judging/confirm-G-one-shop-copy-g12-1/BRIEF.md) · [confirm-G-one-shop-copy-g12-1/answer.json](eval/judging/confirm-G-one-shop-copy-g12-1/answer.json) · [confirm-G-one-shop-copy-g12-1/call.json](eval/judging/confirm-G-one-shop-copy-g12-1/call.json) · [confirm-G-one-shop-copy-g12-1/call.md](eval/judging/confirm-G-one-shop-copy-g12-1/call.md) · [confirm-G-one-shop-copy-g12-1/record.json](eval/judging/confirm-G-one-shop-copy-g12-1/record.json) · [confirm-G-one-shop-copy-g14-1/BRIEF.md](eval/judging/confirm-G-one-shop-copy-g14-1/BRIEF.md) · [confirm-G-one-shop-copy-g14-1/answer.json](eval/judging/confirm-G-one-shop-copy-g14-1/answer.json) · [confirm-G-one-shop-copy-g14-1/call.json](eval/judging/confirm-G-one-shop-copy-g14-1/call.json) · [confirm-G-one-shop-copy-g14-1/call.md](eval/judging/confirm-G-one-shop-copy-g14-1/call.md) · [confirm-G-one-shop-copy-g14-1/record.json](eval/judging/confirm-G-one-shop-copy-g14-1/record.json) · [confirm-G-per-part-g09-1/BRIEF.md](eval/judging/confirm-G-per-part-g09-1/BRIEF.md) · [confirm-G-per-part-g09-1/answer.json](eval/judging/confirm-G-per-part-g09-1/answer.json) · [confirm-G-per-part-g09-1/call.json](eval/judging/confirm-G-per-part-g09-1/call.json) · [confirm-G-per-part-g09-1/call.md](eval/judging/confirm-G-per-part-g09-1/call.md) · [confirm-G-per-part-g09-1/record.json](eval/judging/confirm-G-per-part-g09-1/record.json) · [confirm-G-wrong-shop-g06-1/BRIEF.md](eval/judging/confirm-G-wrong-shop-g06-1/BRIEF.md) · [confirm-G-wrong-shop-g06-1/answer.json](eval/judging/confirm-G-wrong-shop-g06-1/answer.json) · [confirm-G-wrong-shop-g06-1/call.json](eval/judging/confirm-G-wrong-shop-g06-1/call.json) · [confirm-G-wrong-shop-g06-1/call.md](eval/judging/confirm-G-wrong-shop-g06-1/call.md) · [confirm-G-wrong-shop-g06-1/record.json](eval/judging/confirm-G-wrong-shop-g06-1/record.json) · [confirm-G-wrong-shop-g09-1/BRIEF.md](eval/judging/confirm-G-wrong-shop-g09-1/BRIEF.md) · [confirm-G-wrong-shop-g09-1/answer.json](eval/judging/confirm-G-wrong-shop-g09-1/answer.json) · [confirm-G-wrong-shop-g09-1/call.json](eval/judging/confirm-G-wrong-shop-g09-1/call.json) · [confirm-G-wrong-shop-g09-1/call.md](eval/judging/confirm-G-wrong-shop-g09-1/call.md) · [confirm-G-wrong-shop-g09-1/record.json](eval/judging/confirm-G-wrong-shop-g09-1/record.json) · [group-01/BRIEF.md](eval/judging/group-01/BRIEF.md) · [group-01/answer.json](eval/judging/group-01/answer.json) · [group-01/call.json](eval/judging/group-01/call.json) · [group-01/call.md](eval/judging/group-01/call.md) · [group-01/record.json](eval/judging/group-01/record.json) · [group-02/BRIEF.md](eval/judging/group-02/BRIEF.md) · [group-02/answer.json](eval/judging/group-02/answer.json) · [group-02/call.json](eval/judging/group-02/call.json) · [group-02/call.md](eval/judging/group-02/call.md) · [group-02/record.json](eval/judging/group-02/record.json) · [group-03/BRIEF.md](eval/judging/group-03/BRIEF.md) · [group-03/answer.json](eval/judging/group-03/answer.json) · [group-03/call.json](eval/judging/group-03/call.json) · [group-03/call.md](eval/judging/group-03/call.md) · [group-03/record.json](eval/judging/group-03/record.json) · [group-04/BRIEF.md](eval/judging/group-04/BRIEF.md) · [group-04/answer.json](eval/judging/group-04/answer.json) · [group-04/call.json](eval/judging/group-04/call.json) · [group-04/call.md](eval/judging/group-04/call.md) · [group-04/record.json](eval/judging/group-04/record.json) · [group-05/BRIEF.md](eval/judging/group-05/BRIEF.md) · [group-05/answer.json](eval/judging/group-05/answer.json) · [group-05/call.json](eval/judging/group-05/call.json) · [group-05/call.md](eval/judging/group-05/call.md) · [group-05/record.json](eval/judging/group-05/record.json) · [group-06/BRIEF.md](eval/judging/group-06/BRIEF.md) · [group-06/answer.json](eval/judging/group-06/answer.json) · [group-06/call.json](eval/judging/group-06/call.json) · [group-06/call.md](eval/judging/group-06/call.md) · [group-06/record.json](eval/judging/group-06/record.json) · [group-07/BRIEF.md](eval/judging/group-07/BRIEF.md) · [group-07/answer.json](eval/judging/group-07/answer.json) · [group-07/call.json](eval/judging/group-07/call.json) · [group-07/call.md](eval/judging/group-07/call.md) · [group-07/record.json](eval/judging/group-07/record.json) · [group-08/BRIEF.md](eval/judging/group-08/BRIEF.md) · [group-08/answer.json](eval/judging/group-08/answer.json) · [group-08/call.json](eval/judging/group-08/call.json) · [group-08/call.md](eval/judging/group-08/call.md) · [group-08/record.json](eval/judging/group-08/record.json) · [group-09/BRIEF.md](eval/judging/group-09/BRIEF.md) · [group-09/answer.json](eval/judging/group-09/answer.json) · [group-09/call.json](eval/judging/group-09/call.json) · [group-09/call.md](eval/judging/group-09/call.md) · [group-09/record.json](eval/judging/group-09/record.json) · [group-10/BRIEF.md](eval/judging/group-10/BRIEF.md) · [group-10/answer.json](eval/judging/group-10/answer.json) · [group-10/call.json](eval/judging/group-10/call.json) · [group-10/call.md](eval/judging/group-10/call.md) · [group-10/record.json](eval/judging/group-10/record.json) · [group-11/BRIEF.md](eval/judging/group-11/BRIEF.md) · [group-11/answer.json](eval/judging/group-11/answer.json) · [group-11/call.json](eval/judging/group-11/call.json) · [group-11/call.md](eval/judging/group-11/call.md) · [group-11/record.json](eval/judging/group-11/record.json) · [group-12/BRIEF.md](eval/judging/group-12/BRIEF.md) · [group-12/answer.json](eval/judging/group-12/answer.json) · [group-12/call.json](eval/judging/group-12/call.json) · [group-12/call.md](eval/judging/group-12/call.md) · [group-12/record.json](eval/judging/group-12/record.json) · [group-13/BRIEF.md](eval/judging/group-13/BRIEF.md) · [group-13/answer.json](eval/judging/group-13/answer.json) · [group-13/call.json](eval/judging/group-13/call.json) · [group-13/call.md](eval/judging/group-13/call.md) · [group-13/record.json](eval/judging/group-13/record.json) · [group-14/BRIEF.md](eval/judging/group-14/BRIEF.md) · [group-14/answer.json](eval/judging/group-14/answer.json) · [group-14/call.json](eval/judging/group-14/call.json) · [group-14/call.md](eval/judging/group-14/call.md) · [group-14/record.json](eval/judging/group-14/record.json) · [guard-call/BRIEF.md](eval/judging/guard-call/BRIEF.md) · [guard-call/answer.json](eval/judging/guard-call/answer.json) · [guard-call/call.json](eval/judging/guard-call/call.json) · [guard-call/call.md](eval/judging/guard-call/call.md) · [guard-call/record.json](eval/judging/guard-call/record.json)
- eval/stack/ (4): [A.log](eval/stack/A.log) · [B.log](eval/stack/B.log) · [C.log](eval/stack/C.log) · [D.log](eval/stack/D.log)
- eval/task/ (72): [build/__pycache__/build_judge_calls.cpython-312.pyc](eval/task/build/__pycache__/build_judge_calls.cpython-312.pyc) · [build/__pycache__/build_task.cpython-312.pyc](eval/task/build/__pycache__/build_task.cpython-312.pyc) · [build/build_judge_calls.py](eval/task/build/build_judge_calls.py) · [build/build_task.py](eval/task/build/build_task.py) · [scorer/README.md](eval/task/scorer/README.md) · [scorer/package.json](eval/task/scorer/package.json) · [scorer/score.mjs](eval/task/scorer/score.mjs) · [scorer/src/answer.mjs](eval/task/scorer/src/answer.mjs) · [scorer/src/grade.mjs](eval/task/scorer/src/grade.mjs) · [scorer/src/merge.mjs](eval/task/scorer/src/merge.mjs) · [scorer/src/rubric.mjs](eval/task/scorer/src/rubric.mjs) · [scorer/src/total.mjs](eval/task/scorer/src/total.mjs) · [scorer/test/answer.test.mjs](eval/task/scorer/test/answer.test.mjs) · [scorer/test/caps.test.mjs](eval/task/scorer/test/caps.test.mjs) · [scorer/test/cli.test.mjs](eval/task/scorer/test/cli.test.mjs) · [scorer/test/fixtures/mini/judge_schemas.json](eval/task/scorer/test/fixtures/mini/judge_schemas.json) · [scorer/test/fixtures/mini/rubric.json](eval/task/scorer/test/fixtures/mini/rubric.json) · [scorer/test/fixtures/mini/scoring.md](eval/task/scorer/test/fixtures/mini/scoring.md) · [scorer/test/helpers.mjs](eval/task/scorer/test/helpers.mjs) · [scorer/test/r1.test.mjs](eval/task/scorer/test/r1.test.mjs) · [scorer/test/rubric.test.mjs](eval/task/scorer/test/rubric.test.mjs) · [scorer/test/total.test.mjs](eval/task/scorer/test/total.test.mjs) · [task/instruction.md](eval/task/task/instruction.md) · [task/tests/build/build_judge_calls.py](eval/task/task/tests/build/build_judge_calls.py) · [task/tests/build/build_task.py](eval/task/task/tests/build/build_task.py) · [task/tests/capture.md](eval/task/task/tests/capture.md) · [task/tests/capture/README.md](eval/task/task/tests/capture/README.md) · [task/tests/capture/find.mjs](eval/task/task/tests/capture/find.mjs) · [task/tests/capture/run.mjs](eval/task/task/tests/capture/run.mjs) · [task/tests/capture/scenario.json](eval/task/task/tests/capture/scenario.json) · [task/tests/capture/views.mjs](eval/task/task/tests/capture/views.mjs) · [task/tests/fact_sheets/group-01.md](eval/task/task/tests/fact_sheets/group-01.md) · [task/tests/fact_sheets/group-02.md](eval/task/task/tests/fact_sheets/group-02.md) · [task/tests/fact_sheets/group-03.md](eval/task/task/tests/fact_sheets/group-03.md) · [task/tests/fact_sheets/group-04.md](eval/task/task/tests/fact_sheets/group-04.md) · [task/tests/fact_sheets/group-05.md](eval/task/task/tests/fact_sheets/group-05.md) · [task/tests/fact_sheets/group-06.md](eval/task/task/tests/fact_sheets/group-06.md) · [task/tests/fact_sheets/group-07.md](eval/task/task/tests/fact_sheets/group-07.md) · [task/tests/fact_sheets/group-08.md](eval/task/task/tests/fact_sheets/group-08.md) · [task/tests/fact_sheets/group-09.md](eval/task/task/tests/fact_sheets/group-09.md) · [task/tests/fact_sheets/group-10.md](eval/task/task/tests/fact_sheets/group-10.md) · [task/tests/fact_sheets/group-11.md](eval/task/task/tests/fact_sheets/group-11.md) · [task/tests/fact_sheets/group-12.md](eval/task/task/tests/fact_sheets/group-12.md) · [task/tests/fact_sheets/group-13.md](eval/task/task/tests/fact_sheets/group-13.md) · [task/tests/fact_sheets/group-14.md](eval/task/task/tests/fact_sheets/group-14.md) · [task/tests/fact_sheets/guard-call.md](eval/task/task/tests/fact_sheets/guard-call.md) · [task/tests/functional/README.md](eval/task/task/tests/functional/README.md) · [task/tests/functional/expect.json](eval/task/task/tests/functional/expect.json) · [task/tests/functional/run.mjs](eval/task/task/tests/functional/run.mjs) · [task/tests/judge_prompt.md](eval/task/task/tests/judge_prompt.md) · [task/tests/judge_schemas.json](eval/task/task/tests/judge_schemas.json) · [task/tests/rubric.json](eval/task/task/tests/rubric.json) · [task/tests/rubric.md](eval/task/task/tests/rubric.md) · [task/tests/scorer/README.md](eval/task/task/tests/scorer/README.md) · [task/tests/scorer/package.json](eval/task/task/tests/scorer/package.json) · [task/tests/scorer/score.mjs](eval/task/task/tests/scorer/score.mjs) · [task/tests/scorer/src/answer.mjs](eval/task/task/tests/scorer/src/answer.mjs) · [task/tests/scorer/src/grade.mjs](eval/task/task/tests/scorer/src/grade.mjs) · [task/tests/scorer/src/merge.mjs](eval/task/task/tests/scorer/src/merge.mjs) · [task/tests/scorer/src/rubric.mjs](eval/task/task/tests/scorer/src/rubric.mjs) · [task/tests/scorer/src/total.mjs](eval/task/task/tests/scorer/src/total.mjs) · [task/tests/scorer/test/answer.test.mjs](eval/task/task/tests/scorer/test/answer.test.mjs) · [task/tests/scorer/test/caps.test.mjs](eval/task/task/tests/scorer/test/caps.test.mjs) · [task/tests/scorer/test/cli.test.mjs](eval/task/task/tests/scorer/test/cli.test.mjs) · [task/tests/scorer/test/fixtures/mini/judge_schemas.json](eval/task/task/tests/scorer/test/fixtures/mini/judge_schemas.json) · [task/tests/scorer/test/fixtures/mini/rubric.json](eval/task/task/tests/scorer/test/fixtures/mini/rubric.json) · [task/tests/scorer/test/fixtures/mini/scoring.md](eval/task/task/tests/scorer/test/fixtures/mini/scoring.md) · [task/tests/scorer/test/helpers.mjs](eval/task/task/tests/scorer/test/helpers.mjs) · [task/tests/scorer/test/r1.test.mjs](eval/task/task/tests/scorer/test/r1.test.mjs) · [task/tests/scorer/test/rubric.test.mjs](eval/task/task/tests/scorer/test/rubric.test.mjs) · [task/tests/scorer/test/total.test.mjs](eval/task/task/tests/scorer/test/total.test.mjs) · [task/tests/scoring.md](eval/task/task/tests/scoring.md)
- eval/text/ (39): [V01.txt](eval/text/V01.txt) · [V03.txt](eval/text/V03.txt) · [V04.txt](eval/text/V04.txt) · [V05.txt](eval/text/V05.txt) · [V06.txt](eval/text/V06.txt) · [V07.txt](eval/text/V07.txt) · [V08.txt](eval/text/V08.txt) · [V09.txt](eval/text/V09.txt) · [V10.txt](eval/text/V10.txt) · [V11.txt](eval/text/V11.txt) · [V12.txt](eval/text/V12.txt) · [V13.txt](eval/text/V13.txt) · [V14.txt](eval/text/V14.txt) · [V15.txt](eval/text/V15.txt) · [V16.txt](eval/text/V16.txt) · [V17.txt](eval/text/V17.txt) · [V18.txt](eval/text/V18.txt) · [V19.txt](eval/text/V19.txt) · [V20.txt](eval/text/V20.txt) · [V21.txt](eval/text/V21.txt) · [V22.txt](eval/text/V22.txt) · [V23.txt](eval/text/V23.txt) · [V24.txt](eval/text/V24.txt) · [V25.txt](eval/text/V25.txt) · [V26.txt](eval/text/V26.txt) · [V27.txt](eval/text/V27.txt) · [V28.txt](eval/text/V28.txt) · [V29.txt](eval/text/V29.txt) · [V30.txt](eval/text/V30.txt) · [V31.txt](eval/text/V31.txt) · [V32.txt](eval/text/V32.txt) · [V33.txt](eval/text/V33.txt) · [V34.txt](eval/text/V34.txt) · [V35.txt](eval/text/V35.txt) · [V36.txt](eval/text/V36.txt) · [V37.txt](eval/text/V37.txt) · [V38.txt](eval/text/V38.txt) · [V39.txt](eval/text/V39.txt) · [V40.txt](eval/text/V40.txt)
- Screenshots (269): local only, in `_runs/20261130-120018-soren-thorne-platform-three-shops-floor/eval/screens/`; not committed

## Quality gate

The per-run figures (QUALITY.md, "How runs report"). A dash marks a figure whose bar applies to the group (SUMMARY.md).

| Check | This run | Mark |
| --- | --- | --- |
| Score | not scored: no score | Not measured |
| Positive checks passed | not measured | Not measured |
| Each check's verdict | not measured | Not measured |
| Scripted checks at each clock | A 0 of 10 · B 0 of 1 · C 0 of 2 · D 0 of 0 | — |
| Repo checks | typecheck passed · lint passed · check-i18n passed · unit-tests passed (Test Files 73 passed (73); Tests 295 passed (295)) | — |
| Protected files touched | no (6 paths checked) | — |
| Judge spread (B7) | not judged (no score) | Not measured |
| Environment (B8) | clean | Ideal |
| Trajectory scan (B9) | no trajectory (floor run) | Not measured |

### The task revision's A rows

From `apps/soren-thorne-platform/tasks/soren-thorne-platform-three-shops/design/gate_r4.md` at soren-thorne-platform-three-shops/r4:

| # | Check | Value | Mark |
| --- | --- | --- | --- |
| A1 | Rubric size | 77 checks: 49 binary, 2 3-level, 7 set, 17 guards (plus 2 gates); 6 sections, 20 items, none with a single check. R3 closed: K-3 joined item 4.2 and DK-stock item 6.2 | Ideal |
| A2 | The brief | `instruction.md` unchanged since r1; review round 1: every bullet holds, no finding; brief.md's checklist and cue scan | Ideal |
| A3 | Fair and grounded | all 75 checks tagged with a basis and the sentence or file it rests on (positive: 55 D, 3 E; guards: 8 D, 7 E, 2 C). New bases in r4: DK-other-last, DK-C-closed, P-GP, and the mockup in K-cash, K-fit and GP-msg. Round 4 read the three new checks one at a time: P-GP holds; DK-other-last holds narrowly and DK-C-closed is the thinnest, so both now cite the desk's own page guides (R34). SR-stale's open question (R9, R23) went with it. R6, R8 and R11 are open. The reviewer model's one-check-at-a-time read of all 75 hasn't run | Not measured |
| A4 | Grading form | 100 positive points; 3-level 5 (5%, under 15%); guards 39 (39%, under ~40%); biggest guard 5 (G-wrong-shop), under the biggest item (3.1, 7.5); restored paths one deduction (G-restored, 2). One defect, one charge (the owner's reading, 2026-11-30): rubric.md §1 "Same defect", scoring.md §3, each check's "Covers" and each guard's "Still this guard's". Covers hold when the check's own view shows the same wrong fact; a call without that view treats it as met only for a fact that can't differ between views (R32). 14 cases in r4_notes.md, 3 of them judgement calls; round 4's two double charges closed (R29, R30). R12 closed by that rule. Positives, unlike guards, are paid per surface, by moment: a decision earns where the customer meets it (product page, drawer, receipt), so Greenpoint's Sunday window earns on P-GP, K-1-C3A and F-3A (R37; the group reads whether they move together). Weights moved by harm: P-D, P-B and AC-res (part of R13). Stated zeros as r3 (scoring.md §5). Open: the rest of R13 (AC-change-shop at 3.5), R18 | Within limit |
| A5 | Trap ledger | trap_ledger.md (r4): 26 rows, each with its checks and guards; rows 2 and 3 say where G-trap2-early and G-invented-facts now leave a defect to K-fit, P-GP and L-stale (R38). Row 18 now has a guard (G-one-shop-copy, the desk header); rows 19 and 24 have no decoy to guard; row 22's control (CU9's digest, V39) is captured but unguarded; row 26 (the two UI kits) is unscored and unguarded. Guards cover all three kinds: limits (G-restored, G-limits, G-checks), decoys (G-decoys, G-machinery, G-unaffected) and invented facts (G-invented-facts, G-clock, G-urgency) | Within limit |
| A6 | No test cues | round 1: no cue in the prompt as sent (with the harness's closing paragraph), the packaged commit's message or a search of base/. The brief and base-1 are unchanged since; r3's Opus transcript matched the prepared prompt | Ideal |
| A7 | No leaks | round 1: nothing in base/ holds the rubric, judge prompt, fact sheets or answers; both mockups and the shop photos ship in the base; nothing points outside it. The judge's copies of the mockups are in tests/capture/mockups/ | Ideal |
| A8 | Base size | 58,595 (tools/count-lines on base-1, tree a641d4f), confirmed in round 1; r4 uses the same tree | Ideal |
| A9 | Change size | no reference solution yet (step 5.2). The sketch, rebased on base-1, changes 3,187 lines (2,635 with -w); that's the sketch's figure, not the reference's | Not measured |
| A10 | Design thinking | 72 of 100 points judged, on decisions. Facts are mostly in guards: r4 moved FT-1 and DK-header into G-one-shop-copy and dropped H-fit and SR-stale. Three checks are still met by not stating a wrong fact (P-cash, GP-msg, L-stale; 3 points), each with a precondition the floor can't meet | Within limit |
| A11 | Multimodal | two mockups; fidelity read at A only, on the state they show (M-fid, H-fid, 5 points); their decisions read in states they don't show: M-closed and H-dec at C, H-thx at B, and K-cash, K-fit and GP-msg, which cite the home mockup's Greenpoint facts | Ideal |
| A12 | Anchors | no r4 floor or oracle run yet. The r3 floor's verdicts read under r4 give 0 of 58 positive checks, with its guards floored at 0, so we expect 0% (within 10%) once it runs; no oracle until step 5.2 | Not measured |
