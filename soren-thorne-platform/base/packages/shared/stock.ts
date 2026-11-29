/* Live stock: the nightly export, plus every movement the shop system has logged since. */

import type { Movement, Stock, StockExport } from './types.ts';

export function liveStock(exported: StockExport, movements: Movement[], asOf: Date): Stock {
  const stock: Stock = structuredClone(exported.stock);
  const from = Date.parse(exported.exportedAt);
  const to = asOf.getTime();
  for (const m of movements) {
    const t = Date.parse(m.at);
    if (t <= from || t > to) continue;
    const sizes = ((stock[m.slug] ??= {})[m.shop] ??= {});
    sizes[m.size] = (sizes[m.size] ?? 0) + m.qty;
  }
  return stock;
}
