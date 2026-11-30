import { it, expect, vi } from 'vitest';
import { customerCredit } from './customer-credit.ts';
import { creditQuery } from '@st/shared/contracts/customer-retail';
it('reads only cards from the customer’s credit returns and keeps the balance across filters', async () => {
  const at = new Date('2027-02-16T19:13:00Z');
  const giftCard = vi.fn(async () => ({
    balanceCents: 3400,
    history: [
      {
        id: 'issue-7',
        kind: 'issued' as const,
        at: '2027-02-10T14:10:00Z',
        shopId: 'greenpoint',
        amountCents: 4000,
      },
      {
        id: 'use-9',
        kind: 'used' as const,
        at: at.toISOString(),
        shopId: 'fort-greene',
        amountCents: 600,
      },
    ],
  }));
  const vendor = {
    purchases: vi.fn(async () => [
      { id: 'my', phone: '7185550177' },
      { id: 'other', phone: '7185550150' },
    ]),
    returns: vi.fn(async () => [
      { purchaseId: 'other', outcome: { kind: 'credit' }, creditCard: 'private' },
      { purchaseId: 'my', outcome: { kind: 'credit' }, creditCard: 'GC-ABCD123456' },
      { purchaseId: 'my', outcome: { kind: 'refund' } },
    ]),
    giftCard,
  };
  const data = await customerCredit(
    vendor,
    '+1 (718) 555-0177',
    at,
    creditQuery.parse({ kind: 'used', page: 9 }),
  );
  expect(vendor.purchases).toHaveBeenCalledWith('+1 (718) 555-0177', at);
  expect(giftCard.mock.calls).toEqual([['GC-ABCD123456', at]]);
  expect(data).toMatchObject({
    balanceCents: 3400,
    unfilteredTotal: 2,
    total: 1,
    page: 1,
    rows: [{ ending: '3456', receipt: 'my', shopId: 'fort-greene' }],
  });
  expect(JSON.stringify(data)).not.toContain('ABCD');
});
