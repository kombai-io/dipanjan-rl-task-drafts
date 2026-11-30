import { createHmac, randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import {
  shopWebhookClockHeader,
  shopWebhookHeader,
  shopWebhookPayload,
  type ShopWebhookEvent,
} from '@st/shared/contracts/shop-webhooks';
import { createApi } from '../../app.ts';
import { openDatabase } from '../../db/index.ts';
import { shopWebhookEvents } from '../../db/queries/shop-webhooks.ts';
import { registerVendorWebhook } from './shop-system.ts';

let database: Awaited<ReturnType<typeof openDatabase>>;
const secret = 'webhook-receiver-test';
beforeAll(async () => {
  database = await openDatabase('memory://', '');
});
afterAll(async () => {
  await database?.close();
});

it('authenticates webhook transport and logs each vendor event exactly once', async () => {
  vi.stubEnv('SHOP_SYSTEM_WEBHOOK_SECRET', secret);
  const app = createApi();
  registerVendorWebhook(app, database.db);
  const payload: ShopWebhookEvent = {
    type: 'delivery',
    id: randomUUID(),
    at: '2027-05-14T14:18:00.000Z',
    shop: 'red-hook',
    ref: 'DL-CHECK',
    po: 'PO-CHECK',
    lines: [{ slug: 'linen-shirt', size: 'M', qty: 2, damaged: 0 }],
  };
  const request = (
    body: ShopWebhookEvent,
    signature?: string,
    stamp = String(Math.floor(Date.now() / 1000)),
  ) =>
    app.inject({
      method: 'POST',
      url: '/api/hooks/shop-system',
      payload: body,
      headers: {
        [shopWebhookClockHeader]: stamp,
        [shopWebhookHeader]:
          signature ??
          'sha256=' +
            createHmac('sha256', secret)
              .update(stamp + '.' + shopWebhookPayload(body))
              .digest('hex'),
      },
    });
  try {
    expect((await request(payload, 'sha256=' + '1'.repeat(64))).statusCode).toBe(401);
    expect((await request(payload, undefined, '1')).statusCode).toBe(401);
    const responses = await Promise.all([request(payload), request(payload)]);
    expect(responses.map((row) => row.statusCode).sort()).toEqual([200, 202]);
    expect((await request({ ...payload, shop: 'greenpoint' })).statusCode).toBe(409);
    const rows = await database.db
      .select()
      .from(shopWebhookEvents)
      .where(eq(shopWebhookEvents.id, payload.id));
    expect(rows).toHaveLength(1);
    expect(rows[0].body).toEqual(payload);
  } finally {
    vi.unstubAllEnvs();
    await app.close();
  }
});
