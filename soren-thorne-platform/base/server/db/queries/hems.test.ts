import { testProvider } from '../../tests/provider.ts';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { and, eq } from 'drizzle-orm';
import { openDatabase } from '../index.ts';
import { auditLog, messageDeliveries } from '../schema.ts';
import { hemListQuery } from '@st/shared/contracts/hems';
import { takeIn, progressHem, readHem, hemCalendar, listHems } from './hems.ts';
import { retryDelivery } from './deliveries.ts';

let db: Awaited<ReturnType<typeof openDatabase>>;
beforeAll(async () => {
  db = await openDatabase('memory://', '');
});
afterAll(async () => {
  await db.close();
});
const phone = '+1 (929) 555-0146';
const actor = { email: 'nora@sorenandthorne.com', shopId: 'fort-greene' };
const slug = 'cotton-drill-wide-trousers';
const input = {
  phone,
  contactPhone: phone,
  slug,
  unit: 'cm' as const,
  inseam: 74,
  pinnedNote: 'Keep the fold.',
  notes: '',
  size: 'M',
};
const receipt = (id: string) => ({
  id,
  at: '2025-05-08T15:51:00Z',
  phone,
  shopId: 'red-hook',
  items: [{ slug, size: 'M', qty: 1, price: 250 }],
});

it("records intake at the signed-in member's shop", async () => {
  const stamp = '2027-03-04T18:27:00Z';
  const shopId = actor.shopId;
  const id = 'receipt-2';
  const saved = await takeIn(db.db, { ...input, purchaseId: id }, new Date(stamp), actor, [
    receipt(id),
  ]);
  expect(saved).toMatchObject({
    shopId,
    takenBy: actor.email,
    status: 'taken-in',
    promisedDate: '2027-03-17',
  });
  await expect(
    takeIn(db.db, { ...input, purchaseId: id }, new Date(stamp), actor, [receipt(id)]),
  ).rejects.toThrow('already an open ticket');
  expect(hemCalendar(new Date('2027-03-12T04:31:00Z')).promisedDate).toBe('2027-03-24');
});

it('validates intake and retries a failed ready text', async () => {
  const id = 'receipt-3',
    taken = new Date('2027-02-09T20:01:00Z'),
    out = new Date('2027-02-10T20:01:00Z');
  const back = new Date('2027-02-17T19:11:00Z'),
    ready = new Date('2027-02-17T19:12:00Z');
  await expect(takeIn(db.db, { ...input, purchaseId: id }, taken, actor, [])).rejects.toThrow(
    'Choose a piece',
  );
  const other = {
    ...receipt(id),
    items: [{ slug: 'brushed-alpaca-crewneck', size: 'M', qty: 1, price: 250 }],
  };
  await expect(
    takeIn(db.db, { ...input, slug: other.items[0].slug, purchaseId: id }, taken, actor, [other]),
  ).rejects.toThrow('recommend someone');
  const ticket = await takeIn(db.db, { ...input, purchaseId: id }, taken, actor, [receipt(id)]);
  await expect(progressHem(db.db, ticket.ref, 'ready', actor.email, out)).rejects.toThrow(
    'next step',
  );
  await progressHem(db.db, ticket.ref, 'with-tailor', actor.email, out);
  await progressHem(db.db, ticket.ref, 'back', actor.email, back);
  const provider = testProvider();
  try {
    provider.fetch.mockRejectedValueOnce(new Error('Provider unavailable'));
    await progressHem(db.db, ticket.ref, 'ready', actor.email, ready);
    await progressHem(db.db, ticket.ref, 'ready', actor.email, ready);
    const then = await readHem(db.db, ticket.ref, out);
    expect(then).toMatchObject({
      status: 'with-tailor',
      backAt: null,
      readyAt: null,
      readyBy: null,
    });
    const [delivery] = await db.db
      .select()
      .from(messageDeliveries)
      .where(eq(messageDeliveries.ref, ticket.ref));
    expect(delivery).toMatchObject({ status: 'failed', attempts: 1, sendAt: ready });
    const retried = await retryDelivery(db.db, delivery.id, 'kat@sorenandthorne.com', ready);
    expect(retried).toMatchObject({
      status: 'sent',
      attempts: 2,
      body: delivery.body,
      sendAt: ready,
    });
    expect(await retryDelivery(db.db, delivery.id, 'kat@sorenandthorne.com', ready)).toMatchObject({
      attempts: 2,
    });
    const marks = await db.db
      .select()
      .from(auditLog)
      .where(and(eq(auditLog.entity, 'hem'), eq(auditLog.entityId, ticket.ref)))
      .orderBy(auditLog.at, auditLog.id);
    expect(marks.map((entry) => entry.action)).toEqual([
      'taken-in',
      'with-tailor',
      'back',
      'ready',
    ]);
  } finally {
    await provider.close();
  }
});

it('lists open tickets by promised date before collected ones and counts each stage', async () => {
  const at = new Date('2026-11-24T20:00:00Z');
  const page = await listHems(db.db, hemListQuery.parse({ sort: 'open', pageSize: '50' }), at);
  const statuses = page.rows.map((row) => row.status);
  const firstCollected = statuses.indexOf('collected');
  expect(firstCollected).toBeGreaterThan(0);
  expect(statuses.slice(firstCollected).every((status) => status === 'collected')).toBe(true);
  const open = page.rows.slice(0, firstCollected).map((row) => row.promisedDate);
  expect(open).toEqual([...open].sort());
  const collected = page.rows.slice(firstCollected).map((row) => row.collectedAt ?? '');
  expect(collected).toEqual([...collected].sort().reverse());
  expect(Object.values(page.stages).reduce((sum, count) => sum + count, 0)).toBe(page.total);

  const taken = await listHems(db.db, hemListQuery.parse({ status: 'taken-in' }), at);
  expect(taken.stages).toEqual(page.stages);
  expect(taken.total).toBe(page.stages['taken-in']);
});
