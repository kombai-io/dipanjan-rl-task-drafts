import { and, asc, eq, lte, or } from 'drizzle-orm';
import { pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import type { ProviderEvent } from '@st/shared/contracts/provider';
import type { Database } from '../index.ts';
import { ApiError } from '../../lib/errors.ts';
export const receipts = pgTable('provider_receipts', {
  id: text().primaryKey(),
  messageId: text('message_id').notNull(),
  clientId: text('client_id').notNull(),
  status: text().$type<ProviderEvent['status']>().notNull(),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull(),
  receivedAt: timestamp('received_at', { withTimezone: true }).notNull(),
  reason: text(),
  recipient: text().notNull(),
  kind: text().$type<ProviderEvent['kind']>().notNull(),
});
export async function acceptReceipt(db: Database, event: ProviderEvent, receivedAt: Date) {
  const { at, ...fields } = event;
  const [created] = await db
    .insert(receipts)
    .values({ ...fields, occurredAt: new Date(at), receivedAt })
    .onConflictDoNothing()
    .returning();
  if (created) return true;
  const [found] = await db.select().from(receipts).where(eq(receipts.id, event.id));
  if (
    !found ||
    found.status !== event.status ||
    found.clientId !== event.clientId ||
    found.messageId !== event.messageId ||
    +found.occurredAt !== Date.parse(at) ||
    found.recipient !== event.recipient ||
    found.kind !== event.kind ||
    found.reason !== event.reason
  )
    throw new ApiError(
      409,
      'RECEIPT_CONFLICT',
      'The event reference belongs to a different receipt.',
    );
  return false;
}
export async function receiptHistory(db: Database, id: string, at: Date): Promise<ProviderEvent[]> {
  const rows = await db
    .select()
    .from(receipts)
    .where(
      and(or(eq(receipts.clientId, id), eq(receipts.messageId, id)), lte(receipts.occurredAt, at)),
    )
    .orderBy(asc(receipts.occurredAt), asc(receipts.id));
  return rows.map(({ occurredAt, receivedAt: _received, ...evt }) => ({
    ...evt,
    at: occurredAt.toISOString(),
  }));
}
