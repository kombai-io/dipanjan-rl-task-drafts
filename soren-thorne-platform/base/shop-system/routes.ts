import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import {
  cancelLines,
  changeWhen,
  createAlert,
  editAlert,
  lineMark,
  newReservation,
  reservationQuery,
  stockQuery,
  writeTime,
} from '@st/shared/contracts/vendor';
import { recordParams } from '@st/shared/contracts/service';
import { readInstant } from '@st/shared/request-time';
import { Ledger, VendorError } from './ledger.ts';
import { cursorPage, vendorWriteKey } from './http.ts';

export function effective(stamp = process.env.ST_CLOCK) {
  return stamp ? readInstant(stamp) : new Date();
}
const refParams = z.object({
  ref: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^ST-[A-Z0-9]{4}$/),
});

export function registerVendorRoutes(app: FastifyInstance, ledger: Ledger) {
  app.get('/stock', async (request) => {
    const q = stockQuery.parse(request.query);
    const at = effective(q.asOf);
    if (q.slug && !Object.hasOwn(ledger.seed.exported.stock, q.slug))
      throw new VendorError(404, 'No such piece');
    return { asOf: at.toISOString(), stock: ledger.stock(at, q.slug, q.shop) };
  });
  app.get('/reservations', async (request) => {
    const q = reservationQuery.parse(request.query);
    return cursorPage(request, ledger.list(effective(q.asOf), q.shop, q.status === 'open'));
  });
  app.get('/reservations/:ref', async (request) => {
    const { ref } = refParams.parse(request.params);
    const { code, asOf } = z
      .object({ code: z.string(), asOf: writeTime.optional() })
      .parse(request.query);
    return ledger.lookup(ref, code, effective(asOf));
  });
  app.post('/reservations', async (request, reply) => {
    const input = newReservation.parse(request.body);
    return reply
      .code(201)
      .send(
        ledger.once('reservation', vendorWriteKey(request), input, () => ledger.reserve(input)),
      );
  });

  app.post('/reservations/:ref/when', async (request) => {
    const { ref } = refParams.parse(request.params);
    const { at, when, lineIds } = changeWhen.parse(request.body);
    return ledger.changeWhen(ref, when, readInstant(at), lineIds);
  });
  const marks = {
    prepared: 'preparedAt',
    collected: 'collectedAt',
    released: 'releasedAt',
  } as const;
  for (const [action, mark] of Object.entries(marks)) {
    app.post('/reservations/:ref/' + action, async (request) => {
      const { ref } = refParams.parse(request.params);
      const { at } = lineMark.parse(request.body);
      return ledger.mark(ref, undefined, mark, readInstant(at));
    });
    app.post('/reservations/:ref/lines/:lineId/' + action, async (request) => {
      const { ref, lineId } = refParams.extend({ lineId: z.string() }).parse(request.params);
      const { at } = lineMark.parse(request.body);
      return ledger.mark(ref, [lineId], mark, readInstant(at));
    });
  }
  app.post('/reservations/:ref/cancel', async (request) => {
    const { ref } = refParams.parse(request.params);
    const { at, lineIds } = cancelLines.parse(request.body);
    return ledger.mark(ref, lineIds, 'cancelledAt', readInstant(at));
  });
  app.post('/alerts', async (request, reply) =>
    reply.code(201).send(ledger.addAlert(createAlert.parse(request.body))),
  );
  app.post('/alerts/:id/revise', async (request) => {
    const { id } = recordParams.parse(request.params);
    const { email, size, at } = editAlert.parse(request.body);
    return { alert: ledger.reviseAlert(id, email, size, readInstant(at)) };
  });
  app.get('/alerts', async (request) => {
    const params = z
      .object({
        email: z.string().email().optional(),
        slug: z.string().optional(),
        size: z.string().optional(),
        asOf: writeTime.optional(),
      })
      .parse(request.query);
    return cursorPage(request, ledger.alerts(effective(params.asOf), params));
  });
}
