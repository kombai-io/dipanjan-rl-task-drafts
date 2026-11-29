import { pgTable, text, timestamp, integer, jsonb, serial } from 'drizzle-orm/pg-core';
import type { JobState, JobKind } from '@st/shared/contracts/jobs';
const instant = (name: string) => timestamp(name, { withTimezone: true });
export const jobs = pgTable('job_queue', {
  id: text().primaryKey(),
  kind: text().$type<JobKind>().notNull(),
  key: text().unique().notNull(),
  payload: jsonb().$type<Record<string, unknown>>().notNull(),
  runAt: instant('run_at').notNull(),
  createdAt: instant('created_at').notNull(),
  updatedAt: instant('updated_at').notNull(),
  state: text().$type<JobState>().notNull(),
  attempts: integer().notNull().default(0),
  maxAttempts: integer('max_attempts').notNull().default(5),
  lastError: text('last_error'),
  leaseToken: text('lease_token'),
  leaseUntil: instant('lease_until'),
});
export const attempts = pgTable('job_attempts', {
  id: serial().primaryKey(),
  jobId: text('job_id')
    .notNull()
    .references(() => jobs.id),
  number: integer().notNull(),
  startedAt: instant('started_at').notNull(),
  finishedAt: instant('finished_at'),
  outcome: text().notNull(),
  detail: text(),
  leaseToken: text('lease_token').notNull(),
});
