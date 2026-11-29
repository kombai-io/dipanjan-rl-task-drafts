import { archiveAudit } from '../../db/queries/audit-retention.ts';
import { publishLookbook } from '../../db/queries/lookbooks.ts';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { publicEventSlug } from '@st/shared/contracts/catalog';
import { digestWeek } from '@st/shared/contracts/messages';
import { ymd } from '@st/shared/pickup';
import { shopTime } from '@st/shared/time';
import type { JobHandlers } from '../../jobs/queue.ts';
import type { Database } from '../../db/index.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import { sendWishlistDigests } from '../../db/queries/office-digest.ts';
import { sendCampaign } from '../../db/queries/office-newsletter.ts';
import { publishScheduled } from '../../db/queries/office-studio.ts';
import { attendance } from '../../db/queries/office-events.ts';
import { customerNotificationPreferences } from '../../db/queries/customer-notifications.ts';
import { submitOfficeMail, requireAccepted } from '../../db/queries/office-outbox.ts';
import { events, customers } from '../../db/schema.ts';
import shops from '../../../shop-system/seed/shops.json';
import { readEvent } from '../../office/catalog-records.ts';
export async function sendEventReminders(db: Database, at: Date) {
  const date = new Date(ymd(at) + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + 1);
  const day = date.toISOString().slice(0, 10);
  const listings = await db.select().from(events);
  for (const listing of listings.filter((e) => e.record.date === day && e.record.shopId)) {
    const slug = publicEventSlug(listing.record),
      sheet = await attendance(db, slug, at),
      copy = await readEvent(db, String(listing.position)),
      shop = shops.find((s) => s.id === listing.record.shopId)!;
    for (const guest of sheet.entries.filter((r) => r.status === 'confirmed' && r.email)) {
      const [account] = await db.select().from(customers).where(eq(customers.email, guest.email));
      if (
        !(await customerNotificationPreferences(db, account ?? { email: guest.email }, at)).events
      )
        continue;
      const es = guest.locale === 'es',
        title = es ? copy?.record.spanish.title || guest.eventTitle : guest.eventTitle,
        subject = es ? 'Mañana: ' + title : 'Tomorrow: ' + title;
      const body = [
        es ? 'Hola, ' + guest.name.split(' ')[0] + ':' : 'Hi ' + guest.name.split(' ')[0] + ',',
        subject,
        day + ' · ' + (es ? copy?.record.spanish.time || guest.eventTime : guest.eventTime),
        shop.name + ' · ' + shop.street + ', ' + shop.city,
        es
          ? 'Tu reserva: https://sorenandthorne.com/account/events'
          : 'Your booking: https://sorenandthorne.com/account/events',
      ].join('\n\n');
      requireAccepted(
        await db.transaction((tx) =>
          submitOfficeMail(
            tx,
            {
              id: 'event/reminder/' + guest.id + '/' + day,
              ref: guest.id,
              kind: 'email',
              name: 'Event reminder',
              sendAt: shopTime(ymd(at) + 'T09:00')!,
              sentAt: at,
              locale: guest.locale,
              recipient: guest.email,
              subject,
              body,
            },
            at,
          ),
        ),
      );
    }
  }
}
export function makeOfficeJobs(db: Database, vendor: ShopSystemClient): JobHandlers {
  const scheduled = z.object({ id: z.string().min(1), version: z.number().int().positive() });
  return {
    'audit-retention': (_p, at) => archiveAudit(db, at),
    'wishlist-digest': (p, at) =>
      sendWishlistDigests(db, vendor, digestWeek.parse(p.weekOf ?? ymd(at))),
    'event-reminders': (_, at) => sendEventReminders(db, at),
    'newsletter-send': (p, at) => {
      const { id, version } = scheduled.parse(p);
      return sendCampaign(db, id, version, at);
    },
    'content-publish': (p, at) => {
      const { id, version, type } = scheduled
        .extend({ type: z.enum(['journal', 'event', 'lookbook']) })
        .parse(p);
      if (type === 'lookbook') return publishLookbook(db, id, version, at);
      return publishScheduled(db, type, id, version, at);
    },
  };
}
