import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { and, asc, desc, count, eq, lte, sql } from 'drizzle-orm';
import { publicEventSlug } from '@st/shared/contracts/catalog';
import { ymd } from '@st/shared/pickup';
import {
  attendanceQuery,
  officeEventSignup,
  type EventSeats,
  type RsvpEntry,
} from '@st/shared/contracts/office-work';
import type { Database } from '../index.ts';
import { events } from '../schema.ts';
import { eventRooms, eventBookings } from '../office-schema.ts';
import { ApiError } from '../../lib/errors.ts';
import { recordAudit, type Store, type Transaction } from './audit.ts';
type Booking = typeof eventBookings.$inferSelect;
const hash = (token: string) => createHash('sha256').update(token).digest('hex');
function issue(code: number, message: string, field?: string) {
  return new ApiError(code, 'EVENT_BOOKING', message, field ? { [field]: message } : undefined);
}
async function records(db: Store) {
  return (await db.select().from(events)).map((row) => ({
    ...row.record,
    slug: publicEventSlug(row.record),
  }));
}
async function roomRecord(db: Store, slug: string) {
  const event = (await records(db)).find((row) => row.slug === slug);
  if (!event) throw issue(404, 'Event not found.');
  const [room] = await db.select().from(eventRooms).where(eq(eventRooms.slug, slug));
  return {
    event,
    capacity: event.shopId ? (room?.capacity ?? 24) : 0,
    revision: room?.revision ?? 0,
  };
}
function decorate(
  row: Booking,
  event: Awaited<ReturnType<typeof records>>[number],
  at: Date,
): RsvpEntry {
  const status =
    row.cancelledAt && row.cancelledAt <= at
      ? 'cancelled'
      : row.confirmedAt && row.confirmedAt <= at
        ? 'confirmed'
        : 'waitlisted';
  return {
    id: row.id,
    eventSlug: row.eventSlug,
    eventTitle: event.title,
    eventDate: event.date,
    eventTime: event.time,
    shopId: event.shopId,
    name: row.name,
    email: row.email,
    guests: row.guests,
    locale: row.locale,
    status,
    createdAt: row.createdAt.toISOString(),
    checkedAt: row.checkedAt && row.checkedAt <= at ? row.checkedAt.toISOString() : null,
  };
}
export async function attendance(db: Store, slug: string, at: Date) {
  const { event, capacity, revision } = await roomRecord(db, slug);
  const rows = await db
    .select()
    .from(eventBookings)
    .where(and(eq(eventBookings.eventSlug, slug), lte(eventBookings.createdAt, at)))
    .orderBy(asc(eventBookings.createdAt), asc(eventBookings.id));
  const entries = rows.map((row) => decorate(row, event, at));
  const sum = (rows: RsvpEntry[]) => rows.reduce((n, row) => n + row.guests, 0);
  const confirmed = sum(entries.filter((row) => row.status === 'confirmed'));
  const summary: EventSeats = {
    eventSlug: slug,
    eventTitle: event.title,
    eventDate: event.date,
    eventTime: event.time,
    shopId: event.shopId,
    capacity,
    confirmed,
    remaining: Math.max(0, capacity - confirmed),
    checkedIn: sum(entries.filter((row) => row.checkedAt)),
    waiting: sum(entries.filter((row) => row.status === 'waitlisted')),
    revision,
  };
  return { summary, entries, event };
}
export async function attendancePage(db: Store, slug: string, at: Date, input: unknown) {
  const query = attendanceQuery.parse(input);
  const { event, capacity, revision } = await roomRecord(db, slug);
  const b = eventBookings;
  const cutoff = at.toISOString();
  const scope = and(eq(b.eventSlug, slug), lte(b.createdAt, at));
  const status = sql<string>`case when ${b.cancelledAt} <= ${cutoff} then 'cancelled' when ${b.confirmedAt} <= ${cutoff} then 'confirmed' else 'waitlisted' end`;
  const checked = sql`case when ${b.checkedAt} <= ${cutoff} then ${b.checkedAt} end`;
  const [totals] = await db
    .select({
      confirmed:
        sql<number>`coalesce(sum(${b.guests}) filter (where ${status}='confirmed'),0)`.mapWith(
          Number,
        ),
      waiting:
        sql<number>`coalesce(sum(${b.guests}) filter (where ${status}='waitlisted'),0)`.mapWith(
          Number,
        ),
      checkedIn:
        sql<number>`coalesce(sum(${b.guests}) filter (where ${checked} is not null),0)`.mapWith(
          Number,
        ),
    })
    .from(b)
    .where(scope);
  const match = query.q
    ? sql`strpos(lower(concat_ws(' ',${b.name},${b.email},${b.guests},${status},${checked})),lower(${query.q})) > 0`
    : undefined;
  const filter = and(scope, match);
  const [{ total }] = await db.select({ total: count() }).from(b).where(filter);
  const page = Math.min(query.page, Math.max(1, Math.ceil(total / query.pageSize)));
  const keys = {
    name: sql`lower(${b.name})`,
    email: sql`lower(${b.email})`,
    createdAt: b.createdAt,
    guests: b.guests,
    status,
    checkedAt: checked,
  };
  const order = query.dir === 'desc' ? desc : asc;
  const rows = await db
    .select()
    .from(b)
    .where(filter)
    .orderBy(order(keys[query.sort]), asc(b.id))
    .limit(query.pageSize)
    .offset((page - 1) * query.pageSize);
  const summary: EventSeats = {
    eventSlug: slug,
    eventTitle: event.title,
    eventDate: event.date,
    eventTime: event.time,
    shopId: event.shopId,
    capacity,
    revision,
    ...totals,
    remaining: Math.max(0, capacity - totals.confirmed),
  };
  return {
    summary,
    total,
    page,
    pageSize: query.pageSize,
    entries: rows.map((row) => decorate(row, event, at)),
  };
}

