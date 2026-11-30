import { registerCallbacks } from './customer-requests.ts';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import {
  clockParams,
  emptyBody,
  recordParams,
  refParams,
  slugParams,
} from '@st/shared/contracts/service';
import {
  deskCountApprove,
  deskCountList,
  deskCountSheetQuery,
  deskCountSubmit,
  deskDeliveryList,
  deskIssueGiftCard,
  deskKey,
  deskPostReturn,
  deskReceive,
  deskSlipSelection,
  deskVersion,
  eventAttendanceParams,
  issueEdit,
  issueInput,
  issueList,
  issueNoteEdit,
  issueNoteInput,
  issueNoteParams,
  listQuery,
  walkInInput,
} from '@st/shared/contracts/desk-operations';
import {
  giftCardParams,
  type Delivery,
  type GiftCard,
  type ReturnRecord,
} from '@st/shared/contracts/vendor-retail';
import type { EventSeats, RsvpEntry } from '@st/shared/contracts/office-work';
import { hoursOn, pickupWindow, shopOn, ymd } from '@st/shared/pickup';
import { storeText } from '@st/shared/naming';
import type { Database } from '../../db/index.ts';
import { recordAudit } from '../../db/queries/audit.ts';
import {
  addIssueNote,
  createIssue,
  deskOwners,
  editIssue,
  editIssueNote,
  getIssue,
  handover,
  issuesAt,
} from '../../db/queries/desk-issues.ts';
import {
  approveCount,
  catalogCountRows,
  counterColumns,
  counterWrite,
  countDraftAt,
  findCountDraft,
  operationsPage,
  readCountDrafts,
  receiptActivity,
  refreshCountReview,
  requireManager,
  staffNames,
  startCountReview,
  validateReceiptChanges,
  validateReturnApproval,
  type CounterActor,
} from '../../db/queries/desk-retail.ts';
import {
  attendance,
  checkIn,
  deskEvents,
  nextDeskEvents,
  walkIn,
} from '../../db/queries/office-events.ts';
import { ApiError } from '../../lib/errors.ts';
import { requestTime, staffSession } from '../../lib/session.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import { DESK_SHOP } from './today.ts';

type Employee = CounterActor & { shopId: string };
type RouteContext = {
  db: Database;
  vendor: ShopSystemClient;
  actor: (request: FastifyRequest) => Employee;
};

export function registerDeskOperations(
  app: FastifyInstance,
  db: Database,
  vendor: ShopSystemClient,
) {
  app.register(
    async (desk) => {
      const employees = new WeakMap<FastifyRequest, Employee>();
      desk.addHook('preHandler', async (request, reply) => {
        reply.header('cache-control', 'no-store');
        const user = await staffSession(db, request, 'desk');
        if (!user) throw new ApiError(401, 'sign_in_required', 'Sign in to the Shop Desk.');
        if (!user.shopId || !['staff', 'associate', 'manager'].includes(user.role)) {
          throw new ApiError(
            403,
            'desk_access_required',
            'You do not have access to the Shop Desk.',
          );
        }
        employees.set(request, { ...user, shopId: user.shopId });
      });
      const context = { db, vendor, actor: (request: FastifyRequest) => employees.get(request)! };
      registerDeliveries(desk, context);
      registerCounts(desk, context);
      registerSlips(desk, vendor);
      registerReturns(desk, context);
      registerGiftCards(desk, context);
      registerIssues(desk, context);
      registerCallbacks(desk, db, context.actor);
      registerEvents(desk, context);
    },
    { prefix: '/api/desk' },
  );
}

