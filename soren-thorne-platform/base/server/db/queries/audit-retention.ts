import { and, count, desc, eq, lte, exists, sql } from 'drizzle-orm';
import { retentionChange, type RetentionSheet } from '@st/shared/contracts/retention';
import { shopDayKey } from '../../jobs/calendar.ts';
import { auditLog } from '../schema.ts';
import { archiveRuns, auditArchives } from '../retention-schema.ts';
import { versions, appendEdition } from './office-versions.ts';
import type { Database } from '../index.ts';
import type { Store } from './audit.ts';
const domain = 'audit-retention',
  policy = 'active';
const cutoff = (at: Date, days: number) => new Date(+at - days * 86400000);
async function policyAt(db: Store, at: Date) {
  const [row] = await versions<{ days: number }>(db, domain, policy, at);
  return { days: row?.value.days ?? 3650, version: row?.version ?? 0, changedAt: row?.at ?? null };
}
export function archivedAt(db: Store, at: Date) {
  return exists(
    db
      .select({ id: auditArchives.entry })
      .from(auditArchives)
      .where(and(eq(auditArchives.entry, auditLog.id), lte(auditArchives.at, at))),
  );
}
export async function retentionSheet(db: Database, at: Date): Promise<RetentionSheet> {
  const rule = await policyAt(db, at);
  const [[stats], logs] = await Promise.all([
    db
      .select({
        eligible:
          sql<number>`count(*) filter (where ${auditLog.at}<${cutoff(at, rule.days).toISOString()}::timestamptz and not ${archivedAt(db, at)})`.mapWith(
            Number,
          ),
        archived: sql<number>`count(*) filter (where ${archivedAt(db, at)})`.mapWith(Number),
      })
      .from(auditLog)
      .where(lte(auditLog.at, at)),
    db.select().from(archiveRuns).where(lte(archiveRuns.at, at)).orderBy(desc(archiveRuns.at)),
  ]);
  return {
    ...rule,
    ...stats,
    runs: logs.map((r) => ({ ...r, at: r.at.toISOString(), before: r.before.toISOString() })),
  };
}
export async function changeRetention(db: Database, body: unknown, actor: string, at: Date) {
  const { days, version } = retentionChange.parse(body);
  return db.transaction((tx) =>
    appendEdition(tx, domain, policy, version, { days }, 'set-age', actor, at),
  );
}
export function archiveAudit(db: Database, at: Date) {
  const month = shopDayKey(at).slice(0, 7);
  return db.transaction(async (tx) => {
    const { days } = await policyAt(tx, at),
      before = cutoff(at, days);
    const claimed = await tx
      .insert(archiveRuns)
      .values({ month, at, before, days, archived: 0 })
      .onConflictDoNothing()
      .returning();
    if (!claimed.length) return;
    await tx.execute(sql`insert into audit_archives(entry_id, archived_at)
 select id, ${at.toISOString()}::timestamptz from audit_log where at < ${before.toISOString()}::timestamptz
 on conflict (entry_id) do nothing`);
    const [{ archived }] = await tx
      .select({ archived: count() })
      .from(auditArchives)
      .where(eq(auditArchives.at, at));
    await tx.update(archiveRuns).set({ archived }).where(eq(archiveRuns.month, month));
    return { month, archived };
  });
}
