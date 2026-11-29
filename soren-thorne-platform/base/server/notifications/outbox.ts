import type { messageDeliveries } from '../db/schema.ts';
import { sendProviderMessage } from './provider.ts';
export type Delivery = typeof messageDeliveries.$inferInsert;
export async function deliverEnvelope(row: Delivery) {
  return sendProviderMessage({
    id: row.id,
    recipient: row.recipient,
    kind: row.kind,
    subject: row.subject,
    body: row.body,
    locale: row.locale,
    at: row.sentAt,
  });
}
