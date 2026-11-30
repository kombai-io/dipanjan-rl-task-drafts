import { randomBytes } from 'node:crypto';
import { and, eq, lte, sql } from 'drizzle-orm';
import { phoneKey, type AccountPurchase } from '@st/shared/contracts/account';
import type { HemTicket, hemIntake, hemListQuery, hemTransition } from '@st/shared/contracts/hems';
import { SHOP_ZONE } from '@st/shared/time';
import type { z } from 'zod';
import type { Database } from '../index.ts';
import { customers, hemTickets, products } from '../schema.ts';
import { recordAudit, type Transaction } from './audit.ts';
import { messagesForHem } from '../../notifications/index.ts';
import { storeHemMessages } from './deliveries.ts';

type Row = typeof hemTickets.$inferSelect;
type Intake = z.infer<typeof hemIntake>;
type Filter = z.infer<typeof hemListQuery>;
type Status = HemTicket['status'];
const states = ['taken-in', 'with-tailor', 'back', 'ready', 'collected'] as const;
type Marks = 'taken' | 'out' | 'back' | 'ready' | 'collected';
const marks: Marks[] = ['taken', 'out', 'back', 'ready', 'collected'];
const day = 86_400_000;
const shopDay = new Intl.DateTimeFormat('en-CA', {
  timeZone: SHOP_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const dateKey = (at: Date) => shopDay.format(at);
const shift = (date: string, n: number) =>
  new Date(Date.parse(date + 'T12:00:00Z') + n * day).toISOString().slice(0, 10);

export function hemCalendar(at: Date) {
  const today = dateKey(at);
  const weekday = new Date(today + 'T12:00:00Z').getUTCDay();
  const untilWednesday = (3 - weekday + 7) % 7;
  return {
    promisedDate: shift(today, (untilWednesday || 7) + 7),
    roundDate: shift(today, 2 - ((weekday + 6) % 7)),
  };
}

export class HemProblem extends Error {
  constructor(
    readonly statusCode: number,
    message: string,
    readonly field?: string,
  ) {
    super(message);
  }
}

export function atTicket(row: Row, at: Date): HemTicket {
  const ticket: HemTicket = {
    ...row,
    takenAt: row.takenAt.toISOString(),
    outAt: null,
    backAt: null,
    readyAt: null,
    collectedAt: null,
    status: 'taken-in',
  };
  for (const [i, mark] of marks.entries()) {
    const value = row[`${mark}At`];
    if (value && value <= at) {
      ticket[`${mark}At`] = value.toISOString();
      ticket.status = states[i];
    } else if (mark !== 'taken') {
      ticket[`${mark}By`] = null;
    }
  }
  return ticket;
}

export async function readHem(
  db: Database | Transaction,
  ref: string,
  at: Date,
  customerId?: string,
) {
  const [record] = await db
    .select()
    .from(hemTickets)
    .where(
      and(
        eq(hemTickets.ref, ref),
        lte(hemTickets.takenAt, at),
        customerId ? eq(hemTickets.customerId, customerId) : undefined,
      ),
    );
  if (!record) throw new HemProblem(404, 'Hem ticket not found.');
  return atTicket(record, at);
}

export async function listHems(
  db: Database,
  filter: Filter,
  at: Date,
  customerId?: string,
  round = false,
) {
  const records = await db
    .select()
    .from(hemTickets)
    .where(
      and(
        lte(hemTickets.takenAt, at),
        customerId ? eq(hemTickets.customerId, customerId) : undefined,
      ),
    );
  const { roundDate } = hemCalendar(at);
  const tickets = records
    .map((row) => atTicket(row, at))
    .filter((ticket) => {
      if (!round) return true;
      if (ticket.outAt) return dateKey(new Date(ticket.outAt)) === roundDate;
      return shift(ticket.promisedDate, -7) <= roundDate;
    });
  const needle = filter.q.toLowerCase();
  const searched = tickets.filter((ticket) =>
    [
      ticket.ref,
      ticket.customerName,
      ticket.slug.replaceAll('-', ' '),
      ticket.size,
      ticket.purchaseId,
    ].some((value) => value.toLowerCase().includes(needle)),
  );
  const matched = searched.filter((ticket) => !filter.status || ticket.status === filter.status);
  const stages = Object.fromEntries(
    states.map((state) => [state, searched.filter((ticket) => ticket.status === state).length]),
  ) as Record<Status, number>;
  const sort = filter.sort;
  matched.sort((left, right) => {
    if (sort === 'open') {
      // Open tickets by promised date, then collected ones, most recent first.
      const done = Number(left.status === 'collected') - Number(right.status === 'collected');
      if (done) return done;
      const order =
        left.status === 'collected'
          ? (right.collectedAt ?? '').localeCompare(left.collectedAt ?? '')
          : left.promisedDate.localeCompare(right.promisedDate);
      return order || left.ref.localeCompare(right.ref);
    }
    const order =
      left[sort].localeCompare(right[sort], 'en', { numeric: true }) ||
      left.ref.localeCompare(right.ref);
    return filter.dir === 'desc' ? -order : order;
  });
  const page = Math.min(filter.page, Math.max(1, Math.ceil(matched.length / filter.pageSize)));
  const offset = (page - 1) * filter.pageSize;
  return {
    rows: matched.slice(offset, offset + filter.pageSize),
    total: matched.length,
    unfiltered: tickets.length,
    page,
    pageSize: filter.pageSize,
    roundDate,
    stages,
  };
}

export async function purchaseChoices(
  db: Database | Transaction,
  phone: string,
  at: Date,
  receipts: AccountPurchase[],
) {
  const digits = phoneKey(phone);
  const [customer] = await db
    .select()
    .from(customers)
    .where(
      and(
        lte(customers.joinedAt, at),
        sql`right(regexp_replace(${customers.phone}, '[^0-9]', '', 'g'), 10) = ${digits}`,
      ),
    );
  const catalog = await db.select().from(products);
  const bySlug = new Map(catalog.map((row) => [row.slug, row.record]));
  return {
    customer: customer
      ? { id: customer.id, name: customer.name, locale: customer.locale, phone: customer.phone }
      : null,
    items: receipts
      .filter((row) => phoneKey(row.phone) === digits && Date.parse(row.at) <= +at)
      .flatMap((row) =>
        row.items.map((item) => {
          const piece = bySlug.get(item.slug);
          return {
            purchaseId: row.id,
            at: row.at,
            shopId: row.shopId,
            slug: item.slug,
            size: item.size,
            name: piece?.name ?? item.slug,
            eligible: piece?.category === 'Denim' || piece?.category === 'Trousers',
          };
        }),
      )
      .sort((a, b) => b.at.localeCompare(a.at)),
    promisedDate: hemCalendar(at).promisedDate,
  };
}

export async function takeIn(
  db: Database,
  input: Intake,
  at: Date,
  staff: { email: string; shopId: string },
  receipts: AccountPurchase[],
) {
  return db.transaction(async (tx) => {
    const options = await purchaseChoices(tx, input.phone, at, receipts);
    const customer = options.customer;
    if (!customer) throw new HemProblem(404, 'No customer matches this mobile.', 'phone');
    await tx
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, customer.id))
      .for('update');
    const line = options.items.find(
      (item) =>
        item.purchaseId === input.purchaseId &&
        item.slug === input.slug &&
        item.size === input.size,
    );
    if (!line)
      throw new HemProblem(422, 'Choose a piece on this customer’s receipt.', 'purchaseId');
    if (!line.eligible)
      throw new HemProblem(
        422,
        'Other alterations we can recommend someone for, but we don’t do them.',
        'purchaseId',
      );
    const shopId = staff.shopId;
    const previous = await tx
      .select()
      .from(hemTickets)
      .where(
        and(
          eq(hemTickets.purchaseId, line.purchaseId),
          eq(hemTickets.slug, line.slug),
          eq(hemTickets.size, line.size),
          lte(hemTickets.takenAt, at),
        ),
      );
    if (previous.some((row) => atTicket(row, at).status !== 'collected')) {
      throw new HemProblem(409, 'There is already an open ticket for this pair.', 'purchaseId');
    }
    for (let attempt = 0; attempt < 8; attempt++) {
      const ref = 'HM-' + randomBytes(3).toString('hex').slice(0, 4).toUpperCase();
      const [row] = await tx
        .insert(hemTickets)
        .values({
          ref,
          shopId,
          customerId: customer.id,
          customerName: customer.name,
          locale: customer.locale,
          phone: input.contactPhone,
          purchaseId: line.purchaseId,
          size: line.size,
          slug: line.slug,
          inseam: input.inseam,
          unit: input.unit,
          pinnedNote: input.pinnedNote,
          notes: input.notes,
          status: 'taken-in',
          takenBy: staff.email,
          takenAt: at,
          promisedDate: options.promisedDate,
        })
        .onConflictDoNothing()
        .returning();
      if (!row) continue;
      const ticket = atTicket(row, at);
      await recordAudit(tx, {
        actor: staff.email,
        action: 'taken-in',
        entity: 'hem',
        entityId: ref,
        at,
        before: null,
        after: ticket,
      });
      return ticket;
    }
    throw new HemProblem(503, 'Could not issue a reference. Try again.');
  });
}

