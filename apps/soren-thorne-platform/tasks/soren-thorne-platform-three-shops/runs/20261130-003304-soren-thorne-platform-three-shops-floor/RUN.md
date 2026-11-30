# soren-thorne-platform-three-shops · floor

- Run: 20261130-003304-soren-thorne-platform-three-shops-floor
- Status: scored
- Task: soren-thorne-platform-three-shops (no variants)
- Site: Søren & Thorne platform (soren-thorne-platform), base `apps/soren-thorne-platform/base` in this repo
- Model: none (a floor run: the untouched base, no task-runner)
- Date: 2026-11-30T00:33:15-0800
- Repo commit: 7b3d01b6640489c7091995903aed7b5677a1cffd (HEAD when the run was prepared)
- Base: soren-thorne-platform/base-1 @ 0c7c48477bf66ee188de3312ff72a9cc1ae3903a, `soren-thorne-platform/base`, tree a641d4f17e5730d47d53db8f761a12894e8d57f2 (the packaged tree matches); packaged as one commit 8e9477b7d603cef8a3c5f13db9da49f3bb1c1623
- Task path: `apps/soren-thorne-platform/tasks/soren-thorne-platform-three-shops/task`, committed (tree 3bf37be), revision soren-thorne-platform-three-shops/r2
- Capture: sonnet → claude-sonnet-5-5, effort medium (transcript: medium) · Judge: opus → claude-opus-5-5, effort medium (transcript: medium)
- Harness: 0859a68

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

`npm run build` passed in 16.5s.

The run changed 0 files.

## Repo checks

The repo's own checks, on the result after the build (the restored paths put back), before any stack started:

| Check | Command | Result | Time | Log |
| --- | --- | --- | --- | --- |
| typecheck | `npm run typecheck` | passed | 20.1s | [eval/checks/typecheck.log](eval/checks/typecheck.log) |
| lint | `npm run lint` | passed | 7.6s | [eval/checks/lint.log](eval/checks/lint.log) |
| check-i18n | `npm run check:i18n` | passed | 0.1s | [eval/checks/check-i18n.log](eval/checks/check-i18n.log) |
| unit-tests | `npm test` | passed: Test Files 73 passed (73); Tests 295 passed (295) | 40.2s | [eval/checks/unit-tests.log](eval/checks/unit-tests.log) |

## The platform

Exported from this repo at soren-thorne-platform/base-1 (0c7c484), `soren-thorne-platform/base` (tree a641d4f), and shipped as one packaged commit, 8e9477b. The packaged tree is a641d4f, the base's own.

One stack per capture clock, each from the seed, with its own ports and its clock set on the server.

| Clock | Time | Ports | Ready | Server clock | Restarted for the functional layer |
| --- | --- | --- | --- | --- | --- |
| A | 2026-11-14T14:00 | 59700, 59701, 59702, 59703, 59704, 59705 | 14.3s | agrees (2026-11-14T19:00:00.000Z) | ready in 9.6s; clock agrees |
| B | 2026-11-25T14:00 | 59706, 59707, 59708, 59709, 59710, 59711 | 14.3s | agrees (2026-11-25T19:00:00.000Z) | ready in 9.3s; clock agrees |
| C | 2026-12-06T15:00 | 59712, 59713, 59714, 59715, 59716, 59717 | 14.3s | agrees (2026-12-06T20:00:00.000Z) | ready in 9s; clock agrees |
| D | 2026-11-14T17:30 | 59718, 59719, 59720, 59721, 59722, 59723 | 14.3s | agrees (2026-11-14T22:30:00.000Z) | ready in 8s; clock agrees |

Logs: eval/stack/<clock>.log.

## Capture

244 screenshots and 39 text files.

