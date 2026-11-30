import { createHash, randomUUID } from 'node:crypto';
import { and, asc, desc, eq, inArray, lte } from 'drizzle-orm';
import { managerReceiptVariance, managerReturnCents } from '@st/shared/contracts/vendor-retail';
import type {
  CountInput,
  Delivery,
  ReceiveDelivery,
  ReturnInput,
  StockCount,
} from '@st/shared/contracts/vendor-retail';
import type { DeskListQuery } from '@st/shared/contracts/desk-operations';
import type { Stock } from '@st/shared/types';
import type { Database } from '../index.ts';
import { auditLog, products, staff } from '../schema.ts';
import { countDrafts, counterWrites } from '../desk-operations-schema.ts';
import { ApiError } from '../../lib/errors.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import { recordAudit, type Transaction } from './audit.ts';

export type CounterActor = { email: string; role: string; shopId: string | null };

/** Staff names by work email, for showing who did something. */
export async function staffNames(db: Database | Transaction, emails: (string | null)[]) {
  const wanted = [...new Set(emails.filter((email): email is string => Boolean(email)))];
  if (!wanted.length) return {};
  const rows = await db
    .select({ email: staff.email, name: staff.name })
    .from(staff)
    .where(inArray(staff.email, wanted));
  return Object.fromEntries(rows.map((row) => [row.email, row.name]));
}
export type Cell<T> = (row: T) => string | number;
export const counterColumns = <T>(columns: Record<string, Cell<T>>) => columns;

export function operationsPage<T>(
  source: T[],
  query: DeskListQuery,
  searchable: (row: T) => string,
  columns: Record<string, Cell<T>>,
  primary: string,
  defaultDirection: 'asc' | 'desc' = 'asc',
) {
  const term = query.q.toLocaleLowerCase();
  const rows = source.filter((row) => !term || searchable(row).toLocaleLowerCase().includes(term));
  const column =
    query.sort && Object.hasOwn(columns, query.sort) ? columns[query.sort] : columns[primary];
  const direction = (query.direction ?? defaultDirection) === 'desc' ? -1 : 1;
  rows.sort((a, b) => {
    const left = column(a);
    const right = column(b);
    return (
      direction *
      (typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left).localeCompare(String(right), 'en', { numeric: true }))
    );
  });
  const page = Math.min(query.page, Math.max(1, Math.ceil(rows.length / query.limit)));
  return {
    rows: rows.slice((page - 1) * query.limit, page * query.limit),
    page,
    total: rows.length,
    unfiltered: source.length,
    limit: query.limit,
  };
}

export function requireManager(user: CounterActor, message: string) {
  if (user.role !== 'manager') throw new ApiError(403, 'manager_required', message);
}

export async function counterWrite<T>(
  db: Database,
  action: string,
  key: string,
  actor: CounterActor,
  at: Date,
  payload: unknown,
  run: (tx: Transaction, vendorKey: string) => Promise<T>,
) {
  const id = createHash('sha256').update([action, actor.email, key].join('\n')).digest('hex');
  const fingerprint = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  return db.transaction(async (tx) => {
    const claimed = await tx
      .insert(counterWrites)
      .values({ key: id, fingerprint, actor: actor.email, at })
      .onConflictDoNothing()
      .returning();
    if (!claimed.length) {
      const [previous] = await tx.select().from(counterWrites).where(eq(counterWrites.key, id));
      if (previous?.fingerprint !== fingerprint)
        throw new ApiError(
          409,
          'idempotency_conflict',
          'This request changed during a retry. Start a new attempt.',
        );
      return previous.result as T;
    }
    const result = await run(tx, id);
    await tx.update(counterWrites).set({ result }).where(eq(counterWrites.key, id));
    return result;
  });
}

export function validateReceiptChanges(
  delivery: Delivery,
  lines: ReceiveDelivery['lines'],
  user: CounterActor,
) {
  const original = new Map(delivery.lines.map((line) => [line.id, line]));
  const needsManager = lines.some((line) => {
    const baseline = original.get(line.lineId);
    return (
      baseline &&
      Math.max(Math.abs(baseline.expected - line.received), line.damaged ?? 0) >
        managerReceiptVariance
    );
  });
  if (needsManager)
    requireManager(user, 'A manager must post a receipt with a variance over two units.');
}

export async function validateReturnApproval(
  vendor: ShopSystemClient,
  at: Date,
  input: Omit<ReturnInput, 'at'>,
  user: CounterActor,
) {
  const purchase = await vendor.purchase(input.purchaseId, at);
  const amount = input.lines.reduce(
    (total, row) =>
      total + (purchase.items.find((line) => line.id === row.lineId)?.price ?? 0) * row.qty * 100,
    0,
  );
  if (amount > managerReturnCents)
    requireManager(user, 'A manager must approve a return over $300.');
  return purchase;
}

