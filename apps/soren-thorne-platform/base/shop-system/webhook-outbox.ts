import { createHmac } from 'node:crypto';
import {
  shopWebhookClockHeader,
  shopWebhookHeader,
  shopWebhookPayload,
  type ShopWebhookEvent,
} from '@st/shared/contracts/shop-webhooks';

export type WebhookDelivery = {
  event: ShopWebhookEvent;
  attempts: number;
  nextAttemptAt: number;
  deliveredAt?: number;
  exhaustedAt?: number;
  lastError?: string;
};
export type AttemptResult =
  { delivered: true } | { delivered: false; error: string; retryAfterMs?: number };
export const maxWebhookAttempts = 10;
const windowMs = 12 * 60 * 60 * 1000;

export function updatedWebhook(
  row: WebhookDelivery,
  result: AttemptResult,
  now: number,
): WebhookDelivery {
  const attempts = row.attempts + 1;
  if (result.delivered) return { event: row.event, attempts, nextAttemptAt: now, deliveredAt: now };
  const delay = Math.max(Math.min(600_000, 2000 * 2 ** (attempts - 1)), result.retryAfterMs ?? 0);
  const nextAttemptAt = now + Math.min(windowMs, delay);
  return {
    ...row,
    attempts,
    nextAttemptAt,
    lastError: result.error,
    ...(attempts >= maxWebhookAttempts && { exhaustedAt: now }),
  };
}

function retryAfter(value: string | null, now: number) {
  if (!value) return;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(value);
  if (Number.isFinite(date)) return Math.max(0, date - now);
}

export async function postWebhook(
  target: string,
  secret: string,
  event: ShopWebhookEvent,
  signal: AbortSignal,
  now = Date.now(),
): Promise<AttemptResult> {
  const payload = shopWebhookPayload(event);
  const timestamp = String(Math.floor(now / 1000));
  const signature = createHmac('sha256', secret)
    .update(timestamp + '.' + payload)
    .digest('hex');
  try {
    const response = await fetch(target, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        [shopWebhookClockHeader]: timestamp,
        [shopWebhookHeader]: 'sha256=' + signature,
      },
      body: payload,
      signal,
    });
    await response.body?.cancel();
    if (response.ok) return { delivered: true };
    return {
      delivered: false,
      error: 'Webhook returned HTTP ' + response.status,
      retryAfterMs: retryAfter(response.headers.get('retry-after'), now),
    };
  } catch {
    return { delivered: false, error: 'Webhook receiver was unavailable.' };
  }
}
