import type { FastifyInstance, FastifyRequest } from 'fastify';
import {
  deskBulkPreparedBody,
  deskDayQuery,
  deskEmptyBody,
  deskLineParams,
  deskNoteBody,
  deskNoteEditBody,
  deskNoteParams,
  deskPagingQuery,
  deskQueueQuery,
  deskRefParams,
  deskStockQuery,
} from '@st/shared/contracts/desk';
import { hoursOn, pickupWindow, shopOn, ymd } from '@st/shared/pickup';
import { storeText } from '@st/shared/naming';
import type { Database } from '../../db/index.ts';
import { isOpen, markDeskReservation, resendReady } from '../../db/queries/desk-actions.ts';
import {
  reservationActivity,
  reservationNotes,
  saveDeskNote,
} from '../../db/queries/desk-notes.ts';
import { deskPage, optionalDeskPage } from '../../db/queries/desk-pages.ts';
import { deskDay, deskDayCsv, openDeskLines } from '../../db/queries/desk-reports.ts';
import { ApiError } from '../../lib/errors.ts';
import { requestTime, staffSession } from '../../lib/session.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import { registerDeskCustomers } from './customers.ts';

export const DESK_SHOP = 'red-hook';
const actions = ['prepared', 'collected', 'released'] as const;
type Actor = NonNullable<Awaited<ReturnType<typeof staffSession>>>;

