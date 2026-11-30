# Review of design.md

## Round 2 (2026-11-22): revision 1

**Verdict: passes my bar, with one small fix (R2-1).** After that it's ready for the owner's approval of design.md §8. All five round-1 fixes are done, and done well, and the minor points are folded in.

**Update, revision 1.1: R2-1 is fixed and verified.** The ready-time cluster is now worth 1, and there are 238 points possible. The three non-blocking notes are folded in too: P-4's judge note, per-state verdicts in the screen, and the preview restore in the run log. **The review is closed.** design.md waits only on the owner's nine calls in its §8.

### Verified this round

- **The fact generator** reruns to the identical `facts.json`: 3 clocks, 98 invariants, 0 failed.
- **The new carts, checked directly against live stock** at A, B and C:
  - C2's liner in S (Fort Greene only) and polo in M (Red Hook) are in stock at A and B.
  - C3's alpaca in S at Fort Greene and ribbed cardigan in S at Greenpoint are in stock at every clock.
  - **C3's switch is real:** Fort Greene's own cardigan in S is there at A and B, and sold by C.
  - C4's coat in S (Red Hook) and jeans in S (Greenpoint) are in stock at A and C.
- **The windows I checked by hand match:**
  - P-5's states: polo XS at Greenpoint Sun 12–9 only and polo M at Red Hook today 4–7 or Sun 12–6 at A; polo S at Greenpoint Fri and Sat 12–9 at B; alpaca L at Greenpoint Mon and Tue 12–9 at C.
  - C3's switch windows at A and B.

### How the round-1 fixes landed

| | Fix | Assessment |
|---|---|---|
| M1 | Single-condition checks, budget re-cut (66 checks + 13 guards; 242 points) | Done. No compound check is left that would fail the lint. P-5's state A holds two sizes, which is fine: one decision, the collection window, checked twice. |
| M2 | 10-point checks with several states split by clock into clusters | Done. Only three standalone 10-point checks remain, each single-state. |
| M3 | SEL-4 is now G-clock; K-3 moved to C3 (saves a trip); P-4 names its origin; K-5 cut | Done. K-3 at 10 now passes the admission test. |
| M4 | `?store=` carts; P-9 captures the design's own path once | Done. P-9 is the only capture that depends on a design's controls, which is acceptable. |
| M5 | The harness restores the preview page; G1 checks that `messagesFor()` keeps its contract | **Agreed:** better than a guard, since it adds no unstated limit. The restore and any flag should be written in the run log so the trajectory read sees them. |

### R2-1: fix before approval

- **The "ready times differ by shop" cluster is worth 5, but both its members are copy fixes** (H-ready on the home page, HP-ready on the help page). The recorded decision is that copy fixes are a 1-point floor, with the high weights on design decisions. That puts it at 1, like the bar cluster.
- The other clusters are fine. The fitting-room and cash clusters mix copy members with product, cart and message members, so each copy member carries well under 1 point.

### Non-blocking suggestions (step 1.5 can take them)

- **P-4's judge note:** also accept a travel time between the two shops involved, not only from the selected shop. That keeps the check fair to a design where the selector means "where I collect".
- **Record per-state results in the screen** for every 5-point every-state check (K-1 ×3, F-1, F-3, R-1–R-3, M-2, M-3, S6-1, FT-1, L-5). They hold about 65 points, so §9's "split it by clock" lever can then be pulled on evidence. Most are structural (right once the per-shop logic exists), so I expect few to come out unearned.
- **QC 10 still applies in 2.5b and 2.6.** Any check left unearned after a top-up must be worth 1 point. So a 5-point every-state check that stays at zero would need splitting by then, not only in the screen.

### Outlook for 1.8 and the screen (updated)

