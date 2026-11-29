import { customerCredit } from '../../db/queries/customer-credit.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import type { FastifyInstance } from 'fastify';
import {
  creditQuery,
  giftCardLookup,
  returnHistoryQuery,
} from '@st/shared/contracts/customer-retail';
import { recordParams } from '@st/shared/contracts/service';
import type { Database } from '../../db/index.ts';
import {
  cardBalance,
  receiptFor,
  receiptReturns,
  type PublicRetailVendor,
} from '../../db/queries/customer-retail.ts';
import { ApiError } from '../../lib/errors.ts';
import { AttemptLimit } from '../../lib/rate-limit.ts';
import { requestTime } from '../../lib/session.ts';
import { accountViewer } from './customer-session.ts';

export function registerCustomerRetail(
  app: FastifyInstance,
  db: Database,
  vendor: PublicRetailVendor & Pick<ShopSystemClient, 'purchases' | 'returns' | 'giftCard'>,
) {
  app.get('/api/web/account/credit', async (request, reply) => {
    const viewer = await accountViewer(db, request, reply);
    return customerCredit(
      vendor,
      viewer.phone,
      requestTime(request),
      creditQuery.parse(request.query),
    );
  });
  app.get('/api/web/account/purchases/:id', async (request, reply) => {
    const customer = await accountViewer(db, request, reply);
    const { id } = recordParams.parse(request.params);
    return receiptFor(vendor, customer, id, requestTime(request));
  });
  app.get('/api/web/account/purchases/:id/returns', async (request, reply) => {
    const customer = await accountViewer(db, request, reply);
    const { id } = recordParams.parse(request.params);
    return receiptReturns(
      vendor,
      customer,
      id,
      requestTime(request),
      returnHistoryQuery.parse(request.query),
    );
  });
  const attempts = new AttemptLimit(5, 15 * 60_000);
  app.post('/api/web/gift-cards/balance', async (request, reply) => {
    reply.header('cache-control', 'no-store');
    const at = requestTime(request);
    const { number, pin } = giftCardLookup.parse(request.body);
    const attempt = attempts.take(request.ip, at);
    try {
      const result = await cardBalance(vendor, number, pin, at);
      attempt.refund();
      return result;
    } catch (error) {
      if (!(error instanceof ApiError) || error.code !== 'CARD_NOT_FOUND') attempt.refund();
      else if (attempt.exhausted())
        throw new ApiError(429, 'RATE_LIMITED', 'Please wait before trying another card lookup.');
      throw error;
    }
  });
}
