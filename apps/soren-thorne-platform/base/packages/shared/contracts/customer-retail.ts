import { z } from 'zod';
import { pageQuery } from './service.ts';
import { cardNumber, cardPin, cardUse, purchaseDetail, returnRecord } from './vendor-retail.ts';

export const returnHistoryQuery = pageQuery.extend({
  sort: z.enum(['date', 'outcome', 'total']).default('date'),
  kind: z.enum(['refund', 'exchange', 'credit']).optional(),
});
export type ReturnHistoryQuery = z.infer<typeof returnHistoryQuery>;

export type CustomerReturn = z.infer<typeof returnRecord>;
export type CustomerReceipt = Pick<
  z.infer<typeof purchaseDetail>,
  'id' | 'at' | 'items' | 'payments'
>;
export const giftCardLookup = z.object({ number: cardNumber, pin: cardPin }).strict();
export type CardHistoryEntry = z.infer<typeof cardUse>;
export type GiftCardBalance = {
  ending: string;
  balanceCents: number;
  status: 'active' | 'void';
  history: CardHistoryEntry[];
};

export const creditQuery = pageQuery.extend({
  sort: z.enum(['date', 'ref', 'activity', 'shop', 'amount', 'ending']).default('date'),
  kind: cardUse.shape.kind.optional(),
});
export type CreditQuery = z.infer<typeof creditQuery>;
export type CreditMovement = CardHistoryEntry & { receipt: string; ending: string };
export type CreditPage = {
  balanceCents: number;
  rows: CreditMovement[];
  total: number;
  unfilteredTotal: number;
  page: number;
  pageSize: number;
};
