import { beforeAll, afterAll, it, expect, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import { openDatabase } from '../index.ts';
import { rotaSheet, updateRota } from './office-rota.ts';
import { merchSheet, bulkMerch, undoBulk } from './office-merch.ts';
import { studioHistory, changeStudio, publishScheduled } from './office-studio.ts';
import { campaigns, editCampaign, subscribersPage, sendCampaign } from './office-newsletter.ts';
import { tradingReport } from './office-trading.ts';
import { auditHistory } from './office-system.ts';
import { sendWishlistDigests, digestCustomer } from './office-digest.ts';
import { messagesForDigest } from '../../notifications/digest.ts';
import { readSeed } from '../../../shop-system/seed.ts';
import { inventoryAt } from '../../../shop-system/inventory.ts';
import { messageDeliveries } from '../schema.ts';
import { jobs } from '../../jobs/tables.ts';
const actor = 'sofie@sorenandthorne.com',
  at = new Date('2027-03-18T16:00:00Z');
let connection: Awaited<ReturnType<typeof openDatabase>>;
beforeAll(async () => {
  connection = await openDatabase('memory://', '');
});
afterAll(() => connection.close());
it('imports and undoes the last catalog edit atomically with product versions', async () => {
  const db = connection.db,
    original = await merchSheet(db, at),
    [first, second] = original.products.slice(0, 2);
  const rows = [first, second].map((p) => ({
    slug: p.slug,
    version: p.version,
    patch: {
      price: p.price + 13,
      isNew: !p.isNew,
      featuredOrder: 4,
      arrivalDate: '2027-03-17',
      collections: ['winter-edit'],
    },
  }));
  await bulkMerch(db, { rows }, actor, at);
  const changed = await merchSheet(db, at);
  expect(changed.products.find((p) => p.slug === first.slug)?.price).toBe(first.price + 13);
  await expect(bulkMerch(db, { rows }, actor, at)).rejects.toThrow('changed');
  await undoBulk(db, { id: changed.last!.id, version: changed.last!.version }, actor, at);
  const restored = await merchSheet(db, at);
  expect(restored.products.find((p) => p.slug === first.slug)).toEqual({
    ...first,
    version: first.version + 2,
  });
  expect(restored.last).toBeNull();
});
it('approving cover moves the hours', async () => {
  const db = connection.db,
    scope = { shop: 'red-hook', week: '2027-03-15' },
    sheet = await rotaSheet(db, scope, at);
  const [a, b] = sheet.staff;
  const shift = await updateRota(
    db,
    scope,
    {
      date: '2027-03-19',
      email: a.email,
      start: '10:00',
      end: '16:30',
      role: 'Opening',
      version: 0,
    },
    'shift',
    actor,
    at,
  );
  const cover = await updateRota(
    db,
    scope,
    { id: shift.value.id, version: 1, substitute: b.email, note: 'Training in the morning.' },
    'cover',
    actor,
    at,
  );
  await updateRota(
    db,
    scope,
    { id: shift.value.id, version: cover.version, decision: 'approve' },
    'decision',
    actor,
    at,
  );
  expect((await rotaSheet(db, scope, at)).hours.find((r) => r.email === b.email)?.hours).toBe(6.5);
  await expect(
    updateRota(db, scope, { ...shift.value, version: 1 }, 'shift', actor, at),
  ).rejects.toThrow('changed');
  await expect(
    updateRota(
      db,
      scope,
      { ...shift.value, email: 'jonas@sorenandthorne.com', version: 3 },
      'shift',
      actor,
      at,
    ),
  ).rejects.toThrow('this shop');
});
it('restores a bilingual draft and publishes only the scheduled version', async () => {
  const db = connection.db,
    where = { type: 'journal', id: 'the-coat-rail' },
    sheet = await studioHistory(db, where, at);
  const original = sheet.published!.record;
  const edit = {
    ...original,
    title: 'Late winter coats',
    spanish: { ...original.spanish, title: 'Abrigos para el fin del invierno' },
  };
  const draft = await changeStudio(
    db,
    where,
    { record: edit, version: sheet.editions[0].version, publishedVersion: 0 },
    'draft',
    actor,
    at,
  );
  expect((await studioHistory(db, where, at)).published?.record.title).toBe(original.title);
  const after = new Date(+at + 86400000);
  const scheduled = await changeStudio(
    db,
    where,
    { record: edit, version: draft.version, publishedVersion: 0, schedule: after.toISOString() },
    'schedule',
    actor,
    at,
  );
  expect((await db.select().from(jobs).where(eq(jobs.kind, 'content-publish')))[0].runAt).toEqual(
    after,
  );
  await publishScheduled(db, 'journal', where.id, scheduled.version, after);
  expect((await studioHistory(db, where, after)).published?.record.title).toBe(edit.title);
  const restored = await changeStudio(
    db,
    where,
    { record: edit, version: scheduled.version + 1, publishedVersion: 1, source: 1 },
    'restore',
    actor,
    after,
  );
  expect(restored.value.record.title).toBe(original.title);
  expect(restored.value.state).toBe('draft');
});
it('builds the weekly mail from live endpoints and matches the individual send log', async () => {
  const db = connection.db,
    seed = readSeed(),
    week = '2026-04-23',
    end = new Date(week + 'T16:00:00Z');
  const vendor = {
    stock: vi.fn(async (t: Date, slug?: string, shop?: string) => ({
      stock: inventoryAt(seed, seed.movements, t, slug, shop),
      asOf: t.toISOString(),
    })),
    movements: vi.fn(async (t: Date, since?: string) =>
      seed.movements.filter(
        (r) => Date.parse(r.at) <= +t && (!since || Date.parse(r.at) > Date.parse(since)),
      ),
    ),
  };
  for (const id of ['CU10', 'CU9']) {
    const customer = await digestCustomer(db, vendor, id, week, end);
    const messages = messagesForDigest(customer, week);
    const [row] = await db
      .select()
      .from(messageDeliveries)
      .where(eq(messageDeliveries.id, 'digest/' + week + '/' + id));
    if (id === 'CU10') {
      expect(messages).toHaveLength(0);
      expect(row).toBeUndefined();
    } else {
      expect(row.body).toBe(messages[0].body);
      expect(row.locale).toBe(id === 'CU9' ? 'es' : 'en');
    }
  }
  const counts = await db
    .select()
    .from(messageDeliveries)
    .where(eq(messageDeliveries.name, 'Wishlist digest'));
  await sendWishlistDigests(db, vendor, week);
  expect(
    await db.select().from(messageDeliveries).where(eq(messageDeliveries.name, 'Wishlist digest')),
  ).toHaveLength(counts.length);
});
it('exports a newsletter segment', async () => {
  const db = connection.db,
    snapshot = await subscribersPage(db, { locale: 'es', state: 'confirmed', pageSize: 50 }, at);
  expect(snapshot.total).toBeGreaterThan(0);
  expect(snapshot.rows.every((r) => r.locale === 'es' && r.state === 'confirmed')).toBe(true);
  const archive = await campaigns(db, at);
  expect(archive.every((c) => c.state === 'sent')).toBe(true);
  const when = new Date(+at + 3600000);
  const { version, value } = await editCampaign(
    db,
    {
      title: 'Una carta',
      version: 0,
      segment: 'es',
      en: { subject: 'The rail', body: 'A note from the shop.' },
      es: { subject: 'El perchero', body: 'Una carta de la tienda.' },
      sendAt: when.toISOString(),
    },
    actor,
    at,
  );
  expect(
    (await db.select().from(jobs).where(eq(jobs.kind, 'newsletter-send'))).map((r) => r.payload.id),
  ).toContain(value.id);
  await sendCampaign(db, value.id, version - 1, when);
  expect((await campaigns(db, when)).find((c) => c.id === value.id)?.state).toBe('scheduled');
});
it('attributes return units to the accepting shop and searches dated audit changes', async () => {
  const db = connection.db;
  const vendor = {
    returns: async () => [{ at: '2027-03-17T15:00Z', shopId: 'greenpoint', lines: [{ qty: 2 }] }],
    allPurchases: async () => [
      { at: '2027-03-17T13:00Z', shopId: 'fort-greene', items: [{ qty: 4 }] },
      { at: '2027-03-17T18:00Z', shopId: 'greenpoint', items: [{ qty: 5 }] },
    ],
  } as unknown as ShopSystemClient;
  const report = await tradingReport(
    db,
    vendor,
    { from: '2027-03-15', to: '2027-03-18', kind: 'returns-rate' },
    at,
  );
  expect(report.rows.find((r) => r.shop === 'greenpoint')?.value).toBe(40);
  expect(report.rows.find((r) => r.shop === 'fort-greene')?.value).toBe(0);
  const log = await auditHistory(
    db,
    { actor, record: 'merchandising', from: '2027-03-17', to: '2027-03-19' },
    at,
  );
  expect(log.total).toBe(2);
  expect(log.rows[0].action).toBe('undo bulk edit');
});
