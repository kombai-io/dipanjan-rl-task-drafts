import { afterAll, beforeAll, expect, it } from 'vitest';
import { eq } from 'drizzle-orm';
import { openDatabase } from '../db/index.ts';
import { jobs } from './tables.ts';
import {
  enqueueJob,
  markMissed,
  runNextJob,
  replayJob,
  claimJob,
  finishJob,
  jobHistory,
} from './queue.ts';
import { jobsEnabled } from './runner.ts';
import { scheduledRuns } from './calendar.ts';
let store: Awaited<ReturnType<typeof openDatabase>>;
const boot = new Date('2026-03-06T14:00:00Z');
beforeAll(async () => {
  store = await openDatabase('memory://', '');
});
afterAll(async () => {
  await store.close();
});
it('schedules Thursday sends at nine shop time on either side of daylight saving', () => {
  expect(
    scheduledRuns(boot)
      .find((j) => j.kind === 'wishlist-digest')!
      .runAt.toISOString(),
  ).toBe('2026-03-12T13:00:00.000Z');
  expect(
    scheduledRuns(new Date('2026-03-04T20:00:00Z'))
      .find((j) => j.kind === 'wishlist-digest')!
      .runAt.toISOString(),
  ).toBe('2026-03-05T14:00:00.000Z');
  expect(jobsEnabled('off')).toBe(false);
  expect(jobsEnabled('on')).toBe(true);
});
it('retries failed work with backoff', async () => {
  const db = store.db;
  const old = new Date(+boot - 1000),
    entry = { kind: 'data-export', key: 'older', runAt: old };
  const first = await enqueueJob(db, entry, old);
  expect((await enqueueJob(db, entry, old)).id).toEqual(first.id);
  await markMissed(db, boot);
  expect(await claimJob(db, boot)).toBeUndefined();
  await replayJob(
    db,
    first.id,
    'developer@example.org',
    boot,
    'Customer requested another attempt.',
  );
  await db.update(jobs).set({ maxAttempts: 2 }).where(eq(jobs.id, first.id));
  const fail = {
    'data-export': async () => {
      throw new Error('unavailable');
    },
  };
  expect(await runNextJob(db, fail, boot)).toBe(true);
  expect(await claimJob(db, boot)).toBeUndefined();
  expect(await runNextJob(db, fail, new Date(+boot + 15000))).toBe(true);
  let [row] = await db.select().from(jobs).where(eq(jobs.id, first.id));
  expect(row).toMatchObject({ state: 'dead', attempts: 2, lastError: 'unavailable' });
  const later = new Date(+boot + 18000);
  await replayJob(db, first.id, 'developer@example.org', later);
  await runNextJob(db, { 'data-export': async () => true }, later);
  [row] = await db.select().from(jobs).where(eq(jobs.id, first.id));
  expect(row.state).toBe('completed');
  expect((await jobHistory(db, first.id, later)).events.map((e) => e.outcome)).toEqual([
    'retry',
    'dead',
    'completed',
  ]);
});
it('keeps only the active lease when two workers claim or a worker dies', async () => {
  const db = store.db;
  await enqueueJob(db, { kind: 'data-export', key: 'lease-test', runAt: boot }, boot);
  const claims = await Promise.all([claimJob(db, boot), claimJob(db, boot)]);
  expect(claims.filter(Boolean)).toHaveLength(1);
  const abandoned = claims.find(Boolean)!;
  const at = new Date(+boot + 61000);
  const second = await claimJob(db, at);
  expect(second?.attempts).toBe(2);
  expect(await finishJob(db, abandoned.id, abandoned.leaseToken!, at)).toBe(false);
  expect(await finishJob(db, abandoned.id, second!.leaseToken!, at)).toBe(true);
});
