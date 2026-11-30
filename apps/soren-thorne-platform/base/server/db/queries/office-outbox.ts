import { eq } from 'drizzle-orm';
import type { Transaction } from './audit.ts';
import { messageDeliveries } from '../schema.ts';
import { attemptDelivery } from './deliveries.ts';
import type { Delivery } from '../../notifications/outbox.ts';
export async function submitOfficeMail(tx: Transaction, delivery: Delivery, at: Date) {
  const [inserted] = await tx
    .insert(messageDeliveries)
    .values(delivery)
    .onConflictDoNothing()
    .returning();
  if (inserted) return attemptDelivery(tx, inserted);
  const [prior] = await tx
    .select()
    .from(messageDeliveries)
    .where(eq(messageDeliveries.id, delivery.id))
    .for('update');
  return (
    prior.status === 'sent' ||
    (await attemptDelivery(tx, { ...prior, sentAt: at }, prior.attempts + 1))
  );
}
export function requireAccepted(success: boolean) {
  if (!success)
    throw new Error(
      'The messaging service did not accept a delivery. The original envelope is available for retry.',
    );
}
