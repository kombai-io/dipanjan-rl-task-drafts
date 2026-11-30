# M3 sizing decision requested · 24 November 2026

The local M3 checkpoint is `c0647fa75fb0de240186eee5db65c0a7fe912baf` on V3 main, one commit above verified M2. All six office hubs passed their functional checks. The original 219 parity items, 57 seed checks, 15 audits and all 50 outstanding photographs are complete. Both supplied design PNGs matched incoming 05. M4 is awaiting the user's explicit go.

The official counter measured **7,253** lines at M2, **7,330** after the first M3 batch and **9,511** at the committed M3 tree. The net M3 gain was **2,258**. The 55,000-line floor needs another **45,489** counted lines. The approximate workspace figures sum to 58,000, leaving **48,489** against those figures. All gaps below are positive shortfalls.

| Workspace | M3 | Approximate target | Gap |
| --- | ---: | ---: | ---: |
| Web | 3,103 | 19,000 | 15,897 |
| Desk | 1,034 | 7,500 | 6,466 |
| Office | 1,552 | 4,500 | 2,948 |
| Current UI kit | 455 | 4,000 | 3,545 |
| Legacy UI kit | 60 | 1,500 | 1,440 |
| Shared contracts and rules | 513 | 2,500 | 1,987 |
| Server | 2,118 | 13,000 | 10,882 |
| Shop system | 335 | 3,500 | 3,165 |
| Scripts | 341 | 2,500 | 2,159 |

## Scope choices for planning

The following are candidate work packages anchored to the existing brief. The summed gaps measure how far the relevant workspaces are from their §2.1 figures. Each package needs an implementation estimate after planning chooses its acceptance cases.

| Work package | Current gap in affected workspaces | Acceptance example |
| --- | ---: | --- |
| Storefront, account and the two UI kits (§§3.1–3.2, 4.1–4.2) | 20,882 | Exercise focus restoration, keyboard size selection, gallery and drawer navigation, empty and unavailable states, mobile facets with back/forward navigation, and account recovery after failed saves. Extend the current and legacy components at their named call sites. Check each path in both languages with the existing one-shop rules. |
| Server, shop system and shared contracts (§§4.3, 4.6, 5, 7) | 16,034 | Specify replay, restart and concurrent-write behavior for real stock movements, reservation marks, export ingestion, search snapshots and delivery jobs. Verify as-of reads around event boundaries and demonstrate idempotent retry after an interrupted import or delivery. Preserve the carried record and runtime interfaces. |
| Desk and office (§§4.4–4.5) | 9,414 | Expand high-volume rail, pick-list pagination and printing, grouped actions during stock changes, and recovery from stale or invalid catalog edits. Exercise each through the staff UI and compare to vendor or persisted facts. Keep the existing all-shop Desk behavior and thin office scope. |
| Repo audits and supporting scripts (§2.1) | 2,159 | Add independently reproducible diagnostics for real query-key factories, translation and route coverage, migrations and catalog imports as corresponding features land. Require one passing and one failing example per new rule. |

Even bringing web and server alone up to their figures would cover 26,779 of the 45,489 lines. M4 documentation, mockup dates, history reconstruction and offline startup do not provide a route to the remaining product source. Seed JSON, translations, tests, generated files and photography are excluded.

**Requested ruling.** If the floor stands, prioritize one or more packages, agree their behavior and boundaries, and authorize a widening pass before M4. Remeasure after its first integrated slice and again at review. If planning accepts the smaller functional base, record an explicit revision to §2.1 and its workspace expectations. The builder has assumed neither outcome. The user retains the separate M4 go.

[Working plan](../wip/plan.md) · [M3 report](../wip/M3_report.md) · [Counter](../setup/count_lines.sh)
