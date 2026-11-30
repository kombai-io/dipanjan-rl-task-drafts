import { and, eq, inArray, lte } from 'drizzle-orm';
import { z } from 'zod';
import {
  compareRegisters,
  registerRow,
  type RangeDay,
  type RegisterRow,
} from '@st/shared/contracts/reconciliation';
import { shopDayKey } from '../../jobs/calendar.ts';
import { auditLog } from '../schema.ts';
import type { Database } from '../index.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import archive from '../seed/reservation-register.json';
const confirmed = registerRow
  .extend({ createdAt: z.string().datetime({ offset: true }) })
  .array()
  .parse(archive);
const items = z.object({ cancelledAt: z.string().nullable().optional() }).array();
const transaction = z.object({ createdAt: z.string().datetime({ offset: true }), items });
function status(lines: z.infer<typeof items>): RegisterRow['status'] {
  const cancelled = lines.filter((i) => i.cancelledAt).length;
  return cancelled === 0
    ? 'recorded'
    : cancelled === lines.length
      ? 'cancelled'
      : 'partly cancelled';
}
function onDay(stamp: string, day: string, at: Date) {
  const created = new Date(stamp);
  return created <= at && shopDayKey(created) === day;
}
export async function platformRegister(
  db: Database,
  day: string,
  at: Date,
): Promise<RegisterRow[]> {
  const ledger = confirmed
    .filter((row) => onDay(row.createdAt, day, at))
    .map(({ ref, lines, status }) => ({ ref, lines, status }));
  const writes = await db
    .select({ ref: auditLog.entityId, action: auditLog.action, record: auditLog.after })
    .from(auditLog)
    .where(
      and(
        eq(auditLog.entity, 'reservation'),
        inArray(auditLog.action, ['reserve', 'cancel', 'remove-pieces']),
        lte(auditLog.at, at),
      ),
    )
    .orderBy(auditLog.at, auditLog.id);
  for (const write of writes) {
    const data = transaction.safeParse(write.record);
    if (!data.success || !onDay(data.data.createdAt, day, at)) continue;
    const summary = {
      ref: write.ref,
      lines: data.data.items.length,
      status: status(data.data.items),
    };
    if (write.action === 'reserve') ledger.push(summary);
    else for (const stored of ledger) if (stored.ref === write.ref) Object.assign(stored, summary);
  }
  return ledger;
}
export async function tillRegister(
  vendor: Pick<ShopSystemClient, 'reservations'>,
  day: string,
  at: Date,
): Promise<RegisterRow[]> {
  const rows = await vendor.reservations(at);
  return rows
    .filter((r) => onDay(r.createdAt, day, at))
    .map((r) => ({ ref: r.ref, lines: r.items.length, status: status(r.items) }));
}
export async function reconcileDays(
  db: Database,
  vendor: Pick<ShopSystemClient, 'reservations'>,
  to: string,
  days: number,
  at: Date,
): Promise<RangeDay[]> {
  const reservations = await vendor.reservations(at);
  const cached = { reservations: async () => reservations };
  const end = new Date(to + 'T12:00:00Z');
  const list = Array.from({ length: days }, (_, index) => {
    const date = new Date(end);
    date.setUTCDate(end.getUTCDate() - index);
    return date.toISOString().slice(0, 10);
  });
  return Promise.all(
    list.map(async (day) => {
      const [platform, till] = await Promise.all([
        platformRegister(db, day, at),
        tillRegister(cached, day, at),
      ]);
      const compared = compareRegisters(platform, till);
      return {
        day,
        compared: compared.length,
        mismatches: compared.filter((row) => row.finding !== 'Matches').length,
      };
    }),
  );
}
