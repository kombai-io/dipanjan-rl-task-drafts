import { expect, it } from 'vitest';
import { bySize } from './listing.ts';

it('orders clothing sizes, then one size, then shoe sizes', () => {
  expect(['40', 'L', 'One size', '37', 'XS', 'M', '38', 'S'].sort(bySize)).toEqual([
    'XS',
    'S',
    'M',
    'L',
    'One size',
    '37',
    '38',
    '40',
  ]);
});
