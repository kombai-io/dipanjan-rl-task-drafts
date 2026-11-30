import { beforeAll, afterAll, it, expect } from 'vitest';
import type { OfficeEvent, OfficePost } from '@st/shared/contracts/office-catalog';
import { openDatabase } from '../index.ts';
import { events } from '../schema.ts';
import { listPosts, listRevised } from '../../office/catalog-records.ts';
import {
  changeStudio,
  createDraft,
  eventListing,
  journalListing,
  nextEventId,
  studioHistory,
  takenSlugs,
} from './office-studio.ts';
const actor = 'kat@sorenandthorne.com',
  at = new Date('2027-03-02T15:00:00Z');
let connection: Awaited<ReturnType<typeof openDatabase>>;
beforeAll(async () => {
  connection = await openDatabase('memory://', '');
});
afterAll(() => connection.close());
const post: OfficePost = {
  slug: 'linen-in-march',
  date: '2027-03-09',
  title: 'Linen in March',
  author: 'Kat Ruiz',
  image: '/images/editorial/the-coat-rail.jpg',
  alt: 'Coats on a rail',
  summary: 'The first linen arrives.',
  body: ['The first linen arrives this week.'],
  spanish: { title: 'Lino en marzo', summary: 'Llega el primer lino.', alt: 'Abrigos' },
};
const event: OfficeEvent = {
  slug: 'linen-evening',
  date: '2027-03-12',
  time: '7pm',
  title: 'Linen evening',
  shopId: 'greenpoint',
  note: 'Try the new linen.',
  spanish: { title: 'Tarde de lino', note: 'Prueba el lino nuevo.' },
};
const publicPosts = async () =>
  (await listRevised(connection.db, 'journal', listPosts(), (r) => r.slug)).map((r) => r.id);

it('keeps a new post off the journal until it is published', async () => {
  const db = connection.db;
  const seeded = await journalListing(db, at);
  expect(seeded.every((row) => row.status === 'published')).toBe(true);
  await createDraft(db, 'journal', post.slug, post, actor, at);
  expect(await takenSlugs(db, 'journal')).toContain(post.slug);
  const listed = (await journalListing(db, at)).find((row) => row.id === post.slug);
  expect(listed).toMatchObject({ status: 'draft', revision: 0 });
  expect(await publicPosts()).not.toContain(post.slug);
  expect((await studioHistory(db, { type: 'journal', id: post.slug }, at)).published).toBeNull();
  await changeStudio(
    db,
    { type: 'journal', id: post.slug },
    { record: post, version: 1, publishedVersion: 0 },
    'publish',
    actor,
    at,
  );
  expect(await publicPosts()).toContain(post.slug);
  expect((await journalListing(db, at)).find((row) => row.id === post.slug)?.status).toBe(
    'published',
  );
});

it('lists a scheduled post as scheduled', async () => {
  const db = connection.db;
  const where = { type: 'journal', id: 'folding-the-knitwear' };
  const sheet = await studioHistory(db, where, at);
  await changeStudio(
    db,
    where,
    {
      record: sheet.published!.record,
      version: 0,
      publishedVersion: 0,
      schedule: new Date(+at + 86400000).toISOString(),
    },
    'schedule',
    actor,
    at,
  );
  const row = (await journalListing(db, at)).find((r) => r.id === where.id);
  expect(row?.status).toBe('scheduled');
});

it('drafts a new event under a fresh id and adds it to the calendar on publication', async () => {
  const db = connection.db;
  const id = await nextEventId(db);
  expect(id).toBe(String((await db.select().from(events)).length));
  await createDraft(db, 'event', id, event, actor, at);
  expect(await nextEventId(db)).toBe(String(Number(id) + 1));
  expect(await takenSlugs(db, 'event')).toContain(event.slug);
  const draft = (await eventListing(db, at)).find((row) => row.id === id);
  expect(draft).toMatchObject({ status: 'draft', booked: 0, capacity: 24 });
  expect((await db.select().from(events)).some((row) => row.position === Number(id))).toBe(false);
  await expect(
    changeStudio(
      db,
      { type: 'event', id },
      { record: { ...event, time: 'after the trunk show' }, version: 1, publishedVersion: 0 },
      'schedule',
      actor,
      at,
    ),
  ).rejects.toMatchObject({ fields: { 'spanish.time': expect.any(String) } });
  await changeStudio(
    db,
    { type: 'event', id },
    { record: event, version: 1, publishedVersion: 0 },
    'publish',
    actor,
    at,
  );
  const [row] = (await db.select().from(events)).filter((r) => r.position === Number(id));
  expect(row.record).toMatchObject({ slug: event.slug, title: event.title });
  expect((await eventListing(db, at)).find((r) => r.id === id)?.status).toBe('published');
});

it('counts confirmed guests against room capacity for each event', async () => {
  const rows = await eventListing(connection.db, new Date('2026-11-19T16:30:00Z'));
  const shared = rows.find((row) => row.record.shopId === null);
  expect(shared).toMatchObject({ capacity: 0 });
  expect(rows.some((row) => row.booked > 0 && row.capacity >= row.booked)).toBe(true);
});
