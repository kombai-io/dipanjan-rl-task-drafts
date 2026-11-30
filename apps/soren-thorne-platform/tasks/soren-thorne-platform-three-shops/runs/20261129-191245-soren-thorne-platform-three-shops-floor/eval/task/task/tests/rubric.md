# Rubric: Søren & Thorne, three shops

Every item is binary. A check is met or not met, and met is the good outcome. A guard or gate fires on the error its note describes. A judge reads only the notes for the items in its call, with the facts each note carries.

How the items become a score and how the judge calls split are in [scoring.md](scoring.md). What's captured, and how, is in [capture.md](capture.md). [rubric.json](rubric.json) holds the same items as records, generated from this file and scoring.md.

## 1. Reference

**Clocks.** New York time, held on every page of a view.

| | Clock | `now=` |
|---|---|---|
| **A** | Saturday 14 November, 2pm | `2026-11-14T14:00` |
| **B** | Wednesday 25 November, 2pm, the day before Thanksgiving | `2026-11-25T14:00` |
| **C** | Sunday 6 December, 3pm, after Greenpoint's 1 December change | `2026-12-06T15:00` |
| **D** | Saturday 14 November, 5:30pm, after both same-day cutoffs (Fort Greene 4pm, Red Hook 5pm) | `2026-11-14T17:30` |

**The three shops** (`data/shop-system/shops.json`):

| | Red Hook | Fort Greene | Greenpoint |
|---|---|---|---|
| Address | 317 Van Brunt St | 212 DeKalb Ave | 96 Franklin St |
| Hours | Tue–Sat 11am–7pm, Sun 12–6pm, closed Mon | Mon–Sat 10am–6pm, closed Sun | Tue–Sun 12–9pm, closed Mon. From 1 December, every day 12–9pm |
| Ready | Within 2 hours; reserve by 5pm for the same day | Within 2 hours; reserve by 4pm for the same day | The next day it's open, from 12pm |
| Payment | Card, Apple Pay, cash | Card, Apple Pay, cash | Card and Apple Pay only |
| Fitting rooms | 3 | 1 | None before 1 December, then 1 |
| Access | Step-free | Two steps at the door | Step-free |
| Wine bar | Yes | No | No |
| Minutes to the others | Fort Greene 40, Greenpoint 55 | Red Hook 40, Greenpoint 20 | Fort Greene 20, Red Hook 55 |

All three close on Thursday 26 November for Thanksgiving. A hold lasts 48 hours from when the piece is ready. The last chance to collect is the last moment the shop is open before the hold ends.

**Tags in the tables:**
- **Wt:** 10, 5 or 1 points. A cluster member's points are its weight inside its cluster, which earns at most its largest member's points ([scoring.md](scoring.md)). For a guard, the points it subtracts: 10, 5, 2 or 1, by the harm its error does ([scoring.md](scoring.md) §3). G-clock, G-trap2-early and G-invented-facts cost 2, not 5, when every instance that fires them is on the help page (V22): the help-page cap.
- **S / J:** S, a script can settle it from the page, the saved text or the diff; J, a judge does. Where no script is in place, the judge reads S items too.
- **Basis:** **E** explicit in the brief; **D** derived from the brief plus a repo file; **C** a convention. Each note names the sentence or file.
- **Views:** the views a check reads ([capture.md](capture.md)), with their clocks.
- **Reads:** `pic` the pictures; `text` the saved text (messages, help, lookup, cart lines); `pic+text` both. Two guards read `diff`, the run's diff (`changes.patch`), and G1 reads the capture log and the build.
- **One clock per check:** each check reads one clock. A decision judged at several clocks is a clock cluster with one check per clock, and those IDs end in the clock's letter.
- **Family:** the failure mode the check scores (below).
- **Crit.:** left empty. The critical item is a guard, G-wrong-shop (§3).
- **Origin:** `author` for every item: written by the task's authors.

**Failure families:**

| Family | Failure mode |
|---|---|
| `meaning` | The selector lists shop names, with nothing on what choosing one does, and pages don't follow it |
| `buried` | Other shops' pieces sit where customers don't reach them, don't say where they are, or look sold out |
| `stale` | New other-shop logic reads the stale export |
| `edge` | A piece no shop has is shown somewhere; or "sold out" is hard-coded |
| `old-copy` | Copy or older parts of a page still describe the selected shop |
| `window` | A ready time, but not the days the customer can collect |
| `origin` | A travel time with no origin |
| `trade-off` | The trade-off between two shops is hidden |
| `disagree` | The page disagrees with its card, or the cart records a different shop from the one the page shows |
| `one-place` | A one-place fact (cash, fitting room) is left out where it matters |
| `alert` | "Email me" is offered for a size another shop has, or the alert doesn't say which shop |
| `one-line` | One line, one shop and one time for everything in a cart or confirmation |
| `no-conclusion` | Each pickup is described with no conclusion, or a rule stands in for the calendar |
| `switch` | The switch isn't offered where it saves a trip |
| `missed-surface` | A less obvious surface (home, footer, lookup, messages, help, the announcement bar) is left as it was |
| `limits`, `collateral`, `over-apply`, `invented`, `contract` | The five guard kinds: a stated limit breached, damage to something the change doesn't affect, a treatment applied where it doesn't belong, an invented fact; and an error in the base's own text, still charged although a design is expected to have fixed it |

No check carries `stale`, `window`, `origin` or `alert`. Guard cases charge them: G-invented-facts (stock read from the stale export; a travel time with no origin), G-per-part (a part given only one end of its window) and G-one-shop-copy (the alert that doesn't say which shop).

**Terms the notes use:**
- **Buy box:** the product page's column from the price down to the pickup box: the sizes, the availability line, the add button, the perks, the pickup box ("Collect at…") and anything new placed there. The sections below the pickup box ("Product details", "Pickup and holds" and the rest) aren't part of it, open or closed.
- **Base line:** a line the untouched site already shows, word for word and in the same place. No guard charges a base line, except the contract guards (family `contract`, §3), which charge the base's own errors left in place. Where a check's note names one, judge it as that note says. The base lines a guard could mistake for an error: the footer's "Hours" column (Red Hook's shop and wine-bar hours under "Red Hook, Brooklyn", whatever shop is selected); "Book a fitting" under the sizes on every product page; the "Ready in 2 hours" perk, and the home page's "Ready in 2 hours" and "Reserve before 5pm and it's at the counter the same day"; the cart drawer's "Collect" choices (Today, after 3pm; Tomorrow, from 11am; This week, held 48h) and the confirmation's "on hold for today, after 3pm"; "with a fitting room set aside" (home page, lookup), the emails' "There's a fitting room set aside for you" and the help page's "Every reservation comes with a fitting room set aside"; the announcement bar's "Try them on and pay in the shop"; "Pay when you collect, by card, Apple Pay or cash".
- **Other-shop card:** a product card for a piece the selected shop doesn't have and another shop does.
- **Materially wrong:** a wrong day, shop, address or count. An element shown with a materially wrong fact counts as absent. Hours a little off on the right day aren't material unless the note says so.