export function registerDesk(app: FastifyInstance, db: Database, vendor: ShopSystemClient) {
  app.register(
    async (desk) => {
      const identities = new WeakMap<FastifyRequest, Actor>();
      desk.addHook('preHandler', async (request, reply) => {
        reply.header('cache-control', 'no-store');
        const user = await staffSession(db, request, 'desk');
        if (!user) throw new ApiError(401, 'sign_in_required', 'Sign in to the Shop Desk.');
        if (!['staff', 'associate', 'manager'].includes(user.role)) {
          throw new ApiError(
            403,
            'desk_access_required',
            'You do not have access to the Shop Desk.',
          );
        }
        identities.set(request, user);
      });

      const actor = (request: FastifyRequest) => identities.get(request)!;

      async function counterAt(at: Date) {
        const counter = (await vendor.shops(at)).find((shop) => shop.id === DESK_SHOP);
        if (!counter) throw new Error('Shop hours unavailable');
        const { place, address, hours } = storeText(shopOn(counter, at));
        return { counter, details: { place, address, hours, today: hoursOn(counter, at) } };
      }

      async function reservationAt(ref: string, at: Date) {
        const row = (await vendor.reservations(at)).find((row) => row.ref === ref);
        if (!row)
          throw new ApiError(404, 'reservation_not_found', 'This reservation could not be found.');
        return row;
      }

      desk.get('/counter', async (request) => {
        const at = requestTime(request);
        return { asOf: at, counter: (await counterAt(at)).details };
      });

      desk.get('/queue', async (request) => {
        const { shop, ...paging } = deskQueueQuery.merge(deskPagingQuery).parse(request.query);
        return optionalDeskPage(await vendor.queue(requestTime(request), shop), paging);
      });

      desk.get('/today', async (request) => {
        const at = requestTime(request);
        const [{ counter, details }, reservations] = await Promise.all([
          counterAt(at),
          vendor.reservations(at),
        ]);
        const date = ymd(at);
        const collections = reservations.flatMap((row) => {
          const items = row.items.filter(
            (line) =>
              line.collectedAt &&
              new Date(line.collectedAt) <= at &&
              ymd(new Date(line.collectedAt)) === date,
          );
          return items.length ? [{ ref: row.ref, name: row.name, items }] : [];
        });
        const windows = reservations.map(
          (row) => [row.ref, pickupWindow(counter, new Date(row.createdAt))] as const,
        );
        return {
          asOf: at,
          counter: details,
          collections,
          holdEnds: Object.fromEntries(windows.map(([ref, window]) => [ref, window.holdEnds])),
          readyTimes: Object.fromEntries(windows.map(([ref, window]) => [ref, window.ready])),
        };
      });

      desk.get('/reservations/:ref', async (request) => {
        const { ref } = deskRefParams.parse(request.params);
        const at = requestTime(request);
        const [row, { counter }, notes] = await Promise.all([
          reservationAt(ref, at),
          counterAt(at),
          reservationNotes(db, ref, at),
        ]);
        const { ready, holdEnds } = pickupWindow(counter, new Date(row.createdAt));
        const { code: _code, ...reservation } = row;
        return { reservation, notes, ready, holdEnds };
      });

      desk.get('/reservations/:ref/activity', async (request) => {
        const { ref } = deskRefParams.parse(request.params);
        const { page = 1, limit = 25 } = deskPagingQuery.parse(request.query);
        return reservationActivity(db, ref, requestTime(request), page, limit);
      });

      desk.get('/reservations/:ref/notes', async (request) => {
        const { ref } = deskRefParams.parse(request.params);
        const paging = deskPagingQuery.parse(request.query);
        const at = requestTime(request);
        await reservationAt(ref, at);
        return optionalDeskPage(await reservationNotes(db, ref, at), paging);
      });

      desk.post('/reservations/:ref/notes', async (request, reply) => {
        const { ref } = deskRefParams.parse(request.params);
        const { body } = deskNoteBody.parse(request.body);
        const at = requestTime(request);
        await reservationAt(ref, at);
        return reply
          .code(201)
          .send(await saveDeskNote(db, { kind: 'reservation', id: ref }, actor(request), at, body));
      });

      desk.patch('/reservations/:ref/notes/:noteId', async (request) => {
        const { ref, noteId } = deskNoteParams.parse(request.params);
        const { body, version } = deskNoteEditBody.parse(request.body);
        const at = requestTime(request);
        await reservationAt(ref, at);
        return saveDeskNote(
          db,
          { kind: 'reservation', id: ref },
          actor(request),
          at,
          body,
          noteId,
          version,
        );
      });

      desk.post('/reservations/:ref/resend-ready', async (request) => {
        const { ref } = deskRefParams.parse(request.params);
        deskEmptyBody.parse(request.body);
        const at = requestTime(request);
        return resendReady(db, await reservationAt(ref, at), actor(request).email, at);
      });

      desk.post('/reservations/bulk-prepared', async (request) => {
        const { refs } = deskBulkPreparedBody.parse(request.body);
        const at = requestTime(request);
        const rows = new Map((await vendor.reservations(at)).map((row) => [row.ref, row]));
        const updated: string[] = [];
        const failed: { ref: string; message: string }[] = [];
        for (const ref of refs) {
          const row = rows.get(ref);
          if (!row || !row.items.some(isOpen)) {
            failed.push({ ref, message: 'No open lines remain on this reservation.' });
            continue;
          }
          try {
            if (row.items.some((line) => isOpen(line) && !line.preparedAt)) {
              await markDeskReservation(db, vendor, row, actor(request).email, 'prepared', at);
            }
            updated.push(ref);
          } catch (error) {
            request.log.error(error);
            failed.push({ ref, message: 'Could not mark this reservation prepared.' });
          }
        }
        return { updated, failed };
      });

      for (const action of actions) {
        desk.post('/reservations/:ref/' + action, async (request, reply) => {
          const { ref } = deskRefParams.parse(request.params);
          deskEmptyBody.parse(request.body);
          const at = requestTime(request);
          await markDeskReservation(
            db,
            vendor,
            await reservationAt(ref, at),
            actor(request).email,
            action,
            at,
          );
          return reply.code(204).send();
        });

        desk.post('/lines/:lineId/' + action, async (request) => {
          const { lineId } = deskLineParams.parse(request.params);
          deskEmptyBody.parse(request.body);
          const at = requestTime(request);
          const row = (await vendor.reservations(at)).find((record) =>
            record.items.some((item) => item.id === lineId),
          );
          if (!row) throw new ApiError(404, 'line_not_found', 'This line could not be found.');
          return markDeskReservation(db, vendor, row, actor(request).email, action, at, lineId);
        });
      }

      desk.get('/stock', async (request) => {
        const { slug } = deskStockQuery.parse(request.query);
        return vendor.stock(requestTime(request), slug);
      });

      async function report(request: FastifyRequest, preparedOnly: boolean) {
        const paging = deskPagingQuery.parse(request.query);
        const at = requestTime(request);
        const [{ counter }, reservations] = await Promise.all([counterAt(at), vendor.queue(at)]);
        const { rows: lines, total } = deskPage(
          openDeskLines(counter, reservations, preparedOnly),
          paging,
        );
        return { asOf: at, lines, total };
      }

      desk.get('/rail', (request) => report(request, true));
      desk.get('/print/picklist', (request) => report(request, false));

      desk.post('/rail/:ref/release', async (request, reply) => {
        const { ref } = deskRefParams.parse(request.params);
        deskEmptyBody.parse(request.body);
        const user = actor(request);
        if (user.role !== 'manager')
          throw new ApiError(
            403,
            'manager_required',
            'Only a manager can release from the hold rail.',
          );
        const at = requestTime(request);
        const row = await reservationAt(ref, at);
        if (!row.items.some((line) => line.preparedAt && isOpen(line))) {
          throw new ApiError(409, 'not_on_rail', 'This reservation is no longer on the hold rail.');
        }
        await markDeskReservation(db, vendor, row, user.email, 'released', at);
        return reply.code(204).send();
      });

      async function dayAt(request: FastifyRequest) {
        const { date } = deskDayQuery.parse(request.query);
        const at = requestTime(request);
        const day = date ?? ymd(at);
        if (day > ymd(at))
          throw new ApiError(400, 'future_date', 'Choose today or an earlier date.', {
            date: 'Choose today or an earlier date.',
          });
        return { asOf: at, date: day, groups: deskDay(await vendor.reservations(at), day, at) };
      }

      desk.get('/day', async (request) => {
        const { page, limit } = deskPagingQuery.parse(request.query);
        const report = await dayAt(request);
        if (page === undefined && limit === undefined) return report;
        const paged = Object.entries(report.groups).map(
          ([key, rows]) => [key, deskPage(rows, { page, limit })] as const,
        );
        return {
          ...report,
          groups: Object.fromEntries(paged.map(([key, result]) => [key, result.rows])),
          totals: Object.fromEntries(paged.map(([key, result]) => [key, result.total])),
        };
      });
      desk.get('/day.csv', async (request, reply) => {
        const { date, groups } = await dayAt(request);
        return reply
          .type('text/csv; charset=utf-8')
          .header('content-disposition', 'attachment; filename="desk-' + date + '.csv"')
          .send(deskDayCsv(groups));
      });

      registerDeskCustomers(desk, db, vendor, actor);
    },
    { prefix: '/api/desk' },
  );
}
