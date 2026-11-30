import { describe, expect, it } from 'vitest';
import type { Reservation, ReservationItem } from '@st/shared/types';
import { readSeed } from '../../../shop-system/seed.ts';
import { collectionReport, dailyReservationReport } from './reports.ts';

const { shops } = readSeed();
const range = { from: '2027-06-09', to: '2027-06-10' };
const createLine = (storeId: string, values: Partial<ReservationItem> = {}): ReservationItem => ({
  id: storeId,
  slug: 'breton-long-sleeve',
  size: 'S',
  storeId,
  qty: 1,
  preparedAt: null,
  collectedAt: null,
  releasedAt: null,
  cancelledAt: null,
  ...values,
});
const split: Reservation = {
  ref: 'ST-AB12',
  code: 'a6294c',
  name: 'Sam Lee',
  phone: '2125550182',
  locale: 'en',
  when: 'Later this week',
  createdAt: '2027-06-10T17:00:00Z',
  items: [createLine('fort-greene', { qty: 2 }), createLine('greenpoint')],
};

describe('office reservation reporting', () => {
  it('attributes split lines and quantities to their own shops and uses New York dates', () => {
    const crossingMidnight = {
      ...split,
      ref: 'ST-CD34',
      createdAt: '2027-06-10T02:15:00Z',
      items: [createLine('red-hook')],
    };
    const asOf = new Date('2027-06-10T17:30:00Z');
    const future = { ...split, createdAt: '2027-06-10T18:00:00Z' };
    const report = dailyReservationReport([crossingMidnight, split, future], shops, range, asOf);
    expect(report.rows).toEqual([
      { day: '2027-06-10', shopId: 'fort-greene', lines: 1, pieces: 2 },
      { day: '2027-06-10', shopId: 'greenpoint', lines: 1, pieces: 1 },
      { day: '2027-06-09', shopId: 'red-hook', lines: 1, pieces: 1 },
    ]);
  });

  it('reads collection outcomes at the request time', () => {
    const row = {
      ...split,
      items: [
        createLine('fort-greene', { qty: 2, collectedAt: '2027-06-11T16:00:00Z' }),
        createLine('fort-greene', { id: 'later-release', releasedAt: '2027-06-12T21:00:00Z' }),
        createLine('fort-greene', { id: 'early-release', releasedAt: '2027-06-11T18:00:00Z' }),
        createLine('greenpoint', { preparedAt: '2027-06-10T18:00:00Z' }),
        createLine('greenpoint', { id: 'cancellation', cancelledAt: '2027-06-11T14:00:00Z' }),
      ],
    };
    const midway = collectionReport([row], shops, range, new Date('2027-06-12T19:00:00Z'));
    expect(midway.rows).toEqual(
      expect.arrayContaining([
        { shopId: 'fort-greene', collected: 1, expired: 1, holding: 0, released: 1, cancelled: 0 },
        { shopId: 'greenpoint', collected: 0, expired: 0, holding: 1, released: 0, cancelled: 1 },
      ]),
    );
    const later = collectionReport([row], shops, range, new Date('2027-06-13T16:00:00Z'));
    expect(later.rows).toEqual(
      expect.arrayContaining([
        { shopId: 'fort-greene', collected: 1, expired: 1, holding: 0, released: 1, cancelled: 0 },
        { shopId: 'greenpoint', collected: 0, expired: 1, holding: 0, released: 0, cancelled: 1 },
      ]),
    );
  });
});
