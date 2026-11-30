import { registerVendorWebhook } from './hooks/shop-system.ts';
import { registerDeskOperations } from './desk/operations.ts';
import { registerCustomerServices } from './web/customer-services.ts';
import { registerProvider } from './provider.ts';
import { registerSystemJobs } from './system.ts';
import { registerReservationChange } from './web/customer-reservation.ts';
import { registerOfficeWork } from './office/work.ts';
import { registerOfficeCatalog } from './office/catalog.ts';
import { registerOfficeContent } from './office/content.ts';
import { registerWebEditorial } from './web/editorial.ts';
import { registerOfficeCustomers } from './office/customers.ts';
import { registerOfficeReports } from './office/reports.ts';
import { registerOfficeStaff } from './office/staff.ts';
import type { FastifyInstance } from 'fastify';
import { catalogPageQuery } from '@st/shared/contracts/web';
import { catalogPage, listProducts } from '../db/queries/catalog.ts';
import { events } from '../db/schema.ts';
import type { Database } from '../db/index.ts';
import type { ShopSystemClient } from '../shop-system/client.ts';
import { requestTime } from '../lib/session.ts';
import { registerWebCatalog } from './web/catalog.ts';
import { registerHems } from './desk/hems.ts';
import { registerDesk } from './desk/today.ts';
import { registerOfficeMessages } from './office/messages-preview.ts';
import { registerMessageRun } from './office/send-due.ts';
import { registerAccount } from './web/account.ts';
import { registerSessions } from './sessions.ts';

export function registerPlatformRoutes(
  app: FastifyInstance,
  db: Database,
  vendor: ShopSystemClient,
) {
  registerVendorWebhook(app, db);
  registerProvider(app, db);
  registerSystemJobs(app, db);
  registerDeskOperations(app, db, vendor);
  registerCustomerServices(app, db, vendor);
  registerOfficeWork(app, db, vendor);
  registerReservationChange(app, db, vendor);
  registerOfficeCatalog(app, db);
  registerOfficeContent(app, db);
  registerWebEditorial(app, db);
  registerSessions(app, db);
  registerAccount(app, db, vendor);
  registerOfficeMessages(app, db, vendor);
  registerMessageRun(app, db, vendor);
  registerOfficeCustomers(app, db, vendor);
  registerOfficeReports(app, db, vendor);
  registerOfficeStaff(app, db, vendor);
  registerHems(app, db, vendor);
  registerDesk(app, db, vendor);
  registerWebCatalog(app, db, vendor);
  app.get('/api/web/catalog', async (req) => {
    requestTime(req);
    const { page, pageSize } = catalogPageQuery.parse(req.query);
    return page ? catalogPage(db, page, pageSize) : listProducts(db);
  });
  app.get('/api/web/events', async (req) => {
    requestTime(req);
    return (await db.select().from(events).orderBy(events.position)).map((row) => row.record);
  });
}
