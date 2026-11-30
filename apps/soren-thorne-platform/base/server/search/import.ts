import { desc, lte } from 'drizzle-orm';
import { pgTable, jsonb, timestamp } from 'drizzle-orm/pg-core';
import type { Stock } from '@st/shared/types';
import type { Database } from '../db/index.ts';
import type { ShopSystemClient } from '../shop-system/client.ts';
import { rebuildSearchIndex } from './index.ts';
export const imports = pgTable('search_export_imports', {
  exportedAt: timestamp('exported_at', { withTimezone: true }).primaryKey(),
  importedAt: timestamp('imported_at', { withTimezone: true }).notNull(),
  stock: jsonb().$type<Stock>().notNull(),
});
export async function importStockExport(
  db: Database,
  vendor: Pick<ShopSystemClient, 'stockExport'>,
  at: Date,
) {
  const snapshot = await vendor.stockExport(at);
  const exportedAt = new Date(snapshot.exportedAt);
  if (!Number.isFinite(+exportedAt))
    throw new Error('Shop system returned an export outside the import window.');
  await db
    .insert(imports)
    .values({ exportedAt, importedAt: at, stock: snapshot.stock })
    .onConflictDoNothing();
  return exportedAt;
}
export async function indexImportedExport(
  db: Database,
  vendor: Pick<ShopSystemClient, 'shops'>,
  at: Date,
) {
  const [row] = await db
    .select()
    .from(imports)
    .where(lte(imports.importedAt, at))
    .orderBy(desc(imports.exportedAt))
    .limit(1);
  if (!row) throw new Error('The catalog index is waiting for an imported stock export.');
  return rebuildSearchIndex(
    db,
    {
      shops: (time) => vendor.shops(time),
      stockExport: async () => ({ stock: row.stock, exportedAt: row.exportedAt.toISOString() }),
    },
    at,
  );
}
