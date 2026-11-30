import { z } from 'zod';
import { identifier } from './service.ts';
import { instant } from './vendor.ts';

const piece = z.object({
  slug: identifier,
  size: identifier,
  qty: z.number().int().positive().safe(),
});
const base = z.object({ id: z.string().uuid(), at: instant, shop: identifier, ref: identifier });
const receivedPiece = piece.extend({
  qty: z.number().int().nonnegative().safe(),
  damaged: z.number().int().nonnegative().safe(),
});
export const shopWebhookEvent = z.discriminatedUnion('type', [
  base.extend({ type: z.literal('sale'), lines: piece.array().min(1).max(500) }),
  base.extend({
    type: z.literal('delivery'),
    po: identifier,
    lines: receivedPiece.array().min(1).max(500),
  }),
]);
export type ShopWebhookEvent = z.infer<typeof shopWebhookEvent>;
export const shopWebhookHeader = 'x-shop-webhook-signature';
export const shopWebhookClockHeader = 'x-shop-webhook-timestamp';
export const defaultShopWebhookSecret = 'soren-thorne-local-shop-webhooks';

export function shopWebhookPayload(event: ShopWebhookEvent) {
  return JSON.stringify(shopWebhookEvent.parse(event));
}
