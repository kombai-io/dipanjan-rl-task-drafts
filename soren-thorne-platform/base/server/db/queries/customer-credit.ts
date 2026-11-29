import { phoneKey } from '@st/shared/contracts/account';
import type { CreditQuery, CreditPage, CreditMovement } from '@st/shared/contracts/customer-retail';
import type { CardHistoryEntry } from '@st/shared/contracts/customer-retail';
import { paginate } from './account.ts';

type Vendor = {
  purchases(phone: string, at: Date): Promise<{ id: string; phone: string }[]>;
  returns(
    at: Date,
  ): Promise<{ purchaseId: string; outcome: { kind: string }; creditCard?: string }[]>;
  giftCard(
    number: string,
    at: Date,
  ): Promise<{ balanceCents: number; history: CardHistoryEntry[] }>;
};

export async function customerCredit(
  vendor: Vendor,
  phone: string,
  at: Date,
  query: CreditQuery,
): Promise<CreditPage> {
  const history: CreditMovement[] = [];
  let balanceCents = 0;
  if (phoneKey(phone)) {
    const receipts = await vendor.purchases(phone, at);
    const owned = new Set(
      receipts.filter((r) => phoneKey(r.phone) === phoneKey(phone)).map((r) => r.id),
    );
    if (owned.size) {
      const returns = await vendor.returns(at);
      const credits = new Map<string, string>();
      for (const row of returns) {
        if (owned.has(row.purchaseId) && row.outcome.kind === 'credit' && row.creditCard)
          credits.set(row.creditCard, row.purchaseId);
      }
      for (const [number, receipt] of credits) {
        const card = await vendor.giftCard(number, at);
        balanceCents += card.balanceCents;
        for (const entry of card.history) {
          history.push({ ...entry, receipt, ending: number.slice(-4) });
        }
      }
    }
  }
  const term = query.q.toLowerCase();
  const value = (r: CreditMovement) => {
    switch (query.sort) {
      case 'ref':
        return r.receipt;
      case 'amount':
        return r.kind === 'issued' ? r.amountCents : -r.amountCents;
      case 'activity':
        return r.kind;
      case 'shop':
        return r.shopId;
      case 'ending':
        return r.ending;
      case 'date':
        return Date.parse(r.at);
    }
  };
  return {
    balanceCents,
    ...paginate(
      history,
      query,
      (row) =>
        (!query.kind || row.kind === query.kind) &&
        [row.ending, row.receipt, row.shopId, row.shopId.replaceAll('-', ' ')].some((v) =>
          v.toLowerCase().includes(term),
        ),
      value,
    ),
  };
}
