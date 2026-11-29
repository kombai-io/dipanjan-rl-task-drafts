import { and, eq, lte } from 'drizzle-orm';
import { phoneKey } from '@st/shared/contracts/account';
import type { Reservation } from '@st/shared/types';
import { customers } from '../schema.ts';
import type { Database } from '../index.ts';

const summary = {
  id: customers.id,
  name: customers.name,
  email: customers.email,
  phone: customers.phone,
};
type Customer = { id: string; name: string; phone: string; email?: string };

function guest(row: Reservation): Customer {
  return { id: 'guest-' + row.ref, name: row.name, email: row.email, phone: row.phone };
}

export async function findDeskCustomer(
  db: Database,
  id: string,
  at: Date,
  reservations: () => Promise<Reservation[]>,
) {
  if (id.startsWith('guest-')) {
    const record = (await reservations()).find((row) => row.ref === id.slice(6));
    return record && guest(record);
  }
  const [customer] = await db
    .select(summary)
    .from(customers)
    .where(and(eq(customers.id, id), lte(customers.joinedAt, at)));
  return customer;
}

export async function deskCustomerDirectory(db: Database, at: Date, reservations: Reservation[]) {
  const members = await db
    .select(summary)
    .from(customers)
    .where(lte(customers.joinedAt, at))
    .orderBy(customers.name);
  const withMobile = new Set(members.map((customer) => phoneKey(customer.phone)));
  const guests: Customer[] = [];
  for (const row of [...reservations].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  )) {
    const phone = phoneKey(row.phone);
    if (withMobile.has(phone)) continue;
    withMobile.add(phone);
    guests.push(guest(row));
  }
  return [...members, ...guests];
}

export function customerMatches(customer: Customer, q: string) {
  const text = q.toLowerCase();
  const phone = /^\+?[0-9().\s-]+$/.test(q) && phoneKey(q);
  return (
    (phone && phoneKey(customer.phone).includes(phone)) ||
    customer.name.toLowerCase().includes(text) ||
    Boolean(customer.email?.toLowerCase().includes(text))
  );
}
