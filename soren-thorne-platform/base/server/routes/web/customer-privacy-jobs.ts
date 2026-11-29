import { and, eq, lte } from 'drizzle-orm';
import { z } from 'zod';
import { identifier } from '@st/shared/contracts/service';
import { customerProfile } from '@st/shared/contracts/session';
import type { Database } from '../../db/index.ts';
import { customers, savedPieces } from '../../db/schema.ts';
import { dataExports } from '../../db/customer-notification-schema.ts';
import { fitProfiles } from '../../db/queries/customer-fit.ts';
import { belongsTo, readProfile, withoutCode } from '../../db/queries/account.ts';
import { accountRsvps } from '../../db/queries/office-events.ts';
import { customerNotificationPreferences } from '../../db/queries/customer-notifications.ts';
import { queueCustomerMail, sendCustomerEmail, storefrontLink } from './customer-mail.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';

type Vendor = Pick<ShopSystemClient, 'purchases' | 'reservations' | 'alerts'>;
const exportJob = z.object({ id: identifier, customerId: identifier });

export function customerJobs(db: Database, vendor: Vendor) {
  return {
    'customer-email': (payload: Record<string, unknown>, at: Date) =>
      sendCustomerEmail(db, payload, at),
    'data-export': async (payload: Record<string, unknown>, at: Date) => {
      const { id, customerId } = exportJob.parse(payload);
      const [job] = await db
        .select()
        .from(dataExports)
        .where(and(eq(dataExports.id, id), eq(dataExports.customerId, customerId)));
      if (!job || job.status === 'ready') return;
      const [row] = await db.select().from(customers).where(eq(customers.id, customerId));
      if (!row || row.email.endsWith('@account.invalid')) return;
      const customer = customerProfile.parse(row);
      try {
        const [profile, preferences, saved, reservations, purchases, alerts, bookings, fit] =
          await Promise.all([
            readProfile(db, customer, at),
            customerNotificationPreferences(db, customer, at),
            db
              .select({
                slug: savedPieces.slug,
                size: savedPieces.size,
                savedAt: savedPieces.savedAt,
              })
              .from(savedPieces)
              .where(and(eq(savedPieces.customerId, customerId), lte(savedPieces.savedAt, at))),
            vendor.reservations(at),
            customer.phone ? vendor.purchases(customer.phone, at) : [],
            vendor.alerts(customer.email, at),
            accountRsvps(db, customer.email, at),
            db
              .select({
                brand: fitProfiles.brand,
                size: fitProfiles.size,
                note: fitProfiles.note,
                changedAt: fitProfiles.changedAt,
              })
              .from(fitProfiles)
              .where(and(eq(fitProfiles.customerId, customerId), lte(fitProfiles.changedAt, at))),
          ]);
        await db.transaction(async (tx) => {
          const [current] = await tx
            .select({ email: customers.email })
            .from(customers)
            .where(eq(customers.id, customerId))
            .for('update');
          if (current?.email !== customer.email) return;
          await tx
            .update(dataExports)
            .set({
              readyAt: at,
              status: 'ready',
              document: {
                exportedAt: at.toISOString(),
                profile,
                preferences,
                wishlist: saved,
                bookings,
                fit,
                reservations: reservations
                  .filter((item) => belongsTo(customer, item))
                  .map(withoutCode),
                purchases,
                alerts,
              },
            })
            .where(eq(dataExports.id, id));
          const es = customer.locale === 'es';
          await queueCustomerMail(
            tx,
            {
              id: 'data-export/' + id,
              recipient: customer.email,
              locale: customer.locale,
              name: 'Account data ready',
              subject: es ? 'Tu copia de datos está lista' : 'Your data copy is ready',
              body:
                (es
                  ? 'Puedes descargar tu copia desde tu cuenta.'
                  : 'Your copy is ready to download from your account.') +
                '\n\n' +
                storefrontLink('/account/notifications?tab=privacy'),
            },
            at,
          );
        });
      } catch (error) {
        await db.update(dataExports).set({ status: 'failed' }).where(eq(dataExports.id, id));
        throw error;
      }
    },
  };
}
