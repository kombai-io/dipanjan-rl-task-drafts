import { archivedAt } from './audit-retention.ts';
import { not } from 'drizzle-orm';
import { and, asc, count, desc, gte, ilike, lte, or } from 'drizzle-orm';
import { shopTime } from '@st/shared/time';
import { auditFilters } from '@st/shared/contracts/office-operations';
import { auditLog } from '../schema.ts';
import type { Database } from '../index.ts';
export async function auditHistory(db: Database, query: unknown, at: Date) {
  const { archive, actor, record, from, to, page, pageSize, sort, dir, q } =
    auditFilters.parse(query);
  const match = (text: string) => '%' + text.replace(/[\\%_]/g, '\\$&') + '%';
  const last = to ? new Date(+shopTime(to + 'T23:59')! + 59999) : at;
  const where = and(
    archive === 'all'
      ? undefined
      : archive === 'archived'
        ? archivedAt(db, at)
        : not(archivedAt(db, at)),
    q
      ? or(
          ...[auditLog.actor, auditLog.action, auditLog.entity, auditLog.entityId].map((c) =>
            ilike(c, match(q)),
          ),
        )
      : undefined,
    lte(auditLog.at, last > at ? at : last),
    from ? gte(auditLog.at, shopTime(from + 'T00:00')!) : undefined,
    actor ? ilike(auditLog.actor, match(actor)) : undefined,
    record
      ? or(ilike(auditLog.entityId, match(record)), ilike(auditLog.entity, match(record)))
      : undefined,
  );
  const [{ total }] = await db.select({ total: count() }).from(auditLog).where(where);
  const effective = Math.min(page, Math.max(1, Math.ceil(total / pageSize)));
  const rows = await db
    .select()
    .from(auditLog)
    .where(where)
    .orderBy(
      (dir === 'asc' ? asc : desc)(auditLog[sort]),
      (dir === 'asc' ? asc : desc)(auditLog.id),
    )
    .limit(pageSize)
    .offset((effective - 1) * pageSize);
  return { rows, page: effective, pageSize, total };
}
