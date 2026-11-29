import type { FastifyInstance } from 'fastify';
import type { Database } from '../../db/index.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import { registerCustomerRetail } from './customer-retail.ts';
import { registerCustomerEvents } from './customer-events.ts';
import { registerCustomerNotifications } from './customer-notifications.ts';
import { registerCustomerFit } from './customer-fit.ts';
import { eventMailer } from './customer-mail.ts';

export function registerCustomerServices(
  app: FastifyInstance,
  db: Database,
  vendor: ShopSystemClient,
) {
  registerCustomerFit(app, db);
  registerCustomerRetail(app, db, vendor);
  registerCustomerEvents(app, db, vendor, eventMailer(db, vendor));
  registerCustomerNotifications(app, db);
}
