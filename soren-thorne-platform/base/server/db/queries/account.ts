import { eq } from 'drizzle-orm';
import type { z } from 'zod';
import {
  accountProfile,
  phoneKey,
  type AccountAlert,
  type AccountPurchase,
  type AccountProfile,
} from '@st/shared/contracts/account';
import type { CustomerProfile } from '@st/shared/contracts/session';
import type {
  alertList,
  purchaseList,
  reservationList,
  wishlistQuery,
} from '@st/shared/contracts/web';
import type { Reservation, Store as Shop } from '@st/shared/types';
import { holdCutoff, recordedPickupWindow } from '@st/shared/contracts/customer-reservation';
import type { Store } from './audit.ts';
import { customers } from '../schema.ts';
import { customerNotificationPreferences } from './customer-notifications.ts';

export function belongsTo(customer: CustomerProfile, row: Reservation) {
  if (row.email) return row.email.toLowerCase() === customer.email.toLowerCase();
  return Boolean(phoneKey(customer.phone)) && phoneKey(customer.phone) === phoneKey(row.phone);
}

export function withoutCode({ code: _secret, ...reservation }: Reservation) {
  return reservation;
}

export async function readProfile(
  db: Store,
  user: CustomerProfile,
  at: Date,
): Promise<AccountProfile> {
  const [row] = await db.select().from(customers).where(eq(customers.id, user.id));
  const { newsletter } = await customerNotificationPreferences(db, user, at);
  return accountProfile.parse({ ...row, newsletter });
}

type ListOptions = { q: string; direction?: 'asc' | 'desc'; page?: number; pageSize: number };
export function paginate<T>(
  all: T[],
  options: ListOptions,
  matches: (row: T) => boolean,
  value: (row: T) => string | number,
  defaultDirection: 'asc' | 'desc' = 'desc',
) {
  const found = all.filter(matches);
  const multiplier = (options.direction ?? defaultDirection) === 'desc' ? -1 : 1;
  found.sort((a, b) => {
    const left = value(a),
      right = value(b);
    return (
      multiplier *
      (typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left).localeCompare(String(right), undefined, { numeric: true }))
    );
  });
  const page = Math.min(options.page ?? 1, Math.max(1, Math.ceil(found.length / options.pageSize)));
  const start = (page - 1) * options.pageSize;
  return {
    rows: found.slice(start, start + options.pageSize),
    page,
    pageSize: options.pageSize,
    total: found.length,
    unfilteredTotal: all.length,
  };
}
function search(q: string, ...terms: string[]) {
  return !q || terms.join(' ').toLowerCase().includes(q.toLowerCase());
}

export function holdState(row: Reservation, home: Shop, at: Date) {
  const window = recordedPickupWindow(row, home);
  const collectBy = holdCutoff(window);
  const open =
    row.items.some((item) => !item.collectedAt && !item.releasedAt && !item.cancelledAt) &&
    at < collectBy;
  if (row.items.every((item) => item.collectedAt)) return 'collected';
  if (row.items.every((item) => item.cancelledAt)) return 'cancelled';
  if (!open) return 'ended';
  return at < window.ready ? 'getting' : 'ready';
}

export function reservationPage(
  rows: Reservation[],
  options: z.infer<typeof reservationList>,
  at: Date,
  home: Shop,
) {
  const records = rows.map((row) => ({ row, status: holdState(row, home, at) }));
  const page = paginate(
    records,
    options,
    ({ row, status }) =>
      (!options.status || status === options.status) &&
      search(options.q, row.ref, status, ...row.items.map((item) => item.slug)),
    ({ row, status }) =>
      options.sort === 'ref'
        ? row.ref
        : options.sort === 'status'
          ? status
          : Date.parse(row.createdAt),
  );
  return { ...page, rows: page.rows.map(({ row }) => withoutCode(row)) };
}

const dateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York',
  dateStyle: 'short',
});
export function purchasePage(rows: AccountPurchase[], options: z.infer<typeof purchaseList>) {
  return paginate(
    rows,
    options,
    (row) => {
      const date = dateFormat.format(new Date(row.at));
      return (
        (!options.from || date >= options.from) &&
        (!options.to || date <= options.to) &&
        search(options.q, row.id, ...row.items.map((item) => item.slug))
      );
    },
    (row) =>
      options.sort === 'date'
        ? Date.parse(row.at)
        : row.items.reduce((sum, item) => sum + item.qty * item.price, 0),
  );
}

export function alertPage(rows: AccountAlert[], options: z.infer<typeof alertList>) {
  return paginate(
    rows,
    options,
    (row) => search(options.q, row.slug, row.size),
    (row) => (options.sort === 'date' ? Date.parse(row.at) : row[options.sort]),
  );
}

export function wishlistPage(
  rows: { slug: string; size: string | null }[],
  options: z.infer<typeof wishlistQuery>,
) {
  return paginate(
    rows,
    options,
    (row) => search(options.q, row.slug, row.size ?? ''),
    (row) => row[options.sort] ?? '',
    'asc',
  );
}
