import type { Database } from '../db/index.ts';
import type { ShopSystemClient } from '../shop-system/client.ts';
import { importStockExport, indexImportedExport } from '../search/import.ts';
import { sendDueMessages, type SenderGroup } from './customer-messages.ts';
import type { JobHandlers } from './queue.ts';
import { z } from 'zod';
const window = z.object({
  windowStart: z.string().datetime(),
  windowEnd: z.string().datetime().optional(),
});
export function platformJobs(db: Database, vendor: ShopSystemClient): JobHandlers {
  const sender = (group: SenderGroup) => (payload: Record<string, unknown>, at: Date) => {
    const bounds = window.parse(payload);
    return sendDueMessages(db, vendor, at, {
      group,
      since: new Date(bounds.windowStart),
      until: bounds.windowEnd ? new Date(bounds.windowEnd) : at,
    });
  };
  return {
    'nightly-export': (_p, at) => importStockExport(db, vendor, at),
    'search-index': (_p, at) => indexImportedExport(db, vendor, at),
    'reservation-messages': sender('reservations'),
    'hold-reminders': sender('reminders'),
    'back-in-stock': sender('alerts'),
  };
}