export function receiptActivity(db: Database, id: string, at: Date) {
  return db
    .select({ id: auditLog.id, action: auditLog.action, at: auditLog.at, staffName: staff.name })
    .from(auditLog)
    .leftJoin(staff, eq(staff.email, auditLog.actor))
    .where(and(eq(auditLog.entity, 'delivery'), eq(auditLog.entityId, id), lte(auditLog.at, at)))
    .orderBy(desc(auditLog.at));
}

export async function catalogCountRows(db: Database, stock: Stock, shop: string) {
  const catalog = await db
    .select({ record: products.record })
    .from(products)
    .orderBy(asc(products.position));
  return catalog.flatMap(({ record }) =>
    Object.keys(stock[record.slug]?.[shop] ?? {}).map((size) => ({
      slug: record.slug,
      size,
      name: record.name,
      brand: record.brand,
      category: record.category,
    })),
  );
}

export type CountDraft = typeof countDrafts.$inferSelect;
export function readCountDrafts(db: Database, at: Date) {
  return db
    .select()
    .from(countDrafts)
    .where(lte(countDrafts.createdAt, at))
    .orderBy(desc(countDrafts.createdAt));
}
export async function findCountDraft(db: Database | Transaction, id: string, at: Date) {
  const [row] = await db
    .select()
    .from(countDrafts)
    .where(and(eq(countDrafts.id, id), lte(countDrafts.createdAt, at)));
  if (!row) throw new ApiError(404, 'count_not_found', 'This count sheet could not be found.');
  return row;
}

function countReview(lines: CountInput['lines'], stock: Stock, shop: string): StockCount['lines'] {
  return lines.map(({ slug, size, counted }, index) => {
    const expected = stock[slug]?.[shop]?.[size];
    if (expected === undefined)
      throw new ApiError(
        409,
        'size_not_available',
        'A size on this sheet is no longer available.',
        {
          ['lines.' + index]: 'Remove this size from the sheet.',
        },
      );
    return { slug, size, counted, expected };
  });
}

export async function startCountReview(
  db: Database,
  lines: CountInput['lines'],
  stock: Stock,
  shop: string,
  actor: CounterActor,
  at: Date,
) {
  const review = countReview(lines, stock, shop);
  return db.transaction(async (tx) => {
    const [after] = await tx
      .insert(countDrafts)
      .values({ id: randomUUID(), lines: review, preparedBy: actor.email, createdAt: at })
      .returning();
    await recordAudit(tx, {
      actor: actor.email,
      at,
      action: 'reviewed',
      entity: 'stock-count',
      entityId: after.id,
      before: null,
      after,
    });
    return after;
  });
}

export async function refreshCountReview(
  db: Database,
  id: string,
  version: number,
  stock: Stock,
  shop: string,
  actor: CounterActor,
  at: Date,
) {
  return db.transaction(async (tx) => {
    const before = await findCountDraft(tx, id, at);
    if (before.version !== version || before.postedAt)
      throw new ApiError(409, 'stale_count', 'The count sheet changed. Reload it first.');
    const [after] = await tx
      .update(countDrafts)
      .set({ lines: countReview(before.lines, stock, shop), version: version + 1 })
      .where(and(eq(countDrafts.id, id), eq(countDrafts.version, version)))
      .returning();
    if (!after) throw new ApiError(409, 'stale_count', 'The count sheet changed. Reload it first.');
    await recordAudit(tx, {
      actor: actor.email,
      at,
      action: 'review-refreshed',
      entity: 'stock-count',
      entityId: id,
      before,
      after,
    });
    return after;
  });
}

export async function approveCount(
  tx: Transaction,
  vendor: ShopSystemClient,
  id: string,
  version: number,
  shop: string,
  actor: CounterActor,
  at: Date,
  key: string,
) {
  requireManager(actor, 'Only a manager can approve and post a count.');
  const [before] = await tx
    .select()
    .from(countDrafts)
    .where(and(eq(countDrafts.id, id), lte(countDrafts.createdAt, at)))
    .for('update');
  if (!before) throw new ApiError(404, 'count_not_found', 'This count sheet could not be found.');
  if (before.version !== version || before.postedAt)
    throw new ApiError(409, 'stale_count', 'The count sheet changed. Reload it first.');
  const posted = await vendor.postCount({ shop, lines: before.lines }, at, key);
  const [after] = await tx
    .update(countDrafts)
    .set({ version: version + 1, postedAt: at, postedBy: actor.email, vendorCountId: posted.id })
    .where(eq(countDrafts.id, id))
    .returning();
  await recordAudit(tx, {
    actor: actor.email,
    at,
    action: 'posted',
    entity: 'stock-count',
    entityId: id,
    before,
    after,
  });
  return after;
}

export function countDraftAt(row: CountDraft, at: Date) {
  if (!row.postedAt || row.postedAt <= at) return row;
  return { ...row, postedAt: null, postedBy: null, vendorCountId: null };
}
