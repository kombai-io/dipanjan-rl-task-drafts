import type { FastifyInstance, FastifyRequest } from 'fastify';
import {
  callbackList,
  createCallback,
  changeCallback,
} from '@st/shared/contracts/customer-request';
import { recordParams } from '@st/shared/contracts/service';
import type { Database } from '../../db/index.ts';
import { requestTime } from '../../lib/session.ts';
import type { CounterActor } from '../../db/queries/desk-retail.ts';
import {
  callbackPage,
  readCallback,
  newCallback,
  updateCallback,
} from '../../db/queries/customer-requests.ts';
export function registerCallbacks(
  app: FastifyInstance,
  db: Database,
  actor: (request: FastifyRequest) => CounterActor & { shopId: string },
) {
  app.get('/requests', (req) =>
    callbackPage(db, actor(req).shopId, requestTime(req), callbackList.parse(req.query)),
  );
  app.get('/requests/:id', (req) =>
    readCallback(db, recordParams.parse(req.params).id, actor(req).shopId, requestTime(req)),
  );
  app.post('/requests', async (req, reply) =>
    reply
      .code(201)
      .send(await newCallback(db, actor(req), requestTime(req), createCallback.parse(req.body))),
  );
  app.patch('/requests/:id', (req) =>
    updateCallback(
      db,
      recordParams.parse(req.params).id,
      actor(req),
      requestTime(req),
      changeCallback.parse(req.body),
    ),
  );
}
