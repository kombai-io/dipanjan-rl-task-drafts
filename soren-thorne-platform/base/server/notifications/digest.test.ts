import { expect, it } from 'vitest';
import { digestWindow, returnedSizes, messagesForDigest } from './digest.ts';
import type { Product } from '@st/shared/contracts/catalog';
import type { Movement } from '@st/shared/types';
it('uses separate 9am clocks across daylight saving and traces only the chosen size', () => {
  const { start, end } = digestWindow('2026-03-12');
  expect(+end - +start).toBe(167 * 3600000);
  const stock = { coat: { 'red-hook': { S: 1, M: 1 } } };
  const m: Movement = {
    slug: 'coat',
    shop: 'red-hook',
    size: 'L',
    qty: 1,
    type: 'delivery',
    at: new Date(+start + 60000).toISOString(),
  };
  expect(returnedSizes('coat', ['S', 'M'], stock, stock, [m], start, end)).toEqual([]);
  expect(
    returnedSizes(
      'coat',
      ['S'],
      stock,
      stock,
      [
        { ...m, size: 'S', qty: -1 },
        { ...m, size: 'S', at: new Date(+end - 5000).toISOString() },
      ],
      start,
      end,
    ),
  ).toEqual(['S']);
  const customer = {
    name: 'Elena Ruiz',
    locale: 'es' as const,
    enabled: true,
    pieces: [
      {
        piece: {
          slug: 'coat',
          name: 'Coat',
          spanish: { name: 'Abrigo' },
          details: [],
        } as unknown as Product,
        sizes: ['S'],
      },
    ],
  };
  expect(messagesForDigest(customer, '2026-03-12')[0]).toMatchObject({
    subject: 'De vuelta en Red Hook esta semana',
    body: expect.stringContaining('Abrigo · S'),
  });
  expect(messagesForDigest({ ...customer, enabled: false }, '2026-03-12')).toEqual([]);
});