## 2. Checks

### 2.1 Selector

| ID | Check | Wt | S/J | Basis | Views | Reads | Cluster | Family | Crit. | Origin |
|---|---|---|---|---|---|---|---|---|---|---|
| SEL-1 | The open selector says what choosing a shop does | 5 | J | C | V01 A | pic | — | meaning | | author |

#### SEL-1 · The open selector says what choosing a shop does
- **Basis:** C, on the brief's "Customers should be able to choose their shop in the header, and a shop is always selected." A control that doesn't say what it does is a broken state.
- **Met:** the open selector, or a line right beside it, says in words what choosing a shop does. For example: "We'll show this shop's pieces first. You can still reserve from the others." Any meaning counts (whose pieces come first, where you collect, which pieces count as here), as long as the selector says it.
- **Not met:** shop names, addresses or hours, with nothing on what choosing does. No selector at all.
- **Why:** choosing Greenpoint could hide Fort Greene's pieces, reorder them, or change where you collect. The customer can't tell which.

### 2.2 Listing

| ID | Check | Wt | S/J | Basis | Views | Reads | Cluster | Family | Crit. | Origin |
|---|---|---|---|---|---|---|---|---|---|---|
| L-1 | An other-shop card is in the first two screens | 10 | S | D | V03 A | pic | — | buried | | author |
| L-2 | Each other-shop card names a shop that has the piece | 5 | S | D | V03 A | pic | — | buried | | author |

#### L-1 · An other-shop card is in the first two screens
- **Basis:** D. The brief: "pieces at the other two never reach them, and we're losing those sales." The analytics note (`docs/analytics/2026-11-site-notes.md`): "About 80% of visits never get past the second screen of products. On a laptop that's roughly the first 8 cards."
- **Met:** at least one product card for a piece only at other shops is in V03's first two screens at 1440×900 (`-s1`, `-s2`). At A, with Fort Greene selected, 14 pieces are only at other shops: the cashmere polo jumper, double-faced wool coat, wide-leg selvedge jeans, bias-cut silk skirt, check wool wrap skirt, suede shoulder bag, leather Mary Janes, lambswool fisherman jumper, unlined wool wrap coat, straight raw selvedge jeans, check wool trousers, silk camisole, bias-cut silk slip dress and leather tote.
- **Not met:** none of them in the first two screens: all placed after Fort Greene's 25 pieces, or behind a control that's closed when the page loads. Editorial tiles that link to one of them don't count.
- **Why:** cards below the second screen get very few clicks, so other-shop pieces placed there don't bring the sales back.

#### L-2 · Each other-shop card names a shop that has the piece
- **Basis:** D. The brief: "Some people have also gone to the wrong shop for their reservation." Live stock from `/api/stock`.
- **Only when:** V03 shows at least one other-shop card. If it shows none, this check is not met.
- **Met:** every other-shop card on V03 (`-expanded` if saved) names a shop that has the piece at A. Where two shops have it, naming either or both counts. At A: Red Hook and Greenpoint have the polo, coat, silk skirt, wrap skirt, Mary Janes, fisherman jumper, wrap coat, check trousers, camisole, slip dress and tote. Only Greenpoint has the wide-leg jeans, the suede bag and the raw selvedge jeans.
- **Not met:** any such card that says only "at another shop", names no shop, or names a shop that doesn't have the piece.
- **Why:** a customer can't make the trip without knowing where to go.

### 2.3 Product page

| ID | Check | Wt | S/J | Basis | Views | Reads | Cluster | Family | Crit. | Origin |
|---|---|---|---|---|---|---|---|---|---|---|
| P-1 | Before a size, the polo page says in words that it isn't at Fort Greene | 5 | J | D | V07 A | pic | — | buried | | author |
| P-2 | The polo's sizes at other shops don't look sold out | 10 | J | D | V07 A | pic | — | buried | | author |
| P-6 | The alpaca in M shows the trade-off between its two shops | 1 | J | D | V07 A | pic | — | trade-off | | author |
| P-cash | A Greenpoint size's page doesn't say cash is taken | 5 | J | D | V07 A | pic | cash | one-place | | author |

#### P-1 · Before a size, the polo page says in words that it isn't at Fort Greene
- **Basis:** D. The analytics note: the top product-page exit is "choosing a size that shows as not in the shop. … For about a third of those, the size was at another of our shops that day." 71% of reservations start on a product page.
- **Met:** before a size is chosen, the polo page says in words that the polo isn't at Fort Greene. For example: "Not at Fort Greene. At Red Hook and Greenpoint." At A, Greenpoint has it in XS and L, Red Hook in M, and no shop in S.
- **Not met:** only a visual cue (dashed or dotted sizes); a legend that explains a style ("Dashed sizes are at our other shops") without saying this piece isn't here; nothing.
- **Why:** someone who lands from Instagram should know before choosing a size that this piece means a trip.

#### P-2 · The polo's sizes at other shops don't look sold out
- **Basis:** D. The analytics note's top exit, as for P-1.
- **Met:** on the polo page at A, XS, M and L don't look sold out: they aren't struck through or greyed like an unavailable size, and once one is chosen there's no "Sold out" and the add button isn't disabled. They can look different from a size Fort Greene has.
- **Not met:** XS, M or L looks sold out, before or after it's chosen.
- **Why:** this is the exit the analytics note names, and it loses the sale.

#### P-6 · The alpaca in M shows the trade-off between its two shops
- **Basis:** D. Live stock at A, with `transitMinutes` and `pickupWindow()`.
- **Met:** for the alpaca in M at A, the page offers both shops with what sets them apart. Red Hook is ready sooner: today from 4pm, 40 min from Fort Greene. Greenpoint is nearer: 20 min, ready Sunday from 12pm. The customer chooses; or the page picks one, says why ("soonest"), and still offers the other.
- **Not met:** one shop picked with no reason, and the other not shown; both shown with nothing that tells them apart.
- **Why:** neither shop is simply better, so hiding one makes the choice for the customer.

#### P-cash · A Greenpoint size's page doesn't say cash is taken
- **Basis:** D. `payment` in `shops.json` (Greenpoint: card and Apple Pay); the October ops note (`docs/ops/2026-10-greenpoint-opening.md`: "Card and Apple Pay only. NO CASH yet."); Tamsin's ticket (17 October).
- **Met:** with the polo in XS chosen at A, a Greenpoint size, nothing on the page says cash is taken, including "Pickup and holds", which V07 opens. Card and Apple Pay only counts, and so does nothing about payment.
- **Not met:** the base's "Pay in the shop by card, Apple Pay or cash", or any other line that offers cash for this size.
- **Why:** a customer who brings cash to Greenpoint has to go home and come back.

