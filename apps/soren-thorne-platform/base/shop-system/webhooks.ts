import type { FastifyInstance } from 'fastify';
import type { Ledger } from './ledger.ts';
import { postWebhook } from './webhook-outbox.ts';

const every = 1000;
const pageSize = 25;

export function registerShopWebhooks(
  app: FastifyInstance,
  ledger: Ledger,
  options: { url: string; secret: string },
) {
  const shutdown = new AbortController();
  let interval: ReturnType<typeof setInterval> | undefined;
  let pending: Promise<void> | undefined;
  async function sendBatch() {
    const rows = ledger.pendingWebhooks(Date.now(), pageSize);
    for (const delivery of rows) {
      if (shutdown.signal.aborted) return;
      const result = await postWebhook(
        options.url,
        options.secret,
        delivery.event,
        AbortSignal.any([shutdown.signal, AbortSignal.timeout(3000)]),
      );
      if (!shutdown.signal.aborted)
        ledger.resolveWebhook(delivery.event.id, delivery.attempts, result, Date.now());
    }
  }
  function tick() {
    if (!pending && !shutdown.signal.aborted) {
      pending = sendBatch()
        .catch((error) => app.log.error(error))
        .finally(() => {
          pending = undefined;
        });
    }
  }
  app.addHook('onReady', async () => {
    interval = setInterval(tick, every);
    interval.unref();
    tick();
  });
  app.addHook('onClose', async () => {
    if (interval) clearInterval(interval);
    shutdown.abort();
    await pending;
  });
}
