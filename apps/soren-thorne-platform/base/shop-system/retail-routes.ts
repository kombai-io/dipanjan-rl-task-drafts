import type { FastifyInstance } from 'fastify';
import { clockParams, recordParams } from '@st/shared/contracts/service';
import {
  countsQuery,
  deliveryQuery,
  giftCardHistoryQuery,
  giftCardParams,
  giftCardQuery,
  issueGiftCard,
  postCount,
  postReturn,
  purchasesQuery,
  receiveDelivery,
  returnsQuery,
  voidGiftCard,
} from '@st/shared/contracts/vendor-retail';
import { readInstant } from '@st/shared/request-time';
import { cursorPage, vendorWriteKey } from './http.ts';
import type { Ledger } from './ledger.ts';
import { effective } from './routes.ts';

export function registerRetailRoutes(app: FastifyInstance, ledger: Ledger) {
  app.get('/purchases', async (request) => {
    const { phone, asOf } = purchasesQuery.parse(request.query);
    return cursorPage(request, ledger.purchases(effective(asOf), phone));
  });
  app.get('/purchases/:id', async (request) => {
    const { id } = recordParams.parse(request.params);
    const { asOf } = clockParams.parse(request.query);
    return ledger.purchase(id, effective(asOf));
  });

  app.get('/deliveries', async (request) => {
    const { asOf, shop, status } = deliveryQuery.parse(request.query);
    return cursorPage(request, ledger.deliveries(effective(asOf), shop, status));
  });
  app.get('/deliveries/:id', async (request) => {
    const { id } = recordParams.parse(request.params);
    const { asOf } = clockParams.parse(request.query);
    return ledger.delivery(id, effective(asOf));
  });
  app.post('/deliveries/:id/receive', async (request, reply) => {
    const { id } = recordParams.parse(request.params);
    const input = receiveDelivery.parse(request.body);
    return reply.code(201).send(ledger.receive(id, input, vendorWriteKey(request)));
  });

  app.get('/counts', async (request) => {
    const { asOf, shop } = countsQuery.parse(request.query);
    return cursorPage(request, ledger.counts(effective(asOf), shop));
  });
  app.post('/counts', async (request, reply) => {
    const input = postCount.parse(request.body);
    return reply.code(201).send(ledger.postCount(input, vendorWriteKey(request)));
  });

  app.get('/returns', async (request) => {
    const { asOf, shop, purchase } = returnsQuery.parse(request.query);
    return cursorPage(request, ledger.returns(effective(asOf), purchase, shop));
  });
  app.post('/returns', async (request, reply) => {
    const input = postReturn.parse(request.body);
    return reply.code(201).send(ledger.postReturn(input, vendorWriteKey(request)));
  });

  app.get('/gift-cards', async (request) => {
    const { asOf, shop } = giftCardHistoryQuery.parse(request.query);
    return cursorPage(request, ledger.giftCards(effective(asOf), shop));
  });
  app.get('/gift-cards/:number', async (request) => {
    const { number } = giftCardParams.parse(request.params);
    const { asOf, pin } = giftCardQuery.parse(request.query);
    return ledger.giftCard(number, effective(asOf), pin);
  });
  app.post('/gift-cards', async (request, reply) => {
    const input = issueGiftCard.parse(request.body);
    return reply.code(201).send(ledger.issueGiftCard(input, vendorWriteKey(request)));
  });
  app.post('/gift-cards/:number/void', async (request) => {
    const { number } = giftCardParams.parse(request.params);
    const { at, shop } = voidGiftCard.parse(request.body);
    return ledger.voidGiftCard(number, shop, readInstant(at), vendorWriteKey(request));
  });
}