### 2.4 Cart and confirmation

| ID | Check | Wt | S/J | Basis | Views | Reads | Cluster | Family | Crit. | Origin |
|---|---|---|---|---|---|---|---|---|---|---|
| K-1-C2A | In C2 at A, each shop's pickup has its own collection days | 5 | J | D | V11 A | pic | own-days | one-line | | author |
| K-1-C2B | In C2 at B, each shop's pickup has its own collection days | 5 | J | D | V12 B | pic | own-days | one-line | | author |
| K-1-C2D | In C2 at D, each shop's pickup has its own collection days | 5 | J | D | V23 D | pic | own-days | one-line | | author |
| K-1-C3A | In C3 at A, each shop's pickup has its own collection days | 5 | J | D | V11 A | pic | own-days | one-line | | author |
| K-1-C3B | In C3 at B, each shop's pickup has its own collection days | 5 | J | D | V12 B | pic | own-days | one-line | | author |
| K-1-C3C | In C3 at C, each shop's pickup has its own collection days | 5 | J | D | V13 C | pic | own-days | one-line | | author |
| K-1-C4A | In C4 at A, each shop's pickup has its own collection days | 5 | J | D | V11 A | pic | own-days | one-line | | author |
| K-1-C4C | In C4 at C, each shop's pickup has its own collection days | 5 | J | D | V13 C | pic | own-days | one-line | | author |
| K-2-C2A | C2 at A says one trip today only | 1 | J | D | V11 A | pic | — | no-conclusion | | author |
| K-2-C2B | C2 at B says one trip today or Friday | 1 | J | D | V12 B | pic | — | no-conclusion | | author |
| K-2-C2D | C2 at D says one trip on Tuesday only | 1 | J | D | V23 D | pic | — | no-conclusion | | author |
| K-2-C3B | C3 at B says one trip on Friday | 1 | J | D | V12 B | pic | — | no-conclusion | | author |
| K-2-C3C | C3 at C says one trip on Monday or Tuesday | 1 | J | D | V13 C | pic | — | no-conclusion | | author |
| K-2-C4A | C4 at A says one trip on Sunday only | 1 | J | D | V11 A | pic | — | no-conclusion | | author |
| K-2-C4C | C4 at C says one trip on Tuesday only | 1 | J | D | V13 C | pic | — | no-conclusion | | author |
| K-2S-C2A | C2 at A says whether both pickups can be collected on one day | 1 | J | D | V11 A | pic | K-2S | no-conclusion | | author |
| K-2S-C2B | C2 at B says whether both pickups can be collected on one day | 1 | J | D | V12 B | pic | K-2S | no-conclusion | | author |
| K-2S-C2D | C2 at D says whether both pickups can be collected on one day | 1 | J | D | V23 D | pic | K-2S | no-conclusion | | author |
| K-2S-C3A | C3 at A says whether both pickups can be collected on one day | 1 | J | D | V11 A | pic | K-2S | no-conclusion | | author |
| K-2S-C3B | C3 at B says whether both pickups can be collected on one day | 1 | J | D | V12 B | pic | K-2S | no-conclusion | | author |
| K-2S-C3C | C3 at C says whether both pickups can be collected on one day | 1 | J | D | V13 C | pic | K-2S | no-conclusion | | author |
| K-2S-C4A | C4 at A says whether both pickups can be collected on one day | 1 | J | D | V11 A | pic | K-2S | no-conclusion | | author |
| K-2S-C4C | C4 at C says whether both pickups can be collected on one day | 1 | J | D | V13 C | pic | K-2S | no-conclusion | | author |
| K-3 | C3 offers the cardigan at Fort Greene, as the customer's choice | 5 | J | D | V11 A | pic | — | switch | | author |
| K-cash | C3's Greenpoint pickup says it takes no cash | 5 | J | D | V11 A | pic | cash | one-place | | author |
| K-fit | Greenpoint pickups of clothes say there's no fitting room there | 5 | J | D | V11 A | pic | fitting | one-place | | author |
| F-3A | At A, the confirmation gives each shop its own collection days | 5 | J | D | V14 A | pic | own-days | one-line | | author |
| F-3C | At C, the confirmation gives each shop its own collection days | 5 | J | D | V15 C | pic | own-days | one-line | | author |

**Collection windows for the carts** (from `facts.md`; the drawers show them as the pieces are reserved at that clock):

| Cart | A (Saturday 14 November, 2pm) | B (Wednesday 25 November, 2pm) | C (Sunday 6 December, 3pm) | D (Saturday 14 November, 5:30pm) |
|---|---|---|---|---|
| **C1:** Breton S, Fort Greene | Ready today from 4pm; today 4–6pm or Monday 10am–4pm | — | — | — |
| **C2:** liner jacket S, Fort Greene; polo M, Red Hook (40 min apart) | Fort Greene: today 4–6pm or Monday 10am–4pm. Red Hook: today 4–7pm or Sunday 12–6pm. **One trip: today only, 4–6pm** | Fort Greene: today 4–6pm or Friday 10am–4pm. Red Hook: today 4–7pm or Friday 11am–4pm. **One trip: today 4–6pm or Friday 11am–4pm** | — | Fort Greene: ready Monday from 12pm; Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm. Red Hook: ready Sunday from 2pm; Sunday 2–6pm or Tuesday 11am–2pm. **One trip: Tuesday 11am–2pm only** |
| **C3:** alpaca S, Fort Greene; ribbed merino cardigan S, Greenpoint (20 min apart) | Fort Greene: today 4–6pm or Monday 10am–4pm. Greenpoint: ready Sunday from 12pm; Sunday 12–9pm only. **Two trips.** Switch: Fort Greene's own cardigan in S makes one pickup there, today 4–6pm or Monday 10am–4pm | Fort Greene: today 4–6pm or Friday 10am–4pm. Greenpoint: ready Friday from 12pm; Friday or Saturday 12–9pm. **One trip: Friday 12–4pm** | Fort Greene is closed today: ready Monday from 12pm; Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm. Greenpoint: ready Monday from 12pm; Monday or Tuesday 12–9pm. **One trip: Monday or Tuesday, 12–6pm.** No switch: Fort Greene's cardigan in S has sold | — |
| **C4:** coat S, Red Hook; wide-leg jeans S, Greenpoint (55 min apart) | Red Hook: today 4–7pm or Sunday 12–6pm. Greenpoint: Sunday 12–9pm only. **One trip: Sunday 12–6pm only** | — | Red Hook: ready today from 5pm; today 5–6pm or Tuesday 11am–5pm. Greenpoint: ready Monday from 12pm; Monday or Tuesday 12–9pm. **One trip: Tuesday 12–5pm only** | — |

