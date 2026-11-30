import type { z } from 'zod';
import type { messagePreviewQuery } from '@st/shared/contracts/messages';
import type { ShopSystemClient } from '../shop-system/client.ts';
import type { Database } from '../db/index.ts';
import { readHem } from '../db/queries/hems.ts';
import { messagesFor, messagesForHem } from './index.ts';

import { digestCustomer } from '../db/queries/office-digest.ts';
import { messagesForDigest } from './digest.ts';
export async function loadPreview(
  db: Database,
  vendor: ShopSystemClient,
  query: z.infer<typeof messagePreviewQuery>,
  at: Date,
) {
  if (query.digest !== undefined) {
    const customer = await digestCustomer(db, vendor, query.digest, query.week, at);
    return {
      ref: customer.id,
      locale: customer.locale,
      messages: messagesForDigest(customer, query.week),
    };
  }
  if (query.hem !== undefined) {
    const ticket = await readHem(db, query.hem, at);
    return { ref: ticket.ref, locale: ticket.locale, messages: messagesForHem(ticket) };
  }
  const reservation = await vendor.reservation(query.ref, query.code, at);
  return { ref: reservation.ref, locale: reservation.locale, messages: messagesFor(reservation) };
}
