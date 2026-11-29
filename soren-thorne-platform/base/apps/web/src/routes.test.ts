import { expect, it } from 'vitest';
import { routes } from './routes.ts';

it('round trips a detail address', () => {
  const url = routes.url('product', { slug: 'wool-hat' });
  expect(routes.match(url)).toEqual({ key: 'product', params: { slug: 'wool-hat' } });
  expect(routes.match('/unlisted-address')).toBeNull();
});
