# Office build review: checklist (us only)

What I check on each staging in `staging/`, from a fresh scratch clone of the build's base plus its diff, on ports 59301–59306, fresh `npm run reset`, `?now=2026-11-19T11:30`, 1440×900. Scope: [findings.md](findings.md) A, B and C, to the author's rulings; not the Ruled out list or the rota seed.

## 1. The diff applies and matches
- [ ] `git apply --check` on the stated base; the resulting tree matches the README's expected tree
- [ ] sha256 of the diff matches the README
- [ ] Commit message and date as the brief says (office: `2026-11-28 11:05:00 -0500`, Theo Marsh as author and committer)

## 2. Every item, done well
- [ ] Re-run the survey (all 40 routes as Sofie, plus Kat and Theo) and the states script; compare each finding's screen before and after
- [ ] A1–A32, B1–B16, C1–C16 each: done, or left out with a stated reason
- [ ] Rulings: Previous % investigated (before/after figures if a bug, otherwise listed); Failed filter matches the vocabulary; five brand notes rewritten as text only (grep for asserts); event slug URLs with `/events/<n>` redirecting, tests and guides updated (or deferred); token masked as display only; C9 grouped lines with the same shop and status as now; C10 shows existing rota data

## 3. Nothing regressed
- [ ] Build, typecheck, lint, `npm test`, `npm run audit`, `npm run check:i18n` (from the README, spot-rerun)
- [ ] The e2e suite against `npm run start` on my ports, at the default request limit (note the known busy-sandbox flakes, R139)
- [ ] Forms don't jump on submit (step 7a's rule); one `h1` per page; nav labels, button names and e2e selectors kept
- [ ] Empty, loading, error and no-access states still render

## 4. Desk and storefront unchanged after any kit change
- [ ] Desk screens at the desk's tip vs with the office diff: pixel-compare every desk page the desk thread shot
- [ ] Storefront: kit changes are scoped to `.shell`; spot-check home, a listing, the product page and the account

## 5. Never touch
- [ ] No change to `apps/office/src/features/messages/PreviewPage.tsx`, `server/routes/office/messages-preview.ts`, `server/notifications/preview.ts`, `shop-system/`, `server/shop-system/`, `server/db/seed/` (except the brand-note text the author allowed)
- [ ] `StoreSwitcher`, `@st/legacy-ui`, the parked spec, the Slack urgency request, decision 0004, the 2024 post untouched
- [ ] Decoy shops neither filtered nor added (trading, staff and events shop lists keep the same members)
- [ ] Unused hooks not called or surfaced: `/api/desk/lines/*`, `alerts.shops`, `customers.home_shop` (the Home shop column stays exactly as it is), `setStoreId()`, `pickupWindow()`'s `arrives`
- [ ] No urgency cues anywhere

## 6. Reports read the same data
- [ ] Trading, reservations by shop and day, collected and expired, reconciliation: same API responses before and after for the same params (diff the JSON); only labels, layout and charts change
- [ ] Reconciliation still compares reference, line count and status only
- [ ] Merchandising grid's per-shop stock columns unchanged
- [ ] Customer profile: in-shop purchases' Shop column unchanged; reservation lines keep per-line shop and status

## 7. No text that hints at the test
- [ ] Scan added lines (code, copy, docs, tests, commit message) with step 7's lenses: setup or build words, milestones, "for now", "still says", one-shop vs right contrasts, clock times, shop names in new places
- [ ] No new dated doc on anything that reads a shop; a release note only for notable shop-neutral features, dated on or before the commit
- [ ] Page guides changed only to describe what the screen now does (`npm run audit:page-docs`)

## 8. The joint report to the author
Final staging path · diff sha256 · expected tree · what changed since the first staging · anything left out and why · a short "later" list.
