import { recipientFilters, recipientPage, recipientsAt } from './recipients.ts';
import Fastify from 'fastify';
import { timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { z, ZodError } from 'zod';
import {
  providerEnvelope,
  providerInbox,
  providerAt,
  providerId,
  providerSecret,
  providerRetryInput,
} from '@st/shared/contracts/provider';
import { ProviderStore } from './store.ts';
import { ProviderError } from './delivery.ts';
import { inboxPage, messagePage, suppressionPage, viewerProblem } from './inbox.ts';
export function createProvider(
  store: ProviderStore,
  clock: () => Date,
  secret = providerSecret(),
  syncReceipts?: (id: string, at: Date) => Promise<unknown>,
) {
  const app = Fastify({ bodyLimit: 512000 });
  const queryTime = z.object({ asOf: providerAt.optional() });
  const time = (params: unknown) => {
    const at = queryTime.parse(params).asOf;
    return at ? new Date(at) : clock();
  };
  app.addHook('onRequest', async (req, res) => {
    res
      .header('cache-control', 'no-store')
      .header('x-content-type-options', 'nosniff')
      .header('referrer-policy', 'no-referrer')
      .header(
        'content-security-policy',
        "default-src 'none'; style-src 'self'; form-action 'self'; frame-ancestors 'none'",
      );
    if (!req.url.startsWith('/v1/')) return;
    const key = Buffer.from(String(req.headers['x-messaging-key'] ?? ''));
    const expected = Buffer.from(secret);
    if (key.length !== expected.length || !timingSafeEqual(key, expected))
      throw new ProviderError(401, 'unauthorized', 'A provider key is required.');
  });
  app.setErrorHandler((error, req, res) => {
    if (req.url.startsWith('/inbox')) {
      const validation = error instanceof ZodError;
      const status = validation ? 422 : error instanceof ProviderError ? error.statusCode : 500;
      const details = validation
        ? error.issues.map((i) => i.path.join('.') + ' · ' + i.message)
        : error instanceof ProviderError
          ? [error.message]
          : [];
      const params = queryTime.safeParse(req.query);
      return res
        .code(status)
        .type('text/html; charset=utf-8')
        .send(viewerProblem(status, details, params.success ? params.data.asOf : undefined));
    }

    if (error instanceof ZodError)
      return res.code(422).send({
        error: {
          code: 'validation',
          message: 'Check the message fields.',
          fields: Object.fromEntries(error.issues.map((i) => [i.path.join('.'), i.message])),
        },
      });
    if (error instanceof ProviderError)
      return res
        .code(error.statusCode)
        .send({ error: { code: error.code, message: error.message } });
    return res.code(500).send({
      error: { code: 'provider_error', message: 'The provider could not complete the request.' },
    });
  });
  app.get('/health', async () => ({ ready: true }));
  app.post('/v1/messages', async (req, res) => {
    const input = providerEnvelope.parse(req.body);
    if (req.headers['idempotency-key'] !== input.id)
      throw new ProviderError(
        422,
        'missing_key',
        'Supply the message reference as the idempotency key.',
      );
    const result = store.submit(input);
    return res.code(result.created ? 201 : 200).send({ id: result.id, clientId: input.id });
  });
  app.get('/v1/messages', async (req) =>
    store.inbox(providerInbox.parse(req.query), time(req.query)),
  );
  app.get('/v1/messages/:id', async (req) => {
    const at = time(req.query),
      report = store.report(providerId.parse(req.params).id, at);
    await syncReceipts?.(report.message.id, at);
    return report;
  });
  app.post('/v1/messages/:id/retry', async (req, res) => {
    const { id } = providerId.parse(req.params),
      { eventId, at } = providerRetryInput.parse(req.body);
    if (req.headers['idempotency-key'] !== eventId)
      throw new ProviderError(422, 'missing_key', 'Use the failed receipt as the retry key.');
    return res.send(store.retry(id, eventId, new Date(at)));
  });
  app.get('/v1/suppressions', async (req) => store.suppressions(time(req.query)));
  app.get('/', async (_req, res) => res.redirect('/inbox'));
  app.get('/inbox/styles.css', async (_req, res) => {
    const tokens = readFileSync(
      createRequire(import.meta.url).resolve('@st/ui/tokens.css'),
      'utf8',
    );
    return res.type('text/css').send(
      tokens +
        readFileSync(
          createRequire(import.meta.url)
            .resolve('@st/messaging/package.json')
            .replace(/package\.json$/, 'inbox.css'),
          'utf8',
        ),
    );
  });
  app.get('/inbox', async (req, res) => {
    const params = Object.fromEntries(
      Object.entries(req.query as object).filter(([, v]) => v !== ''),
    );
    const filter = providerInbox.parse(params);
    return res
      .type('text/html; charset=utf-8')
      .send(inboxPage(filter, store.inbox(filter, time(params))));
  });
  app.get('/inbox/recipients', async (req, res) => {
    const params = Object.fromEntries(
      Object.entries(req.query as object).filter(([, v]) => v !== ''),
    );
    const filters = recipientFilters.parse(params);
    return res
      .type('text/html; charset=utf-8')
      .send(recipientPage(filters, recipientsAt(store.db, filters, time(params))));
  });
  app.get('/inbox/messages/:id', async (req, res) => {
    const report = store.report(providerId.parse(req.params).id, time(req.query));
    return res
      .type('text/html; charset=utf-8')
      .send(
        messagePage(
          report,
          store.callbacks(report.message.id),
          store.callbackHistory(report.message.id, time(req.query)),
        ),
      );
  });
  app.get('/inbox/suppressions', async (req, res) =>
    res.type('text/html; charset=utf-8').send(suppressionPage(store.suppressions(time(req.query)))),
  );
  return app;
}
