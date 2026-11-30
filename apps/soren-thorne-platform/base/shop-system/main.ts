import { defaultShopWebhookSecret } from '@st/shared/contracts/shop-webhooks';
import { z } from 'zod';
import { createSandbox } from './app.ts';

import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const root = dirname(createRequire(import.meta.url).resolve('@st/shop-system/package.json'));
const maxPerMinute = z.coerce
  .number()
  .int()
  .min(1)
  .max(100_000)
  .optional()
  .parse(process.env.SHOP_SYSTEM_MAX_PER_MINUTE);
const app = createSandbox(
  undefined,
  process.env.SHOP_SYSTEM_JOURNAL ?? join(root, '..', '.data', 'shop-system', 'journal.json'),
  {
    maxPerMinute,
    webhooks: {
      url:
        process.env.SHOP_SYSTEM_WEBHOOK_URL ??
        'http://127.0.0.1:' + (process.env.API_PORT ?? 4000) + '/api/hooks/shop-system',
      secret: process.env.SHOP_SYSTEM_WEBHOOK_SECRET ?? defaultShopWebhookSecret,
    },
  },
);
await app.listen({
  port: Number(process.env.SANDBOX_PORT ?? 4100),
  host: process.env.HOST ?? '127.0.0.1',
});
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    void app.close();
  });
}
