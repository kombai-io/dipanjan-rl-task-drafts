import { expect, it } from 'vitest';
import { deliveryQuery } from '@st/shared/contracts/messages';
import { openDatabase } from '../index.ts';
import { messageDeliveries } from '../schema.ts';
import { deliveryPage } from './deliveries.ts';
import { receipts } from './provider-receipts.ts';

it('filters the send log by each delivery’s latest provider receipt', async () => {
  const conn = await openDatabase('memory://', '');
  try {
    const sent = new Date('2027-03-02T15:00:00Z');
    const base = {
      locale: 'en' as const,
      kind: 'email' as const,
      name: 'Newsletter',
      subject: 'Linen',
      body: 'Linen is back.',
      sendAt: sent,
      sentAt: sent,
      ref: 'letter-2027-03-02',
    };
    await conn.db.insert(messageDeliveries).values([
      { ...base, id: 'd/delivered', recipient: 'a@example.net' },
      { ...base, id: 'd/bounced', recipient: 'b@example.net' },
      { ...base, id: 'd/waiting', recipient: 'c@example.net' },
      { ...base, id: 'd/refused', recipient: 'd@example.net', status: 'failed' },
    ]);
    const receipt = (id: string, clientId: string, status: string, minutes: number) => ({
      id,
      messageId: 'm-' + clientId,
      clientId,
      status: status as 'queued' | 'sent' | 'delivered' | 'bounced' | 'failed',
      occurredAt: new Date(+sent + minutes * 60000),
      receivedAt: new Date(+sent + minutes * 60000),
      reason: null,
      recipient: 'x@example.net',
      kind: 'email' as const,
    });
    await conn.db
      .insert(receipts)
      .values([
        receipt('r1', 'd/delivered', 'sent', 1),
        receipt('r2', 'd/delivered', 'delivered', 2),
        receipt('r3', 'd/bounced', 'sent', 1),
        receipt('r4', 'd/bounced', 'bounced', 3),
        receipt('r5', 'd/waiting', 'queued', 1),
      ]);
    const at = new Date(+sent + 3600000);
    const ids = async (status?: string) =>
      (
        await deliveryPage(
          conn.db,
          deliveryQuery.parse({ q: 'letter-2027-03-02', status, sort: 'id', dir: 'asc' }),
          at,
        )
      ).rows
        .map((row) => [row.id, row.outcome])
        .sort();
    expect(await ids()).toEqual([
      ['d/bounced', 'bounced'],
      ['d/delivered', 'delivered'],
      ['d/refused', 'failed'],
      ['d/waiting', 'sent'],
    ]);
    expect(await ids('failed')).toEqual([
      ['d/bounced', 'bounced'],
      ['d/refused', 'failed'],
    ]);
    expect(await ids('delivered')).toEqual([['d/delivered', 'delivered']]);
    expect(await ids('sent')).toEqual([['d/waiting', 'sent']]);
    const earlier = await deliveryPage(
      conn.db,
      deliveryQuery.parse({ q: 'letter-2027-03-02', status: 'failed' }),
      new Date(+sent + 2 * 60000),
    );
    expect(earlier.rows.map((row) => row.id)).toEqual(['d/refused']);
  } finally {
    await conn.close();
  }
});