function registerDeliveries(desk: FastifyInstance, { db, vendor, actor }: RouteContext) {
  const columns = counterColumns<Delivery>({
    po: (row) => row.po,
    brand: (row) => row.brand,
    expectedAt: (row) => row.expectedAt,
    receivedAt: (row) => row.receivedAt ?? '',
    lines: (row) => row.lines.length,
  });
  async function counterDelivery(id: string, at: Date) {
    const row = await vendor.delivery(id, at);
    if (row.shopId !== DESK_SHOP)
      throw new ApiError(404, 'delivery_not_found', 'This delivery is not on the counter’s list.');
    return row;
  }

  desk.get('/deliveries', async (request) => {
    const query = deskDeliveryList.parse(request.query);
    const rows = await vendor.deliveries(requestTime(request), DESK_SHOP, query.status);
    return operationsPage(
      rows,
      query,
      (row) => [row.po, row.brand, ...row.lines.map((line) => line.slug)].join(' '),
      columns,
      query.status === 'received' ? 'receivedAt' : 'expectedAt',
      query.status === 'received' ? 'desc' : 'asc',
    );
  });
  desk.get('/deliveries/:id', async (request) => {
    const { id } = recordParams.parse(request.params);
    return counterDelivery(id, requestTime(request));
  });
  desk.get('/deliveries/:id/activity', async (request) => {
    const { id } = recordParams.parse(request.params);
    const query = listQuery.parse(request.query);
    const at = requestTime(request);
    await counterDelivery(id, at);
    const rows = await receiptActivity(db, id, at);
    return operationsPage(
      rows,
      query,
      (row) => (row.staffName ?? '') + ' ' + row.action,
      { at: (row) => row.at.getTime(), staff: (row) => row.staffName ?? '' },
      'at',
      'desc',
    );
  });
  desk.post('/deliveries/:id/receive', async (request, reply) => {
    const { id } = recordParams.parse(request.params);
    const { key, lines } = deskReceive.parse(request.body);
    const at = requestTime(request);
    const user = actor(request);
    const after = await counterWrite(
      db,
      'receive:' + id,
      key,
      user,
      at,
      lines,
      async (tx, vendorKey) => {
        const before = await counterDelivery(id, at);
        validateReceiptChanges(before, lines, user);
        const after = await vendor.receiveDelivery(id, { shop: DESK_SHOP, lines }, at, vendorKey);
        await recordAudit(tx, {
          actor: user.email,
          at,
          action: 'received',
          entity: 'delivery',
          entityId: id,
          before,
          after,
        });
        return after;
      },
    );
    return reply.code(201).send(after);
  });
}

function registerCounts(desk: FastifyInstance, { db, vendor, actor }: RouteContext) {
  desk.get('/counts/sheet', async (request) => {
    const query = deskCountSheetQuery.parse(request.query);
    const stock = await vendor.stock(requestTime(request), undefined, DESK_SHOP);
    const catalog = await catalogCountRows(db, stock.stock, DESK_SHOP);
    const groups = [...new Set(catalog.map((row) => row[query.group]))].sort();
    const matching = query.value
      ? catalog.filter((row) => row[query.group] === query.value)
      : catalog;
    return {
      groups,
      ...operationsPage(
        matching,
        query,
        (row) => [row.name, row.brand, row.category, row.size].join(' '),
        {
          piece: (row) => row.name,
          size: (row) => row.size,
          brand: (row) => row.brand,
          category: (row) => row.category,
        },
        'piece',
      ),
    };
  });
  desk.get('/counts', async (request) => {
    const query = deskCountList.parse(request.query);
    const at = requestTime(request);
    const [drafts, posted] = await Promise.all([
      readCountDrafts(db, at),
      vendor.counts(at, DESK_SHOP),
    ]);
    const draftRows = drafts.map((row) => countDraftAt(row, at));
    const represented = new Set(draftRows.map((row) => row.vendorCountId));
    const historical = posted
      .filter((row) => !represented.has(row.id))
      .map((row) => ({
        id: row.id,
        version: 1,
        preparedBy: null,
        createdAt: row.at,
        postedAt: row.at,
        postedBy: null,
        vendorCountId: row.id,
        lines: row.lines,
      }));
    const rows = [...draftRows, ...historical].filter(
      (row) => query.status === 'all' || Boolean(row.postedAt) === (query.status === 'posted'),
    );
    return operationsPage(
      rows,
      query,
      (row) => [row.id, row.preparedBy ?? '', ...row.lines.map((line) => line.slug)].join(' '),
      {
        date: (row) => new Date(row.createdAt).getTime(),
        status: (row) => (row.postedAt ? 'Posted' : 'For review'),
        lines: (row) => row.lines.length,
        by: (row) => row.preparedBy ?? '',
      },
      'date',
      'desc',
    );
  });
  desk.get('/counts/:id', async (request) => {
    const { id } = recordParams.parse(request.params);
    const at = requestTime(request);
    if (id.startsWith('CC-')) {
      const row = (await vendor.counts(at, DESK_SHOP)).find((entry) => entry.id === id);
      if (!row) throw new ApiError(404, 'count_not_found', 'This count sheet could not be found.');
      return {
        id,
        version: 1,
        preparedBy: null,
        postedBy: null,
        createdAt: row.at,
        postedAt: row.at,
        vendorCountId: id,
        lines: row.lines,
      };
    }
    const row = countDraftAt(await findCountDraft(db, id, at), at);
    return { ...row, names: await staffNames(db, [row.preparedBy, row.postedBy]) };
  });
  desk.post('/counts/review', async (request, reply) => {
    const { lines } = deskCountSubmit.parse(request.body);
    const at = requestTime(request);
    const { stock } = await vendor.stock(at, undefined, DESK_SHOP);
    const row = await startCountReview(db, lines, stock, DESK_SHOP, actor(request), at);
    return reply.code(201).send(row);
  });
  desk.post('/counts/:id/review', async (request) => {
    const { id } = recordParams.parse(request.params);
    const { version } = deskVersion.parse(request.body);
    const at = requestTime(request);
    const { stock } = await vendor.stock(at, undefined, DESK_SHOP);
    return refreshCountReview(db, id, version, stock, DESK_SHOP, actor(request), at);
  });
  desk.post('/counts/:id/approve', async (request) => {
    const { id } = recordParams.parse(request.params);
    const { version, key } = deskCountApprove.parse(request.body);
    const at = requestTime(request);
    const user = actor(request);
    return counterWrite(db, 'approve-count:' + id, key, user, at, { version }, (tx, vendorKey) =>
      approveCount(tx, vendor, id, version, DESK_SHOP, user, at, vendorKey),
    );
  });
}

