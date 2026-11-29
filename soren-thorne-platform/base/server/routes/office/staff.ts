import type { FastifyInstance } from 'fastify';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import type { OfficeStaff, OfficeStaffDetail } from '@st/shared/contracts/office';
import type { Database } from '../../db/index.ts';
import { staff } from '../../db/schema.ts';
import { requestTime, staffSession } from '../../lib/session.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import { officeShop } from './reports-lines.ts';

const staffParams = z.object({ id: z.string().email().toLowerCase() });

export function registerOfficeStaff(
  app: FastifyInstance,
  db: Database,
  vendor: Pick<ShopSystemClient, 'shops'>,
) {
  app.register(
    async (office) => {
      office.addHook('preHandler', async (request, reply) => {
        reply.header('cache-control', 'no-store');
        if (!(await staffSession(db, request, 'office')))
          return reply.code(401).send({ error: 'Sign in' });
      });

      office.get('/', async (request): Promise<OfficeStaff> => {
        const [rows, shops] = await Promise.all([
          db.select().from(staff).orderBy(staff.name, staff.email),
          vendor.shops(requestTime(request)),
        ]);
        return { rows, shops: shops.map(officeShop) };
      });

      office.get('/:id', async (request, reply) => {
        const { id } = staffParams.parse(request.params);
        const [member] = await db.select().from(staff).where(eq(staff.email, id));
        if (!member) return reply.code(404).send({ error: 'Staff member not found.' });
        const shop = member.shopId
          ? (await vendor.shops(requestTime(request))).find((shop) => shop.id === member.shopId)
          : undefined;
        return {
          member,
          shop: shop ? officeShop(shop) : null,
        } satisfies OfficeStaffDetail;
      });
    },
    { prefix: '/api/office/staff' },
  );
}