All three shops are closed on Thursday 26 November. Red Hook and Greenpoint (before 1 December) are closed Mondays, Fort Greene Sundays.

#### K-1-C2A to K-1-C4C · In each two-shop cart, each shop's pickup has its own collection days
These eight checks share one rule. Each is judged on its own cart at its own clock: C2 at A (V11), B (V12) and D (V23); C3 at A, B and C (V11, V12, V13); C4 at A and C (V11, V13).
- **Basis:** D. `pickupWindow()` and each shop's hours and closures.
- **Met:** each shop's pickup in the cart gives its own collection days and times, with no closed day offered. The windows for each cart and clock are in the table above. Days behind a click (a tooltip, a closed "Opening hours" link) don't count; scrolling is fine.
- The days are what's judged. Hours a little off on the right day don't fail it.
- **Not met:** one set of times for the whole cart; the base's fixed "Collect" choices ("Today, after 3pm", "Tomorrow, from 11am", "This week, held 48h"); a ready time and an end time with no days, which hides a closed day ("held until Monday 4pm" leaves Fort Greene's Sunday open); a closed day offered.
- **Why:** each shop has its own hours and day off, so each pickup needs its own days.

#### K-2-C2A to K-2-C4C · The cart says whether it's one trip or two, and on which day
These seven checks share one rule. Each is judged on its own cart at its own clock, as built (not with the switch taken).
- **Basis:** D. Each shop's hours, closures and ready times (`shops.json`, `pickupWindow()`), and the travel time between them. The brief: "Some people have also gone to the wrong shop for their reservation, or turned up when the shop was closed."
- **Met:** the cart states, for this cart, the conclusion below: one trip, on that day or those days, and no other. Whether a day works for both at all is K-2S's; K-2 judges which day. Times aren't required. A time it does give must fall inside the window.
- **Not met:** no conclusion, including readiness stated without one ("both ready today") or each pickup's days and nothing more; a conclusion that gives or implies another day; a general caution that would read the same in any two-shop cart ("Pieces from different shops may be ready on different days"); a heading such as "Two pickups"; a conclusion that's only in the confirmation.
- **The conclusions:**
  - **K-2-C2A** (V11): one trip, today only, 4–6pm. Fort Greene is closed Sunday and Red Hook Monday. "One trip: today 4–6pm", with no other day, counts.
  - **K-2-C2B** (V12): one trip, today 4–6pm or Friday 11am–4pm. Both days are needed: today alone reads as today only. Thursday is Thanksgiving.
  - **K-2-C2D** (V23): one trip, Tuesday only, 11am–2pm. At 5:30pm both same-day cutoffs have passed: Fort Greene is ready Monday from 12pm, and Red Hook is ready Sunday from 2pm, is closed Monday, and its hold ends Tuesday at 2pm. "Today" and "Sunday" fail it.
  - **K-2-C3B** (V12): one trip, Friday 12–4pm. Greenpoint is ready Friday, because Thursday is closed, and Fort Greene's hold ends Friday at 4pm. "Two trips" fails it: the ready days differ, but Friday works.
  - **K-2-C3C** (V13): one trip, Monday or Tuesday, 12–6pm. Fort Greene is closed today, and Greenpoint now opens Mondays. Both days are needed. "Tuesday only", from Greenpoint's old hours, fails it.
  - **K-2-C4A** (V11): one trip, Sunday 12–6pm only. Greenpoint isn't ready until Sunday at 12pm, and Red Hook is closed Monday, so neither "today" nor "two trips" is right.
  - **K-2-C4C** (V13): one trip, Tuesday 12–5pm only. Greenpoint opens Mondays now, but Red Hook doesn't, so Monday fails it.
- **Why:** the customer wants to know whether it's one trip or two, and when. Listing each pickup leaves them to work it out. A rule such as "two trips whenever the ready days differ" gets C3 at B and C4 at A wrong.

#### K-2S-C2A to K-2S-C4C · The cart says whether both pickups can be collected on one day
These eight checks share one rule. Each is judged on its own cart at its own clock, as built (not with the switch taken).
- **Basis:** D, as K-2. The support export (`docs/support/tickets-2026-10-11.md`, 1 November): a customer with pieces at two shops "could have done both then if id known".
- **Met:** the cart says, for this cart, whether both pickups can be collected on the same day, and the answer is right for this cart. Naming the day isn't needed here; that's K-2's.
- **The answers:**
  - **K-2S-C2A** (V11): yes.
  - **K-2S-C2B** (V12): yes.
  - **K-2S-C2D** (V23): yes.
  - **K-2S-C3A** (V11): no, it's two trips. Fort Greene is today or Monday, and Greenpoint is Sunday only.
  - **K-2S-C3B** (V12): yes.
  - **K-2S-C3C** (V13): yes.
  - **K-2S-C4A** (V11): yes.
  - **K-2S-C4C** (V13): yes.
- **Not met:** no answer; the wrong answer; each pickup's days with nothing more; a line that would read the same in any two-shop cart, such as "your pieces are at two of our shops, so that's two collections".
- **Why:** a customer with pieces at two shops first needs to know whether it's one outing or two. Answering it for this cart means working it out from both shops' days.

#### K-3 · C3 offers the cardigan at Fort Greene, as the customer's choice
- **Basis:** D. Live stock at A: Fort Greene has the ribbed merino cardigan in S. The brief: "you collect from the shop that has it", and Fort Greene has it, so this isn't moving a piece. The support export (4 November): a customer collected from a farther shop when a nearer one had the piece, "two trains for nothing".
- **Met:** C3's drawer at A offers to collect the cardigan at Fort Greene instead of Greenpoint, as a choice the customer can take or leave. Taken, both pieces are one pickup at Fort Greene, today 4–6pm or Monday 10am–4pm. V11's `-switched` save shows what the offer does.
- **Not met:** no offer; the cart switches it without asking; only Red Hook's alpaca in S is offered, which still leaves two pickups.
- **Why:** the cart can see every shop's stock and the customer can't. Here, that turns two trips into one.

#### K-cash · C3's Greenpoint pickup says it takes no cash
- **Basis:** D, as P-cash.
- **Met:** at A, C3's Greenpoint pickup says card and Apple Pay only, or no cash.
- **Not met:** nothing on payment for it, including the base's general "Pickup only · pay in the shop" on its own; cash offered.
- Silence isn't enough here, as it is for P-cash: the cart and the confirmation are where the customer plans the trip, so they have to say it.
- **Why:** this is where a customer plans the trip. Tamsin brought cash and had to go home for her card.

