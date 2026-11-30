import { afterAll, expect, it } from 'vitest';
import { createSandbox } from './app.ts';
import { defaultShopSystemApiKey, shopSystemApiHeader } from '@st/shared/contracts/vendor';
import type { InjectOptions } from 'fastify';
import { inventoryAt } from './inventory.ts';
import { readSeed } from './seed.ts';
function vendorRequest(app: ReturnType<typeof createSandbox>, input: string | InjectOptions) {
  const options = typeof input === 'string' ? { url: input } : input;
  return app.inject({
    ...options,
    headers: { ...options.headers, [shopSystemApiHeader]: defaultShopSystemApiKey },
  });
}

const seed = readSeed();
const app = createSandbox(seed);
afterAll(() => app.close());
it('returns complete shop records, including shops outside the active estate', async () => {
  expect((await vendorRequest(app, '/shops')).json()).toEqual(seed.shops);
  const closed = seed.shops.find((s) => s.status === 'closed')!;
  expect((await vendorRequest(app, '/shops/' + closed.id)).json()).toEqual(closed);
  expect((await vendorRequest(app, '/shops/missing')).statusCode).toBe(404);
});
it('preserves the inventory export and filters movement history by instant', async () => {
  expect((await vendorRequest(app, '/stock/export')).json()).toEqual(seed.exported);
  const response = await vendorRequest(app, '/movements?since=2026-11-19T11:30');
  const after = Date.parse('2026-11-19T16:30:00Z');
  expect(response.json()).toEqual(seed.movements.filter((row) => Date.parse(row.at) > after));
  expect((await vendorRequest(app, '/movements?since=invalid')).statusCode).toBe(400);
});
it('filters the inventory by piece and shop after replaying movements', () => {
  const slug = Object.keys(seed.exported.stock)[0];
  const date = new Date('2026-11-19T16:30:00Z');
  const full = inventoryAt(seed, seed.movements, date);
  const shop = seed.shops.find((s) => s.status === 'open')!.id;
  expect(inventoryAt(seed, seed.movements, date, slug, shop)).toEqual({
    [slug]: { [shop]: full[slug][shop] },
  });
  expect(Object.keys(full[slug])).toEqual(expect.arrayContaining([shop]));
});
