import type { FastifyInstance } from 'fastify';
import {
  hemRefParams,
  hemPhoneQuery,
  hemListQuery,
  hemIntake,
  hemTransition,
} from '@st/shared/contracts/hems';
import { registerHemErrorHandler } from '../../db/queries/hems-http.ts';
import {
  listHems,
  readHem,
  purchaseChoices,
  progressHem,
  publicHem,
  takeIn,
} from '../../db/queries/hems.ts';
import type { Database } from '../../db/index.ts';
import { staffNames } from '../../db/queries/desk-retail.ts';
import { requestTime, staffSession, customerSession } from '../../lib/session.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';

export function registerHems(app: FastifyInstance, db: Database, vendor: ShopSystemClient) {
  app.register(async (scope) => {
    registerHemErrorHandler(scope);
    scope.addHook('preHandler', async (req, reply) => {
      reply.header('cache-control', 'no-store');
      const actor = await staffSession(db, req, 'desk');
      if (!actor?.shopId)
        return reply
          .code(401)
          .send({ error: { code: 'SIGN_IN', message: 'Sign in to the Shop Desk.' } });
      req.setDecorator('hemStaff', { shopId: actor.shopId, email: actor.email });
    });
    scope.decorateRequest('hemStaff', null);
    scope.get('/api/desk/hems', (req) => {
      const filters = hemListQuery.parse(req.query);
      return listHems(db, filters, requestTime(req), filters.customerId);
    });
    scope.get('/api/desk/hems/round', (req) =>
      listHems(db, hemListQuery.parse(req.query), requestTime(req), undefined, true),
    );
    scope.get('/api/desk/hems/purchases', async (req) => {
      const { phone } = hemPhoneQuery.parse(req.query);
      const at = requestTime(req);
      return purchaseChoices(db, phone, at, await vendor.purchases(phone, at));
    });
    scope.post('/api/desk/hems', async (req, reply) => {
      const input = hemIntake.parse(req.body);
      const at = requestTime(req);
      const actor = req.getDecorator<{ email: string; shopId: string }>('hemStaff');
      const ticket = await takeIn(db, input, at, actor, await vendor.purchases(input.phone, at));
      return reply.code(201).send(ticket);
    });
    scope.get('/api/desk/hems/:ref', async (req) => {
      const ticket = await readHem(db, hemRefParams.parse(req.params).ref, requestTime(req));
      const names = await staffNames(db, [
        ticket.takenBy,
        ticket.outBy,
        ticket.backBy,
        ticket.readyBy,
        ticket.collectedBy,
      ]);
      return { ...ticket, names };
    });
    scope.post('/api/desk/hems/:ref/status', (req) => {
      const { ref } = hemRefParams.parse(req.params);
      const { status } = hemTransition.parse(req.body);
      const { email } = req.getDecorator<{ email: string }>('hemStaff');
      return progressHem(db, ref, status, email, requestTime(req));
    });
  });
  app.register(async (account) => {
    registerHemErrorHandler(account);
    account.addHook('preHandler', async (req, reply) => {
      reply.header('cache-control', 'no-store');
      const user = await customerSession(db, req);
      if (!user)
        return reply
          .code(401)
          .send({ error: { code: 'SIGN_IN', message: 'Sign in to your account.' } });
      req.setDecorator('hemCustomer', user.id);
    });
    account.decorateRequest('hemCustomer', null);
    account.get('/api/web/account/hems', async (req) => {
      const { stages: _stages, ...page } = await listHems(
        db,
        hemListQuery.parse(req.query),
        requestTime(req),
        req.getDecorator<string>('hemCustomer'),
      );
      return { ...page, rows: page.rows.map(publicHem) };
    });
    account.get('/api/web/account/hems/:ref', async (req) => {
      const { ref } = hemRefParams.parse(req.params);
      return publicHem(
        await readHem(db, ref, requestTime(req), req.getDecorator<string>('hemCustomer')),
      );
    });
  });
}
