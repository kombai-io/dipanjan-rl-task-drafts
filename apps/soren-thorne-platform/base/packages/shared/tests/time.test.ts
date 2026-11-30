import { describe, expect, it } from 'vitest';
import { localStamp, parseLocal, shopTime } from '../time.ts';

describe('calendar stamps', () => {
  it('preserves local hours and zero-pads the components', () => {
    const instant = new Date(2025, 2, 6, 7, 4, 52);
    expect(localStamp(instant)).toBe('2025-03-06T07:04');
    expect(parseLocal(localStamp(instant))).toEqual(new Date(2025, 2, 6, 7, 4));
  });

  it.each([null, undefined, '', '2025-08-12', '2025-08-12T12:30Z', '2025-8-1T9:00'])(
    'rejects an incomplete or zoned browser stamp (%s)',
    (value) => {
      expect(parseLocal(value)).toBeNull();
    },
  );

  it.each([
    ['2025-01-09T16:25', '2025-01-09T21:25:00.000Z'],
    ['2025-07-09T16:25', '2025-07-09T20:25:00.000Z'],
    ['2025-03-09T01:45', '2025-03-09T06:45:00.000Z'],
    ['2025-03-09T03:15', '2025-03-09T07:15:00.000Z'],
  ])('reads %s as a shop-local wall time', (stamp, iso) => {
    expect(shopTime(stamp)?.toISOString()).toBe(iso);
  });

  it('supports an explicit zone and rejects strings of the wrong shape', () => {
    expect(shopTime('2025-07-09T16:25', 'UTC')?.toISOString()).toBe('2025-07-09T16:25:00.000Z');
    expect(shopTime('yesterday')).toBeNull();
  });
});
