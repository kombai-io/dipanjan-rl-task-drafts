import { liveStock } from '@st/shared/stock';
import type { Movement, Stock } from '@st/shared/types';
import type { VendorSeed } from './seed.ts';

export function inventoryAt(
  seed: VendorSeed,
  movements: Movement[],
  asOf: Date,
  slug?: string,
  shop?: string,
): Stock {
  const open = new Set(seed.shops.filter((row) => row.status === 'open').map((row) => row.id));
  const inventory = liveStock(seed.exported, movements, asOf);
  const snapshot = Date.parse(seed.exported.exportedAt);
  if (asOf.getTime() < snapshot) {
    for (const change of movements) {
      const timestamp = Date.parse(change.at);
      if (timestamp <= asOf.getTime() || timestamp > snapshot) continue;
      const size = inventory[change.slug]?.[change.shop];
      if (size && Object.hasOwn(size, change.size)) size[change.size] -= change.qty;
    }
  }
  const result: Stock = {};
  for (const [piece, quantities] of Object.entries(inventory)) {
    if (slug && piece !== slug) continue;
    result[piece] = Object.fromEntries(
      Object.entries(quantities).filter(([id]) => open.has(id) && (!shop || id === shop)),
    );
  }
  return result;
}
