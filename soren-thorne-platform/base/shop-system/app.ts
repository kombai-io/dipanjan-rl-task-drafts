import Fastify from 'fastify';
import { movementQuery } from '@st/shared/contracts/vendor';
import { clockParams, recordParams } from '@st/shared/contracts/service';
import { readInstant } from '@st/shared/request-time';
import { readSeed } from './seed.ts';
import { Ledger, VendorError } from './ledger.ts';
import { effective, registerVendorRoutes } from './routes.ts';
import { registerRetailRoutes } from './retail-routes.ts';
import { authenticateVendor, cursorPage } from './http.ts';
import { registerShopWebhooks } from './webhooks.ts';

export function createSandbox(
  seed = readSeed(),
  journal?: string,
  options: {
    apiKey?: string;
    maxPerMinute?: number;
    webhooks?: { url: string; secret: string };
  } = {},
) {
  const ledger = new Ledger(seed, journal);
  const app = Fastify();
  authenticateVendor(app, options);

  app.get('/shops', async (request) => {
    clockParams.parse(request.query);
    return cursorPage(request, seed.shops);
  });
  app.get('/shops/:id', async (request) => {
    const { id } = recordParams.parse(request.params);
    clockParams.parse(request.query);
    const shop = seed.shops.find((s) => s.id === id);
    if (!shop) throw new VendorError(404, 'Unknown shop.', 'shop_not_found');
    return shop;
  });
  app.get('/stock/export', async (request) => {
    clockParams.parse(request.query);
    return seed.exported;
  });
  app.get('/movements', async (request) => {
    const { since } = movementQuery.parse(request.query);
    const { asOf } = clockParams.parse(request.query);
    const start = readInstant(since ?? seed.exported.exportedAt).getTime();
    const end = asOf ? effective(asOf).getTime() : Number.POSITIVE_INFINITY;
    return cursorPage(
      request,
      ledger.allMovements().filter((row) => {
        const at = Date.parse(row.at);
        return at > start && at <= end;
      }),
    );
  });
  registerVendorRoutes(app, ledger);
  registerRetailRoutes(app, ledger);
  if (options.webhooks) registerShopWebhooks(app, ledger, options.webhooks);
  return app;
}