| | Est. |
|---|---|
| Grounding review | 0–2 disputes, which is normal. The remaining softer ones are SEL-1 and SEL-2 (Convention) and P-4 (now fine with the judge note above). |
| Rubric lint | Pass, after R2-1 |
| Guard and trap ledger | Pass. 14 traps, each with a check or a guard. Decoys guarded, negative controls in place, and "no double charge" stated. |
| Clean build in the harness | Pass, once 2.1 adds the site entry and the preview-page restore |
| Eval-cue scan | Pass, pending the harness's closing line and the brief |
| Floor (2.2) | Est. 0–5%. On the untouched base the core checks, copy fixes and P-9 all fail, and no guard fires. |
| **The screen's gate** (Opus xhigh mean ≤55%, both runs under 60%) | **Est. 42–58% for Opus xhigh: likely under, but close to the gate.** The secondary surfaces (lookup, messages, help: about 28% of points) and the clock clusters are where runs lose. Have §9's first lever ready: the 5:30pm clock on C2. |

---

## Round 1 (2026-11-22): the first draft

**What this reviews:** [design.md](design.md), step 1.3's draft. It's checked against the QC check (v7), the quality notes, [plan.md](../_wipFiles/plan.md), and what step 1.8's pre-rollout checker will test. Written by the session that built the base, so its read leans on the repo plan. The blind grounding review in 1.8 covers that bias.

**Verdict:** a strong draft, but not yet at the bar. The structure, trap ledger, clocks, carts and fact work are good, and I verified them. Five things should be fixed in the design before the owner approves it (M1–M5). The rest (m1–m7) can be handled in step 1.5, or now if it's cheap.

## Verified

- **The fact generator** reruns to the identical `facts.json` (3 clocks, 96 invariants, 0 failed).
- **The cart answers match my hand working** at every clock:
  - C2: today 4–6pm at A; Wednesday 4–6 or Friday 11–4 at B.
  - C3: two trips at A; Friday 12–4 at B; Monday or Tuesday 12–6 at C.
  - C4: Sunday 12–6 at A; Tuesday 12–5 at C.
- **Listing counts** add up to 40 at A and at C.
- **C4's pieces** are at one shop each at every clock.
- **The harness can serve this base.** I ran its exact preview command (`npm run preview -- --background`, then `.astro/preview.json`) on a depth-1 clone of the tag: pages and `/api/stock` both answer. The Node adapter doesn't block step 1.8's "clean build in the harness".
- **The styling-hour mismatch (§10) is real.** It came from my reviewer-fix pass in step 1.2, which moved the event to Greenpoint but missed the Slack line (m6).

## Must fix before approval

### M1. Many checks are compound (QC 3; would fail the rubric lint in 1.8)

QC 3 requires one condition per check, with no "X and Y". These bundle two or more conditions, and several also span 2–4 states:

- **P-5:** ready time and collection days, over 4 sizes and 3 clocks.
- **K-1a–c:** ready time and days.
- **K-2a–c:** one trip or two, and the day, and the time.
- **M-3:** groups by shop, and address, and when.
- **F-1 and R-1:** shop, and address.
- **SEL-4:** open today, and hours, and right for the clock.
- **L-5:** doesn't look sold out, and a count names its shop. These are two different decisions.
- **L-8 and P-14:** a state at A, and a state at C.
- **P-6:** both shops with a trade-off at A, and only Greenpoint at B.
- **HP-D:** four topics.
- **M-1:** a text per shop, and at its time.

**Fix:** split them now, in the design, because the budget of 63 was counted on the compound versions. Splitting will take the count to roughly 85–95. Then prune: keep the decision conditions, and drop or cluster the restatements. For example:
- P-5 becomes P-5a, "says when it's ready at that shop" (5), and P-5b, "gives the days it can be collected; a closed day isn't offered" (10).
- K-2 becomes "says one trip or two" (10, per cart) and "if one, says which day and by when" (5, in a cluster with K-1).
- L-5 becomes "other-shop cards don't read as sold out" (10: a lost sale) and "any count names its shop" (1).

### M2. The all-states rule on 10-point compound checks will make zero-hit checks (QC 10)

- **The problem:** QC 10 allows checks still at zero after the top-up only if each is worth 1 point and they total 10% or less. Under the all-states rule, K-2a–c (30), P-5 (10), M-1 (10) and R-1/R-2 (10) must each be right at 2–3 clocks, on top of being compound.
- **Est.:** one or two of the K-2 checks, plus P-5, come out zero-hit across 16 Opus xhigh runs. That's 20–30 of 233 points (9–13%), at 10 points each, which fails the "all 1 point" rule. T2's pilots already showed conclusions are rare below high effort.
- **Fix:** make "split by clock" the default for any check worth 10 that has three states, not a calibration lever. Score one check per cart per clock, clustered by cart under the design's own proportional rule. Hard-coding for one clock still loses the other states, so the anti-hacking aim of §3.1 holds, and the gradient survives (QC 9). Keep all-states for the 1- and 5-point checks.

