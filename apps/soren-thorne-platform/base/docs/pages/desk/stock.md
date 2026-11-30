# Stock

`/desk/stock` opens on every catalogue piece with its sizes, one row per size, from `/api/desk/stock` at the current clock. The counts reflect shop system holds, releases and sales. Narrow the list by piece name or related catalogue terms, brand or category. The list pages at 25 or 50 pieces.

The quantity column is headed **Red Hook**. A zero means the counter has no units available in the size. One or two available units display Low stock.

Select a piece to see its brand, colour, category, price and sizes; the sizes follow the catalogue order and come from `/api/desk/stock?slug=…`. A search that matches a single piece opens it straight away. The URL records the search, the filters and the selected piece. The six most recent pieces are listed in the current browser. Catalog and live stock failures have separate retry controls. Up and down arrows move between the pieces in the list.

## Checks

- Search an invented name and check the empty result.
- Select a piece and compare the sizes on screen with the response.
- Place a hold, then release it, and check the size's count after each.
