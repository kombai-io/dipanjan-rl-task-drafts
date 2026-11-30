import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type {
  OfficeCollectionReport,
  OfficeDailyReport,
  OfficeReportRange,
} from '@st/shared/contracts/office';
import { ymd } from '@st/shared/pickup';
import type { Reservation, Store } from '@st/shared/types';
import type { Database } from '../../db/index.ts';
import { requestTime, staffSession } from '../../lib/session.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import { officeLineStatus, officeShop } from './reports-lines.ts';

const dayValue = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  });
const rangeQuery = z.object({ from: dayValue.optional(), to: dayValue.optional() });

function reportRange(input: unknown, at: Date) {
  const range = rangeQuery.parse(input);
  const to = range.to ?? ymd(at);
  const from =
    range.from ??
    (() => {
      const date = new Date(to + 'T00:00:00Z');
      date.setUTCDate(date.getUTCDate() - 29);
      return date.toISOString().slice(0, 10);
    })();
  return { from, to };
}

function linesInRange(reservations: Reservation[], { from, to }: OfficeReportRange, at: Date) {
  return reservations.flatMap(({ createdAt, items }) => {
    const created = new Date(createdAt);
    const day = ymd(created);
    return created <= at && day >= from && day <= to
      ? items.map((item) => ({ day, created, item }))
      : [];
  });
}

function reportShops(shops: Store[], seen: Iterable<string>) {
  const records = new Map(shops.map((shop) => [shop.id, officeShop(shop)]));
  const ids = new Set([
    ...shops.filter((shop) => shop.status === 'open').map((shop) => shop.id),
    ...seen,
  ]);
  return [...ids].map((id) => records.get(id) ?? { id, name: id });
}

export function dailyReservationReport(
  reservations: Reservation[],
  shops: Store[],
  range: OfficeReportRange,
  at: Date,
): OfficeDailyReport {
  const rows = new Map<string, OfficeDailyReport['rows'][number]>();
  for (const { day, item } of linesInRange(reservations, range, at)) {
    const key = day + '/' + item.storeId;
    const row = rows.get(key) ?? { day, shopId: item.storeId, lines: 0, pieces: 0 };
    row.lines++;
    row.pieces += item.qty;
    rows.set(key, row);
  }
  const ordered = [...rows.values()].sort(
    (a, b) => b.day.localeCompare(a.day) || a.shopId.localeCompare(b.shopId),
  );
  return {
    ...range,
    rows: ordered,
    shops: reportShops(
      shops,
      ordered.map((row) => row.shopId),
    ),
  };
}

export function collectionReport(
  reservations: Reservation[],
  shops: Store[],
  range: OfficeReportRange,
  at: Date,
): OfficeCollectionReport {
  const byId = new Map(shops.map((shop) => [shop.id, shop]));
  const lines = linesInRange(reservations, range, at);
  const labels = reportShops(
    shops,
    lines.map(({ item }) => item.storeId),
  );
  const byShop = new Map(
    labels.map(({ id }) => [
      id,
      {
        shopId: id,
        collected: 0,
        expired: 0,
        holding: 0,
        released: 0,
        cancelled: 0,
      },
    ]),
  );
  const column = {
    Collected: 'collected',
    Expired: 'expired',
    Holding: 'holding',
    Released: 'released',
    Cancelled: 'cancelled',
  } as const;
  for (const { item, created } of lines) {
    const status = officeLineStatus(item, created, at, byId.get(item.storeId));
    byShop.get(item.storeId)![column[status]]++;
  }
  return { ...range, rows: [...byShop.values()], shops: labels };
}

export function registerOfficeReports(
  app: FastifyInstance,
  db: Database,
  vendor: Pick<ShopSystemClient, 'shops' | 'reservations'>,
) {
  app.register(
    async (office) => {
      office.addHook('preHandler', async (request, reply) => {
        reply.header('cache-control', 'no-store');
        if (!(await staffSession(db, request, 'office')))
          return reply.code(401).send({ error: 'Sign in' });
      });

      office.get('/:report', async (request, reply) => {
        const { report } = z
          .object({ report: z.enum(['reservations', 'collections']) })
          .parse(request.params);
        const at = requestTime(request);
        const range = reportRange(request.query, at);
        if (range.from > range.to)
          return reply
            .code(400)
            .send({ error: 'The start date must be before or equal to the end date.' });
        const [history, shops] = await Promise.all([vendor.reservations(at), vendor.shops(at)]);
        return report === 'reservations'
          ? dailyReservationReport(history, shops, range, at)
          : collectionReport(history, shops, range, at);
      });
    },
    { prefix: '/api/office/reports' },
  );
}
