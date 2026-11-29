import { pgTable, text, jsonb, primaryKey } from 'drizzle-orm/pg-core';
export const copySources = pgTable(
  'copy_sources',
  {
    kind: text().notNull(),
    id: text('record_id').notNull(),
    record: jsonb().$type<Record<string, unknown>>().notNull(),
  },
  (t) => [primaryKey({ columns: [t.kind, t.id] })],
);
