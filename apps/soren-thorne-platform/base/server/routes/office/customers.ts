import type { FastifyInstance } from 'fastify';
import { and, eq, inArray, lte } from 'drizzle-orm';
import { z } from 'zod';
import { phoneKey } from '@st/shared/contracts/account';
import type {
  OfficeCustomer,
  OfficeCustomerDetail,
  OfficeCustomers,
} from '@st/shared/contracts/office';
import type { Reservation } from '@st/shared/types';
import type { Database } from '../../db/index.ts';
import { customers, products } from '../../db/schema.ts';
import { requestTime, staffSession } from '../../lib/session.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import { officeLineStatus, officeShop } from './reports-lines.ts';

type CustomerVendor = Pick<ShopSystemClient, 'purchases' | 'reservations' | 'shops'>;

const profileFields = {
  id: customers.id,
  name: customers.name,
  email: customers.email,
  phone: customers.phone,
  locale: customers.locale,
  homeShop: customers.homeShop,
  joinedAt: customers.joinedAt,
};
type CustomerRow = Pick<typeof customers.$inferSelect, keyof typeof profileFields>;
const query = z.object({
  q: z.string().trim().max(150).default(''),
  offset: z.coerce.number().int().min(0).default(0),
  size: z.coerce
    .number()
    .pipe(z.union([z.literal(25), z.literal(50)]))
    .default(25),
  sort: z.enum(['name', 'email', 'joined']).default('name'),
  dir: z.enum(['asc', 'desc']).default('asc'),
});
const params = z.object({ id: z.string().min(1).max(120) });

function toProfile(row: CustomerRow): OfficeCustomer {
  return { ...row, joinedAt: row.joinedAt.toISOString() };
}

function searchMatches(row: CustomerRow, phrase: string) {
  const text = phrase.toLowerCase();
  if ([row.name, row.email].some((value) => value.toLowerCase().includes(text))) return true;
  const digits = /^[+0-9().\s-]+$/.test(phrase) ? phoneKey(phrase) : '';
  return Boolean(digits && phoneKey(row.phone).includes(digits));
}

function customerReservation(customer: CustomerRow, row: Reservation) {
  if (row.email) return row.email.toLowerCase() === customer.email.toLowerCase();
  const phone = phoneKey(customer.phone);
  return Boolean(phone && phoneKey(row.phone) === phone);
}

export function registerOfficeCustomers(
  app: FastifyInstance,
  db: Database,
  vendor: CustomerVendor,
) {
  app.register(
    async (office) => {
      office.addHook('preHandler', async (request, reply) => {
        reply.header('cache-control', 'no-store');
        if (!(await staffSession(db, request, 'office')))
          return reply.code(401).send({ error: 'Sign in' });
      });

      office.get('/', async (request): Promise<OfficeCustomers> => {
        const at = requestTime(request);
        const { q, offset, size, sort, dir } = query.parse(request.query);
        const [accounts, shops] = await Promise.all([
          db
            .select(profileFields)
            .from(customers)
            .where(lte(customers.joinedAt, at))
            .orderBy(customers.name, customers.id),
          vendor.shops(at),
        ]);
        const matches = accounts.filter((row) => searchMatches(row, q));
        if (sort !== 'name' || dir !== 'asc') {
          const key = (row: CustomerRow) =>
            sort === 'joined'
              ? row.joinedAt.toISOString()
              : sort === 'email'
                ? row.email
                : row.name;
          matches.sort(
            (a, b) =>
              (dir === 'desc' ? -1 : 1) *
              key(a).localeCompare(key(b), 'en', { sensitivity: 'base', numeric: true }),
          );
        }
        return {
          rows: matches.slice(offset, offset + size).map(toProfile),
          shops: shops.map(officeShop),
          total: matches.length,
        };
      });

      office.get('/:id', async (request, reply) => {
        const at = requestTime(request);
        const { id } = params.parse(request.params);
        const [customer] = await db
          .select(profileFields)
          .from(customers)
          .where(and(eq(customers.id, id), lte(customers.joinedAt, at)));
        if (!customer) return reply.code(404).send({ error: 'Customer not found.' });

        const [history, purchases, shops] = await Promise.all([
          vendor.reservations(at),
          phoneKey(customer.phone) ? vendor.purchases(customer.phone, at) : Promise.resolve([]),
          vendor.shops(at),
        ]);
        const reservations = history.filter((row) => customerReservation(customer, row));
        const slugs = [
          ...new Set(
            [...reservations, ...purchases].flatMap((row) => row.items.map((item) => item.slug)),
          ),
        ];
        const records = slugs.length
          ? await db
              .select({ slug: products.slug, record: products.record })
              .from(products)
              .where(inArray(products.slug, slugs))
          : [];
        const names = new Map(records.map(({ slug, record }) => [slug, record.name]));
        const byId = new Map(shops.map((shop) => [shop.id, shop]));

        return {
          customer: toProfile(customer),
          shops: shops.map(officeShop),
          reservations: reservations
            .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
            .map(({ ref, createdAt, when, items }) => ({
              ref,
              createdAt,
              when,
              items: items.map((item) => ({
                ...item,
                name: names.get(item.slug) ?? item.slug,
                status: officeLineStatus(item, new Date(createdAt), at, byId.get(item.storeId)),
              })),
            })),
          purchases: [...purchases]
            .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
            .map(({ id, at, shopId, items }) => ({
              id,
              at,
              shopId,
              items: items.map((item) => ({ ...item, name: names.get(item.slug) ?? item.slug })),
            })),
        } satisfies OfficeCustomerDetail;
      });
    },
    { prefix: '/api/office/customers' },
  );
}
