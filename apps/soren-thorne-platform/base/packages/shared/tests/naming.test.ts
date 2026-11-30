import { expect, it } from 'vitest';
import records from '../../../shop-system/seed/shops.json';
import { storeText, type ShopTextKey } from '../naming.ts';
import type { Store } from '../types.ts';

it('keeps the counter, address and pickup labels in both shop naming interfaces', () => {
  const record = records.find((shop) => shop.id === 'red-hook') as unknown as Store;
  const expected = {
    place: 'Red Hook, Brooklyn',
    where: 'Red Hook · 317 Van Brunt St',
    shopAt: 'our Red Hook shop at 317 Van Brunt St',
    name: 'Red Hook',
    address: '317 Van Brunt Street, Brooklyn, NY 11231',
    hours: 'Tue–Sat 11am–7pm, Sun 12pm–6pm, closed Mon',
    pickup: 'Ready within 2 hours. Reserve by 5pm for same-day pickup.',
    ready: 'Ready in 2 hours',
  };
  expect(storeText(record)).toEqual(expected);
  for (const key of Object.keys(expected) as ShopTextKey[]) {
    expect(storeText(record.id, key)).toBe(expected[key]);
  }
});
