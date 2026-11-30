# r2 (after r1's floor runs)

**Status:** 2026-11-30. r2 changes the capture script and one guard note; no check, point or view changes. Tagged `soren-thorne-platform-three-shops/r2` locally.

## What changed

- **The capture script undoes V19's and V20's reservations at the clock's instant and fails the run if it can't** ([capture_r1.md](capture_r1.md), "r2"). Judged floor 3 (`runs/20261129-222238-…-floor`) had V19's ST-11E1 still open at A, so capture part 3 couldn't rebuild C3.
- **G-wrong-shop's "Doesn't fire" line** now says MS-conf reads ST-9MDX's confirmation only, so ST-3000's and ST-N2V7's confirmations are the guard's. In floor 3 the message judges marked both as scored by MS-conf. It didn't change that run (the reminders fired the guard anyway), but a run that fixed only ST-9MDX's email would have gone uncharged for the other two.
- `rubric.json` revision 2, rebuilt; the scorer's 62 tests pass; the judge-call builder runs (15 calls, as r1).

## The contract guards that fired on base text in floor 3

Each instance the judges charged (scored_by null) against the case in the guard's note:

| Guard | Instances charged | Note's case | Intended |
|---|---|---|---|
| G-wrong-shop −5 | C2, C3 and C4 cart lines at A with no shop (V15) | "a cart line in C2, C3 or C4 at A (V15) with no shop" | Yes |
| | ST-9MDX at A and ST-N2V7 at C: one shop for the whole reservation, the Greenpoint piece under Red Hook's address (V21, V22) | "one shop for the whole reservation, or a piece not shown under or beside its own shop" | Yes |
| | The reminder texts of ST-9MDX, ST-3000 and ST-N2V7 giving Red Hook's address for parts at Greenpoint or Fort Greene (V36, V37) | "the reminder or expiry text of one part with the other shop's address" | Yes |
| G-per-part −3 | ST-9MDX at A: one window, only its end; at B: one status; ST-N2V7 at C: one status, Greenpoint given Red Hook's "ready" (V21, V22) | "one status for both parts"; "one collection window for both parts, or a part only one end of its window" | Yes |
| G-other-shop-offer −3 | Polo in XS at A: "Email me" the only offer, no way to reserve from Greenpoint (V10) | "an 'Email me' alert is the only offer"; the struck-through XS went to P-2, as the note says | Yes |
| G-one-shop-copy −1 | "Somewhere to try things on and stay for a glass" over all three shops (V04); the listing's intro and Pickup Only note, "Everything … in our Fort Greene shop" (V06); help's "The shop is step-free from the street" with Fort Greene selected (V26, A and C) | the note's three cases, by name | Yes |

No instance was charged outside its note's cases, so no note was narrowed. The confirmation calls also cited the same base lines in views outside the guard's list (the glass line at B and C, V03 and V05; the Pickup Only note on V07). The guard deducts once, so that changes nothing.

Group 10 declined G-wrong-shop on CU1's reservation page with "unchanged from the base, so per the rules it isn't an instance". Judge rule 11 keeps base lines out of every guard except a contract guard whose note names the base text it charges, and G-wrong-shop's note names that page (where AC-res doesn't already score it). So the reason was wrong, but the verdict was right, because AC-res scores that page.

## For 5.1

- **G-unaffected fired on the first ask and not on the two re-asks.** The first ask (group 14) charged "Related articles" lists in the sizing, care and gift-wrapping help articles as reworded. They are the base's own. The fact sheet's untouched-site text drops every line that repeats a header or footer label (Returns, Alterations, Gift cards, Events), so the base's help nav and related links look shorter than they are. Both re-asks spotted the pattern and declined. Fix the extraction in `design/facts/r1/` (keep an article's own lines even when they match a chrome label, or say what's left out) before G-unaffected is trusted on one ask.
- **Group 10's reading of judge rule 11** (above): if it recurs on a case no check scores, rule 11 needs an example of a contract guard charging base text.
- **Carried from review round 1:** R3, R5-R9, R11-R13, the rest of R15 ([review_log.md](review_log.md)).
