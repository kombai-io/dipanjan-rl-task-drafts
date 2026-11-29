import { pgTable, integer, text, timestamp, jsonb, primaryKey } from 'drizzle-orm/pg-core';
import type { CallbackRecord } from '@st/shared/contracts/customer-request';
import { staff } from './schema.ts';
export const requestVersions = pgTable(
  'customer_request_versions',
  {
    id: text('request_id').notNull(),
    version: integer().notNull(),
    shopId: text('shop_id').notNull(),
    at: timestamp('changed_at', { withTimezone: true }).notNull(),
    actor: text()
      .notNull()
      .references(() => staff.email),
    record: jsonb().$type<CallbackRecord>().notNull(),
    body: text().notNull(),
  },
  (t) => [primaryKey({ columns: [t.id, t.version] })],
);
