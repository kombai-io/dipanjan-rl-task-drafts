import { pgTable, text, integer, timestamp, jsonb, primaryKey } from 'drizzle-orm/pg-core';
import type { Lookbook } from '@st/shared/contracts/lookbook';
export const bookPublications = pgTable(
  'lookbook_publications',
  {
    slug: text().notNull(),
    version: integer().notNull(),
    at: timestamp('published_at', { withTimezone: true }).notNull(),
    record: jsonb().$type<Lookbook>().notNull(),
  },
  (t) => [primaryKey({ columns: [t.slug, t.version] })],
);
