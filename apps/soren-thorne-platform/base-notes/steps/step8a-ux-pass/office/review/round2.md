# Office build review, round 2 (us only)

**Staging reviewed:** `staging/office-ux-pass.patch` = `git diff --binary e359ac9 09ecd90`, sha256 `750a0fcd4bc86e1cad4b82d2c2c673eaf92577c6780ef2fbe14683a3a41700f7`. Applied with `git apply --index` to a fresh clone of V3 at `e359ac9`, it gives tree `5fa0a49b59a0884de1f55466ea4ea53f26a45c58`, as stated. V3 itself is still at `e359ac9`, clean. Screens are in [r2/](r2/).

**Verdict: agreed.** All 14 round 1 issues and the three nits are fixed. Nothing regressed, and nothing new came up.

## Changes since round 1

Round 1's tree `d239419` against round 2's `5fa0a49`: 24 files, +311/−140.
- Office pages: charts, the newsletter, the system page, translations, media, the customer and staff member pages, `WorkState` and the office CSS.
- The kit: `Charts`, `DataTable`, `StaffEntry` (with a new `StaffEntry.test.tsx`) and `staff.css`.
- The desk: one line in `apps/desk/src/DeskApp.tsx` (the shared `signInRefusal`), and its refusal test now checks a company address and an unknown one.
- The server: `media-library.ts` names event recaps by the event's title.
- Docs: `docs/pages/desk/sign-in.md` gains one sentence, "own" is gone from `customer.md`, and `work-controls.md` is updated.

The leak scan of the 311 added lines is clean. No protected path appears anywhere in the patch.

## Checks on my clone

| Check | Result |
|---|---|
| build, typecheck, lint, audit, `check:i18n`, `npm test` | All 0. 1,864 keys; 73 files and 295 tests |
| Browser suite, my stack on 59301–59306, default limit | **62 of 62** (33.9s) |
| Desk, 28 pages as Maya | **28 of 28 pixel-identical** with e359ac9 |
| Desk sign-in states (signed out, refused sofie@, refused unknown, Maya signed in, after Sign out, expired session) | 5 of 6 identical with e359ac9. The unknown-address refusal now reads "This address cannot sign in here.", as the author ruled. The card is unchanged |
| Office sign-in states (the same six, refused maya@) | The card sits at content height, the field spans it, and the refusal shows under the field in the form's style: "This address doesn’t have back office access." for maya@, "This address cannot sign in here." for nobody@example.com. Signed out, after Sign out and expired all show the card |
| Storefront, 28 pages at 1440 and 390 | Identical to round 1, except two pages that already vary between runs. `/new` at 390 and the product page's lower rail (lazy images; same products) both differ. Against e359ac9, only `/brands` changes (the notes) |
| Office routes, round 2 against round 1 | 22 of 37 identical. The other 15 each map to a fix (issues 1–13, nits). Collections and lookbooks lose the empty toolbar band (nit 2) |
| `.num` on 11 pages | Every number, money and quantity cell is `.num` (reservations report 78 of 78, trading 19 of 19, customer 7 of 7, and so on). The only exception is the sizes list text "37, 38, 39, 40" |

## Each issue

| # | Result |
|---|---|
| 1 | Chart ticks read "Wed 21 Oct · Wed 4 Nov · Thu 19 Nov"; View figures periods read "Wed 21 Oct", with values `.num` |
| 2 | The newsletter's Status is a pill |
| 3 | Subscriber filters are in the panel's filters row |
| 4 | Audit "Activity dates" is the one-control range, on one baseline |
| 5 | The staff member's shifts read "9:30am–4pm", like the rota |
| 6 | A chart with no values keeps its panel |
| 7 | Quantity is `.num` |
| 8 | A mocked rota 503 with no message shows "Could not load the rota." |
| 9 | The sticky Save bar has a rule and a soft shadow, wider than the fields |
| 10 | `customer.md` reads "each line's pickup shop" |
| 11 | "Event recap · Loire by the glass", flush under Where used |
| 12 | Clear filters is an outline button inside the empty state (media library; translations too) |
| 13 | Line-list fields keep their breaks |
| 14 | As the author ruled. The kit's `signInRefusal` keys on the company domain, because dev-login gives the same 403 for unknown and no-access addresses. Flow, routes and dev-login are unchanged. On `/office/dev-login?as=` the field is pre-filled with the address, so a refusal shows which one (presentation only) |
| Nits | Report cards 2×2; an empty server-paged table drops search and Table options, and an empty toolbar isn't drawn; the customers loading state uses the panel's own frame |
