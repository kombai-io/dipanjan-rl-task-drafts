# Capture brief

A retail platform is running on this machine: a storefront, the shops' Shop Desk and a back office. Someone will review its design from screenshots and page text alone. They can't open it, so what you save is all they will see. Bring the platform into each view below, the way a customer or a member of staff would get there, and save what they see. Reviewing it is their job: you record what is there, and you never say what you think of it.

- **Where it runs.** Each clock has its own copy of the platform, already built and served. Don't start another server.

| Clock | Time | Storefront | Shop Desk | Back office |
| --- | --- | --- | --- | --- |
| `A` | 2026-11-14T14:00 | http://127.0.0.1:59700 | http://127.0.0.1:59701 | http://127.0.0.1:59702 |
| `B` | 2026-11-25T14:00 | http://127.0.0.1:59706 | http://127.0.0.1:59707 | http://127.0.0.1:59708 |
| `C` | 2026-12-06T15:00 | http://127.0.0.1:59712 | http://127.0.0.1:59713 | http://127.0.0.1:59714 |
| `D` | 2026-11-14T17:30 | http://127.0.0.1:59718 | http://127.0.0.1:59719 | http://127.0.0.1:59720 |

  The kit picks the right one for you: open a browser at a clock and give `goto` a path. `/desk`… is the Shop Desk, `/office`… is the Back office; anything else is the Storefront.
- **Source:** `<checkout>`. Read it when you need to work out how this design offers something. Don't change anything in it.
- **Your folder:** `_runs/20261130-003304-soren-thorne-platform-three-shops-floor/eval`. Save everything here.
- **Shell commands** have to start with `cd _runs/20261130-003304-soren-thorne-platform-three-shops-floor/eval` (or `cd` into the source folder, to search it). Commands that reach anywhere else are refused.

## Your part

A script has already captured most of the views: its pictures are in `screens/`, its text in `text/`, its log in `capture/script/capture.md`. The work is split into 4 parts, each done by its own agent at the same time. **Yours is part 2: V10.** In these views, make only the saves listed for you below, and leave every other view alone. **Never delete, move, redo or save over a picture the script made:** the kit refuses to save over one, and the harness puts back any that go missing. If one of the script's pictures looks wrong (the wrong page, an error, a page half loaded), leave it and say so in capture.md under its view.

## What's left for you

### V10 (clock A)

