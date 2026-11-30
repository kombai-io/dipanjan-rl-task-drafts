import { createHmac, timingSafeEqual } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import {
  defaultShopWebhookSecret,
  shopWebhookClockHeader,
  shopWebhookEvent,
  shopWebhookHeader,
  shopWebhookPayload,
  type ShopWebhookEvent,
} from '@st/shared/contracts/shop-webhooks';
import type { Database } from '../../db/index.ts';
import { logShopWebhook } from '../../db/queries/shop-webhooks.ts';
import { ApiError } from '../../lib/errors.ts';
import { clock } from '../../lib/clock.ts';

const acceptedSkew = 5 * 60 * 1000;

function verified(event: ShopWebhookEvent, timestamp: unknown, signature: unknown) {
  if (
    typeof timestamp !== 'string' ||
    !/^\d{1,12}$/.test(timestamp) ||
    Math.abs(Date.now() - Number(timestamp) * 1000) > acceptedSkew
  )
    return false;
  if (typeof signature !== 'string' || !/^sha256=[0-9a-f]{64}$/.test(signature)) return false;
  const secret = process.env.SHOP_SYSTEM_WEBHOOK_SECRET ?? defaultShopWebhookSecret;
  const expected = createHmac('sha256', secret)
    .update(timestamp + '.' + shopWebhookPayload(event))
    .digest();
  return timingSafeEqual(expected, Buffer.from(signature.slice(7), 'hex'));
}

export function registerVendorWebhook(app: FastifyInstance, db: Database) {
  app.post('/api/hooks/shop-system', async (request, reply) => {
    const event = shopWebhookEvent.parse(request.body);
    if (
      !verified(event, request.headers[shopWebhookClockHeader], request.headers[shopWebhookHeader])
    ) {
      throw new ApiError(401, 'shop_webhook_signature', 'The shop webhook signature is invalid.');
    }
    const result = await logShopWebhook(db, event, clock());
    return reply.code(result.duplicate ? 200 : 202).send(result);
  });
}
