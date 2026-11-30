# Functional checks

The checks a script settles from state the design can't fake. The harness runs `run.mjs` once per capture clock, on a stack freshly started from the seed, and keeps its answer: `{ checks: [{ id, pass, detail }] }`. Each id is a rubric item.

```bash
node run.mjs --kit <eval/capture/kit.json> --clock A --out <eval/functional/A.json>
```

The environment the harness sets is listed at the top of `run.mjs`. The script copies kit.json with this clock's stack (`ST_STACK`), so the browser kit opens the fresh stack, not the capture's.

## The checks

| Id | Clock | Kind | Reads | Passes when |
|---|---|---|---|---|
| M-works | A | binary | `localStorage` `st-store` | Greenpoint, chosen in the header's shop menu, is still the selected shop on a fresh visit to `/shop` |
| L-S-A | A | set | product links in the S listing's main content, every page | Each piece in S only at other shops is listed |
| L-stale | A | binary | the same | Other shops' pieces are listed in S, and the polo, which no shop has in S, isn't |
| L-reach | A | set (4) | product links on `/new`, the winter edit, the Greenpoint-only brand, the home page | Each links at least one piece only at other shops |
| P-add | A | set (4) | `st-pickup-cart` after the page's own add | The polo in XS, the jeans in S, the suede bag (from Red Hook) and the alpaca in M are stored at a shop that has them |
| AC-purch | A | binary | CU1's purchases page, main content | It names Greenpoint, where one purchase was made |
| HM-acct | A | binary | CU6's hem ticket page, main content | It gives Fort Greene's street and not Red Hook's |
| HM-text | A | set (2) | the preview's hem texts | Each gives its ticket's shop's street |
| MS-ready | A, C | set (4 + 2) | the preview's reservation messages | Each part of a split reservation has a text sent at its own ready time naming its own shop's street, and so does every other part of that reservation |
| DK-slip | A | binary | the hold slip's print text, at Fort Greene's desk | It gives Fort Greene's street and not Red Hook's |
| DK-act | A | set (3) | the shop system's lines, before and after | A desk's action (Fort Greene collects, Greenpoint prepares, Red Hook returns to the floor) marks its own shop's line and leaves the other shop's unchanged |
| DG-in | B | binary | the preview's digest for CU1, week of 19 November | It names the boxy merino cardigan, back only at Fort Greene that week |
| L-S-C | C | set | as L-S-A, at C | As L-S-A |

- **A set's detail starts with "k/n"**: how much of the set is right. The scorer reads the share from it; `pass` is k = n. MS-ready's members are split across A and C, and the scorer adds them up.
- **Read-only checks run first.** DK-act writes to the shop system, so it runs last.
- **Controls are found by role and visible name:** the shop menu and the add button through `../capture/views.mjs`, the desk's action buttons by their names (not in a table's header), and a confirmation dialog's button.
- **Expected values** are in `expect.json`: slugs, streets, ready instants and the desk actions. They come from the base's seed and the shop system, and are written by the task's fact generator, never from platform code.

## Not here yet

Three multi-step flows: removing a piece from a reservation while another shop has prepared its part, receiving a delivery at the desk, and the back-in-stock email.
