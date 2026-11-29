import { brands as labels } from '@st/shared/labels';
import { readFileSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import { and, eq } from 'drizzle-orm';
import { styledImages } from '@st/shared/catalog-style';
import {
  catalogSlug,
  publicEventSlug,
  type Product,
  type ShopEvent,
} from '@st/shared/contracts/catalog';
import {
  officeBrand,
  officeCollection,
  officePost,
  type OfficeBrand,
  type OfficeCollection,
  type OfficeEvent,
  type OfficePost,
  type OfficeProductEdit,
  type OfficeRecord,
} from '@st/shared/contracts/office-catalog';
import type { Store } from '../db/queries/audit.ts';
import { serverRoot, type Database } from '../db/index.ts';
import { events, officeRecords, products } from '../db/schema.ts';
import { localizedPiece } from '../lib/merchandise.ts';
import collectionSeed from '../db/seed/collections.json';
import journalSeed from '../db/seed/journal.json';

type Kind = 'product' | 'brand' | 'collection' | 'journal' | 'event';
type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];

type CopyBooks = {
  brands: Record<string, string>;
  product: Record<string, string>;
  catalog: Record<string, string>;
};
function readCopy<T>(locale: 'en' | 'es', name: string): T {
  return JSON.parse(
    readFileSync(join(serverRoot, '../apps/web/src/i18n', locale, name + '.json'), 'utf8'),
  ) as T;
}

const copyBooks = new Map<string, CopyBooks>();
function copyBook(locale: 'en' | 'es'): CopyBooks {
  const cached = copyBooks.get(locale);
  if (cached) return cached;
  const copy = {
    brands: readCopy<{ brands: Record<string, string> }>(locale, 'merchandise').brands,
    product: readCopy<Record<string, string>>(locale, 'product'),
    catalog: readCopy<Record<string, string>>(locale, 'catalog'),
  };
  copyBooks.set(locale, copy);
  return copy;
}
let eventCopy: Record<string, OfficeEvent['spanish']>;
const posts = officePost.array().parse(journalSeed);
const collectionCategories = [
  ['knitwear', 'knitwear', ['Knitwear']],
  ['outerwear', 'outerwear', ['Outerwear']],
  ['trousers', 'trousers', ['Trousers', 'Denim']],
  ['skirts-dresses', 'skirts', ['Skirts', 'Dresses']],
  ['shirts-tops', 'shirts', ['Shirts', 'Tops']],
  ['accessories', 'accessories', ['Accessories', 'Shoes']],
  ['cold-weather', 'coldWeather', ['Knitwear', 'Outerwear']],
] as const;

export async function listProducts(db: Store) {
  return (await db.select().from(products).orderBy(products.position)).map((row) => row.record);
}

export async function readProduct(db: Store, id: string) {
  const [row] = await db
    .select({ record: products.record, revision: officeRecords.revision })
    .from(products)
    .leftJoin(officeRecords, and(eq(officeRecords.kind, 'product'), eq(officeRecords.id, id)))
    .where(eq(products.slug, id));
  if (!row) return;
  return { id, revision: row.revision ?? 0, record: row.record };
}

export function productForOffice(record: Product) {
  const spanish = localizedPiece(record, 'es');
  const { name, color, description, details, materials, care, origin } = spanish;
  const inherited = styledImages[record.slug];
  const gallery =
    record.gallery ??
    (inherited
      ? [
          {
            src: inherited.src,
            alt: copyBook('en').product[inherited.key],
            spanishAlt: copyBook('es').product[inherited.key],
          },
        ]
      : []);
  return {
    ...record,
    gallery,
    spanish: { name, color, description, details, materials, care, origin },
  };
}

export function applyProductEdit(product: Product, edit: OfficeProductEdit): Product {
  switch (edit.section) {
    case 'details': {
      const { section, spanish, ...fields } = edit;
      return { ...product, ...fields, spanish: { ...product.spanish, ...spanish } };
    }
    case 'variant':
      return {
        ...product,
        color: edit.color,
        swatch: edit.swatch,
        spanish: { ...product.spanish, color: edit.spanishColor },
      };
    case 'sizes':
      return { ...product, sizes: edit.sizes };
    case 'images':
      return { ...product, image: edit.image, gallery: edit.gallery };
  }
}

export async function listBrands(db: Store, rows?: Product[]): Promise<OfficeBrand[]> {
  rows ??= await listProducts(db);
  const names = [
    ...new Set([...rows.map((row) => row.brand), ...labels.map((label) => label.name)]),
  ].sort((a, b) => a.localeCompare(b));
  const en = copyBook('en');
  const es = copyBook('es');
  return names.map((name) =>
    officeBrand.parse({
      ...labels.find((label) => label.name === name),
      id: catalogSlug(name),
      name,
      note: en.brands[name] ?? en.product.brandIntro.replace('{{brand}}', name),
      spanishNote: es.brands[name] ?? es.product.brandIntro.replace('{{brand}}', name),
    }),
  );
}

