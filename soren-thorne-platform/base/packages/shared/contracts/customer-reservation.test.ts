import { describe, expect, it } from 'vitest';
import shops from '../../../shop-system/seed/shops.json';
import {
  changeReservation,
  changedPickupWindow,
  editEligibility,
  holdCutoff,
  type EditableReservation,
} from './customer-reservation.ts';
import type { Store } from '../types.ts';

const redHook = shops.find((shop) => shop.id === 'red-hook') as Store;
const at = new Date(2027, 2, 10, 12);
const row: EditableReservation = {
  ref: 'ST-SK9K',
  createdAt: at.toISOString(),
  when: 'Today, after 3pm',
  name: 'Nora Berg',
  phone: '7185550128',
  locale: 'en',
  items: [
    {
      id: 'line-one',
      slug: 'wool-jacket',
      size: 'S',
      qty: 1,
      storeId: 'red-hook',
      preparedAt: null,
      cancelledAt: null,
      collectedAt: null,
      releasedAt: null,
    },
    {
      id: 'line-two',
      slug: 'wool-cardigan',
      size: 'M',
      qty: 1,
      storeId: 'red-hook',
      preparedAt: null,
      cancelledAt: null,
      collectedAt: null,
      releasedAt: null,
    },
  ],
};

describe('reservation changes', () => {
  it('calculates the hold cutoff from the collection choice', () => {
    const today = changedPickupWindow(redHook, at, 'Today, after 3pm');
    const tomorrow = changedPickupWindow(redHook, at, 'Tomorrow, from 11am');
    expect(today.ready.getHours()).toBe(15);
    expect(tomorrow.ready.getDate()).toBe(today.ready.getDate() + 1);
    expect(holdCutoff(tomorrow).getTime()).toBeGreaterThan(holdCutoff(today).getTime());
  });

  it('locks the reservation once a line is prepared', () => {
    const collectBy = new Date(2027, 2, 12, 16);
    expect(editEligibility(row, at, collectBy)).toBe('open');
    expect(
      editEligibility(
        {
          ...row,
          items: row.items.map((line) =>
            line.id === 'line-two' ? { ...line, preparedAt: at.toISOString() } : line,
          ),
        },
        at,
        collectBy,
      ),
    ).toBe('prepared');
    expect(editEligibility(row, collectBy, collectBy)).toBe('closed');
  });

  it('admits only the three collection options and no unknown fields', () => {
    expect(
      changeReservation.safeParse({ action: 'when', when: 'Tomorrow, from 11am' }).success,
    ).toBe(true);
    expect(changeReservation.safeParse({ action: 'when', when: 'Monday' }).success).toBe(false);
    expect(
      changeReservation.safeParse({
        action: 'when',
        when: 'Tomorrow, from 11am',
        note: 'Running late',
      }).success,
    ).toBe(false);
    expect(changeReservation.safeParse({ action: 'remove', lineIds: ['a', 'a'] }).success).toBe(
      false,
    );
  });
});
