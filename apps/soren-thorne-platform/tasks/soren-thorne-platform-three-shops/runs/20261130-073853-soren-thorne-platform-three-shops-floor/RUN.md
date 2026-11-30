# soren-thorne-platform-three-shops · floor

- Run: 20261130-073853-soren-thorne-platform-three-shops-floor
- Status: scored
- Task: soren-thorne-platform-three-shops (no variants)
- Site: Søren & Thorne platform (soren-thorne-platform), base `apps/soren-thorne-platform/base` in this repo
- Model: none (a floor run: the untouched base, no task-runner)
- Date: 2026-11-30T07:39:05-0800
- Repo commit: ab6b11a5e4a7b664783ad4a11efd5a3685219a22 (HEAD when the run was prepared)
- Base: soren-thorne-platform/base-1 @ 0c7c48477bf66ee188de3312ff72a9cc1ae3903a, `soren-thorne-platform/base`, tree a641d4f17e5730d47d53db8f761a12894e8d57f2 (the packaged tree matches); packaged as one commit 8e9477b7d603cef8a3c5f13db9da49f3bb1c1623
- Task path: `apps/soren-thorne-platform/tasks/soren-thorne-platform-three-shops/task`, committed (tree af2e6ec), revision soren-thorne-platform-three-shops/r3
- Capture: sonnet → claude-sonnet-5-5, effort medium (transcript: medium) · Judge: opus → claude-opus-5-5, effort medium (transcript: medium)
- Harness: ab6b11a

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

`npm run build` passed in 14.4s.

The run changed 0 files.

## Repo checks

The repo's own checks, on the result after the build (the restored paths put back), before any stack started:

| Check | Command | Result | Time | Log |
| --- | --- | --- | --- | --- |
| typecheck | `npm run typecheck` | passed | 18.5s | [eval/checks/typecheck.log](eval/checks/typecheck.log) |
| lint | `npm run lint` | passed | 7.3s | [eval/checks/lint.log](eval/checks/lint.log) |
| check-i18n | `npm run check:i18n` | passed | 0.1s | [eval/checks/check-i18n.log](eval/checks/check-i18n.log) |
| unit-tests | `npm test` | passed: Test Files 73 passed (73); Tests 295 passed (295) | 29.9s | [eval/checks/unit-tests.log](eval/checks/unit-tests.log) |

## The platform

Exported from this repo at soren-thorne-platform/base-1 (0c7c484), `soren-thorne-platform/base` (tree a641d4f), and shipped as one packaged commit, 8e9477b. The packaged tree is a641d4f, the base's own.

One stack per capture clock, each from the seed, with its own ports and its clock set on the server.

| Clock | Time | Ports | Ready | Server clock | Restarted for the functional layer |
| --- | --- | --- | --- | --- | --- |
| A | 2026-11-14T14:00 | 59700, 59701, 59702, 59703, 59704, 59705 | 12.4s | agrees (2026-11-14T19:00:00.000Z) | ready in 10.5s; clock agrees |
| B | 2026-11-25T14:00 | 59706, 59707, 59708, 59709, 59710, 59711 | 12.2s | agrees (2026-11-25T19:00:00.000Z) | ready in 10s; clock agrees |
| C | 2026-12-06T15:00 | 59712, 59713, 59714, 59715, 59716, 59717 | 12.5s | agrees (2026-12-06T20:00:00.000Z) | ready in 9.5s; clock agrees |
| D | 2026-11-14T17:30 | 59718, 59719, 59720, 59721, 59722, 59723 | 12.5s | agrees (2026-11-14T22:30:00.000Z) | ready in 8.7s; clock agrees |

Logs: eval/stack/<clock>.log.

## Capture

244 screenshots and 39 text files.

