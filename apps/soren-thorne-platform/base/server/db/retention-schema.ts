import { pgTable, text, integer, timestamp } from 'drizzle-orm/pg-core';
import { auditLog } from './schema.ts';
const time = (name: string) => timestamp(name, { withTimezone: true }).notNull();
export const auditArchives = pgTable('audit_archives', {
  entry: integer('entry_id')
    .primaryKey()
    .references(() => auditLog.id),
  at: time('archived_at'),
});
export const archiveRuns = pgTable('audit_archive_runs', {
  month: text().primaryKey(),
  at: time('run_at'),
  before: time('cutoff'),
  days: integer().notNull(),
  archived: integer().notNull(),
});
