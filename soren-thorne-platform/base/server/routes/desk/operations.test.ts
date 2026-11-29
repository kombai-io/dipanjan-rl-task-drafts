import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest';
import { and, eq } from 'drizzle-orm';
import { createSandbox } from '../../../shop-system/app.ts';
import { readSeed } from '../../../shop-system/seed.ts';
import { blankRetail } from '../../../shop-system/retail.ts';
import { createApi } from '../../app.ts';
import { openDatabase } from '../../db/index.ts';
import { auditLog } from '../../db/schema.ts';
import { ShopSystemClient } from '../../shop-system/client.ts';
import { registerPlatformRoutes } from '../platform.ts';

const time = '2027-02-19T12:30';
const written = '2027-02-19T17:30:00.000Z';
const shopKey = 'desk-vendor-integration';
const slug = 'counter-jersey';
let database: Awaited<ReturnType<typeof openDatabase>>;
beforeAll(async () => {
  database = await openDatabase('memory://', '');
});
afterAll(async () => {
  await database?.close();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function fixture() {
  vi.stubEnv('ST_DEV_LOGIN', '1');
  const source = readSeed();
  source.exported = {
    exportedAt: '2027-02-17T05:15:00.000Z',
    stock: {
      [slug]: {
        'red-hook': { M: 4, L: 8 },
        'fort-greene': { M: 2, L: 7 },
        greenpoint: { M: 1, L: 2 },
      },
    },
  };
  source.movements = [];
  source.reservations = [];
  source.details = [];
  source.purchases = [
    {
      id: 'P-INSPECT',
      phone: '7185550134',
      at: '2027-02-18T18:10:00.000Z',
      shopId: 'red-hook',
      items: [{ slug, size: 'M', qty: 1, price: 410 }],
    },
  ];
  source.retail = blankRetail();
  source.retail.deliveries.push({
    id: 'D-red-hook',
    brand: 'Rook',
    po: 'PO-red-hook',
    shopId: 'red-hook',
    expectedAt: '2027-02-19',
    recordedAt: '2027-02-18T14:20:00.000Z',
    receivedAt: null,
    receivedVia: null,
    lines: [{ id: 'd-line', slug, size: 'M', expected: 5, received: 0, damaged: 0, note: '' }],
  });
  const sandbox = createSandbox(source, undefined, { apiKey: shopKey });
  vi.stubGlobal('fetch', async (input: URL, init: RequestInit) => {
    expect(input.host).toBe('shop-system.test');
    const response = await sandbox.inject({
      url: input.pathname + input.search,
      method: init.method === 'POST' ? 'POST' : 'GET',
      headers: Object.fromEntries(new Headers(init.headers)),
      ...(init.body ? { payload: String(init.body) } : {}),
    });
    return new Response(response.body, {
      status: response.statusCode,
      headers: Object.fromEntries(
        Object.entries(response.headers).flatMap(([name, value]) =>
          typeof value === 'string' ? [[name, value]] : [],
        ),
      ),
    });
  });
  const vendor = new ShopSystemClient('http://shop-system.test', shopKey);
  const app = createApi(vendor);
  registerPlatformRoutes(app, database.db, vendor);
  const url = (path: string) =>
    '/api/desk' + path + (path.includes('?') ? '&' : '?') + 'asOf=' + time;
  const get = (path: string, cookie: string) => app.inject({ url: url(path), headers: { cookie } });
  const post = (path: string, cookie: string, payload: object) =>
    app.inject({ url: url(path), method: 'POST', headers: { cookie }, payload });
  async function signIn(email: string) {
    const response = await post('/dev-login', '', { email });
    expect(response.statusCode).toBe(200);
    return String(response.headers['set-cookie']).split(';')[0];
  }
  async function close() {
    await app.close();
    await sandbox.close();
  }
  return { get, post, signIn, close, vendor };
}

it('receives a delivery once, authorises the variance and logs one change', async () => {
  const f = fixture();
  try {
    const staff = await f.signIn('edda@sorenandthorne.com');
    const manager = await f.signIn('maya@sorenandthorne.com');
    const body = {
      key: 'receive-once',
      lines: [{ lineId: 'd-line', received: 1, damaged: 0, note: 'Packing list short.' }],
    };
    expect((await f.post('/deliveries/D-red-hook/receive', staff, body)).statusCode).toBe(403);
    const committed = await f.post('/deliveries/D-red-hook/receive', manager, body);
    expect(committed.statusCode).toBe(201);
    expect(committed.json()).toMatchObject({
      shopId: 'red-hook',
      receivedAt: written,
      lines: [{ received: 1 }],
    });
    expect((await f.post('/deliveries/D-red-hook/receive', manager, body)).json()).toEqual(
      committed.json(),
    );
    const stock = await f.vendor.stock(new Date(written), slug);
    expect(stock.stock[slug]['red-hook'].M).toBe(5);
    const changes = await database.db
      .select()
      .from(auditLog)
      .where(and(eq(auditLog.entity, 'delivery'), eq(auditLog.entityId, 'D-red-hook')));
    expect(changes).toHaveLength(1);
    expect(changes[0].actor).toBe('maya@sorenandthorne.com');
  } finally {
    await f.close();
  }
});

it("takes a return against another shop's receipt and issues credit", async () => {
  const f = fixture();
  try {
    const staff = await f.signIn('oona@sorenandthorne.com');
    const manager = await f.signIn('jonas@sorenandthorne.com');
    const receipt = await f.get('/returns/receipts/P-INSPECT', staff);
    expect(receipt.statusCode).toBe(200);
    expect(receipt.json().purchase).toMatchObject({
      shopId: 'red-hook',
      payments: [{ method: 'card', amountCents: 41000 }],
    });
    const body = {
      key: 'return-once',
      purchaseId: 'P-INSPECT',
      lines: [{ lineId: 'P-INSPECT-1', qty: 1, condition: 'as-new', reason: 'Fit' }],
      outcome: { kind: 'credit' },
    };
    expect((await f.post('/returns', staff, body)).statusCode).toBe(403);
    const committed = await f.post('/returns', manager, body);
    expect(committed.statusCode).toBe(201);
    expect(committed.json()).toMatchObject({
      shopId: 'fort-greene',
      outcome: { kind: 'credit' },
      amountCents: 41000,
      creditCard: expect.any(String),
    });
    expect((await f.get('/returns/' + committed.json().id, staff)).statusCode).toBe(404);
    const posted = await f.get('/returns/' + committed.json().id, manager);
    expect(posted.json()).toEqual(committed.json());
    const stock = await f.vendor.stock(new Date(written), slug);
    expect(stock.stock[slug]['fort-greene'].M).toBe(3);
    expect(stock.stock[slug]['red-hook'].M).toBe(4);
    const card = await f.vendor.giftCard(committed.json().creditCard, new Date(written));
    expect(card).toMatchObject({ issuedShop: 'fort-greene', balanceCents: 41000 });
  } finally {
    await f.close();
  }
});

it("filters the shop's issues by due date and lists the next events there", async () => {
  const f = fixture();
  try {
    const cookie = await f.signIn('maya@sorenandthorne.com');
    const handover = (await f.get('/issues/handover', cookie)).json();
    const overdue = (await f.get('/issues?due=overdue&limit=50', cookie)).json();
    expect(overdue.total).toBe(handover.overdue);
    for (const row of overdue.rows) {
      expect(row.status).toBe('open');
      expect(row.dueOn < handover.today).toBe(true);
    }
    const today = (await f.get('/issues?due=today&limit=50', cookie)).json();
    expect(today.total).toBe(handover.due);

    const next = await f.get('/events/next', cookie);
    expect(next.statusCode).toBe(200);
    const events: { date: string; time: string }[] = next.json();
    expect(events.length).toBeLessThanOrEqual(3);
    expect(events.every((event) => event.date > handover.today)).toBe(true);
    expect(events.map((event) => event.date)).toEqual(events.map((event) => event.date).sort());
  } finally {
    await f.close();
  }
});
