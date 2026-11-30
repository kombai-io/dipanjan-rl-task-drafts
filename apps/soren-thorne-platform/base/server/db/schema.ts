import {
  serial,
  integer,
  boolean,
  date,
  doublePrecision,
  jsonb,
  primaryKey,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type { Product, ShopEvent } from '@st/shared/contracts/catalog';

export const products = pgTable('products', {
  slug: text().primaryKey(),
  position: integer().notNull(),
  record: jsonb().$type<Product>().notNull(),
});
export const events = pgTable('events', {
  position: integer().primaryKey(),
  record: jsonb().$type<ShopEvent>().notNull(),
});
export const seedVersions = pgTable('seed_versions', { name: text().primaryKey() });
export const staff = pgTable('staff', {
  email: text().primaryKey(),
  name: text().notNull(),
  role: text().notNull(),
  shopId: text('shop_id'),
});
export const staffSessions = pgTable('staff_sessions', {
  tokenHash: text('token_hash').primaryKey(),
  email: text()
    .notNull()
    .references(() => staff.email),
  area: text().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});

export const customers = pgTable('customers', {
  id: text().primaryKey(),
  email: text().notNull().unique(),
  name: text().notNull(),
  phone: text().notNull(),
  locale: text().$type<'en' | 'es'>().notNull(),
  homeShop: text('home_shop').notNull(),
  savedSizes: text('saved_sizes').array().notNull().default([]),
  joinedAt: timestamp('joined_at', { withTimezone: true }).notNull(),
});

export const customerSessions = pgTable('customer_sessions', {
  tokenHash: text('token_hash').primaryKey(),
  customerId: text('customer_id')
    .notNull()
    .references(() => customers.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});

export const savedPieces = pgTable(
  'saved_pieces',
  {
    customerId: text('customer_id')
      .notNull()
      .references(() => customers.id),
    slug: text()
      .notNull()
      .references(() => products.slug),
    size: text(),
    savedAt: timestamp('saved_at', { withTimezone: true }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.customerId, table.slug] })],
);

export const customerSignInLinks = pgTable('customer_sign_in_links', {
  usedAt: timestamp('used_at', { withTimezone: true }),
  tokenHash: text('token_hash').primaryKey(),
  customerId: text('customer_id')
    .notNull()
    .references(() => customers.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});
export const newsletterSubscriptions = pgTable('newsletter_subscriptions', {
  email: text().primaryKey(),
  subscribedAt: timestamp('subscribed_at', { withTimezone: true }).notNull(),
});
export const deskNotes = pgTable('desk_notes', {
  version: integer().notNull().default(1),
  editedAt: timestamp('edited_at', { withTimezone: true }),
  id: serial().primaryKey(),
  ref: text().notNull(),
  body: text().notNull(),
  authorEmail: text('author_email')
    .notNull()
    .references(() => staff.email),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull(),
});
export const searchSnapshots = pgTable('search_snapshots', {
  id: text().primaryKey(),
  exportedAt: timestamp('exported_at', { withTimezone: true }).notNull(),
  builtAt: timestamp('built_at', { withTimezone: true }).notNull(),
  record: jsonb().$type<import('../search/index.ts').SearchDocument[]>().notNull(),
});

export const messageDeliveries = pgTable('message_deliveries', {
  status: text().$type<'sent' | 'failed'>().notNull().default('sent'),
  attempts: integer().notNull().default(1),
  lastError: text('last_error'),
  id: text().primaryKey(),
  ref: text(),
  recipient: text().notNull(),
  locale: text().$type<'en' | 'es'>().notNull(),
  kind: text().$type<'email' | 'text'>().notNull(),
  name: text().notNull(),
  subject: text(),
  body: text().notNull(),
  sendAt: timestamp('send_at', { withTimezone: true }).notNull(),
  sentAt: timestamp('sent_at', { withTimezone: true }).notNull(),
});

export const officeRecords = pgTable(
  'office_records',
  {
    kind: text().notNull(),
    id: text().notNull(),
    record: jsonb().$type<unknown>().notNull(),
    revision: integer().default(1).notNull(),
  },
  (table) => [primaryKey({ columns: [table.kind, table.id] })],
);

const instantColumn = (name: string) => timestamp(name, { withTimezone: true });
export const hemTickets = pgTable('hem_tickets', {
  ref: text().primaryKey(),
  customerId: text('customer_id')
    .notNull()
    .references(() => customers.id),
  customerName: text('customer_name').notNull(),
  phone: text().notNull(),
  locale: text().$type<'en' | 'es'>().notNull(),
  purchaseId: text('purchase_id').notNull(),
  slug: text()
    .notNull()
    .references(() => products.slug),
  size: text().notNull(),
  inseam: doublePrecision().notNull(),
  unit: text().$type<'cm' | 'in'>().notNull(),
  pinnedNote: text('pinned_note').notNull(),
  notes: text().notNull(),
  promisedDate: date('promised_date').notNull(),
  shopId: text('shop_id').notNull(),
  status: text().$type<import('@st/shared/contracts/hems').HemTicket['status']>().notNull(),
  takenAt: instantColumn('taken_at').notNull(),
  outAt: instantColumn('out_at'),
  backAt: instantColumn('back_at'),
  readyAt: instantColumn('ready_at'),
  collectedAt: instantColumn('collected_at'),
  takenBy: text('taken_by').notNull(),
  outBy: text('out_by'),
  backBy: text('back_by'),
  readyBy: text('ready_by'),
  collectedBy: text('collected_by'),
});
export const auditLog = pgTable('audit_log', {
  id: serial().primaryKey(),
  actor: text().notNull(),
  action: text().notNull(),
  entity: text().notNull(),
  entityId: text('entity_id').notNull(),
  at: instantColumn('at').notNull(),
  before: jsonb(),
  after: jsonb(),
});
export const deskCustomerNotes = pgTable('desk_customer_notes', {
  version: integer().notNull().default(1),
  id: serial().primaryKey(),
  customerKey: text('customer_key').notNull(),
  body: text().notNull(),
  authorEmail: text('author_email')
    .notNull()
    .references(() => staff.email),
  createdAt: instantColumn('created_at').notNull(),
  editedAt: instantColumn('edited_at'),
});
export const helpFeedback = pgTable('help_feedback', {
  id: serial().primaryKey(),
  slug: text().notNull(),
  helpful: boolean().notNull(),
  at: instantColumn('at').notNull(),
});

export const searchSections = pgTable('search_sections', {
  id: text().primaryKey(),
  builtAt: instantColumn('built_at').notNull(),
  record: jsonb().$type<import('../search/sections.ts').SectionIndex>().notNull(),
});
