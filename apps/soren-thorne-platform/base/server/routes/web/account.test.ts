import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Reservation } from '@st/shared/types';
import { readSeed } from '../../../shop-system/seed.ts';
import { openDatabase } from '../../db/index.ts';
import { createApi } from '../../app.ts';
import { ShopSystemClient } from '../../shop-system/client.ts';
import { registerSessions } from '../sessions.ts';
import { registerAccount } from './account.ts';

const at = '2027-01-20T12:00';
const owner = 'june.chen@example.org';
const mobile = '+1 (347) 555-0138';
const reference = 'ST-A11A';
const seed = readSeed();
const pieces = [
  { id: 'line-1', slug: 'breton-long-sleeve', storeId: 'fort-greene', size: 'S', qty: 1 },
  { id: 'line-2', slug: 'breton-long-sleeve', storeId: 'red-hook', size: 'M', qty: 1 },
].map((item) => ({
  ...item,
  preparedAt: null,
  collectedAt: null,
  releasedAt: null,
  cancelledAt: null,
}));
const reservation: Reservation = {
  ref: reference,
  code: 'g8q0fh',
  name: 'June Chen',
  phone: mobile,
  email: owner,
  locale: 'es',
  when: 'Later this week',
  createdAt: '2027-01-20T16:00:00Z',
  items: pieces,
};
const purchase = {
  id: 'receipt-1',
  at: '2026-12-19T18:00:00Z',
  phone: mobile,
  shopId: 'greenpoint',
  items: [{ slug: 'breton-long-sleeve', size: 'S', qty: 2, price: 70 }],
};
const alert = {
  id: 'alert-1',
  at: '2027-01-17T17:00:00Z',
  slug: 'breton-long-sleeve',
  size: 'S',
  email: owner,
  shops: null,
};

let store: Awaited<ReturnType<typeof openDatabase>>;
beforeAll(async () => {
  store = await openDatabase('memory://', '');
});
afterAll(async () => {
  await store.close();
});
afterEach(() => vi.unstubAllEnvs());

async function api(dev = false) {
  vi.stubEnv('ST_DEV_LOGIN', dev ? '1' : '0');
  vi.stubEnv('ST_WEB_ORIGIN', 'http://localhost:5173');
  const app = createApi(new ShopSystemClient());
  const sent: { to: string; subject: string; body: string }[] = [];
  let current = reservation;
  const vendor = {
    reviseAlert: vi.fn(async (_id: string, _email: string, size: string | null) => ({
      alert: size ? { ...alert, size } : null,
    })),
    alerts: vi.fn(async (email: string | undefined) => (email === owner ? [alert] : [])),
    purchases: vi.fn(async (phone: string) => (phone === mobile ? [purchase] : [])),
    reservations: async () => [
      current,
      { ...reservation, ref: 'ST-B22B', email: 'other@example.com' },
    ],
    shops: async () => seed.shops,
    cancelReservation: vi.fn(async (_ref: string, time: Date) => {
      current = {
        ...current,
        items: current.items.map((item) => ({ ...item, cancelledAt: time.toISOString() })),
      };
      return current;
    }),
  };
  registerSessions(app, store.db);
  registerAccount(app, store.db, vendor, async (message) => {
    sent.push(message);
  });
  await app.ready();
  const account = async (email: string) => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/web/dev-login?asOf=' + at,
      payload: { email },
    });
    expect(response.statusCode).toBe(200);
    return { cookie: String(response.headers['set-cookie']).split(';')[0] };
  };
  return { app, account, sent, vendor };
}

