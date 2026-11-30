import { createHmac } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { shopWebhookClockHeader, shopWebhookHeader } from '@st/shared/contracts/shop-webhooks';
import { Ledger } from './ledger.ts';
import { readSeed } from './seed.ts';
import { blankRetail } from './retail.ts';
import { maxWebhookAttempts, postWebhook } from './webhook-outbox.ts';

afterEach(() => vi.unstubAllGlobals());
const at = '2027-03-09T17:13:00.000Z';
const slug = 'counter-jacket';
const seedFixture = () => {
  const seed = readSeed();
  seed.retail = blankRetail();
  seed.movements = [];
  seed.reservations = [];
  seed.exported = {
    exportedAt: '2027-03-08T10:11:00.000Z',
    stock: { [slug]: { 'red-hook': { M: 2, S: 3 } } },
  };
  seed.retail.deliveries.push({
    id: 'DL-BAG',
    brand: 'Satta',
    po: 'PO-1188',
    shopId: 'red-hook',
    expectedAt: '2027-03-09',
    recordedAt: at,
    receivedAt: null,
    receivedVia: null,
    lines: [{ id: 'DL-BAG-M', slug, size: 'M', expected: 3, received: 0, damaged: 0, note: '' }],
  });
  seed.purchases = [
    {
      id: 'P-BAG',
      at: '2027-03-08T17:13:00.000Z',
      shopId: 'red-hook',
      phone: '7185550118',
      items: [{ slug, size: 'M', qty: 1, price: 35 }],
    },
  ];
  return seed;
};
const receipt = {
  at,
  shop: 'red-hook',
  lines: [
    { lineId: 'DL-BAG-M', received: 3, damaged: 3, note: 'All three in the corner of a wet box.' },
  ],
};

it('persists delivery and sale events with the journal and retains their state across restart', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'vendor-hooks-'));
  const file = join(directory, 'data.json');
  const seed = seedFixture();
  try {
    const ledger = new Ledger(seed, file);
    expect(ledger.pendingWebhooks(Date.now(), 25)).toEqual([]);
    const posted = ledger.receive('DL-BAG', receipt, 'received-1');
    expect(
      ledger.receive('DL-BAG', { ...receipt, at: '2027-03-09T17:24:00.000Z' }, 'received-1'),
    ).toEqual(posted);
    ledger.postReturn(
      {
        at,
        shop: 'red-hook',
        purchaseId: 'P-BAG',
        lines: [{ lineId: 'P-BAG-1', qty: 1, condition: 'as-new', reason: 'Exchange for size S' }],
        outcome: { kind: 'exchange', slug, size: 'S', qty: 1 },
      },
      'exchange-1',
    );
    const resumed = new Ledger(seed, file);
    const now = Date.now();
    const rows = resumed.pendingWebhooks(now, 25);
    expect(rows).toHaveLength(2);
    expect(resumed.pendingWebhooks(now, 1)).toEqual(rows.slice(0, 1));
    expect(rows[0].event).toMatchObject({
      type: 'delivery',
      po: 'PO-1188',
      at,
      lines: [{ slug, size: 'M', qty: 3, damaged: 3 }],
    });
    expect(rows[1].event).toMatchObject({ type: 'sale', at, lines: [{ slug, size: 'S', qty: 1 }] });
    expect(resumed.stock(new Date(at), slug)['counter-jacket']['red-hook']).toEqual({ M: 3, S: 2 });
    expect(
      resumed.resolveWebhook(
        rows[0].event.id,
        0,
        { delivered: false, error: 'Rate limited', retryAfterMs: 7000 },
        now,
      ),
    ).toBe(true);
    expect(resumed.resolveWebhook(rows[0].event.id, 0, { delivered: true }, now)).toBe(false);
    const next = new Ledger(seed, file);
    expect(next.pendingWebhooks(now, 25).map((row) => row.event.id)).toEqual([rows[1].event.id]);
    const retry = next
      .pendingWebhooks(now + 7000, 25)
      .find((row) => row.event.id === rows[0].event.id)!;
    expect(retry.attempts).toBe(1);
    expect(next.resolveWebhook(retry.event.id, 1, { delivered: true }, now + 7000)).toBe(true);
    expect(
      new Ledger(seed, file).pendingWebhooks(now + 10_000, 25).map((row) => row.event.id),
    ).toEqual([rows[1].event.id]);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

it('signs canonical event with a fresh transmission time and respects receiver retry advice', async () => {
  const ledger = new Ledger(seedFixture());
  ledger.receive('DL-BAG', receipt, 'receipt-key');
  const [delivery] = ledger.pendingWebhooks(Date.now(), 10);
  const now = 1_806_100_000_000;
  const secret = 'temporary-webhook-test-secret';
  const sent = vi.fn(async (_url: string, options: RequestInit) => {
    const timestamp = new Headers(options.headers).get(shopWebhookClockHeader);
    expect(timestamp).toBe(String(now / 1000));
    expect(new Headers(options.headers).get(shopWebhookHeader)).toBe(
      'sha256=' +
        createHmac('sha256', secret)
          .update(timestamp + '.' + options.body)
          .digest('hex'),
    );
    expect(JSON.parse(String(options.body))).toEqual(delivery.event);
    return new Response(null, { status: 429, headers: { 'retry-after': '45' } });
  });
  vi.stubGlobal('fetch', sent);
  const result = await postWebhook(
    'https://vendor.test/hooks/shop-system',
    secret,
    delivery.event,
    new AbortController().signal,
    now,
  );
  expect(sent).toHaveBeenCalledTimes(1);
  expect(result).toEqual({
    delivered: false,
    error: 'Webhook returned HTTP 429',
    retryAfterMs: 45_000,
  });
});

it('bounds repeated delivery failures and keeps exhausted events out of the dispatch page', () => {
  const ledger = new Ledger(seedFixture());
  ledger.receive('DL-BAG', receipt, 'retry-key');
  let now = Date.now();
  for (let i = 0; i < maxWebhookAttempts; i++) {
    const [row] = ledger.pendingWebhooks(now, 25);
    expect(row.attempts).toBe(i);
    expect(
      ledger.resolveWebhook(row.event.id, i, { delivered: false, error: 'Unavailable' }, now),
    ).toBe(true);
    now += 60 * 60 * 1000;
  }
  expect(ledger.pendingWebhooks(now, 25)).toEqual([]);
});
