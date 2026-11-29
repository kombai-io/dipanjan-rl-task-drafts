import type { FastifyInstance, FastifyRequest } from 'fastify';
import { phoneKey } from '@st/shared/contracts/account';
import {
  deskCustomerNoteParams,
  deskCustomerParams,
  deskCustomersQuery,
  deskNoteBody,
  deskNoteEditBody,
  deskPagingQuery,
} from '@st/shared/contracts/desk';
import type { Database } from '../../db/index.ts';
import {
  customerMatches,
  deskCustomerDirectory,
  findDeskCustomer,
} from '../../db/queries/desk-customers.ts';
import { deskPage, optionalDeskPage } from '../../db/queries/desk-pages.ts';
import { customerNotes, saveDeskNote } from '../../db/queries/desk-notes.ts';
import { ApiError } from '../../lib/errors.ts';
import { requestTime } from '../../lib/session.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';

type Author = { email: string; name: string };

export function registerDeskCustomers(
  desk: FastifyInstance,
  db: Database,
  vendor: ShopSystemClient,
  authorized: (request: FastifyRequest) => Author,
) {
  function customerAt(id: string, at: Date) {
    let history: ReturnType<typeof vendor.reservations> | undefined;
    const reservations = () => (history ??= vendor.reservations(at));
    const customer = findDeskCustomer(db, id, at, reservations).then((found) => {
      if (!found)
        throw new ApiError(404, 'customer_not_found', 'This customer could not be found.');
      return found;
    });
    return { customer, reservations };
  }

  desk.get('/customers', async (request) => {
    const {
      phone,
      q,
      page = 1,
      limit = 25,
      sort = 'name',
      direction = 'asc',
    } = deskCustomersQuery.parse(request.query);
    const at = requestTime(request);
    const directory = await deskCustomerDirectory(db, at, await vendor.reservations(at));
    if (phone && !q) return directory.filter((customer) => phoneKey(customer.phone) === phone);
    const rows = q ? directory.filter((customer) => customerMatches(customer, q)) : directory;
    rows.sort(
      (a, b) =>
        (direction === 'desc' ? -1 : 1) * (a[sort] ?? '').localeCompare(b[sort] ?? '') ||
        a.id.localeCompare(b.id),
    );
    return {
      rows: rows.slice((page - 1) * limit, page * limit),
      total: rows.length,
      directoryTotal: directory.length,
    };
  });

  desk.get('/customers/:id/profile', async (request) => {
    const { id } = deskCustomerParams.parse(request.params);
    return customerAt(id, requestTime(request)).customer;
  });

  type History = Awaited<ReturnType<typeof vendor.reservations>>;

  function reservationRows(rows: History, phone: string) {
    return rows
      .filter((row) => phoneKey(row.phone) === phoneKey(phone))
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .map(({ ref, createdAt, when, items }) => ({ ref, createdAt, when, items }));
  }

  async function purchaseRows(phone: string, at: Date) {
    const rows = await vendor.purchases(phone, at);
    return [...rows].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  }

  desk.get('/customers/:id', async (request) => {
    const { id } = deskCustomerParams.parse(request.params);
    const paging = deskPagingQuery.parse(request.query);
    const at = requestTime(request);
    const info = customerAt(id, at);
    const customer = await info.customer;
    const [history, purchases] = await Promise.all([
      info.reservations(),
      purchaseRows(customer.phone, at),
    ]);
    const reservations = deskPage(reservationRows(history, customer.phone), paging);
    const sales = deskPage(purchases, paging);
    return {
      customer,
      reservations: reservations.rows,
      purchases: sales.rows,
      ...((paging.page !== undefined || paging.limit !== undefined) && {
        totals: { reservations: reservations.total, purchases: sales.total },
      }),
    };
  });

  desk.get('/customers/:id/reservations', async (request) => {
    const { id } = deskCustomerParams.parse(request.params);
    const paging = deskPagingQuery.parse(request.query);
    const at = requestTime(request);
    const info = customerAt(id, at);
    const [customer, rows] = await Promise.all([info.customer, info.reservations()]);
    return optionalDeskPage(reservationRows(rows, customer.phone), paging);
  });

  desk.get('/customers/:id/purchases', async (request) => {
    const { id } = deskCustomerParams.parse(request.params);
    const paging = deskPagingQuery.parse(request.query);
    const at = requestTime(request);
    const customer = await customerAt(id, at).customer;
    return optionalDeskPage(await purchaseRows(customer.phone, at), paging);
  });

  desk.get('/customers/:id/notes', async (request) => {
    const { id } = deskCustomerParams.parse(request.params);
    const paging = deskPagingQuery.parse(request.query);
    const at = requestTime(request);
    const customer = await customerAt(id, at).customer;
    return optionalDeskPage(await customerNotes(db, phoneKey(customer.phone), at), paging);
  });

  desk.post('/customers/:id/notes', async (request, reply) => {
    const { id } = deskCustomerParams.parse(request.params);
    const { body } = deskNoteBody.parse(request.body);
    const at = requestTime(request);
    const customer = await customerAt(id, at).customer;
    return reply
      .code(201)
      .send(
        await saveDeskNote(
          db,
          { kind: 'customer', id: phoneKey(customer.phone) },
          authorized(request),
          at,
          body,
        ),
      );
  });

  desk.patch('/customers/:id/notes/:noteId', async (request) => {
    const { id, noteId } = deskCustomerNoteParams.parse(request.params);
    const { body, version } = deskNoteEditBody.parse(request.body);
    const at = requestTime(request);
    const customer = await customerAt(id, at).customer;
    return saveDeskNote(
      db,
      { kind: 'customer', id: phoneKey(customer.phone) },
      authorized(request),
      at,
      body,
      noteId,
      version,
    );
  });
}
