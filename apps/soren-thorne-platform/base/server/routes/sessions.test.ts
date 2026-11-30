import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createApi } from '../app.ts';
import { openDatabase } from '../db/index.ts';
import { registerPlatformRoutes } from './platform.ts';
import { ShopSystemClient } from '../shop-system/client.ts';

const at = '2026-11-19T11:30';
const vendor = new ShopSystemClient();
let store: Awaited<ReturnType<typeof openDatabase>>;
beforeAll(async () => {
  store = await openDatabase('memory://', '');
});
afterAll(async () => {
  await store.close();
});
afterEach(() => {
  vi.unstubAllEnvs();
});

async function api(setting: string) {
  vi.stubEnv('ST_DEV_LOGIN', setting);
  const app = createApi(vendor);
  registerPlatformRoutes(app, store.db, vendor);
  await app.ready();
  return app;
}
describe('development sessions', () => {
  it('registers sign-in only when explicitly enabled, independently of production mode', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const app = await api('0');
    try {
      for (const area of ['web', 'desk', 'office']) {
        const url = '/api/' + area;
        expect(
          (
            await app.inject({
              method: 'POST',
              url: url + '/dev-login',
              payload: { email: 'nobody@example.org' },
            })
          ).statusCode,
        ).toBe(404);
        const session = await app.inject(url + '/session');
        expect(session.statusCode).toBe(area === 'web' ? 200 : 401);
        if (area === 'web') expect(session.json()).toBeNull();
        expect(session.headers['x-st-dev-login']).toBe('false');
      }
    } finally {
      await app.close();
    }
  });

  it('restores, expires and revokes an account session at the request clock', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const app = await api('1');
    try {
      const login = await app.inject({
        method: 'POST',
        url: '/api/web/dev-login?asOf=' + at,
        payload: { email: '  JUNE.CHEN@example.org  ' },
      });
      expect(login.statusCode).toBe(200);
      expect(login.json()).toMatchObject({ name: 'June Chen', locale: 'es', homeShop: 'red-hook' });
      const cookieHeader = String(login.headers['set-cookie']);
      expect(cookieHeader).toContain('Path=/api/web; HttpOnly; SameSite=Strict');
      const headers = { cookie: cookieHeader.split(';')[0] };
      const read = (time: string) => app.inject({ url: '/api/web/session?asOf=' + time, headers });
      expect((await read('2026-11-19T11:29')).json()).toBeNull();
      expect((await read(at)).json()).toEqual(login.json());
      expect((await read('2026-11-20T11:30')).json()).toBeNull();
      expect((await app.inject({ url: '/api/desk/session?asOf=' + at, headers })).statusCode).toBe(
        401,
      );
      const logout = await app.inject({
        method: 'POST',
        url: '/api/web/logout?asOf=' + at,
        headers,
      });
      expect(logout.statusCode).toBe(204);
      const signedOut = await read(at);
      expect(signedOut.statusCode).toBe(200);
      expect(signedOut.json()).toBeNull();
    } finally {
      await app.close();
    }
  });

  it('renews a counter shift for staff activity and expires after ten idle hours', async () => {
    const app = await api('1');
    try {
      const response = await app.inject({
        method: 'POST',
        url: '/api/desk/dev-login?asOf=2027-02-10T08:00',
        payload: { email: 'ruth@sorenandthorne.com' },
      });
      expect(response.statusCode).toBe(200);
      const cookie = String(response.headers['set-cookie']).split(';')[0];
      const visit = (stamp: string, background = false) =>
        app.inject({
          url: '/api/desk/session?asOf=' + stamp,
          headers: { cookie, ...(background ? { 'x-st-background': '1' } : {}) },
        });
      expect((await visit('2027-02-10T17:45')).statusCode).toBe(200);
      expect((await visit('2027-02-11T03:44', true)).statusCode).toBe(200);
      expect((await visit('2027-02-11T03:45', true)).statusCode).toBe(401);
    } finally {
      await app.close();
    }
  });

  it('keeps customer, office and shop identities separate', async () => {
    const app = await api('1');
    try {
      for (const [area, email] of [
        ['web', 'ines@sorenandthorne.com'],
        ['desk', 'kat@sorenandthorne.com'],
        ['office', 'jonas@sorenandthorne.com'],
      ]) {
        const login = await app.inject({
          method: 'POST',
          url: '/api/' + area + '/dev-login?asOf=' + at,
          payload: { email },
        });
        expect(login.statusCode).toBe(403);
      }
    } finally {
      await app.close();
    }
  });

  it('saves a product once for the signed-in customer and keeps other accounts separate', async () => {
    const app = await api('1');
    try {
      const account = async (email: string) => {
        const login = await app.inject({
          method: 'POST',
          url: '/api/web/dev-login?asOf=' + at,
          payload: { email },
        });
        return { cookie: String(login.headers['set-cookie']).split(';')[0] };
      };
      const owner = await account('isabel.moss@example.org');
      const other = await account('june.chen@example.org');
      const url = '/api/web/wishlist/breton-long-sleeve?asOf=' + at;
      for (const saved of [true, true, false]) {
        expect(
          (await app.inject({ method: 'PUT', url, payload: { saved }, headers: owner })).json(),
        ).toEqual({ saved });
        const read = '/api/web/wishlist?asOf=' + at;
        expect((await app.inject({ url: read, headers: owner })).json().slugs).toEqual(
          saved ? ['breton-long-sleeve'] : [],
        );
        expect((await app.inject({ url: read, headers: other })).json().slugs).toEqual([]);
      }
      expect((await app.inject({ method: 'PUT', url, payload: { saved: true } })).statusCode).toBe(
        401,
      );
    } finally {
      await app.close();
    }
  });
});
