import { beforeAll, afterAll, it, expect } from 'vitest';
import { openDatabase } from '../index.ts';
import { events } from '../schema.ts';
import {
  attendance,
  attendancePage,
  setCapacity,
  cancelRsvp,
  checkIn,
  deskEvents,
  reserveSeats,
} from './office-events.ts';
import { eventRooms } from '../office-schema.ts';
let conn: Awaited<ReturnType<typeof openDatabase>>;
beforeAll(async () => {
  conn = await openDatabase('memory://', '');
});
afterAll(() => conn.close());
it('promotes the first waiting party and projects historical attendance at a fixed time', async () => {
  const at = new Date('2028-05-16T17:00:00Z'),
    db = conn.db,
    slug = 'linen-pressing';
  await db.insert(events).values({
    position: 1000,
    record: {
      slug,
      title: 'Linen pressing',
      date: '2028-05-19',
      time: '2pm',
      shopId: 'red-hook',
      note: 'Bring a linen shirt.',
    },
  });
  await db.insert(eventRooms).values({ slug, capacity: 1 });
  for (const [i, name] of ['Harper', 'Jo'].entries())
    await reserveSeats(
      db,
      slug,
      { email: name.toLowerCase() + '@example.org', name, guests: 1, locale: 'en' },
      new Date(+at - 30000 + i * 1000),
    );
  const sheet = await attendance(db, slug, at);
  expect(sheet.summary.remaining).toBe(0);
  const guest = sheet.entries.find((r) => r.status === 'confirmed')!,
    wait = sheet.entries.find((r) => r.status === 'waitlisted')!;
  const change = await cancelRsvp(db, guest.id, new Date(+at + 60000), guest.email);
  expect(change.promoted.map((r) => r.id)).toContain(wait.id);
  expect(
    (await attendance(db, guest.eventSlug, at)).entries.find((r) => r.id === wait.id)?.status,
  ).toBe('waitlisted');
  const checked = new Date(guest.eventDate + 'T19:00:00Z');
  await expect(
    checkIn(db, guest.eventSlug, wait.id, 'other-shop', 'team', checked),
  ).rejects.toThrow('your shop');
  expect((await deskEvents(db, guest.shopId!, checked)).map((r) => r.eventSlug)).toContain(
    guest.eventSlug,
  );
  expect(
    (await checkIn(db, guest.eventSlug, wait.id, guest.shopId!, 'team', checked)).checkedAt,
  ).toEqual(checked.toISOString());
  await expect(setCapacity(db, guest.eventSlug, 50, 0, 'owner', at)).rejects.toThrow(
    'Capacity changed',
  );
});

it('pages, searches and orders the guest register while keeping the whole room totals', async () => {
  const db = conn.db,
    slug = 'june-appointments',
    at = new Date('2028-06-09T16:00:00Z');
  await db.insert(events).values({
    position: 1001,
    record: {
      slug,
      title: 'June appointments',
      date: '2028-06-10',
      time: '2pm',
      shopId: 'red-hook',
      note: '',
    },
  });
  await db.insert(eventRooms).values({ slug, capacity: 100 });
  for (let i = 0; i < 28; i++) {
    const name = 'Guest ' + String(i).padStart(2, '0');
    await reserveSeats(
      db,
      slug,
      { name, email: 'person' + i + '@example.org', guests: 1, locale: 'en' },
      at,
    );
  }
  const page = await attendancePage(db, slug, at, { page: 2, sort: 'name', dir: 'desc' });
  expect(page.total).toBe(28);
  expect(page.entries.map((r) => r.name)).toEqual(['Guest 02', 'Guest 01', 'Guest 00']);
  const found = await attendancePage(db, slug, at, { q: 'Guest 27', page: 100 });
  expect([found.page, found.total, found.summary.confirmed]).toEqual([1, 1, 28]);
  expect((await attendancePage(db, slug, new Date(+at - 1000), {})).entries).toEqual([]);
  await expect(attendancePage(db, slug, at, { sort: 'other' })).rejects.toThrow();
});
