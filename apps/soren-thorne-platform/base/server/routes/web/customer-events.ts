import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { customerRsvp, tokenAccess, eventActivity } from '@st/shared/contracts/customer-events';
import { clockParams, emptyBody, recordParams, slugParams } from '@st/shared/contracts/service';
import type { RsvpEntry } from '@st/shared/contracts/office-work';
import { ymd } from '@st/shared/pickup';
import type { Database } from '../../db/index.ts';
import {
  accountRsvps,
  cancelRsvp,
  eventSeats,
  findRsvp,
  manageRsvp,
  reserveSeats,
} from '../../db/queries/office-events.ts';
import { eventActivityPage, eventCalendar } from '../../db/queries/customer-events.ts';
import { ApiError } from '../../lib/errors.ts';
import { AttemptLimit } from '../../lib/rate-limit.ts';
import { requestTime } from '../../lib/session.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import { accountViewer } from './customer-session.ts';

type NotifyEvent = (event: RsvpEntry, at: Date, token?: string) => Promise<void>;

export function registerCustomerEvents(
  app: FastifyInstance,
  db: Database,
  vendor: Pick<ShopSystemClient, 'shops'>,
  notify: NotifyEvent,
) {
  const attempts = new AttemptLimit(12, 15 * 60_000);
  app.get('/api/web/events/:slug/rsvp', async (request) => {
    const { slug } = slugParams.parse(request.params);
    const at = requestTime(request);
    const { capacity, confirmed, waiting, remaining, event } = await eventSeats(db, slug, at);
    return {
      capacity,
      confirmed,
      waiting,
      remaining,
      open: Boolean(event.shopId) && event.date >= ymd(at),
    };
  });
  app.post('/api/web/events/:slug/rsvp', async (request, reply) => {
    const { slug } = slugParams.parse(request.params);
    const at = requestTime(request);
    const input = customerRsvp.parse(request.body);
    attempts.take(request.ip, at);
    const { entry, token } = await reserveSeats(db, slug, input, at);
    try {
      await notify(entry, at, token);
    } catch (error) {
      request.log.error(
        { err: error, booking: entry.id },
        'Could not queue an event confirmation.',
      );
    }
    return reply.code(201).send({ id: entry.id, status: entry.status, guests: entry.guests });
  });
  app.get('/api/web/events/:slug/calendar', async (request, reply) => {
    const { slug } = slugParams.parse(request.params);
    const { locale } = clockParams
      .extend({ locale: z.enum(['en', 'es']).default('en') })
      .parse(request.query);
    const at = requestTime(request);
    const { event } = await eventSeats(db, slug, at);
    const shop = event.shopId
      ? (await vendor.shops(at)).find((record) => record.id === event.shopId)
      : undefined;
    reply
      .header('content-disposition', 'attachment; filename="shop-event.ics"')
      .type('text/calendar; charset=utf-8');
    return eventCalendar(
      {
        id: slug,
        date: event.date,
        time: event.time,
        title: (locale === 'es' && event.spanish?.title) || event.title,
        note: (locale === 'es' && event.spanish?.note) || event.note,
        place: shop ? [shop.name, shop.street, shop.city].join(', ') : 'Søren & Thorne',
      },
      at,
    );
  });
  app.post('/api/web/events/booking', async (request, reply) => {
    reply.header('cache-control', 'no-store');
    const { token } = tokenAccess.parse(request.body);
    const at = requestTime(request);
    const entry = await manageRsvp(db, token, at);
    if (!entry) throw new ApiError(404, 'RSVP_NOT_FOUND', 'This booking link is unavailable.');
    return entry;
  });
  app.post('/api/web/events/booking/cancel', async (request, reply) => {
    reply.header('cache-control', 'no-store');
    const { token } = tokenAccess.parse(request.body);
    const at = requestTime(request);
    const current = await manageRsvp(db, token, at);
    if (!current) throw new ApiError(404, 'RSVP_NOT_FOUND', 'This booking link is unavailable.');
    const { entry, promoted } = await cancelRsvp(db, current.id, at, current.email);
    await Promise.allSettled(promoted.map((person) => notify(person, at)));
    return entry;
  });
  app.get('/api/web/account/events', async (request, reply) => {
    const user = await accountViewer(db, request, reply);
    const options = eventActivity.parse(request.query);
    const rows = await accountRsvps(db, user.email, requestTime(request));
    return eventActivityPage(rows, options);
  });
  app.post('/api/web/account/events/:id/cancel', async (request, reply) => {
    const user = await accountViewer(db, request, reply);
    const { id } = recordParams.parse(request.params);
    emptyBody.parse(request.body);
    const at = requestTime(request);
    const current = await findRsvp(db, id, at);
    if (!current || current.email !== user.email.toLowerCase())
      throw new ApiError(404, 'RSVP_NOT_FOUND', 'We couldn’t find that booking.');
    const { entry, promoted } = await cancelRsvp(db, id, at, user.id);
    await Promise.allSettled(promoted.map((person) => notify(person, at)));
    return entry;
  });
}
