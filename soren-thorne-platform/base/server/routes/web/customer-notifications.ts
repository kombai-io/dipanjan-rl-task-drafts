import type { FastifyInstance } from 'fastify';
import {
  emailTokenBody,
  newsletterSignup,
  notificationChanges,
  subscriberChanges,
} from '@st/shared/contracts/customer-notifications';
import { emptyBody, recordParams } from '@st/shared/contracts/service';
import type { Database } from '../../db/index.ts';
import {
  changeNewsletterByToken,
  customerNotificationPreferences,
  editNotificationPreferences,
  newsletterPreferenceByToken,
  requestNewsletter,
} from '../../db/queries/customer-notifications.ts';
import {
  beginDataExport,
  beginDeletion,
  confirmDeletion,
  exportDownload,
  latestDataExport,
} from '../../db/queries/customer-privacy.ts';
import { AttemptLimit } from '../../lib/rate-limit.ts';
import { requestTime } from '../../lib/session.ts';
import { queueCustomerMail, storefrontLink } from './customer-mail.ts';
import { accountViewer } from './customer-session.ts';

export function registerCustomerNotifications(app: FastifyInstance, db: Database) {
  const newsletterAttempts = new AttemptLimit(5, 15 * 60_000);
  const deletionAttempts = new AttemptLimit(5, 15 * 60_000);
  app.post('/api/web/newsletter', async (request, reply) => {
    const { email, locale } = newsletterSignup.parse(request.body);
    const at = requestTime(request);
    newsletterAttempts.take(email, at);
    const { token, locale: language, active } = await requestNewsletter(db, email, locale, at);
    const es = language === 'es';
    const path = active ? '/newsletter/preferences' : '/newsletter/confirm';
    await queueCustomerMail(
      db,
      {
        id: 'newsletter/' + token.slice(0, 24),
        name: 'Newsletter opt-in',
        recipient: email,
        locale: language,
        subject: active
          ? es
            ? 'Tus preferencias del boletín'
            : 'Your newsletter preferences'
          : es
            ? 'Confirma tu suscripción'
            : 'Confirm your newsletter subscription',
        body:
          (active
            ? es
              ? 'Aquí puedes revisar tus preferencias.'
              : 'You can review your preferences here.'
            : es
              ? 'Confirma tu correo para que podamos enviarte novedades de la tienda.'
              : 'Confirm your address so we can send you news from the shop.') +
          '\n\n' +
          storefrontLink(path + '#' + new URLSearchParams({ token })),
      },
      at,
    );
    return reply.code(204).send();
  });
  app.post('/api/web/newsletter/confirm', async (request, reply) => {
    reply.header('cache-control', 'no-store');
    const { token } = emailTokenBody.parse(request.body);
    return changeNewsletterByToken(db, token, requestTime(request));
  });
  app.post('/api/web/newsletter/preferences', async (request, reply) => {
    reply.header('cache-control', 'no-store');
    const { token } = emailTokenBody.parse(request.body);
    return newsletterPreferenceByToken(db, token, requestTime(request));
  });
  app.patch('/api/web/newsletter/preferences', async (request, reply) => {
    reply.header('cache-control', 'no-store');
    const { token, ...input } = subscriberChanges.parse(request.body);
    return changeNewsletterByToken(db, token, requestTime(request), input);
  });
  app.get('/api/web/account/notifications', async (request, reply) => {
    const customer = await accountViewer(db, request, reply);
    return customerNotificationPreferences(db, customer, requestTime(request));
  });
  app.patch('/api/web/account/notifications', async (request, reply) => {
    const customer = await accountViewer(db, request, reply);
    return editNotificationPreferences(
      db,
      customer,
      notificationChanges.parse(request.body),
      requestTime(request),
    );
  });
  app.get('/api/web/account/exports', async (request, reply) => {
    const customer = await accountViewer(db, request, reply);
    return latestDataExport(db, customer.id, requestTime(request));
  });
  app.post('/api/web/account/exports', async (request, reply) => {
    const customer = await accountViewer(db, request, reply);
    emptyBody.parse(request.body);
    const result = await beginDataExport(db, customer, requestTime(request));
    return reply.code(201).send(result);
  });
  app.get('/api/web/account/exports/:id/download', async (request, reply) => {
    const customer = await accountViewer(db, request, reply);
    const { id } = recordParams.parse(request.params);
    const document = await exportDownload(db, customer.id, id, requestTime(request));
    reply.header('content-disposition', 'attachment; filename="soren-thorne-account.json"');
    return document;
  });
  app.post('/api/web/account/delete', async (request, reply) => {
    const customer = await accountViewer(db, request, reply);
    emptyBody.parse(request.body);
    const at = requestTime(request);
    deletionAttempts.take(customer.id, at);
    const token = await beginDeletion(db, customer, at);
    const es = customer.locale === 'es';
    await queueCustomerMail(
      db,
      {
        id: 'delete-account/' + token.slice(0, 24),
        name: 'Account deletion confirmation',
        recipient: customer.email,
        locale: customer.locale,
        subject: es ? 'Confirma que quieres eliminar tu cuenta' : 'Confirm your account deletion',
        body:
          (es
            ? 'Si pediste eliminar tu cuenta, abre este enlace y confirma. Caduca en 24 horas.'
            : 'If you asked to delete your account, open this link and confirm. It expires in 24 hours.') +
          '\n\n' +
          storefrontLink('/account/delete/confirm#' + new URLSearchParams({ token })),
      },
      at,
    );
    return reply.code(204).send();
  });
  app.post('/api/web/account/delete/confirm', async (request, reply) => {
    const { token } = emailTokenBody.parse(request.body);
    await confirmDeletion(db, token, requestTime(request));
    return reply.code(204).send();
  });
}