export async function progressHem(
  db: Database,
  ref: string,
  next: z.infer<typeof hemTransition>['status'],
  actor: string,
  at: Date,
) {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(hemTickets)
      .where(and(eq(hemTickets.ref, ref), lte(hemTickets.takenAt, at)))
      .for('update');
    if (!row) throw new HemProblem(404, 'Hem ticket not found.');
    const before = atTicket(row, at);
    if (before.status === next) return before;
    if (row.status !== before.status)
      throw new HemProblem(409, 'This ticket has a later counter entry.');
    if (states.indexOf(next) !== states.indexOf(before.status) + 1) {
      throw new HemProblem(409, 'Refresh the ticket before recording its next step.');
    }
    const mark = marks[states.indexOf(next)];
    const [contact] =
      next === 'ready'
        ? await tx
            .select({ locale: customers.locale })
            .from(customers)
            .where(eq(customers.id, row.customerId))
        : [];
    const [changed] = await tx
      .update(hemTickets)
      .set({
        status: next,
        [mark + 'At']: at,
        [mark + 'By']: actor,
        ...(contact && { locale: contact.locale }),
      })
      .where(eq(hemTickets.ref, ref))
      .returning();
    const ticket = atTicket(changed, at);
    await recordAudit(tx, {
      actor,
      action: next,
      entity: 'hem',
      entityId: ref,
      at,
      before,
      after: ticket,
    });
    if (next === 'ready') await storeHemMessages(tx, ticket, messagesForHem(ticket));
    return ticket;
  });
}

export function publicHem(ticket: HemTicket) {
  const {
    ref,
    slug,
    size,
    status,
    promisedDate,
    takenAt,
    outAt,
    backAt,
    readyAt,
    collectedAt,
    inseam,
    unit,
  } = ticket;
  return {
    ref,
    slug,
    size,
    status,
    promisedDate,
    takenAt,
    outAt,
    backAt,
    readyAt,
    collectedAt,
    inseam,
    unit,
  };
}
