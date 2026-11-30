import { changeRetention, retentionSheet } from '../db/queries/audit-retention.ts';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { queueId, queueReplay, queueFilters } from '@st/shared/contracts/jobs';
import type { Database } from '../db/index.ts';
import { jobHistory, jobPage, replayJob } from '../jobs/queue.ts';
import { staffSession, requestTime } from '../lib/session.ts';
import { ApiError } from '../lib/errors.ts';
export function registerSystemJobs(app: FastifyInstance, db: Database) {
  async function actor(req: FastifyRequest, replay = false) {
    const user = await staffSession(db, req, 'office');
    if (!user) throw new ApiError(401, 'SIGN_IN_REQUIRED', 'Sign in to the office.');
    if (!['developer', 'engineering', ...(replay ? [] : ['owner'])].includes(user.role))
      throw new ApiError(
        403,
        'ACCESS_DENIED',
        replay
          ? 'Only a developer can replay a job.'
          : 'Only the owner and developers can inspect jobs.',
      );
    return user;
  }
  app.get('/api/office/retention', async (req) => {
    await actor(req);
    return retentionSheet(db, requestTime(req));
  });
  app.post('/api/office/retention', async (req) => {
    const user = await actor(req);
    return changeRetention(db, req.body, user.email, requestTime(req));
  });
  app.get('/api/office/jobs', async (req) => {
    await actor(req);
    return jobPage(db, queueFilters.parse(req.query), requestTime(req));
  });
  app.get('/api/office/jobs/:id', async (req) => {
    await actor(req);
    return jobHistory(db, queueId.parse(req.params).id, requestTime(req));
  });
  app.post('/api/office/jobs/:id/replay', async (req) => {
    const user = await actor(req, true);
    return replayJob(
      db,
      queueId.parse(req.params).id,
      user.email,
      requestTime(req),
      queueReplay.parse(req.body ?? {}).reason,
    );
  });
}
