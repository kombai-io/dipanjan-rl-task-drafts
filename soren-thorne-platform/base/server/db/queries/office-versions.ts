import { and, asc, desc, eq, lte, sql } from 'drizzle-orm';
import { officeEditions } from '../office-schema.ts';
import { ApiError } from '../../lib/errors.ts';
import { recordAudit, type Store, type Transaction } from './audit.ts';
export async function versions<T>(db: Store, domain: string, id: string, at: Date) {
  const rows = await db
    .select()
    .from(officeEditions)
    .where(
      and(
        eq(officeEditions.domain, domain),
        eq(officeEditions.recordId, id),
        lte(officeEditions.at, at),
      ),
    )
    .orderBy(desc(officeEditions.version));
  return rows.map((r) => ({
    version: r.version,
    at: r.at.toISOString(),
    actor: r.actor,
    action: r.action,
    value: r.value as T,
  }));
}
export async function currentRecords<T>(db: Store, domain: string, at: Date) {
  const rows = await db
    .selectDistinctOn([officeEditions.recordId])
    .from(officeEditions)
    .where(and(eq(officeEditions.domain, domain), lte(officeEditions.at, at)))
    .orderBy(asc(officeEditions.recordId), desc(officeEditions.version));
  return rows.map((row) => ({
    id: row.recordId,
    version: row.version,
    at: row.at.toISOString(),
    value: row.value as T,
  }));
}
export async function appendEdition<T>(
  tx: Transaction,
  domain: string,
  id: string,
  expected: number,
  value: T,
  action: string,
  actor: string,
  at: Date,
) {
  // A record with no previous edition also needs a lock during first publication.
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${domain}),hashtext(${id}))`);
  const [before] = await tx
    .select()
    .from(officeEditions)
    .where(and(eq(officeEditions.domain, domain), eq(officeEditions.recordId, id)))
    .orderBy(desc(officeEditions.version))
    .limit(1);
  if ((before?.version ?? 0) !== expected || (before && before.at > at))
    throw new ApiError(409, 'STALE', 'This record has changed. Refresh before saving.');
  const version = expected + 1;
  await tx
    .insert(officeEditions)
    .values({ domain, recordId: id, version, value, action, actor, at });
  await recordAudit(tx, {
    entity: domain,
    entityId: id,
    actor,
    action,
    at,
    before: before?.value ?? null,
    after: value,
  });
  return { version, value, at: at.toISOString(), action, actor };
}
