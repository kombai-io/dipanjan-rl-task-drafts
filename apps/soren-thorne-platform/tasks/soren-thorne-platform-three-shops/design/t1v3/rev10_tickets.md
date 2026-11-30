# Revision 10: two support tickets for the site base (draft, internal)

**Applied 2026-11-22** by the repo session: `release-2026-11-21` re-pointed to tip `e85b8c9`, before any run used it (base_build_notes.md decisions 13–14). Two deslop changes, shown below as shipped:
- the first customer is "Rosa M.", since Ines Holm runs Greenpoint and signs IH's replies;
- ML's reply has no "!", like the rest of the export's staff replies.

The cue scan, the fact generator (122 invariants, 0 failed), base_text.json and the lint are unchanged.

**For the repo session.** the owner approved adding them (2026-11-22, in the rubric session: "Yes, add them"). The wording is drafted to the repo session's rules; it applies them, deslops and rescans for test cues. This file stays in this project. Only the two tickets and the header's count go into the base.

**File:** `docs/support/tickets-2026-10-11.md` in `1_V2. SørenAndThorne`.

## 1. The edits

**Header:** "37 conversations" becomes "39 conversations".

**Ticket 1,** between Dana W. (31 Oct) and Leah N. (2 Nov):

```markdown
**1 Nov 2026 · Email · Rosa M.**

> reserved the silk slip dress at greenpoint and the check trousers at red hook on thursday night. got the trousers saturday, went to greenpoint today after lunch and they said the dress went back on the rail at 12 and someone bought it. the email said you hold for 48 hours?? i was in brooklyn all day saturday, could have done both then if id known

**IH:** Hi Rosa, I'm so sorry. The 48 hours start from when it's ready, so the dress was held from 12 on Friday until 12 today.

---
```

**Ticket 2,** between Rob K. (4 Nov) and Carmen D. (5 Nov):

```markdown
**4 Nov 2026 · Instagram DM · Farah T.**

> reserved the poplin shirt from red hook bc thats where the site had me. then walked past fort greene on the way to the train and it was right there on the rail in my size. two trains for nothing lol

**ML:** Hi Farah, sorry about the trek. Glad it fits.

---
```

## 2. Checked against the base

- **Days:** 1 November 2026 is a Sunday, so "thursday night" is 29 October.
- **Greenpoint:** reservations are ready the next day from 12 (the October ops note), so the dress was ready Friday 30 October at 12. Decision 0002: a hold lasts 48 hours from when the piece is ready, then it goes back on the rail. So it was held until Sunday 12, as IH says.
- **Red Hook:** reserved after 5pm, so ready on Friday and held into Sunday; collected Saturday.
- **Saturday:** both shops are open (Greenpoint Tuesday–Sunday 12–9; Red Hook Tuesday–Saturday 11–7 and Sunday 12–6, closed Monday), so "could have done both then" is true.
- **Ticket 2:** the site's default shop is Red Hook (`DEFAULT_STORE_ID = 'red-hook'` in `src/scripts/store.ts`), so a first visit lands there.
- **Names:** Rosa M. and Farah T. aren't used elsewhere in the export.
- **Pieces:** Bias-Cut Silk Slip Dress, Check Wool Trousers and Oversized Poplin Shirt are in the catalogue.

## 3. Against the repo session's rules

- **At most two tickets,** with P-5 sharing K-2's: ticket 1 carries both.
- **No mirroring of carts C2–C4:**
  - **Pieces:** none of the carts' (the liner jacket, polo, alpaca, cardigan, coat, jeans) or the seeded reservations' pieces are used.
  - **Shop pairs:** the three carts use all three pairs, so a ticket naming two shops repeats one. Ticket 1's pair, Red Hook and Greenpoint, is C4's, but C4 is about Sunday or Tuesday, a closed Monday and the coat and jeans. Ticket 1 is Thursday to Sunday, with no closed day. Ticket 2's pair, Red Hook and Fort Greene, is C2's, with one piece and no cart.
  - **Days:** neither ticket uses a capture clock's day pattern, Greenpoint's "ready Sunday, closed Monday", or Thanksgiving.
- **Dates and voice:** both are dated within 12 October to 13 November, in the export's short, uneven customer voice. The staff replies explain or sympathise and state no design fix.
- **Placement:** the two are spread among existing days, not appended, and the header count is updated.

## 4. What each grounds (internal; never in the base)

- **Ticket 1:**
  - **K-2:** a customer with pieces at two shops wanted to know they could do both on one day.
  - **P-5:** "held for 48 hours" doesn't tell a customer when they can still collect.
  - It's evidence of the pain, not the fix: no reply suggests telling customers the day or the window.
- **Ticket 2, K-3:** a piece was also at a shop nearer the customer's route, and the trip to the farther shop was wasted.
