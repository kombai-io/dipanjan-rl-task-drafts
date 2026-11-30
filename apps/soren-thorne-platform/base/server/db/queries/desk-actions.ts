import { randomUUID } from 'node:crypto';
import type { Reservation, ReservationItem } from '@st/shared/types';
import { ApiError } from '../../lib/errors.ts';
import { messagesFor } from '../../notifications/index.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import type { Database } from '../index.ts';
import { messageDeliveries } from '../schema.ts';
import { recordAudit } from './audit.ts';
import { attemptDelivery } from './deliveries.ts';

export const isOpen = (item: ReservationItem) =>
  !item.collectedAt && !item.releasedAt && !item.cancelledAt;
export type Mark = 'prepared' | 'collected' | 'released';

export async function markDeskReservation(
  db: Database,
  vendor: ShopSystemClient,
  row: Reservation,
  actor: string,
  action: Mark,
  at: Date,
  lineId?: string,
) {
  const write = lineId
    ? vendor.markLine(row.ref, lineId, action, at)
    : vendor.markReservation(row.ref, action, at);
  const after = await write;
  await recordAudit(db, {
    actor,
    action: lineId ? 'line.' + action : action,
    entity: 'reservation',
    entityId: row.ref,
    at,
    before: lineId ? row.items.find((line) => line.id === lineId) : row.items,
    after: lineId ? after.items.find((line) => line.id === lineId) : after.items,
  });
  return after;
}

export async function resendReady(db: Database, row: Reservation, actor: string, at: Date) {
  const message = messagesFor(row).find((entry) => entry.name === 'Ready to collect');
  if (!message || !row.phone || !row.items.some((item) => isOpen(item) && item.preparedAt)) {
    throw new ApiError(
      409,
      'ready_text_unavailable',
      'Prepare a piece on this reservation before sending its ready text.',
    );
  }
  return db.transaction(async (tx) => {
    const id = row.ref + '/ready-resend/' + randomUUID();
    const [delivery] = await tx
      .insert(messageDeliveries)
      .values({
        ...message,
        id,
        ref: row.ref,
        recipient: row.phone,
        locale: row.locale,
        sendAt: at,
        sentAt: at,
      })
      .returning();
    const sent = await attemptDelivery(tx, delivery);
    const status = sent ? 'sent' : 'failed';
    await recordAudit(tx, {
      actor,
      action: sent ? 'ready-text.resent' : 'ready-text.failed',
      entity: 'reservation',
      entityId: row.ref,
      at,
      before: null,
      after: { id: delivery.id, recipient: delivery.recipient, status },
    });
    return { id, status };
  });
}
