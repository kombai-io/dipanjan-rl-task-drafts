import type { FastifyInstance } from 'fastify';
import { emptyBody } from '@st/shared/contracts/service';
import type { Database } from '../../db/index.ts';
import { recordAudit } from '../../db/queries/audit.ts';
import { sendDueMessages } from '../../jobs/customer-messages.ts';
import { requestTime, staffSession } from '../../lib/session.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';

export function registerMessageRun(app: FastifyInstance, db: Database, vendor: ShopSystemClient) {
  app.post('/api/office/messages/run', async (req, reply) => {
    reply.header('cache-control', 'no-store');
    const user = await staffSession(db, req, 'office');
    if (!user) return reply.code(401).send({ error: 'Sign in' });
    emptyBody.parse(req.body);
    const at = requestTime(req);
    const result = await sendDueMessages(db, vendor, at);
    await recordAudit(db, {
      actor: user.email,
      action: 'run',
      entity: 'sender',
      entityId: 'customer-messages',
      at,
      before: null,
      after: result,
    });
    return result;
  });
}
