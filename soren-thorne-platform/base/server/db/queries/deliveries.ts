import {
  and,
  asc,
  count,
  desc,
  eq,
  getTableColumns,
  gte,
  ilike,
  lt,
  lte,
  or,
  sql,
} from 'drizzle-orm';
import { phoneKey } from '@st/shared/contracts/account';
import { shopTime } from '@st/shared/time';
import type { z } from 'zod';
import type { HemTicket } from '@st/shared/contracts/hems';
import type { DeliveryOutcome, Message, deliveryQuery } from '@st/shared/contracts/messages';
import { deliverEnvelope, type Delivery } from '../../notifications/outbox.ts';
import type { Database } from '../index.ts';
import { customers, messageDeliveries } from '../schema.ts';
import { receipts } from './provider-receipts.ts';
import { recordAudit, type Transaction } from './audit.ts';

export async function attemptDelivery(tx: Transaction, row: Delivery, attempts = 1) {
  try {
    await deliverEnvelope(row);
  } catch {
    await tx
      .update(messageDeliveries)
      .set({
        status: 'failed',
        attempts,
        lastError: 'The messaging provider could not accept this delivery.',
      })
      .where(eq(messageDeliveries.id, row.id));
    return false;
  }
  if (attempts > 1)
    await tx
      .update(messageDeliveries)
      .set({ status: 'sent', attempts, lastError: null, sentAt: row.sentAt })
      .where(eq(messageDeliveries.id, row.id));
  return true;
}

export async function storeHemMessages(tx: Transaction, ticket: HemTicket, messages: Message[]) {
  for (const message of messages) {
    const [row] = await tx
      .insert(messageDeliveries)
      .values({
        ...message,
        id: ticket.ref + '/' + message.name,
        recipient: ticket.phone,
        locale: ticket.locale,
        ref: ticket.ref,
        sentAt: message.sendAt,
      })
      .onConflictDoNothing()
      .returning();
    if (row) await attemptDelivery(tx, row);
  }
}

/** The delivery's outcome: the platform's own failure, else the provider's latest receipt. */
function deliveryOutcome(at: Date) {
  const d = messageDeliveries;
  const latest = sql`(select ${receipts.status} from ${receipts} where ${receipts.clientId} = ${d.id} and ${receipts.occurredAt} <= ${at.toISOString()}::timestamptz order by ${receipts.occurredAt} desc, ${receipts.id} desc limit 1)`;
  return sql<DeliveryOutcome>`case when ${d.status} = 'failed' then 'failed' when ${latest} in ('delivered', 'bounced', 'failed') then ${latest} else 'sent' end`;
}

export async function deliveryPage(db: Database, query: z.infer<typeof deliveryQuery>, at: Date) {
  const d = messageDeliveries;
  const outcome = deliveryOutcome(at);
  const needle = '%' + query.q.replace(/[\\%_]/g, '\\$&') + '%';
  const time = lte(d.sentAt, at);
  const from = query.from ? shopTime(query.from + 'T00:00') : undefined;
  const until = query.to ? shopTime(query.to + 'T00:00') : undefined;
  const where = and(
    time,
    query.kind && eq(d.kind, query.kind),
    query.locale && eq(d.locale, query.locale),
    query.status === 'failed'
      ? sql`${outcome} in ('failed', 'bounced')`
      : query.status
        ? sql`${outcome} = ${query.status}`
        : undefined,
    from ? gte(d.sentAt, from) : undefined,
    until ? lt(d.sentAt, new Date(+until + 86400000)) : undefined,
    query.q
      ? (or(ilike(d.ref, needle), ilike(d.recipient, needle), ilike(d.name, needle)) ?? undefined)
      : undefined,
  );
  const [matched, visible] = await Promise.all([
    db.select({ n: count() }).from(d).where(where),
    db.select({ n: count() }).from(d).where(time),
  ]);
  const total = matched[0].n;
  const pageSize = query.pageSize;
  const page = Math.min(query.page, Math.max(1, Math.ceil(total / pageSize)));
  const offset = query.offset ?? (page - 1) * pageSize;
  const sort = query.dir === 'asc' ? asc : desc;
  const found = await db
    .select({ ...getTableColumns(d), outcome })
    .from(d)
    .where(where)
    .orderBy(query.sort === 'status' ? sort(outcome) : sort(d[query.sort]), sort(d.id))
    .limit(pageSize)
    .offset(offset);
  const people = found.length
    ? await db
        .select({ id: customers.id, email: customers.email, phone: customers.phone })
        .from(customers)
        .where(lte(customers.joinedAt, at))
    : [];
  const byEmail = new Map(people.map((p) => [p.email.toLowerCase(), p.id]));
  const byPhone = new Map(people.map((p) => [phoneKey(p.phone), p.id]));
  const rows = found.map((row) => ({
    ...row,
    customerId:
      byEmail.get(row.recipient.toLowerCase()) ??
      (row.kind === 'text' ? byPhone.get(phoneKey(row.recipient)) : undefined) ??
      null,
  }));
  return {
    rows,
    total,
    page,
    pageSize,
    unfiltered: visible[0].n,
    next: offset + pageSize < total ? offset + pageSize : null,
  };
}

export async function retryDelivery(db: Database, id: string, actor: string, at: Date) {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(messageDeliveries)
      .where(and(eq(messageDeliveries.id, id), lte(messageDeliveries.sentAt, at)))
      .for('update');
    if (!row) return;
    if (row.status === 'sent') return row;
    await attemptDelivery(tx, { ...row, sentAt: at }, row.attempts + 1);
    const [after] = await tx.select().from(messageDeliveries).where(eq(messageDeliveries.id, id));
    await recordAudit(tx, {
      actor,
      action: 'retry',
      entity: 'message',
      entityId: id,
      at,
      before: row,
      after,
    });
    return after;
  });
}
