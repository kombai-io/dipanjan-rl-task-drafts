import { notificationPreferences } from '../db/customer-notification-schema.ts';
import { attemptDelivery } from '../db/queries/deliveries.ts';
import { and, asc, eq, inArray, lte } from 'drizzle-orm';
import type { AccountAlert } from '@st/shared/contracts/account';
import type { Message } from '@st/shared/contracts/messages';
import type { Movement, Reservation, Stock } from '@st/shared/types';
import type { Database } from '../db/index.ts';
import { customers, messageDeliveries, products } from '../db/schema.ts';
import { clock } from '../lib/clock.ts';
import { backInStockFor, messagesFor } from '../notifications/index.ts';
import type { ShopSystemClient } from '../shop-system/client.ts';

type Delivery = typeof messageDeliveries.$inferInsert;
type MailVendor = Pick<
  ShopSystemClient,
  'reservations' | 'alerts' | 'stock' | 'movements' | 'stockExport'
>;
const shop = 'red-hook';

function envelope(
  message: Message,
  id: string,
  recipient: string,
  locale: 'en' | 'es',
  sentAt: Date,
  ref?: string,
): Delivery {
  return { ...message, id, ref, locale, recipient, sentAt };
}

function dueForReservation(row: Reservation, at: Date): Delivery[] {
  const deliveries: Delivery[] = [];
  for (const message of messagesFor(row)) {
    if (message.sendAt > at) continue;
    const recipient = message.kind === 'email' ? row.email : row.phone;
    if (!recipient) continue;
    if (message.name === 'Reminder' || message.name === 'Ready to collect') {
      const stillHeld = row.items.some(
        (item) =>
          ![item.collectedAt, item.releasedAt, item.cancelledAt].some(
            (stamp) => stamp && Date.parse(stamp) <= message.sendAt.getTime(),
          ),
      );
      if (!stillHeld) continue;
    }
    deliveries.push(
      envelope(message, row.ref + '/' + message.name, recipient, row.locale, at, row.ref),
    );
  }
  return deliveries;
}

// Walk the shop's stock ledger back from the current count to the moment of subscription.
export function backOnRail(
  alert: AccountAlert,
  live: Stock,
  changes: Movement[],
  exportTime: Date,
): Date | undefined {
  const current = live[alert.slug]?.[shop]?.[alert.size] ?? 0;
  if (current <= 0) return;
  const start = Math.max(Date.parse(alert.at), exportTime.getTime());
  const matching = changes.filter(
    (change) =>
      change.shop === shop &&
      change.slug === alert.slug &&
      change.size === alert.size &&
      Date.parse(change.at) > start,
  );
  let level = current - matching.reduce((total, change) => total + change.qty, 0);
  // Multiple items can enter or leave inventory at the same recorded instant.
  const totals = new Map<number, number>();
  for (const change of matching) {
    const stamp = Date.parse(change.at);
    totals.set(stamp, (totals.get(stamp) ?? 0) + change.qty);
  }
  let returned: Date | undefined;
  for (const [stamp, qty] of [...totals].sort(([a], [b]) => a - b)) {
    const before = level;
    level += qty;
    if (before <= 0 && level > 0) returned = new Date(stamp);
  }
  return returned;
}

async function dueForAlerts(db: Database, vendor: MailVendor, alerts: AccountAlert[], at: Date) {
  if (!alerts.length) return [];
  const earliest = new Date(Math.min(...alerts.map((alert) => Date.parse(alert.at))));
  const [snapshot, { stock }, movements, catalog, profiles] = await Promise.all([
    vendor.stockExport(at),
    vendor.stock(at, undefined, shop),
    vendor.movements(at, earliest.toISOString()),
    db.select().from(products).orderBy(asc(products.position)),
    db.select({ email: customers.email, locale: customers.locale }).from(customers),
  ]);
  const changes = movements.filter((move) => Date.parse(move.at) <= at.getTime());
  const pieces = new Map(catalog.map((row) => [row.slug, row.record]));
  const languages = new Map(profiles.map((row) => [row.email.toLowerCase(), row.locale]));
  return alerts.flatMap((alert) => {
    const when = backOnRail(alert, stock, changes, new Date(snapshot.exportedAt));
    const piece = pieces.get(alert.slug);
    if (!when || !piece) return [];
    const locale = alert.locale ?? languages.get(alert.email.toLowerCase()) ?? 'en';
    const message = backInStockFor(piece, alert.size, locale, when);
    return [envelope(message, 'alert/' + alert.id, alert.email, locale, at)];
  });
}

