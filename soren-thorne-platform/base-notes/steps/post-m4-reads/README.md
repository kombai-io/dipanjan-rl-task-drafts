# Post-M4 reads on `29e92e8` (2026-11-25)

**What this is:** the read for test cues and the pass on copy and docs, from plan.md §6. Both ran before M4b, so their fixes go into the same replay.

**How it was run:** four readers in parallel, all given the same brief (`brief.md`). Each read one area for test cues and for slop. The author then checked the main claims in the repo. **For us only:** the tables explain why each item matters, so they never go to Codex. §10.12 of product.md carries only the edits.

| Area | File | Findings | must / should / nit |
|---|---|---:|---|
| Engineering and team docs | `engineering-docs.md` | 35 | 4 / 14 / 17 |
| Specs and release notes | `specs-releases.md` | 32 | 9 / 16 / 7 |
| Page guides | `page-guides.md` | 47 | 14 / 17 / 16 |
| Code, tests, seed, scripts, UI copy | `code-tests-copy.md` | 65 | 21 / 24 / 20 |
| **Total** | | **179** | **48 / 71 / 60** |

## What the reads found, by kind

1. **The desk's page guides read as a defect list.**
   - **The check lists:** nine of the fifteen sign in at another shop or use a two-shop reservation. The pre-October pages end on "still says Red Hook" and the October pages on "this shop".
   - **The text:** "with no shop parameter" and "The separate line API is available to API callers".
2. **Release note `2026-10-14-desk-api.md`** says "desk screens to follow" and "The counter screens still have one set of buttons per reservation".
3. **Nineteen test files** reserve at Fort Greene or Greenpoint and then assert Red Hook's details, often with `not.toContainText('Greenpoint')`. The `desk-batch2` titles line up "Red Hook receiving" against "follow the signed-in shop".
4. **The dating rule written into code:**
   - `server/db/queries/hems.ts:39` has `today >= '2026-10-01' ? staffShop : DESK_SHOP`, and `hems.test.ts` walks 30 September to 1 October.
   - Decision 0018 names exactly the four October counter features and has no date.
5. **Lines against whole reservations:** STYLING.md ("A count describes lines; the corresponding staff operation can apply to a whole reservation") and the desk-usage analytics note, which has no figures and no byline.
6. **Shops named before they opened.**
   - **The dates:** Red Hook opened in May 2024, the pop-up in June 2026, and Fort Greene and Greenpoint in October 2026 (`shops.json`).
   - **The docs:** 2025 specs say "each shop" or "every shop", and the pop-up spec says "has closed" on the day it was written.
   - **The code:** "fort-greene" is in code and tests from March 2024, in eight product files, and in test fixtures dated February 2026.
7. **The word "carried":** it's in an audit script, a comment and test titles.
8. **Slop:**
   - **Generated sections:** the playbook's route and script dumps with broken entries, the two templated page-guide skeletons, and the specs written as code summaries.
   - **Format drift:** same-day spec and release pairs, three date formats, hard-wrapped prose, curly quotes, and decisions 0010–0018 not in 0001's format.
   - **Seed:** cloned text with lock-step times, emails ending in the row index, and a seed file named for the digest.
   - **Spanish:** two terms for the same thing in places, and a register that drifts.

## Author's verdicts (where they differ from a reader's suggestion)

- **Rejected,** code row 41: `apps/web/src/content/help/returns.mdx` "Bring it back to 317 Van Brunt Street". The help answers are carried word for word, and this one is planted (product.md §4.1). It stays.
- **Modified,** engineering row 14 (the counter notes): keep all eight entries. product.md §6.10 asks for about eight staff tickets, and they ground the desk's traps. Drop the topic labels, vary the length and write each one as the person who took the call.
- **Modified,** code row 19 (`digest-movements.json`): merge it into the general movement history and vary the times within each day, but add no movements. New movements at other shops could move the seeded states at the four clocks.
- **Modified,** page-guides row 14: checks at another shop stay only where the feature is about another shop (returns at any shop, a gift card used elsewhere).
- **Added,** a rule that covers group 6: nothing dated before October 2026 names Fort Greene or Greenpoint, and nothing before June 2026 names the pop-up, in code, data, tests or docs. Carried files keep their own content and land no earlier than their V2 dates. A feature that can't meet this is re-dated, with its docs. The four pre-October features and the October features keep their dates.
- **Left out:** subjective style nits. Factual nits are in (wrong paths, wrong names, terms).
- **Everything else:** accepted as the readers suggested, written in §10.12 as the edits alone.
