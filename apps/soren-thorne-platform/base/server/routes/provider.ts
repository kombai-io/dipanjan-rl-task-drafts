import { providerRetry } from '@st/shared/contracts/provider';
import { retryProviderMessage } from '../notifications/provider.ts';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { providerEvent, providerId, webhookSecret } from '@st/shared/contracts/provider';
import { acceptReceipt, receiptHistory } from '../db/queries/provider-receipts.ts';
import { recordAudit } from '../db/queries/audit.ts';
import type { Database } from '../db/index.ts';
import { requestTime, staffSession } from '../lib/session.ts';
import { clock } from '../lib/clock.ts';
import { ApiError } from '../lib/errors.ts';
import { providerHistory, suppressionList } from '../notifications/provider.ts';
export function registerProvider(app: FastifyInstance, db: Database) {
  app.post('/api/hooks/messaging', async (req, res) => {
    const sig = String(req.headers['x-st-signature'] ?? '');
    const expected = createHmac('sha256', webhookSecret())
      .update(JSON.stringify(req.body))
      .digest();
    if (!/^[0-9a-f]{64}$/i.test(sig) || !timingSafeEqual(Buffer.from(sig, 'hex'), expected))
      throw new ApiError(403, 'SIGNATURE', 'Invalid receipt signature.');
    const event = providerEvent.parse(req.body);
    const created = await acceptReceipt(db, event, clock());
    return res.code(created ? 201 : 200).send({ id: event.id, duplicate: !created });
  });
  async function signed(req: FastifyRequest) {
    const actor = await staffSession(db, req, 'office');
    if (!actor) throw new ApiError(401, 'SIGN_IN_REQUIRED', 'Sign in to see delivery history.');
    return actor;
  }
  app.get('/api/office/provider/messages/:id', async (req, res) => {
    await signed(req);
    res.header('cache-control', 'no-store');
    const at = requestTime(req),
      { id } = providerId.parse(req.params);
    const report = await providerHistory(id, at);
    const events = await receiptHistory(db, report.message.clientId, at);
    return { ...report, events };
  });
  app.post('/api/office/provider/messages/:id/retry', async (req, res) => {
    const actor = await signed(req);
    res.header('cache-control', 'no-store');
    const { eventId } = providerRetry.parse(req.body),
      { id } = providerId.parse(req.params);
    const at = requestTime(req);
    const result = await retryProviderMessage(id, eventId, at);
    await recordAudit(db, {
      actor: actor.email,
      entity: 'delivery',
      entityId: result.clientId,
      action: 'request-retry',
      at,
      before: { eventId },
      after: { attempt: result.attempt, startedAt: result.at },
    });
    return result;
  });
  app.get('/api/office/provider/suppressions', async (req, res) => {
    await signed(req);
    res.header('cache-control', 'no-store');
    return suppressionList(requestTime(req));
  });
}
