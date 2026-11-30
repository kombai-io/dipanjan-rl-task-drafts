import { mediaPage, saveMedia } from '../../db/queries/media-library.ts';
import { translationCsvRow, translationHeaders } from '@st/shared/contracts/translation';
import {
  translationFields,
  translationSelection,
  translationPage,
  importTranslations,
} from '../../db/queries/translation-work.ts';
import { reconciliationDay, reconciliationRange } from '@st/shared/contracts/reconciliation';
import { platformRegister, reconcileDays, tillRegister } from '../../db/queries/reconciliation.ts';
import { bookList, bookHistory, bookChoices, changeBook } from '../../db/queries/lookbooks.ts';
import { slugParams } from '@st/shared/contracts/service';
import { encodeCsv } from '@st/shared/csv';
import { clockParams } from '@st/shared/contracts/service';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { Database } from '../../db/index.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';
import { requestTime, staffSession } from '../../lib/session.ts';
import { ApiError } from '../../lib/errors.ts';
import { attendance, attendancePage, setCapacity } from '../../db/queries/office-events.ts';
import { eventSlugParams, capacityEdit } from '@st/shared/contracts/office-work';
import { auditHistory } from '../../db/queries/office-system.ts';
import { rotaSheet, updateRota } from '../../db/queries/office-rota.ts';
import { campaigns, editCampaign, subscribersPage } from '../../db/queries/office-newsletter.ts';
import { studioHistory, changeStudio } from '../../db/queries/office-studio.ts';
import { tradingReport } from '../../db/queries/office-trading.ts';
import { merchSheet, bulkMerch, undoBulk } from '../../db/queries/office-merch.ts';
export function registerOfficeWork(app: FastifyInstance, db: Database, vendor: ShopSystemClient) {
  app.register(
    async (office) => {
      const people = new WeakMap<
        FastifyRequest,
        NonNullable<Awaited<ReturnType<typeof staffSession>>>
      >();
      office.addHook('preHandler', async (req, reply) => {
        reply.header('cache-control', 'no-store');
        const actor = await staffSession(db, req, 'office');
        if (!actor) throw new ApiError(401, 'SIGN_IN', 'Sign in to the back office.');
        people.set(req, actor);
      });
      const actor = (req: FastifyRequest) => people.get(req)!;
      office.get('/media', (req) => mediaPage(db, req.query, requestTime(req)));
      office.post('/media', (req) => saveMedia(db, req.body, actor(req).email, requestTime(req)));
      office.get('/translations', (req) => translationPage(db, req.query, requestTime(req)));
      office.get('/translations/fields', (req) => {
        clockParams.parse(req.query);
        return translationFields(db, requestTime(req));
      });
      office.get('/translations/export', async (req, reply) => {
        const { rows } = await translationSelection(db, req.query, requestTime(req));
        return reply
          .type('text/csv;charset=utf-8')
          .header('content-disposition', 'attachment; filename="shop-translations.csv"')
          .send(encodeCsv([translationHeaders, ...rows.map(translationCsvRow)]));
      });
      office.post('/translations', (req) =>
        importTranslations(db, req.body, actor(req).email, requestTime(req)),
      );
      office.get('/merch', (req) => merchSheet(db, requestTime(req)));
      office.get('/merch/stock', async (req) => {
        const at = requestTime(req);
        const [live, locations] = await Promise.all([vendor.stock(at), vendor.shops(at)]);
        return {
          stock: live.stock,
          shops: locations.filter((s) => s.status === 'open').map(({ id, name }) => ({ id, name })),
        };
      });
      office.post('/merch', (req) => bulkMerch(db, req.body, actor(req).email, requestTime(req)));
      office.post('/merch/undo', (req) =>
        undoBulk(db, req.body, actor(req).email, requestTime(req)),
      );
      office.get('/reconciliation/platform', (req) =>
        platformRegister(db, reconciliationDay.parse(req.query).day, requestTime(req)),
      );
      office.get('/reconciliation/till', (req) =>
        tillRegister(vendor, reconciliationDay.parse(req.query).day, requestTime(req)),
      );
      office.get('/reconciliation/range', (req) => {
        const { to, days } = reconciliationRange.parse(req.query);
        return reconcileDays(db, vendor, to, days, requestTime(req));
      });
      office.get('/trading', (req) => tradingReport(db, vendor, req.query, requestTime(req)));
      office.get('/lookbooks', (req) => bookList(db, requestTime(req)));
      office.get('/lookbook-pieces', (req) => {
        requestTime(req);
        return bookChoices(db);
      });
      office.get('/lookbooks/:slug', async (req) => ({
        editions: await bookHistory(db, slugParams.parse(req.params).slug, requestTime(req)),
      }));
      office.post('/lookbooks/:slug', (req) =>
        changeBook(
          db,
          slugParams.parse(req.params).slug,
          req.body,
          actor(req).email,
          requestTime(req),
        ),
      );
      office.get('/studio/:type/:id', (req) => studioHistory(db, req.params, requestTime(req)));
      for (const op of ['draft', 'schedule', 'restore', 'publish'] as const)
        office.post('/studio/:type/:id/' + op, (req) =>
          changeStudio(db, req.params, req.body, op, actor(req).email, requestTime(req)),
        );
      office.get('/newsletter/campaigns', (req) => campaigns(db, requestTime(req)));
      office.post('/newsletter/campaigns', (req) =>
        editCampaign(db, req.body, actor(req).email, requestTime(req)),
      );
      office.get('/newsletter/subscribers', (req) =>
        subscribersPage(db, req.query, requestTime(req)),
      );
      office.get('/rota', (req) => rotaSheet(db, req.query, requestTime(req)));
      for (const op of ['shift', 'cover', 'decision'] as const)
        office.post('/rota/' + op, (req) =>
          updateRota(db, req.query, req.body, op, actor(req).email, requestTime(req)),
        );
      office.get('/audit', (req) => {
        if (!['engineering', 'developer', 'owner'].includes(actor(req).role))
          throw new ApiError(403, 'ROLE', 'Owner or developer access is required.');
        return auditHistory(db, req.query, requestTime(req));
      });
      office.get('/events/:slug', (req) =>
        attendancePage(db, eventSlugParams.parse(req.params).slug, requestTime(req), req.query),
      );
      office.get('/events/:slug/export', async (req, reply) => {
        clockParams.parse(req.query);
        const { slug } = eventSlugParams.parse(req.params);
        const { entries } = await attendance(db, slug, requestTime(req));
        return reply
          .type('text/csv;charset=utf-8')
          .header('content-disposition', 'attachment; filename="attendance.csv"')
          .send(
            encodeCsv([
              ['Name', 'Email', 'Party', 'Status', 'Arrival'],
              ...entries.map((r) => [r.name, r.email, r.guests, r.status, r.checkedAt]),
            ]),
          );
      });
      office.put('/events/:slug/capacity', (req) => {
        const { capacity, revision } = capacityEdit.parse(req.body);
        return setCapacity(
          db,
          eventSlugParams.parse(req.params).slug,
          capacity,
          revision,
          actor(req).email,
          requestTime(req),
        );
      });
    },
    { prefix: '/api/office/work' },
  );
}
