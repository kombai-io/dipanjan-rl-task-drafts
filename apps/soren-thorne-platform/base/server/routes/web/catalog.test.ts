import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import type { Product } from '@st/shared/contracts/catalog';
import { createSandbox } from '../../../shop-system/app.ts';
import { readSeed } from '../../../shop-system/seed.ts';
import { createApi } from '../../app.ts';
import { openDatabase } from '../../db/index.ts';
import { products } from '../../db/schema.ts';
import { ShopSystemClient } from '../../shop-system/client.ts';
import { rebuildSearchIndex } from '../../search/index.ts';
import { rebuildSearchWhenDue } from '../../search/job.ts';
import { registerWebCatalog } from './catalog.ts';

const alpaca = 'brushed-alpaca-crewneck';
const stamp = '2026-10-22T12:21';
const sample: Product = {
  slug: 'worker-knit',
  name: 'Worker knit',
  brand: 'Vær',
  color: 'Cinder',
  swatch: '#999',
  price: 115,
  category: 'Knitwear',
  isNew: true,
  sizes: ['S', 'M'],
  description: 'Winter rib',
  details: ['Ribbed hems'],
  materials: 'Wool',
  care: 'Dry flat',
  origin: 'Norway',
  image: '/worker-knit.jpg',
};
let database: Awaited<ReturnType<typeof openDatabase>>;
let sandbox: ReturnType<typeof createSandbox>;
let api: ReturnType<typeof createApi>;

beforeAll(async () => {
  database = await openDatabase('memory://', '');
  await database.db.insert(products).values({ position: 600, slug: sample.slug, record: sample });
  const seed = readSeed();
  seed.exported = {
    exportedAt: '2026-10-21T05:00:00Z',
    stock: {
      [sample.slug]: { greenpoint: { S: 1, M: 0 }, 'red-hook': { S: 0, M: 0 } },
      [alpaca]: { 'red-hook': { S: 2 } },
    },
  };
  seed.movements = [];
  seed.reservations = [];
  seed.alerts = [];
  sandbox = createSandbox(seed);
  const client = new ShopSystemClient('http://shop-system');
  vi.stubGlobal('fetch', async (input: URL, init?: RequestInit) => {
    const { pathname, search } = new URL(input);
    const response = await sandbox.inject({
      url: pathname + search,
      method: init?.method === 'POST' ? 'POST' : 'GET',
      headers: Object.fromEntries(new Headers(init?.headers)),
      ...(init?.body ? { payload: String(init.body) } : {}),
    });
    return new Response(response.body, { status: response.statusCode });
  });
  await rebuildSearchIndex(database.db, client, new Date('2026-10-22T07:00:00Z'));
  api = createApi(client);
  registerWebCatalog(api, database.db, client);
});

afterAll(async () => {
  vi.unstubAllGlobals();
  await api?.close();
  await sandbox?.close();
  await database?.close();
});

it('searches the selected shop’s indexed stock', async () => {
  const find = (shop: string) =>
    api.inject('/api/web/search?' + new URLSearchParams({ q: 'Vær', shop, asOf: stamp }));
  const lookup = '/api/web/catalog/' + sample.slug + '?asOf=' + stamp;
  expect((await api.inject(lookup)).json()).toEqual(sample);
  expect((await find('red-hook')).json().products).toEqual([]);
  expect((await find('greenpoint')).json().products).toEqual([sample]);

  const reserve = await api.inject({
    method: 'POST',
    url: '/api/web/reservations?asOf=' + stamp,
    payload: {
      name: 'Alex Voss',
      phone: '(212) 555-0188',
      locale: 'en',
      when: 'Today, after 3pm',
      items: [{ slug: sample.slug, size: 'S', storeId: 'greenpoint', qty: 1 }],
    },
  });
  expect(reserve.statusCode).toBe(201);
  const { ref, code, createdAt } = reserve.json();
  expect(createdAt).toBe('2026-10-22T16:21:00.000Z');
  const found = await api.inject(
    '/api/web/reservations/' + ref + '?' + new URLSearchParams({ code, asOf: stamp }),
  );
  expect(found.json()).toMatchObject({
    ref,
    when: 'Today, after 3pm',
    items: [{ storeId: 'greenpoint', size: 'S', qty: 1 }],
  });
  expect(
    (await api.inject('/api/web/stock?asOf=' + stamp)).json().stock[sample.slug].greenpoint.S,
  ).toBe(0);
});

it('indexes Spanish catalogue terms', async () => {
  const find = (shop: string) =>
    api.inject('/api/web/search?' + new URLSearchParams({ q: 'suéter avena', shop, asOf: stamp }));
  const redHook = await find('red-hook');
  expect(redHook.statusCode).toBe(200);
  expect(redHook.json().products.map((product: Product) => product.slug)).toEqual([alpaca]);
  expect(redHook.json().stock).toEqual({ [alpaca]: { 'red-hook': { S: 2 } } });
  expect((await find('greenpoint')).json()).toEqual({ products: [], stock: {} });
});

it('writes an alert at the request clock', async () => {
  const response = await api.inject({
    method: 'POST',
    url: '/api/web/alerts?asOf=' + stamp,
    payload: { slug: sample.slug, size: 'S', email: 'alex@example.org' },
  });
  expect(response.statusCode).toBe(201);
  expect(response.json()).toMatchObject({ at: '2026-10-22T16:21:00.000Z', shops: null });
});

