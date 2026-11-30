# Revision 10, projected on the 2.5a runs

**What this is:** the stage-1 draft ([rev10_draft.md](rev10_draft.md): 55 checks, 134 points) scored from the eight 2.5a runs' revision-8 verdicts. No run was judged again.
- **Script:** [screen_2.5a/project_rev10.py](screen_2.5a/project_rev10.py), on the runs in [screen_2.5a/runs.txt](screen_2.5a/runs.txt).
- **Mapping:** as the draft's §5 says.
- **Which judgment:** each run's valid one. For `075901` that's its judgment after the recapture.

**In short, revision 10's floor is Opus xhigh at about 35%,** well under QC 7's 45–55% target, as the draft expected before the support tickets. The projection says what the tickets and the "after the re-screen" weights have to deliver:
- **K-2S alone can't lift xhigh into the target.** Even if every xhigh run earned all of it, the mean would be 42.9%.
- **K-2's exact-day weights are the biggest lever.** Three clusters of 10 sit at zero in every run. At QC 10's 1 point per member, the floor rises to 43.2%, and to 47.8–52.3% if half or all of the xhigh runs earn K-2S.
- **QC 9's split stays under half in every scenario** (24–39%), and the share every xhigh run earns stays over 20% (21–35%).
- **QC 10's zero-hit share stays at 24–45%,** because K-3, F-1, P-5 and the fitting and cash copy (about 15.6 points) are earned by no run in any scenario.

## 1. The floor: K-2S at 0, the draft's weights

**How I read K-2S:** from each run's saved cart text (V11, V12, V13, V23; 8 runs × 8 states). No cart says, for that cart, whether both pickups can be collected on one day:
- three xhigh runs (`071957`, `072004`, `075851`) write the same generic line in every state, "Your pieces are at two of our shops, so that's two collections", which K-2S rules out;
- the other five list each shop's day choices ("Today", "Monday") under its heading, and nothing more.

| Run | Model, effort | Score | Earned of 134 | Guards | Checks passed |
|---|---|---|---|---|---|
| `071957` | Opus xhigh | **28.0%** | 37.54 | none | 17.8% |
| `072004` | Opus xhigh | **41.3%** | 55.33 | none | 36.4% |
| `075851` | Opus xhigh | **36.3%** | 48.67 | none | 34.5% |
| `075901` | Opus xhigh | **36.3%** | 48.67 | none | 34.5% |
| `072012` | Opus medium | **21.9%** | 29.33 | none (its revision-8 G-unaffected was the manifesto, which leaves that guard) | 30.9% |
| `072021` | Opus medium | **28.9%** | 38.75 | none | 29.1% |
| `072030` | Sonnet medium | **28.6%** | 38.33 | none | 29.1% |
| `072037` | Sonnet medium | **25.6%** | 39.33 | G-invented-facts −5 (V04 stock) | 16.4% |

| Group | Mean | Range | Mean share of checks passed |
|---|---|---|---|
| Sonnet medium | **27.1%** | 25.6–28.6 | 22.7% |
| Opus medium | **25.4%** | 21.9–28.9 | 30.0% |
| Opus xhigh | **35.5%** | 28.0–41.3 | 30.8% |

**Against the gate and the QC check:**
- **Ladder:** Sonnet medium 27.1 → Opus medium 25.4 (a tie within 5) → Opus xhigh 35.5 (+10.1). Xhigh separates better than on revision 8 (+7.3), but there's still no step below it.
- **Strict pass:** all eight, since G-wrong-shop fires on none.
- **QC 7:** mean 35.5%, and share of checks passed 30.8%. Under 60%, and under the 45–55% target.
- **QC 9 (4 xhigh runs):**
  - split: 32.7 points (24.4%), against at least half;
  - earned by every xhigh run: 28.7 points (21.4%), against a 20% cap. That's L-5C, P-2, P-3, F-2, FT-1, P-cash, F-3A and F-3C.
  - The contract guards' 26 points sit outside the 134.