export function listCollections(): OfficeCollection[] {
  const en = copyBook('en').catalog;
  const es = copyBook('es').catalog;
  return officeCollection.array().parse([
    ...collectionCategories.map(([id, key, categories]) => ({
      id,
      title: en[key],
      spanishTitle: es[key],
      rule: 'category',
      categories,
    })),
    {
      id: 'winter-edit',
      title: en.winterEdit,
      spanishTitle: es.winterEdit,
      rule: 'manual',
      pieces: collectionSeed['winter-edit'],
    },
    { id: 'new-arrivals', title: en.arrivals, spanishTitle: es.arrivals, rule: 'new' },
  ]);
}

export function listPosts(): OfficePost[] {
  return posts;
}

export function officeEventRecord(event: ShopEvent): OfficeEvent {
  const slug = publicEventSlug(event);
  eventCopy ??= readCopy<{ eventItems: Record<string, OfficeEvent['spanish']> }>(
    'es',
    'public',
  ).eventItems;
  return { ...event, slug, spanish: event.spanish ?? eventCopy[slug] ?? { title: '', note: '' } };
}

export async function listEvents(db: Store) {
  const rows = await db.select().from(events).orderBy(events.position);
  const revisions = await db.select().from(officeRecords).where(eq(officeRecords.kind, 'event'));
  const revisionById = new Map(revisions.map((row) => [row.id, row.revision]));
  return rows
    .map((row) => ({
      id: String(row.position),
      record: officeEventRecord(row.record),
      revision: revisionById.get(String(row.position)) ?? 0,
    }))
    .sort((first, second) => first.record.date.localeCompare(second.record.date));
}

export async function readEvent(db: Store, id: string) {
  if (!/^(0|[1-9]\d{0,9})$/.test(id) || Number(id) > 2_147_483_647) return;
  const [row] = await db
    .select({ record: events.record, revision: officeRecords.revision })
    .from(events)
    .leftJoin(officeRecords, and(eq(officeRecords.kind, 'event'), eq(officeRecords.id, id)))
    .where(eq(events.position, Number(id)));
  return row && { id, revision: row.revision ?? 0, record: officeEventRecord(row.record) };
}

export async function listRevised<T>(
  db: Store,
  kind: Kind,
  base: T[],
  key: (record: T) => string,
): Promise<OfficeRecord<T>[]> {
  const updates = await db.select().from(officeRecords).where(eq(officeRecords.kind, kind));
  const byId = new Map(updates.map((update) => [update.id, update]));
  const revised = base.map((record) => {
    const id = key(record);
    const update = byId.get(id);
    return {
      id,
      revision: update?.revision ?? 0,
      record: update
        ? kind === 'brand'
          ? { ...record, ...(update.record as T) }
          : (update.record as T)
        : record,
    };
  });
  // Posts first published from the office follow the seeded ones.
  const known = new Set(revised.map((row) => row.id));
  for (const update of updates)
    if (kind === 'journal' && !known.has(update.id))
      revised.push({ id: update.id, revision: update.revision, record: update.record as T });
  return revised;
}

export async function saveRecord<T>(
  db: Store,
  kind: Kind,
  id: string,
  expected: number,
  record: T,
  apply?: (tx: Transaction) => Promise<void>,
): Promise<OfficeRecord<T> | undefined> {
  return db.transaction(async (tx) => {
    const next = { revision: expected + 1, record: apply ? {} : record };
    const saved =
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
    if (!saved.length) return;
    await apply?.(tx);
    return { id, revision: next.revision, record };
  });
}

export async function saveProduct(db: Store, id: string, expected: number, product: Product) {
  return saveRecord(db, 'product', id, expected, product, async (tx) => {
    await tx.update(products).set({ record: product }).where(eq(products.slug, id));
  });
}

export async function saveEvent(db: Store, id: string, expected: number, record: OfficeEvent) {
  return saveRecord(db, 'event', id, expected, record, async (tx) => {
    await tx
      .update(events)
      .set({ record })
      .where(eq(events.position, Number(id)));
  });
}

export function localImagePath(path: string) {
  return join(serverRoot, '..', 'public', path);
}

export async function missingImages(paths: string[]) {
  const missing = await Promise.all(
    [...new Set(paths)].map(async (path) => {
      const file = await stat(localImagePath(path)).catch(() => undefined);
      return file?.isFile() ? null : path;
    }),
  );
  return missing.filter((path) => path !== null);
}
