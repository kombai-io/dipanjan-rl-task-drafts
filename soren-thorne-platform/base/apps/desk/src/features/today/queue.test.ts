import { expect, it } from 'vitest';
import type { Reservation, ReservationItem } from '@st/shared/types';
import { groupQueue, type TodayFacts } from './queue.ts';

const counter: TodayFacts['counter'] = {
  place: 'Red Hook, Brooklyn',
  address: '317 Van Brunt Street, Brooklyn, NY 11231',
  hours: '',
  today: null,
};
const asOf = '2026-02-06T19:40:00.000Z';

function line(id: string, edits: Partial<ReservationItem> = {}): ReservationItem {
  return {
    id,
    slug: 'cotton-shirt',
    size: 'M',
    qty: 2,
    storeId: 'red-hook',
    preparedAt: null,
    collectedAt: null,
    releasedAt: null,
    cancelledAt: null,
    ...edits,
  };
}

function reservation(ref: string, createdAt: string, items: ReservationItem[]): Reservation {
  return {
    ref,
    code: 'abcd23',
    name: 'Ada Hale',
    phone: '7185550144',
    locale: 'en',
    when: 'Later this week',
    createdAt,
    items,
  };
}

it('orders open lines by their marks and hold ends', () => {
  const mixed = reservation('ST-ABCD', '2026-02-04T13:30:00-05:00', [
    line('needs-preparing'),
    line('prepared-earlier', { preparedAt: '2026-02-05T12:00:00-05:00' }),
    line('collected-yesterday', { collectedAt: '2026-02-06T03:00:00Z' }),
    line('released', { releasedAt: '2026-02-06T11:00:00-05:00' }),
    line('cancelled', { cancelledAt: '2026-02-05T13:00:00-05:00' }),
  ]);
  const newer = reservation('ST-EFGH', '2026-02-05T11:00:00-05:00', [
    line('prepared-newer', { preparedAt: '2026-02-05T13:00:00-05:00' }),
  ]);
  const overdue = reservation('ST-JKLM', '2026-02-04T11:00:00-05:00', [
    line('past-hold', { preparedAt: '2026-02-04T13:00:00-05:00' }),
  ]);
  const collected = reservation('ST-NPQR', '2026-02-05T11:00:00-05:00', [
    line('collected-today', { collectedAt: '2026-02-06T13:35:00-05:00' }),
  ]);

  const holdEnds = {
    [mixed.ref]: '2026-02-06T20:30:00.000Z',
    [newer.ref]: '2026-02-07T18:00:00.000Z',
    [overdue.ref]: '2026-02-06T18:00:00.000Z',
  };
  const groups = groupQueue([newer, mixed, overdue, collected], {
    asOf,
    counter,
    holdEnds,
    collections: [collected],
  });
  const ids = (key: keyof typeof groups) => groups[key].map(({ item }) => item.id);
  expect(ids('prepare')).toEqual(['needs-preparing']);
  expect(ids('rail')).toEqual(['prepared-earlier', 'prepared-newer']);
  expect(ids('overdue')).toEqual(['past-hold']);
  expect(ids('collected')).toEqual(['collected-today']);

  const first = groups.rail[0];
  expect(first.item.qty).toBe(2);
  expect(first.actionAt.toISOString()).toBe('2026-02-06T20:30:00.000Z');
});

it('counts a collection once when it arrives while the open queue is loading', () => {
  const row = reservation('ST-ABCD', '2026-02-05T11:00:00-05:00', [line('at-the-counter')]);
  const collected = {
    ...row,
    items: [{ ...row.items[0], collectedAt: '2026-02-06T14:39:00-05:00' }],
  };
  const groups = groupQueue([row], { asOf, counter, holdEnds: {}, collections: [collected] });
  expect(groups.prepare).toHaveLength(0);
  expect(groups.collected).toHaveLength(1);
});
