import { randomUUID } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import {
  rotaQuery,
  shiftEdit,
  coverEdit,
  coverDecision,
  monday,
  shiftMinutes,
  type Shift,
} from '@st/shared/contracts/office-rota';
import { staff } from '../schema.ts';
import type { Database } from '../index.ts';
import { ApiError } from '../../lib/errors.ts';
import { currentRecords, appendEdition, versions } from './office-versions.ts';
import type { Store, Transaction } from './audit.ts';
export async function rotaSheet(db: Store, query: unknown, at: Date) {
  const { shop, week } = rotaQuery.parse(query);
  const [team, records] = await Promise.all([
    db
      .select({ email: staff.email, name: staff.name })
      .from(staff)
      .where(eq(staff.shopId, shop))
      .orderBy(staff.name),
    currentRecords<Shift>(db, 'shift', at),
  ]);
  const shifts = records
    .filter(({ value }) => value.shop === shop && monday(value.date) === monday(week))
    .map(({ value, version }) => ({ ...value, version }))
    .sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
  const hours = team.map((member) => ({
    email: member.email,
    hours:
      shifts
        .filter((s) => s.email === member.email)
        .reduce((n, s) => n + shiftMinutes(s.start, s.end), 0) / 60,
  }));
  return {
    shop,
    week: monday(week),
    staff: team,
    shifts,
    hours,
    totalHours: hours.reduce((n, s) => n + s.hours, 0),
  };
}
async function available(tx: Transaction, shift: Shift, at: Date) {
  const sheet = await rotaSheet(tx, { shop: shift.shop, week: shift.date }, at);
  if (!sheet.staff.some((r) => r.email === shift.email))
    throw new ApiError(422, 'TEAM', 'Choose a member of this shop.', {
      email: 'Choose a member of this shop.',
    });
  if (
    sheet.shifts.some(
      (other) =>
        other.id !== shift.id &&
        other.date === shift.date &&
        other.email === shift.email &&
        other.start < shift.end &&
        shift.start < other.end,
    )
  )
    throw new ApiError(409, 'OVERLAP', 'This staff member already has a shift at that time.', {
      start: 'The start and end overlap an existing shift.',
      end: 'The start and end overlap an existing shift.',
    });
}
export async function updateRota(
  db: Database,
  query: unknown,
  body: unknown,
  action: 'shift' | 'cover' | 'decision',
  actor: string,
  at: Date,
) {
  const context = rotaQuery.parse(query);
  return db.transaction(async (tx) => {
    // All shift changes for a shop pass through this lock, including cover approvals.
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${'rota/' + context.shop}))`);
    let value: Shift, expected: number;
    if (action === 'shift') {
      const { version, id, ...edit } = shiftEdit.parse(body);
      expected = version;
      if (monday(edit.date) !== monday(context.week))
        throw new ApiError(422, 'DATE', 'Choose a date in this rota week.', {
          date: 'Choose a date in this rota week.',
        });
      if (id) {
        const [prior] = await versions<Shift>(tx, 'shift', id, at);
        if (!prior || prior.value.shop !== context.shop)
          throw new ApiError(404, 'SHIFT', 'Shift not found.');
      }
      value = { ...edit, id: id ?? randomUUID(), shop: context.shop, cover: null };
    } else {
      const change = action === 'cover' ? coverEdit.parse(body) : coverDecision.parse(body);
      expected = change.version;
      const [prior] = await versions<Shift>(tx, 'shift', change.id, at);
      if (
        !prior ||
        prior.value.shop !== context.shop ||
        monday(prior.value.date) !== monday(context.week)
      )
        throw new ApiError(404, 'SHIFT', 'Shift not found in this week.');
      value = structuredClone(prior.value);
      if ('substitute' in change) {
        if (change.substitute === value.email)
          throw new ApiError(422, 'COVER', 'Choose another staff member.');
        await available(tx, { ...value, email: change.substitute }, at);
        value.cover = {
          substitute: change.substitute,
          note: change.note,
          requestedBy: actor,
          state: 'requested',
        };
      } else {
        if (value.cover?.state !== 'requested')
          throw new ApiError(409, 'COVER', 'There is no cover request to decide.');
        value.cover.state = change.decision === 'approve' ? 'approved' : 'declined';
        value.cover.decisionBy = actor;
        if (change.decision === 'approve') value.email = value.cover.substitute;
      }
    }
    await available(tx, value, at);
    return appendEdition(tx, 'shift', value.id, expected, value, action, actor, at);
  });
}
