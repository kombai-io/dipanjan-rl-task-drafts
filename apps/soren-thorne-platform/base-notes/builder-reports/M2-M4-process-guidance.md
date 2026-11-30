# Running M2–M4 in parallel

Use one lead per milestone. For M2 and M3, give up to six workers independently verifiable pieces of the build. After the M3 approval, use two or three workers for M4. The lead owns integration, the milestone report and the decision to call the milestone complete.

## Starting a milestone

1. Read `_forcodex/instructions/START_HERE.md` first, then `product.md`, `seed_constraints.md` and the current incoming notes in order. Use product §9 for acceptance and the latest user direction for the authorized milestone. Read the [live plan](plan.md), [decision log](build_decisions.md) and preceding milestone report. Check the current V3 commit and working tree before assigning files.
2. Use the two write locations in START_HERE. Product files go in the local V3 repo. External generators, audits of protected scenarios, image logs and parity evidence go in the builder’s `setup/`. Keep status and reports in `wip/`. Use the pinned V2 tag and the planning brief read-only. All Git work stays local.
3. Check actual worker capacity. The original session had room for three workers plus the lead. Six workers is a scheduling option when the new session supports it. A short prompt can authorize delegation explicitly. Give each worker a deliverable, owned files, an agreed interface, source references and one check it can run. Keep the same owner available for integration fixes.

For the requested Fast run, select Fast in the lead chat’s composer before kickoff. Sol workers inherit the lead’s service tier. Specify their model and reasoning effort in the delegation brief.

**Starting point for M2.** M1 finished at `f74aa20c74` with 57 Vitest tests and seven browser journeys passing in both development and built modes. The final count was **3,999**, leaving **51,001** to the 55,000 floor. The frozen Red Hook photo and its SHA-256 are already available to the mockup author. [M1 report](M1_report.md) · [Image log](../setup/images.md)

## Language scope and verification

The user approved this split after M1. Apply it while planning incorporates the wording in the brief. [Planning handoff](../notes_for_claude/2026-11-24-04-help-and-journal-language-scope.md)

| Surface | What the Spanish customer sees |
| --- | --- |
| Storefront and account UI, including shopping, sign-in, pickup cart, receipt, lookup and account actions | Spanish interface and feedback throughout. The chosen language persists through reservation and lookup. |
| Help and journal | Indexes, navigational titles and summaries, breadcrumbs and controls in Spanish. On the detail page use the Spanish long-form body if available, otherwise render the canonical English body. Keep the page locale Spanish and identify an English body with `lang="en"`. |
| Email and text messages | All six kinds have Spanish and English versions. The sender and office preview render the reservation's locale. Desk and office controls use English. |

Assign a Sol worker Spanish copy and locale checks in batches as each feature's English keys settle. With fewer slots, give that work to the feature owner until a worker frees up. Keep `npm run check:i18n` strict on UI keys. Resolve the two permitted body fallbacks at the content level so a missing label or message still fails its check.

At M2, open a help article and a journal post in Spanish and verify localized navigation and the expected body language. Follow a link back into a customer flow and verify the Spanish selection persists. Cover all six message kinds and retain CU2/CU4's Spanish scenarios in external checks. Record fallback coverage in the M2 report and parity checklist. At M3, review it alongside exact English copy. At M4, repeat these checks against the candidate tip.

## M2 assignments

| Owner | Deliverable | Evidence to return to the lead |
| --- | --- | --- |
| Customer account | Finish reservations and cancellation, purchases, wishlist, alerts and profile, including persistence, API and both languages. | Walk a signed-in customer through a reservation and cancellation. Verify the stored result and the account view in English and Spanish. |
| Public storefront | Complete the remaining public routes and their content, including help, journal, events, shop pages, bar and search. Own the persistent search index and its nightly rebuild from the committed export. | Exercise routes in both locales with the help/journal body rule above. Compare carried English copy to the tag. Show that search follows the export when live listing availability differs. |
| Shop Desk | Finish reservation detail and grouped actions, stock/customer lookup, hold rail, end of day and printed pick lists. | Exercise a staff action through the UI and confirm the resulting vendor facts. Verify Red Hook hold ends and the specified all-shop lists. |
| Messages and preview | Own the six message kinds, their jobs, the send log integration and the office preview. Keep the three preview files specified in §4.5 under this owner. | Compare a sender result with the preview for the same reservation, time and locale. Check the original English reminder condition and both languages. |
| Seed and data | Own the deterministic external generator, generated records and the external seed checks. Give the photo owner approved slugs, colourways and source images as soon as each batch is settled. | Reproduce seed bytes on two runs. Check carried records separately, then validate expanded stock, desk and customer facts over the sandbox. |
| Photography | Start batches of the 20 new pieces, 20 colourways and editorial imagery as their briefs become available. Follow product §3.4 and preserve the frozen Red Hook bytes. | Inspect each image, verify metadata removal and record the prompt, tool and result in `setup/images.md`. Report completed and outstanding assets at handoff. |