describe('customer account', () => {
  it('sends a localized, expiring, single-use sign-in link without enabling development sign-in', async () => {
    const { app, sent } = await api();
    try {
      const requestLink = (email: string) =>
        app.inject({
          method: 'POST',
          url: '/api/web/account/sign-in?asOf=' + at,
          headers: { origin: 'http://unrelated.example.com' },
          payload: { email },
        });
      expect((await requestLink('nobody@example.net')).statusCode).toBe(202);
      expect(sent).toHaveLength(0);
      expect((await requestLink(owner.toUpperCase())).statusCode).toBe(202);
      expect(sent).toHaveLength(1);
      expect(sent[0]).toMatchObject({ to: owner, subject: 'Inicia sesión en Søren & Thorne' });
      const link = new URL(sent[0].body.split('\n').at(-1)!);
      expect(link.origin).toBe('http://localhost:5173');
      expect(link.pathname).toBe('/account/sign-in');
      const token = new URLSearchParams(link.hash.slice(1)).get('token');
      const redeem = (time: string) =>
        app.inject({
          method: 'POST',
          url: '/api/web/account/sign-in/redeem?asOf=' + time,
          payload: { token },
        });
      const expired = await redeem('2027-01-20T12:20');
      expect(expired.statusCode).toBe(403);
      expect(expired.json().error.code).toBe('LINK_EXPIRED');
      const concurrent = await Promise.all([redeem(at), redeem(at)]);
      expect(concurrent.map((response) => response.statusCode).sort()).toEqual([200, 403]);
      expect(concurrent.find((response) => response.statusCode === 403)!.json().error.code).toBe(
        'LINK_USED',
      );
      const redeemed = concurrent.find((response) => response.statusCode === 200)!;
      const cookie = String(redeemed.headers['set-cookie']).split(';')[0];
      expect(
        (await app.inject({ url: '/api/web/session?asOf=' + at, headers: { cookie } })).json()
          .email,
      ).toBe(owner);
      expect(
        (
          await app.inject({
            method: 'POST',
            url: '/api/web/dev-login?asOf=' + at,
            payload: { email: owner },
          })
        ).statusCode,
      ).toBe(404);
    } finally {
      await app.close();
    }
  });

  it('limits sign-in mail requests for known and unknown addresses alike', async () => {
    const { app } = await api();
    try {
      const send = (stamp: string) =>
        app.inject({
          method: 'POST',
          url: '/api/web/account/sign-in?asOf=' + stamp,
          payload: { email: 'unregistered@example.net' },
        });
      for (let i = 0; i < 5; i++) expect((await send(at)).statusCode).toBe(202);
      const rejected = await send(at);
      expect(rejected.statusCode).toBe(429);
      expect(rejected.json().error.code).toBe('RATE_LIMITED');
      expect((await send('2027-01-20T12:15')).statusCode).toBe(202);
    } finally {
      await app.close();
    }
  });

  it('limits account history and cancellation to the signed-in customer', async () => {
    const { app, account, vendor } = await api(true);
    try {
      const headers = await account(owner);
      const other = await account('clara.mendes@example.com');
      const path = (section: string) => '/api/web/account/' + section + '?asOf=' + at;
      expect((await app.inject(path('reservations'))).statusCode).toBe(401);
      const history = await app.inject({ url: path('reservations'), headers });
      expect(history.json()).toHaveLength(1);
      expect(history.json()[0]).not.toHaveProperty('code');
      expect(
        (await app.inject({ url: path('reservations/' + reference), headers: other })).statusCode,
      ).toBe(404);
      expect((await app.inject({ url: path('purchases'), headers })).json()).toEqual([purchase]);
      expect((await app.inject({ url: path('alerts'), headers })).json()).toEqual([alert]);
      expect((await app.inject({ url: path('alerts'), headers: other })).json()).toEqual([]);
      const paged = (
        await app.inject({ url: path('reservations') + '&page=1&q=' + reference, headers })
      ).json();
      expect(paged).toMatchObject({
        total: 1,
        unfilteredTotal: 1,
        pageSize: 25,
        rows: [{ ref: reference }],
      });
      const filtered = (
        await app.inject({ url: path('purchases') + '&page=1&from=2027-01-01', headers })
      ).json();
      expect(filtered).toMatchObject({ total: 0, unfilteredTotal: 1, rows: [] });
      const otherEdit = await app.inject({
        method: 'PATCH',
        url: path('alerts/alert-1'),
        headers: other,
        payload: { size: 'M' },
      });
      expect(otherEdit.statusCode).toBe(404);
      const edited = await app.inject({
        method: 'PATCH',
        url: path('alerts/alert-1'),
        headers,
        payload: { size: 'M' },
      });
      expect(edited.json()).toMatchObject({ id: 'alert-1', size: 'M' });
      const cancel = (who: typeof headers) =>
        app.inject({
          method: 'POST',
          url: path('reservations/' + reference + '/cancel'),
          headers: who,
        });
      expect((await cancel(other)).statusCode).toBe(404);
      const updated = await cancel(headers);
      expect(updated.statusCode).toBe(200);
      expect(
        updated.json().items.every((item: { cancelledAt: string | null }) => item.cancelledAt),
      ).toBe(true);
      expect((await cancel(headers)).statusCode).toBe(200);
      expect(vendor.cancelReservation).toHaveBeenCalledTimes(1);
    } finally {
      await app.close();
    }
  });

  it('persists profile preferences and an optional wishlist size', async () => {
    const { app, account } = await api(true);
    try {
      const headers = await account(owner);
      const profile = '/api/web/account/profile?asOf=' + at;
      const changes = {
        name: 'June Chen',
        phone: mobile,
        locale: 'en',
        savedSizes: ['S', 'S', '38'],
        newsletter: true,
      };
      expect(
        (
          await app.inject({
            method: 'PATCH',
            url: profile,
            headers,
            payload: { ...changes, phone: 'invalid' },
          })
        ).statusCode,
      ).toBe(400);
      expect(
        (
          await app.inject({
            method: 'PATCH',
            url: profile,
            headers,
            payload: changes,
          })
        ).statusCode,
      ).toBe(200);
      expect((await app.inject({ url: profile, headers })).json()).toMatchObject({
        ...changes,
        savedSizes: ['S', '38'],
      });
      expect(
        (
          await app.inject({
            method: 'PATCH',
            url: profile,
            headers,
            payload: { ...changes, newsletter: false },
          })
        ).statusCode,
      ).toBe(200);
      expect((await app.inject({ url: profile, headers })).json().newsletter).toBe(false);

      const slug = 'breton-long-sleeve';
      const update = (saved: boolean, size?: string | null) =>
        app.inject({
          method: 'PUT',
          url: '/api/web/wishlist/' + slug + '?asOf=' + at,
          payload: { saved, size },
          headers,
        });
      expect((await update(true, 'S')).statusCode).toBe(200);
      expect((await update(true, 'oversize')).statusCode).toBe(400);
      expect((await update(true)).statusCode).toBe(200);
      const getSize = async () => {
        const list = await app.inject({ url: '/api/web/wishlist?asOf=' + at, headers });
        return list.json().items.find((piece: { slug: string }) => piece.slug === slug)?.size;
      };
      expect(await getSize()).toBe('S');
      expect((await update(true, null)).statusCode).toBe(200);
      expect(await getSize()).toBeNull();
      expect((await update(false)).statusCode).toBe(200);
      expect(await getSize()).toBeUndefined();
    } finally {
      await app.close();
    }
  });
});
