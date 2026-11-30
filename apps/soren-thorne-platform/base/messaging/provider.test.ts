import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { createProvider } from './app.ts';
import { ProviderStore } from './store.ts';
import { dispatchReceipts } from './hooks.ts';
const start = new Date('2027-01-09T14:00:00Z'),
  later = new Date(+start + 10000);
const stores: ProviderStore[] = [];
function setup() {
  const store = new ProviderStore(':memory:');
  stores.push(store);
  return { store, app: createProvider(store, () => later, 'sample-key') };
}
afterEach(() => {
  for (const store of stores.splice(0)) store.close();
});
const input = {
  id: 'reservation/email',
  kind: 'email' as const,
  recipient: 'lea@example.org',
  subject: 'Pickup',
  body: 'Hello, Lea.',
  locale: 'en' as const,
  at: start.toISOString(),
};
it('keeps idempotency and historical state across repeated submissions', async () => {
  const { store, app } = setup();
  const url = '/v1/messages';
  const headers = { 'x-messaging-key': 'sample-key', 'idempotency-key': input.id };
  expect((await app.inject({ method: 'POST', url, headers, payload: input })).statusCode).toBe(201);
  expect((await app.inject({ method: 'POST', url, headers, payload: input })).statusCode).toBe(200);
  expect(
    (await app.inject({ method: 'POST', url, headers, payload: { ...input, body: 'changed' } }))
      .statusCode,
  ).toBe(409);
  expect(store.report(input.id, start).message.status).toBe('queued');
  expect(store.report(input.id, new Date(+start + 2000)).message.status).toBe('sent');
  expect(store.report(input.id, later).events.map((e) => e.status)).toEqual([
    'queued',
    'sent',
    'delivered',
  ]);
  expect((await app.inject('/v1/messages')).statusCode).toBe(401);
  await app.close();
});
it('suppresses bounced destinations only after the bounce and keeps temporary failures separate', () => {
  const { store } = setup();
  store.submit({ ...input, recipient: 'opening+bounce@example.org' });
  expect(store.suppressions(start)).toEqual([]);
  expect(store.suppressions(later)).toHaveLength(1);
  store.submit({
    ...input,
    id: 'second',
    recipient: 'OPENING+bounce@example.org',
    at: later.toISOString(),
  });
  expect(store.report('second', new Date(+later + 6000)).events.at(-1)?.reason).toMatch(
    /Suppressed/,
  );
  store.submit({ ...input, id: 'third', recipient: 'lead+fail@example.org' });
  expect(store.suppressions(later)).toHaveLength(1);
});
it('leases receipts once and retries failed callbacks without resending messages', async () => {
  const { store } = setup();
  store.submit(input);
  const calls: string[] = [];
  const first = await dispatchReceipts(
    store,
    later,
    'http://localhost/hooks',
    async (_url, init) => {
      calls.push(JSON.parse(String(init?.body)).id);
      return new Response(null, { status: 503 });
    },
  );
  expect(first).toEqual({ attempted: 3, acknowledged: 0 });
  const retry = await dispatchReceipts(
    store,
    new Date(+later + 3000),
    'http://localhost/hooks',
    async (_url, init) => {
      expect(calls).toContain(JSON.parse(String(init?.body)).id);
      return new Response(null, { status: 204 });
    },
  );
  expect(retry.acknowledged).toBe(3);
  expect(store.claim(new Date(+later + 60000))).toEqual([]);
});
it('filters and escapes inbox contents while preserving line breaks', async () => {
  const { store, app } = setup();
  store.submit({ ...input, body: '<article>\nHello' });
  expect((await app.inject('/inbox?q=not-found')).body).toContain('No deliveries match');
  const detail = await app.inject('/inbox/messages/' + encodeURIComponent(input.id));
  expect(detail.body).toContain('&lt;article&gt;\nHello');
  expect(detail.body).toContain('Delivery timeline');
  expect((await app.inject('/inbox?kind=&status=&q=')).statusCode).toBe(200);
  await app.close();
});

it('retries a temporary refusal once, keeps the original timeline and blocks a permanent bounce', () => {
  const { store } = setup();
  store.submit({ ...input, recipient: 'lea+fail@example.org' });
  const failed = store.report(input.id, later).events.at(-1)!;
  const retry = store.retry(input.id, failed.id, later);
  expect(retry.attempt).toBe(2);
  expect(store.retry(input.id, failed.id, later)).toEqual(retry);
  expect(store.report(input.id, new Date(+later + 5000)).events.map((e) => e.status)).toEqual([
    'queued',
    'sent',
    'failed',
    'queued',
    'sent',
    'delivered',
  ]);
  expect(store.report(input.id, new Date(+start + 6000)).message.status).toBe('failed');
  store.submit({ ...input, id: 'bounce', recipient: 'lea+bounce@example.org' });
  const bounce = store.report('bounce', later).events.at(-1)!;
  expect(() => store.retry('bounce', bounce.id, later)).toThrow(/suppressed/);
});

it('allows retrying a soft bounce until the destination is suppressed', () => {
  const { store } = setup();
  const directory = mkdtempSync(join(tmpdir(), 'provider-history-'));
  try {
    const path = join(directory, 'messages.json');
    writeFileSync(path, JSON.stringify([{ ...input, outcome: 'bounced', bounceClass: 'soft' }]));
    store.importHistory(path);
    const report = store.report(input.id, later);
    expect(report.suppressed).toBe(false);
    expect(report.message.status).toBe('bounced');
    const event = report.events.at(-1)!;
    expect(store.retry(input.id, event.id, later).attempt).toBe(2);
    expect(store.report(input.id, new Date(+later + 6000)).message.status).toBe('delivered');
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

it('groups recipient history across aliases and recovers from bad inbox links', async () => {
  const { app, store } = setup();
  store.submit({ ...input, id: 'text-one', kind: 'text', recipient: '(718) 555-0199' });
  store.submit({ ...input, id: 'text-two', kind: 'text', recipient: '+17185550199' });
  const page = await app.inject('/inbox/recipients?q=555&kind=text');
  expect(page.statusCode).toBe(200);
  expect(page.body).toContain('2 delivered');
  expect(page.body).toContain('1–1 of 1');
  const messages = await app.inject('/inbox?destination=%2B17185550199&sort=oldest');
  expect(messages.body).toContain('1–2 of 2');
  const bad = await app.inject('/inbox?pageSize=13');
  expect(bad.statusCode).toBe(422);
  expect(bad.headers['content-type']).toContain('text/html');
  expect(bad.body).toContain('pageSize');
  expect((await app.inject('/inbox/messages/missing')).body).toContain('Open inbox');
  await app.close();
});
