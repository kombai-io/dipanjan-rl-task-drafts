import { createHash } from 'node:crypto';
import { publicEventSlug } from '@st/shared/contracts/catalog';
import { shopTime } from '@st/shared/time';
import type { Transaction } from './queries/audit.ts';
import { events, customers } from './schema.ts';
import { eventRooms, eventBookings } from './office-schema.ts';

export async function seedOfficeWork(tx: Transaction) {
  const people = await tx.select().from(customers).orderBy(customers.id);
  const programme = await tx.select().from(events).orderBy(events.position);
  for (const { record, position } of programme) {
    if (!record.shopId) continue;
    const slug = publicEventSlug(record),
      capacity = 10 + (position % 5);
    await tx.insert(eventRooms).values({ slug, capacity }).onConflictDoNothing();
    const number = position % 3 === 0 ? capacity + 2 : capacity - 3;
    const day = shopTime(record.date + 'T12:15')!;
    const entries = Array.from({ length: number }, (_, i) => {
      const person = people[(position * 13 + i + 11) % people.length];
      const id = 'EV-' + position + '-' + (i + 1);
      const createdAt = new Date(+day - (18 * 86400 - i * 619) * 1000);
      return {
        id,
        eventSlug: slug,
        name: person.name,
        email: person.email,
        locale: person.locale,
        guests: 1,
        tokenHash: createHash('sha256')
          .update('guest-book/' + id)
          .digest('hex'),
        createdAt,
        confirmedAt: i < capacity ? createdAt : null,
        checkedAt: i < capacity && i % 4 !== 0 ? new Date(+day + i * 19000) : null,
      };
    });
    await tx.insert(eventBookings).values(entries).onConflictDoNothing();
  }
}
