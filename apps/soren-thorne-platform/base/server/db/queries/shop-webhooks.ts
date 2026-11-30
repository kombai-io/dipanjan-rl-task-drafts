import { createHash } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { shopWebhookPayload, type ShopWebhookEvent } from '@st/shared/contracts/shop-webhooks';
import type { Database } from '../index.ts';
import { ApiError } from '../../lib/errors.ts';

export const shopWebhookEvents = pgTable('shop_webhook_events', {
  id: text().primaryKey(),
  type: text().notNull(),
  shop: text().notNull(),
  ref: text().notNull(),
  fingerprint: text().notNull(),
  body: jsonb().$type<ShopWebhookEvent>().notNull(),
  at: timestamp('at', { withTimezone: true }).notNull(),
  receivedAt: timestamp('received_at', { withTimezone: true }).notNull(),
});

export async function logShopWebhook(db: Database, event: ShopWebhookEvent, receivedAt: Date) {
  const fingerprint = createHash('sha256').update(shopWebhookPayload(event)).digest('hex');
  return db.transaction(async (tx) => {
    const inserted = await tx
      .insert(shopWebhookEvents)
      .values({
        id: event.id,
        type: event.type,
        shop: event.shop,
        ref: event.ref,
        fingerprint,
        body: event,
        at: new Date(event.at),
        receivedAt,
      })
      .onConflictDoNothing()
      .returning();
    if (inserted.length) return { accepted: true, duplicate: false };
    const [seen] = await tx
      .select({ fingerprint: shopWebhookEvents.fingerprint })
      .from(shopWebhookEvents)
      .where(eq(shopWebhookEvents.id, event.id));
    if (seen?.fingerprint !== fingerprint) {
      throw new ApiError(
        409,
        'webhook_conflict',
        'This shop event ID already belongs to another payload.',
      );
    }
    return { accepted: true, duplicate: true };
  });
}
