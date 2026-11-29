import { describe, expect, it } from 'vitest';
import records from '../../../shop-system/seed/shops.json';
import { hoursOn, nextOpenDay, pickupWindow, shopOn } from '../pickup.ts';
import { localStamp } from '../time.ts';
import type { Store } from '../types.ts';

const shop = records.find((s) => s.id === 'red-hook') as unknown as Store;
const at = (clock: string) => new Date(clock);

describe('pickup hours', () => {
  it('starts the preparation period at opening when a customer reserves early', () => {
    const result = pickupWindow(shop, at('2025-04-08T08:00'));
    expect(localStamp(result.ready)).toBe('2025-04-08T13:00');
    expect(result.holdEnds.getTime() - result.ready.getTime()).toBe(48 * 3600000);
    expect(result.open.map((p) => [localStamp(p.from), localStamp(p.to)])).toEqual([
      ['2025-04-08T13:00', '2025-04-08T19:00'],
      ['2025-04-09T11:00', '2025-04-09T19:00'],
      ['2025-04-10T11:00', '2025-04-10T13:00'],
    ]);
  });

  it('treats the cutoff as the start of the next collection day', () => {
    expect(localStamp(pickupWindow(shop, at('2025-04-08T16:59')).ready)).toBe('2025-04-08T18:59');
    expect(localStamp(pickupWindow(shop, at('2025-04-08T17:00')).ready)).toBe('2025-04-09T13:00');
  });

  it('applies scheduled records by local date and honours explicit closures first', () => {
    const adjusted = {
      ...shop,
      scheduled: [{ from: '2025-04-09', note: '', changes: { fittingRooms: 3 } }],
      closures: [{ date: '2025-04-10', note: '' }],
      holidayHours: ['2025-04-09', '2025-04-10'].map((date) => ({
        date,
        hours: '1–5',
        open: ['13:00', '17:00'],
      })),
    };
    expect(shopOn(adjusted, at('2025-04-08T16:00'))).toBe(adjusted);
    expect(shopOn(adjusted, at('2025-04-09T10:00')).fittingRooms).toBe(3);
    expect(localStamp(hoursOn(adjusted, at('2025-04-09T11:00'))!.from)).toBe('2025-04-09T13:00');
    expect(hoursOn(adjusted, at('2025-04-10T12:00'))).toBeNull();
    expect(hoursOn(adjusted, at('2025-04-07T12:00'))).toBeNull();
  });

  it('can defer collection to the next opening day', () => {
    const nextDay = { ...shop, pickupRules: { readyNextOpenDay: true } };
    expect(localStamp(pickupWindow(nextDay, at('2025-04-06T13:15')).ready)).toBe(
      '2025-04-08T11:00',
    );
  });

  it.each([
    ['2025-04-08T09:50', '2025-04-08T11:00'],
    ['2025-04-08T14:10', '2025-04-08T14:10'],
    ['2025-04-08T19:00', '2025-04-09T11:00'],
  ])('finds the first opening at or after an arrival (%s)', (arrives, expected) => {
    expect(localStamp(pickupWindow(shop, at('2025-04-05T15:10'), at(arrives)).ready)).toBe(
      expected,
    );
  });

  it('reports a missing opening schedule within the search horizon', () => {
    expect(() =>
      nextOpenDay({ ...shop, scheduled: [], openHours: {} }, at('2025-04-08T12:00')),
    ).toThrow(shop.id);
  });
});
