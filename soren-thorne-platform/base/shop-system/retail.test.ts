import { afterEach, describe, expect, it } from 'vitest';
import type { InjectOptions } from 'fastify';
import { shopSystemApiHeader } from '@st/shared/contracts/vendor';
import { createSandbox } from './app.ts';
import { readSeed } from './seed.ts';
import { blankRetail } from './retail.ts';

const key = 'sandbox-contract-test';
const when = '2027-02-05T17:00:00.000Z';
const later = '2027-02-05T17:04:00.000Z';
const before = '2027-02-03T19:00:00.000Z';
const shop = 'red-hook';
const foreign = 'greenpoint';
const slug = 'counter-blouse';
let app: ReturnType<typeof createSandbox> | undefined;
afterEach(async () => {
  await app?.close();
  app = undefined;
});

function fixture(maxPerMinute = 100) {
  const seed = readSeed();
  seed.exported = {
    exportedAt: '2027-02-01T06:00:00.000Z',
    stock: { [slug]: { [shop]: { M: 8, L: 4 }, [foreign]: { M: 1, L: 6 } } },
  };
  seed.movements = [];
  seed.reservations = [];
  seed.alerts = [];
  seed.retail = blankRetail();
  seed.details = [];
  seed.purchases = [
    {
      id: 'P-RCPT',
      at: before,
      phone: '7185550142',
      shopId: shop,
      items: [{ slug, size: 'M', qty: 2, price: 120 }],
    },
  ];
  seed.retail.deliveries = [
    {
      id: 'DL-ROW',
      brand: 'Satta',
      po: 'PO-1094',
      shopId: shop,
      expectedAt: '2027-02-05',
      recordedAt: before,
      receivedAt: null,
      receivedVia: null,
      lines: [{ id: 'DL-ROW-1', slug, size: 'M', expected: 3, received: 0, damaged: 0, note: '' }],
    },
  ];
  app = createSandbox(seed, undefined, { apiKey: key, maxPerMinute });
  return app;
}

function call(input: string | InjectOptions, id?: string) {
  const options = typeof input === 'string' ? { url: input } : input;
  return app!.inject({
    ...options,
    headers: { [shopSystemApiHeader]: key, ...(id && { 'idempotency-key': id }) },
  });
}
function post(path: string, payload: object, id?: string) {
  return call({ url: path, method: 'POST', payload }, id);
}
const qty = async (at: string, location = shop, size = 'M') =>
  (await call('/stock?asOf=' + encodeURIComponent(at))).json().stock[slug][location][size];

it('rate limits after authentication', async () => {
  const sandbox = fixture(3);
  expect((await sandbox.inject('/shops')).statusCode).toBe(401);
  const first = (await call('/shops?limit=1')).json();
  expect(first.rows).toHaveLength(1);
  expect(first.next).toBeTruthy();
  const second = (await call('/shops?limit=1&cursor=' + first.next)).json();
  expect(second.rows[0].id).not.toBe(first.rows[0].id);
  expect((await call('/shops?cursor=invalid')).statusCode).toBe(400);
  const throttle = await call('/shops');
  expect(throttle.statusCode).toBe(429);
  expect(Number(throttle.headers['retry-after'])).toBeGreaterThan(0);
});

const basket = {
  at: when,
  name: 'Sam Lin',
  phone: '7185550142',
  locale: 'en',
  when: 'Later this week',
  items: [
    { slug, storeId: shop, size: 'M', qty: 1 },
    { slug, storeId: foreign, size: 'L', qty: 1 },
  ],
};
it('replays a reservation key across write clocks and rejects changed business inputs', async () => {
  fixture();
  const first = await post('/reservations', basket, 'held-1');
  const again = await post('/reservations', { ...basket, at: later }, 'held-1');
  expect(first.statusCode).toBe(201);
  expect(again.json()).toEqual(first.json());
  const changed = await post('/reservations', { ...basket, name: 'Fin Lin', at: later }, 'held-1');
  expect(changed.statusCode).toBe(409);
  expect(changed.json().error.code).toBe('idempotency_conflict');
  expect(await qty(later)).toBe(7);
});

it('projects collection choices at the requested time and checks the named lines', async () => {
  fixture();
  const { ref, code } = (await post('/reservations', basket)).json();
  const path = '/reservations/' + ref;
  const read = (at: string) => call(path + '?code=' + code + '&asOf=' + encodeURIComponent(at));
  const items = (await read(when)).json().items;
  const changed = await post(path + '/when', { at: later, when: 'Tomorrow' });
  expect(changed.statusCode).toBe(200);
  expect(changed.json()).toMatchObject({ when: 'Tomorrow', whenChangedAt: later });
  expect((await read(when)).json().when).toBe('Later this week');
  const partial = await post(path + '/when', { at: later, when: 'Today', lineIds: [items[1].id] });
  expect(partial.json().items.map((line: { when?: string }) => line.when)).toEqual([
    undefined,
    'Today',
  ]);
  expect((await post(path + '/lines/' + items[0].id + '/prepared', { at: later })).statusCode).toBe(
    200,
  );
  const denied = await post(path + '/cancel', { at: later, lineIds: [items[0].id] });
  expect(denied.statusCode).toBe(409);
  expect((await post(path + '/when', { at: later, when: 'Today' })).statusCode).toBe(409);
  expect((await post(path + '/cancel', { at: later })).statusCode).toBe(200);
});

