import { testProvider } from '../tests/provider.ts';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { openDatabase } from '../db/index.ts';
import { messageDeliveries } from '../db/schema.ts';
import type { Stock, Reservation } from '@st/shared/types';
import type { AccountAlert } from '@st/shared/contracts/account';
import { backOnRail, sendDueMessages } from './customer-messages.ts';
import { messagesFor } from '../notifications/index.ts';

const slug = 'cotton-drill-wide-trousers';
const made = '2027-06-08T15:21:00.000Z';
const returned = '2027-06-09T17:03:00.000Z';
const cancelled = '2027-06-08T15:33:00.000Z';
const at = new Date('2027-06-15T18:17:00.000Z');
const snapshot = { exportedAt: '2027-06-08T06:00:00Z', stock: {} };
const stock: Stock = { [slug]: { 'red-hook': { M: 2 } } };
const movement = {
  slug,
  size: 'M',
  qty: 2,
  type: 'delivery' as const,
  shop: 'red-hook',
  at: returned,
};
let database: Awaited<ReturnType<typeof openDatabase>>;
beforeAll(async () => {
  database = await openDatabase('memory://', '');
});
afterAll(async () => {
  await database.close();
});

function order(ref: string, locale: 'en' | 'es', cancelledAt: string | null): Reservation {
  return {
    ref,
    locale,
    email: ref.toLowerCase() + '@example.net',
    code: 'thqmrj',
    createdAt: made,
    name: 'Alma Jordan',
    phone: '2125550177',
    when: 'Later this week',
    items: [
      {
        id: ref + '-1',
        slug,
        size: 'M',
        qty: 1,
        storeId: 'red-hook',
        preparedAt: null,
        collectedAt: null,
        releasedAt: null,
        cancelledAt,
      },
    ],
  };
}
it('delivers scheduled messages once across retries', async () => {
  const orders = [
    order('ST-ALMA', 'en', null),
    order('ST-ELMA', 'es', null),
    order('ST-ANNA', 'en', cancelled),
    order('ST-ELLA', 'es', cancelled),
  ];
  const alerts: AccountAlert[] = orders.slice(0, 2).map((row) => ({
    id: row.ref,
    at: made,
    slug,
    size: 'M',
    shops: null,
    email: row.email!,
    locale: row.locale,
  }));
  const vendor = {
    reservations: async () => orders,
    alerts: async () => alerts,
    stock: async () => ({ asOf: at.toISOString(), stock }),
    movements: async () => [movement],
    stockExport: async () => snapshot,
  };
  const provider = testProvider();
  try {
    const first = await sendDueMessages(database.db, vendor, at);
    expect(first.delivered).toBe(14);
    const repeat = await sendDueMessages(database.db, vendor, at);
    expect(repeat.delivered).toBe(0);
    const rows = (await database.db.select().from(messageDeliveries)).filter((row) =>
      orders.some((order) => row.id.startsWith(order.ref + '/') || row.id === 'alert/' + order.ref),
    );
    for (const lang of ['es', 'en']) {
      const local = rows.filter((row) => row.locale === lang && row.name !== 'Hem ready');
      expect(new Set(local.map((row) => row.name))).toEqual(
        new Set([
          'Confirmation',
          'Ready to collect',
          'Reminder',
          'Hold expired',
          'Cancellation',
          'Back in stock',
        ]),
      );
      for (const delivered of local.filter((row) => row.ref)) {
        const source = orders.find((r) => r.ref === delivered.ref)!;
        const preview = messagesFor(source).find((entry) => entry.name === delivered.name)!;
        expect(delivered).toMatchObject({
          kind: preview.kind,
          body: preview.body,
          subject: preview.subject ?? null,
          sendAt: preview.sendAt,
          sentAt: at,
          recipient: preview.kind === 'text' ? source.phone : source.email,
        });
      }
      expect(local.find((row) => row.name === 'Back in stock')).toMatchObject({
        kind: 'email',
        sendAt: new Date(returned),
        subject: expect.stringMatching(lang === 'es' ? /De vuelta/ : /Back in the shop/),
      });
    }
  } finally {
    await provider.close();
  }
});
it('uses a real return to the rail after the subscription', () => {
  const alert = {
    id: 'alert-1',
    at: made,
    size: 'M',
    slug,
    email: 'alma@example.org',
    shops: null,
  };
  const exported = new Date(snapshot.exportedAt);
  expect(backOnRail(alert, stock, [{ ...movement, qty: 1 }], exported)).toBeUndefined();
  expect(backOnRail({ ...alert, at: returned }, stock, [movement], exported)).toBeUndefined();
  expect(backOnRail(alert, stock, [movement], exported)).toEqual(new Date(returned));
});