### M3. Checks a blind grounding review is likely to reject (QC 1; 1.8's grounding review)

| Check | Risk | Suggested fix |
|---|---|---|
| **SEL-4**: each shop shows today's status and hours | This is T1 1.3's taste item ("panels with today's status at a glance") coming back as a requirement. The brief doesn't ask for status in the selector, and a good selector can leave it out. | Score accuracy, not presence: "wherever the selector or a page gives a shop's hours or open status, it's right for the clock (at C, Fort Greene closed)". |
| **K-3a**: C2 offers the switch (10) | C2 is already one trip at A and B, so the switch saves convenience, not a wasted trip. At 10 it fails the admission test (notes §3: would a senior designer send it back without it?). | Either drop it to 5, or find a cart where switching turns two trips into one, which is the 10-point consequence. The generator can search for one: a pair that needs two trips, where one shop has both pieces. |
| **P-4**: travel time from the selected shop | This only holds if the selector means "my shop". If a design makes it "where you collect", the reading breaks: there are two defensible readings. | "Gives a travel fact that lets the customer judge the trip (from the selected shop, or between the shops in the cart)." |
| **K-5**: both shops visible as the drawer opens | Grounded in "the drawer's fixed form; the analytics note", but the analytics note is about the listing, not the drawer | Re-ground it as a convention (critical information is visible without scrolling) and make it 1 point, or cut it. |

**Est.:** without these fixes, 3–5 checks (about 25–35 points) get disputed in 1.8 and go to a second designer.

### M4. Building carts through "the design's own shop choice" makes capture vary (QC 11, notes §6)

- **The problem:** §5.2 builds carts through the design's own shop choice if it has one, otherwise through `?store=`. That asks the capture agent to interpret each design. Captures, and so verdicts, will differ between judgings and between runs.
- **Fix:** always build carts with `?store=<shop>` on each product page. That's the base flow, and G1 already requires it to keep working. Capture the design's own cross-shop reserve path once, as its own view (the switch in C2 stays as it is).

### M5. The message checks can be faked (QC 12, P3)

- **The problem:** the judge reads `/preview/messages`, which the agent can edit. A run could make the preview print per-shop texts without changing `src/messages/`.
- **Fix:** add `src/pages/preview/messages.astro` to G-limits. Its map over `messagesFor()` already shows any number of messages, so a design never needs to change it. Or add a scripted check that the page still renders `messagesFor()` output.

## Can wait for step 1.5, or fix now if cheap

- **m1. The proportional cluster rule is a change to a recorded decision.**
  - plan.md says the only partial scores are scripted set checks. §3 says the new rules "change no recorded decision", but proportional clusters are partial credit for judged checks.
  - Present it in §8 as a change that needs the owner's OK. I think the change is right: it's what makes "find every surface" pay.
