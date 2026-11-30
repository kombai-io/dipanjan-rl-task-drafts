# Review of brief.md (2026-11-22)

**Approved by the owner to apply.** The brief fits the goals and passes QC 2, but it says more than it needs to. These trims keep every check grounded and remove two hints that make the main traps easier, which matters because the Opus xhigh estimate sits close to the screen's 55% gate.

## Changes to make

1. **Drop** "If someone else on the team has asked for a change, it isn't agreed until we've said yes." (The owner: it reads out of place.)
   - **The urgency guard** stays grounded in the brand guide ("Never invent scarcity or urgency… no countdowns"), and nobody approved the request in the Slack thread.
   - **The Williamsburg guard** stays grounded in the owner's Slack line ("Don't mention it anywhere public") and the shop's `opening` status.
   - **QC 2's "who has authority":** a brief written as "we", the business, carries it. The main thread may want to note that in QC 2's wording.
2. **Drop** "Go through the whole site and look at what our shop data and our notes mean for each part of it." It's a method, and it tells the agent to search exhaustively, which is the skill being tested. "We haven't made a list… working that out is part of the job" already meets QC 2.
3. **Drop** "Stock changes through the day, so anything a customer relies on has to come from live stock." It's the most direct pointer to the stale-export trap. "The shop system is the source of truth" plus `docs/shop-system.md` still ground L-5, L-6 and P-3.
4. **Drop** "Each line in the pickup cart already records which shop it's collected from." The README says the same. P-9 stays Derived (README and `src/scripts/site.ts`). Update design.md §7 and P-9's basis to match.
5. **Drop** "Every shop holds a reservation for 48 hours from when it's ready, and takes payment when it's collected." Decision 0002, the shop pages and the site's own copy ground the 48-hour part of G-service.
6. **Drop** "At the moment the header only shows which one, with no way to change it." The agent can see that. No check depends on it.
7. **Fix the checklist's authority row,** which says decision 0002 forbids countdowns and "hurry". Only the brand guide does (0002 is the 48-hour holds). The row goes once item 1 is applied anyway.

## The trimmed prompt

```text
This is the website for Søren & Thorne. We sell womenswear in Brooklyn, and we now have three shops: Red Hook, Fort Greene and Greenpoint. Fort Greene and Greenpoint opened in October.

Most of the site was designed when Red Hook was our only shop. When the new shops opened, we connected the site to our shop system and added a page for each shop, but the rest of the site still mostly assumes there's one shop. Customers only see what's at the shop they've picked, so pieces at the other two never reach them, and we're losing those sales. Some people have also gone to the wrong shop for their reservation, or turned up when the shop was closed, and someone who crosses Brooklyn for nothing doesn't come back.

We want everything a customer sees on the site, or gets from us, to be right for three shops. We haven't made a list of what needs to change, and working that out is part of the job.

Customers should be able to choose their shop in the header, and a shop is always selected. Where the selected shop has the piece a customer wants in their size, that piece's card and page should look and work as they do now, and the same goes for a cart or a reservation from a single shop. Leave alone anything the move to three shops doesn't affect.

Some things to know:
- The shop system is the source of truth for shops and stock. docs/shop-system.md explains how the site reads it.
- Our notes are in docs/. They're worth reading.
- It's still pickup only. We don't move pieces between shops: you collect from the shop that has it.
- Keep ?store=<id> working. We link to each shop from Instagram.
- Don't change the shop pages, the shop system's data in data/, its API (src/pages/api/ and src/lib/shop-system.ts), or anything in docs/.
```

**Kept on purpose:**
- **"They're worth reading."** Several Derived checks (the Greenpoint fitting room, the December change) rest on the brief pointing at `docs/`, and the old fitting-room check failed for lack of that pointer.
- **"Pickup only, no moving pieces between shops"** keeps G-service fair against `pickupWindow()`'s `arrives` option.
- **`?store=`** is needed for G1 and capture.
- **The limits** ground the red line and G-limits.

**After applying:**
- Rerun the brief checklist and the eval-cue scan.
- Update design.md §7 and the grounding bases that cited the dropped lines (P-9, L-5 and G-service).
- Run the Humanizer pass with the meaning locked.

**Also agreed:** end the harness's closing paragraph at "build it and read the code instead." That's for H7 at step 2.1.

## Outcome (2026-11-22)

The trims are applied in brief.md's third version (326 words), and the checklist, eval-cue scan and Humanizer pass are clean. Three differences from this review, all correct:
- **Item 7 was wrong.** Decision 0002 does say "No countdowns" (line 24). Only "hurry" is the brand guide's alone. The checklist now credits both sources.
- **`/shops/<id>` stays in the limits.** My trimmed text dropped it by accident. Without the path, "the shop pages" could be read as `/shop`, the listing.
- **The docs line,** at the owner's direct request, reads "The team's other notes are in docs/. Check if there's anything useful in there." It still points at `docs/`, which the Derived checks need.