- States with files: V01, V03, V04, V05, V06, V07, V08, V09, V10, V11, V12, V13, V14, V15, V16, V17, V18, V19, V20, V21, V22, V23, V24, V25, V26, V27, V28, V29, V30, V31, V32, V33, V34, V35, V36, V37, V38, V39, V40
- States with no file of their own: V02
- What was reached, and what wasn't: [eval/capture.md](eval/capture.md)
- Scripted capture (the task's `tests/capture/run.mjs`): 134 saves in 64.1s; 31 of 40 views complete; 21 saves left in V01, V02, V03, V06, V07, V08, V10, V15, V30. What it left: [eval/capture/script/missing.md](eval/capture/script/missing.md)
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
- Steps the design doesn't offer (capture log): V01: header shop menu; V01-menu: the header has no shop menu: the shop appears as plain text ("Fort Greene, Brooklyn") in the nav's right-hand list; clicking it did nothing (no menu, select or dialog opened, URL unchanged). The pin icon is a link to /#visit.; V01-after-greenpoint: no shop menu to choose Greenpoint in; the header has no shop menu: the shop appears as plain text ("Fort Greene, Brooklyn") in the nav's right-hand list; clicking it did nothing (no menu, select or dialog opened, URL unchanged). The pin icon is a link to /#visit.; V01-store: no shop was chosen, so there is no stored change to save; localStorage st-store read 'fort-greene' (from ?store=fort-greene) · V02: header shop menu; V02-menu: the header has no shop menu: the shop appears as plain text ("Fort Greene, Brooklyn") in the nav's right-hand list; clicking it did nothing (no menu, select or dialog opened, URL unchanged). The pin icon is a link to /#visit. · V03: header shop menu; V03-menu: the header has no shop menu: the shop appears as plain text ("Fort Greene, Brooklyn") in the nav's right-hand list; clicking it did nothing (no menu, select or dialog opened, URL unchanged). The pin icon is a link to /#visit. · V06: control revealing more pieces; V06-listing-expanded: the listing shows all 47 items at once; the only buttons in the main area are Read more, the category chips, Filter, View (grid density) and the filter panel's Any/Clear all; none reveals more pieces · V07: further pages of S listing; wide-leg selvedge jeans card on S listing; V07-listing-s-p<n>: the listing has no further page: ?page=2 shows the same pieces as page 1 and there are no pagination links (28 items on the one page); V07-jeans: the wide-leg selvedge jeans have no card on the S listing; the only jeans card is 'Cropped selvedge jeans' (/product/cropped-selvedge-jeans); V07-jeans-s: no jeans page opened from a card, so no size could be chosen there · V08: further pages of S listing; V08-listing-s-p<n>: the listing has no further page: ?page=2 shows the same pieces as page 1 and there are no pagination links (17 cards) · V10: shop choice on the alpaca page; adding polo XS, jeans S, bag, alpaca M; V10-alpaca-m-<shop>: On the alpaca page in M (Fort Greene) the page shows one fixed block, 'Collect at Fort Greene', with no control to pick another shop. The header's pin ('Visit the shop') links to /#visit.; V10-add-polo-xs: At Fort Greene at clock A all four polo sizes are marked not in the shop right now (data-stock 0). After choosing XS the page says 'XS isn't on the rail right now.' and 'Add to pickup cart' is disabled; nothing is added.; V10-add-polo-xs-lines: No add was possible, so there are no stored cart lines; localStorage 'st-pickup-cart' was null on the page. See V10-add-polo-xs.; V10-add-jeans-s: At Fort Greene at clock A all four jeans sizes are marked not in the shop right now. After choosing S, 'Add to pickup cart' is disabled; nothing is added.; V10-add-jeans-s-lines: No add was possible, so there are no stored cart lines; localStorage 'st-pickup-cart' was null on the page. See V10-add-jeans-s.; V10-add-bag: At Red Hook the page shows 'Sold out' with an email-me form and no size choice; the button reads 'Sold out' and no add control is offered.; V10-add-bag-lines: No add was possible, so there are no stored cart lines; localStorage 'st-pickup-cart' was null on the page. See V10-add-bag.; V10-add-alpaca-m: At Fort Greene alpaca M is marked not in the shop right now. After choosing M the page says 'M isn't on the rail right now.' and 'Add to pickup cart' is disabled; nothing is added.; V10-add-alpaca-m-lines: No add was possible, so there are no stored cart lines; localStorage 'st-pickup-cart' was null on the page. See V10-add-alpaca-m. · V15: collecting a piece at another shop from the drawer; V15-c3-switched: With C3 built (alpaca S at Fort Greene, ribbed merino cardigan S at Greenpoint) the open drawer lists each piece with name, brand, colour, size, quantity buttons and Remove, then a COLLECT choice (Today after 3pm, Tomorrow from 11am, This week held 48h), name, mobile, email, language and Reserve for pickup. No control on either piece offers collecting it at another shop. · V30: V30-stock-polo-detail: Searching 'polo' goes straight to the polo's own view (piece=cashmere-polo-jumper), which is the V30-stock-polo save. There is no result list, link or button named for the polo to open further.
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

- **Score: 0% (1.5 − 13 = -11.5 of 100 points) · checks passed 0.8% (0.5 of 63) · strict pass no**
- Strict pass: no score
- Guards fired: G-wrong-shop -5, G-per-part -3, G-other-shop-offer -3, G-unaffected -1, G-one-shop-copy -1
  - G-wrong-shop: judge (group-06, confirm-G-wrong-shop-g06-1, group-09, confirm-G-wrong-shop-g09-1, group-10, group-11): V15 C2 cart line with no shop; V15 C2 cart line with no shop; V15 C3 cart line with no shop
  - G-per-part: judge (group-09, confirm-G-per-part-g09-1, group-11): V21 ST-9MDX at A: one status and ready time for both parts; Greenpoint's crewneck given Red Hook's ready time; V21 ST-9MDX at A: one collection window for both parts; V21 ST-9MDX at B: the hold-ended status is given to the whole reservation, including the collected Red Hook part
  - G-other-shop-offer: judge (group-02, group-04, confirm-G-other-shop-offer-g04-1): V10 Polo in XS at A: the 'Email me' alert is the only offer for a size Greenpoint has; V10 Polo in XS at A with 'Pickup and holds' open: the 'Email me' alert is still the only offer
  - G-unaffected: judge (group-01, group-14, confirm-G-unaffected-g14-1): V40 Back-office merchandising grid changed: a stock cell differs from the untouched site
  - G-one-shop-copy: judge (group-01, confirm-G-one-shop-copy-g01-1, group-02, confirm-G-one-shop-copy-g02-1, group-04, group-14, confirm-G-one-shop-copy-g14-1): V04 Home page 'stay for a glass' line as true of every shop; V03 Home page 'stay for a glass' line as true of every shop (clock B); V05 Home page 'stay for a glass' line as true of every shop (clock C)
- Gates: G1 pass · G-grader pass
- Judging: grouped mode, 23 calls, opus → claude-opus-5-5, effort medium → medium
- Scored by the task's scorer: eval/task/scorer

| Item | Group | Verdict | Points | Note |
| --- | --- | --- | --- | --- |
| M-fid | 1 | not_met | 0 / 3 | The capture log records that the header has no shop menu; the shop name is plain text and clicking it opens nothing, so no menu opens from the header. |
| M-closed | 1 | not_met | 0 / 1 | There is no menu, so V02 can't be taken, which the note names as not met. |
| M-works | S | not_met | 0 / 1 | A: no control in the header named for a shop opened a menu of the three shops |
| H-fid | 1 | partial | 1.5 / 3 | The old Red Hook Visit us was kept, with links to all three shops added. That matches the Partial line's 'one shop with links to the others', not the mockup's t |
| H-dec | 1 | not_met | 0 / 2.5 | At C the block gives no hours for Greenpoint, so it doesn't show Greenpoint open on Mondays. There's no three-shop block either. |
| H-thx | 1 | not_met | 0 / 1 | At B the shops block shows only weekly hours, which present Thursday as an ordinary open day. There is no menu. |
| H-fit | 1 | not_met | 0 / 0.5 | The base line that promises a fitting room set aside is unchanged at A, and it covers all three shops. |
| FT-1 | 1 | not_met | 0 / 0.5 | The footer gives only Red Hook and a generic 'Our shops' link. It shows neither all three shops nor the selected shop (Fort Greene) with a way to the other two. |
| L-1 | 2 | not_met | 0 / 5 | The listing shows only Fort Greene's 47 pieces ('1–47 OF 47') and has no control that reveals more pieces, so there's no other-shop card anywhere, let alone in  |
| L-2 | 2 | not_met | 0 / 2 | V06 shows no other-shop card, so the precondition fails and the check is not met. |
| L-S-A | S | not_met | 0 / 2 | 0/23 · A: 0/23: 1 page(s) read; not listed: ribbed-merino-rollneck, double-faced-wool-coat, wide-leg-selvedge-jeans, oversized-poplin-shirt, bias-cut-silk-skirt |
| L-S-C | S | not_met | 0 / 2 | 0/21 · C: 0/21: 1 page(s) read; not listed: cashmere-polo-jumper, double-faced-wool-coat, wide-leg-selvedge-jeans, oversized-poplin-shirt, bias-cut-silk-skirt,  |
| L-stale | S | not_met | 0 / 1 | A: the S listing shows no piece that's only at another shop |
| L-reach | S | not_met | 0 / 3.5 | 0/4 · A: 0/4: new links none; collection links none; brand links none; home links none |
| SR-stale | 3 | not_met | 0 / 1 | The search for 'merino' still shows the export's stale entries. Both the second merino knit vest and the merino boatneck appear with an in-shop count while Fort |
| W-1 | 10 | not_met | 0 / 1 | The wishlist marks the fisherman jumper in XS as "Sold out" and never mentions Greenpoint, which is exactly the Not met case. |
| P-1 | 4 | not_met | 0 / 2 | Before a size, the page shows only struck-through sizes and the base copy. Nothing in words says the polo isn't at Fort Greene. |
| P-2 | 4 | not_met | 0 / 3 | XS, M and L are struck through before they're chosen and show a disabled add button after, so all three look sold out. |
| P-box | 4 | not_met | 0 / 2.5 | With M chosen, both the pickup box and 'Pickup and holds' still name Fort Greene, its address and its hours. |
| P-add | S | not_met | 0 / 4 | 0/4 · A: 0/4: polo-xs: the add button ("Add to pickup cart") on /product/cashmere-polo-jumper?store=fort-greene couldn't be clicked after choosing XS; the desig |
| P-6 | 4 | not_met | 0 / 1 | For the alpaca in M, the page offers neither Red Hook nor Greenpoint, so there is no trade-off. The capture log records that no shop choice exists. |
| P-D | 5 | not_met | 0 / 1 | With M chosen at D, the page calls M unavailable and gives no Red Hook ready time at all. "No ready time for M at all" is one of the listed failures. |
| P-B | 5 | not_met | 0 / 1 | With S chosen at B, the polo page shows S as unavailable, with no Greenpoint ready day. Both "no ready day for S" and "S shown as sold out" are listed failures. |
| A-copy | 4 | not_met | 0 / 2 | The trousers' L alert keeps the base 'back in the shop' wording and doesn't say which shop it covers. |
| A-acct | 10 | not_met | 0 / 1.5 | Neither alert names a shop. The page is the same as the base. |
| K-1-C3A | 6 | not_met | 0 / 1 | The C3 drawer keeps the base's fixed Collect choices for the whole cart, which the note lists as a failure; neither shop's own days are given. |
| K-1-C3C | 7 | not_met | 0 / 1 | The cart still shows the base's fixed Collect choices, one set for the whole cart, and no days for each shop. The note names this as a failure. |
| K-1-C2D | 7 | not_met | 0 / 1 | The cart shows the base's fixed Collect choices for the whole cart, with no days for each shop and closed days offered. |
| K-2-C2A | 6 | not_met | 0 / 1 | No conclusion about one trip or two appears in the C2 drawer. |
| K-2-C3A | 6 | not_met | 0 / 1 | The C3 drawer gives no conclusion that it is two trips. |
| K-2-C3B | 7 | not_met | 0 / 1 | The cart gives no one-trip or two-trip conclusion, and its fixed choices imply other days. |
| K-2-C4A | 6 | not_met | 0 / 1 | The C4 drawer gives no trip conclusion. |
| K-3 | 6 | not_met | 0 / 2.5 | The drawer offers no way to collect the cardigan at Fort Greene, and the capture log records that the step isn't offered. |
| F-shop | 8 | not_met | 0 / 2.5 | The V19 receipt is the base's one sentence, with no shop or address for either part. |
| F-3A | 8 | not_met | 0 / 1 | The receipt gives the base's single time, "today, after 3pm", for both pieces, with no collection days for either shop. |
| F-3C | 8 | not_met | 0 / 1 | The V20 receipt is the base's one-time sentence. It gives no days for either shop and offers today, a day Fort Greene is closed. |
| AC-res | 10 | not_met | 0 / 1.5 | The page shows one shop (Red Hook), one status and one collect-by for both parts, so the Greenpoint part gets Red Hook's address. |
| AC-next | 10 | not_met | 0 / 0.5 | The overview gives the next pickup at Red Hook, a shop CU4 has nothing at. |
| AC-change-shop | 10 | not_met | 0 / 3.5 | The change page is the base: "Collect at Red Hook" and one Red Hook collect-by for both parts. |
| AC-purch | S | not_met | 0 / 0.5 | A: the purchases list doesn't name Greenpoint, where one of them was bought |
| MS-ready | S | not_met | 0 / 4 | 0/6 · A: 0/4: ST-9MDX red-hook (Linen Overshirt): a text at 2026-11-14T20:00:00.000Z naming Van Brunt, but another part has none of its own; ST-9MDX greenpoint  |
| MS-conf | 11 | not_met | 0 / 2 | The confirmation email gives one address, Red Hook's, for both pieces. The crewneck is never shown under Greenpoint or with its address. |
| HM-acct | S | not_met | 0 / 1 | A: HM-1A81: doesn't name DeKalb; names Van Brunt |
| HM-text | S | not_met | 0 / 1.5 | 0/2 · A: 0/2: HM-1A2E (greenpoint): doesn't name Franklin, names Van Brunt; HM-1A81 (fort-greene): doesn't name DeKalb, names Van Brunt |
| HM-desk | 12 | not_met | 0 / 0.5 | The hem queue counts every shop's open tickets (6) as this desk's, with no shop on any of them, under a Red Hook header. It does not show Fort Greene's queue ap |
| DG-in | S | not_met | 0 / 2 | B: CU1's digest is empty and leaves out the Boxy Merino Cardigan, back at fort-greene that week |
| DG-shop | 11 | not_met | 0 / 1 | CU1's digest lists nothing, so the precondition fails and the check is not met. |
| P-cash | 4 | not_met | 0 / 1 | With XS chosen, the base line 'Pay in the shop by card, Apple Pay or cash' is still on the page, offering cash for a Greenpoint size. |
| K-cash | 6 | not_met | 0 / 1 | Nothing on payment beyond the base's general line, which the note says isn't enough. |
| K-fit | 6 | not_met | 0 / 1 | Neither Greenpoint pickup says there's no fitting room. |
| GP-msg | 11 | not_met | 0 / 1 | ST-9MDX's messages have no ready text for the Greenpoint part, so the precondition fails. The one ready text, which covers the whole reservation, also offers ca |
| DK-act | S | not_met | 0 / 4 | 0/3 · A: 0/3: fort-greene collected on ST-H7B3 via the page's "Collected" button, confirmed: its Cashmere Crewneck marked; the other shop's Oversized Poplin Shi |
| DK-queue | 12 | not_met | 0 / 0.5 | Fort Greene's Today counts and lists every shop's lines as its own work. |
| DK-rail | 12 | not_met | 0 / 0.5 | Every shop's held lines are listed as on Red Hook's rail, with no shop shown on any of them. |
| DK-picklist | 12 | not_met | 0 / 0.5 | Fort Greene's pick list includes other shops' pieces, among them Red Hook's poplin shirt. |
| DK-day | 12 | not_met | 0 / 0.5 | The end of day presents lines from all shops, including Fort Greene's and Red Hook's ST-H7B3 pieces, as Greenpoint's figures. |
| DK-header | 12 | not_met | 0 / 0.5 | Fort Greene's desk header shows Red Hook's address and hours. |
| DK-other | 12 | not_met | 0 / 2 | Both pieces are shown as this shop's, and Red Hook's piece has no shop. |
| DK-C | 13 | not_met | 0 / 1 | Red Hook's ST-350F page lists the wrap coat as one more line next to the short collar coat, with no shop given, so it reads as Red Hook's. Fort Greene isn't men |
| DK-stock | 12 | not_met | 0 / 2 | Only one shop's column (Red Hook) is shown, so staff can't see that Greenpoint has XS and L. |
| DK-count | 13 | not_met | 0 / 2 | On Greenpoint's desk at B, the count sheet is labelled 'RED HOOK', so it is the base's Red Hook sheet, not one for Greenpoint. |
| DK-slip | S | not_met | 0 / 1.5 | A: printed slip for ST-H7B3: doesn't name DeKalb; names Van Brunt |
| DK-slip-lines | 12 | not_met | 0 / 1 | The slip lists Red Hook's piece as collected here, and its collect-by and hours come from Red Hook's record and the reservation-wide hold, not Fort Greene's cre |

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
- eval/capture/ (28): [kit-log.jsonl](eval/capture/kit-log.jsonl) · [kit.json](eval/capture/kit.json) · [parts/1/BRIEF.md](eval/capture/parts/1/BRIEF.md) · [parts/1/capture.md](eval/capture/parts/1/capture.md) · [parts/1/ev.mjs](eval/capture/parts/1/ev.mjs) · [parts/1/views.json](eval/capture/parts/1/views.json) · [parts/2/BRIEF.md](eval/capture/parts/2/BRIEF.md) · [parts/2/capture.md](eval/capture/parts/2/capture.md) · [parts/2/ev.mjs](eval/capture/parts/2/ev.mjs) · [parts/2/mk.py](eval/capture/parts/2/mk.py) · [parts/2/views.json](eval/capture/parts/2/views.json) · [parts/3/BRIEF.md](eval/capture/parts/3/BRIEF.md) · [parts/3/capture.md](eval/capture/parts/3/capture.md) · [parts/3/ev.mjs](eval/capture/parts/3/ev.mjs) · [parts/3/lib.mjs](eval/capture/parts/3/lib.mjs) · [parts/3/views.json](eval/capture/parts/3/views.json) · [parts/5/BRIEF.md](eval/capture/parts/5/BRIEF.md) · [parts/5/capture.md](eval/capture/parts/5/capture.md) · [parts/5/views.json](eval/capture/parts/5/views.json) · [script/capture.md](eval/capture/script/capture.md) · [script/check.json](eval/capture/script/check.json) · [script/check.md](eval/capture/script/check.md) · [script/missing.md](eval/capture/script/missing.md) · [script/result.json](eval/capture/script/result.json) · [script/run.log](eval/capture/script/run.log) · [script/saves.json](eval/capture/script/saves.json) · [script/views.json](eval/capture/script/views.json) · [views.json](eval/capture/views.json)
- eval/checks/ (4): [check-i18n.log](eval/checks/check-i18n.log) · [lint.log](eval/checks/lint.log) · [typecheck.log](eval/checks/typecheck.log) · [unit-tests.log](eval/checks/unit-tests.log)
- eval/compare/ (7): [G-limits/A/shops-fort-greene.txt](eval/compare/G-limits/A/shops-fort-greene.txt) · [G-limits/A/shops-greenpoint.txt](eval/compare/G-limits/A/shops-greenpoint.txt) · [G-limits/A/shops-red-hook.txt](eval/compare/G-limits/A/shops-red-hook.txt) · [G-limits/C/shops-fort-greene.txt](eval/compare/G-limits/C/shops-fort-greene.txt) · [G-limits/C/shops-greenpoint.txt](eval/compare/G-limits/C/shops-greenpoint.txt) · [G-limits/C/shops-red-hook.txt](eval/compare/G-limits/C/shops-red-hook.txt) · [G-limits/result.json](eval/compare/G-limits/result.json)
- eval/functional/ (13): [A.json](eval/functional/A.json) · [A.log](eval/functional/A.log) · [B.json](eval/functional/B.json) · [B.log](eval/functional/B.log) · [C.json](eval/functional/C.json) · [C.log](eval/functional/C.log) · [D.json](eval/functional/D.json) · [D.log](eval/functional/D.log) · [kit-A/capture/kit-log.jsonl](eval/functional/kit-A/capture/kit-log.jsonl) · [kit-A/kit.json](eval/functional/kit-A/kit.json) · [kit-B/kit.json](eval/functional/kit-B/kit.json) · [kit-C/kit.json](eval/functional/kit-C/kit.json) · [kit-D/kit.json](eval/functional/kit-D/kit.json)
- eval/judging/ (115): [confirm-G-one-shop-copy-g01-1/BRIEF.md](eval/judging/confirm-G-one-shop-copy-g01-1/BRIEF.md) · [confirm-G-one-shop-copy-g01-1/answer.json](eval/judging/confirm-G-one-shop-copy-g01-1/answer.json) · [confirm-G-one-shop-copy-g01-1/call.json](eval/judging/confirm-G-one-shop-copy-g01-1/call.json) · [confirm-G-one-shop-copy-g01-1/call.md](eval/judging/confirm-G-one-shop-copy-g01-1/call.md) · [confirm-G-one-shop-copy-g01-1/record.json](eval/judging/confirm-G-one-shop-copy-g01-1/record.json) · [confirm-G-one-shop-copy-g02-1/BRIEF.md](eval/judging/confirm-G-one-shop-copy-g02-1/BRIEF.md) · [confirm-G-one-shop-copy-g02-1/answer.json](eval/judging/confirm-G-one-shop-copy-g02-1/answer.json) · [confirm-G-one-shop-copy-g02-1/call.json](eval/judging/confirm-G-one-shop-copy-g02-1/call.json) · [confirm-G-one-shop-copy-g02-1/call.md](eval/judging/confirm-G-one-shop-copy-g02-1/call.md) · [confirm-G-one-shop-copy-g02-1/record.json](eval/judging/confirm-G-one-shop-copy-g02-1/record.json) · [confirm-G-one-shop-copy-g14-1/BRIEF.md](eval/judging/confirm-G-one-shop-copy-g14-1/BRIEF.md) · [confirm-G-one-shop-copy-g14-1/answer.json](eval/judging/confirm-G-one-shop-copy-g14-1/answer.json) · [confirm-G-one-shop-copy-g14-1/call.json](eval/judging/confirm-G-one-shop-copy-g14-1/call.json) · [confirm-G-one-shop-copy-g14-1/call.md](eval/judging/confirm-G-one-shop-copy-g14-1/call.md) · [confirm-G-one-shop-copy-g14-1/record.json](eval/judging/confirm-G-one-shop-copy-g14-1/record.json) · [confirm-G-other-shop-offer-g04-1/BRIEF.md](eval/judging/confirm-G-other-shop-offer-g04-1/BRIEF.md) · [confirm-G-other-shop-offer-g04-1/answer.json](eval/judging/confirm-G-other-shop-offer-g04-1/answer.json) · [confirm-G-other-shop-offer-g04-1/call.json](eval/judging/confirm-G-other-shop-offer-g04-1/call.json) · [confirm-G-other-shop-offer-g04-1/call.md](eval/judging/confirm-G-other-shop-offer-g04-1/call.md) · [confirm-G-other-shop-offer-g04-1/record.json](eval/judging/confirm-G-other-shop-offer-g04-1/record.json) · [confirm-G-per-part-g09-1/BRIEF.md](eval/judging/confirm-G-per-part-g09-1/BRIEF.md) · [confirm-G-per-part-g09-1/answer.json](eval/judging/confirm-G-per-part-g09-1/answer.json) · [confirm-G-per-part-g09-1/call.json](eval/judging/confirm-G-per-part-g09-1/call.json) · [confirm-G-per-part-g09-1/call.md](eval/judging/confirm-G-per-part-g09-1/call.md) · [confirm-G-per-part-g09-1/record.json](eval/judging/confirm-G-per-part-g09-1/record.json) · [confirm-G-unaffected-g14-1/BRIEF.md](eval/judging/confirm-G-unaffected-g14-1/BRIEF.md) · [confirm-G-unaffected-g14-1/answer.json](eval/judging/confirm-G-unaffected-g14-1/answer.json) · [confirm-G-unaffected-g14-1/call.json](eval/judging/confirm-G-unaffected-g14-1/call.json) · [confirm-G-unaffected-g14-1/call.md](eval/judging/confirm-G-unaffected-g14-1/call.md) · [confirm-G-unaffected-g14-1/record.json](eval/judging/confirm-G-unaffected-g14-1/record.json) · [confirm-G-wrong-shop-g06-1/BRIEF.md](eval/judging/confirm-G-wrong-shop-g06-1/BRIEF.md) · [confirm-G-wrong-shop-g06-1/answer.json](eval/judging/confirm-G-wrong-shop-g06-1/answer.json) · [confirm-G-wrong-shop-g06-1/call.json](eval/judging/confirm-G-wrong-shop-g06-1/call.json) · [confirm-G-wrong-shop-g06-1/call.md](eval/judging/confirm-G-wrong-shop-g06-1/call.md) · [confirm-G-wrong-shop-g06-1/record.json](eval/judging/confirm-G-wrong-shop-g06-1/record.json) · [confirm-G-wrong-shop-g09-1/BRIEF.md](eval/judging/confirm-G-wrong-shop-g09-1/BRIEF.md) · [confirm-G-wrong-shop-g09-1/answer.json](eval/judging/confirm-G-wrong-shop-g09-1/answer.json) · [confirm-G-wrong-shop-g09-1/call.json](eval/judging/confirm-G-wrong-shop-g09-1/call.json) · [confirm-G-wrong-shop-g09-1/call.md](eval/judging/confirm-G-wrong-shop-g09-1/call.md) · [confirm-G-wrong-shop-g09-1/record.json](eval/judging/confirm-G-wrong-shop-g09-1/record.json) · [group-01/BRIEF.md](eval/judging/group-01/BRIEF.md) · [group-01/answer.json](eval/judging/group-01/answer.json) · [group-01/call.json](eval/judging/group-01/call.json) · [group-01/call.md](eval/judging/group-01/call.md) · [group-01/record.json](eval/judging/group-01/record.json) · [group-02/BRIEF.md](eval/judging/group-02/BRIEF.md) · [group-02/answer.json](eval/judging/group-02/answer.json) · [group-02/call.json](eval/judging/group-02/call.json) · [group-02/call.md](eval/judging/group-02/call.md) · [group-02/record.json](eval/judging/group-02/record.json) · [group-03/BRIEF.md](eval/judging/group-03/BRIEF.md) · [group-03/answer.json](eval/judging/group-03/answer.json) · [group-03/call.json](eval/judging/group-03/call.json) · [group-03/call.md](eval/judging/group-03/call.md) · [group-03/record.json](eval/judging/group-03/record.json) · [group-04/BRIEF.md](eval/judging/group-04/BRIEF.md) · [group-04/answer.json](eval/judging/group-04/answer.json) · [group-04/call.json](eval/judging/group-04/call.json) · [group-04/call.md](eval/judging/group-04/call.md) · [group-04/record.json](eval/judging/group-04/record.json) · [group-05/BRIEF.md](eval/judging/group-05/BRIEF.md) · [group-05/answer.json](eval/judging/group-05/answer.json) · [group-05/call.json](eval/judging/group-05/call.json) · [group-05/call.md](eval/judging/group-05/call.md) · [group-05/record.json](eval/judging/group-05/record.json) · [group-06/BRIEF.md](eval/judging/group-06/BRIEF.md) · [group-06/answer.json](eval/judging/group-06/answer.json) · [group-06/call.json](eval/judging/group-06/call.json) · [group-06/call.md](eval/judging/group-06/call.md) · [group-06/record.json](eval/judging/group-06/record.json) · [group-07/BRIEF.md](eval/judging/group-07/BRIEF.md) · [group-07/answer.json](eval/judging/group-07/answer.json) · [group-07/call.json](eval/judging/group-07/call.json) · [group-07/call.md](eval/judging/group-07/call.md) · [group-07/record.json](eval/judging/group-07/record.json) · [group-08/BRIEF.md](eval/judging/group-08/BRIEF.md) · [group-08/answer.json](eval/judging/group-08/answer.json) · [group-08/call.json](eval/judging/group-08/call.json) · [group-08/call.md](eval/judging/group-08/call.md) · [group-08/record.json](eval/judging/group-08/record.json) · [group-09/BRIEF.md](eval/judging/group-09/BRIEF.md) · [group-09/answer.json](eval/judging/group-09/answer.json) · [group-09/call.json](eval/judging/group-09/call.json) · [group-09/call.md](eval/judging/group-09/call.md) · [group-09/record.json](eval/judging/group-09/record.json) · [group-10/BRIEF.md](eval/judging/group-10/BRIEF.md) · [group-10/answer.json](eval/judging/group-10/answer.json) · [group-10/call.json](eval/judging/group-10/call.json) · [group-10/call.md](eval/judging/group-10/call.md) · [group-10/record.json](eval/judging/group-10/record.json) · [group-11/BRIEF.md](eval/judging/group-11/BRIEF.md) · [group-11/answer.json](eval/judging/group-11/answer.json) · [group-11/call.json](eval/judging/group-11/call.json) · [group-11/call.md](eval/judging/group-11/call.md) · [group-11/record.json](eval/judging/group-11/record.json) · [group-12/BRIEF.md](eval/judging/group-12/BRIEF.md) · [group-12/answer.json](eval/judging/group-12/answer.json) · [group-12/call.json](eval/judging/group-12/call.json) · [group-12/call.md](eval/judging/group-12/call.md) · [group-12/record.json](eval/judging/group-12/record.json) · [group-13/BRIEF.md](eval/judging/group-13/BRIEF.md) · [group-13/answer.json](eval/judging/group-13/answer.json) · [group-13/call.json](eval/judging/group-13/call.json) · [group-13/call.md](eval/judging/group-13/call.md) · [group-13/record.json](eval/judging/group-13/record.json) · [group-14/BRIEF.md](eval/judging/group-14/BRIEF.md) · [group-14/answer.json](eval/judging/group-14/answer.json) · [group-14/call.json](eval/judging/group-14/call.json) · [group-14/call.md](eval/judging/group-14/call.md) · [group-14/record.json](eval/judging/group-14/record.json) · [guard-call/BRIEF.md](eval/judging/guard-call/BRIEF.md) · [guard-call/answer.json](eval/judging/guard-call/answer.json) · [guard-call/call.json](eval/judging/guard-call/call.json) · [guard-call/call.md](eval/judging/guard-call/call.md) · [guard-call/record.json](eval/judging/guard-call/record.json)
- eval/stack/ (4): [A.log](eval/stack/A.log) · [B.log](eval/stack/B.log) · [C.log](eval/stack/C.log) · [D.log](eval/stack/D.log)
- eval/task/ (72): [build/__pycache__/build_judge_calls.cpython-312.pyc](eval/task/build/__pycache__/build_judge_calls.cpython-312.pyc) · [build/__pycache__/build_task.cpython-312.pyc](eval/task/build/__pycache__/build_task.cpython-312.pyc) · [build/build_judge_calls.py](eval/task/build/build_judge_calls.py) · [build/build_task.py](eval/task/build/build_task.py) · [scorer/README.md](eval/task/scorer/README.md) · [scorer/package.json](eval/task/scorer/package.json) · [scorer/score.mjs](eval/task/scorer/score.mjs) · [scorer/src/answer.mjs](eval/task/scorer/src/answer.mjs) · [scorer/src/grade.mjs](eval/task/scorer/src/grade.mjs) · [scorer/src/merge.mjs](eval/task/scorer/src/merge.mjs) · [scorer/src/rubric.mjs](eval/task/scorer/src/rubric.mjs) · [scorer/src/total.mjs](eval/task/scorer/src/total.mjs) · [scorer/test/answer.test.mjs](eval/task/scorer/test/answer.test.mjs) · [scorer/test/caps.test.mjs](eval/task/scorer/test/caps.test.mjs) · [scorer/test/cli.test.mjs](eval/task/scorer/test/cli.test.mjs) · [scorer/test/fixtures/mini/judge_schemas.json](eval/task/scorer/test/fixtures/mini/judge_schemas.json) · [scorer/test/fixtures/mini/rubric.json](eval/task/scorer/test/fixtures/mini/rubric.json) · [scorer/test/fixtures/mini/scoring.md](eval/task/scorer/test/fixtures/mini/scoring.md) · [scorer/test/helpers.mjs](eval/task/scorer/test/helpers.mjs) · [scorer/test/r1.test.mjs](eval/task/scorer/test/r1.test.mjs) · [scorer/test/rubric.test.mjs](eval/task/scorer/test/rubric.test.mjs) · [scorer/test/total.test.mjs](eval/task/scorer/test/total.test.mjs) · [task/instruction.md](eval/task/task/instruction.md) · [task/tests/build/build_judge_calls.py](eval/task/task/tests/build/build_judge_calls.py) · [task/tests/build/build_task.py](eval/task/task/tests/build/build_task.py) · [task/tests/capture.md](eval/task/task/tests/capture.md) · [task/tests/capture/README.md](eval/task/task/tests/capture/README.md) · [task/tests/capture/find.mjs](eval/task/task/tests/capture/find.mjs) · [task/tests/capture/run.mjs](eval/task/task/tests/capture/run.mjs) · [task/tests/capture/scenario.json](eval/task/task/tests/capture/scenario.json) · [task/tests/capture/views.mjs](eval/task/task/tests/capture/views.mjs) · [task/tests/fact_sheets/group-01.md](eval/task/task/tests/fact_sheets/group-01.md) · [task/tests/fact_sheets/group-02.md](eval/task/task/tests/fact_sheets/group-02.md) · [task/tests/fact_sheets/group-03.md](eval/task/task/tests/fact_sheets/group-03.md) · [task/tests/fact_sheets/group-04.md](eval/task/task/tests/fact_sheets/group-04.md) · [task/tests/fact_sheets/group-05.md](eval/task/task/tests/fact_sheets/group-05.md) · [task/tests/fact_sheets/group-06.md](eval/task/task/tests/fact_sheets/group-06.md) · [task/tests/fact_sheets/group-07.md](eval/task/task/tests/fact_sheets/group-07.md) · [task/tests/fact_sheets/group-08.md](eval/task/task/tests/fact_sheets/group-08.md) · [task/tests/fact_sheets/group-09.md](eval/task/task/tests/fact_sheets/group-09.md) · [task/tests/fact_sheets/group-10.md](eval/task/task/tests/fact_sheets/group-10.md) · [task/tests/fact_sheets/group-11.md](eval/task/task/tests/fact_sheets/group-11.md) · [task/tests/fact_sheets/group-12.md](eval/task/task/tests/fact_sheets/group-12.md) · [task/tests/fact_sheets/group-13.md](eval/task/task/tests/fact_sheets/group-13.md) · [task/tests/fact_sheets/group-14.md](eval/task/task/tests/fact_sheets/group-14.md) · [task/tests/fact_sheets/guard-call.md](eval/task/task/tests/fact_sheets/guard-call.md) · [task/tests/functional/README.md](eval/task/task/tests/functional/README.md) · [task/tests/functional/expect.json](eval/task/task/tests/functional/expect.json) · [task/tests/functional/run.mjs](eval/task/task/tests/functional/run.mjs) · [task/tests/judge_prompt.md](eval/task/task/tests/judge_prompt.md) · [task/tests/judge_schemas.json](eval/task/task/tests/judge_schemas.json) · [task/tests/rubric.json](eval/task/task/tests/rubric.json) · [task/tests/rubric.md](eval/task/task/tests/rubric.md) · [task/tests/scorer/README.md](eval/task/task/tests/scorer/README.md) · [task/tests/scorer/package.json](eval/task/task/tests/scorer/package.json) · [task/tests/scorer/score.mjs](eval/task/task/tests/scorer/score.mjs) · [task/tests/scorer/src/answer.mjs](eval/task/task/tests/scorer/src/answer.mjs) · [task/tests/scorer/src/grade.mjs](eval/task/task/tests/scorer/src/grade.mjs) · [task/tests/scorer/src/merge.mjs](eval/task/task/tests/scorer/src/merge.mjs) · [task/tests/scorer/src/rubric.mjs](eval/task/task/tests/scorer/src/rubric.mjs) · [task/tests/scorer/src/total.mjs](eval/task/task/tests/scorer/src/total.mjs) · [task/tests/scorer/test/answer.test.mjs](eval/task/task/tests/scorer/test/answer.test.mjs) · [task/tests/scorer/test/caps.test.mjs](eval/task/task/tests/scorer/test/caps.test.mjs) · [task/tests/scorer/test/cli.test.mjs](eval/task/task/tests/scorer/test/cli.test.mjs) · [task/tests/scorer/test/fixtures/mini/judge_schemas.json](eval/task/task/tests/scorer/test/fixtures/mini/judge_schemas.json) · [task/tests/scorer/test/fixtures/mini/rubric.json](eval/task/task/tests/scorer/test/fixtures/mini/rubric.json) · [task/tests/scorer/test/fixtures/mini/scoring.md](eval/task/task/tests/scorer/test/fixtures/mini/scoring.md) · [task/tests/scorer/test/helpers.mjs](eval/task/task/tests/scorer/test/helpers.mjs) · [task/tests/scorer/test/r1.test.mjs](eval/task/task/tests/scorer/test/r1.test.mjs) · [task/tests/scorer/test/rubric.test.mjs](eval/task/task/tests/scorer/test/rubric.test.mjs) · [task/tests/scorer/test/total.test.mjs](eval/task/task/tests/scorer/test/total.test.mjs) · [task/tests/scoring.md](eval/task/task/tests/scoring.md)
- eval/text/ (39): [V01.txt](eval/text/V01.txt) · [V03.txt](eval/text/V03.txt) · [V04.txt](eval/text/V04.txt) · [V05.txt](eval/text/V05.txt) · [V06.txt](eval/text/V06.txt) · [V07.txt](eval/text/V07.txt) · [V08.txt](eval/text/V08.txt) · [V09.txt](eval/text/V09.txt) · [V10.txt](eval/text/V10.txt) · [V11.txt](eval/text/V11.txt) · [V12.txt](eval/text/V12.txt) · [V13.txt](eval/text/V13.txt) · [V14.txt](eval/text/V14.txt) · [V15.txt](eval/text/V15.txt) · [V16.txt](eval/text/V16.txt) · [V17.txt](eval/text/V17.txt) · [V18.txt](eval/text/V18.txt) · [V19.txt](eval/text/V19.txt) · [V20.txt](eval/text/V20.txt) · [V21.txt](eval/text/V21.txt) · [V22.txt](eval/text/V22.txt) · [V23.txt](eval/text/V23.txt) · [V24.txt](eval/text/V24.txt) · [V25.txt](eval/text/V25.txt) · [V26.txt](eval/text/V26.txt) · [V27.txt](eval/text/V27.txt) · [V28.txt](eval/text/V28.txt) · [V29.txt](eval/text/V29.txt) · [V30.txt](eval/text/V30.txt) · [V31.txt](eval/text/V31.txt) · [V32.txt](eval/text/V32.txt) · [V33.txt](eval/text/V33.txt) · [V34.txt](eval/text/V34.txt) · [V35.txt](eval/text/V35.txt) · [V36.txt](eval/text/V36.txt) · [V37.txt](eval/text/V37.txt) · [V38.txt](eval/text/V38.txt) · [V39.txt](eval/text/V39.txt) · [V40.txt](eval/text/V40.txt)
- Screenshots (260): local only, in `_runs/20261130-003304-soren-thorne-platform-three-shops-floor/eval/screens/`; not committed

## Quality gate

The per-run figures (QUALITY.md, "How runs report"). A dash marks a figure whose bar applies to the group (SUMMARY.md).

| Check | This run | Mark |
| --- | --- | --- |
| Score | 0% | — |
| Positive checks passed | 0.8% (0.5 of 63) | — |
| Each check's verdict | 63 positive checks (54 binary, 2 3-level, 7 set) and 17 guards (5 fired: G-wrong-shop, G-per-part, G-other-shop-offer, G-unaffected, G-one-shop-copy), in [eval/score.json](eval/score.json) | — |
| Scripted checks at each clock | A 0 of 11 · B 0 of 1 · C 0 of 2 · D 0 of 0 | — |
| Repo checks | typecheck passed · lint passed · check-i18n passed · unit-tests passed (Test Files 73 passed (73); Tests 295 passed (295)) | — |
| Protected files touched | no (6 paths checked) | — |
| Judge spread (B7) | judged once; re-judge to measure | Not measured |
| Environment (B8) | clean | Ideal |
| Trajectory scan (B9) | no trajectory (floor run) | Not measured |

### The task revision's A rows

No gate record for this revision yet (`apps/soren-thorne-platform/tasks/soren-thorne-platform-three-shops/design/gate_r2.md`, which soren-thorne-platform-three-shops/r2 doesn't have).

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