/** Confirmed guests and room capacity for every event, keyed by slug. */
export async function seatsBySlug(db: Store, at: Date) {
  const b = eventBookings;
  const cutoff = at.toISOString();
  const status = sql<string>`case when ${b.cancelledAt} <= ${cutoff} then 'cancelled' when ${b.confirmedAt} <= ${cutoff} then 'confirmed' else 'waitlisted' end`;
  const [booked, rooms] = await Promise.all([
    db
      .select({
        slug: b.eventSlug,
        confirmed:
          sql<number>`coalesce(sum(${b.guests}) filter (where ${status}='confirmed'),0)`.mapWith(
            Number,
          ),
      })
      .from(b)
      .where(lte(b.createdAt, at))
      .groupBy(b.eventSlug),
    db.select().from(eventRooms),
  ]);
  const confirmed = new Map(booked.map((row) => [row.slug, row.confirmed]));
  const capacity = new Map(rooms.map((row) => [row.slug, row.capacity]));
  return (slug: string, shopId: string | null) => ({
    booked: confirmed.get(slug) ?? 0,
    capacity: shopId ? (capacity.get(slug) ?? 24) : 0,
  });
}

export async function eventSeats(db: Database, slug: string, at: Date) {
  const { summary, event } = await attendance(db, slug, at);
  return { ...summary, event };
}
export async function deskEvents(db: Database, shopId: string, at: Date) {
  const day = ymd(at);
  const rows = (await records(db)).filter((row) => row.shopId === shopId && row.date === day);
  return Promise.all(rows.map(async (row) => (await attendance(db, row.slug, at)).summary));
}

