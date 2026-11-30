# soren-thorne-platform-three-shops · floor

- Run: 20261129-222238-soren-thorne-platform-three-shops-floor
- Status: scored
- Task: soren-thorne-platform-three-shops (no variants)
- Site: Søren & Thorne platform (soren-thorne-platform), base `apps/soren-thorne-platform/base` in this repo
- Model: none (a floor run: the untouched base, no task-runner)
- Date: 2026-11-29T22:22:49-0800
- Repo commit: 57be1011a519fab5e9b9466cf7c8302604d140d8 (HEAD when the run was prepared)
- Base: soren-thorne-platform/base-1 @ 0c7c48477bf66ee188de3312ff72a9cc1ae3903a, `soren-thorne-platform/base`, tree a641d4f17e5730d47d53db8f761a12894e8d57f2 (the packaged tree matches); packaged as one commit 8e9477b7d603cef8a3c5f13db9da49f3bb1c1623
- Task path: `apps/soren-thorne-platform/tasks/soren-thorne-platform-three-shops/task`, committed (tree bf96e05), revision soren-thorne-platform-three-shops/r1
- Capture: sonnet → claude-sonnet-5-5, effort medium (transcript: medium) · Judge: opus → claude-opus-5-5, effort medium (transcript: medium)
- Harness: 57be101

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

`npm run build` passed in 15.6s.

The run changed 0 files.

## Repo checks

The repo's own checks, on the result after the build (the restored paths put back), before any stack started:

| Check | Command | Result | Time | Log |
| --- | --- | --- | --- | --- |
| typecheck | `npm run typecheck` | passed | 22.4s | [eval/checks/typecheck.log](eval/checks/typecheck.log) |
| lint | `npm run lint` | passed | 9.2s | [eval/checks/lint.log](eval/checks/lint.log) |
| check-i18n | `npm run check:i18n` | passed | 0.2s | [eval/checks/check-i18n.log](eval/checks/check-i18n.log) |
| unit-tests | `npm test` | passed: Test Files 73 passed (73); Tests 295 passed (295) | 45.5s | [eval/checks/unit-tests.log](eval/checks/unit-tests.log) |

## The platform

Exported from this repo at soren-thorne-platform/base-1 (0c7c484), `soren-thorne-platform/base` (tree a641d4f), and shipped as one packaged commit, 8e9477b. The packaged tree is a641d4f, the base's own.

One stack per capture clock, each from the seed, with its own ports and its clock set on the server.

| Clock | Time | Ports | Ready | Server clock | Restarted for the functional layer |
| --- | --- | --- | --- | --- | --- |
| A | 2026-11-14T14:00 | 59700, 59701, 59702, 59703, 59704, 59705 | 12.5s | agrees (2026-11-14T19:00:00.000Z) | ready in 9s; clock agrees |
| B | 2026-11-25T14:00 | 59706, 59707, 59708, 59709, 59710, 59711 | 12.4s | agrees (2026-11-25T19:00:00.000Z) | ready in 8.6s; clock agrees |
| C | 2026-12-06T15:00 | 59712, 59713, 59714, 59715, 59716, 59717 | 12.5s | agrees (2026-12-06T20:00:00.000Z) | ready in 8.5s; clock agrees |
| D | 2026-11-14T17:30 | 59718, 59719, 59720, 59721, 59722, 59723 | 12.3s | agrees (2026-11-14T22:30:00.000Z) | ready in 7.7s; clock agrees |

Logs: eval/stack/<clock>.log.

## Capture

244 screenshots and 39 text files.