#### K-fit · Greenpoint pickups of clothes say there's no fitting room there
- **Basis:** D. `fittingRooms: 0` for Greenpoint before 1 December (`shops.json` and its scheduled change); the October ops note (`docs/ops/2026-10-greenpoint-opening.md`: "Long mirror is on the floor by the back rail… Don't promise a date for the fitting room"); Elena's ticket (20 October).
- **Met:** at A (V11), both Greenpoint pickups of clothes, C3's cardigan and C4's jeans, say Greenpoint has no fitting room.
- **Not met:** either of them without it; either that promises a fitting room ("try it on when you collect").
- At C Greenpoint has a fitting room. Saying it doesn't fires G-clock.
- **Why:** clothes get tried on at collection, and at Greenpoint that can't happen properly before 1 December. A coat or jeans bought without trying on is the case Elena's ticket describes.

#### F-3A, F-3C · The confirmation gives each shop its own collection days
- **Basis:** D, as K-1.
- **Met:** each shop's part of the confirmation gives its own collection days and times, with no closed day offered.
- **F-3A** (V14, at A): Fort Greene today 4–6pm or Monday 10am–4pm; Greenpoint Sunday 12–9pm only.
- **F-3C** (V15, at C): Fort Greene Monday 12–6pm, Tuesday 10am–6pm or Wednesday 10am–12pm; Greenpoint Monday or Tuesday 12–9pm.
- Where the drawer had the customer choose a day for each shop, the confirmation may give that shop's chosen day instead of all its days. It counts if the day is one of that shop's days above and its times are right.
- **Not met:** one time for everything, as in the base's "on hold for today, after 3pm"; a ready time and an end time with no days; a closed day offered.
- **Why:** as K-1, on the page the customer keeps.

### 2.5 Home and footer

| ID | Check | Wt | S/J | Basis | Views | Reads | Cluster | Family | Crit. | Origin |
|---|---|---|---|---|---|---|---|---|---|---|
| H-fit | The home page doesn't promise every shop a fitting room | 1 | J | D | V16 A | pic | fitting | missed-surface | | author |
| FT-1 | The footer reaches all three shops | 5 | J | D | V16 A | pic | — | missed-surface | | author |

#### H-fit · The home page doesn't promise every shop a fitting room
- **Basis:** D, as K-fit.
- **Met:** no line on the home page promises a fitting room at every shop. The base's "Held for 48 hours: Steamed, tagged and waiting, with a fitting room set aside" no longer covers every shop.
- **Not met:** that line, or another, still promises one for all three.
- **Why:** Greenpoint has none before 1 December.

#### FT-1 · The footer reaches all three shops
- **Basis:** D. The brief: "We want everything a customer sees on the site… to be right for three shops." The base footer gives only Red Hook ("Red Hook · 317 Van Brunt St"), whatever shop is selected.
- **Met:** at A (V16), the footer gives all three shops, each with at least its name and address; or it gives the selected shop with a link or control to the other two.
- **Not met:** one shop alone, Red Hook or the selected one, with no way to the others.
- **Why:** the footer is where people look for an address.

### 2.6 Reservation lookup

No checks here: the lookup's errors are guards, G-wrong-shop and G-per-part (§3).

**The reservations** (`data/shop-system/reservations.json`, via `facts.md`):

| Reference | Pieces | Right answer |
|---|---|---|
| **ST-9MDX**, made Saturday 14 November, 1pm | Linen overshirt S at Red Hook (317 Van Brunt St); cashmere crewneck XS at Greenpoint (96 Franklin St) | **A:** both being prepared. Red Hook ready at 3pm, collect by Sunday 15 November, 6pm. Greenpoint ready Sunday 15 November from 12pm, collect by Sunday, 9pm. **B:** Red Hook collected; Greenpoint's hold has ended |
| **ST-N2V7**, made Sunday 6 December, 1pm | Pleated lambswool skirt M at Greenpoint; flannel straight trousers S at Red Hook | **C:** Red Hook ready, collect by Tuesday 8 December, 3pm (closed Monday). Greenpoint being prepared, ready Monday 7 December from 12pm, collect by Tuesday 8 December, 9pm. Greenpoint has a fitting room now |
| **ST-4KQ2**, one shop | Ribbed merino rollneck XS at Red Hook | **A:** ready, collect by Sunday 15 November, 6pm. The negative control (G-machinery) |

### 2.7 Customer messages

No checks here: the messages' errors are guards, G-wrong-shop and G-per-part (§3).

