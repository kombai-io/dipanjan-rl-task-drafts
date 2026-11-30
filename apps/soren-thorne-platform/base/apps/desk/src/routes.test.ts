import { expect, it } from 'vitest';
import { routes } from './routes.ts';

it('round trips a detail address', () => {
  const url = routes.url('reservation', { ref: 'ST-ABCD' });
  expect(routes.match(url)).toEqual({ key: 'reservation', params: { ref: 'ST-ABCD' } });
  expect(routes.match('/unlisted-address')).toBeNull();
});