/** The next few events after today at a shop. */
export async function nextDeskEvents(db: Database, shopId: string, at: Date, limit = 3) {
  const day = ymd(at);
  return (await records(db))
    .filter((row) => row.shopId === shopId && row.date > day)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
    .slice(0, limit)
    .map((row) => ({ slug: row.slug, title: row.title, date: row.date, time: row.time }));
}
async function lock(tx: Transaction, slug: string) {
  await tx.insert(eventRooms).values({ slug, capacity: 24 }).onConflictDoNothing();
  await tx.select().from(eventRooms).where(eq(eventRooms.slug, slug)).for('update');
}
function requireOpen(summary: EventSeats, at: Date, shopId?: string) {
  if (!summary.shopId || summary.eventDate < ymd(at))
    throw issue(409, 'Bookings have closed for this event.');
  if (shopId && (shopId !== summary.shopId || summary.eventDate !== ymd(at)))
    throw issue(403, 'Only today’s event at your shop can be checked in.');
}
async function makeBooking(
  tx: Transaction,
  slug: string,
  input: { name: string; email: string; guests: number; locale: 'en' | 'es' },
  at: Date,
  shopId?: string,
  actor?: string,
) {
  await lock(tx, slug);
  const { summary, entries, event } = await attendance(tx, slug, at);
  requireOpen(summary, at, shopId);
  if (input.email && entries.some((row) => row.email === input.email && row.status !== 'cancelled'))
    throw issue(409, 'This email already has a booking. Open the link in your email.', 'email');
  if (shopId && (input.guests > summary.remaining || summary.waiting))
    throw issue(409, 'There are no seats available for this party.', 'guests');
  const token = randomBytes(32).toString('hex');
  const [row] = await tx
    .insert(eventBookings)
    .values({
      id: randomUUID(),
      eventSlug: slug,
      ...input,
      tokenHash: hash(token),
      createdAt: at,
      confirmedAt: input.guests <= summary.remaining && !summary.waiting ? at : null,
      checkedAt: shopId ? at : null,
    })
    .returning();
  const entry = decorate(row, event, at);
  await recordAudit(tx, {
    entity: 'event-rsvp',
    entityId: row.id,
    actor: actor ?? input.email,
    action: shopId ? 'walk-in' : 'reserve',
    at,
    before: null,
    after: entry,
  });
  return { entry, token };
}
export function reserveSeats(
  db: Database,
  slug: string,
  input: Parameters<typeof officeEventSignup.parse>[0],
  at: Date,
) {
  const validated = officeEventSignup.parse(input);
  return db.transaction((tx) => makeBooking(tx, slug, validated, at));
}
export function walkIn(
  db: Database,
  slug: string,
  input: { name: string; guests: number },
  shopId: string,
  actor: string,
  at: Date,
) {
  if (
    !input.name.trim() ||
    input.name.length > 160 ||
    !Number.isInteger(input.guests) ||
    input.guests < 1 ||
    input.guests > 6
  )
    throw issue(422, 'Enter a name and a party size from 1 to 6.');
  return db.transaction(
    async (tx) =>
      (await makeBooking(tx, slug, { ...input, email: '', locale: 'en' }, at, shopId, actor)).entry,
  );
}
async function collect(db: Store, filter: ReturnType<typeof eq>, at: Date) {
  const bookings = await db
    .select()
    .from(eventBookings)
    .where(and(filter, lte(eventBookings.createdAt, at)))
    .orderBy(asc(eventBookings.createdAt));
  const catalog = new Map((await records(db)).map((event) => [event.slug, event]));
  return bookings.flatMap((row) => {
    const event = catalog.get(row.eventSlug);
    return event ? [decorate(row, event, at)] : [];
  });
}
export async function findRsvp(db: Store, id: string, at: Date) {
  return (await collect(db, eq(eventBookings.id, id), at))[0];
}
export async function manageRsvp(db: Store, token: string, at: Date) {
  return (await collect(db, eq(eventBookings.tokenHash, hash(token)), at))[0];
}
export async function accountRsvps(db: Store, email: string, at: Date) {
  return collect(db, eq(eventBookings.email, email.trim().toLowerCase()), at);
}
async function promote(tx: Transaction, slug: string, at: Date, actor: string) {
  const { summary, entries } = await attendance(tx, slug, at);
  let left = summary.remaining;
  const promoted: RsvpEntry[] = [];
  for (const entry of entries.filter((row) => row.status === 'waitlisted')) {
    if (entry.guests > left) break;
    await tx.update(eventBookings).set({ confirmedAt: at }).where(eq(eventBookings.id, entry.id));
    left -= entry.guests;
    const after = { ...entry, status: 'confirmed' as const };
    promoted.push(after);
    await recordAudit(tx, {
      entity: 'event-rsvp',
      entityId: entry.id,
      actor,
      action: 'promote',
      at,
      before: entry,
      after,
    });
  }
  return promoted;
}
export function cancelRsvp(db: Database, id: string, at: Date, actor: string) {
  return db.transaction(async (tx) => {
    const found = await findRsvp(tx, id, at);
    if (!found) throw issue(404, 'Booking not found.');
    await lock(tx, found.eventSlug);
    const entry = (await findRsvp(tx, id, at))!;
    if (entry.status === 'cancelled') return { entry, promoted: [] as RsvpEntry[] };
    if (entry.checkedAt || entry.eventDate < ymd(at))
      throw issue(409, 'Attendance has already closed.');
    await tx.update(eventBookings).set({ cancelledAt: at }).where(eq(eventBookings.id, id));
    const after = { ...entry, status: 'cancelled' as const };
    await recordAudit(tx, {
      entity: 'event-rsvp',
      entityId: id,
      actor,
      action: 'cancel',
      at,
      before: entry,
      after,
    });
    return { entry: after, promoted: await promote(tx, entry.eventSlug, at, actor) };
  });
}
export function setCapacity(
  db: Database,
  slug: string,
  capacity: number,
  revision: number,
  actor: string,
  at: Date,
) {
  return db.transaction(async (tx) => {
    await lock(tx, slug);
    const { summary } = await attendance(tx, slug, at);
    requireOpen(summary, at);
    if (revision !== summary.revision) throw issue(409, 'Capacity changed. Reload the guest list.');
    if (capacity < summary.confirmed)
      throw issue(422, 'Capacity must cover confirmed guests.', 'capacity');
    await tx
      .update(eventRooms)
      .set({ capacity, revision: sql`${eventRooms.revision}+1` })
      .where(eq(eventRooms.slug, slug));
    await recordAudit(tx, {
      entity: 'event-capacity',
      entityId: slug,
      actor,
      action: 'edit',
      at,
      before: { capacity: summary.capacity },
      after: { capacity },
    });
    return { promoted: await promote(tx, slug, at, actor), ...(await attendance(tx, slug, at)) };
  });
}
export function checkIn(
  db: Database,
  slug: string,
  id: string,
  shopId: string,
  actor: string,
  at: Date,
) {
  return db.transaction(async (tx) => {
    await lock(tx, slug);
    const { summary, entries } = await attendance(tx, slug, at);
    requireOpen(summary, at, shopId);
    const entry = entries.find((r) => r.id === id);
    if (!entry) throw issue(404, 'Guest not found.');
    if (entry.status !== 'confirmed')
      throw issue(409, 'Confirm the party’s seats before check-in.');
    if (entry.checkedAt) return entry;
    const after = { ...entry, checkedAt: at.toISOString() };
    await tx.update(eventBookings).set({ checkedAt: at }).where(eq(eventBookings.id, id));
    await recordAudit(tx, {
      entity: 'event-rsvp',
      entityId: id,
      actor,
      action: 'check-in',
      at,
      before: entry,
      after,
    });
    return after;
  });
}
