import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { eq } from 'drizzle-orm';
import { refParams, recordParams, emptyBody } from '@st/shared/contracts/service';
import { reservationList, purchaseList, alertList, alertChanges } from '@st/shared/contracts/web';
import {
  belongsTo,
  withoutCode,
  readProfile,
  reservationPage,
  purchasePage,
  alertPage,
} from '../../db/queries/account.ts';
import { recordAudit } from '../../db/queries/audit.ts';
import { ApiError } from '../../lib/errors.ts';
import { accountProfile, phoneKey, updateAccountProfile } from '@st/shared/contracts/account';
import type { CustomerProfile } from '@st/shared/contracts/session';
import { holdCutoff, recordedPickupWindow } from '@st/shared/contracts/customer-reservation';
import type { Database } from '../../db/index.ts';
import { customers } from '../../db/schema.ts';
import { setAccountNewsletter } from '../../db/queries/customer-notifications.ts';
import { customerSession, requestTime } from '../../lib/session.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import { registerSavedPieces } from '../saved-pieces.ts';
import { registerAccountSignIn, type DeliverAccountLink } from './account-sign-in.ts';

type AccountVendor = Pick<
  ShopSystemClient,
  'alerts' | 'purchases' | 'reservations' | 'cancelReservation' | 'shops' | 'reviseAlert'
>;

export function registerAccount(
  app: FastifyInstance,
  db: Database,
  vendor: AccountVendor,
  deliverLink?: DeliverAccountLink,
) {
  registerAccountSignIn(app, db, deliverLink);
  registerSavedPieces(app, db);

  async function customer(req: FastifyRequest, res: FastifyReply) {
    res.header('cache-control', 'no-store');
    const user = await customerSession(db, req);
    if (!user) res.code(401).send({ error: 'Sign in' });
    return user;
  }

  async function ownedReservation(req: FastifyRequest, user: CustomerProfile, at: Date) {
    const { ref } = refParams.parse(req.params);
    return (await vendor.reservations(at)).find((row) => row.ref === ref && belongsTo(user, row));
  }

  app.get('/api/web/account/profile', async (req, res) => {
    const user = await customer(req, res);
    if (user) return readProfile(db, user, requestTime(req));
  });
  app.patch('/api/web/account/profile', async (req, res) => {
    const user = await customer(req, res);
    if (!user) return;
    const at = requestTime(req);
    const { newsletter, savedSizes, ...changes } = updateAccountProfile.parse(req.body);
    const updated = await db.transaction(async (tx) => {
      const before = await readProfile(tx, user, at);
      const [profile] = await tx
        .update(customers)
        .set({ ...changes, savedSizes: [...new Set(savedSizes)] })
        .where(eq(customers.id, user.id))
        .returning();
      if (newsletter !== before.newsletter || (newsletter && profile.locale !== before.locale)) {
        await setAccountNewsletter(tx, user.email, profile.locale, newsletter, at);
      }
      await recordAudit(tx, {
        actor: user.id,
        entity: 'profile',
        entityId: user.id,
        action: 'update',
        at,
        before,
        after: accountProfile.parse({ ...profile, newsletter }),
      });
      return profile;
    });
    return accountProfile.parse({ ...updated, newsletter });
  });

  app.get('/api/web/account/reservations', async (req, res) => {
    const user = await customer(req, res);
    if (!user) return;
    const at = requestTime(req);
    const options = reservationList.parse(req.query);
    const rows = (await vendor.reservations(at)).filter((row) => belongsTo(user, row));
    if (!options.page)
      return rows
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .map(withoutCode);
    const home = (await vendor.shops(at)).find((shop) => shop.id === 'red-hook');
    if (!home) throw new ApiError(502, 'SHOP_UNAVAILABLE', 'Pickup details unavailable');
    return reservationPage(rows, options, at, home);
  });
  app.get('/api/web/account/reservations/:ref', async (req, res) => {
    const user = await customer(req, res);
    if (!user) return;
    const row = await ownedReservation(req, user, requestTime(req));
    return row ? withoutCode(row) : res.code(404).send({ error: 'Reservation not found' });
  });
  app.post('/api/web/account/reservations/:ref/cancel', async (req, res) => {
    const user = await customer(req, res);
    if (!user) return;
    const at = requestTime(req);
    emptyBody.parse(req.body);
    const row = await ownedReservation(req, user, at);
    if (!row) return res.code(404).send({ error: 'Reservation not found' });
    const open = row.items.some(
      (item) => !item.collectedAt && !item.releasedAt && !item.cancelledAt,
    );
    if (!open && row.items.some((item) => item.cancelledAt)) return withoutCode(row);
    const home = (await vendor.shops(at)).find((shop) => shop.id === 'red-hook');
    if (!home) return res.code(502).send({ error: 'Pickup details unavailable' });
    const collectBy = holdCutoff(recordedPickupWindow(row, home));
    if (!open || at >= collectBy) return res.code(409).send({ error: 'Reservation is closed' });
    const after = withoutCode(await vendor.cancelReservation(row.ref, at));
    await recordAudit(db, {
      actor: user.id,
      entity: 'reservation',
      entityId: row.ref,
      action: 'cancel',
      at,
      before: withoutCode(row),
      after,
    });
    return after;
  });

  app.get('/api/web/account/purchases', async (req, res) => {
    const user = await customer(req, res);
    if (!user) return;
    const options = purchaseList.parse(req.query);
    const rows = phoneKey(user.phone) ? await vendor.purchases(user.phone, requestTime(req)) : [];
    return options.page
      ? purchasePage(rows, options)
      : rows.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  });
  app.get('/api/web/account/alerts', async (req, res) => {
    const user = await customer(req, res);
    if (!user) return;
    const options = alertList.parse(req.query);
    const rows = await vendor.alerts(user.email, requestTime(req));
    return options.page
      ? alertPage(rows, options)
      : rows.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  });

  async function reviseAlert(req: FastifyRequest, res: FastifyReply, remove: boolean) {
    const user = await customer(req, res);
    if (!user) return;
    const at = requestTime(req);
    const { id } = recordParams.parse(req.params);
    const size = remove ? null : alertChanges.parse(req.body).size;
    if (remove) emptyBody.parse(req.body);
    const before = (await vendor.alerts(user.email, at)).find((alert) => alert.id === id);
    if (!before) throw new ApiError(404, 'ALERT_NOT_FOUND', 'Alert not found.');
    try {
      const { alert } = await vendor.reviseAlert(id, user.email, size, at);
      await recordAudit(db, {
        actor: user.id,
        action: remove ? 'unsubscribe' : 'change-size',
        entity: 'alert',
        entityId: id,
        at,
        before,
        after: alert,
      });
      return remove ? res.code(204).send() : alert;
    } catch (error) {
      if (
        error instanceof Error &&
        'statusCode' in error &&
        (error.statusCode === 400 || error.statusCode === 409)
      ) {
        throw new ApiError(error.statusCode, 'ALERT_SIZE', error.message, { size: error.message });
      }
      throw error;
    }
  }
  app.patch('/api/web/account/alerts/:id', (req, res) => reviseAlert(req, res, false));
  app.delete('/api/web/account/alerts/:id', (req, res) => reviseAlert(req, res, true));
}