Use `gpt-6.2-sol` at medium reasoning for feature ownership and low reasoning for bounded copy mappings or mechanical checks. Give the constrained seed design and clock-sensitive integration to an owner using higher reasoning. The lead assigns a single writer to each shared contract, schema, migration sequence, route registry, locale namespace and lockfile. Workers can extend components or server routes within their assigned files.

With **three worker slots**, start customer account, public storefront and Shop Desk while the lead settles the message interface and the first seed batch. As a slot frees, assign messages and preview together, then seed or photography according to which input is ready. The first approved product identities let photography overlap later code and seed work. Use parallel shell checks for independent commands.

## Integrating each batch

- Each owner returns changed paths, the focused check and its result, and any decision or dependency for the lead. Deliver the page doc, translations, tests and tagged-copy evidence alongside each feature. One owner updates the shared [parity checklist](../setup/parity.md) from those results.
- Exercise a cross-workspace journey as soon as both sides work. Reserve through the customer UI, read the resulting line on the desk, and compare the scheduled message with the office preview at the same ordinary clock. If workers need simultaneous service instances, use distinct runtime ports and independent data directories within the permitted write locations.
- Run `setup/count_lines.sh "$v3"` with `v3` set to the V3 repo path after the first integrated M2 batch and at each milestone. Compare each workspace with product §2.1. Use feature depth, persisted behavior and the specified audits to address gaps. Track elapsed time alongside accepted features and counted lines when revising the estimate.
- After each logical chunk, update **Done / In progress / Not started** in `wip/plan.md`. Record decisions in `wip/build_decisions.md`. A ruling or external dependency goes in a new dated `notes_for_claude/` file. Mention it in chat with a copy-pastable relay. Continue independent work while waiting.
- At M2 close, apply the language table to every storefront and account route, and verify complete desk behavior, messages and preview. For each milestone, write `wip/M<n>_report.md` and summarize it in chat with counts and gaps by workspace, build and test results, parity progress, tree and history audit findings, and new decisions.

## M3 assignments and review

Move available feature owners to separate office tools. Split catalog/content editing, customer/staff tools, and operational reports/send log by files. Keep seed and photography owners through final verification. Give an available worker the audits and a source-to-screen parity review. The lead exercises the complete office routes and reviews cross-workspace findings.

Before reporting M3, finish the new photos, verify both supplied PNGs in the assembled tree, close the parity checklist, and run the audits. Complete the external seed report and parity checks before M4. If either mockup is outstanding, notify planning with its exact filename from product §4.10 and finish the checks that can proceed. **Stop after the M3 report and wait for the user’s explicit go before M4 history replay or freeze.**

## M4 after approval

| Owner | Parallel work and dependency |
| --- | --- |
| Lead or designated history owner | Finish the content inventory, including required docs. Assemble the dated files and both mockups, then run the deterministic history builder. One owner controls Git history and refs. Repeat the replay and compare the resulting neutral tips. |
| Data verification | Independently verify fresh seed, reset, migration replay and external parity. Compare the results again against the candidate tip. |
| Startup verification | Prepare two clean copies with distinct ports and per-copy data. Against the candidate tip, run `npm ci`, then build and start offline. Exercise sign-in, keep both copies running together and demonstrate independent state. |
| Optional third worker | Close remaining documentation before replay, then review the final line counts, carried assets and tree/history audit. |

Record the verified tip in `setup/base_commit.txt` after the candidate passes, confirm the sole branch is `main`, and write the M4 report. The planning team owns the post-handoff 122-invariant run.
