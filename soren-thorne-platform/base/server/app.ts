import type { Database } from './db/index.ts';
import Fastify from 'fastify';
import { installErrors } from './lib/errors.ts';
import { clock } from './lib/clock.ts';
import { ShopSystemClient } from './shop-system/client.ts';
import { clockParams } from '@st/shared/contracts/service';

import { registerStock } from './routes/web/stock.ts';
import { registerReservations } from './routes/web/reservations.ts';

export function createApi(vendor = new ShopSystemClient(), db?: Database) {
  const app = Fastify();
  installErrors(app);
  app.get('/api/clock', async (request) => ({
    now: clock(clockParams.parse(request.query).asOf).toISOString(),
  }));
  app.get('/api/web/shops', async (request) => {
    const shops = await vendor.shops(clock(clockParams.parse(request.query).asOf));
    return shops
      .filter((shop) => shop.status === 'open')
      .map(({ internal, staffNote, ...record }) => record);
  });
  registerStock(app, vendor);
  registerReservations(app, vendor, db);
  return app;
}