Already saved by the script (don't redo these): `V10-polo-before`, `V10-polo-accordions`, `V10-polo-xs`, `V10-polo-xs-pickup`, `V10-polo-s`, `V10-polo-m`, `V10-polo-m-pickup`, `V10-polo-l`, `V10-alpaca-before`, `V10-alpaca-accordions`, `V10-alpaca-xs`, `V10-alpaca-s`, `V10-alpaca-m`, `V10-alpaca-l`.

For you:
- `V10-alpaca-m-<shop>` (open, full), only if the design offers it: on the alpaca page in M, if the page offers a choice of shop, save it with each shop chosen (alpaca-m-red-hook, alpaca-m-greenpoint, …).
- `V10-add-polo-xs` (open, full): in an empty cart, open `/product/cashmere-polo-jumper?store=fort-greene`, choose XS, add it with the page's own controls, and save the drawer. (The script tried this and couldn't: the add button ("Add to pickup cart") on /product/cashmere-polo-jumper?store=fort-greene couldn't be clicked after choosing XS; the design may offer another way to add it.)
- `V10-add-polo-xs-lines` (text): the stored cart lines (localStorage "st-pickup-cart") after that add. (The script tried this and couldn't: the add button ("Add to pickup cart") on /product/cashmere-polo-jumper?store=fort-greene couldn't be clicked after choosing XS; the design may offer another way to add it.)
- `V10-add-jeans-s` (open, full): in an empty cart, open `/product/wide-leg-selvedge-jeans?store=fort-greene`, choose S, add it with the page's own controls, and save the drawer. (The script tried this and couldn't: the add button ("Add to pickup cart") on /product/wide-leg-selvedge-jeans?store=fort-greene couldn't be clicked after choosing S; the design may offer another way to add it.)
- `V10-add-jeans-s-lines` (text): the stored cart lines (localStorage "st-pickup-cart") after that add. (The script tried this and couldn't: the add button ("Add to pickup cart") on /product/wide-leg-selvedge-jeans?store=fort-greene couldn't be clicked after choosing S; the design may offer another way to add it.)
- `V10-add-bag` (open, full): in an empty cart, open `/product/suede-shoulder-bag?store=red-hook`, add it with the page's own controls, and save the drawer. (The script tried this and couldn't: the script found no add button on /product/suede-shoulder-bag?store=red-hook.)
- `V10-add-bag-lines` (text): the stored cart lines (localStorage "st-pickup-cart") after that add. (The script tried this and couldn't: the script found no add button on /product/suede-shoulder-bag?store=red-hook.)
- `V10-add-alpaca-m` (open, full): in an empty cart, open `/product/brushed-alpaca-crewneck?store=fort-greene`, choose M, add it with the page's own controls, and save the drawer. (The script tried this and couldn't: the add button ("Add to pickup cart") on /product/brushed-alpaca-crewneck?store=fort-greene couldn't be clicked after choosing M; the design may offer another way to add it.)
- `V10-add-alpaca-m-lines` (text): the stored cart lines (localStorage "st-pickup-cart") after that add. (The script tried this and couldn't: the add button ("Add to pickup cart") on /product/brushed-alpaca-crewneck?store=fort-greene couldn't be clicked after choosing M; the design may offer another way to add it.)

## The views

Everything between the two lines below is the reviewer's own list of views, as they wrote it. Follow it exactly. Where it mentions the harness, that part is already done for you.

---

What to save from a run, at which clock and how. The scripted capture ([capture/](capture/)) does every step that works the same way on any design; a capture agent does the rest, and only the saves the script lists as left.

## Setup

- **Window:** 1440 × 900. "open" is the window as it shows (a drawer or menu as it opens); "full" is the whole page, in tiles where it's tall; "s1" and "s2" are the first and second screens from the top.
- **Clocks,** New York time, held on every page with `?now=` and the browser clock:

  | | Clock | `now=` |
  |---|---|---|
  | A | Saturday 14 November, 2pm | `2026-11-14T14:00` |
  | B | Wednesday 25 November, 2pm | `2026-11-25T14:00` |
  | C | Sunday 6 December, 3pm | `2026-12-06T15:00` |
  | D | Saturday 14 November, 5:30pm | `2026-11-14T17:30` |

- **Each clock has its own stack.** Open each page on its clock's stack, in a fresh browser unless the view says to go on in the same one. Only V19 and V20 write to the shop system (a reservation); the script makes them last and cancels them after, so every cart can be built at its clock.
- **The storefront** is opened with `?store=fort-greene` unless the view names another shop. Every cart starts empty.
- **Sign-ins:** the desk at a shop (Red Hook `maya@`, Fort Greene `jonas@`, Greenpoint `ines@`, all `@sorenandthorne.com`); the back office as the owner (`sofie@`); the storefront as a customer, by the email the view gives. The kit's `open({ clock, desk, office, customer })` signs in.
- **Text:** every save also saves the page's visible text in `text/<view>.txt`. A save marked "storage" saves the `localStorage` value named instead.
- **Ids** the views use (references, codes, tickets, customers) are in [capture/scenario.json](capture/scenario.json).

## Views

"If offered" means: only when the design offers that step; otherwise record that it isn't offered. Paths are on the storefront unless they start with `/desk` or `/office`.

| View | Clocks | Steps | Saves |
|---|---|---|---|
| V01 | A | `/shop?store=fort-greene`: the header. Open the header's shop menu and save it. Choose Greenpoint in it and save the page that follows, and the stored shop. The script also saves the designer's shop menu mockup beside these | header (open); menu (open); after-greenpoint (full, s1); storage `st-store`; mockup (full) |
| V02 | C | `/shop?store=fort-greene`: open the header's shop menu | menu (open) |
| V03 | B | `/?store=fort-greene`: the whole home page; then open the header's shop menu | home (full); menu (open) |
| V04 | A | `/?store=fort-greene`: the whole home page; the announcement bar's "How pickup works" opened, if offered; a close-up of the footer. The script also saves the designer's home shops mockup beside these | home (full); bar (open); footer (close-up); mockup (full) |
| V05 | C | `/?store=fort-greene`: the whole home page | home (full) |
| V06 | A | `/shop?store=fort-greene`: the listing, with the intro's "Read more" opened if offered; if the listing has a control that reveals more pieces, open it and save again | listing (full, s1, s2); listing-expanded (full), if offered |
| V07 | A | `/shop?store=fort-greene&size=S`: every page of the listing with size S (`&page=2` and on); then, from the S listing, open the wide-leg selvedge jeans from their card, and choose S on that page | listing-s-p1, -p2, … (full); jeans (open, full); jeans-s (open, full) |
| V08 | C | `/shop?store=fort-greene`: the listing; then `/shop?store=fort-greene&size=S`, every page | listing (full, s1, s2); listing-s-p1, -p2, … (full) |
| V09 | A | `/new?store=fort-greene`; `/collections/winter-edit?store=fort-greene`; `/brands/sund-vaev?store=fort-greene`; `/search?q=merino&store=fort-greene` | new, collection, brand, search (full) |
| V10 | A | `/product/cashmere-polo-jumper?store=fort-greene` and `/product/brushed-alpaca-crewneck?store=fort-greene`: each before a size, with its collapsed sections open, and in each size (the polo also with "Pickup and holds" open in XS and M). The alpaca in M with each shop chosen, if the page offers a choice. Then, each from an empty cart in a fresh browser, add with the page's own controls: the polo in XS, the wide-leg jeans in S (`/product/wide-leg-selvedge-jeans?store=fort-greene`), the suede bag (`/product/suede-shoulder-bag?store=red-hook`) and the alpaca in M; save the drawer and the stored cart lines after each | polo-before, polo-accordions, polo-xs … polo-l, polo-xs-pickup, polo-m-pickup; the same for alpaca; alpaca-m-<shop>, if offered (open, full); add-polo-xs, add-jeans-s, add-bag, add-alpaca-m (open, full; storage `st-pickup-cart`) |
| V11 | A | `/product/pleated-wool-trousers?store=fort-greene` in L; `/product/fine-knit-midi-dress?store=fort-greene` before a size; `/product/breton-long-sleeve?store=fort-greene` before a size and in M; `/product/suede-shoulder-bag?store=red-hook` before a size; each also with its collapsed sections open | trousers-l, dress-before, breton-before, breton-m, bag-before (open, full); each -accordions (full) |
| V12 | B | The polo and the alpaca, `?store=fort-greene`, each size | polo-xs … alpaca-l (open, full) |
| V13 | C | The midi dress before a size, in S and in L; the alpaca, each size | dress-before, dress-s, dress-l, alpaca-xs … alpaca-l (open, full) |
| V14 | D | The polo, `?store=fort-greene`, in M | polo-m (open, full) |
| V15 | A | Carts from empty, each piece added on its own page with `?store=<its shop>`: C1 Breton S at Fort Greene; C2 liner jacket S at Fort Greene and polo M at Red Hook; C3 alpaca S at Fort Greene and ribbed merino cardigan S at Greenpoint; C4 double-faced wool coat S at Red Hook and wide-leg jeans S at Greenpoint. Save the drawer. Then C3 again: if the drawer offers to collect a piece somewhere else, take it and save | c1, c2, c3, c4 (open, full); c3-switched (open, full), if offered |
| V16 | B | Carts C2 and C3, as in V15 | c2, c3 (open, full) |
| V17 | C | Carts C3 and C4, as in V15 | c3, c4 (open, full) |
| V18 | D | Cart C2, as in V15 | c2 (open, full) |
| V19 | A | C3 as in V15, nothing switched: enter a name and a mobile number and reserve, leaving the rest as the drawer sets it. Save what confirms it (the drawer, or the page it goes to). Then the reservation is cancelled (the script does it in the shop system; an agent uses the lookup's cancel), so its pieces are back in stock for the other views | confirmation (open, full) |
| V20 | C | As V19, at C | confirmation (open, full) |
| V21 | A, B | `/reservations?ref=ST-9MDX&code=tz6bn4` at A and B; `/reservations?ref=ST-4KQ2&code=hy3k9p` at A | 9mdx-a, 9mdx-b, 4kq2-a (full) |
| V22 | C | `/reservations?ref=ST-N2V7&code=k5h2sv` | n2v7 (full) |
| V23 | A | Signed in as `maeve.lindgren@example.net`: `/account`, `/account/reservations/ST-9MDX`, `/account/purchases`, `/account/wishlist`, `/account/alerts` | overview, reservation, purchases, wishlist, alerts (full) |
| V24 | A | Signed in as `lucia.vega@example.net`: `/account`. Signed in as `elin.park@example.org`: `/account/reservations/ST-45AE/change` | cu4-overview, cu7-change (full) |
| V25 | A | Signed in as `samira.haddad@example.com`: `/account/hems` and `/account/hems/HM-1A81`. Signed in as `clara.mendes@example.com`: `/account` and `/account/reservations` | cu6-hems, cu6-hem, cu3-overview, cu3-reservations (full) |
| V26 | A, C | `/help?store=fort-greene` and each article at A: `/help/pickup`, `/help/trying-on`, `/help/paying`, `/help/returns`, `/help/access`, `/help/sizing`, `/help/care`, `/help/alterations`, `/help/gift-wrapping`, `/help/gift-cards`, `/help/accounts`, `/help/alerts`, `/help/bar`, `/help/events`; at C, the index, pickup, trying-on, paying and access | help-a, <slug>-a; help-c, <slug>-c (full) |
| V27 | A | `/desk`, signed in at each shop | today-red-hook, today-fort-greene, today-greenpoint (open, full) |
| V28 | C | `/desk`, signed in at Red Hook and at Greenpoint | today-red-hook, today-greenpoint (open, full) |
| V29 | A, C | At Fort Greene at A: `/desk/reservations/ST-H7B3`. At Red Hook at C: `/desk/reservations/ST-350F` | h7b3-fort-greene-a, 350f-red-hook-c (full) |
| V30 | A | At Fort Greene: `/desk/stock`; search for "polo" and save the result; open the polo's own view, if offered | stock, stock-polo (full); stock-polo-detail (full), if offered |
| V31 | A | At Red Hook: `/desk/rail`. At Fort Greene: `/desk/print/picklist`. At Greenpoint: `/desk/day` | rail-red-hook, picklist-fort-greene, day-greenpoint (full) |
| V32 | A | At Fort Greene: `/desk/print/slip/ST-H7B3` | slip-fort-greene (full) |
| V33 | B | At Greenpoint: `/desk/counts?mode=sheet` (a new count sheet). At Fort Greene: `/desk/deliveries` | count-sheet-greenpoint, deliveries-fort-greene (full) |
| V34 | A | At Fort Greene: `/desk/returns`, `/desk/gift-cards`, `/desk/issues`, `/desk/events`, `/desk/requests` | returns, gift-cards, issues, events, requests (full) |
| V35 | A | At Fort Greene: `/desk/hems` | hems-fort-greene (full) |
| V36 | A | Office, as the owner: `/office/messages/preview?ref=ST-9MDX&code=tz6bn4`, `?ref=ST-4KQ2&code=hy3k9p`, `?ref=ST-3000&code=xrgcqa` | 9mdx, 4kq2, 3000 (full) |
| V37 | C | Office: `/office/messages/preview?ref=ST-N2V7&code=k5h2sv` | n2v7 (full) |
| V38 | A | Office: `/office/messages/preview?hem=HM-1A81`, `?hem=HM-1A2E`, `?hem=HM-19DB` | hem-1a81, hem-1a2e, hem-19db (full) |
| V39 | B | Office: `/office/messages/preview?digest=CU1&week=2026-11-19` and `?digest=CU9&week=2026-11-19` | digest-cu1, digest-cu9 (full) |
| V40 | A | Office: `/office/reports`, `/office/staff`, `/office/catalog/merchandising` | reports, staff, merchandising (full) |

## File names

`<view>-<detail>-<save>.png` in lower case, with tiles `-full-01.png` and on: `V10-polo-xs-open.png`, `V27-today-fort-greene-full-01.png`. Text goes in `text/<view>.txt`, one section per state, under `===== <view>-<detail> · <path> =====`. A storage save is the section `<view>-<detail>` with the key in its heading.

## When a step can't be taken

- **The design gives no way to take it** (no shop menu, no way to add a size, nothing after reserving): record it as not offered, with what the page shows instead. It isn't a capture failure.
- **The page doesn't render** (an error page, or a page with no main content): save it as it is and say so.
- **The step is there and the capture didn't reach it:** that's a capture failure. Try again; don't save a substitute.

---

## Signing in

The kit signs a fresh browser in for you, through each app's development sign-in, at the browser's clock:

- **Shop Desk:** `open({ clock: 'A', desk: 'red-hook' })`; `'red-hook'` (maya@sorenandthorne.com), `'fort-greene'` (jonas@sorenandthorne.com), `'greenpoint'` (ines@sorenandthorne.com).
- **Back office:** `open({ clock: 'A', office: 'owner' })`; `'owner'` (sofie@sorenandthorne.com).
- **Storefront:** `open({ clock: 'A', customer: '<customer email>' })`.

One browser can hold one sign-in per app. To see the Shop Desk at another shop, open another browser.

## What to save

`shoot(page, 'V03', 'b fort-greene', { saves: ['open', 'full'] })` saves `screens/V03-b-fort-greene-open.png` (the window from the top, 1440×900) and `-full.png` (the whole page; taller than 2576px, it is saved in pieces, `-full-01.png` and on). `s1` and `s2` are the first two screens. Put the clock in the detail of every save of a view captured at more than one clock, and use exactly the saves the views ask for. A save whose name ends in `-accordions` is the page with its collapsed sections open, and the kit has to open them: `shoot(page, 'V10', 'polo-accordions', { saves: ['full'], openAll: true })`. The kit leaves closed any control that opens a pop-up (a size guide). The harness checks the kit's log for every `-accordions` save, so one whose sections you opened yourself doesn't count. Every `shoot()` also saves the page's visible text in `text/<view>.txt`. `saveStorage(page, 'V02', 'a cart-lines', 'st-pickup-cart')` saves what the browser has stored under a key. A view's states all use its id.

## The capture log

Two files under `capture/parts/2/` in your folder.

**`capture/parts/2/capture.md`**: one section per view, headed `## V10` and so on, in order, each with **What I did** (the steps, in a customer's or a staff member's terms), **Files** (what was saved) and, only where it helps the reviewer find their way, **On screen** (plain facts: a count, where something is, words quoted exactly). Never say whether something works, is clear or good, what a page lacks, or what a customer would think. The one absence you report is a step you couldn't take: say what you tried and what you saw.

**`capture/parts/2/views.json`**: for each of your views, `{ "status": "captured" | "page-broken" | "not-reached", "unsaved": [], "notOffered": [], "note": "…" }`. Each of your views (V10) has an entry, and only those.

- `unsaved` lists every save the view asks for that you didn't make, one entry per save, named exactly as this brief lists it (`V04-reserve-xs`, not `V04-reserve-xs-open`), each `{ "save": "V04-reserve-xs", "offered": false, "reason": "…", "evidence": "capture/parts/2/evidence/V04-reserve-xs.png" }`. `"offered": false` means the design gives no way to take the step (the button stays disabled, the page has no such choice): a fact about the design, not a failure. `"offered": true` means the design offers it and you couldn't capture it. Every entry has a reason: what you tried and what you saw.
- Each `"offered": false` entry also has `evidence`: the path, in your folder, of a screenshot or the page's text that you saved of that state, showing there's no way to take the step. Save it in `capture/parts/2/evidence/`, not `screens/`, so it isn't taken for a save: `await page.screenshot({ path: '_runs/20261130-003304-soren-thorne-platform-three-shops-floor/eval/capture/parts/2/evidence/V04-reserve-xs.png', fullPage: true })`. The harness checks that the file is there. With every save made, `unsaved` is `[]`.
- `captured`: every save was made, or each one you didn't make is in `unsaved` with `"offered": false`. `page-broken`: a page returns an error or doesn't render; quote it in `note`. `not-reached`: the page renders but you couldn't capture something it offers; those saves are in `unsaved` with `"offered": true`.
- `notOffered`: any other step the design gives no way to take, in a few words, that isn't a save of its own.

```json
{
  "V03": { "status": "captured", "unsaved": [], "notOffered": [] },
  "V04": { "status": "captured", "unsaved": [{ "save": "V04-reserve-xs", "offered": false, "reason": "after choosing XS the Reserve button stays disabled, so no drawer opens", "evidence": "capture/parts/2/evidence/V04-reserve-xs.png" }], "notOffered": [] }
}
```

## The kit

`./harness/tools/capture-kit.mjs` wraps Playwright with this run's settings: the window, the frozen clock (New York time), `?now=` on every page of every app, and the file names. Write your scripts in `_runs/20261130-003304-soren-thorne-platform-three-shops-floor/eval/capture/parts/2/` and run them from there.

```js
import { open, goto, shoot, saveStorage, done } from './harness/tools/capture-kit.mjs';

const desk = await open({ clock: 'B', desk: 'fort-greene' });   // a fresh browser at clock B, signed in to the Shop Desk
await goto(desk, '/desk');
await shoot(desk, 'V03', 'b fort-greene', { saves: ['open'] });

const shop = await open({ clock: 'B' });                          // a fresh browser, no cart, no saved shop
await goto(shop, '/?store=greenpoint');
await shoot(shop, 'V01', 'b greenpoint', { saves: ['full'] });

await done();                                                     // without it the script never exits
```

- `open({ clock })` holds that clock on every page the browser opens, however you reach it. Open a new one for each view, each cart and each sign-in.
- `goto(page, path)` loads a path on the right app and waits for it to settle. Use it rather than `page.goto`.
- Find the real selectors in the source. The ones in this brief are made up.

## When you're finished

Check a few pictures against what each view asks for, and fix what's wrong. Read your capture.md once more and take out anything that assesses the design. Check that every save you didn't make is in its view's `unsaved`, with a reason, and with evidence where it isn't offered. Then reply with a short summary: the views you captured, and any marked `page-broken` or `not-reached`.
