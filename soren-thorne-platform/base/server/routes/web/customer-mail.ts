import { eq } from 'drizzle-orm';
import { z } from 'zod';
import type { RsvpEntry } from '@st/shared/contracts/office-work';
import { emailAddress, identifier } from '@st/shared/contracts/service';
import { newsletterLocale } from '@st/shared/contracts/customer-notifications';
import type { Database } from '../../db/index.ts';
import type { Store } from '../../db/queries/audit.ts';
import { attemptDelivery } from '../../db/queries/deliveries.ts';
import { messageDeliveries } from '../../db/schema.ts';
import { enqueueJob } from '../../jobs/queue.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';

const email = z.object({
  id: identifier,
  recipient: emailAddress,
  locale: newsletterLocale,
  name: identifier,
  subject: z.string().min(1).max(300),
  body: z.string().min(1).max(30_000),
});

export function storefrontLink(path: string) {
  return new URL(
    path,
    process.env.ST_WEB_ORIGIN ?? 'http://127.0.0.1:' + (process.env.WEB_PORT ?? 5173),
  ).href;
}

export async function queueCustomerMail(db: Store, record: z.infer<typeof email>, at: Date) {
  const parsed = email.parse(record);
  return enqueueJob(
    db,
    { kind: 'customer-email', key: 'email/' + parsed.id, runAt: at, payload: parsed },
    at,
  );
}

export async function sendCustomerEmail(db: Database, input: Record<string, unknown>, at: Date) {
  const record = email.parse(input);
  const success = await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(messageDeliveries)
      .values({
        ...record,
        kind: 'email',
        sendAt: at,
        sentAt: at,
      })
      .onConflictDoNothing()
      .returning();
    if (created) return attemptDelivery(tx, created);
    const [prior] = await tx
      .select()
      .from(messageDeliveries)
      .where(eq(messageDeliveries.id, record.id))
      .for('update');
    if (prior?.status === 'failed')
      return attemptDelivery(tx, { ...prior, sentAt: at }, prior.attempts + 1);
    return Boolean(prior);
  });
  if (!success) throw new Error('The message service could not accept this email.');
}

export function eventMailer(db: Database, vendor: Pick<ShopSystemClient, 'shops'>) {
  return async (entry: RsvpEntry, at: Date, token?: string) => {
    if (!entry.email) return;
    const shop = entry.shopId
      ? (await vendor.shops(at)).find((location) => location.id === entry.shopId)
      : undefined;
    const location = shop ? [shop.name, shop.street, shop.city].join(', ') : 'Søren & Thorne';
    const link = storefrontLink(
      token ? '/events/booking#' + new URLSearchParams({ token }) : '/account/events',
    );
    const es = entry.locale === 'es';
    const waiting = entry.status === 'waitlisted';
    const notice = waiting
      ? es
        ? 'Estás en la lista de espera. Te escribiremos si quedan plazas.'
        : 'You’re on the waiting list. We’ll write if places open up.'
      : es
        ? 'Guardamos tus plazas. Nos vemos en la tienda.'
        : 'We’ve saved your places. See you at the shop.';
    await queueCustomerMail(
      db,
      {
        id: 'rsvp/' + entry.id + (token ? '/booking' : '/promotion'),
        recipient: entry.email,
        locale: entry.locale,
        name: token ? 'RSVP confirmation' : 'RSVP promotion',
        subject: es
          ? 'Tu reserva para ' + entry.eventTitle
          : 'Your booking for ' + entry.eventTitle,
        body: [
          es ? 'Hola, ' + entry.name + '.' : 'Hello, ' + entry.name + '.',
          notice,
          [entry.eventTitle, entry.eventDate, entry.eventTime, location].filter(Boolean).join('\n'),
          (es ? 'Gestiona tu reserva: ' : 'Manage your booking: ') + link,
        ].join('\n\n'),
      },
      at,
    );
  };
}
