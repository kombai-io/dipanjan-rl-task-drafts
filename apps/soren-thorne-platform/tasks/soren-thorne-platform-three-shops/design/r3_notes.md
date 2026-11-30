# r3 (facts only)

**Status:** 2026-11-30, before the first scored run. r3 changes the judge's fact sheets and nothing else: no check, point, view, guard note or brief changes. Tagged `soren-thorne-platform-three-shops/r3` locally.

## Why

The r2 floor's group 14 fired G-unaffected on V40's merchandising grid: the page shows the brushed alpaca crewneck in S at Fort Greene as 1, and the sheet's "What the untouched site shows: the back office's merchandising" said 0. 1 is the seed's value. The sheet's untouched-site text (`design/facts/r1/base_text.json`) had been taken in step 3.6 from a capture where V19's test reservation still held that piece (the r2 bug, [capture_r1.md](capture_r1.md) "r2"). G-broken reads the same section.

## What changed

1. **The untouched-site text comes from an r2 capture of base-1.** A fresh script-only capture with r2's scripts, on four fresh per-clock stacks of base-1 (tree a641d4f): exit 0, 134 saves, V19 and V20's test reservations cancelled at the clock (stock at A and C as before the capture). Rebuilt from it with the r2 extraction, the text differs from r2's in one place: the merchandising grid's alpaca in S at Fort Greene, 0 → 1.
2. **The extraction keeps a page's own lines when they match a header, footer or nav label** (the 5.1 item in [r2_notes.md](r2_notes.md)). It used to drop every line that appears on all pages of a kind, wherever it sat, so "Returns" in help's own nav, "Alterations" under Related articles or a page's own "Staff" heading went with the footer and the nav. Now the chrome is found as whole blocks: runs of three lines or more that appear in order on every page of the kind (the storefront's from the plain home page and the help pages, the desk's from V34, the office's from V40), and only those blocks come out (`chrome_blocks` and `strip_chrome` in `design/tools/build_fact_sheets_r1.py`). The storefront's blocks are the header (14 lines), the footer (40), the newsletter form (3) and the copyright row (5); the desk's is its nav and shop header (26); the office's its nav (18).
3. `rubric.json`'s revision is 3, to match the tag; nothing else in it changed.

The other facts the sheets use are read from the shop system's API and the seed, not from pages: `design/facts/r1/platform.json` (it has the alpaca at Fort Greene in S at A, so it wasn't read through the reservation) and the carried `design/facts/facts.json`. They're unchanged.

## The fact sheets, r2 → r3

Built with r2's base text, the builder reproduces r2's 15 sheets exactly, so every difference below is the new base text. Four sheets change, only in their "What the untouched site shows" sections:

| Sheet | Section | Lines | From |
|---|---|---|---|
| group-14 | the back office's merchandising | alpaca crewneck, S, Fort Greene: 0 → 1 | 1 |
| group-14 | help: sizing, care, alterations, gift wrapping, gift cards | added: help's own nav items Returns, Alterations, Gift cards, Events; the article headings "Alterations" and "Gift cards"; Related articles entries (sizing: Alterations; care: Alterations, Returns; gift wrapping: Gift cards; gift cards: Returns) | 2 |
| group-14 | the desk's returns, gift cards, issues, events, requests | added: the page headings "Gift cards" and "Customer requests", and each page's own input fields (`[field: ]`); removed: the nav's leftovers ("Returns", "Issues", "Events"), kept before only because one page marks each as selected | 2 |
| group-14 | the back office's reports and staff | added: the page headings "Reports" and "Staff", and the owner's own row in the staff table ("Sofie Thorne"); removed: the nav's leftover "Catalog" | 2 |
| group-01 | the home page (V04) | added: the category tiles Knitwear, Outerwear, Trousers & Denim; Red Hook's shop hours and the wine bar's hours in the visit block ("By the glass") | 2 |
| group-06 | V15-c1 (G-machinery) | added: the cart drawer's language control, `[English ▾]` | 2 |
| group-10 | CU3's account (G-machinery) | added: "Events" in the account's own nav | 2 |

The removed nav leftovers in group 14 follow from the same rule: the nav is chrome, and it now comes out whole, keeping only the line marked "(selected)". `design/judge_call_examples.md` was regenerated and shows the group 1 and group 6 lines.

**Checks:** the scorer's 62 tests pass; the judge-call builder runs (15 calls per judging, as r1 and r2) and the sample answers validate.
