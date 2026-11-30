import type { FastifyInstance } from 'fastify';
import { changeReservation } from '@st/shared/contracts/customer-reservation';
import { refParams } from '@st/shared/contracts/service';
import type { Database } from '../../db/index.ts';
import {
  applyReservationChange,
  ownedChangeView,
  type ReservationChangeVendor,
} from '../../db/queries/customer-reservation.ts';
import { requestTime } from '../../lib/session.ts';
import { accountViewer } from './customer-session.ts';

export function registerReservationChange(
  app: FastifyInstance,
  db: Database,
  vendor: ReservationChangeVendor,
) {
  const path = '/api/web/account/reservations/:ref/change';
  app.get(path, async (request, reply) => {
    const customer = await accountViewer(db, request, reply);
    const { ref } = refParams.parse(request.params);
    return ownedChangeView(vendor, customer, ref, requestTime(request));
  });
  app.post(path, async (request, reply) => {
    const customer = await accountViewer(db, request, reply);
    const { ref } = refParams.parse(request.params);
    return applyReservationChange(
      db,
      vendor,
      customer,
      ref,
      changeReservation.parse(request.body),
      requestTime(request),
    );
  });
}
