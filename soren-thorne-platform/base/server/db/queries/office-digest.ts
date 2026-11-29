import { and, eq, lte } from 'drizzle-orm';
import type { Database } from '../index.ts';
import { customers, products, savedPieces } from '../schema.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import { HOME_SHOP } from '../../notifications/shop.ts';
import { digestWindow, messagesForDigest, returnedSizes } from '../../notifications/digest.ts';
import { customerNotificationPreferences } from './customer-notifications.ts';
import { submitOfficeMail, requireAccepted } from './office-outbox.ts';
import { ApiError } from '../../lib/errors.ts';
type Vendor = Pick<ShopSystemClient, 'stock' | 'movements'>;
async function windowStock(vendor: Vendor, weekOf: string) {
  const { start, end } = digestWindow(weekOf);
  const [before, after, changes] = await Promise.all([
    vendor.stock(start, undefined, HOME_SHOP),
    vendor.stock(end, undefined, HOME_SHOP),
    vendor.movements(end, start.toISOString()),
  ]);
  return { before: before.stock, after: after.stock, changes, start, end };
}
async function prepare(db: Database, id: string, window: Awaited<ReturnType<typeof windowStock>>) {
  const [person] = await db
    .select()
    .from(customers)
    .where(and(eq(customers.id, id), lte(customers.joinedAt, window.end)));
  if (!person) throw new ApiError(404, 'CUSTOMER', 'Customer not found at this date.');
  const [saved, preferences] = await Promise.all([
    db
      .select({ size: savedPieces.size, piece: products.record })
      .from(savedPieces)
      .innerJoin(products, eq(savedPieces.slug, products.slug))
      .where(and(eq(savedPieces.customerId, id), lte(savedPieces.savedAt, window.end)))
      .orderBy(products.position),
    customerNotificationPreferences(db, person, window.end),
  ]);
  const pieces = saved.flatMap(({ piece, size }) => {
    const wanted = size
      ? [size]
      : person.savedSizes.length
        ? piece.sizes.filter((s) => person.savedSizes.includes(s))
        : piece.sizes;
    const sizes = returnedSizes(
      piece.slug,
      wanted,
      window.before,
      window.after,
      window.changes,
      window.start,
      window.end,
    );
    return sizes.length ? [{ piece, sizes }] : [];
  });
  return { ...person, enabled: preferences.digest, pieces };
}
export async function digestCustomer(
  db: Database,
  vendor: Vendor,
  id: string,
  weekOf: string,
  at: Date,
) {
  if (digestWindow(weekOf).end > at)
    throw new ApiError(422, 'WEEK', 'This digest week has not ended.', {
      week: 'Choose a past Thursday.',
    });
  return prepare(db, id, await windowStock(vendor, weekOf));
}
export async function sendWishlistDigests(db: Database, vendor: Vendor, weekOf: string) {
  const window = await windowStock(vendor, weekOf);
  const readers = await db
    .selectDistinct({ id: savedPieces.customerId })
    .from(savedPieces)
    .where(lte(savedPieces.savedAt, window.end));
  for (const { id } of readers) {
    const customer = await prepare(db, id, window);
    for (const message of messagesForDigest(customer, weekOf))
      requireAccepted(
        await db.transaction(async (tx) => {
          const identity = 'digest/' + weekOf + '/' + id;
          return submitOfficeMail(
            tx,
            {
              ...message,
              id: identity,
              sentAt: message.sendAt,
              ref: id,
              locale: customer.locale,
              recipient: customer.email,
            },
            message.sendAt,
          );
        }),
      );
  }
}
