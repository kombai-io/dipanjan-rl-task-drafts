import { testProvider } from '../../tests/provider.ts';
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest';
import { createApi } from '../../app.ts';
import { openDatabase } from '../../db/index.ts';
import { registerPlatformRoutes } from '../platform.ts';
import { messagesFor } from '../../notifications/index.ts';
import { ShopSystemClient } from '../../shop-system/client.ts';
import records from '../../../shop-system/seed/shops.json';
import type { Reservation, ReservationItem, Store } from '@st/shared/types';

const time = '2026-02-06T14:40';
const staffEmail = 'maya@sorenandthorne.com';
const shops = records as unknown as Store[];
let database: Awaited<ReturnType<typeof openDatabase>>;

beforeAll(async () => {
  database = await openDatabase('memory://', '');
});
afterAll(async () => {
  await database?.close();
});
afterEach(() => vi.unstubAllEnvs());

function line(id: string, shop: string, collectedAt: string | null): ReservationItem {
  return {
    id,
    storeId: shop,
    collectedAt,
    slug: 'cotton-shirt',
    size: 'M',
    qty: 1,
    preparedAt: null,
    releasedAt: null,
    cancelledAt: null,
  };
}

function reservation(ref: string, items: ReservationItem[]): Reservation {
  return {
    ref,
    items,
    code: 'abcd23',
    name: 'Ada Hale',
    phone: '7185550144',
    locale: 'en',
    when: 'Later this week',
    createdAt: '2026-02-04T17:15:00-05:00',
  };
}

it('a signed-in counter can read completed collections', async () => {
  vi.stubEnv('ST_DEV_LOGIN', '1');
  const vendor = new ShopSystemClient();
  const partial = reservation('ST-ABCD', [
    line('open-today', 'red-hook', null),
    line('collected-earlier', 'red-hook', '2026-02-06T12:05:00-05:00'),
  ]);
  const full = reservation('ST-EFGH', [
    line('collected-afternoon', 'red-hook', '2026-02-06T13:10:00-05:00'),
    line('collected-yesterday', 'red-hook', '2026-02-06T03:00:00Z'),
  ]);
  const queue = vi.spyOn(vendor, 'queue').mockResolvedValue([partial]);
  vi.spyOn(vendor, 'reservations').mockResolvedValue([partial, full]);
  vi.spyOn(vendor, 'shops').mockResolvedValue(shops);
  const app = createApi(vendor);
  registerPlatformRoutes(app, database.db, vendor);

  try {
    const url = (route: string) => '/api/desk/' + route + '?asOf=' + time;
    for (const route of ['session', 'queue', 'today']) {
      expect((await app.inject(url(route))).statusCode).toBe(401);
    }
    expect(queue).not.toHaveBeenCalled();
    const dev = await app.inject({
      method: 'POST',
      url: url('dev-login'),
      payload: { email: staffEmail },
    });
    expect(dev.statusCode).toBe(200);
    expect(dev.json()).toMatchObject({ email: staffEmail, shopId: 'red-hook' });
    const cookie = String(dev.headers['set-cookie']).split(';')[0];
    expect(dev.headers['set-cookie']).toContain('Path=/api/desk; HttpOnly; SameSite=Strict');
    const get = (route: string) => app.inject({ url: url(route), headers: { cookie } });

    expect((await get('session')).json()).toMatchObject({
      email: staffEmail,
      shopId: 'red-hook',
    });
    expect((await get('queue')).json()).toEqual([partial]);
    expect(queue.mock.calls[0][0].toISOString()).toBe('2026-02-06T19:40:00.000Z');
    const paged = await app.inject({ url: url('queue') + '&page=2&limit=25', headers: { cookie } });
    expect(paged.json()).toEqual({ rows: [], total: 1 });
    const invalidPage = await app.inject({ url: url('queue') + '&page=0', headers: { cookie } });
    expect(invalidPage.statusCode).toBe(400);
    const today = (await get('today')).json();
    expect(today).toMatchObject({
      asOf: '2026-02-06T19:40:00.000Z',
      counter: {
        place: 'Red Hook, Brooklyn',
        today: { from: '2026-02-06T16:00:00.000Z', to: '2026-02-07T00:00:00.000Z' },
      },
      holdEnds: { [partial.ref]: '2026-02-07T18:00:00.000Z' },
    });
    expect(today.collections).toEqual([
      { ref: partial.ref, name: partial.name, items: [partial.items[1]] },
      { ref: full.ref, name: full.name, items: [full.items[0]] },
    ]);

    expect(
      (await app.inject({ method: 'POST', url: url('logout'), headers: { cookie } })).statusCode,
    ).toBe(204);
    expect((await get('queue')).statusCode).toBe(401);
  } finally {
    await app.close();
  }
});