export type SenderGroup = 'reservations' | 'reminders' | 'alerts';
export async function sendDueMessages(
  db: Database,
  vendor: MailVendor,
  at = clock(),
  options?: { group: SenderGroup; since: Date; until?: Date },
) {
  const [reservations, alerts] = await Promise.all([
    options?.group === 'alerts' ? [] : vendor.reservations(at),
    options && options.group !== 'alerts' ? [] : vendor.alerts(undefined, at),
  ]);
  const sentAlerts = await db
    .select({ id: messageDeliveries.id })
    .from(messageDeliveries)
    .where(and(eq(messageDeliveries.name, 'Back in stock'), eq(messageDeliveries.status, 'sent')));
  const finished = new Set(sentAlerts.map((row) => row.id));
  const subscriptions = alerts.filter((alert) => !finished.has('alert/' + alert.id));
  const deliveries = reservations
    .flatMap((row) => dueForReservation(row, at))
    .filter(
      (row) =>
        !options ||
        (options.group === 'reminders' ? row.name === 'Reminder' : row.name !== 'Reminder'),
    );
  deliveries.push(...(await dueForAlerts(db, vendor, subscriptions, at)));
  const blocked = deliveries.some((row) => row.name === 'Reminder')
    ? await db
        .select({ email: customers.email })
        .from(notificationPreferences)
        .innerJoin(customers, eq(customers.id, notificationPreferences.customerId))
        .where(
          and(
            eq(notificationPreferences.reminders, false),
            lte(notificationPreferences.updatedAt, at),
          ),
        )
    : [];
  const excluded = new Set(blocked.map((row) => row.email.toLowerCase()));
  const muted = new Set(
    reservations
      .filter((row) => row.email && excluded.has(row.email.toLowerCase()))
      .map((row) => row.ref),
  );
  const due = deliveries.filter(
    (row) =>
      (!options || (row.sendAt >= options.since && row.sendAt <= (options.until ?? at))) &&
      !(row.name === 'Reminder' && row.ref && muted.has(row.ref)),
  );
  let failures = 0;
  let delivered = 0;
  // The provider uses the same delivery reference when a submission needs another attempt.
  for (let start = 0; start < due.length; start += 100) {
    delivered += await db.transaction(async (tx) => {
      const batch = due.slice(start, start + 100);
      const created = await tx
        .insert(messageDeliveries)
        .values(batch)
        .onConflictDoNothing()
        .returning();
      const currentIds = new Set(created.map((row) => row.id));
      const seen = batch.filter((row) => !currentIds.has(row.id)).map((row) => row.id);
      const failed = seen.length
        ? await tx
            .select()
            .from(messageDeliveries)
            .where(and(inArray(messageDeliveries.id, seen), eq(messageDeliveries.status, 'failed')))
            .for('update')
        : [];
      let sent = 0;
      for (const row of [...created, ...failed]) {
        if (
          await attemptDelivery(
            tx,
            { ...row, sentAt: at },
            row.status === 'failed' ? row.attempts + 1 : 1,
          )
        )
          sent++;
        else failures++;
      }
      return sent;
    });
  }
  if (options && failures)
    throw new Error(failures + ' deliveries were refused by the messaging provider.');
  return { delivered };
}
