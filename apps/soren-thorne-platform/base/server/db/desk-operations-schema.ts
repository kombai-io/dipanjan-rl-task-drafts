import { integer, jsonb, pgTable, text, timestamp, index } from 'drizzle-orm/pg-core';
import type { StockCount } from '@st/shared/contracts/vendor-retail';
import type { IssueInput } from '@st/shared/contracts/desk-operations';
import { staff } from './schema.ts';

const time = (name: string) => timestamp(name, { withTimezone: true });
export const counterWrites = pgTable('counter_writes', {
  key: text().primaryKey(),
  fingerprint: text().notNull(),
  actor: text()
    .notNull()
    .references(() => staff.email),
  at: time('at').notNull(),
  result: jsonb().$type<unknown>(),
});
export const countDrafts = pgTable(
  'counter_count_sheets',
  {
    id: text().primaryKey(),
    version: integer().notNull().default(1),
    preparedBy: text('prepared_by')
      .notNull()
      .references(() => staff.email),
    createdAt: time('created_at').notNull(),
    postedAt: time('posted_at'),
    postedBy: text('posted_by').references(() => staff.email),
    vendorCountId: text('vendor_count_id'),
    lines: jsonb().$type<StockCount['lines']>().notNull(),
  },
  (table) => [index('counter_count_sheets_recent').on(table.createdAt)],
);
export const counterIssues = pgTable(
  'counter_issues',
  {
    id: text().primaryKey(),
    shopId: text('shop_id').notNull(),
    title: text().notNull(),
    kind: text().$type<IssueInput['kind']>().notNull(),
    ownerEmail: text('owner_email')
      .notNull()
      .references(() => staff.email),
    dueOn: text('due_on').notNull(),
    reservationRef: text('reservation_ref'),
    status: text().$type<'open' | 'resolved'>().notNull().default('open'),
    createdAt: time('created_at').notNull(),
    updatedAt: time('updated_at').notNull(),
    resolvedAt: time('resolved_at'),
    version: integer().notNull().default(1),
  },
  (table) => [index('counter_issues_shop_status').on(table.shopId, table.status, table.dueOn)],
);
export const counterIssueNotes = pgTable(
  'counter_issue_notes',
  {
    id: text().primaryKey(),
    issueId: text('issue_id')
      .notNull()
      .references(() => counterIssues.id),
    authorEmail: text('author_email')
      .notNull()
      .references(() => staff.email),
    body: text().notNull(),
    createdAt: time('created_at').notNull(),
    editedAt: time('edited_at'),
    version: integer().notNull().default(1),
  },
  (table) => [index('counter_issue_notes_thread').on(table.issueId, table.createdAt)],
);