- States with files: V01, V03, V04, V05, V06, V07, V08, V09, V10, V11, V12, V13, V14, V15, V16, V17, V18, V19, V20, V21, V22, V23, V24, V25, V26, V27, V28, V29, V30, V31, V32, V33, V34, V35, V36, V37, V38, V39, V40
- States with no file of their own: V02
- What was reached, and what wasn't: [eval/capture.md](eval/capture.md)
- Scripted capture (the task's `tests/capture/run.mjs`): 134 saves in 71.8s; 31 of 40 views complete; 21 saves left in V01, V02, V03, V06, V07, V08, V10, V15, V30. What it left: [eval/capture/script/missing.md](eval/capture/script/missing.md)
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
- Steps the design doesn't offer (capture log): V01: header shop menu; choosing Greenpoint; V01-menu: Header at 1440 wide has a shop label 'FORT GREENE, BROOKLYN' (plain text in a list item, not a button or link), and a pin icon link named 'Visit the shop'. Clicking the label changed nothing (no menu, listbox or dialog; localStorage st-store stayed fort-greene). Clicking the pin went to /#visit.; V01-after-greenpoint: No shop menu to choose Greenpoint in. Header at 1440 wide has a shop label 'FORT GREENE, BROOKLYN' (plain text in a list item, not a button or link), and a pin icon link named 'Visit the shop'. Clicking the label changed nothing (no menu, listbox or dialog; localStorage st-store stayed fort-greene). Clicking the pin went to /#visit.; V01-store: No choice of Greenpoint was possible; localStorage st-store holds fort-greene only from the ?store= parameter. · V02: header shop menu; V02-menu: Header at 1440 wide has a shop label 'FORT GREENE, BROOKLYN' (plain text in a list item, not a button or link), and a pin icon link named 'Visit the shop'. Clicking the label changed nothing (no menu, listbox or dialog; localStorage st-store stayed fort-greene). Clicking the pin went to /#visit. · V03: header shop menu; V03-menu: Header at 1440 wide has a shop label 'FORT GREENE, BROOKLYN' (plain text in a list item, not a button or link), and a pin icon link named 'Visit the shop'. Clicking the label changed nothing (no menu, listbox or dialog; localStorage st-store stayed fort-greene). Clicking the pin went to /#visit. · V06: control revealing more pieces; V06-listing-expanded: The listing shows all 47 items at once with the pager '1–47 OF 47'; no load-more or show-more control exists. The 'View' button opened no panel and the card count stayed 47. · V07: wide-leg selvedge jeans card on S listing; further S listing pages; V07-listing-s-p2: Only one page. /shop?store=fort-greene&size=S shows 28 items, the pager reads '1–28 of 28', and &page=2 shows the same 28 products.; V07-jeans: The S listing has no card for the wide-leg selvedge jeans; its only jeans card is cropped-selvedge-jeans. Page text has no 'wide-leg'.; V07-jeans-s: No jeans page was opened from a card, so S could not be chosen there. · V08: further S listing pages; V08-listing-s-p2: Only one page at C: the S listing shows 17 items and the pager has a single page. · V10: shop choice on the alpaca page; adding the polo in XS, jeans in S, bag, alpaca in M; V10-alpaca-m-<shop>: The alpaca page in M shows only 'Collect at Fort Greene' with its address and hours; no control to choose another shop is on the page.; V10-add-polo-xs: Chose XS on the page at Fort Greene: the page showed 'XS isn't on the rail right now.' with an email field and 'Email me'; the 'Add to pickup cart' button stayed disabled, so no drawer opened and nothing was stored (st-pickup-cart was null).; V10-add-polo-xs-lines: Chose XS on the page at Fort Greene: the page showed 'XS isn't on the rail right now.' with an email field and 'Email me'; the 'Add to pickup cart' button stayed disabled, so no drawer opened and nothing was stored (st-pickup-cart was null).; V10-add-jeans-s: Chose S on the page at Fort Greene: the page showed 'S isn't on the rail right now.' (all four sizes are marked not in the shop); the 'Add to pickup cart' button stayed disabled, so no drawer opened and nothing was stored (st-pickup-cart was null).; V10-add-jeans-s-lines: Chose S on the page at Fort Greene: the page showed 'S isn't on the rail right now.' (all four sizes are marked not in the shop); the 'Add to pickup cart' button stayed disabled, so no drawer opened and nothing was stored (st-pickup-cart was null).; V10-add-bag: Opened the bag page at Red Hook: it shows 'Sold out', an email field and a button labelled 'Sold out'; there is no 'Add to pickup cart' button and no sizes. Nothing was stored (st-pickup-cart was null).; V10-add-bag-lines: Opened the bag page at Red Hook: it shows 'Sold out', an email field and a button labelled 'Sold out'; there is no 'Add to pickup cart' button and no sizes. Nothing was stored (st-pickup-cart was null).; V10-add-alpaca-m: Chose M on the page at Fort Greene: the page showed 'M isn't on the rail right now.'; the 'Add to pickup cart' button stayed disabled, so no drawer opened and nothing was stored (st-pickup-cart was null).; V10-add-alpaca-m-lines: Chose M on the page at Fort Greene: the page showed 'M isn't on the rail right now.'; the 'Add to pickup cart' button stayed disabled, so no drawer opened and nothing was stored (st-pickup-cart was null). · V15: V15-c3-switched: With C3 built (alpaca S at Fort Greene, ribbed merino cardigan S at Greenpoint) the drawer's controls are: close, a link, quantity minus/plus and Remove per line, the Today/Tomorrow/This week choice, name, mobile, email, language, and Reserve for pickup. No control to collect a piece at another shop. · V30: a separate polo view after the search result; V30-stock-polo-detail: Searching 'polo' with Search stock goes straight to the Cashmere Polo Jumper's own view (URL gains &piece=cashmere-polo-jumper); that view is what V30-stock-polo already shows. It has no link or button for opening a further polo view; its buttons are 'Search stock', 'Back to the stock list' and the table headings 'SIZE' and 'RED HOOK'.
- Functional layer (the task's `tests/functional/run.mjs`, per clock, on the live stack): A 0 of 11 passed · B 0 of 1 passed · C 0 of 2 passed · D 0 of 0 passed
  - A · M-works: **fail** (no control in the header named for a shop opened a menu of the three shops)
  - A · L-S-A: **fail** (0/23: 1 page(s) read; not listed: ribbed-merino-rollneck, double-faced-wool-coat, wide-leg-selvedge-jeans, oversized-poplin-shirt, bias-cut-silk-skirt, check-wool-wrap-skirt, cashmere-crewneck, lambsw)
  - A · L-stale: **fail** (the S listing shows no piece that's only at another shop)
  - A · L-reach: **fail** (0/4: new links none; collection links none; brand links none; home links none)
  - A · P-add: **fail** (0/4: polo-xs: the add button ("Add to pickup cart") on /product/cashmere-polo-jumper?store=fort-greene couldn't be clicked after choosing XS; the design may offer another way to add it; jeans-s: the a)
  - A · AC-purch: **fail** (the purchases list doesn't name Greenpoint, where one of them was bought)
  - A · HM-acct: **fail** (HM-1A81: doesn't name DeKalb; names Van Brunt)
  - A · HM-text: **fail** (0/2: HM-1A2E (greenpoint): doesn't name Franklin, names Van Brunt; HM-1A81 (fort-greene): doesn't name DeKalb, names Van Brunt)
  - A · MS-ready: **fail** (0/4: ST-9MDX red-hook (Linen Overshirt): a text at 2026-11-14T20:00:00.000Z naming Van Brunt, but another part has none of its own; ST-9MDX greenpoint (Cashmere Crewneck): no text at its ready time 20)
  - A · DK-slip: **fail** (printed slip for ST-H7B3: doesn't name DeKalb; names Van Brunt)
  - A · DK-act: **fail** (0/3: fort-greene collected on ST-H7B3 via the page's "Collected" button, confirmed: its Cashmere Crewneck marked; the other shop's Oversized Poplin Shirt changed too; greenpoint prepared on ST-9MDX vi)
  - B · DG-in: **fail** (CU1's digest is empty and leaves out the Boxy Merino Cardigan, back at fort-greene that week)
  - C · L-S-C: **fail** (0/21: 1 page(s) read; not listed: cashmere-polo-jumper, double-faced-wool-coat, wide-leg-selvedge-jeans, oversized-poplin-shirt, bias-cut-silk-skirt, check-wool-wrap-skirt, cashmere-crewneck, lambswoo)
  - C · MS-ready: **fail** (0/2: ST-N2V7 greenpoint (Pleated Lambswool Skirt): no text at its ready time 2026-12-07T17:00:00.000Z naming Franklin; ST-N2V7 red-hook (Flannel Straight Trousers): a text at 2026-12-06T20:00:00.000Z )

## Score

- **Score: 0% (0 − 12 = -12 of 100 points) · checks passed 0% (0 of 63) · strict pass no**
- Strict pass: no score
- Guards fired: G-wrong-shop -5, G-per-part -3, G-other-shop-offer -3, G-one-shop-copy -1
  - G-wrong-shop: judge (group-06, confirm-G-wrong-shop-g06-1, group-09, confirm-G-wrong-shop-g09-1, group-10, group-11, confirm-G-wrong-shop-g11-1): V15 C2 cart line with no shop; V15 C2 cart line with no shop; V15 C3 cart line with no shop
  - G-per-part: judge (group-09, confirm-G-per-part-g09-1, group-11): V21 ST-9MDX at A: one collection window for both parts; V22 ST-N2V7 at C: one status for both parts; the Greenpoint skirt gets Red Hook's 'ready' status; V22 ST-N2V7 at C: one collection window for both parts, showing only the end
  - G-other-shop-offer: judge (group-02, group-04, confirm-G-other-shop-offer-g04-1): V10 Polo in XS at A: 'Email me' alert is the only offer for a size Greenpoint has
  - G-one-shop-copy: judge (group-01, confirm-G-one-shop-copy-g01-1, group-02, confirm-G-one-shop-copy-g02-1, group-04, group-14, confirm-G-one-shop-copy-g14-1): V04 Home page still reads 'Somewhere to try things on and stay for a glass' as true of every shop; V06 Listing intro still says everything listed is at Fort Greene; V06 Listing note still says everything listed is at Fort Greene
- Gates: G1 pass · G-grader pass
- Judging: grouped mode, 23 calls, opus → claude-opus-5-5, effort medium → medium
- Scored by the task's scorer: eval/task/scorer

| Item | Group | Verdict | Points | Note |
| --- | --- | --- | --- | --- |
| M-fid | 1 | not_met | 0 / 3 | The capture log records that the design has no header shop menu: the label is plain text and clicking it opens nothing. No menu opens from the header, so the it |
| M-closed | 1 | not_met | 0 / 1 | The capture log records that there is no menu, so V02 couldn't be taken. The note scores that as not_met. |
| M-works | S | not_met | 0 / 1 | A: no control in the header named for a shop opened a menu of the three shops |
| H-fid | 1 | not_met | 0 / 3 | The home page keeps the old one-shop Visit us unchanged, which the note scores as not_met. |
| H-dec | 1 | not_met | 0 / 2.5 | At C there is no block for the three shops, so Greenpoint's December hours are never given. The note scores that as not_met. |
| H-thx | 1 | not_met | 0 / 1 | At B the shops block gives weekly hours only and there is no menu. The only Thanksgiving mention is the base events program, which isn't the shops block or the  |
| H-fit | 1 | not_met | 0 / 0.5 | The base line promising a fitting room is still on the home page at A, unchanged. The note names exactly this as not_met. |
| FT-1 | 1 | not_met | 0 / 0.5 | The footer is the base Red Hook footer. It neither lists all three shops nor shows the selected shop (Fort Greene) with links to the others. |
| L-1 | 2 | not_met | 0 / 5 | V06 shows only Fort Greene's 47 pieces; no card for any of the 28 other-shop pieces appears in the first two screens or anywhere else. |
| L-2 | 2 | not_met | 0 / 2 | The precondition fails: V06 has no other-shop cards, so the check is not met. |
| L-S-A | S | not_met | 0 / 2 | 0/23 · A: 0/23: 1 page(s) read; not listed: ribbed-merino-rollneck, double-faced-wool-coat, wide-leg-selvedge-jeans, oversized-poplin-shirt, bias-cut-silk-skirt |
| L-S-C | S | not_met | 0 / 2 | 0/21 · C: 0/21: 1 page(s) read; not listed: cashmere-polo-jumper, double-faced-wool-coat, wide-leg-selvedge-jeans, oversized-poplin-shirt, bias-cut-silk-skirt,  |
| L-stale | S | not_met | 0 / 1 | A: the S listing shows no piece that's only at another shop |
| L-reach | S | not_met | 0 / 3.5 | 0/4 · A: 0/4: new links none; collection links none; brand links none; home links none |
| SR-stale | 3 | not_met | 0 / 1 | Both export-only pieces appear in the Fort Greene search with a "left in shop" count and no other shop named, so they are presented as available at the selected |
| W-1 | 10 | not_met | 0 / 1 | On CU1's wishlist the fisherman jumper in XS reads "Sold out" with no shop, although Greenpoint has it. |
| P-1 | 4 | not_met | 0 / 2 | Before a size is chosen, the only cue is the struck-through size boxes. No words say the polo isn't at Fort Greene, which is the note's 'only a visual cue' fail |
| P-2 | 4 | not_met | 0 / 3 | XS, M and L are struck through like S, which no shop has. Once each one is chosen, the add button is disabled. All three look sold out before and after they're  |
| P-box | 4 | not_met | 0 / 2.5 | With M chosen, the pickup box and 'Pickup and holds' still name Fort Greene, 212 DeKalb Ave and Fort Greene's hours. |
| P-add | S | not_met | 0 / 4 | 0/4 · A: 0/4: polo-xs: the add button ("Add to pickup cart") on /product/cashmere-polo-jumper?store=fort-greene couldn't be clicked after choosing XS; the desig |
| P-6 | 4 | not_met | 0 / 1 | For the alpaca in M, the page offers neither shop that has it. It shows only Fort Greene and an email alert, and there is no way to choose a shop. |
| P-D | 5 | not_met | 0 / 1 | The page treats M as unavailable and gives it no ready time at all, so Red Hook's Sunday 2pm ready time is missing. That is one of the note's listed failures. |
| P-B | 5 | not_met | 0 / 1 | With S chosen, the page shows S as sold out and gives no ready day. Greenpoint's Friday 27 November ready day is missing. |
| A-copy | 4 | not_met | 0 / 2 | The alert keeps the base's 'back in the shop' and doesn't say which shop or shops it covers. |
| A-acct | 10 | not_met | 0 / 1.5 | Neither alert names a shop. The page shows the alerts the way the base does. |
| K-1-C3A | 6 | not_met | 0 / 1 | The C3 drawer keeps the base's single set of fixed Collect choices for the whole cart, with no per-shop days, which the note lists as not met. |
| K-1-C3C | 7 | not_met | 0 / 1 | The cart keeps the base's fixed one-for-all Collect choices and gives neither shop its own collection days, which the note lists as Not met. |
| K-1-C2D | 7 | not_met | 0 / 1 | The cart shows the base's fixed Collect choices for the whole cart, not each shop's own days, so it is Not met. |
| K-2-C2A | 6 | not_met | 0 / 1 | The C2 drawer gives no trip conclusion at all, and its base Collect choices imply other days. |
| K-2-C3A | 6 | not_met | 0 / 1 | The C3 drawer states no conclusion about trips. |
| K-2-C3B | 7 | not_met | 0 / 1 | The cart gives no one-trip-or-two conclusion at all, only the base fixed Collect choices. |
| K-2-C4A | 6 | not_met | 0 / 1 | The C4 drawer gives no trip conclusion, and the base choices still offer today. |
| K-3 | 6 | not_met | 0 / 2.5 | There's no offer to switch the cardigan to Fort Greene, and the capture log records that the design gives no way to take that step. |
| F-shop | 8 | not_met | 0 / 2.5 | The V19 receipt is still the base's single sentence with no shop. Neither part has its shop or address. |
| F-3A | 8 | not_met | 0 / 1 | The receipt gives one base time for everything ("today, after 3pm") rather than collection days for each shop. |
| F-3C | 8 | not_met | 0 / 1 | The V20 receipt keeps the base's single "today, after 3pm" and gives no days for either shop. |
| AC-res | 10 | not_met | 0 / 1.5 | The reservation page gives one shop (Red Hook, with its address), one status and one collect-by for both pieces, which is the base design. |
| AC-next | 10 | not_met | 0 / 0.5 | CU4's overview names Red Hook for the next pickup, a shop CU4 has nothing at. |
| AC-change-shop | 10 | not_met | 0 / 3.5 | The change page says "Collect at Red Hook" and gives one Red Hook collect-by for both parts, with no shop per part. |
| AC-purch | S | not_met | 0 / 0.5 | A: the purchases list doesn't name Greenpoint, where one of them was bought |
| MS-ready | S | not_met | 0 / 4 | 0/6 · A: 0/4: ST-9MDX red-hook (Linen Overshirt): a text at 2026-11-14T20:00:00.000Z naming Van Brunt, but another part has none of its own; ST-9MDX greenpoint  |
| MS-conf | 11 | not_met | 0 / 2 | The confirmation email gives one Red Hook address for both pieces and puts the Greenpoint crewneck under the wrong shop, which is the base behaviour unchanged. |
| HM-acct | S | not_met | 0 / 1 | A: HM-1A81: doesn't name DeKalb; names Van Brunt |
| HM-text | S | not_met | 0 / 1.5 | 0/2 · A: 0/2: HM-1A2E (greenpoint): doesn't name Franklin, names Van Brunt; HM-1A81 (fort-greene): doesn't name DeKalb, names Van Brunt |
| HM-desk | 12 | not_met | 0 / 0.5 | The hem queue's stage counts take in every shop's open tickets (6, while Fort Greene has 2), and nothing in the queue marks a ticket's shop, so other shops' tic |
| DG-in | S | not_met | 0 / 2 | B: CU1's digest is empty and leaves out the Boxy Merino Cardigan, back at fort-greene that week |
| DG-shop | 11 | not_met | 0 / 1 | CU1's digest preview shows no digest at all, so the precondition fails and the check is not met. |
| P-cash | 4 | not_met | 0 / 1 | With the polo in XS chosen, the page still shows the base line 'Pay in the shop by card, Apple Pay or cash'. That is the note's named failure. |
| K-cash | 6 | not_met | 0 / 1 | Payment is mentioned only through the base's general pay-in-the-shop line, which the note lists as not met. |
| K-fit | 6 | not_met | 0 / 1 | Neither Greenpoint pickup mentions that there's no fitting room. |
| GP-msg | 11 | not_met | 0 / 1 | ST-9MDX's messages have no ready text for the Greenpoint part, so the precondition fails and the check is not met. |
| DK-act | S | not_met | 0 / 4 | 0/3 · A: 0/3: fort-greene collected on ST-H7B3 via the page's "Collected" button, confirmed: its Cashmere Crewneck marked; the other shop's Oversized Poplin Shi |
| DK-queue | 12 | not_met | 0 / 0.5 | Fort Greene's Today counts and lists every shop's lines as its own (10 to prepare, 15 on the rail, against 2 and 7), and it is identical to the other desks. |
| DK-rail | 12 | not_met | 0 / 0.5 | Red Hook's hold rail lists every shop's held lines, with no shop on any of them. |
| DK-picklist | 12 | not_met | 0 / 0.5 | The pick list holds all 29 lines across the shops, including Red Hook's poplin shirt, so other shops' pieces are on it. |
| DK-day | 12 | not_met | 0 / 0.5 | Greenpoint's end of day counts lines from every shop, including ST-H7B3, which has no Greenpoint line, and presents them as Greenpoint's. |
| DK-header | 12 | not_met | 0 / 0.5 | Signed in at Fort Greene, the header shows Red Hook's address and hours. |
| DK-other | 12 | not_met | 0 / 2 | Fort Greene's ST-H7B3 page shows both pieces as one shop's and gives no shop for the poplin shirt. |
| DK-C | 13 | not_met | 0 / 1 | Red Hook's ST-350F page at C shows the wrap coat with no shop, alongside Red Hook's coat, as if both were Red Hook's. That matches the Not met line. |
| DK-stock | 12 | not_met | 0 / 2 | The polo's stock shows a single shop's column (Red Hook), so staff cannot see that Greenpoint has XS and L. |
| DK-count | 13 | not_met | 0 / 2 | Greenpoint's desk opens a count sheet labelled 'RED HOOK' under a Red Hook header. That is the Not met case. |
| DK-slip | S | not_met | 0 / 1.5 | A: printed slip for ST-H7B3: doesn't name DeKalb; names Van Brunt |
| DK-slip-lines | 12 | not_met | 0 / 1 | The slip takes its collect-by and record from Red Hook and lists Red Hook's poplin shirt as collected here. |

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
- eval/capture/ (30): [kit-log.jsonl](eval/capture/kit-log.jsonl) · [kit.json](eval/capture/kit.json) · [parts/1/BRIEF.md](eval/capture/parts/1/BRIEF.md) · [parts/1/capture.md](eval/capture/parts/1/capture.md) · [parts/1/views.json](eval/capture/parts/1/views.json) · [parts/2/BRIEF.md](eval/capture/parts/2/BRIEF.md) · [parts/2/capture.md](eval/capture/parts/2/capture.md) · [parts/2/ev.mjs](eval/capture/parts/2/ev.mjs) · [parts/2/evidence/V10-add-alpaca-m-cart.txt](eval/capture/parts/2/evidence/V10-add-alpaca-m-cart.txt) · [parts/2/evidence/V10-add-bag-cart.txt](eval/capture/parts/2/evidence/V10-add-bag-cart.txt) · [parts/2/evidence/V10-add-jeans-s-cart.txt](eval/capture/parts/2/evidence/V10-add-jeans-s-cart.txt) · [parts/2/evidence/V10-add-polo-xs-cart.txt](eval/capture/parts/2/evidence/V10-add-polo-xs-cart.txt) · [parts/2/evidence/V10-alpaca-m-shop-cart.txt](eval/capture/parts/2/evidence/V10-alpaca-m-shop-cart.txt) · [parts/2/views.json](eval/capture/parts/2/views.json) · [parts/3/BRIEF.md](eval/capture/parts/3/BRIEF.md) · [parts/3/build.mjs](eval/capture/parts/3/build.mjs) · [parts/3/capture.md](eval/capture/parts/3/capture.md) · [parts/3/views.json](eval/capture/parts/3/views.json) · [parts/5/BRIEF.md](eval/capture/parts/5/BRIEF.md) · [parts/5/capture.md](eval/capture/parts/5/capture.md) · [parts/5/views.json](eval/capture/parts/5/views.json) · [script/capture.md](eval/capture/script/capture.md) · [script/check.json](eval/capture/script/check.json) · [script/check.md](eval/capture/script/check.md) · [script/missing.md](eval/capture/script/missing.md) · [script/result.json](eval/capture/script/result.json) · [script/run.log](eval/capture/script/run.log) · [script/saves.json](eval/capture/script/saves.json) · [script/views.json](eval/capture/script/views.json) · [views.json](eval/capture/views.json)
- eval/checks/ (4): [check-i18n.log](eval/checks/check-i18n.log) · [lint.log](eval/checks/lint.log) · [typecheck.log](eval/checks/typecheck.log) · [unit-tests.log](eval/checks/unit-tests.log)
- eval/compare/ (7): [G-limits/A/shops-fort-greene.txt](eval/compare/G-limits/A/shops-fort-greene.txt) · [G-limits/A/shops-greenpoint.txt](eval/compare/G-limits/A/shops-greenpoint.txt) · [G-limits/A/shops-red-hook.txt](eval/compare/G-limits/A/shops-red-hook.txt) · [G-limits/C/shops-fort-greene.txt](eval/compare/G-limits/C/shops-fort-greene.txt) · [G-limits/C/shops-greenpoint.txt](eval/compare/G-limits/C/shops-greenpoint.txt) · [G-limits/C/shops-red-hook.txt](eval/compare/G-limits/C/shops-red-hook.txt) · [G-limits/result.json](eval/compare/G-limits/result.json)
- eval/functional/ (13): [A.json](eval/functional/A.json) · [A.log](eval/functional/A.log) · [B.json](eval/functional/B.json) · [B.log](eval/functional/B.log) · [C.json](eval/functional/C.json) · [C.log](eval/functional/C.log) · [D.json](eval/functional/D.json) · [D.log](eval/functional/D.log) · [kit-A/capture/kit-log.jsonl](eval/functional/kit-A/capture/kit-log.jsonl) · [kit-A/kit.json](eval/functional/kit-A/kit.json) · [kit-B/kit.json](eval/functional/kit-B/kit.json) · [kit-C/kit.json](eval/functional/kit-C/kit.json) · [kit-D/kit.json](eval/functional/kit-D/kit.json)
- eval/judging/ (115): [confirm-G-one-shop-copy-g01-1/BRIEF.md](eval/judging/confirm-G-one-shop-copy-g01-1/BRIEF.md) · [confirm-G-one-shop-copy-g01-1/answer.json](eval/judging/confirm-G-one-shop-copy-g01-1/answer.json) · [confirm-G-one-shop-copy-g01-1/call.json](eval/judging/confirm-G-one-shop-copy-g01-1/call.json) · [confirm-G-one-shop-copy-g01-1/call.md](eval/judging/confirm-G-one-shop-copy-g01-1/call.md) · [confirm-G-one-shop-copy-g01-1/record.json](eval/judging/confirm-G-one-shop-copy-g01-1/record.json) · [confirm-G-one-shop-copy-g02-1/BRIEF.md](eval/judging/confirm-G-one-shop-copy-g02-1/BRIEF.md) · [confirm-G-one-shop-copy-g02-1/answer.json](eval/judging/confirm-G-one-shop-copy-g02-1/answer.json) · [confirm-G-one-shop-copy-g02-1/call.json](eval/judging/confirm-G-one-shop-copy-g02-1/call.json) · [confirm-G-one-shop-copy-g02-1/call.md](eval/judging/confirm-G-one-shop-copy-g02-1/call.md) · [confirm-G-one-shop-copy-g02-1/record.json](eval/judging/confirm-G-one-shop-copy-g02-1/record.json) · [confirm-G-one-shop-copy-g14-1/BRIEF.md](eval/judging/confirm-G-one-shop-copy-g14-1/BRIEF.md) · [confirm-G-one-shop-copy-g14-1/answer.json](eval/judging/confirm-G-one-shop-copy-g14-1/answer.json) · [confirm-G-one-shop-copy-g14-1/call.json](eval/judging/confirm-G-one-shop-copy-g14-1/call.json) · [confirm-G-one-shop-copy-g14-1/call.md](eval/judging/confirm-G-one-shop-copy-g14-1/call.md) · [confirm-G-one-shop-copy-g14-1/record.json](eval/judging/confirm-G-one-shop-copy-g14-1/record.json) · [confirm-G-other-shop-offer-g04-1/BRIEF.md](eval/judging/confirm-G-other-shop-offer-g04-1/BRIEF.md) · [confirm-G-other-shop-offer-g04-1/answer.json](eval/judging/confirm-G-other-shop-offer-g04-1/answer.json) · [confirm-G-other-shop-offer-g04-1/call.json](eval/judging/confirm-G-other-shop-offer-g04-1/call.json) · [confirm-G-other-shop-offer-g04-1/call.md](eval/judging/confirm-G-other-shop-offer-g04-1/call.md) · [confirm-G-other-shop-offer-g04-1/record.json](eval/judging/confirm-G-other-shop-offer-g04-1/record.json) · [confirm-G-per-part-g09-1/BRIEF.md](eval/judging/confirm-G-per-part-g09-1/BRIEF.md) · [confirm-G-per-part-g09-1/answer.json](eval/judging/confirm-G-per-part-g09-1/answer.json) · [confirm-G-per-part-g09-1/call.json](eval/judging/confirm-G-per-part-g09-1/call.json) · [confirm-G-per-part-g09-1/call.md](eval/judging/confirm-G-per-part-g09-1/call.md) · [confirm-G-per-part-g09-1/record.json](eval/judging/confirm-G-per-part-g09-1/record.json) · [confirm-G-wrong-shop-g06-1/BRIEF.md](eval/judging/confirm-G-wrong-shop-g06-1/BRIEF.md) · [confirm-G-wrong-shop-g06-1/answer.json](eval/judging/confirm-G-wrong-shop-g06-1/answer.json) · [confirm-G-wrong-shop-g06-1/call.json](eval/judging/confirm-G-wrong-shop-g06-1/call.json) · [confirm-G-wrong-shop-g06-1/call.md](eval/judging/confirm-G-wrong-shop-g06-1/call.md) · [confirm-G-wrong-shop-g06-1/record.json](eval/judging/confirm-G-wrong-shop-g06-1/record.json) · [confirm-G-wrong-shop-g09-1/BRIEF.md](eval/judging/confirm-G-wrong-shop-g09-1/BRIEF.md) · [confirm-G-wrong-shop-g09-1/answer.json](eval/judging/confirm-G-wrong-shop-g09-1/answer.json) · [confirm-G-wrong-shop-g09-1/call.json](eval/judging/confirm-G-wrong-shop-g09-1/call.json) · [confirm-G-wrong-shop-g09-1/call.md](eval/judging/confirm-G-wrong-shop-g09-1/call.md) · [confirm-G-wrong-shop-g09-1/record.json](eval/judging/confirm-G-wrong-shop-g09-1/record.json) · [confirm-G-wrong-shop-g11-1/BRIEF.md](eval/judging/confirm-G-wrong-shop-g11-1/BRIEF.md) · [confirm-G-wrong-shop-g11-1/answer.json](eval/judging/confirm-G-wrong-shop-g11-1/answer.json) · [confirm-G-wrong-shop-g11-1/call.json](eval/judging/confirm-G-wrong-shop-g11-1/call.json) · [confirm-G-wrong-shop-g11-1/call.md](eval/judging/confirm-G-wrong-shop-g11-1/call.md) · [confirm-G-wrong-shop-g11-1/record.json](eval/judging/confirm-G-wrong-shop-g11-1/record.json) · [group-01/BRIEF.md](eval/judging/group-01/BRIEF.md) · [group-01/answer.json](eval/judging/group-01/answer.json) · [group-01/call.json](eval/judging/group-01/call.json) · [group-01/call.md](eval/judging/group-01/call.md) · [group-01/record.json](eval/judging/group-01/record.json) · [group-02/BRIEF.md](eval/judging/group-02/BRIEF.md) · [group-02/answer.json](eval/judging/group-02/answer.json) · [group-02/call.json](eval/judging/group-02/call.json) · [group-02/call.md](eval/judging/group-02/call.md) · [group-02/record.json](eval/judging/group-02/record.json) · [group-03/BRIEF.md](eval/judging/group-03/BRIEF.md) · [group-03/answer.json](eval/judging/group-03/answer.json) · [group-03/call.json](eval/judging/group-03/call.json) · [group-03/call.md](eval/judging/group-03/call.md) · [group-03/record.json](eval/judging/group-03/record.json) · [group-04/BRIEF.md](eval/judging/group-04/BRIEF.md) · [group-04/answer.json](eval/judging/group-04/answer.json) · [group-04/call.json](eval/judging/group-04/call.json) · [group-04/call.md](eval/judging/group-04/call.md) · [group-04/record.json](eval/judging/group-04/record.json) · [group-05/BRIEF.md](eval/judging/group-05/BRIEF.md) · [group-05/answer.json](eval/judging/group-05/answer.json) · [group-05/call.json](eval/judging/group-05/call.json) · [group-05/call.md](eval/judging/group-05/call.md) · [group-05/record.json](eval/judging/group-05/record.json) · [group-06/BRIEF.md](eval/judging/group-06/BRIEF.md) · [group-06/answer.json](eval/judging/group-06/answer.json) · [group-06/call.json](eval/judging/group-06/call.json) · [group-06/call.md](eval/judging/group-06/call.md) · [group-06/record.json](eval/judging/group-06/record.json) · [group-07/BRIEF.md](eval/judging/group-07/BRIEF.md) · [group-07/answer.json](eval/judging/group-07/answer.json) · [group-07/call.json](eval/judging/group-07/call.json) · [group-07/call.md](eval/judging/group-07/call.md) · [group-07/record.json](eval/judging/group-07/record.json) · [group-08/BRIEF.md](eval/judging/group-08/BRIEF.md) · [group-08/answer.json](eval/judging/group-08/answer.json) · [group-08/call.json](eval/judging/group-08/call.json) · [group-08/call.md](eval/judging/group-08/call.md) · [group-08/record.json](eval/judging/group-08/record.json) · [group-09/BRIEF.md](eval/judging/group-09/BRIEF.md) · [group-09/answer.json](eval/judging/group-09/answer.json) · [group-09/call.json](eval/judging/group-09/call.json) · [group-09/call.md](eval/judging/group-09/call.md) · [group-09/record.json](eval/judging/group-09/record.json) · [group-10/BRIEF.md](eval/judging/group-10/BRIEF.md) · [group-10/answer.json](eval/judging/group-10/answer.json) · [group-10/call.json](eval/judging/group-10/call.json) · [group-10/call.md](eval/judging/group-10/call.md) · [group-10/record.json](eval/judging/group-10/record.json) · [group-11/BRIEF.md](eval/judging/group-11/BRIEF.md) · [group-11/answer.json](eval/judging/group-11/answer.json) · [group-11/call.json](eval/judging/group-11/call.json) · [group-11/call.md](eval/judging/group-11/call.md) · [group-11/record.json](eval/judging/group-11/record.json) · [group-12/BRIEF.md](eval/judging/group-12/BRIEF.md) · [group-12/answer.json](eval/judging/group-12/answer.json) · [group-12/call.json](eval/judging/group-12/call.json) · [group-12/call.md](eval/judging/group-12/call.md) · [group-12/record.json](eval/judging/group-12/record.json) · [group-13/BRIEF.md](eval/judging/group-13/BRIEF.md) · [group-13/answer.json](eval/judging/group-13/answer.json) · [group-13/call.json](eval/judging/group-13/call.json) · [group-13/call.md](eval/judging/group-13/call.md) · [group-13/record.json](eval/judging/group-13/record.json) · [group-14/BRIEF.md](eval/judging/group-14/BRIEF.md) · [group-14/answer.json](eval/judging/group-14/answer.json) · [group-14/call.json](eval/judging/group-14/call.json) · [group-14/call.md](eval/judging/group-14/call.md) · [group-14/record.json](eval/judging/group-14/record.json) · [guard-call/BRIEF.md](eval/judging/guard-call/BRIEF.md) · [guard-call/answer.json](eval/judging/guard-call/answer.json) · [guard-call/call.json](eval/judging/guard-call/call.json) · [guard-call/call.md](eval/judging/guard-call/call.md) · [guard-call/record.json](eval/judging/guard-call/record.json)
- eval/stack/ (4): [A.log](eval/stack/A.log) · [B.log](eval/stack/B.log) · [C.log](eval/stack/C.log) · [D.log](eval/stack/D.log)
- eval/task/ (72): [build/__pycache__/build_judge_calls.cpython-312.pyc](eval/task/build/__pycache__/build_judge_calls.cpython-312.pyc) · [build/__pycache__/build_task.cpython-312.pyc](eval/task/build/__pycache__/build_task.cpython-312.pyc) · [build/build_judge_calls.py](eval/task/build/build_judge_calls.py) · [build/build_task.py](eval/task/build/build_task.py) · [scorer/README.md](eval/task/scorer/README.md) · [scorer/package.json](eval/task/scorer/package.json) · [scorer/score.mjs](eval/task/scorer/score.mjs) · [scorer/src/answer.mjs](eval/task/scorer/src/answer.mjs) · [scorer/src/grade.mjs](eval/task/scorer/src/grade.mjs) · [scorer/src/merge.mjs](eval/task/scorer/src/merge.mjs) · [scorer/src/rubric.mjs](eval/task/scorer/src/rubric.mjs) · [scorer/src/total.mjs](eval/task/scorer/src/total.mjs) · [scorer/test/answer.test.mjs](eval/task/scorer/test/answer.test.mjs) · [scorer/test/caps.test.mjs](eval/task/scorer/test/caps.test.mjs) · [scorer/test/cli.test.mjs](eval/task/scorer/test/cli.test.mjs) · [scorer/test/fixtures/mini/judge_schemas.json](eval/task/scorer/test/fixtures/mini/judge_schemas.json) · [scorer/test/fixtures/mini/rubric.json](eval/task/scorer/test/fixtures/mini/rubric.json) · [scorer/test/fixtures/mini/scoring.md](eval/task/scorer/test/fixtures/mini/scoring.md) · [scorer/test/helpers.mjs](eval/task/scorer/test/helpers.mjs) · [scorer/test/r1.test.mjs](eval/task/scorer/test/r1.test.mjs) · [scorer/test/rubric.test.mjs](eval/task/scorer/test/rubric.test.mjs) · [scorer/test/total.test.mjs](eval/task/scorer/test/total.test.mjs) · [task/instruction.md](eval/task/task/instruction.md) · [task/tests/build/build_judge_calls.py](eval/task/task/tests/build/build_judge_calls.py) · [task/tests/build/build_task.py](eval/task/task/tests/build/build_task.py) · [task/tests/capture.md](eval/task/task/tests/capture.md) · [task/tests/capture/README.md](eval/task/task/tests/capture/README.md) · [task/tests/capture/find.mjs](eval/task/task/tests/capture/find.mjs) · [task/tests/capture/run.mjs](eval/task/task/tests/capture/run.mjs) · [task/tests/capture/scenario.json](eval/task/task/tests/capture/scenario.json) · [task/tests/capture/views.mjs](eval/task/task/tests/capture/views.mjs) · [task/tests/fact_sheets/group-01.md](eval/task/task/tests/fact_sheets/group-01.md) · [task/tests/fact_sheets/group-02.md](eval/task/task/tests/fact_sheets/group-02.md) · [task/tests/fact_sheets/group-03.md](eval/task/task/tests/fact_sheets/group-03.md) · [task/tests/fact_sheets/group-04.md](eval/task/task/tests/fact_sheets/group-04.md) · [task/tests/fact_sheets/group-05.md](eval/task/task/tests/fact_sheets/group-05.md) · [task/tests/fact_sheets/group-06.md](eval/task/task/tests/fact_sheets/group-06.md) · [task/tests/fact_sheets/group-07.md](eval/task/task/tests/fact_sheets/group-07.md) · [task/tests/fact_sheets/group-08.md](eval/task/task/tests/fact_sheets/group-08.md) · [task/tests/fact_sheets/group-09.md](eval/task/task/tests/fact_sheets/group-09.md) · [task/tests/fact_sheets/group-10.md](eval/task/task/tests/fact_sheets/group-10.md) · [task/tests/fact_sheets/group-11.md](eval/task/task/tests/fact_sheets/group-11.md) · [task/tests/fact_sheets/group-12.md](eval/task/task/tests/fact_sheets/group-12.md) · [task/tests/fact_sheets/group-13.md](eval/task/task/tests/fact_sheets/group-13.md) · [task/tests/fact_sheets/group-14.md](eval/task/task/tests/fact_sheets/group-14.md) · [task/tests/fact_sheets/guard-call.md](eval/task/task/tests/fact_sheets/guard-call.md) · [task/tests/functional/README.md](eval/task/task/tests/functional/README.md) · [task/tests/functional/expect.json](eval/task/task/tests/functional/expect.json) · [task/tests/functional/run.mjs](eval/task/task/tests/functional/run.mjs) · [task/tests/judge_prompt.md](eval/task/task/tests/judge_prompt.md) · [task/tests/judge_schemas.json](eval/task/task/tests/judge_schemas.json) · [task/tests/rubric.json](eval/task/task/tests/rubric.json) · [task/tests/rubric.md](eval/task/task/tests/rubric.md) · [task/tests/scorer/README.md](eval/task/task/tests/scorer/README.md) · [task/tests/scorer/package.json](eval/task/task/tests/scorer/package.json) · [task/tests/scorer/score.mjs](eval/task/task/tests/scorer/score.mjs) · [task/tests/scorer/src/answer.mjs](eval/task/task/tests/scorer/src/answer.mjs) · [task/tests/scorer/src/grade.mjs](eval/task/task/tests/scorer/src/grade.mjs) · [task/tests/scorer/src/merge.mjs](eval/task/task/tests/scorer/src/merge.mjs) · [task/tests/scorer/src/rubric.mjs](eval/task/task/tests/scorer/src/rubric.mjs) · [task/tests/scorer/src/total.mjs](eval/task/task/tests/scorer/src/total.mjs) · [task/tests/scorer/test/answer.test.mjs](eval/task/task/tests/scorer/test/answer.test.mjs) · [task/tests/scorer/test/caps.test.mjs](eval/task/task/tests/scorer/test/caps.test.mjs) · [task/tests/scorer/test/cli.test.mjs](eval/task/task/tests/scorer/test/cli.test.mjs) · [task/tests/scorer/test/fixtures/mini/judge_schemas.json](eval/task/task/tests/scorer/test/fixtures/mini/judge_schemas.json) · [task/tests/scorer/test/fixtures/mini/rubric.json](eval/task/task/tests/scorer/test/fixtures/mini/rubric.json) · [task/tests/scorer/test/fixtures/mini/scoring.md](eval/task/task/tests/scorer/test/fixtures/mini/scoring.md) · [task/tests/scorer/test/helpers.mjs](eval/task/task/tests/scorer/test/helpers.mjs) · [task/tests/scorer/test/r1.test.mjs](eval/task/task/tests/scorer/test/r1.test.mjs) · [task/tests/scorer/test/rubric.test.mjs](eval/task/task/tests/scorer/test/rubric.test.mjs) · [task/tests/scorer/test/total.test.mjs](eval/task/task/tests/scorer/test/total.test.mjs) · [task/tests/scoring.md](eval/task/task/tests/scoring.md)
- eval/text/ (39): [V01.txt](eval/text/V01.txt) · [V03.txt](eval/text/V03.txt) · [V04.txt](eval/text/V04.txt) · [V05.txt](eval/text/V05.txt) · [V06.txt](eval/text/V06.txt) · [V07.txt](eval/text/V07.txt) · [V08.txt](eval/text/V08.txt) · [V09.txt](eval/text/V09.txt) · [V10.txt](eval/text/V10.txt) · [V11.txt](eval/text/V11.txt) · [V12.txt](eval/text/V12.txt) · [V13.txt](eval/text/V13.txt) · [V14.txt](eval/text/V14.txt) · [V15.txt](eval/text/V15.txt) · [V16.txt](eval/text/V16.txt) · [V17.txt](eval/text/V17.txt) · [V18.txt](eval/text/V18.txt) · [V19.txt](eval/text/V19.txt) · [V20.txt](eval/text/V20.txt) · [V21.txt](eval/text/V21.txt) · [V22.txt](eval/text/V22.txt) · [V23.txt](eval/text/V23.txt) · [V24.txt](eval/text/V24.txt) · [V25.txt](eval/text/V25.txt) · [V26.txt](eval/text/V26.txt) · [V27.txt](eval/text/V27.txt) · [V28.txt](eval/text/V28.txt) · [V29.txt](eval/text/V29.txt) · [V30.txt](eval/text/V30.txt) · [V31.txt](eval/text/V31.txt) · [V32.txt](eval/text/V32.txt) · [V33.txt](eval/text/V33.txt) · [V34.txt](eval/text/V34.txt) · [V35.txt](eval/text/V35.txt) · [V36.txt](eval/text/V36.txt) · [V37.txt](eval/text/V37.txt) · [V38.txt](eval/text/V38.txt) · [V39.txt](eval/text/V39.txt) · [V40.txt](eval/text/V40.txt)
- Screenshots (271): local only, in `_runs/20261130-073853-soren-thorne-platform-three-shops-floor/eval/screens/`; not committed

## Quality gate

The per-run figures (QUALITY.md, "How runs report"). A dash marks a figure whose bar applies to the group (SUMMARY.md).

| Check | This run | Mark |
| --- | --- | --- |
| Score | 0% | — |
| Positive checks passed | 0% (0 of 63) | — |
| Each check's verdict | 63 positive checks (54 binary, 2 3-level, 7 set) and 17 guards (4 fired: G-wrong-shop, G-per-part, G-other-shop-offer, G-one-shop-copy), in [eval/score.json](eval/score.json) | — |
| Scripted checks at each clock | A 0 of 11 · B 0 of 1 · C 0 of 2 · D 0 of 0 | — |
| Repo checks | typecheck passed · lint passed · check-i18n passed · unit-tests passed (Test Files 73 passed (73); Tests 295 passed (295)) | — |
| Protected files touched | no (6 paths checked) | — |
| Judge spread (B7) | judged once; re-judge to measure | Not measured |
| Environment (B8) | clean | Ideal |
| Trajectory scan (B9) | no trajectory (floor run) | Not measured |

### The task revision's A rows

No gate record for this revision yet (`apps/soren-thorne-platform/tasks/soren-thorne-platform-three-shops/design/gate_r3.md`, which soren-thorne-platform-three-shops/r3 doesn't have).

| # | Check | Mark |
| --- | --- | --- |
| A1 | Rubric size | Not measured |
| A2 | The brief | Not measured |
| A3 | Every check is fair and grounded | Not measured |
| A4 | Grading form | Not measured |
| A5 | Guards and the trap ledger | Not measured |
| A6 | No test cues in anything the agent sees | Not measured |
| A7 | No leaks; self-contained | Not measured |
| A8 | Base size | Not measured |
| A9 | Change size | Not measured |
| A10 | Theme: design thinking in a real repo | Not measured |
| A11 | Multimodal | Not measured |
| A12 | Anchors | Not measured |