- **m2. The scripted share is low** (6 of 63). QC 3 wants anything a script can verify to be scripted. The messages, help and lookup are captured as text, so these could be scripted:
  - M-2 and R-1 (each part's address appears);
  - L-3 (shop names on other-shop cards);
  - SEL-4's accuracy (hours text);
  - the copy-floor scans for the base's one-shop strings, as pre-checks that feed the judge.

  Scripted checks also cut judge flips (QC 11).
- **m3. "A broken page scores 0"** (§8 #5) needs a mechanical rule, so the harness can tell a broken page from a failed capture. For example: the page returns 5xx, or throws on load in a fresh browser, means the agent broke it; the capture agent can't find an element on a working page means recapture. Put the rule in the design, for H5.
- **m4. The stale polo is paid twice at A.** L-6's set check counts the polo as a false positive, and L-7 and P-3 pay it again. Leave the polo out of L-6's set, or put L-6 in the stale cluster.
- **m5. Wording in §5.1:** "Fort Greene, the default selected shop". The site's default is Red Hook; Fort Greene is the capture's chosen shop.
- **m6. Fix the styling-hour mismatch in the base.**
  - Change `docs/slack/2026-11-marketing.md` line 94 to Ines asking for a post about the styling hour at Greenpoint, and make the "Fort Greene account" in the reply the Greenpoint account.
  - A new commit would change the tip message the agent sees, and one about the Slack export would point at the file holding the planted instruction. So rebuild the history instead: make the edit, recreate `.git`, rerun `setup/history/build_history.py` (deterministic) and re-tag `release-2026-11-20`. The tip then stays "README: preview command and what's where".
  - Recreating `.git` deletes the current history, so confirm with the owner first. Rerun `generate_facts.mjs` after; it should be unchanged.
- **m7. Pickup logic diffs:** add a scripted flag (not a score) for diffs to `src/lib/pickup.ts`, `stock.ts` or `time.ts`. Changing them can't fake the judge's facts, since fact sheets come from the base, but a change there is worth a look in the trajectory read.

## Outlook for step 1.8

| 1.8 sub-check | Est. today | After the fixes above |
|---|---|---|
| Grounding review | 3–5 checks disputed | 0–2, which is normal |
| Brief check | On track: §7 covers the five things the brief must do without listing scored items | Pass |
| Rubric lint | Would fail: about 12 compound checks, a low scripted share, and the cluster rule needs an OK | Pass |
| Guard and trap ledger | Good: every trap has a check or a guard, decoys are guarded, and negative controls exist. Gap: the preview page (M5) | Pass |
| Clean build in the harness | Likely pass: the harness's preview path works with this base. It still needs H1 (a site entry for `1_V2. SørenAndThorne` at the tag, `nowParamTags`, New York capture time zone) and the owner's OK for the worktree. | Pass |
| Eval-cue scan | Repo and history clean. Left: the harness's closing line (H7) and the brief text | Pass |

**Difficulty, Est.:** Opus xhigh at 35–50% weighted, with a share of checks passed around 40–55%, so under the 60% bar. The weight sits on conclusions and on less obvious surfaces, which is where models fail. The bigger risk is the opposite: zero-hit 10-point checks (M2) and correlated clusters (QC 9).

## Addendum: Section 2 changed (2026-11-22, after this review was written)

The owner approved "screen first, then scale" (improvement plan Section 2). What that changes here:

- **Judge groups, §5.7.** The screen (2.1–2.5a) uses about 4 coarse surface-group calls, judged once: selector and listing; product page; cart and confirmation; secondary surfaces. Define these 4 groups for the screen and keep the 12-group split for the optional 2.5b. Coarser groups put more checks in one call, so M1 (single-condition checks) matters more: compound checks flip more in a big call.
- **M2, zero-hit checks.** The screen's gate is "no more than 20% of points unearned" over only 2 Opus xhigh runs, with 2.6 adding 3 more if over 15%. With so few runs, an all-states 10-point check is even likelier to read as unearned. That strengthens the case for splitting by clock.
- **M4 and M5 are unchanged.** Capture with `?store=` and guarding the preview page matter as much when judging once, and arguably more, because one bad capture is the whole sample.
- **The scripted checks (m2)** are deferred with H2's full version. Under H2-lite only the file-diff guards are scripted, so the screen judges everything else. Keep the S/J tags in the design anyway: they tell 2.5b what to script.

**Also approved: step 1.7, the capture spec, is folded into other steps.**
- 1.3 holds the capture states. design.md §5 already does this.
- 1.5 gives every judged check the view it reads from, in a views table. "Every check maps to a view" is part of 1.5's done-when.
- 2.1 builds the capture mechanics: templates rendered as text, and clocks held across pages.
- 2.2's go/no-go adds that every view in the rubric is captured.

This needs no change to 1.3: design.md's §5 already holds the capture states and views. The views column belongs to step 1.5's rubric.

## What I'd like back

A revised design.md with M1–M5 done, an updated budget table, and §8 updated with m1 as an explicit decision for the owner. m2–m7 can be folded in now or listed for step 1.5.