describe('inventory journal', () => {
  it('receives sellable pieces once, then posts only a reviewed count difference', async () => {
    fixture();
    const body = {
      at: when,
      shop,
      lines: [{ lineId: 'DL-ROW-1', received: 4, damaged: 1, note: 'One damaged in transit.' }],
    };
    const first = await post('/deliveries/DL-ROW/receive', body, 'receipt-1');
    expect(first.statusCode).toBe(201);
    const replay = await post('/deliveries/DL-ROW/receive', { ...body, at: later }, 'receipt-1');
    expect(replay.json()).toEqual(first.json());
    expect(await qty(later)).toBe(11);
    expect(
      (await call('/deliveries/DL-ROW?asOf=' + encodeURIComponent(before))).json().receivedAt,
    ).toBeNull();
    const stale = await post('/counts', {
      at: later,
      shop,
      lines: [{ slug, size: 'M', counted: 10, expected: 6 }],
    });
    expect(stale.statusCode).toBe(409);
    const accepted = await post(
      '/counts',
      { at: later, shop, lines: [{ slug, size: 'M', counted: 10, expected: 11 }] },
      'count-1',
    );
    expect(accepted.statusCode).toBe(201);
    expect(await qty(later)).toBe(10);
    const movements = (await call('/movements?since=' + encodeURIComponent(before))).json();
    expect(movements.map((row: { type: string; qty: number }) => [row.type, row.qty])).toEqual([
      ['delivery', 3],
      ['count', -1],
    ]);
  });
  it('exchanges a receipt against local stock and issues return credit once', async () => {
    fixture();
    const line = { lineId: 'P-RCPT-1', qty: 1, condition: 'as-new', reason: 'Size' };
    const exchange = await post(
      '/returns',
      {
        at: when,
        shop: foreign,
        purchaseId: 'P-RCPT',
        lines: [line],
        outcome: { kind: 'exchange', slug, size: 'L', qty: 1 },
      },
      'return-exchange',
    );
    expect(exchange.statusCode).toBe(201);
    expect(await qty(later, foreign)).toBe(2);
    expect(await qty(later, foreign, 'L')).toBe(5);
    expect(await qty(later)).toBe(8);
    const input = {
      at: later,
      shop: foreign,
      purchaseId: 'P-RCPT',
      lines: [line],
      outcome: { kind: 'credit' },
    };
    const credit = await post('/returns', input, 'return-credit');
    expect(credit.statusCode).toBe(201);
    const duplicate = await post('/returns', input, 'return-credit');
    expect(duplicate.json().creditCard).toBe(credit.json().creditCard);
    const balance = (
      await call('/gift-cards/' + credit.json().creditCard + '?asOf=' + encodeURIComponent(later))
    ).json();
    expect(balance).toMatchObject({ balanceCents: 12000, issuedShop: foreign });
    expect(balance).not.toHaveProperty('pin');
    expect((await post('/returns', input, 'too-many')).statusCode).toBe(409);
    expect(await qty(later, foreign)).toBe(3);
  });
});

it('issues and voids a gift card', async () => {
  fixture();
  const input = {
    at: when,
    shop,
    amountCents: 7500,
    buyer: 'Noor',
    recipient: 'Lea',
    message: 'Happy birthday',
  };
  const created = await post('/gift-cards', input, 'issue-once');
  expect(created.statusCode).toBe(201);
  const issued = created.json();
  expect(issued.pin).toMatch(/^\d{4}$/);
  expect((await post('/gift-cards', { ...input, at: later }, 'issue-once')).json()).toEqual(issued);
  const wrong = issued.pin === '0000' ? '1111' : '0000';
  expect((await call('/gift-cards/' + issued.number + '?pin=' + wrong)).statusCode).toBe(404);
  const right = (
    await call(
      '/gift-cards/' + issued.number + '?pin=' + issued.pin + '&asOf=' + encodeURIComponent(when),
    )
  ).json();
  expect(right.balanceCents).toBe(7500);
  const voided = await post(
    '/gift-cards/' + issued.number + '/void',
    { at: later, shop: foreign },
    'void-once',
  );
  expect(voided.json()).toMatchObject({
    status: 'void',
    balanceCents: 0,
    history: [
      { kind: 'issued', shopId: shop },
      { kind: 'voided', shopId: foreign },
    ],
  });
  expect(
    (await call('/gift-cards/' + issued.number + '?asOf=' + encodeURIComponent(when))).json()
      .status,
  ).toBe('active');
});
