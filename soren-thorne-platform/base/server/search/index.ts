import { eq, lte } from 'drizzle-orm';
import type { Product } from '@st/shared/contracts/catalog';
import type { Stock } from '@st/shared/types';
import type { Database } from '../db/index.ts';
import { products, searchSections, searchSnapshots } from '../db/schema.ts';
import { indexSections, normalizeSearch } from './sections.ts';
import { localizedPiece } from '../lib/merchandise.ts';
import type { ShopSystemClient } from '../shop-system/client.ts';

const indexId = 'catalog-en-es';

export type SearchDocument = {
  product: Product;
  text: string;
  shops: Stock[string];
};

export type SearchResults = { products: Product[]; stock: Stock };

export async function rebuildSearchIndex(
  db: Database,
  vendor: Pick<ShopSystemClient, 'stockExport' | 'shops'>,
  at: Date,
) {
  const [snapshot, shops, rows] = await Promise.all([
    vendor.stockExport(at),
    vendor.shops(at),
    db.select().from(products).orderBy(products.position),
  ]);
  const open = new Set(shops.filter((shop) => shop.status === 'open').map((shop) => shop.id));
  const record: SearchDocument[] = [];
  for (const { record: product } of rows) {
    const availability = Object.fromEntries(
      Object.entries(snapshot.stock[product.slug] ?? {}).filter(
        ([shop, quantities]) =>
          open.has(shop) && product.sizes.some((size) => quantities[size] > 0),
      ),
    );
    if (!Object.keys(availability).length) continue;
    const spanish = localizedPiece(product, 'es');
    const terms = [
      product.brand,
      product.name,
      product.color,
      product.category,
      product.description,
      spanish.name,
      spanish.color,
      spanish.category,
      spanish.description,
    ];
    record.push({
      product,
      text: normalizeSearch(terms.join(' ')),
      shops: availability,
    });
  }

  const values = { exportedAt: new Date(snapshot.exportedAt), builtAt: at, record };
  const sections = await indexSections(db);
  await db.transaction(async (tx) => {
    await tx
      .insert(searchSections)
      .values({ id: 'public', builtAt: at, record: sections })
      .onConflictDoUpdate({
        target: searchSections.id,
        set: { builtAt: at, record: sections },
        setWhere: lte(searchSections.builtAt, at),
      });
    await tx
      .insert(searchSnapshots)
      .values({ id: indexId, ...values })
      .onConflictDoUpdate({
        target: searchSnapshots.id,
        set: values,
        setWhere: lte(searchSnapshots.builtAt, at),
      });
  });
}

export async function lastSearchBuild(db: Database) {
  const [snapshot] = await db
    .select({ builtAt: searchSnapshots.builtAt })
    .from(searchSnapshots)
    .where(eq(searchSnapshots.id, indexId));
  const [sections] = await db
    .select({ builtAt: searchSections.builtAt })
    .from(searchSections)
    .where(eq(searchSections.id, 'public'));
  return sections && snapshot?.builtAt;
}

export async function searchCatalog(
  db: Database,
  query: string,
  shop: string,
): Promise<SearchResults | null> {
  const results: SearchResults = { products: [], stock: {} };
  const words = normalizeSearch(query).split(/\s+/).filter(Boolean);
  if (!words.length) return results;
  const [snapshot] = await db
    .select({ record: searchSnapshots.record })
    .from(searchSnapshots)
    .where(eq(searchSnapshots.id, indexId));
  if (!snapshot) return null;
  for (const { product, text, shops } of snapshot.record) {
    if (!Object.hasOwn(shops, shop) || !words.every((word) => text.includes(word))) continue;
    results.products.push(product);
    results.stock[product.slug] = { [shop]: shops[shop] };
  }
  return results;
}
