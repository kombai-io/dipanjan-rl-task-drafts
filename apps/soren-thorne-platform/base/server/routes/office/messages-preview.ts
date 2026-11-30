import type { FastifyInstance } from 'fastify';
import { deliveryQuery, deliveryRetry, messagePreviewQuery } from '@st/shared/contracts/messages';
import type { Database } from '../../db/index.ts';
import { deliveryPage, retryDelivery } from '../../db/queries/deliveries.ts';
import { requestTime, staffSession } from '../../lib/session.ts';
import { loadPreview } from '../../notifications/preview.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';

export function registerOfficeMessages(
  app: FastifyInstance,
  db: Database,
  vendor: ShopSystemClient,
) {
  app.get('/api/office/messages/preview', async (request, reply) => {
    reply.header('cache-control', 'no-store');
    if (!(await staffSession(db, request, 'office')))
      return reply.code(401).send({ error: 'Sign in' });
    return loadPreview(db, vendor, messagePreviewQuery.parse(request.query), requestTime(request));
  });
  app.get('/api/office/messages/log', async (request, reply) => {
    reply.header('cache-control', 'no-store');
    if (!(await staffSession(db, request, 'office')))
      return reply.code(401).send({ error: 'Sign in' });
    return deliveryPage(db, deliveryQuery.parse(request.query), requestTime(request));
  });
  app.post('/api/office/messages/retry', async (request, reply) => {
    reply.header('cache-control', 'no-store');
    const actor = await staffSession(db, request, 'office');
    if (!actor) return reply.code(401).send({ error: 'Sign in' });
    const { id } = deliveryRetry.parse(request.body);
    const row = await retryDelivery(db, id, actor.email, requestTime(request));
    return row ?? reply.code(404).send({ error: 'Delivery not found.' });
  });
}