function registerSlips(desk: FastifyInstance, vendor: ShopSystemClient) {
  async function slips(refs: string[], at: Date) {
    const [shops, reservations] = await Promise.all([vendor.shops(at), vendor.reservations(at)]);
    const counter = shops.find((shop) => shop.id === DESK_SHOP);
    if (!counter)
      throw new ApiError(503, 'counter_unavailable', 'Could not find the counter hours.');
    return refs.map((ref) => {
      const reservation = reservations.find((row) => row.ref === ref);
      if (!reservation)
        throw new ApiError(
          404,
          'reservation_not_found',
          'Reservation ' + ref + ' could not be found.',
        );
      const { address, hours, place } = storeText(shopOn(counter, at));
      const { holdEnds } = pickupWindow(counter, new Date(reservation.createdAt));
      return {
        ref,
        customer: reservation.name,
        items: reservation.items,
        collectBy: holdEnds,
        shop: { address, hours, place, today: hoursOn(counter, at) },
      };
    });
  }
  desk.get('/slips', async (request) => {
    const { refs } = deskSlipSelection.parse(request.query);
    return slips([...new Set(refs)], requestTime(request));
  });
  desk.get('/slips/:ref', async (request) => {
    const { ref } = refParams.parse(request.params);
    return (await slips([ref], requestTime(request)))[0];
  });
}

function registerReturns(desk: FastifyInstance, { db, vendor, actor }: RouteContext) {
  const columns = counterColumns<ReturnRecord>({
    at: (row) => row.at,
    id: (row) => row.id,
    purchase: (row) => row.purchaseId,
    outcome: (row) => row.outcome.kind,
    amount: (row) => row.amountCents,
  });
  desk.get('/returns', async (request) => {
    const query = listQuery.parse(request.query);
    const rows = await vendor.returns(requestTime(request), undefined, actor(request).shopId);
    return operationsPage(
      rows,
      query,
      (row) => [row.id, row.purchaseId, row.outcome.kind].join(' '),
      columns,
      'at',
      'desc',
    );
  });
  desk.get('/returns/exchange-stock/:slug', async (request) => {
    const { slug } = slugParams.parse(request.params);
    const shop = actor(request).shopId;
    const { stock } = await vendor.stock(requestTime(request), slug, shop);
    return { sizes: stock[slug]?.[shop] ?? {} };
  });
  desk.get('/returns/receipts/:id', async (request) => {
    const { id } = recordParams.parse(request.params);
    const at = requestTime(request);
    const [purchase, returns] = await Promise.all([
      vendor.purchase(id, at),
      vendor.purchaseReturns(id, at),
    ]);
    return {
      purchase,
      returns,
      daysSince: (Date.parse(ymd(at)) - Date.parse(ymd(new Date(purchase.at)))) / 86_400_000,
    };
  });
  desk.get('/returns/:id', async (request) => {
    const { id } = recordParams.parse(request.params);
    const row = (await vendor.returns(requestTime(request), undefined, actor(request).shopId)).find(
      (entry) => entry.id === id,
    );
    if (!row)
      throw new ApiError(404, 'return_not_found', 'This return could not be found at the counter.');
    return row;
  });
  desk.post('/returns', async (request, reply) => {
    const { key, ...input } = deskPostReturn.parse(request.body);
    const at = requestTime(request);
    const user = actor(request);
    const after = await counterWrite(db, 'return', key, user, at, input, async (tx, vendorKey) => {
      await validateReturnApproval(vendor, at, { ...input, shop: user.shopId }, user);
      const before = await vendor.purchaseReturns(input.purchaseId, at);
      const after = await vendor.postReturn({ ...input, shop: user.shopId }, at, vendorKey);
      await recordAudit(tx, {
        actor: user.email,
        at,
        action: after.outcome.kind,
        entity: 'return',
        entityId: after.id,
        before: { purchaseId: input.purchaseId, previousReturns: before.map((row) => row.id) },
        after,
      });
      return after;
    });
    return reply.code(201).send(after);
  });
}

