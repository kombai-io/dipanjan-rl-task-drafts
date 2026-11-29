import { queueFutureLookbooks } from '../db/queries/lookbooks.ts';
import type { Database } from '../db/index.ts';
import { clock } from '../lib/clock.ts';
import { scheduledRuns } from './calendar.ts';
import { enqueueJob, markMissed, runNextJob, type JobHandlers } from './queue.ts';
export function jobsEnabled(value = process.env.JOBS) {
  return !['off', 'false', '0'].includes(value?.trim().toLowerCase() ?? '');
}
export function startJobRunner(
  db: Database,
  handlers: JobHandlers,
  onError: (e: unknown) => void,
  now: () => Date = clock,
) {
  const boot = now();
  let closing = false,
    initialized = false,
    lastScheduled = '',
    current: Promise<void> | undefined;
  async function work() {
    const at = now();
    if (!initialized) {
      await markMissed(db, boot);
      await queueFutureLookbooks(db, boot);
      initialized = true;
    }
    const minute = Math.floor(+at / 60000).toString();
    if (minute !== lastScheduled) {
      // Keep the next occurrence in the queue before it is due. An offline gap is never replayed.
      const future = scheduledRuns(at, boot);
      await db.transaction(async (tx) => {
        for (const item of future) await enqueueJob(tx, item, at);
      });
      lastScheduled = minute;
    }
    for (let i = 0; !closing && i < 50; i++)
      if (!(await runNextJob(db, handlers, now(), now))) break;
  }
  function tick() {
    if (!closing && !current)
      current = work()
        .catch(onError)
        .finally(() => {
          current = undefined;
        });
  }
  const timer = setInterval(tick, 1000);
  timer.unref();
  tick();
  return async () => {
    closing = true;
    clearInterval(timer);
    await current;
  };
}
