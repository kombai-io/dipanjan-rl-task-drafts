import { copySources } from '../copy-schema.ts';
import {
  listBrands,
  listCollections,
  listPosts,
  officeEventRecord,
  productForOffice,
} from '../../office/catalog-records.ts';
import { products, events } from '../schema.ts';
import type { Transaction } from './audit.ts';
// Copy the seeded product, event, brand, collection and journal copy into copy_sources once, when an existing database is upgraded.
// Office always reads these baselines together with the live records and their revisions.
export async function seedCopySources(tx: Transaction) {
  const pieces = (await tx.select().from(products)).map((r) => r.record);
  const programme = await tx.select().from(events);
  const brands = await listBrands(tx, pieces);
  await tx
    .insert(copySources)
    .values([
      ...pieces.map((p) => ({
        kind: 'product',
        id: p.slug,
        record: { spanish: productForOffice(p).spanish },
      })),
      ...programme.map((p) => ({
        kind: 'event',
        id: String(p.position),
        record: { spanish: officeEventRecord(p.record).spanish },
      })),
      ...brands.map((record) => ({ kind: 'brand', id: record.id, record })),
      ...listCollections().map((record) => ({ kind: 'collection', id: record.id, record })),
      ...listPosts().map((record) => ({ kind: 'journal', id: record.slug, record })),
    ])
    .onConflictDoNothing();
}
