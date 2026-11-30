import { afterEach, beforeEach, expect, it } from 'vitest';
import { createSandbox } from './app.ts';
import { defaultShopSystemApiKey, shopSystemApiHeader } from '@st/shared/contracts/vendor';
import type { InjectOptions } from 'fastify';
import { readSeed } from './seed.ts';
function vendorRequest(app: ReturnType<typeof createSandbox>, input: string | InjectOptions) {
  const options = typeof input === 'string' ? { url: input } : input;
  return app.inject({
    ...options,
    headers: { ...options.headers, [shopSystemApiHeader]: defaultShopSystemApiKey },
  });
}

let app: ReturnType<typeof createSandbox>;
const stamp = '2025-07-11T11:45';
const item = { slug: 'cotton-knit', size: 'M', storeId: 'red-hook', qty: 1 };
const body = {
  at: stamp,
  locale: 'en',
  name: 'Lou Evans',
  phone: '555-0102',
  when: 'Later this week',
  items: [item],
};
beforeEach(() => {
  const seed = readSeed();
  seed.exported = {
    exportedAt: '2025-07-10T05:00:00Z',
    stock: { 'cotton-knit': { 'red-hook': { M: 1 } } },
  };
  seed.reservations = [];
  seed.movements = [];
  app = createSandbox(seed);
});
afterEach(() => app.close());
it('holds the last piece once, even when two requests arrive together', async () => {
  const submit = () => vendorRequest(app, { method: 'POST', url: '/reservations', payload: body });
  const responses = await Promise.all([submit(), submit()]);
  expect(responses.map((r) => r.statusCode).sort()).toEqual([201, 409]);
  const created = responses.find((r) => r.statusCode === 201)!.json();
  const path = '/reservations/' + created.ref;
  const q = '?code=' + created.code + '&asOf=';
  expect((await vendorRequest(app, path + q + '2025-07-11T11:44')).statusCode).toBe(404);
  expect((await vendorRequest(app, path + '?code=wrong')).statusCode).toBe(404);
  const line = (await vendorRequest(app, path + q + stamp)).json().items[0];
  const mark = (action: string, at: string) =>
    vendorRequest(app, {
      method: 'POST',
      url: path + '/lines/' + line.id + '/' + action,
      payload: { at },
    });
  expect((await mark('prepared', '2025-07-11T12:30')).statusCode).toBe(200);
  expect((await vendorRequest(app, path + q + stamp)).json().items[0].preparedAt).toBeNull();
  expect((await mark('released', '2025-07-11T13:30')).statusCode).toBe(200);
  expect((await mark('released', '2025-07-11T13:31')).statusCode).toBe(200);
  expect(
    (await vendorRequest(app, '/stock?asOf=2025-07-11T12:45')).json().stock['cotton-knit'][
      'red-hook'
    ].M,
  ).toBe(0);
  expect(
    (await vendorRequest(app, '/stock?asOf=2025-07-11T14:00')).json().stock['cotton-knit'][
      'red-hook'
    ].M,
  ).toBe(1);
});
it('rejects a whole invalid basket without reducing inventory', async () => {
  const response = await vendorRequest(app, {
    method: 'POST',
    url: '/reservations',
    payload: { ...body, items: [item, { ...item, storeId: 'williamsburg' }] },
  });
  expect(response.statusCode).toBe(400);
  expect(
    (await vendorRequest(app, '/stock?asOf=' + stamp)).json().stock['cotton-knit']['red-hook'].M,
  ).toBe(1);
});
it('dates alerts using the requested instant and preserves scopes', async () => {
  const response = await vendorRequest(app, {
    method: 'POST',
    url: '/alerts',
    payload: { at: stamp, slug: item.slug, size: 'M', email: 'lou@example.net' },
  });
  expect(response.statusCode).toBe(201);
  expect(response.json()).toMatchObject({ at: '2025-07-11T15:45:00.000Z', shops: null });
  expect(
    (await vendorRequest(app, '/alerts?email=lou@example.net&asOf=2025-07-11T11:40')).json(),
  ).toEqual([]);
});

