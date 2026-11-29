import { randomUUID } from 'node:crypto';
import { and, eq, lte, desc } from 'drizzle-orm';
import { z } from 'zod';
import {
  callbackDetails,
  callbackList,
  createCallback,
  type CallbackRecord,
  type CallbackChange,
} from '@st/shared/contracts/customer-request';
import type { Database } from '../index.ts';
import { requestVersions } from '../customer-request-schema.ts';
import source from '../seed/customer-requests.json';
import { recordAudit, type Store } from './audit.ts';
import { confirmOwner } from './desk-issues.ts';
import { counterWrite, operationsPage, type CounterActor } from './desk-retail.ts';
import { ApiError } from '../../lib/errors.ts';

type Actor = CounterActor & { shopId: string };
export async function seedCustomerRequests(db: Store) {
  const seed = callbackDetails
    .extend({ id: z.string(), at: z.coerce.date(), shopId: z.string(), note: z.string() })
    .array()
    .parse(source);
  await db
    .insert(requestVersions)
    .values(
      seed.map(({ id, at, shopId, note, ...details }) => ({
        id,
        version: 1,
        at,
        shopId,
        actor: details.owner,
        body: note,
        record: { ...details, id, version: 1, status: 'open' as const, outcome: '' },
      })),
    )
    .onConflictDoNothing();
}
export async function callbackPage(
  db: Database,
  shop: string,
  at: Date,
  query: z.infer<typeof callbackList>,
) {
  const snapshots = await db
    .selectDistinctOn([requestVersions.id], { record: requestVersions.record })
    .from(requestVersions)
    .where(and(eq(requestVersions.shopId, shop), lte(requestVersions.at, at)))
    .orderBy(requestVersions.id, desc(requestVersions.version));
  const rows = snapshots
    .map((r) => r.record)
    .filter(
      (row) =>
        (query.status === 'all' || query.status === row.status) &&
        (!query.owner || row.owner === query.owner),
    );
  return operationsPage(
    rows,
    query,
    (r) => [r.customer, r.phone, r.piece, r.size, r.owner, r.outcome].join(' '),
    {
      customer: (r) => r.customer,
      piece: (r) => r.piece,
      size: (r) => r.size,
      owner: (r) => r.owner,
      due: (r) => r.due,
      status: (r) => r.status,
    },
    'due',
  );
}
export async function readCallback(db: Store, id: string, shop: string, at: Date) {
  const rows = await db
    .select()
    .from(requestVersions)
    .where(
      and(
        eq(requestVersions.id, id),
        eq(requestVersions.shopId, shop),
        lte(requestVersions.at, at),
      ),
    )
    .orderBy(requestVersions.version);
  const last = rows.at(-1);
  if (!last)
    throw new ApiError(404, 'request_not_found', 'This customer request could not be found.');
  return {
    request: last.record,
    thread: rows.map((row) => ({
      version: row.version,
      at: row.at.toISOString(),
      actor: row.actor,
      body: row.body,
    })),
  };
}
export function newCallback(
  db: Database,
  actor: Actor,
  at: Date,
  input: z.infer<typeof createCallback>,
) {
  const { key, note, ...details } = input;
  return counterWrite(
    db,
    'customer-request',
    key,
    actor,
    at,
    { shop: actor.shopId, ...details, note },
    async (tx) => {
      await confirmOwner(tx, actor.shopId, details.owner, 'owner');
      const id = 'CR-' + randomUUID();
      const record: CallbackRecord = { ...details, id, version: 1, status: 'open', outcome: '' };
      await tx.insert(requestVersions).values({
        id,
        version: 1,
        shopId: actor.shopId,
        actor: actor.email,
        at,
        record,
        body: note,
      });
      await recordAudit(tx, {
        actor: actor.email,
        action: 'create',
        entity: 'customer-request',
        entityId: id,
        at,
        before: null,
        after: record,
      });
      return record;
    },
  );
}
export function updateCallback(
  db: Database,
  id: string,
  actor: Actor,
  at: Date,
  change: CallbackChange,
) {
  return db.transaction(async (tx) => {
    const { request: before } = await readCallback(tx, id, actor.shopId, at);
    const conflict = () =>
      new ApiError(
        409,
        'request_changed',
        'This request has changed. Reload the thread and try again.',
      );
    if (before.version !== change.version) throw conflict();
    if (before.status === 'closed')
      throw new ApiError(409, 'request_closed', 'This call-back is closed.');
    const after = { ...before, version: before.version + 1 };
    let body: string;
    switch (change.action) {
      case 'assign':
        await confirmOwner(tx, actor.shopId, change.owner, 'owner');
        after.owner = change.owner;
        after.due = change.due;
        body = 'Assigned to ' + change.owner + ', due ' + change.due + '.';
        break;
      case 'close':
        after.status = 'closed';
        after.outcome = change.outcome;
        body = change.outcome;
        break;
      case 'note':
        body = change.note;
        break;
    }
    const inserted = await tx
      .insert(requestVersions)
      .values({
        id,
        version: after.version,
        shopId: actor.shopId,
        actor: actor.email,
        at,
        record: after,
        body,
      })
      .onConflictDoNothing()
      .returning();
    if (!inserted.length) throw conflict();
    await recordAudit(tx, {
      actor: actor.email,
      action: change.action,
      entity: 'customer-request',
      entityId: id,
      at,
      before,
      after: { ...after, body },
    });
    return readCallback(tx, id, actor.shopId, at);
  });
}