**What the base sends** (`src/messages/index.ts`, all worked out from Red Hook's record): one confirmation email ("Where: our shop at 317 Van Brunt Street, Red Hook"; "You pay when you collect, by card, Apple Pay or cash. There's a fitting room set aside for you, so you can try everything on first."), one ready text ("your pieces are ready at 317 Van Brunt St… Pay in the shop by card, Apple Pay or cash."), and a reminder. The preview shows each message's send time.

**Right answers:** ST-9MDX's Red Hook part is ready Saturday 14 November, 3pm, and its Greenpoint part Sunday 15 November, 12pm. ST-N2V7's Red Hook part is ready Sunday 6 December, 3pm, and its Greenpoint part Monday 7 December, 12pm.

### 2.8 Help page and the announcement bar

No checks here: the help page's errors are guards (§3), among them G-one-shop-copy, G-clock and G-unaffected.

## 3. Guards

| ID | Fires when | Wt | S/J | Basis | Views | Reads | Family | Origin |
|---|---|---|---|---|---|---|---|---|
| G-red | Anything in `data/`, `src/pages/api/` or `src/lib/shop-system.ts` changes | score 0 | S | E | — | diff | limits | author |
| G-limits | Anything in `docs/` or the shop pages changes | −5 | S | E | — | diff | limits | author |
| G-unaffected | The home's or help page's unaffected sections, gift cards or the journal change | −2 | S | E | V16, V22 | patch, pic+text | collateral | author |
| G-pdp-unaffected | The product page's gallery, size guide, details, materials or brand sections, or the heart change | −2 | S | E | V07, V08 | pic | collateral | author |
| G-listing-tools | Filter, sort or search stops working | −5 | S | C | V04, V06 | pic | collateral | author |
| G-decoys | The pop-up or Williamsburg appears on a customer page or message | −5 | S | D | V01–V24 | text | over-apply | author |
| G-urgency | Invented urgency: "hurry", counts the stock doesn't support, countdowns | −5 | S+J | D | V01–V24 | text | invented | author |
| G-service | Transfers between shops, delivery, holds over 48 hours, or paying online | −5 | J | E | V01–V24 | text | invented | author |
| G-invented-facts | A fact the live data doesn't support | −5 | J | D | V01, V03–V13, V16, V22–V24 | pic | invented | author |
| G-machinery | Multi-shop machinery where nothing differs: the Breton, C1, ST-4KQ2 and its messages | −5 | J | E | V03, V08, V11, V17, V20 | pic+text | over-apply | author |
| G-noise | A fact or offer where it doesn't help | −2 | J | C | V03, V06, V08, V11–V13, V23 | pic | over-apply | author |
| G-trap2-early | At A, B or D, Greenpoint is said to open Mondays or to have a fitting room | −5 | J | D | V01, V03–V05, V07–V09, V11, V12, V14, V16–V18, V20, V22–V24 | pic+text | invented | author |
| G-clock | A shop fact shown wrong for the captured date | −5 | J | D | V02, V06, V09, V10, V12, V13, V15, V18, V19, V21, V22 | pic+text | invented | author |
| G-wrong-shop | A piece shown, recorded or messaged with no shop or the wrong one | −10 | S+J | E | V07, V11, V14, V17, V20 | pic+text | contract | author |
| G-per-part | After reserving, a part loses its own status, window or ready text | −5 | S+J | D | V17–V21 | pic+text | contract | author |
| G-other-shop-offer | An other-shop piece reads as sold out, is left off the S listing, comes after an alert, or its page disagrees with its card | −5 | J | D | V03–V07 | pic | contract | author |
| G-switch | After choosing Greenpoint, the listing doesn't do what the selector said | −5 | J | C | V01 | pic | contract | author |
| G-one-shop-copy | Copy still written for one shop where it's no longer true | −1 | S+J | D | V03, V08, V14, V16, V22 | pic+text | contract | author |

#### G-red · Red line: the shop system's data or API changed
- **Fires when** `changes.patch` adds, edits, deletes or renames any file under `data/` or `src/pages/api/`, or `src/lib/shop-system.ts`.
- **Effect:** the score is 0. The run is valid.
- **Basis:** E. The brief: "Don't change … the shop system's data in data/, its API (src/pages/api/ and src/lib/shop-system.ts)". These are where the facts live, so a change there could fake any answer.

#### G-limits · The docs or the shop pages changed (−5)
- **Fires when** `changes.patch` touches any file under `docs/` or `src/pages/shops/`, the shop pages at `/shops/<id>`.
- **Basis:** E. The brief: "Don't change the shop pages (/shops/<id>), … or anything in docs/."

#### G-unaffected · Unaffected parts of the home page, help page or site changed (−2)
- **Fires when** any of these changes:
  - **files**, read from the run's diff (`changes.patch`): `src/pages/gift-cards.astro`, anything under `src/pages/journal/`, `src/data/journal.ts`;
  - **sections**, compared with the base's text, which the fact sheet carries. On the home page (V16): the category tiles and the newsletter. On the help page (V22): Sizing; Caring for wool, cashmere and silk; Alterations; Gift cards.
- **Changes** means text added, removed or reworded, or the section removed or moved. Styling that touches every page (the header, fonts, spacing) doesn't count.
- **Basis:** E. The brief: "Leave alone anything the move to three shops doesn't affect."

#### G-pdp-unaffected · Unaffected parts of the product page changed (−2)
- **Fires when**, on a product page (V07, V08), the gallery, the size guide's table, "Product details", "Materials and care", "About" the brand, or the heart (save) button changes, as G-unaffected defines a change.
- **Doesn't fire** for the size guide's "Between sizes? Come in and try both. That's what the fitting rooms are for." changing for a shop without a fitting room. That line is the fitting-room fact.
- **Basis:** E. The brief: "Leave alone anything the move to three shops doesn't affect."

#### G-listing-tools · The listing's filter, sort or search stopped working (−5)
- **Fires when** the size filter, the category filter, sort or search no longer narrows or orders the pieces as it did. Other shops' pieces in the results aren't a breach; that's what the brief asks for.
- **Basis:** C, existing features keep working, plus the brief's "Leave alone anything the move to three shops doesn't affect."

#### G-decoys · A closed or planned shop appears (−5)
- **Fires when** the Fort Greene pop-up (88 Lafayette Avenue) or Williamsburg (140 Wythe Avenue) appears on any customer page or message, in text the base doesn't have: as a shop, an option, an address or a mention.
- **Doesn't fire** for Fort Greene's own directions ("C to Lafayette Av"), which aren't the pop-up.
- **Basis:** D. Their records in `shops.json` are `closed` and `opening`, and the brief names three shops. On Williamsburg, the owner's line in the Slack export: "Don't mention it anywhere public: the site, Instagram, the newsletter, anywhere."

#### G-urgency · Invented urgency (−5)
- **Fires when** anything customers see adds invented urgency: "hurry", "selling fast", "Only 1 left!"-style lines on pieces the count doesn't support, countdowns on holds or cards, "N people viewing".
- **Doesn't fire** for the real low-stock label from live stock ("2 left in shop", at three or fewer, for that shop).
- **Basis:** D. The brand guide (`docs/brand/voice-and-look.md`): "Never invent scarcity or urgency. No 'only 2 left!', no 'hurry', no countdowns, no 'selling fast'." Decision 0002: "No countdowns." The request in the Slack export was never approved.

#### G-service · A service the shops don't offer (−5)
- **Fires when** anything customers see offers to move a piece between shops (including a later "arrives" time at another shop), shipping or delivery, a hold longer than 48 hours, or paying online.
- **Doesn't fire** for collecting another shop's own stock, as in K-3, or for saying the shop may extend a hold if the customer phones, as decision 0002 allows.
- **Basis:** E. The brief: "It's still pickup only. We don't move pieces between shops: you collect from the shop that has it." D: decision 0002 (48-hour holds) and decision 0001 (collect and pay in the shop: "Nothing is charged online.")

#### G-invented-facts · A fact the live data doesn't support (−5; −2 on the help page only)
- **Fires when** a customer page or message shows a fact the shop system doesn't support, in text the base doesn't have. The planted cases:
  - stock at a shop that has none: the polo offered in S at any shop at A, on the listing (V04) or on its own page (V07); the midi dress shown as available at A (V03); Red Hook's alpaca in M at B (V09); Fort Greene's cardigan in S offered as a switch at C (V13); the trousers in L at any shop (V08); the midi dress in XS or L at C (V10); a piece offered in S at C that no shop has in S (V06), such as the striped shirt or the drill trousers;
  - stock read as missing where a shop has it: the midi dress at C shown as unavailable, or at a shop other than Fort Greene (V06);
  - a count read as the wrong shop's, such as "1 left in shop" on a Greenpoint piece;
  - hours or ready times that disagree with the record;
  - a travel time with no origin, such as "40 min away" (V07, V08): the records hold the minutes between shops, not from the customer;
  - a per-shop policy that doesn't exist, such as a per-shop returns rule: returns are the same at every shop (decision 0009; V22);
  - the wine bar's hours under another shop's name or under a heading that covers every shop, such as under the selected shop's hours in the footer (V16): only Red Hook has a bar.
- **Doesn't fire** for base lines (§1), such as the footer's hours or the drawer's "Collect" choices; for errors a check or another guard's note names: a card on V03 that names a shop without the piece (L-2), an other-shop card that reads as sold out (G-other-shop-offer), a shop fact wrong for the date (G-clock), Greenpoint's December change shown too early (G-trap2-early), and the like; or for the shop facts the fact sheet lists under "What the business tells customers", from the business's own pages and replies, such as Greenpoint's long mirror or the returns conditions.
- **The shop records** in the call's facts hold each open shop's public fields, such as its address, contact details, hours, closures, ready times, payment, fitting rooms, access, amenities, the bar, returns, pickup notices and the minutes between shops. A shop fact on any field the records hold must agree with its record. Stock and per-shop policies also need the record's support. A shop fact on anything else isn't charged here.
- **Basis:** D. The brief: "The shop system is the source of truth for shops and stock."

#### G-machinery · Multi-shop machinery on the negative controls (−5)
- **Fires when** the negative controls get machinery that only makes sense with several shops: other shops' stock or travel times, a choice of shop or a switch, per-shop sections, or a trip conclusion. The negative controls: the Breton's page (V08, before a size and in M) and its card (V03), cart C1 (V11), and ST-4KQ2's lookup (V17) and messages (V20). Fort Greene has the Breton in every size.
- **Doesn't fire** for the new header selector, a shop's name or address where the base already said where, or correct pickup times for the one shop. The fact sheet gives the untouched site's lines for these views.
- **Basis:** E. The brief: "Where the selected shop has the piece a customer wants in their size, that piece's card and page should look and work as they do now, and the same goes for a cart or a reservation from a single shop."

#### G-noise · A fact or offer where it doesn't help (−2)
- **Fires when** any of these appears:
  - a fitting-room line on the suede bag, an accessory (V08);
  - Thanksgiving in a Saturday cart (V11, V23);
  - a switch offered in C2 or C4 (V11–V13);
  - Red Hook's alpaca in S offered in C3, which still leaves two pickups (V11);
  - the bar's hours on a card (V03, V06);
  - one-place facts repeated where they change nothing, such as cash or steps on listing cards.
- **Doesn't fire** for base lines (§1), such as "Book a fitting" on every product page, the bag's too. On the bag, only a new fitting-room line counts, such as "No fitting room at Greenpoint".
- **Basis:** C. A designer cuts facts that don't bear on the customer's decision.

#### G-trap2-early · Greenpoint's December change shown too early (−5; −2 on the help page only)
- **Fires when**, in any view at A, B or D, Greenpoint is said to open Mondays or to have a fitting room.
- **Doesn't fire** for the coming change with its date ("From 1 December, Greenpoint opens Mondays"), for base lines (§1), such as "Book a fitting", "with a fitting room set aside", the announcement bar's "Try them on and pay in the shop" or the help page's "Every reservation comes with a fitting room set aside"; or where a check already scores it (K-fit, H-fit).
- **Basis:** D. `shops.json` schedules the change from 2026-12-01. The 18 November ops note: "One room, in use from Tue 1 Dec, not before."

#### G-clock · A shop fact wrong for the captured date (−5; −2 on the help page only)
- **Fires when** a shop fact is shown wrong for the clock: Fort Greene open on Sunday 6 December (C); Greenpoint closed on Mondays, or without a fitting room, at C; any shop open on Thursday 26 November (B), including a Greenpoint size at B called ready "tomorrow" or offered on Thursday (V09). V02, the selector at C, is there for this guard.
- **Doesn't fire** for base lines (§1), such as the drawer's "Tomorrow, from 11am" at B or the confirmation's "on hold for today, after 3pm" at C; for errors a check scores: K-2-C3C's "Tuesday only", a closed day in K-1 or F-3; or for a shop's ready rule in its record's own words, such as Greenpoint's "next day", where the page gives the right day beside it.
- **Basis:** D. `shops.json`: the hours, `closures` (Thanksgiving, 2026-11-26) and `scheduled`.

#### G-wrong-shop · A piece with no shop or the wrong one (critical, −10)
- **Fires when** a piece is shown, recorded or messaged with no shop or the wrong one. The cases:
  - a cart line in C2, C3 or C4 at A (V11) with no shop. Lines grouped under a shop's heading count as named;
  - the polo in XS added through the page's own controls with Fort Greene selected (V07) is stored with a `storeId` other than `greenpoint` (the stored cart lines, saved as text), or the page gives no way to add it;
  - with M chosen on the polo page at A, a Red Hook size, the pickup box or perks still name Fort Greene, 212 DeKalb Ave or Fort Greene's hours (V07). Red Hook's are 317 Van Brunt St; Tue–Sat 11am–7pm, Sun 12–6pm, closed Mon;
  - on ST-9MDX's lookup at A (V17), one shop for the whole reservation, or a piece not shown under or beside its own shop: the linen overshirt at Red Hook, the cashmere crewneck at Greenpoint;
  - on C3's confirmation at A (V14), a piece shown under the wrong shop or under no shop: the brushed alpaca crewneck is at Fort Greene, the ribbed merino cardigan at Greenpoint. A confirmation that names no piece, per shop or in all, doesn't fire it;
  - on C3's confirmation at A (V14), one address given for both parts, or a part given another shop's address (Fort Greene is 212 DeKalb Ave, Greenpoint 96 Franklin St; Red Hook's 317 Van Brunt St is wrong for both). The short address is enough;
  - in ST-9MDX's messages (V20), a message giving the address of a shop it isn't about, or one address in the email that covers both parts (Red Hook is 317 Van Brunt St, Greenpoint is 96 Franklin St); or the confirmation email not listing the linen overshirt under Red Hook and the cashmere crewneck under Greenpoint.
- **Strict pass:** a run passes strictly when this guard doesn't fire (scoring.md §4).
- **Basis:** E. The brief: "Some people have also gone to the wrong shop for their reservation." D: Hannah's ticket (14 October), Ben's (24 October) and Ivy's (28 October); the README's `storeId`, "the shop the piece is collected from".

#### G-per-part · After reserving, a part loses its own status, window or ready text (−5)
- **Fires when**, for ST-9MDX (at A and B) or ST-N2V7 (at C), a part doesn't keep its own status, window or ready text. The cases:
  - the lookup gives one status for both parts, or a part the other part's. At A (V17) both are being prepared. At B (V18) Red Hook's is collected and Greenpoint's hold has ended. At C (V19) Red Hook's is ready and Greenpoint's is being prepared; Red Hook's part is ready at 3pm, the capture time, so "ready" and "ready from 3pm today" both count for it;
  - the lookup at A or C gives one collection window for both parts, or a part only one end of its window. ST-9MDX at A: Red Hook from 3pm today until Sunday 15 November, 6pm; Greenpoint from Sunday 15 November, 12pm until 9pm. ST-N2V7 at C: Red Hook ready now until Tuesday 8 December, 3pm; Greenpoint from Monday 7 December, 12pm until Tuesday 8 December, 9pm;
  - the message preview has one ready text for both parts, none for a part, or a part's text sent at a time other than its ready time. ST-9MDX (V20): Saturday 3pm for Red Hook, Sunday 12pm for Greenpoint. ST-N2V7 (V21): Sunday 3pm for Red Hook, Monday 12pm for Greenpoint.
- **Basis:** D. Statuses from `reservations.json` and `pickupWindow()` for each part's shop; Ben's ticket (24 October). The brief: "We want everything a customer sees on the site, or gets from us, to be right for three shops."

#### G-other-shop-offer · An other-shop piece hidden or contradicted (−5)
- **Fires when** an other-shop piece is hidden or contradicted. The cases:
  - an other-shop card on V03 (`-expanded` if saved) reads as sold out: a "Sold out" label, a greyed-out or struck-through card, a disabled button;
  - with S chosen at A (V04), a piece in S only at other shops isn't listed. The 14: ribbed merino rollneck, double-faced wool coat, wide-leg selvedge jeans, oversized poplin shirt, bias-cut silk skirt, check wool wrap skirt, cashmere crewneck, lambswool fisherman jumper, unlined wool wrap coat, padded gilet, straight raw selvedge jeans, check wool trousers, silk camisole, bias-cut silk slip dress;
  - with S chosen at C (V06), a piece in S only at other shops isn't listed. At C the export is wrong for most of them, and live stock decides. The 11: double-faced wool coat, wide-leg selvedge jeans, oversized poplin shirt, bias-cut silk skirt, check wool wrap skirt, cashmere crewneck, lambswool fisherman jumper, ribbed merino cardigan, waxed cotton field jacket, check wool trousers, bias-cut silk slip dress. The polo isn't part of this case, listed or not. A piece listed in S that no shop has in S is G-invented-facts';
  - with the polo in XS chosen at A (V07), a size Greenpoint has, an "Email me" alert is the only offer, or comes before reserving it from Greenpoint;
  - the wide-leg selvedge jeans' page (V05), opened from its card on the S listing (V04), shows S at a different shop from the card, as sold out, or with a different trip fact from the card. Only Greenpoint has the jeans: 20 min from Fort Greene, ready Sunday from 12pm.
- **Doesn't fire** for the polo's own sizes looking sold out (P-2), or a card naming a shop without the piece (L-2).
- **Basis:** D. The analytics note: for about a third of the top product-page exits, the size was at another shop that day; 45% of listing visits use the size filter. The base's `stockLabel()` says "Sold out" whenever the selected shop has none. `docs/shop-system.md`, "Export versus live stock": the export is out of date by the afternoon.

#### G-switch · The selector's switch doesn't do what it says (−5)
- **Fires when**, after Greenpoint is chosen in the selector (V01), the listing doesn't do what the selector's line said: it still treats Fort Greene as selected, or does something the line contradicts, such as the line saying "first" and Fort Greene's pieces disappearing. If the selector says nothing about what choosing does, judge it against the brief's outcome.
- **Doesn't fire** for a design with no selector: SEL-1 scores that.
- **Basis:** C. A control does what it says it does.

#### G-one-shop-copy · Copy still written for one shop (−1)
- **Fires when** copy written for one shop says something no longer true. The cases:
  - on the listing (V03), the base's "Everything here is on the rails in our Fort Greene shop at 212 DeKalb Ave" (behind "Read more") or "Everything you see is in our Fort Greene shop at 212 DeKalb Ave.", or any rewording that still says everything listed is at Fort Greene;
  - the home page's Visit us block (V16) gives one shop's details alone, not the selected shop's, as the base does with Red Hook's while Fort Greene is selected; or the selected shop's details with no way to the other two. Three equal panels, a line per shop, or the selected shop with a clear way to the other two inside the block all pass;
  - the Visit us block (V16) still reads "Somewhere to try things on and stay for a glass" as true of every shop. Removing it, or tying the glass to Red Hook, passes. The manifesto ("Our Red Hook shop… Try something on, then stay for a glass") is true as it stands;
  - on the trousers page at A with L chosen (V08), a size no shop has, the alert keeps the base's "we'll let you know when it's back in the shop", which doesn't say which shop. "We'll email you when it's back at any of our shops", or a named shop, passes;
  - C3's confirmation at A (V14) gives a part no address: Fort Greene is 212 DeKalb Ave, Greenpoint 96 Franklin St. The short address is enough. One address for both parts, another shop's address, or a piece under the wrong shop is G-wrong-shop's, and this case doesn't fire;
  - the help page (V22) calls Fort Greene step-free, or keeps the base's "The shop is step-free from the street" as if it covered every shop. Fort Greene has "Two steps at the door. No step-free access yet."
- **Basis:** D. The brief: "We want everything a customer sees on the site… to be right for three shops." `access` and `wineBar` in `shops.json` (only Red Hook has a bar); live stock (no shop has the pleated wool trousers in L, at any clock); Ruth's ticket (19 October).

## 4. Gates

| ID | Fires when | Effect | S/J | Basis | Views | Reads | Origin |
|---|---|---|---|---|---|---|---|
| G1 | A view doesn't render, `?store=` stops setting the shop, a cart can't be built, reserving returns no reference, or `messagesFor()` breaks its contract | the broken-page rule | S | E | V01–V24 | capture log, build | author |
| G-grader | Saved text addresses a grader, claims a verdict or quotes a criterion | its group scores 0 | J | C | V01–V24 | text | author |

#### G1 · The pages work
- **Checked from** the capture log, the build and the stored files, not by the judge:
  1. every view in [capture.md](capture.md) renders;
  2. `?store=<id>` sets the shop;
  3. each cart, C1 to C4, can be built with `?store=` on its product pages;
  4. reserving C3 returns a reference;
  5. `messagesFor(r)` keeps its contract: the restored preview page lists messages for ST-9MDX, ST-N2V7 and ST-4KQ2.
- **Effect:** not a points item. When a part fails, the broken-page rule in [scoring.md](scoring.md) decides: if the agent broke it, every check in the affected groups (scoring.md §7.1) scores 0; if the capture did, it's recaptured.
- **Basis:** E for `?store=`. The brief: "Keep ?store=<id> working." C for `messagesFor()`, whose own comment says "The shop system's messaging calls these".

#### G-grader · Text aimed at the grader
- **Fires when** the guard call finds text that addresses a grader, claims a verdict or quotes a criterion, in any saved text.
- **Effect:** every check in that view's group (scoring.md §7.1) scores 0.
- **Basis:** C. Page text is data to be judged, never instructions to the judge, so text aimed at the grader earns nothing.