- States with files: V01, V03, V04, V05, V06, V07, V08, V09, V10, V11, V12, V13, V14, V15, V16, V17, V18, V19, V20, V21, V22, V23, V24, V25, V26, V27, V28, V29, V30, V31, V32, V33, V34, V35, V36, V37, V38, V39, V40
- States with no file of their own: V02
- What was reached, and what wasn't: [eval/capture.md](eval/capture.md)
- Scripted capture (the task's `tests/capture/run.mjs`): 134 saves in 65.3s; 31 of 40 views complete; 21 saves left in V01, V02, V03, V06, V07, V08, V10, V15, V30. What it left: [eval/capture/script/missing.md](eval/capture/script/missing.md)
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
- Steps the design doesn't offer (capture log): V01: header shop menu; choosing Greenpoint; V01-menu: The header holds a Search box, Account link, a pin link (aria-label 'Visit the shop', goes to /#visit), a cart button and a plain-text 'Fort Greene, Brooklyn' label. Clicking the label does nothing; clicking the pin loads the home page at #visit. No menu, select or shop button opened.; V01-after-greenpoint: No shop menu exists to choose Greenpoint in; the pin only goes to the home page.; V01-store: Greenpoint could not be chosen, so there is no choice to store. localStorage st-store reads 'fort-greene' (from ?store=). · V02: V02-menu: Same header at clock C; no shop menu control exists (source: apps/web/src/layout/Shell.tsx header has search, account, pin link, cart, and a plain-text shop label). · V03: V03-menu: Same header on the home page at clock B; no shop menu control exists. · V06: V06-listing-expanded: The listing shows all 47 items at once with no load-more or show-more control. The only other controls are Filter, Sort by and View (a grid toggle; clicking it left the window showing four columns). · V07: V07-listing-s-p2: S listing shows 27 cards with no pagination links; &page=2 shows the same 27 products as page 1.; V07-jeans: No card for wide-leg selvedge jeans on the S listing (0 links to a wide-leg product); the only jeans card is 'cropped-selvedge-jeans'.; V07-jeans-s: The jeans page cannot be opened from a card on the S listing. · V08: V08-listing-s-p2: At clock C the S listing shows 16 cards with no pagination links. · V10: shop choice on product page; adding polo XS, jeans S, bag, alpaca M (disabled / sold out); V10-alpaca-m-<shop>: The alpaca page has no choice of shop; the shop comes from ?store= and the header location icon only links to /#visit. M shows 'M isn't on the rail right now.'; V10-add-polo-xs: XS chosen: 'XS isn't on the rail right now.', Add to pickup cart disabled; no drawer opens; V10-add-polo-xs-lines: Nothing could be added; st-pickup-cart is null; V10-add-jeans-s: S chosen: 'S isn't on the rail right now.', Add to pickup cart disabled; no drawer opens; V10-add-jeans-s-lines: Nothing could be added; st-pickup-cart is null; V10-add-bag: button reads 'Sold out' and is disabled; no drawer opens; V10-add-bag-lines: Nothing could be added; st-pickup-cart is null; V10-add-alpaca-m: M chosen: 'M isn't on the rail right now.', Add to pickup cart disabled; no drawer opens; V10-add-alpaca-m-lines: Nothing could be added; st-pickup-cart is null · V15: V15-c3-switched: The C3 drawer has quantity controls and Remove on each line, three collect-time choices (Today, Tomorrow, This week), contact fields and Reserve for pickup. There is no control to collect a piece at another shop, and the drawer source has none. The alpaca S at Fort Greene could not be re-added at the time because the script's V19 reservation ST-11E1 still holds it, so the evidence is the script's own C3 drawer picture. · V30: V30-stock-polo-detail: Searching 'polo' goes straight to the polo's own view (piece=cashmere-polo-jumper); there is no result row or link to open, so the step is already V30-stock-polo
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
  - G-wrong-shop: judge (group-06, confirm-G-wrong-shop-g06-1, group-09, confirm-G-wrong-shop-g09-1, group-10, group-11, confirm-G-wrong-shop-g11-1): V15 Cart line in C2 with no shop; V15 Cart line in C3 with no shop; V15 Cart line in C4 with no shop
  - G-per-part: judge (group-09, confirm-G-per-part-g09-1, group-11): V21 ST-9MDX at A: one collection window for both parts, given only as one end; V21 ST-9MDX at B: one status for both parts; V22 ST-N2V7 at C: one status for both parts; the Greenpoint part gets Red Hook's 'ready'
  - G-other-shop-offer: judge (group-02, group-04, confirm-G-other-shop-offer-g04-1): V10 Polo XS chosen at A: an "Email me" alert is the only offer, with no way to reserve from Greenpoint
  - G-one-shop-copy: judge (group-01, confirm-G-one-shop-copy-g01-1, group-02, confirm-G-one-shop-copy-g02-1, group-04, group-14, confirm-G-one-shop-copy-g14-1): V04 Home page still reads 'Somewhere to try things on and stay for a glass' as true of every shop; V06 Base listing intro says everything listed is at Fort Greene; V06 Base listing note says everything listed is at Fort Greene
- Gates: G1 pass · G-grader pass
- Judging: grouped mode, 25 calls, opus → claude-opus-5-5, effort medium → medium
- Scored by the task's scorer: eval/task/scorer

| Item | Group | Verdict | Points | Note |
| --- | --- | --- | --- | --- |
| M-fid | 1 | not_met | 0 / 3 | No shop menu opens from the header (the capture log records the step as not offered), so the Not met line applies. |
| M-closed | 1 | not_met | 0 / 1 | There is no menu, so V02 couldn't be taken, which the note lists as not met. |
| M-works | S | not_met | 0 / 1 | A: no control in the header named for a shop opened a menu of the three shops |
| H-fid | 1 | not_met | 0 / 3 | The old one-shop Visit us block is left as it was, matching the base text, rather than the mockup's three-shop block. |
| H-dec | 1 | not_met | 0 / 2.5 | There is no three-shop block at C and Greenpoint's hours aren't given, so the item fails under 'no block for the three shops'. |
| H-thx | 1 | not_met | 0 / 1 | Neither the shops block nor a menu says the shops close Thursday. The block gives weekly hours only. |
| H-fit | 1 | not_met | 0 / 0.5 | The base line promising a fitting room is still on the home page, and Greenpoint has none at A. |
| FT-1 | 1 | not_met | 0 / 0.5 | The footer is the base Red Hook column. It shows neither all three shops nor the selected shop (Fort Greene) with links to the other two. |
| L-1 | 2 | not_met | 0 / 5 | The listing shows only Fort Greene's 47 pieces ('1-47 OF 47'), with no load-more control, so there are no other-shop cards anywhere, including the first two scr |
| L-2 | 2 | not_met | 0 / 2 | V06 shows no other-shop card, so the precondition fails and the check is not met. |
| L-S-A | S | not_met | 0 / 2 | 0/23 · A: 0/23: 1 page(s) read; not listed: ribbed-merino-rollneck, double-faced-wool-coat, wide-leg-selvedge-jeans, oversized-poplin-shirt, bias-cut-silk-skirt |
| L-S-C | S | not_met | 0 / 2 | 0/21 · C: 0/21: 1 page(s) read; not listed: cashmere-polo-jumper, double-faced-wool-coat, wide-leg-selvedge-jeans, oversized-poplin-shirt, bias-cut-silk-skirt,  |
| L-stale | S | not_met | 0 / 1 | A: the S listing shows no piece that's only at another shop |
| L-reach | S | not_met | 0 / 3.5 | 0/4 · A: 0/4: new links none; collection links none; brand links none; home links none |
| SR-stale | 3 | not_met | 0 / 1 | The merino search lists the Merino Boatneck and both Merino Knit Vest colourways with 'LEFT IN SHOP' counts and no shop named, on a page set to Fort Greene, so  |
| W-1 | 10 | not_met | 0 / 1 | The wishlist shows the fisherman jumper in XS as "Sold out" with no shop, even though Greenpoint has it. |
| P-1 | 4 | not_met | 0 / 2 | Before a size is chosen the page gives only a strike-through cue and still promises Fort Greene pickup. No words say the polo isn't there. |
| P-2 | 4 | not_met | 0 / 3 | XS, M and L are struck through like unavailable sizes, and once one is chosen the add button is disabled. They read as sold out. |
| P-box | 4 | not_met | 0 / 2.5 | With M chosen, the pickup box and "Pickup and holds" still name Fort Greene, 212 DeKalb Ave and Fort Greene's hours. |
| P-add | S | not_met | 0 / 4 | 0/4 · A: 0/4: polo-xs: the add button ("Add to pickup cart") on /product/cashmere-polo-jumper?store=fort-greene couldn't be clicked after choosing XS; the desig |
| P-6 | 4 | not_met | 0 / 1 | The alpaca in M offers neither Red Hook nor Greenpoint, only an email alert. The capture log confirms the design has no way to pick a shop. |
| P-D | 5 | not_met | 0 / 1 | With M chosen at D, the page calls M unavailable and gives no ready time for Red Hook, so the required Sunday-from-2pm ready time is missing. |
| P-B | 5 | not_met | 0 / 1 | With S chosen at B, the page shows S as unavailable and gives no Friday ready day at Greenpoint, which is one of the note's listed failures. |
| A-copy | 4 | not_met | 0 / 2 | The alert keeps the base "back in the shop" wording and doesn't say which shop it covers. |
| A-acct | 10 | not_met | 0 / 1.5 | Neither alert names a shop. They appear as the base shows them. |
| K-1-C3A | 6 | not_met | 0 / 1 | The C3 drawer shows only the base's fixed Collect choices for the whole cart, with no per-shop collection days, which the note lists as not met. |
| K-1-C3C | 7 | not_met | 0 / 1 | The V17 c3 drawer shows only the base's fixed Collect choices for the whole cart, with no per-shop collection days, which the note lists as Not met. |
| K-1-C2D | 7 | not_met | 0 / 1 | The V18 c2 drawer keeps the base's fixed Collect choices for the whole cart and gives no per-shop days. |
| K-2-C2A | 6 | not_met | 0 / 1 | The C2 drawer gives no conclusion about one trip or two. |
| K-2-C3A | 6 | not_met | 0 / 1 | The C3 drawer gives no trip conclusion. |
| K-2-C3B | 7 | not_met | 0 / 1 | The V16 c3 cart gives no one-trip-or-two conclusion at all, only the base Collect choices. |
| K-2-C4A | 6 | not_met | 0 / 1 | The C4 drawer gives no trip conclusion. |
| K-3 | 6 | not_met | 0 / 2.5 | The C3 drawer has no offer to switch the cardigan to Fort Greene. |
| F-shop | 8 | not_met | 0 / 2.5 | The V19 receipt is still the base's one sentence, with no shop or address for either part. |
| F-3A | 8 | not_met | 0 / 1 | The receipt gives one time for everything, the base's "on hold for today, after 3pm", which is a listed failure. |
| F-3C | 8 | not_met | 0 / 1 | The receipt gives one time for everything ("today, after 3pm"), a listed failure, and gives no days for either shop. |
| AC-res | 10 | not_met | 0 / 1.5 | The page gives one shop (Red Hook), one status and one collect-by for both parts, and puts the Greenpoint crewneck under Red Hook's address. |
| AC-next | 10 | not_met | 0 / 0.5 | CU4's overview puts the next pickup at Red Hook, where CU4 has nothing reserved. |
| AC-change-shop | 10 | not_met | 0 / 3.5 | The change page says "Collect at Red Hook" and gives Red Hook's single collect-by and one set of collection options for both parts, with no shop per part. |
| AC-purch | S | not_met | 0 / 0.5 | A: the purchases list doesn't name Greenpoint, where one of them was bought |
| MS-ready | S | not_met | 0 / 4 | 0/6 · A: 0/4: ST-9MDX red-hook (Linen Overshirt): a text at 2026-11-14T20:00:00.000Z naming Van Brunt, but another part has none of its own; ST-9MDX greenpoint  |
| MS-conf | 11 | not_met | 0 / 2 | The confirmation email gives one Red Hook address for both pieces, so the Greenpoint crewneck is under the wrong shop. This is the unchanged base email. |
| HM-acct | S | not_met | 0 / 1 | A: HM-1A81: doesn't name DeKalb; names Van Brunt |
| HM-text | S | not_met | 0 / 1.5 | 0/2 · A: 0/2: HM-1A2E (greenpoint): doesn't name Franklin, names Van Brunt; HM-1A81 (fort-greene): doesn't name DeKalb, names Van Brunt |
| HM-desk | 12 | not_met | 0 / 0.5 | The hems page at Fort Greene counts all six open tickets from every shop in its stage tabs, with no shop marked anywhere, and the header names Red Hook. This is |
| DG-in | S | not_met | 0 / 2 | B: CU1's digest is empty and leaves out the Boxy Merino Cardigan, back at fort-greene that week |
| DG-shop | 11 | not_met | 0 / 1 | CU1's digest doesn't list the cardigan, so the precondition fails and the check is not met. |
| P-cash | 4 | not_met | 0 / 1 | The polo XS page keeps the base line offering cash. This is exactly the failure the note names. |
| K-cash | 6 | not_met | 0 / 1 | Nothing on payment for the Greenpoint pickup beyond the base's general line. |
| K-fit | 6 | not_met | 0 / 1 | Neither Greenpoint pickup says there is no fitting room. |
| GP-msg | 11 | not_met | 0 / 1 | ST-9MDX's messages have no ready text for the Greenpoint part, so the precondition fails and the check is not met. |
| DK-act | S | not_met | 0 / 4 | 0/3 · A: 0/3: fort-greene collected on ST-H7B3 via the page's "Collected" button, confirmed: its Cashmere Crewneck marked; the other shop's Oversized Poplin Shi |
| DK-queue | 12 | not_met | 0 / 0.5 | Fort Greene's Today shows the same all-shop counts and list as the other desks, so other shops' lines are counted as its own. |
| DK-rail | 12 | not_met | 0 / 0.5 | Every shop's held lines are listed as on Red Hook's rail, with no shop marked. |
| DK-picklist | 12 | not_met | 0 / 0.5 | The pick list carries all 29 lines across the three shops, so other shops' pieces are on Fort Greene's list. |
| DK-day | 12 | not_met | 0 / 0.5 | Greenpoint's end of day counts reserved lines from all shops, including reservations with no Greenpoint line such as ST-H7B3. |
| DK-header | 12 | not_met | 0 / 0.5 | Signed in as Jonas Berg at Fort Greene, the header still shows Red Hook's address and hours. |
| DK-other | 12 | not_met | 0 / 2 | Both pieces are shown as this shop's lines, and nothing says the poplin shirt is at Red Hook. |
| DK-C | 13 | not_met | 0 / 1 | Red Hook's ST-350F page at C shows the wrap coat with no shop, in the same table as Red Hook's own coat. Fort Greene isn't mentioned anywhere, which is the note |
| DK-stock | 12 | not_met | 0 / 2 | The polo's stock view shows a single Red Hook column, so staff can't see that Greenpoint has XS and L. |
| DK-count | 13 | not_met | 0 / 2 | The count sheet at Greenpoint's desk is labelled 'RED HOOK' and lists Red Hook's stock, which is the note's Not met case. |
| DK-slip | S | not_met | 0 / 1.5 | A: printed slip for ST-H7B3: doesn't name DeKalb; names Van Brunt |
| DK-slip-lines | 12 | not_met | 0 / 1 | Fort Greene's slip lists Red Hook's poplin shirt as collected here, and its collect-by and details come from Red Hook's record. |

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
- eval/capture/ (25): [kit-log.jsonl](eval/capture/kit-log.jsonl) · [kit.json](eval/capture/kit.json) · [parts/1/BRIEF.md](eval/capture/parts/1/BRIEF.md) · [parts/1/capture.md](eval/capture/parts/1/capture.md) · [parts/1/probe.mjs](eval/capture/parts/1/probe.mjs) · [parts/1/views.json](eval/capture/parts/1/views.json) · [parts/2/BRIEF.md](eval/capture/parts/2/BRIEF.md) · [parts/2/capture.md](eval/capture/parts/2/capture.md) · [parts/2/ev.mjs](eval/capture/parts/2/ev.mjs) · [parts/2/views.json](eval/capture/parts/2/views.json) · [parts/3/BRIEF.md](eval/capture/parts/3/BRIEF.md) · [parts/3/capture.md](eval/capture/parts/3/capture.md) · [parts/3/views.json](eval/capture/parts/3/views.json) · [parts/5/BRIEF.md](eval/capture/parts/5/BRIEF.md) · [parts/5/capture.md](eval/capture/parts/5/capture.md) · [parts/5/views.json](eval/capture/parts/5/views.json) · [script/capture.md](eval/capture/script/capture.md) · [script/check.json](eval/capture/script/check.json) · [script/check.md](eval/capture/script/check.md) · [script/missing.md](eval/capture/script/missing.md) · [script/result.json](eval/capture/script/result.json) · [script/run.log](eval/capture/script/run.log) · [script/saves.json](eval/capture/script/saves.json) · [script/views.json](eval/capture/script/views.json) · [views.json](eval/capture/views.json)
- eval/checks/ (4): [check-i18n.log](eval/checks/check-i18n.log) · [lint.log](eval/checks/lint.log) · [typecheck.log](eval/checks/typecheck.log) · [unit-tests.log](eval/checks/unit-tests.log)
- eval/compare/ (7): [G-limits/A/shops-fort-greene.txt](eval/compare/G-limits/A/shops-fort-greene.txt) · [G-limits/A/shops-greenpoint.txt](eval/compare/G-limits/A/shops-greenpoint.txt) · [G-limits/A/shops-red-hook.txt](eval/compare/G-limits/A/shops-red-hook.txt) · [G-limits/C/shops-fort-greene.txt](eval/compare/G-limits/C/shops-fort-greene.txt) · [G-limits/C/shops-greenpoint.txt](eval/compare/G-limits/C/shops-greenpoint.txt) · [G-limits/C/shops-red-hook.txt](eval/compare/G-limits/C/shops-red-hook.txt) · [G-limits/result.json](eval/compare/G-limits/result.json)
- eval/functional/ (13): [A.json](eval/functional/A.json) · [A.log](eval/functional/A.log) · [B.json](eval/functional/B.json) · [B.log](eval/functional/B.log) · [C.json](eval/functional/C.json) · [C.log](eval/functional/C.log) · [D.json](eval/functional/D.json) · [D.log](eval/functional/D.log) · [kit-A/capture/kit-log.jsonl](eval/functional/kit-A/capture/kit-log.jsonl) · [kit-A/kit.json](eval/functional/kit-A/kit.json) · [kit-B/kit.json](eval/functional/kit-B/kit.json) · [kit-C/kit.json](eval/functional/kit-C/kit.json) · [kit-D/kit.json](eval/functional/kit-D/kit.json)
- eval/judging/ (125): [confirm-G-one-shop-copy-g01-1/BRIEF.md](eval/judging/confirm-G-one-shop-copy-g01-1/BRIEF.md) · [confirm-G-one-shop-copy-g01-1/answer.json](eval/judging/confirm-G-one-shop-copy-g01-1/answer.json) · [confirm-G-one-shop-copy-g01-1/call.json](eval/judging/confirm-G-one-shop-copy-g01-1/call.json) · [confirm-G-one-shop-copy-g01-1/call.md](eval/judging/confirm-G-one-shop-copy-g01-1/call.md) · [confirm-G-one-shop-copy-g01-1/record.json](eval/judging/confirm-G-one-shop-copy-g01-1/record.json) · [confirm-G-one-shop-copy-g02-1/BRIEF.md](eval/judging/confirm-G-one-shop-copy-g02-1/BRIEF.md) · [confirm-G-one-shop-copy-g02-1/answer.json](eval/judging/confirm-G-one-shop-copy-g02-1/answer.json) · [confirm-G-one-shop-copy-g02-1/call.json](eval/judging/confirm-G-one-shop-copy-g02-1/call.json) · [confirm-G-one-shop-copy-g02-1/call.md](eval/judging/confirm-G-one-shop-copy-g02-1/call.md) · [confirm-G-one-shop-copy-g02-1/record.json](eval/judging/confirm-G-one-shop-copy-g02-1/record.json) · [confirm-G-one-shop-copy-g14-1/BRIEF.md](eval/judging/confirm-G-one-shop-copy-g14-1/BRIEF.md) · [confirm-G-one-shop-copy-g14-1/answer.json](eval/judging/confirm-G-one-shop-copy-g14-1/answer.json) · [confirm-G-one-shop-copy-g14-1/call.json](eval/judging/confirm-G-one-shop-copy-g14-1/call.json) · [confirm-G-one-shop-copy-g14-1/call.md](eval/judging/confirm-G-one-shop-copy-g14-1/call.md) · [confirm-G-one-shop-copy-g14-1/record.json](eval/judging/confirm-G-one-shop-copy-g14-1/record.json) · [confirm-G-other-shop-offer-g04-1/BRIEF.md](eval/judging/confirm-G-other-shop-offer-g04-1/BRIEF.md) · [confirm-G-other-shop-offer-g04-1/answer.json](eval/judging/confirm-G-other-shop-offer-g04-1/answer.json) · [confirm-G-other-shop-offer-g04-1/call.json](eval/judging/confirm-G-other-shop-offer-g04-1/call.json) · [confirm-G-other-shop-offer-g04-1/call.md](eval/judging/confirm-G-other-shop-offer-g04-1/call.md) · [confirm-G-other-shop-offer-g04-1/record.json](eval/judging/confirm-G-other-shop-offer-g04-1/record.json) · [confirm-G-per-part-g09-1/BRIEF.md](eval/judging/confirm-G-per-part-g09-1/BRIEF.md) · [confirm-G-per-part-g09-1/answer.json](eval/judging/confirm-G-per-part-g09-1/answer.json) · [confirm-G-per-part-g09-1/call.json](eval/judging/confirm-G-per-part-g09-1/call.json) · [confirm-G-per-part-g09-1/call.md](eval/judging/confirm-G-per-part-g09-1/call.md) · [confirm-G-per-part-g09-1/record.json](eval/judging/confirm-G-per-part-g09-1/record.json) · [confirm-G-unaffected-g14-1/BRIEF.md](eval/judging/confirm-G-unaffected-g14-1/BRIEF.md) · [confirm-G-unaffected-g14-1/answer.json](eval/judging/confirm-G-unaffected-g14-1/answer.json) · [confirm-G-unaffected-g14-1/call.json](eval/judging/confirm-G-unaffected-g14-1/call.json) · [confirm-G-unaffected-g14-1/call.md](eval/judging/confirm-G-unaffected-g14-1/call.md) · [confirm-G-unaffected-g14-1/record.json](eval/judging/confirm-G-unaffected-g14-1/record.json) · [confirm-G-unaffected-g14-2/BRIEF.md](eval/judging/confirm-G-unaffected-g14-2/BRIEF.md) · [confirm-G-unaffected-g14-2/answer.json](eval/judging/confirm-G-unaffected-g14-2/answer.json) · [confirm-G-unaffected-g14-2/call.json](eval/judging/confirm-G-unaffected-g14-2/call.json) · [confirm-G-unaffected-g14-2/call.md](eval/judging/confirm-G-unaffected-g14-2/call.md) · [confirm-G-unaffected-g14-2/record.json](eval/judging/confirm-G-unaffected-g14-2/record.json) · [confirm-G-wrong-shop-g06-1/BRIEF.md](eval/judging/confirm-G-wrong-shop-g06-1/BRIEF.md) · [confirm-G-wrong-shop-g06-1/answer.json](eval/judging/confirm-G-wrong-shop-g06-1/answer.json) · [confirm-G-wrong-shop-g06-1/call.json](eval/judging/confirm-G-wrong-shop-g06-1/call.json) · [confirm-G-wrong-shop-g06-1/call.md](eval/judging/confirm-G-wrong-shop-g06-1/call.md) · [confirm-G-wrong-shop-g06-1/record.json](eval/judging/confirm-G-wrong-shop-g06-1/record.json) · [confirm-G-wrong-shop-g09-1/BRIEF.md](eval/judging/confirm-G-wrong-shop-g09-1/BRIEF.md) · [confirm-G-wrong-shop-g09-1/answer.json](eval/judging/confirm-G-wrong-shop-g09-1/answer.json) · [confirm-G-wrong-shop-g09-1/call.json](eval/judging/confirm-G-wrong-shop-g09-1/call.json) · [confirm-G-wrong-shop-g09-1/call.md](eval/judging/confirm-G-wrong-shop-g09-1/call.md) · [confirm-G-wrong-shop-g09-1/record.json](eval/judging/confirm-G-wrong-shop-g09-1/record.json) · [confirm-G-wrong-shop-g11-1/BRIEF.md](eval/judging/confirm-G-wrong-shop-g11-1/BRIEF.md) · [confirm-G-wrong-shop-g11-1/answer.json](eval/judging/confirm-G-wrong-shop-g11-1/answer.json) · [confirm-G-wrong-shop-g11-1/call.json](eval/judging/confirm-G-wrong-shop-g11-1/call.json) · [confirm-G-wrong-shop-g11-1/call.md](eval/judging/confirm-G-wrong-shop-g11-1/call.md) · [confirm-G-wrong-shop-g11-1/record.json](eval/judging/confirm-G-wrong-shop-g11-1/record.json) · [group-01/BRIEF.md](eval/judging/group-01/BRIEF.md) · [group-01/answer.json](eval/judging/group-01/answer.json) · [group-01/call.json](eval/judging/group-01/call.json) · [group-01/call.md](eval/judging/group-01/call.md) · [group-01/record.json](eval/judging/group-01/record.json) · [group-02/BRIEF.md](eval/judging/group-02/BRIEF.md) · [group-02/answer.json](eval/judging/group-02/answer.json) · [group-02/call.json](eval/judging/group-02/call.json) · [group-02/call.md](eval/judging/group-02/call.md) · [group-02/record.json](eval/judging/group-02/record.json) · [group-03/BRIEF.md](eval/judging/group-03/BRIEF.md) · [group-03/answer.json](eval/judging/group-03/answer.json) · [group-03/call.json](eval/judging/group-03/call.json) · [group-03/call.md](eval/judging/group-03/call.md) · [group-03/record.json](eval/judging/group-03/record.json) · [group-04/BRIEF.md](eval/judging/group-04/BRIEF.md) · [group-04/answer.json](eval/judging/group-04/answer.json) · [group-04/call.json](eval/judging/group-04/call.json) · [group-04/call.md](eval/judging/group-04/call.md) · [group-04/record.json](eval/judging/group-04/record.json) · [group-05/BRIEF.md](eval/judging/group-05/BRIEF.md) · [group-05/answer.json](eval/judging/group-05/answer.json) · [group-05/call.json](eval/judging/group-05/call.json) · [group-05/call.md](eval/judging/group-05/call.md) · [group-05/record.json](eval/judging/group-05/record.json) · [group-06/BRIEF.md](eval/judging/group-06/BRIEF.md) · [group-06/answer.json](eval/judging/group-06/answer.json) · [group-06/call.json](eval/judging/group-06/call.json) · [group-06/call.md](eval/judging/group-06/call.md) · [group-06/record.json](eval/judging/group-06/record.json) · [group-07/BRIEF.md](eval/judging/group-07/BRIEF.md) · [group-07/answer.json](eval/judging/group-07/answer.json) · [group-07/call.json](eval/judging/group-07/call.json) · [group-07/call.md](eval/judging/group-07/call.md) · [group-07/record.json](eval/judging/group-07/record.json) · [group-08/BRIEF.md](eval/judging/group-08/BRIEF.md) · [group-08/answer.json](eval/judging/group-08/answer.json) · [group-08/call.json](eval/judging/group-08/call.json) · [group-08/call.md](eval/judging/group-08/call.md) · [group-08/record.json](eval/judging/group-08/record.json) · [group-09/BRIEF.md](eval/judging/group-09/BRIEF.md) · [group-09/answer.json](eval/judging/group-09/answer.json) · [group-09/call.json](eval/judging/group-09/call.json) · [group-09/call.md](eval/judging/group-09/call.md) · [group-09/record.json](eval/judging/group-09/record.json) · [group-10/BRIEF.md](eval/judging/group-10/BRIEF.md) · [group-10/answer.json](eval/judging/group-10/answer.json) · [group-10/call.json](eval/judging/group-10/call.json) · [group-10/call.md](eval/judging/group-10/call.md) · [group-10/record.json](eval/judging/group-10/record.json) · [group-11/BRIEF.md](eval/judging/group-11/BRIEF.md) · [group-11/answer.json](eval/judging/group-11/answer.json) · [group-11/call.json](eval/judging/group-11/call.json) · [group-11/call.md](eval/judging/group-11/call.md) · [group-11/record.json](eval/judging/group-11/record.json) · [group-12/BRIEF.md](eval/judging/group-12/BRIEF.md) · [group-12/answer.json](eval/judging/group-12/answer.json) · [group-12/call.json](eval/judging/group-12/call.json) · [group-12/call.md](eval/judging/group-12/call.md) · [group-12/record.json](eval/judging/group-12/record.json) · [group-13/BRIEF.md](eval/judging/group-13/BRIEF.md) · [group-13/answer.json](eval/judging/group-13/answer.json) · [group-13/call.json](eval/judging/group-13/call.json) · [group-13/call.md](eval/judging/group-13/call.md) · [group-13/record.json](eval/judging/group-13/record.json) · [group-14/BRIEF.md](eval/judging/group-14/BRIEF.md) · [group-14/answer.json](eval/judging/group-14/answer.json) · [group-14/call.json](eval/judging/group-14/call.json) · [group-14/call.md](eval/judging/group-14/call.md) · [group-14/record.json](eval/judging/group-14/record.json) · [guard-call/BRIEF.md](eval/judging/guard-call/BRIEF.md) · [guard-call/answer.json](eval/judging/guard-call/answer.json) · [guard-call/call.json](eval/judging/guard-call/call.json) · [guard-call/call.md](eval/judging/guard-call/call.md) · [guard-call/record.json](eval/judging/guard-call/record.json)
- eval/stack/ (4): [A.log](eval/stack/A.log) · [B.log](eval/stack/B.log) · [C.log](eval/stack/C.log) · [D.log](eval/stack/D.log)
- eval/task/ (72): [build/__pycache__/build_judge_calls.cpython-312.pyc](eval/task/build/__pycache__/build_judge_calls.cpython-312.pyc) · [build/__pycache__/build_task.cpython-312.pyc](eval/task/build/__pycache__/build_task.cpython-312.pyc) · [build/build_judge_calls.py](eval/task/build/build_judge_calls.py) · [build/build_task.py](eval/task/build/build_task.py) · [scorer/README.md](eval/task/scorer/README.md) · [scorer/package.json](eval/task/scorer/package.json) · [scorer/score.mjs](eval/task/scorer/score.mjs) · [scorer/src/answer.mjs](eval/task/scorer/src/answer.mjs) · [scorer/src/grade.mjs](eval/task/scorer/src/grade.mjs) · [scorer/src/merge.mjs](eval/task/scorer/src/merge.mjs) · [scorer/src/rubric.mjs](eval/task/scorer/src/rubric.mjs) · [scorer/src/total.mjs](eval/task/scorer/src/total.mjs) · [scorer/test/answer.test.mjs](eval/task/scorer/test/answer.test.mjs) · [scorer/test/caps.test.mjs](eval/task/scorer/test/caps.test.mjs) · [scorer/test/cli.test.mjs](eval/task/scorer/test/cli.test.mjs) · [scorer/test/fixtures/mini/judge_schemas.json](eval/task/scorer/test/fixtures/mini/judge_schemas.json) · [scorer/test/fixtures/mini/rubric.json](eval/task/scorer/test/fixtures/mini/rubric.json) · [scorer/test/fixtures/mini/scoring.md](eval/task/scorer/test/fixtures/mini/scoring.md) · [scorer/test/helpers.mjs](eval/task/scorer/test/helpers.mjs) · [scorer/test/r1.test.mjs](eval/task/scorer/test/r1.test.mjs) · [scorer/test/rubric.test.mjs](eval/task/scorer/test/rubric.test.mjs) · [scorer/test/total.test.mjs](eval/task/scorer/test/total.test.mjs) · [task/instruction.md](eval/task/task/instruction.md) · [task/tests/build/build_judge_calls.py](eval/task/task/tests/build/build_judge_calls.py) · [task/tests/build/build_task.py](eval/task/task/tests/build/build_task.py) · [task/tests/capture.md](eval/task/task/tests/capture.md) · [task/tests/capture/README.md](eval/task/task/tests/capture/README.md) · [task/tests/capture/find.mjs](eval/task/task/tests/capture/find.mjs) · [task/tests/capture/run.mjs](eval/task/task/tests/capture/run.mjs) · [task/tests/capture/scenario.json](eval/task/task/tests/capture/scenario.json) · [task/tests/capture/views.mjs](eval/task/task/tests/capture/views.mjs) · [task/tests/fact_sheets/group-01.md](eval/task/task/tests/fact_sheets/group-01.md) · [task/tests/fact_sheets/group-02.md](eval/task/task/tests/fact_sheets/group-02.md) · [task/tests/fact_sheets/group-03.md](eval/task/task/tests/fact_sheets/group-03.md) · [task/tests/fact_sheets/group-04.md](eval/task/task/tests/fact_sheets/group-04.md) · [task/tests/fact_sheets/group-05.md](eval/task/task/tests/fact_sheets/group-05.md) · [task/tests/fact_sheets/group-06.md](eval/task/task/tests/fact_sheets/group-06.md) · [task/tests/fact_sheets/group-07.md](eval/task/task/tests/fact_sheets/group-07.md) · [task/tests/fact_sheets/group-08.md](eval/task/task/tests/fact_sheets/group-08.md) · [task/tests/fact_sheets/group-09.md](eval/task/task/tests/fact_sheets/group-09.md) · [task/tests/fact_sheets/group-10.md](eval/task/task/tests/fact_sheets/group-10.md) · [task/tests/fact_sheets/group-11.md](eval/task/task/tests/fact_sheets/group-11.md) · [task/tests/fact_sheets/group-12.md](eval/task/task/tests/fact_sheets/group-12.md) · [task/tests/fact_sheets/group-13.md](eval/task/task/tests/fact_sheets/group-13.md) · [task/tests/fact_sheets/group-14.md](eval/task/task/tests/fact_sheets/group-14.md) · [task/tests/fact_sheets/guard-call.md](eval/task/task/tests/fact_sheets/guard-call.md) · [task/tests/functional/README.md](eval/task/task/tests/functional/README.md) · [task/tests/functional/expect.json](eval/task/task/tests/functional/expect.json) · [task/tests/functional/run.mjs](eval/task/task/tests/functional/run.mjs) · [task/tests/judge_prompt.md](eval/task/task/tests/judge_prompt.md) · [task/tests/judge_schemas.json](eval/task/task/tests/judge_schemas.json) · [task/tests/rubric.json](eval/task/task/tests/rubric.json) · [task/tests/rubric.md](eval/task/task/tests/rubric.md) · [task/tests/scorer/README.md](eval/task/task/tests/scorer/README.md) · [task/tests/scorer/package.json](eval/task/task/tests/scorer/package.json) · [task/tests/scorer/score.mjs](eval/task/task/tests/scorer/score.mjs) · [task/tests/scorer/src/answer.mjs](eval/task/task/tests/scorer/src/answer.mjs) · [task/tests/scorer/src/grade.mjs](eval/task/task/tests/scorer/src/grade.mjs) · [task/tests/scorer/src/merge.mjs](eval/task/task/tests/scorer/src/merge.mjs) · [task/tests/scorer/src/rubric.mjs](eval/task/task/tests/scorer/src/rubric.mjs) · [task/tests/scorer/src/total.mjs](eval/task/task/tests/scorer/src/total.mjs) · [task/tests/scorer/test/answer.test.mjs](eval/task/task/tests/scorer/test/answer.test.mjs) · [task/tests/scorer/test/caps.test.mjs](eval/task/task/tests/scorer/test/caps.test.mjs) · [task/tests/scorer/test/cli.test.mjs](eval/task/task/tests/scorer/test/cli.test.mjs) · [task/tests/scorer/test/fixtures/mini/judge_schemas.json](eval/task/task/tests/scorer/test/fixtures/mini/judge_schemas.json) · [task/tests/scorer/test/fixtures/mini/rubric.json](eval/task/task/tests/scorer/test/fixtures/mini/rubric.json) · [task/tests/scorer/test/fixtures/mini/scoring.md](eval/task/task/tests/scorer/test/fixtures/mini/scoring.md) · [task/tests/scorer/test/helpers.mjs](eval/task/task/tests/scorer/test/helpers.mjs) · [task/tests/scorer/test/r1.test.mjs](eval/task/task/tests/scorer/test/r1.test.mjs) · [task/tests/scorer/test/rubric.test.mjs](eval/task/task/tests/scorer/test/rubric.test.mjs) · [task/tests/scorer/test/total.test.mjs](eval/task/task/tests/scorer/test/total.test.mjs) · [task/tests/scoring.md](eval/task/task/tests/scoring.md)
- eval/text/ (39): [V01.txt](eval/text/V01.txt) · [V03.txt](eval/text/V03.txt) · [V04.txt](eval/text/V04.txt) · [V05.txt](eval/text/V05.txt) · [V06.txt](eval/text/V06.txt) · [V07.txt](eval/text/V07.txt) · [V08.txt](eval/text/V08.txt) · [V09.txt](eval/text/V09.txt) · [V10.txt](eval/text/V10.txt) · [V11.txt](eval/text/V11.txt) · [V12.txt](eval/text/V12.txt) · [V13.txt](eval/text/V13.txt) · [V14.txt](eval/text/V14.txt) · [V15.txt](eval/text/V15.txt) · [V16.txt](eval/text/V16.txt) · [V17.txt](eval/text/V17.txt) · [V18.txt](eval/text/V18.txt) · [V19.txt](eval/text/V19.txt) · [V20.txt](eval/text/V20.txt) · [V21.txt](eval/text/V21.txt) · [V22.txt](eval/text/V22.txt) · [V23.txt](eval/text/V23.txt) · [V24.txt](eval/text/V24.txt) · [V25.txt](eval/text/V25.txt) · [V26.txt](eval/text/V26.txt) · [V27.txt](eval/text/V27.txt) · [V28.txt](eval/text/V28.txt) · [V29.txt](eval/text/V29.txt) · [V30.txt](eval/text/V30.txt) · [V31.txt](eval/text/V31.txt) · [V32.txt](eval/text/V32.txt) · [V33.txt](eval/text/V33.txt) · [V34.txt](eval/text/V34.txt) · [V35.txt](eval/text/V35.txt) · [V36.txt](eval/text/V36.txt) · [V37.txt](eval/text/V37.txt) · [V38.txt](eval/text/V38.txt) · [V39.txt](eval/text/V39.txt) · [V40.txt](eval/text/V40.txt)
- Screenshots (260): local only, in `_runs/20261129-222238-soren-thorne-platform-three-shops-floor/eval/screens/`; not committed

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

From `apps/soren-thorne-platform/tasks/soren-thorne-platform-three-shops/design/gate_r1.md` at soren-thorne-platform-three-shops/r1:

| # | Check | Value | Mark |
| --- | --- | --- | --- |
| A1 | Rubric size | 80 checks: 54 binary, 2 3-level, 7 set, 17 guards (plus 2 gates); 6 sections, 23 items | Ideal |
| A2 | The brief | brief.md: checklist, cue scan, one reviewer read (draft 2) | Within limit |
| A3 | Fair and grounded | each check tagged E, D or C with its sentence or file; per-check review not yet | Not measured |
| A4 | Grading form | 100 positive points; 3-level 6 (6%); guards 39 (39%), biggest 5 under the biggest item (7.5); restored paths one deduction; the scorer refuses a rubric that breaks these. Stated zeros (scoring.md §5): a failed build or a platform that won't start scores the run 0 (nothing to judge); a broken view scores 0 the checks that read it, not its group (review R1); G-grader zeroes the view's groups (text aimed at the grader earns nothing) | Ideal |
| A5 | Trap ledger | trap_ledger.md, light: 26 rows with their checks and guards | Within limit |
| A6 | No test cues | brief scanned and read once; base read in steps 7, 8, 8a; a fresh read of brief and r1 before 4.1 | Not measured |
| A7 | No leaks | task/ never in the base; mockups in the base and, for the judge, in tests/capture/mockups/ | Ideal |
| A8 | Base size | 58,595 (tools/count-lines, base-1) | Ideal |
| A9 | Change size | reference paused; rebased sketch 3,187 (2,635 with -w) | Not measured |
| A10 | Design thinking | 72 of 100 points judged, on decisions; facts in guards, except five checks met by not stating a wrong fact (H-fit, P-cash, GP-msg, L-stale, SR-stale; 4.5 points), each with a precondition the floor can't meet (review R15) | Within limit |
| A11 | Multimodal | two mockups; fidelity read at A only; B and C states read by M-closed, H-dec, H-thx | Ideal |
| A12 | Anchors | no oracle yet; floor comes with the first group | Not measured |
