import { boolean, index, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import type { newsletterTopics } from '@st/shared/contracts/customer-notifications';
import { customers } from './schema.ts';

const instant = (name: string) => timestamp(name, { withTimezone: true });

export const newsletterMembers = pgTable('newsletter_subscriptions', {
  email: text().primaryKey(),
  subscribedAt: instant('subscribed_at').notNull(),
  locale: text().$type<'en' | 'es'>().notNull().default('en'),
  topics: jsonb().$type<(typeof newsletterTopics)[number][]>().notNull().default([]),
  confirmedAt: instant('confirmed_at'),
  unsubscribedAt: instant('unsubscribed_at'),
});
export const newsletterAccess = pgTable(
  'newsletter_access',
  {
    tokenHash: text('token_hash').primaryKey(),
    email: text()
      .notNull()
      .references(() => newsletterMembers.email, { onDelete: 'cascade' }),
    createdAt: instant('created_at').notNull(),
    expiresAt: instant('expires_at').notNull(),
  },
  (table) => [index('newsletter_access_email_idx').on(table.email)],
);

export const notificationPreferences = pgTable('customer_notification_preferences', {
  customerId: text('customer_id')
    .primaryKey()
    .references(() => customers.id),
  reminders: boolean().notNull().default(true),
  digest: boolean().notNull().default(true),
  newsletter: boolean().notNull().default(false),
  events: boolean().notNull().default(true),
  updatedAt: instant('updated_at').notNull(),
});

export const dataExports = pgTable(
  'customer_data_exports',
  {
    id: text().primaryKey(),
    customerId: text('customer_id')
      .notNull()
      .references(() => customers.id),
    requestedAt: instant('requested_at').notNull(),
    readyAt: instant('ready_at'),
    status: text().$type<'queued' | 'ready' | 'failed'>().notNull(),
    document: jsonb().$type<Record<string, unknown>>(),
  },
  (table) => [index('customer_exports_by_customer_idx').on(table.customerId, table.requestedAt)],
);

export const accountDeletion = pgTable(
  'customer_deletion_requests',
  {
    tokenHash: text('token_hash').primaryKey(),
    customerId: text('customer_id')
      .notNull()
      .references(() => customers.id),
    requestedAt: instant('requested_at').notNull(),
    expiresAt: instant('expires_at').notNull(),
    usedAt: instant('used_at'),
  },
  (table) => [index('customer_deletion_by_customer_idx').on(table.customerId)],
);
