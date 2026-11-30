import { and, eq, sql } from 'drizzle-orm';
import type { Product } from '@st/shared/contracts/catalog';
import type { OfficeCollection } from '@st/shared/contracts/office-catalog';
import {
  merchEdits,
  undoMerch,
  type MerchFields,
  type MerchProduct,
  type MerchSheet,
} from '@st/shared/contracts/office-merch';
import { officeRecords, products } from '../schema.ts';
import type { Database } from '../index.ts';
import { listCollections } from '../../office/catalog-records.ts';
import { ApiError } from '../../lib/errors.ts';
import { currentRecords, appendEdition, versions } from './office-versions.ts';
import type { Store, Transaction } from './audit.ts';
type Revision<T> = { record: T; revision: number };
type Log = {
  undone: boolean;
  actor: string;
  rows: { slug: string; before: MerchFields; after: MerchFields; afterVersion: number }[];
};
async function manualCollections(db: Store) {
  const updated = await db.select().from(officeRecords).where(eq(officeRecords.kind, 'collection'));
  return listCollections()
    .map((c) => {
      const override = updated.find((u) => u.id === c.id);
      return {
        record: (override?.record ?? c) as OfficeCollection,
        revision: override?.revision ?? 0,
      };
    })
    .filter(
      (c): c is Revision<Extract<OfficeCollection, { rule: 'manual' }>> =>
        c.record.rule === 'manual',
    );
}
async function productRows(db: Store) {
  const rows = await db
    .select({ record: products.record, version: officeRecords.revision })
    .from(products)
    .leftJoin(
      officeRecords,
      and(eq(officeRecords.kind, 'product'), eq(officeRecords.id, products.slug)),
    )
    .orderBy(products.position, products.slug);
  return rows;
}
function fields(p: Product, manual: Awaited<ReturnType<typeof manualCollections>>): MerchFields {
  return {
    price: p.price,
    isNew: p.isNew,
    featuredOrder: p.featuredOrder ?? null,
    arrivalDate: p.arrivalDate ?? null,
    collections: manual.filter((c) => c.record.pieces.includes(p.slug)).map((c) => c.record.id),
  };
}
export async function merchSheet(db: Database, at: Date): Promise<MerchSheet> {
  const [catalog, manual, edits] = await Promise.all([
    productRows(db),
    manualCollections(db),
    currentRecords<Log>(db, 'merchandising', at),
  ]);
  const last = edits.sort((a, b) => b.at.localeCompare(a.at) || b.id.localeCompare(a.id))[0];
  return {
    products: catalog.map(({ record: p, version }): MerchProduct => ({
      ...fields(p, manual),
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      sizes: p.sizes,
      version: version ?? 0,
    })),
    collections: manual.map((c) => ({ id: c.record.id, title: c.record.title })),
    last:
      last && !last.value.undone
        ? {
            id: last.id,
            version: last.version,
            actor: last.value.actor,
            at: last.at,
            count: last.value.rows.length,
          }
        : null,
  };
}
async function updateVersion(
  tx: Transaction,
  kind: string,
  id: string,
  expected: number,
  record: unknown,
) {
  const next = { revision: expected + 1, record };
  const rows =
    expected === 0
      ? await tx
          .insert(officeRecords)
          .values({ kind, id, ...next })
          .onConflictDoNothing()
          .returning()
      : await tx
          .update(officeRecords)
          .set(next)
          .where(
            and(
              eq(officeRecords.kind, kind),
              eq(officeRecords.id, id),
              eq(officeRecords.revision, expected),
            ),
          )
          .returning();
  if (!rows.length)
    throw new ApiError(409, 'STALE', 'The ' + kind + ' ' + id + ' has changed. Refresh the grid.');
}
async function apply(tx: Transaction, rows: ReturnType<typeof merchEdits.parse>['rows']) {
  const manual = await manualCollections(tx),
    original = structuredClone(manual),
    catalog = await productRows(tx),
    changes: Log['rows'] = [];
  for (const delta of [...rows].sort((a, b) => a.slug.localeCompare(b.slug))) {
    const product = catalog.find((p) => p.record.slug === delta.slug);
    if (!product) throw new ApiError(404, 'PRODUCT', 'Unknown product ' + delta.slug);
    const before = fields(product.record, original),
      after = { ...before, ...delta.patch };
    if (after.collections.some((id) => !manual.some((c) => c.record.id === id)))
      throw new ApiError(422, 'COLLECTION', 'Select a manual collection.');
    if ((product.version ?? 0) !== delta.version)
      throw new ApiError(409, 'STALE', 'The product ' + delta.slug + ' has changed.');
    await updateVersion(tx, 'product', delta.slug, delta.version, {});
    const updated: Product = {
      ...product.record,
      price: after.price,
      isNew: after.isNew,
      featuredOrder: after.featuredOrder ?? undefined,
      arrivalDate: after.arrivalDate ?? undefined,
    };
    await tx.update(products).set({ record: updated }).where(eq(products.slug, delta.slug));
    for (const c of manual) {
      const has = c.record.pieces.includes(delta.slug),
        wanted = after.collections.includes(c.record.id);
      if (has !== wanted)
        c.record.pieces = wanted
          ? [...c.record.pieces, delta.slug]
          : c.record.pieces.filter((s) => s !== delta.slug);
    }
    changes.push({ slug: delta.slug, before, after, afterVersion: delta.version + 1 });
  }
  for (const [i, c] of manual.entries())
    if (c.record.pieces.join('|') !== original[i].record.pieces.join('|'))
      await updateVersion(tx, 'collection', c.record.id, c.revision, c.record);
  return changes;
}
const lock = (tx: Transaction) =>
  tx.execute(sql`select pg_advisory_xact_lock(hashtext('merchandising-grid'))`);
export async function bulkMerch(db: Database, input: unknown, actor: string, at: Date) {
  const { rows } = merchEdits.parse(input);
  return db.transaction(async (tx) => {
    await lock(tx);
    const edits = await apply(tx, rows);
    const [last] = await versions<Log>(tx, 'merchandising', 'catalog', at);
    return appendEdition(
      tx,
      'merchandising',
      'catalog',
      last?.version ?? 0,
      { actor, rows: edits, undone: false },
      'bulk edit',
      actor,
      at,
    );
  });
}
export async function undoBulk(db: Database, input: unknown, actor: string, at: Date) {
  const { id, version } = undoMerch.parse(input);
  return db.transaction(async (tx) => {
    await lock(tx);
    const entries = (await currentRecords<Log>(tx, 'merchandising', at)).sort(
        (a, b) => b.at.localeCompare(a.at) || b.id.localeCompare(a.id),
      ),
      last = entries[0];
    if (!last || last.id !== id || last.version !== version || last.value.undone)
      throw new ApiError(409, 'UNDO', 'Only the latest bulk edit can be undone.');
    const manual = await manualCollections(tx);
    for (const r of last.value.rows) {
      const membership = manual
        .filter((c) => c.record.pieces.includes(r.slug))
        .map((c) => c.record.id)
        .sort();
      if (membership.join('|') !== [...r.after.collections].sort().join('|'))
        throw new ApiError(409, 'UNDO', 'A collection membership changed after this edit.');
    }
    await apply(
      tx,
      last.value.rows.map((r) => ({ slug: r.slug, version: r.afterVersion, patch: r.before })),
    );
    return appendEdition(
      tx,
      'merchandising',
      id,
      version,
      { ...last.value, undone: true },
      'undo bulk edit',
      actor,
      at,
    );
  });
}