function registerGiftCards(desk: FastifyInstance, { db, vendor, actor }: RouteContext) {
  const columns = counterColumns<GiftCard>({
    number: (row) => row.number,
    issued: (row) => row.issuedAt,
    recipient: (row) => row.recipient,
    amount: (row) => row.amountCents,
    balance: (row) => row.balanceCents,
    status: (row) => row.status,
  });
  desk.get('/gift-cards', async (request) => {
    const query = listQuery.parse(request.query);
    const rows = await vendor.giftCards(requestTime(request), actor(request).shopId);
    return operationsPage(
      rows,
      query,
      (row) => [row.number, row.recipient, row.buyer, row.status].join(' '),
      columns,
      'issued',
      'desc',
    );
  });
  desk.get('/gift-cards/:number', async (request) => {
    const { number } = giftCardParams.parse(request.params);
    return vendor.giftCard(number, requestTime(request));
  });
  desk.post('/gift-cards', async (request, reply) => {
    const { key, ...input } = deskIssueGiftCard.parse(request.body);
    const at = requestTime(request);
    const user = actor(request);
    const result = await counterWrite(
      db,
      'issue-card',
      key,
      user,
      at,
      input,
      async (tx, vendorKey) => {
        const result = await vendor.issueGiftCard({ ...input, shop: user.shopId }, at, vendorKey);
        const { pin: _pin, ...after } = result;
        await recordAudit(tx, {
          actor: user.email,
          at,
          action: 'issued',
          entity: 'gift-card',
          entityId: after.number,
          before: null,
          after,
        });
        return result;
      },
    );
    return reply.code(201).send(result);
  });
  desk.post('/gift-cards/:number/void', async (request) => {
    const { number } = giftCardParams.parse(request.params);
    const { key } = deskKey.parse(request.body);
    const at = requestTime(request);
    const user = actor(request);
    requireManager(user, 'Only a manager can void a gift card.');
    return counterWrite(
      db,
      'void-card:' + number,
      key,
      user,
      at,
      { number },
      async (tx, vendorKey) => {
        const before = await vendor.giftCard(number, at);
        const after = await vendor.voidGiftCard(number, user.shopId, at, vendorKey);
        if (before.status !== after.status)
          await recordAudit(tx, {
            actor: user.email,
            at,
            action: 'voided',
            entity: 'gift-card',
            entityId: number,
            before,
            after,
          });
        return after;
      },
    );
  });
}

