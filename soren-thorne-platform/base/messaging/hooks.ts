import { createHmac } from 'node:crypto';
import type { ProviderEvent } from '@st/shared/contracts/provider';
import { webhookSecret } from '@st/shared/contracts/provider';
import type { ProviderStore } from './store.ts';
export function signature(event: ProviderEvent, secret = webhookSecret()) {
  return createHmac('sha256', secret).update(JSON.stringify(event)).digest('hex');
}
export async function dispatchReceipts(
  store: ProviderStore,
  at: Date,
  url: string,
  request: typeof fetch = fetch,
  messageId?: string,
  transportNow: () => Date = () => at,
) {
  const claimed = store.claim(at, 25, messageId, transportNow());
  let acknowledged = 0;
  for (const item of claimed) {
    let code: number | undefined, retryAfter: number | undefined;
    try {
      const response = await request(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-st-signature': signature(item.event) },
        body: JSON.stringify(item.event),
        signal: AbortSignal.timeout(5000),
      });
      code = response.status;
      const retry = response.headers.get('retry-after');
      if (retry) {
        const seconds = Number(retry);
        retryAfter = Number.isFinite(seconds)
          ? Math.max(0, seconds * 1000)
          : Math.max(0, Date.parse(retry) - +transportNow());
        if (!Number.isFinite(retryAfter)) retryAfter = undefined;
      }
      await response.body?.cancel();
      if (!response.ok) throw new Error('Webhook returned ' + response.status);
      store.finish(item.event.id, item.lease, transportNow(), undefined, code);
      acknowledged++;
    } catch (error) {
      store.finish(
        item.event.id,
        item.lease,
        transportNow(),
        error instanceof Error ? error.message : 'Delivery endpoint unavailable',
        code,
        retryAfter,
      );
    }
  }
  return { attempted: claimed.length, acknowledged };
}
export function startCallbacks(store: ProviderStore, now: () => Date, url: string) {
  let work: Promise<unknown> | undefined;
  const tick = () => {
    work ??= dispatchReceipts(store, now(), url, fetch, undefined, () => new Date())
      .catch((error) => console.error('Delivery receipts:', error))
      .finally(() => {
        work = undefined;
      });
  };
  const timer = setInterval(tick, 1000);
  timer.unref();
  tick();
  return async () => {
    clearInterval(timer);
    await work;
  };
}
