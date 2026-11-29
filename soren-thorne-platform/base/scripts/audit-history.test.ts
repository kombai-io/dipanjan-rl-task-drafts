import { expect, it } from 'vitest';
import { auditCards } from './audit-counter-history.ts';
import { auditCopies } from './audit-message-history.ts';
import type { RetailSeed } from '@st/shared/contracts/vendor-retail';
const date = '2026-10-18T15:00:00Z';
it('accepts linked credit and rejects spending more than the opening value', () => {
  const card = {
    number: 'GC-0000000001',
    pin: '6015',
    amountCents: 10000,
    issuedAt: date,
    issuedShop: 'greenpoint',
    buyer: 'Shop credit',
    recipient: 'Frances',
    message: '',
    history: [
      { id: 'open', at: date, shopId: 'greenpoint', kind: 'issued' as const, amountCents: 10000 },
    ],
  };
  const input: RetailSeed = { cards: [card], deliveries: [], counts: [], returns: [] };
  const shops = new Set(['greenpoint', 'red-hook']);
  expect(auditCards(input, shops).size).toBe(1);
  input.cards[0].history.push({
    id: 'used',
    at: date,
    shopId: 'red-hook',
    kind: 'used',
    amountCents: 10100,
  });
  expect(() => auditCards(input, shops)).toThrow('overdrawn');
});
it('accepts a bilingual provider copy and catches a mismatched text', () => {
  const row = {
    id: 'digest/week/CU1',
    kind: 'email' as const,
    at: date,
    recipient: 'inez@example.org',
    locale: 'es' as const,
    subject: 'En tienda',
    body: 'Hola Inés.',
    ref: 'CU1',
    name: 'Wishlist digest',
  };
  expect(() => auditCopies([row], [row], [])).not.toThrow();
  expect(() => auditCopies([row], [{ ...row, body: 'Hello.' }], [])).toThrow('body');
  expect(() => auditCopies([row, row], [row], [])).toThrow('Duplicate');
});
