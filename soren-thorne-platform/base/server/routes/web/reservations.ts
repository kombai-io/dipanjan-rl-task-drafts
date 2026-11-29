import type { FastifyInstance, FastifyRequest } from 'fastify';
import { refParams, writeKey } from '@st/shared/contracts/service';
import { guestCode, lookupQuery, pickupRequest } from '@st/shared/contracts/web';
import type { Database } from '../../db/index.ts';
import { auditLog } from '../../db/schema.ts';
import { recordAudit } from '../../db/queries/audit.ts';
import { withoutCode } from '../../db/queries/account.ts';
import { customerSession, requestTime } from '../../lib/session.ts';
import { ApiError } from '../../lib/errors.ts';
import { AttemptLimit } from '../../lib/rate-limit.ts';
import { holdCutoff, recordedPickupWindow } from '@st/shared/contracts/customer-reservation';
import type { ShopSystemClient } from '../../shop-system/client.ts';

export function registerReservations(
  app: FastifyInstance,
  vendor: ShopSystemClient,
  db?: Database,
) {
  const attempts = new AttemptLimit(5, 15 * 60_000);
  async function lookup(request: FastifyRequest, code: string, at: Date) {
    const { ref } = refParams.parse(request.params);
    const slot = attempts.take(request.ip, at);
    try {
      const record = await vendor.reservation(ref, code, at);
      slot.refund();
      return record;
    } catch (error) {
      if (!(error instanceof Error) || !('statusCode' in error) || error.statusCode !== 404) {
        slot.refund();
        throw error;
      }
      if (slot.exhausted())
        throw new ApiError(429, 'RATE_LIMITED', 'Please try again in fifteen minutes.');
      if (error.message === 'Incorrect lookup code') {
        throw new ApiError(403, 'RESERVATION_WRONG_CODE', 'Check the code on your pickup link.', {
          code: 'Incorrect lookup code',
        });
      }
      throw new ApiError(404, 'RESERVATION_NOT_FOUND', 'That reservation could not be found.');
    }
  }

  app.get('/api/web/reservations/:ref', async (request) => {
    const { code } = lookupQuery.parse(request.query);
    return lookup(request, code, requestTime(request));
  });

  app.post('/api/web/reservations/:ref/cancel', async (request) => {
    const { code } = guestCode.parse(request.body);
    const at = requestTime(request);
    const record = await lookup(request, code, at);
    const open = record.items.some(
      (item) => !item.cancelledAt && !item.collectedAt && !item.releasedAt,
    );
    if (!open && record.items.some((item) => item.cancelledAt)) return record;
    const home = (await vendor.shops(at)).find((shop) => shop.id === 'red-hook');
    if (!home) throw new ApiError(502, 'SHOP_UNAVAILABLE', 'Pickup details unavailable');
    const window = recordedPickupWindow(record, home);
    if (!open || at >= holdCutoff(window))
      throw new ApiError(409, 'HOLD_ENDED', 'This hold has ended.');
    const after = await vendor.cancelReservation(record.ref, at);
    if (db) {
      const actor = await customerSession(db, request);
      await recordAudit(db, {
        actor: actor?.id ?? 'guest',
        entity: 'reservation',
        entityId: record.ref,
        action: 'cancel',
        at,
        before: withoutCode(record),
        after: withoutCode(after),
      });
    }
    return after;
  });

  app.post('/api/web/reservations', async (request, reply) => {
    const at = requestTime(request);
    const body = pickupRequest.parse(request.body);
    const header = request.headers['idempotency-key'];
    const key = header === undefined ? undefined : writeKey.parse(header);
    try {
      const receipt = await vendor.reserve({ ...body, at: at.toISOString() }, at, key);
      if (db) {
        const actor = await customerSession(db, request);
        await db
          .insert(auditLog)
          .values({
            actor: actor?.id ?? 'guest',
            entity: 'reservation',
            entityId: receipt.ref,
            action: 'reserve',
            at,
            before: null,
            after: { ...body, ref: receipt.ref, createdAt: receipt.createdAt },
          })
          .onConflictDoNothing();
      }
      return reply.code(201).send(receipt);
    } catch (error) {
      if (!(error instanceof Error) || !('statusCode' in error) || error.statusCode !== 409)
        throw error;
      if ('code' in error && error.code === 'idempotency_conflict') throw error;
      const { stock } = await vendor.stock(at);
      const fields: Record<string, string> = {};
      body.items.forEach((item, index) => {
        const sizes = stock[item.slug]?.[item.storeId];
        if (!sizes || (sizes[item.size] ?? 0) < item.qty)
          fields['items.' + index] = 'Size is unavailable';
        if (sizes) sizes[item.size] = (sizes[item.size] ?? 0) - item.qty;
      });
      throw new ApiError(409, 'STOCK_CONFLICT', 'Check the available quantities.', fields);
    }
  });
}
