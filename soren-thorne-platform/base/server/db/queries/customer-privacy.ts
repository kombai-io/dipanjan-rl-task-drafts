import { randomUUID } from 'node:crypto';
import { and, desc, eq, gt, isNull, lte } from 'drizzle-orm';
import type { CustomerProfile } from '@st/shared/contracts/session';
import type { DataExport } from '@st/shared/contracts/customer-notifications';
import type { Database } from '../index.ts';
import { customers, customerSessions, customerSignInLinks, savedPieces } from '../schema.ts';
import {
  accountDeletion,
  dataExports,
  newsletterMembers,
  notificationPreferences,
} from '../customer-notification-schema.ts';
import { ApiError } from '../../lib/errors.ts';
import { enqueueJob } from '../../jobs/queue.ts';
import { fitProfiles } from './customer-fit.ts';
import { recordAudit } from './audit.ts';
import { makeToken, tokenHash } from './customer-notifications.ts';

type ExportRow = typeof dataExports.$inferSelect;

function exportStatus(row: ExportRow): DataExport {
  return {
    id: row.id,
    requestedAt: row.requestedAt.toISOString(),
    readyAt: row.readyAt?.toISOString() ?? null,
    status: row.status,
  };
}

export async function latestDataExport(db: Database, customerId: string, at: Date) {
  const [row] = await db
    .select()
    .from(dataExports)
    .where(and(eq(dataExports.customerId, customerId), lte(dataExports.requestedAt, at)))
    .orderBy(desc(dataExports.requestedAt))
    .limit(1);
  return row ? exportStatus(row) : null;
}

export async function beginDataExport(db: Database, customer: CustomerProfile, at: Date) {
  return db.transaction(async (tx) => {
    await tx
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, customer.id))
      .for('update');
    const [pending] = await tx
      .select()
      .from(dataExports)
      .where(
        and(
          eq(dataExports.customerId, customer.id),
          eq(dataExports.status, 'queued'),
          lte(dataExports.requestedAt, at),
        ),
      )
      .orderBy(desc(dataExports.requestedAt))
      .limit(1);
    if (pending) return exportStatus(pending);
    const [row] = await tx
      .insert(dataExports)
      .values({
        id: randomUUID(),
        customerId: customer.id,
        requestedAt: at,
        status: 'queued',
      })
      .returning();
    await enqueueJob(
      tx,
      {
        kind: 'data-export',
        key: 'data-export/' + row.id,
        runAt: at,
        payload: { id: row.id, customerId: customer.id },
      },
      at,
    );
    const after = exportStatus(row);
    await recordAudit(tx, {
      actor: customer.id,
      entity: 'data-export',
      entityId: row.id,
      action: 'request',
      at,
      before: null,
      after,
    });
    return after;
  });
}

export async function exportDownload(db: Database, customerId: string, id: string, at: Date) {
  const [record] = await db
    .select({ document: dataExports.document })
    .from(dataExports)
    .where(
      and(
        eq(dataExports.customerId, customerId),
        eq(dataExports.id, id),
        eq(dataExports.status, 'ready'),
        lte(dataExports.readyAt, at),
      ),
    );
  if (!record?.document)
    throw new ApiError(404, 'EXPORT_UNAVAILABLE', 'The download is unavailable.');
  return record.document;
}

export async function beginDeletion(db: Database, customer: CustomerProfile, at: Date) {
  const token = makeToken();
  const expiresAt = new Date(at.getTime() + 24 * 60 * 60_000);
  await db.transaction(async (tx) => {
    await tx
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, customer.id))
      .for('update');
    await tx
      .delete(accountDeletion)
      .where(and(eq(accountDeletion.customerId, customer.id), isNull(accountDeletion.usedAt)));
    await tx
      .insert(accountDeletion)
      .values({ tokenHash: tokenHash(token), customerId: customer.id, requestedAt: at, expiresAt });
    await recordAudit(tx, {
      actor: customer.id,
      entity: 'account',
      entityId: customer.id,
      action: 'request-deletion',
      at,
      before: null,
      after: { expiresAt },
    });
  });
  return token;
}

export async function confirmDeletion(db: Database, token: string, at: Date) {
  return db.transaction(async (tx) => {
    const tokenQuery = and(
      eq(accountDeletion.tokenHash, tokenHash(token)),
      lte(accountDeletion.requestedAt, at),
      gt(accountDeletion.expiresAt, at),
      isNull(accountDeletion.usedAt),
    );
    const [request] = await tx.select().from(accountDeletion).where(tokenQuery);
    if (!request) throw new ApiError(404, 'DELETION_LINK', 'Please request a fresh deletion link.');
    const [customer] = await tx
      .select()
      .from(customers)
      .where(eq(customers.id, request.customerId))
      .for('update');
    const [confirmed] = await tx
      .update(accountDeletion)
      .set({ usedAt: at })
      .where(tokenQuery)
      .returning();
    if (!confirmed)
      throw new ApiError(404, 'DELETION_LINK', 'Please request a fresh deletion link.');
    await tx.delete(customerSessions).where(eq(customerSessions.customerId, customer.id));
    await tx.delete(customerSignInLinks).where(eq(customerSignInLinks.customerId, customer.id));
    await tx.delete(fitProfiles).where(eq(fitProfiles.customerId, customer.id));
    await tx.delete(savedPieces).where(eq(savedPieces.customerId, customer.id));
    await tx.delete(dataExports).where(eq(dataExports.customerId, customer.id));
    await tx
      .delete(notificationPreferences)
      .where(eq(notificationPreferences.customerId, customer.id));
    await tx.delete(newsletterMembers).where(eq(newsletterMembers.email, customer.email));
    await tx
      .update(customers)
      .set({
        email: 'deleted-' + randomUUID() + '@account.invalid',
        name: 'Closed account',
        phone: '',
        savedSizes: [],
      })
      .where(eq(customers.id, customer.id));
    await recordAudit(tx, {
      actor: customer.id,
      entity: 'account',
      entityId: customer.id,
      action: 'delete',
      at,
      before: { access: 'active' },
      after: { access: 'closed' },
    });
  });
}