it('replaces a later vendor release when the customer collects early and preserves recorded counter entries', async () => {
  const seed = readSeed();
  const createdAt = '2027-06-15T15:37:00.000Z';
  const release = '2027-06-18T17:23:00.000Z';
  const slug = item.slug,
    ref = 'ST-LINA',
    code = 'acdqpk';
  seed.exported = {
    exportedAt: '2027-06-15T13:04:00.000Z',
    stock: { [slug]: { 'red-hook': { M: 1 } } },
  };
  seed.movements = [
    { slug, shop: 'red-hook', size: 'M', ref, type: 'hold', qty: -1, at: createdAt },
    { slug, shop: 'red-hook', size: 'M', ref, type: 'release', qty: 1, at: release },
  ];
  seed.reservations = [
    {
      ...body,
      ref,
      code,
      createdAt,
      locale: 'en',
      items: [
        {
          ...item,
          id: 'line-1',
          preparedAt: '2027-06-15T19:08:00.000Z',
          releasedAt: release,
          collectedAt: null,
          cancelledAt: null,
        },
      ],
    },
  ];
  const counter = createSandbox(seed);
  try {
    const path = '/reservations/' + ref;
    const at = '2027-06-15T18:03:00.000Z';
    const collect = await vendorRequest(counter, {
      method: 'POST',
      url: path + '/collected',
      payload: { at },
    });
    expect(collect.statusCode).toBe(200);
    expect(collect.json().items[0]).toMatchObject({ collectedAt: at, releasedAt: null });
    const earlier = await vendorRequest(counter, {
      method: 'POST',
      url: path + '/cancel',
      payload: { at: createdAt },
    });
    expect(earlier.statusCode).toBe(409);
    expect(
      (await vendorRequest(counter, '/stock?asOf=' + release)).json().stock[slug]['red-hook'].M,
    ).toBe(0);
    expect(
      (await vendorRequest(counter, path + '?code=' + code + '&asOf=' + createdAt)).json().items[0]
        .collectedAt,
    ).toBeNull();
  } finally {
    await counter.close();
  }
});

it('accepts item choices and changes only the named open lines', async () => {
  const seed = readSeed();
  seed.exported = {
    exportedAt: '2025-07-10T05:00:00Z',
    stock: { [item.slug]: { 'red-hook': { M: 4 } } },
  };
  seed.movements = [];
  seed.reservations = [];
  const counter = createSandbox(seed);
  try {
    const created = await vendorRequest(counter, {
      method: 'POST',
      url: '/reservations',
      payload: { ...body, items: [item, { ...item, when: 'Tomorrow' }, item] },
    });
    const { ref, code } = created.json();
    const path = '/reservations/' + ref;
    const at = '2025-07-11T17:10:00.000Z';
    const read = async (asOf: string) =>
      (await vendorRequest(counter, path + '?code=' + code + '&asOf=' + asOf)).json();
    const [first, second, third] = (await read(stamp)).items;
    expect(second.when).toBe('Tomorrow');
    const write = (suffix: string, extra = {}) =>
      vendorRequest(counter, { method: 'POST', url: path + suffix, payload: { at, ...extra } });
    expect((await write('/lines/' + first.id + '/prepared')).statusCode).toBe(200);
    expect(
      (await write('/when', { when: 'Friday', lineIds: [second.id] })).json().items[1],
    ).toMatchObject({ when: 'Friday', whenChangedAt: at });
    expect((await read(stamp)).items[1]).toMatchObject({ when: 'Tomorrow' });
    expect((await read(at)).whenChangedAt).toBeUndefined();
    expect((await write('/cancel', { lineIds: [first.id, third.id] })).statusCode).toBe(409);
    expect((await write('/cancel', { lineIds: [third.id] })).statusCode).toBe(200);
    expect((await write('/when', { when: 'Sunday', lineIds: [third.id] })).statusCode).toBe(409);
    expect((await write('/when', { when: 'Sunday' })).statusCode).toBe(409);
    expect((await write('/when', { when: 'Sunday', lineIds: ['unknown'] })).statusCode).toBe(404);
  } finally {
    await counter.close();
  }
});