it('does not register the staff development endpoint when disabled', async () => {
  vi.stubEnv('ST_DEV_LOGIN', '0');
  const vendor = new ShopSystemClient();
  const app = createApi(vendor);
  registerPlatformRoutes(app, database.db, vendor);

  try {
    const session = await app.inject('/api/desk/session?asOf=' + time);
    expect(session.statusCode).toBe(401);
    expect(session.headers['x-st-dev-login']).toBe('false');
    expect(
      (
        await app.inject({
          method: 'POST',
          url: '/api/desk/dev-login?asOf=' + time,
          payload: { email: staffEmail },
        })
      ).statusCode,
    ).toBe(404);
  } finally {
    await app.close();
  }
});

it('stores notes with their authors and checks ownership', async () => {
  vi.stubEnv('ST_DEV_LOGIN', '1');
  const vendor = new ShopSystemClient();
  const held = reservation('ST-WXYZ', [line('open-line', 'red-hook', null)]);
  vi.spyOn(vendor, 'reservations').mockResolvedValue([held]);
  vi.spyOn(vendor, 'shops').mockResolvedValue(shops);
  const app = createApi(vendor);
  registerPlatformRoutes(app, database.db, vendor);
  const url = (route: string) => '/api/desk/' + route + '?asOf=' + time;
  async function cookieFor(email: string) {
    const login = await app.inject({ method: 'POST', url: url('dev-login'), payload: { email } });
    expect(login.statusCode).toBe(200);
    return String(login.headers['set-cookie']).split(';')[0];
  }
  try {
    const writer = await cookieFor('edda@sorenandthorne.com');
    const manager = await cookieFor(staffEmail);
    const path = 'reservations/' + held.ref;
    const body = { body: 'Pin the note to the tag.' };
    const added = await app.inject({
      method: 'POST',
      url: url(path + '/notes'),
      headers: { cookie: writer },
      payload: body,
    });
    expect(added.statusCode).toBe(201);
    expect(added.json()).toMatchObject({ ...body, author: 'Edda Wilson', editedAt: null });
    const route = path + '/notes/' + added.json().id;
    const edit = async (cookie: string) =>
      app.inject({
        method: 'PATCH',
        url: url(route),
        headers: { cookie },
        payload: { body: 'Tag the bag.', version: 1 },
      });
    expect((await edit(manager)).statusCode).toBe(403);
    const edited = await edit(writer);
    expect(edited.statusCode).toBe(200);
    expect(edited.json()).toMatchObject({
      body: 'Tag the bag.',
      editedAt: '2026-02-06T19:40:00.000Z',
    });
    const activity = await app.inject({
      url: url(path + '/activity'),
      headers: { cookie: manager },
    });
    expect((await edit(writer)).statusCode).toBe(409);
    expect(activity.json()).toMatchObject({
      total: 2,
      entries: [
        { action: 'note.edited', name: 'Edda Wilson' },
        { action: 'note.added', name: 'Edda Wilson' },
      ],
    });
  } finally {
    await app.close();
  }
});

it('resends the ready text when a reservation was prepared early', async () => {
  vi.stubEnv('ST_DEV_LOGIN', '1');
  const provider = testProvider();
  const at = '2026-02-06T19:40:00.000Z';
  const early = {
    ...reservation('ST-ENTR', [{ ...line('early-line', 'red-hook', null), preparedAt: at }]),
    createdAt: at,
  };
  const template = messagesFor(early).find((message) => message.name === 'Ready to collect')!;
  expect(template.sendAt.toISOString() > at).toBe(true);
  const vendor = new ShopSystemClient();
  vi.spyOn(vendor, 'reservations').mockResolvedValue([early]);
  const app = createApi(vendor);
  registerPlatformRoutes(app, database.db, vendor);
  const url = (route: string) => '/api/desk/' + route + '?asOf=' + time;
  try {
    const login = await app.inject({
      method: 'POST',
      url: url('dev-login'),
      payload: { email: staffEmail },
    });
    const cookie = String(login.headers['set-cookie']).split(';')[0];
    const path = 'reservations/' + early.ref;
    const resend = await app.inject({
      method: 'POST',
      url: url(path + '/resend-ready'),
      headers: { cookie },
    });
    expect(resend.statusCode).toBe(200);
    expect(resend.json()).toMatchObject({ status: 'sent' });
    const { message } = provider.store.report(resend.json().id, new Date(at));
    expect(message).toMatchObject({
      clientId: resend.json().id,
      kind: 'text',
      recipient: early.phone,
      body: template.body,
      at,
    });
    const activity = await app.inject({ url: url(path + '/activity'), headers: { cookie } });
    expect(activity.json()).toMatchObject({
      entries: [{ action: 'ready-text.resent', actor: staffEmail }],
    });
  } finally {
    await app.close();
    await provider.close();
  }
});
