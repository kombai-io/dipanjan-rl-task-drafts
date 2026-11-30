import { z } from 'zod';
import { purchaseRecord } from './account.ts';
import { clockParams, day, identifier } from './service.ts';
import { instant, writeTime } from './vendor.ts';

const shop = identifier;
const quantity = z.number().int().min(0).max(10_000);
const positive = quantity.min(1);
const cents = z.number().int().min(0).max(10_000_000);
const positiveCents = cents.min(1);
const note = z.string().trim().max(1000);
const party = z.string().trim().min(1).max(160);
const phone = z.string().trim().min(7).max(40);
const lineInput = z.object({ slug: identifier, size: identifier });
const write = z.object({ at: writeTime, shop });
const timeShop = clockParams.extend({ shop: shop.optional() });
const unique = <T>(rows: T[], key: (row: T) => string) =>
  new Set(rows.map(key)).size === rows.length;

export const purchasesQuery = clockParams.extend({ phone: phone.optional() });
export const purchaseLine = purchaseRecord.shape.items.element.extend({
  id: identifier,
  sale: z.boolean(),
});
export const payment = z.object({
  method: z.enum(['cash', 'card', 'apple-pay', 'gift-card']),
  amountCents: cents,
  reference: identifier.optional(),
});
export const purchaseDetail = purchaseRecord.extend({
  items: purchaseLine.array(),
  payments: payment.array(),
});

export const deliveryLine = lineInput.extend({
  id: identifier,
  expected: positive,
  received: quantity,
  damaged: quantity,
  note,
});
export const delivery = z.object({
  id: identifier,
  brand: party,
  po: identifier,
  shopId: shop,
  expectedAt: day,
  recordedAt: instant,
  receivedAt: instant.nullable(),
  receivedVia: z.enum(['desk', 'till']).nullable(),
  lines: deliveryLine.array().min(1),
});
export const deliveryQuery = timeShop.extend({
  status: z.enum(['expected', 'received']).optional(),
});
export const receiveDelivery = write.extend({
  lines: z
    .object({
      lineId: identifier,
      received: quantity,
      damaged: quantity.optional(),
      note: note.optional(),
    })
    .array()
    .min(1)
    .max(500)
    .refine((rows) => unique(rows, (row) => row.lineId), 'List each line once'),
});

export const countLine = lineInput.extend({ expected: quantity, counted: quantity });
export const stockCount = z.object({
  id: identifier,
  shopId: shop,
  at: instant,
  lines: countLine.array().min(1),
});
export const countsQuery = timeShop;
export const postCount = write.extend({
  lines: lineInput
    .extend({ counted: quantity, expected: quantity.optional() })
    .array()
    .min(1)
    .max(1000)
    .refine((rows) => unique(rows, (row) => row.slug + '/' + row.size), 'List each size once'),
});

export const condition = z.enum(['as-new', 'worn', 'damaged']);
const returnLineInput = z.object({
  lineId: identifier,
  qty: positive,
  condition,
  reason: note.min(1),
});
export const returnOutcome = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('refund') }),
  z.object({ kind: z.literal('credit') }),
  z.object({ kind: z.literal('exchange'), ...lineInput.shape, qty: positive }),
]);
export const postReturn = write.extend({
  purchaseId: identifier,
  lines: returnLineInput
    .array()
    .min(1)
    .max(100)
    .refine((rows) => unique(rows, (row) => row.lineId), 'List each line once'),
  outcome: returnOutcome,
});
export const returnLine = returnLineInput.extend({
  ...lineInput.shape,
  unitPrice: z.number().nonnegative(),
});
export const returnRecord = z.object({
  id: identifier,
  at: instant,
  shopId: shop,
  purchaseId: identifier,
  lines: returnLine.array(),
  outcome: returnOutcome,
  amountCents: cents,
  creditCard: identifier.optional(),
  payments: payment.array().optional(),
});
export const returnsQuery = timeShop.extend({ purchase: identifier.optional() });

export const cardNumber = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^GC-[A-Z0-9]{10}$/);
export const cardPin = z.string().regex(/^\d{4}$/);
export const cardStatus = z.enum(['active', 'void']);
export const cardUse = z.object({
  id: identifier,
  at: instant,
  shopId: shop,
  kind: z.enum(['issued', 'used', 'voided']),
  amountCents: cents,
});
export const giftCardRecord = z.object({
  number: cardNumber,
  pin: cardPin,
  amountCents: positiveCents,
  issuedAt: instant,
  issuedShop: shop,
  issuedVia: z.enum(['till', 'desk']).optional(),
  buyer: party,
  recipient: party,
  message: note,
  buyerPhone: phone.optional(),
  history: cardUse.array(),
});
export const giftCardView = giftCardRecord.omit({ pin: true, buyerPhone: true }).extend({
  balanceCents: cents,
  status: cardStatus,
});
export const giftCardParams = z.object({ number: cardNumber });
export const giftCardQuery = clockParams.extend({ pin: cardPin.optional() });
export const giftCardHistoryQuery = clockParams.extend({
  shop: shop.optional(),
});
export const issueGiftCard = write.extend({
  amountCents: positiveCents,
  buyer: party,
  recipient: party,
  message: note,
});
export const voidGiftCard = write;

export const retailSeed = z.object({
  deliveries: delivery.array(),
  counts: stockCount.array(),
  returns: returnRecord.array(),
  cards: giftCardRecord.array(),
});

export type PurchaseDetail = z.infer<typeof purchaseDetail>;
export type Delivery = z.infer<typeof delivery>;
export type ReceiveDelivery = z.infer<typeof receiveDelivery>;
export type StockCount = z.infer<typeof stockCount>;
export type CountInput = z.infer<typeof postCount>;
export type ReturnRecord = z.infer<typeof returnRecord>;
export type ReturnInput = z.infer<typeof postReturn>;
export type GiftCardRecord = z.infer<typeof giftCardRecord>;
export type GiftCard = z.infer<typeof giftCardView>;
export type IssueGiftCard = z.infer<typeof issueGiftCard>;
export type RetailSeed = z.infer<typeof retailSeed>;

export const managerReceiptVariance = 2;
export const managerReturnCents = 30_000;