it('serves the saved document until the next nightly build replaces it', async () => {
  const read = async () =>
    (await api.inject('/api/web/search?q=worker+knit&shop=greenpoint&asOf=' + stamp)).json();
  const exportStock = vi.fn(async () => ({
    exportedAt: '2026-10-23T06:00:00Z',
    stock: { [sample.slug]: { greenpoint: { S: 0, M: 3 } } },
  }));
  const vendor = { stockExport: exportStock, shops: async () => readSeed().shops };
  expect((await read()).stock[sample.slug].greenpoint).toEqual({ S: 1, M: 0 });
  expect(await rebuildSearchWhenDue(database.db, vendor, new Date('2026-10-23T06:55:00Z'))).toBe(
    false,
  );
  expect(exportStock).not.toHaveBeenCalled();
  expect((await read()).stock[sample.slug].greenpoint).toEqual({ S: 1, M: 0 });
  expect(await rebuildSearchWhenDue(database.db, vendor, new Date('2026-10-23T07:10:00Z'))).toBe(
    true,
  );
  expect((await read()).stock[sample.slug].greenpoint).toEqual({ S: 0, M: 3 });
  expect(await rebuildSearchWhenDue(database.db, vendor, new Date('2026-10-23T18:15:00Z'))).toBe(
    false,
  );
  expect(exportStock).toHaveBeenCalledTimes(1);
});

it('keeps help and journal suggestions searchable without a live product match', async () => {
  const groups = await api.inject(
    '/api/web/search/groups?q=recogida&lang=es&shop=greenpoint&asOf=' + stamp,
  );
  expect(groups.statusCode).toBe(200);
  expect(groups.json().help).toContainEqual({ slug: 'pickup', title: 'Reserva y recogida' });
  for (const [lang, q, section, slug] of [
    ['es', 'recgoida', 'help', 'pickup'],
    ['en', 'Hanme Vik', 'events', 'records-at-the-bar-w-hanne-vik'],
    ['es', 'Hanme Vik', 'events', 'records-at-the-bar-w-hanne-vik'],
    ['en', 'mendign', 'journal', 'an-evening-of-mending'],
  ]) {
    const response = await api.inject(
      '/api/web/search/groups?' + new URLSearchParams({ lang, q, shop: 'greenpoint', asOf: stamp }),
    );
    expect(response.statusCode).toBe(200);
    expect(response.json()[section].map((item: { slug: string }) => item.slug)).toContain(slug);
  }
  const vote = await api.inject({
    method: 'POST',
    url: '/api/web/help/alterations/feedback?asOf=' + stamp,
    payload: { helpful: false },
  });
  expect(vote.statusCode).toBe(204);
  const bad = await api.inject({
    method: 'POST',
    url: '/api/web/help/alterations/feedback?asOf=' + stamp,
    payload: { helpful: 'false' },
  });
  expect(bad.json().error.fields).toHaveProperty('helpful');
});

it('guest lookup recovers after the attempt limit expires', async () => {
  const at = '2027-04-21T12:10';
  const made = await api.inject({
    method: 'POST',
    url: '/api/web/reservations?asOf=' + at,
    payload: {
      name: 'Ari',
      phone: '(347) 555-0104',
      locale: 'en',
      when: 'Later this week',
      items: [{ slug: alpaca, storeId: 'red-hook', size: 'S', qty: 1 }],
    },
  });
  expect(made.statusCode).toBe(201);
  const { ref, code } = made.json();
  const lookup = (r: string, c: string, t: string) =>
    api.inject('/api/web/reservations/' + r + '?asOf=' + t + '&code=' + c);
  const wrong = code === 'aaaaaa' ? 'bbbbbb' : 'aaaaaa';
  expect((await lookup(ref, wrong, at)).json().error.code).toBe('RESERVATION_WRONG_CODE');
  const missing = ref === 'ST-NONE' ? 'ST-ELSE' : 'ST-NONE';
  for (let i = 0; i < 3; i++)
    expect((await lookup(missing, wrong, at)).json().error.code).toBe('RESERVATION_NOT_FOUND');
  expect((await lookup(ref, wrong, at)).statusCode).toBe(429);
  expect((await lookup(ref, code, at)).statusCode).toBe(429);
  const after = '2027-04-21T12:25';
  expect((await lookup(ref, code, after)).statusCode).toBe(200);
  const cancelled = await api.inject({
    method: 'POST',
    url: '/api/web/reservations/' + ref + '/cancel?asOf=' + after,
    payload: { code },
  });
  expect(cancelled.json().items[0].cancelledAt).toBe('2027-04-21T16:25:00.000Z');
});

it('returns the requested export search page and rejects unsupported page sizes', async () => {
  const path = '/api/web/search?q=worker&shop=greenpoint&asOf=' + stamp;
  const response = await api.inject(path + '&page=2&pageSize=48');
  expect(response.json()).toMatchObject({
    page: 1,
    pageSize: 48,
    total: 1,
    products: [{ slug: sample.slug }],
  });
  expect(Object.keys(response.json().stock)).toEqual([sample.slug]);
  expect((await api.inject(path + '&page=1&pageSize=3')).json().error.fields).toHaveProperty(
    'pageSize',
  );
});
