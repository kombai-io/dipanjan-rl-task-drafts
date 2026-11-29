import { and, eq, lte } from 'drizzle-orm';
import { pgTable, primaryKey, text, timestamp } from 'drizzle-orm/pg-core';
import { catalogSlug } from '@st/shared/contracts/catalog';
import type {
  BrandFit,
  FitLabel,
  FitPreference,
  fitPreferencesQuery,
} from '@st/shared/contracts/customer-fit';
import type { z } from 'zod';
import type { Database } from '../index.ts';
import { customers, products } from '../schema.ts';
import { recordAudit, type Store } from './audit.ts';
import { ApiError } from '../../lib/errors.ts';

export const fitProfiles = pgTable(
  'customer_fit_profile',
  {
    customerId: text('customer_id')
      .notNull()
      .references(() => customers.id),
    brand: text().notNull(),
    size: text().notNull(),
    note: text().notNull().default(''),
    changedAt: timestamp('changed_at', { withTimezone: true }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.customerId, table.brand] })],
);

async function labels(db: Store) {
  const found = new Map<string, FitLabel>();
  for (const { piece } of await db.select({ piece: products.record }).from(products)) {
    const id = catalogSlug(piece.brand);
    const label = found.get(id) ?? { id, name: piece.brand, sizes: [] };
    for (const size of piece.sizes) if (!label.sizes.includes(size)) label.sizes.push(size);
    found.set(id, label);
  }
  return found;
}

function view(row: typeof fitProfiles.$inferSelect, name: string): BrandFit {
  return {
    brand: row.brand,
    name,
    size: row.size,
    note: row.note,
    changedAt: row.changedAt.toISOString(),
  };
}

export async function fitPreferences(
  db: Database,
  customerId: string,
  at: Date,
  query: z.infer<typeof fitPreferencesQuery>,
) {
  const [known, rows] = await Promise.all([
    labels(db),
    db
      .select()
      .from(fitProfiles)
      .where(and(eq(fitProfiles.customerId, customerId), lte(fitProfiles.changedAt, at))),
  ]);
  const options = [...known.values()].sort((a, b) => a.name.localeCompare(b.name));
  const q = query.q.toLowerCase();
  const stored = rows.map((row) => view(row, known.get(row.brand)?.name ?? row.brand));
  const matched = stored.filter(
    (row) =>
      (!query.size || row.size === query.size) &&
      (!q ||
        [row.brand, row.name, row.note, row.size].some((value) => value.toLowerCase().includes(q))),
  );
  const value = (row: BrandFit) =>
    query.sort === 'date' ? row.changedAt : query.sort === 'size' ? row.size : row.name;
  const order = query.direction === 'desc' ? -1 : 1;
  matched.sort((a, b) => order * value(a).localeCompare(value(b), undefined, { numeric: true }));
  const page = Math.min(query.page ?? 1, Math.max(1, Math.ceil(matched.length / query.pageSize)));
  const start = (page - 1) * query.pageSize;
  return {
    rows: matched.slice(start, start + query.pageSize),
    total: matched.length,
    unfilteredTotal: rows.length,
    page,
    pageSize: query.pageSize,
    labels: options,
  };
}

export async function fitHint(db: Store, customerId: string, brand: string, at: Date) {
  const [row] = await db
    .select({ size: fitProfiles.size })
    .from(fitProfiles)
    .where(
      and(
        eq(fitProfiles.customerId, customerId),
        eq(fitProfiles.brand, brand),
        lte(fitProfiles.changedAt, at),
      ),
    );
  return row ?? null;
}

export function writeFit(
  db: Database,
  customerId: string,
  brand: string,
  input: FitPreference | null,
  at: Date,
) {
  return db.transaction(async (tx) => {
    const known = (await labels(tx)).get(brand);
    if (input && !known)
      throw new ApiError(400, 'FIT_BRAND', 'Choose a brand from the list.', {
        brand: 'Choose a brand.',
      });
    if (input && !known?.sizes.includes(input.size))
      throw new ApiError(400, 'FIT_SIZE', 'Choose a size from this label.', {
        size: 'Choose a size.',
      });
    await tx
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, customerId))
      .for('update');
    const key = and(eq(fitProfiles.customerId, customerId), eq(fitProfiles.brand, brand));
    const [before] = await tx.select().from(fitProfiles).where(key);
    let after: BrandFit | null = null;
    if (input) {
      const [row] = await tx
        .insert(fitProfiles)
        .values({ customerId, brand, ...input, changedAt: at })
        .onConflictDoUpdate({
          target: [fitProfiles.customerId, fitProfiles.brand],
          set: { ...input, changedAt: at },
        })
        .returning();
      after = view(row, known!.name);
    } else {
      await tx.delete(fitProfiles).where(key);
    }
    await recordAudit(tx, {
      actor: customerId,
      entity: 'fit-preference',
      entityId: brand,
      action: input ? 'save' : 'remove',
      at,
      before: before ? view(before, known?.name ?? brand) : null,
      after,
    });
    return after;
  });
}
