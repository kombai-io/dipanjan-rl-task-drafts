import { randomUUID } from 'node:crypto';
import { and, asc, desc, eq, gt, inArray, lte, lt, or, count, ilike } from 'drizzle-orm';
import type { z } from 'zod';
import { queueRequest, queueFilters } from '@st/shared/contracts/jobs';
import type { Database } from '../db/index.ts';
import type { Store } from '../db/queries/audit.ts';
import { recordAudit } from '../db/queries/audit.ts';
import { ApiError } from '../lib/errors.ts';
import { jobs, attempts } from './tables.ts';
export type JobHandler = (payload: Record<string, unknown>, at: Date) => Promise<unknown>;
export type JobHandlers = Record<string, JobHandler>;
export type QueueInput = {
  kind: string;
  key: string;
  runAt: Date;
  payload?: Record<string, unknown>;
};
export async function enqueueJob(db: Store, request: QueueInput, at: Date) {
  const spec = queueRequest.parse(request);
  const [created] = await db
    .insert(jobs)
    .values({ ...spec, id: randomUUID(), state: 'scheduled', createdAt: at, updatedAt: at })
    .onConflictDoNothing({ target: jobs.key })
    .returning();
  if (created) return created;
  const [prior] = await db.select().from(jobs).where(eq(jobs.key, spec.key));
  if (!prior || prior.kind !== spec.kind)
    throw new ApiError(409, 'JOB_KEY', 'This job reference belongs to a different operation.');
  return prior;
}
export async function markMissed(db: Database, started: Date) {
  return db
    .update(jobs)
    .set({
      state: 'missed',
      updatedAt: started,
      lastError: 'Scheduled before this worker started.',
    })
    .where(
      and(
        inArray(jobs.state, ['scheduled', 'retry']),
        lt(jobs.runAt, started),
        lt(jobs.createdAt, started),
      ),
    );
}
const leaseMs = 60000;
export async function claimJob(db: Database, at: Date) {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(jobs)
      .where(
        or(
          and(inArray(jobs.state, ['scheduled', 'retry']), lte(jobs.runAt, at)),
          and(eq(jobs.state, 'running'), lte(jobs.leaseUntil, at)),
        ),
      )
      .orderBy(asc(jobs.runAt), asc(jobs.createdAt), asc(jobs.id))
      .limit(1)
      .for('update', { skipLocked: true });
    if (!row) return;
    if (row.state === 'running' && row.leaseToken) {
      await tx
        .update(attempts)
        .set({ outcome: 'expired', detail: 'Worker lease expired.', finishedAt: at })
        .where(and(eq(attempts.jobId, row.id), eq(attempts.leaseToken, row.leaseToken)));
      if (row.attempts >= row.maxAttempts) {
        await tx
          .update(jobs)
          .set({
            state: 'dead',
            lastError: 'Worker lease expired.',
            updatedAt: at,
            leaseToken: null,
            leaseUntil: null,
          })
          .where(eq(jobs.id, row.id));
        return;
      }
    }
    const token = randomUUID();
    const [claimed] = await tx
      .update(jobs)
      .set({
        state: 'running',
        attempts: row.attempts + 1,
        leaseToken: token,
        leaseUntil: new Date(+at + leaseMs),
        updatedAt: at,
      })
      .where(eq(jobs.id, row.id))
      .returning();
    await tx.insert(attempts).values({
      jobId: row.id,
      number: claimed.attempts,
      startedAt: at,
      outcome: 'running',
      leaseToken: token,
    });
    return claimed;
  });
}
export async function finishJob(db: Database, id: string, lease: string, at: Date, error?: string) {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(jobs)
      .where(and(eq(jobs.id, id), eq(jobs.leaseToken, lease), eq(jobs.state, 'running')))
      .for('update');
    if (!row) return false;
    const state = error ? (row.attempts >= row.maxAttempts ? 'dead' : 'retry') : 'completed';
    const detail = error?.slice(0, 1000) ?? null;
    const retryAfter = 1000 * Math.min(3600, 15 * 2 ** (row.attempts - 1));
    await tx
      .update(jobs)
      .set({
        state,
        runAt: state === 'retry' ? new Date(+at + retryAfter) : row.runAt,
        updatedAt: at,
        leaseToken: null,
        leaseUntil: null,
        lastError: detail,
      })
      .where(eq(jobs.id, id));
    await tx
      .update(attempts)
      .set({ outcome: state, detail, finishedAt: at })
      .where(and(eq(attempts.jobId, id), eq(attempts.leaseToken, lease)));
    return true;
  });
}
export async function runNextJob(
  db: Database,
  handlers: JobHandlers,
  at: Date,
  now: () => Date = () => at,
) {
  const row = await claimJob(db, at);
  if (!row?.leaseToken) return false;
  const lease = row.leaseToken;
  const heartbeat = setInterval(() => {
    const t = now();
    void db
      .update(jobs)
      .set({ leaseUntil: new Date(+t + leaseMs) })
      .where(and(eq(jobs.id, row.id), eq(jobs.leaseToken, lease), gt(jobs.leaseUntil, t)))
      .catch((error) => console.error('Job lease:', error));
  }, leaseMs / 3);
  heartbeat.unref();
  try {
    const handler = handlers[row.kind];
    if (!handler) throw new Error('No worker registered for ' + row.kind);
    await handler(row.payload, at);
    await finishJob(db, row.id, lease, now());
  } catch (error) {
    await finishJob(
      db,
      row.id,
      lease,
      now(),
      error instanceof Error ? error.message : 'Job execution failed.',
    );
  } finally {
    clearInterval(heartbeat);
  }
  return true;
}
export async function replayJob(
  db: Database,
  id: string,
  actor: string,
  at: Date,
  reason?: string,
) {
  return db.transaction(async (tx) => {
    const [job] = await tx
      .select()
      .from(jobs)
      .where(and(eq(jobs.id, id), lte(jobs.createdAt, at)))
      .for('update');
    if (!job) throw new ApiError(404, 'MISSING_JOB', 'This job was not found.');
    if (!['dead', 'missed'].includes(job.state))
      throw new ApiError(409, 'JOB_ACTIVE', 'Only missed or dead jobs can be replayed.');
    const [next] = await tx
      .update(jobs)
      .set({
        state: 'scheduled',
        runAt: at,
        updatedAt: at,
        attempts: 0,
        leaseToken: null,
        leaseUntil: null,
        lastError: null,
      })
      .where(eq(jobs.id, id))
      .returning();
    await recordAudit(tx, {
      actor,
      entity: 'job',
      entityId: id,
      action: 'replay',
      at,
      before: { state: job.state, attempts: job.attempts },
      after: { state: next.state, reason: reason ?? null },
    });
    return next;
  });
}
export async function jobPage(db: Database, filters: z.infer<typeof queueFilters>, at: Date) {
  const query = '%' + filters.q.replace(/[\\%_]/g, '\\$&') + '%';
  const where = and(
    lte(jobs.createdAt, at),
    filters.kind && eq(jobs.kind, filters.kind),
    filters.state && eq(jobs.state, filters.state),
    filters.q
      ? or(ilike(jobs.key, query), ilike(jobs.kind, query), ilike(jobs.lastError, query))
      : undefined,
  );
  const [{ n }] = await db.select({ n: count() }).from(jobs).where(where);
  const page = Math.min(filters.page, Math.max(1, Math.ceil(n / filters.pageSize)));
  const col =
    filters.sort === 'kind' ? jobs.kind : filters.sort === 'attempts' ? jobs.attempts : jobs.runAt;
  const rows = await db
    .select()
    .from(jobs)
    .where(where)
    .orderBy((filters.direction === 'desc' ? desc : asc)(col), asc(jobs.id))
    .limit(filters.pageSize)
    .offset((page - 1) * filters.pageSize);
  return {
    rows: rows.map(
      ({ leaseToken: _token, leaseUntil: _expiry, payload: _privatePayload, ...row }) => row,
    ),
    total: n,
    page,
    pageSize: filters.pageSize,
  };
}
export async function jobHistory(db: Database, id: string, at: Date) {
  const [row] = await db
    .select()
    .from(jobs)
    .where(and(eq(jobs.id, id), lte(jobs.createdAt, at)));
  if (!row) throw new ApiError(404, 'MISSING_JOB', 'This job was not found.');
  return {
    id: row.id,
    kind: row.kind,
    events: await db
      .select({
        number: attempts.number,
        startedAt: attempts.startedAt,
        finishedAt: attempts.finishedAt,
        outcome: attempts.outcome,
        detail: attempts.detail,
      })
      .from(attempts)
      .where(and(eq(attempts.jobId, id), lte(attempts.startedAt, at)))
      .orderBy(asc(attempts.id)),
  };
}