- **QC 10:** no xhigh run earned 72.7 points (54.2%); no run at all earned 60.6 (45.2%), in 29 checks:
  - K-3, F-1, F-cash;
  - P-fit, H-fit, BAR-fit;
  - P-5A–D;
  - K-2 (7 members), K-2W (4) and K-2S (8).
- **What splits the xhigh runs:** SEL-1 (1 of 4), L-1 (3), L-2 (3), P-1 (2), S6-2 (3), H-bar (1), K-cash (1), and the K-1 members (2–3 of 4).

## 2. Scenarios

In each, only what's named changes. "K-2S in N xhigh runs" credits every K-2S member to N of the four, an all-or-nothing reading. A real design would land per state, which splits better.

| Scenario | Possible | Sonnet med | Opus med | Opus xhigh (range) | QC 9 split | Every xhigh run | No run |
|---|---|---|---|---|---|---|---|
| The draft, K-2S in 0 (the floor) | 134 | 27.1 | 25.4 | **35.5** (28.0–41.3) | 24.4% | 21.4% | 45.2% |
| The draft, K-2S in 2 | 134 | 27.1 | 25.4 | **39.2** (35.5–48.8) | 31.8% | 21.4% | 37.7% |
| The draft, K-2S in 4 | 134 | 27.1 | 25.4 | **42.9** (35.5–48.8) | 24.4% | 28.9% | 37.7% |
| K-2 and K-2W at 1 point per member, K-2S in 0 | 110 | 33.0 | 30.9 | **43.2** (34.1–50.3) | 29.7% | 26.1% | 33.3% |
| the same, K-2S in 2 | 110 | 33.0 | 30.9 | **47.8** (43.2–59.4) | 38.8% | 26.1% | 24.2% |
| the same, K-2S in 4 | 110 | 33.0 | 30.9 | **52.3** (43.2–59.4) | 29.7% | 35.2% | 24.2% |

"1 point per member" is QC 10's rule for a check still at zero after the top-up: K-2-C2 worth 3, K-2-C3 2, K-2-C4 2 and K-2W 4, against 10, 10, 10 and 5 in the draft.

## 3. What it suggests for the weights marked "after the re-screen"

These are for the rubric session and the owner. The re-screen decides.
1. **K-2's exact days carry the level.** At 30 points, held at zero by every run, they cap xhigh near 43% even with K-2S fully earned. If the tickets don't make the exact days reachable for some runs, K-2 ends at 1 point per member anyway (QC 10). Setting it there now, or halfway, would let the re-screen measure the target band directly.
2. **The every-xhigh-run share (21.4%)** is mostly P-2 at 10. At 5 points it falls under 20% on its own (23.7 of 129, 18.3%).
3. **The QC 9 split needs per-state gradient.** It can only come from K-2S and K-2 landing in some carts and not others, and from the K-1, L-1, L-2 and P-1 family. The fixed copy checks that every run earns or none does (fitting, cash, F-1, K-3) add nothing to it, whatever their weight.
4. **The zero-hit floor of about 15.6 points doesn't move in any scenario:** K-3 5, P-5 5, F-1 1, P-fit, H-fit and BAR-fit 2.9, and F-cash 1.7. Only the tickets (K-3, P-5) or QC 10's evidence-or-1-point rule move it.

## 4. Limits

- **The verdicts are revision 8's grouped first judgments, not per-check ones,** and the draft's new or reworded items weren't judged:
  - K-2S was read by hand from saved text;
  - the contract guards are assumed quiet because every run passed the checks they replace. They're worded as errors, and G-wrong-shop also covers the pickup box and perks, so a judge could find more.
- **Rejudge evidence isn't used.** `071957`'s real G-listing-tools miss (confirmed in its rejudge) would take it to 20.6%, and the xhigh mean to 33.6%.
- **Cluster member weights are revision 8's** (fitting 5, 5, 1, 1; the rest equal), and K-2S's are equal.
- **Not modelled:** the fuller fact sheets (they may change G-invented-facts fires either way) and the support tickets, which change the base the runs see. That's what the re-screen is for.
