import type { FastifyInstance } from 'fastify';
import { fitBrand, fitPreference, fitPreferencesQuery } from '@st/shared/contracts/customer-fit';
import { emptyBody } from '@st/shared/contracts/service';
import type { Database } from '../../db/index.ts';
import { fitHint, fitPreferences, writeFit } from '../../db/queries/customer-fit.ts';
import { requestTime } from '../../lib/session.ts';
import { accountViewer } from './customer-session.ts';

export function registerCustomerFit(app: FastifyInstance, db: Database) {
  app.get('/api/web/account/sizes', async (request, reply) => {
    const customer = await accountViewer(db, request, reply);
    return fitPreferences(
      db,
      customer.id,
      requestTime(request),
      fitPreferencesQuery.parse(request.query),
    );
  });
  app.get('/api/web/account/sizes/:brand', async (request, reply) => {
    const customer = await accountViewer(db, request, reply);
    return fitHint(db, customer.id, fitBrand.parse(request.params).brand, requestTime(request));
  });
  app.put('/api/web/account/sizes/:brand', async (request, reply) => {
    const customer = await accountViewer(db, request, reply);
    const { brand } = fitBrand.parse(request.params);
    return writeFit(
      db,
      customer.id,
      brand,
      fitPreference.parse(request.body),
      requestTime(request),
    );
  });
  app.delete('/api/web/account/sizes/:brand', async (request, reply) => {
    const customer = await accountViewer(db, request, reply);
    const { brand } = fitBrand.parse(request.params);
    emptyBody.parse(request.body);
    await writeFit(db, customer.id, brand, null, requestTime(request));
    return reply.code(204).send();
  });
}
