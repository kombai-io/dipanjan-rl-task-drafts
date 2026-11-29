import { beforeAll, afterAll, it, expect } from 'vitest';
import { openDatabase } from '../index.ts';
import { jobs } from '../../jobs/tables.ts';
import seed from '../seed/lookbooks.json';
import {
  bookHistory,
  publicBookList,
  publicBook,
  changeBook,
  publishLookbook,
  queueFutureLookbooks,
} from './lookbooks.ts';
let conn: Awaited<ReturnType<typeof openDatabase>>;
beforeAll(async () => {
  conn = await openDatabase('memory://', '');
});
afterAll(() => conn.close());
it('starts with an empty queue and arms only a future scheduled edition', async () => {
  const at = new Date('2026-11-12T19:20Z');
  const db = conn.db;
  expect(await db.select().from(jobs)).toHaveLength(0);
  expect((await publicBookList(db, at)).map((r) => r.slug)).toEqual([seed[0].record.slug]);
  expect((await publicBookList(db, at))[0].publishedAt).toBe(new Date(seed[0].at).toISOString());
  await expect(publicBook(db, { slug: seed[1].record.slug }, at)).rejects.toThrow('not found');
  await queueFutureLookbooks(db, new Date('2027-03-01'));
  expect(await db.select().from(jobs)).toHaveLength(0);
  await queueFutureLookbooks(db, at);
  await queueFutureLookbooks(db, at);
  expect(await db.select().from(jobs)).toHaveLength(1);
  const due = new Date(seed[1].schedule!);
  await publishLookbook(db, seed[1].record.slug, 1, at);
  expect(await publicBookList(db, at)).toHaveLength(1);
  await publishLookbook(db, seed[1].record.slug, 1, due);
  expect(await publicBookList(db, due)).toHaveLength(2);
});
it('validates images and piece references and protects scheduled versions from later drafts', async () => {
  const db = conn.db;
  const base = seed[0].record;
  const at = new Date('2027-04-20T17:00Z');
  const actor = 'kat@sorenandthorne.com';
  const bad = {
    ...base,
    panels: [{ ...base.panels[0], piece: 'absent-piece', image: '/images/editorial/absent.jpg' }],
  };
  await expect(
    changeBook(db, base.slug, { record: bad, version: 1, action: 'draft' }, actor, at),
  ).rejects.toMatchObject({
    fields: { 'panels.0.piece': expect.any(String), 'panels.0.image': expect.any(String) },
  });
  const updated = { ...base, panels: [...base.panels].reverse() };
  const date = '2027-04-23T17:00:00Z';
  await changeBook(
    db,
    base.slug,
    { record: updated, action: 'schedule', version: 1, schedule: date },
    actor,
    at,
  );
  await changeBook(db, base.slug, { record: updated, action: 'draft', version: 2 }, actor, at);
  await publishLookbook(db, base.slug, 2, new Date(date));
  expect((await publicBook(db, { slug: base.slug }, new Date(date))).panels).toEqual(base.panels);
  await expect(
    changeBook(db, base.slug, { record: updated, action: 'publish', version: 1 }, actor, at),
  ).rejects.toThrow('changed');
  await changeBook(db, base.slug, { record: updated, action: 'publish', version: 3 }, actor, at);
  const page = await publicBook(db, { slug: base.slug }, at);
  expect(page.panels).toEqual(updated.panels);
  expect(Object.values(page.products)[0]).toEqual({
    name: { en: expect.any(String), es: expect.any(String) },
    price: expect.any(Number),
  });
  expect((await bookHistory(db, base.slug, at)).map((r) => r.version)).toEqual([4, 3, 2, 1]);
});