function registerIssues(desk: FastifyInstance, { db, actor }: RouteContext) {
  desk.get('/issues/handover', async (request) =>
    handover(db, actor(request).shopId, requestTime(request)),
  );
  desk.get('/issues/owners', async (request) => {
    clockParams.parse(request.query);
    return deskOwners(db, actor(request).shopId);
  });
  desk.get('/issues', async (request) => {
    const q = issueList.parse(request.query);
    const at = requestTime(request);
    const today = ymd(at);
    const issues = await issuesAt(db, actor(request).shopId, at);
    const rows = issues.filter(
      (row) =>
        (q.status === 'all' || row.status === q.status) &&
        (!q.owner || row.ownerEmail === q.owner) &&
        (!q.kind || row.kind === q.kind) &&
        (!q.due ||
          (row.status === 'open' && (q.due === 'today' ? row.dueOn === today : row.dueOn < today))),
    );
    return operationsPage(
      rows,
      q,
      (row) => [row.title, row.owner, row.kind, row.reservationRef].join(' '),
      {
        title: (row) => row.title,
        owner: (row) => row.owner,
        due: (row) => row.dueOn,
        status: (row) => row.status,
        kind: (row) => row.kind,
      },
      'due',
    );
  });
  desk.get('/issues/:id', async (request) => {
    const { id } = recordParams.parse(request.params);
    const { issue, notes } = await getIssue(db, id, actor(request).shopId, requestTime(request));
    return { issue, notes };
  });
  desk.get('/issues/:id/notes', async (request) => {
    const { id } = recordParams.parse(request.params);
    const q = listQuery.parse(request.query);
    const { notes } = await getIssue(db, id, actor(request).shopId, requestTime(request));
    return operationsPage(
      notes,
      q,
      (row) => row.author + ' ' + row.body,
      { date: (row) => row.createdAt.getTime(), author: (row) => row.author },
      'date',
    );
  });
  desk.post('/issues', async (request, reply) => {
    const input = issueInput.parse(request.body);
    const user = actor(request);
    return reply
      .code(201)
      .send(await createIssue(db, user.shopId, user, requestTime(request), input));
  });
  desk.patch('/issues/:id', async (request) => {
    const { id } = recordParams.parse(request.params);
    const input = issueEdit.parse(request.body);
    const user = actor(request);
    return editIssue(db, id, user.shopId, user, requestTime(request), input);
  });
  desk.post('/issues/:id/notes', async (request, reply) => {
    const { id } = recordParams.parse(request.params);
    const { body } = issueNoteInput.parse(request.body);
    const user = actor(request);
    return reply
      .code(201)
      .send(await addIssueNote(db, id, user.shopId, user, requestTime(request), body));
  });
  desk.patch('/issues/:id/notes/:noteId', async (request) => {
    const { id, noteId } = issueNoteParams.parse(request.params);
    const { body, version } = issueNoteEdit.parse(request.body);
    const user = actor(request);
    return editIssueNote(db, id, noteId, user.shopId, user, requestTime(request), body, version);
  });
}

function registerEvents(desk: FastifyInstance, { db, actor }: RouteContext) {
  const eventColumns = counterColumns<EventSeats>({
    name: (row) => row.eventTitle,
    time: (row) => row.eventTime,
    capacity: (row) => row.capacity,
    confirmed: (row) => row.confirmed,
    checked: (row) => row.checkedIn,
  });
  const entryColumns = counterColumns<RsvpEntry>({
    name: (row) => row.name,
    guests: (row) => row.guests,
    checkIn: (row) => row.checkedAt ?? '',
    status: (row) => row.status,
  });
  desk.get('/events', async (request) => {
    const q = listQuery.parse(request.query);
    const rows = await deskEvents(db, actor(request).shopId, requestTime(request));
    return operationsPage(rows, q, (row) => row.eventTitle, eventColumns, 'time');
  });
  desk.get('/events/next', async (request) => {
    clockParams.parse(request.query);
    return nextDeskEvents(db, actor(request).shopId, requestTime(request));
  });
  desk.get('/events/:slug', async (request) => {
    const { slug } = slugParams.parse(request.params);
    const query = listQuery.parse(request.query);
    const at = requestTime(request);
    const user = actor(request);
    const { summary, entries } = await attendance(db, slug, at);
    if (summary.shopId !== user.shopId || summary.eventDate !== ymd(at)) {
      throw new ApiError(404, 'event_not_at_counter', 'This event is not at this shop today.');
    }
    return {
      summary,
      ...operationsPage(
        entries.filter((row) => row.status !== 'cancelled'),
        query,
        (row) => row.name + ' ' + row.email + ' ' + row.status,
        entryColumns,
        'name',
      ),
    };
  });
  desk.post('/events/:slug/check-in/:id', async (request) => {
    const { slug, id } = eventAttendanceParams.parse(request.params);
    emptyBody.parse(request.body);
    const user = actor(request);
    return checkIn(db, slug, id, user.shopId, user.email, requestTime(request));
  });
  desk.post('/events/:slug/walk-in', async (request, reply) => {
    const { slug } = slugParams.parse(request.params);
    const input = walkInInput.parse(request.body);
    const user = actor(request);
    return reply
      .code(201)
      .send(await walkIn(db, slug, input, user.shopId, user.email, requestTime(request)));
  });
}
