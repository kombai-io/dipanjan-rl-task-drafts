import type { FastifyInstance } from 'fastify';
import { stockQuery } from '@st/shared/contracts/vendor';
import { clock } from '../../lib/clock.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';

export function registerStock(app: FastifyInstance, vendor: ShopSystemClient) {
  app.get('/api/web/stock', async (request) => {
    const { asOf, slug, shop } = stockQuery.parse(request.query);
    return vendor.stock(clock(asOf), slug, shop);
  });
}
