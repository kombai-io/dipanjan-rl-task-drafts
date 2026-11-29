import { jsonb, primaryKey, integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
const instant = (name: string) => timestamp(name, { withTimezone: true });
export const eventRooms = pgTable('event_rooms', {
  slug: text().primaryKey(),
  capacity: integer().notNull(),
  revision: integer().notNull().default(1),
});
export const eventBookings = pgTable('event_bookings', {
  id: text().primaryKey(),
  eventSlug: text('event_slug')
    .notNull()
    .references(() => eventRooms.slug),
  name: text().notNull(),
  email: text().notNull(),
  guests: integer().notNull(),
  locale: text().$type<'en' | 'es'>().notNull(),
  tokenHash: text('token_hash').notNull().unique(),
  createdAt: instant('created_at').notNull(),
  confirmedAt: instant('confirmed_at'),
  cancelledAt: instant('cancelled_at'),
  checkedAt: instant('checked_at'),
});

export const officeEditions = pgTable(
  'office_editions',
  {
    domain: text().notNull(),
    recordId: text('record_id').notNull(),
    version: integer().notNull(),
    value: jsonb().notNull(),
    action: text().notNull(),
    actor: text().notNull(),
    at: instant('at').notNull(),
  },
  (t) => [primaryKey({ columns: [t.domain, t.recordId, t.version] })],
);
