import { expect, it } from 'vitest';
import { routes } from './routes.ts';

it('round trips a detail address', () => {
  const url = routes.url('staffMember', { id: '7' });
  expect(routes.match(url)).toEqual({ key: 'staffMember', params: { id: '7' } });
  expect(routes.match('/unlisted-address')).toBeNull();
});
