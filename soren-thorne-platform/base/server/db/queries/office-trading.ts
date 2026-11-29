import { and, eq, lte } from 'drizzle-orm';
import { shopTime } from '@st/shared/time';
import { pickupWindow } from '@st/shared/pickup';
import { tradingQuery, type Measure, type TradingSheet } from '@st/shared/contracts/office-trading';
import type { Database } from '../index.ts';
import { products, hemTickets, messageDeliveries } from '../schema.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import { officeLineStatus } from '../../routes/office/reports-lines.ts';
import { HOME_SHOP } from '../../notifications/shop.ts';
type Range = { from: string; to: string };
const labels: Record<Measure, [string, string, string, string]> = {
  'sell-through': [
    'Units sold',
    'Sold plus ending stock',
    '%',
    'Units sold divided by units sold plus closing on-hand stock, grouped by brand or category.',
  ],
  collections: [
    'Collected lines',
    'Collected or expired',
    '%',
    'Collection outcomes dated to collection or expiry. Open holds stay out of the denominator.',
  ],
  'no-shows': [
    'Expired lines',
    'Collected or expired',
    '%',
    'Lines whose hold expired without collection, divided by closed holds at that shop.',
  ],
  'alert-conversion': [
    'Reserved after email',
    'Stock alerts delivered',
    '%',
    'A stock alert converts when its recipient reserves the same size within seven days of the email.',
  ],
  'hem-turnaround': [
    'Total elapsed days',
    'Ready tickets',
    'days',
    'Average elapsed days from intake to the ready mark, attributed to the intake shop.',
  ],
  'returns-rate': [
    'Units returned',
    'Units purchased',
    '%',
    'Returned units at the accepting shop divided by units purchased at that shop during the period.',
  ],
};
async function measurePeriod(
  db: Database,
  vendor: ShopSystemClient,
  kind: Measure,
  range: Range,
  at: Date,
  by: 'brand' | 'category',
  shop?: string,
) {
  const start = shopTime(range.from + 'T00:00')!,
    end = new Date(Math.min(+at, +shopTime(range.to + 'T23:59')! + 59999));
  const inPeriod = (stamp: string | Date) => +new Date(stamp) >= +start && +new Date(stamp) <= +end;
  const rows = new Map<
    string,
    { key: string; shop: string; group: string; numerator: number; denominator: number }
  >();
  function add(location: string, group: string, top: number, bottom: number) {
    if (shop && location !== shop) return;
    const key = location + '/' + group;
    const row = rows.get(key) ?? { key, shop: location, group, numerator: 0, denominator: 0 };
    row.numerator += top;
    row.denominator += bottom;
    rows.set(key, row);
  }
  if (start > end) return rows;
  if (kind === 'sell-through') {
    const [stock, sales, catalog] = await Promise.all([
      vendor.stock(end),
      vendor.allPurchases(end),
      db.select().from(products),
    ]);
    const groups = new Map(catalog.map((p) => [p.slug, p.record[by]]));
    for (const [slug, map] of Object.entries(stock.stock))
      for (const [id, sizes] of Object.entries(map))
        add(
          id,
          groups.get(slug) ?? slug,
          0,
          Object.values(sizes).reduce((a, b) => a + b, 0),
        );
    for (const sale of sales.filter((r) => inPeriod(r.at)))
      for (const item of sale.items)
        add(sale.shopId, groups.get(item.slug) ?? item.slug, item.qty, item.qty);
  } else if (kind === 'returns-rate') {
    const [sales, returns] = await Promise.all([vendor.allPurchases(end), vendor.returns(end)]);
    for (const sale of sales.filter((r) => inPeriod(r.at)))
      for (const item of sale.items) add(sale.shopId, 'All pieces', 0, item.qty);
    for (const ret of returns.filter((r) => inPeriod(r.at)))
      for (const item of ret.lines) add(ret.shopId, 'All pieces', item.qty, 0);
  } else if (kind === 'hem-turnaround') {
    const tickets = await db.select().from(hemTickets).where(lte(hemTickets.readyAt, end));
    for (const t of tickets)
      if (t.readyAt && inPeriod(t.readyAt))
        add(t.shopId, 'Trouser hems', (+t.readyAt - +t.takenAt) / 86400000, 1);
  } else if (kind === 'alert-conversion') {
    const [alerts, delivered, holds] = await Promise.all([
      vendor.alerts(undefined, end),
      db
        .select()
        .from(messageDeliveries)
        .where(
          and(
            eq(messageDeliveries.name, 'Back in stock'),
            eq(messageDeliveries.status, 'sent'),
            lte(messageDeliveries.sentAt, end),
          ),
        ),
      vendor.reservations(end),
    ]);
    const subscriptions = new Map(alerts.map((a) => ['alert/' + a.id, a]));
    for (const email of delivered.filter((r) => inPeriod(r.sentAt))) {
      const alert = subscriptions.get(email.id);
      if (!alert) continue;
      const follow = holds
        .filter(
          (r) =>
            r.email?.toLowerCase() === email.recipient.toLowerCase() &&
            Date.parse(r.createdAt) >= +email.sentAt &&
            Date.parse(r.createdAt) <= +email.sentAt + 7 * 86400000,
        )
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .flatMap((r) => r.items)
        .find((i) => i.slug === alert.slug && i.size === alert.size);
      add(follow?.storeId ?? HOME_SHOP, 'Stock alerts', follow ? 1 : 0, 1);
    }
  } else {
    const [holds, shops] = await Promise.all([vendor.reservations(end), vendor.shops(end)]);
    const byId = new Map(shops.map((s) => [s.id, s]));
    for (const hold of holds)
      for (const line of hold.items) {
        const location = byId.get(line.storeId);
        if (!location) continue;
        const created = new Date(hold.createdAt),
          status = officeLineStatus(line, created, end, location);
        if (status !== 'Collected' && status !== 'Expired') continue;
        const closed =
          status === 'Collected' ? line.collectedAt! : pickupWindow(location, created).holdEnds;
        if (inPeriod(closed))
          add(
            line.storeId,
            'Hold lines',
            Number(kind === 'collections' ? status === 'Collected' : status === 'Expired'),
            1,
          );
      }
  }
  return rows;
}
export async function tradingReport(
  db: Database,
  vendor: ShopSystemClient,
  input: unknown,
  at: Date,
): Promise<TradingSheet> {
  const q = tradingQuery.parse(input),
    shift = (s: string, n: number) =>
      new Date(Date.parse(s + 'T12:00Z') + n * 86400000).toISOString().slice(0, 10);
  const span = Math.round((Date.parse(q.to) - Date.parse(q.from)) / 86400000) + 1;
  const compareFrom = q.compareFrom ?? shift(q.from, -span),
    compareTo = q.compareTo ?? shift(q.from, -1);
  const [current, prior] = await Promise.all([
    measurePeriod(db, vendor, q.kind, q, at, q.group, q.shop),
    measurePeriod(db, vendor, q.kind, { from: compareFrom, to: compareTo }, at, q.group, q.shop),
  ]);
  const [numeratorLabel, denominatorLabel, unit, note] = labels[q.kind];
  const ratio = (r?: { numerator: number; denominator: number }) =>
    r?.denominator
      ? Math.round((r.numerator / r.denominator) * (unit === '%' ? 100 : 1) * 10) / 10
      : null;
  const rows = [...new Set([...current.keys(), ...prior.keys()])].map((key) => {
    const present = current.get(key),
      old = prior.get(key);
    return {
      ...(present ?? { ...old!, numerator: 0, denominator: 0 }),
      value: ratio(present),
      prior: ratio(old),
    };
  });
  const sum = (period: typeof current) =>
    [...period.values()].reduce(
      (all, row) => ({
        numerator: all.numerator + row.numerator,
        denominator: all.denominator + row.denominator,
      }),
      { numerator: 0, denominator: 0 },
    );
  const whole = sum(current);
  return {
    kind: q.kind,
    rows,
    total: { ...whole, value: ratio(whole), prior: ratio(sum(prior)) },
    from: q.from,
    to: q.to,
    compareFrom,
    compareTo,
    note,
    unit,
    numeratorLabel,
    denominatorLabel,
  };
}
