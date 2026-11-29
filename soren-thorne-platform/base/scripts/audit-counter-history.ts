import { z } from 'zod';
import {
  retailSeed,
  purchaseDetail,
  type RetailSeed,
  type PurchaseDetail,
} from '@st/shared/contracts/vendor-retail';
import { productRecord } from '@st/shared/contracts/catalog';
import { check, fixture, keyed } from './audit-fixtures.ts';
const movement = z.object({
  at: z.string().datetime({ offset: true }),
  shop: z.string(),
  slug: z.string(),
  size: z.string(),
  qty: z.number().int(),
  type: z.enum(['delivery', 'sale', 'count', 'return']),
  ref: z.string(),
});
type Move = z.infer<typeof movement>;
const shape = z.object({ id: z.string(), status: z.string() });
const staff = z.object({ email: z.string().email(), shopId: z.string().nullable() });
const ticket = z.object({
  id: z.string(),
  shopId: z.string(),
  ownerEmail: z.string(),
  createdAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true }),
  resolvedAt: z.string().datetime({ offset: true }).nullable(),
});
const note = z.object({
  id: z.string(),
  issueId: z.string(),
  authorEmail: z.string(),
  createdAt: z.string().datetime({ offset: true }),
});
export function auditCards(retail: RetailSeed, shops: Set<string>) {
  const cards = keyed(retail.cards, (c) => c.number, 'Gift cards');
  for (const [number, card] of cards) {
    check(shops.has(card.issuedShop), number, 'Unknown issuing shop');
    const history = keyed(card.history, (h) => h.id, number);
    let balance = 0,
      issued = false,
      voided = false,
      previous = Date.parse(card.issuedAt);
    for (const event of history.values()) {
      const at = Date.parse(event.at);
      check(at >= previous, event.id, 'Card history precedes issue or earlier activity');
      check(shops.has(event.shopId), event.id, 'Unknown activity shop');
      check(!voided, event.id, 'Activity after void');
      if (event.kind === 'issued') {
        check(
          !issued && event.amountCents === card.amountCents && at === Date.parse(card.issuedAt),
          event.id,
          'Issue must match card amount and date',
        );
        check(event.shopId === card.issuedShop, event.id, 'Issue at different shop');
        issued = true;
        balance = event.amountCents;
      } else {
        check(issued, event.id, 'Issue missing before use');
        if (event.kind === 'voided') {
          voided = true;
          balance = 0;
        } else {
          balance -= event.amountCents;
          check(balance >= 0, event.id, 'Card overdrawn');
        }
      }
      previous = at;
    }
    check(issued, number, 'Card missing opening entry');
  }
  return cards;
}
function auditReturns(
  retail: RetailSeed,
  purchases: PurchaseDetail[],
  moves: Move[],
  shops: Set<string>,
) {
  const receipts = keyed(purchases, (p) => p.id, 'Purchase history'),
    returns = keyed(retail.returns, (r) => r.id, 'Return history');
  const cards = auditCards(retail, shops),
    returned = new Map<string, number>();
  for (const item of returns.values()) {
    const receipt = receipts.get(item.purchaseId);
    check(receipt, item.id, 'Unknown original receipt');
    check(shops.has(item.shopId), item.id, 'Unknown returning shop');
    check(Date.parse(item.at) >= Date.parse(receipt.at), item.id, 'Return predates purchase');
    let value = 0;
    for (const line of item.lines) {
      const original = receipt.items.find((l) => l.id === line.lineId);
      check(
        original?.slug === line.slug && original.size === line.size,
        item.id,
        'Return does not match original line',
      );
      const quantity = (returned.get(line.lineId) ?? 0) + line.qty;
      check(quantity <= original.qty, item.id, 'Returned quantity exceeds receipt');
      returned.set(line.lineId, quantity);
      value += Math.round(line.unitPrice * 100) * line.qty;
      check(
        moves.some(
          (m) =>
            m.ref === item.id &&
            m.type === 'return' &&
            m.slug === line.slug &&
            m.size === line.size &&
            m.shop === item.shopId &&
            m.qty === line.qty,
        ),
        item.id,
        'Returned piece missing from returning shop ledger',
      );
    }
    check(value === item.amountCents, item.id, 'Settlement differs from returned merchandise');
    if (item.outcome.kind === 'credit') {
      const card = item.creditCard && cards.get(item.creditCard);
      check(
        card && card.amountCents === item.amountCents && card.issuedShop === item.shopId,
        item.id,
        'Missing matching shop credit',
      );
    }
    if (item.outcome.kind === 'refund') {
      const refunded = (item.payments ?? []).reduce((sum, p) => sum + p.amountCents, 0);
      check(refunded === value, item.id, 'Refund split does not cover receipt');
    }
  }
}
function auditReceiving(
  retail: RetailSeed,
  shopIds: Set<string>,
  catalog: Map<string, string[]>,
  moves: Move[],
  exportTime: number,
  exported: Set<string>,
) {
  const deliveries = keyed(retail.deliveries, (r) => r.id, 'Deliveries');
  keyed(retail.deliveries, (r) => r.shopId + '/' + r.po, 'Shop purchase orders');
  for (const dl of deliveries.values()) {
    check(shopIds.has(dl.shopId), dl.id, 'Unknown destination');
    check(
      Boolean(dl.receivedAt) === Boolean(dl.receivedVia),
      dl.id,
      'Receiving method and date disagree',
    );
    if (dl.receivedAt) {
      check(
        Date.parse(dl.receivedAt) >= Date.parse(dl.recordedAt),
        dl.id,
        'Receipt predates order',
      );
    }
    keyed(dl.lines, (l) => l.id, dl.id);
    for (const line of dl.lines) {
      check(catalog.get(line.slug)?.includes(line.size), dl.id, 'Unknown piece or size');
      check(line.damaged <= line.received, dl.id, 'Damaged units exceed units received');
      if (!dl.receivedAt)
        check(!line.received && !line.damaged, dl.id, 'Unreceived order already posted');
    }
  }
  const counts = keyed(retail.counts, (r) => r.id, 'Stock counts');
  for (const sheet of counts.values()) {
    check(shopIds.has(sheet.shopId), sheet.id, 'Stock count has unknown shop');
    for (const line of sheet.lines) {
      check(catalog.get(line.slug)?.includes(line.size), sheet.id, 'Unknown counted size');
      if (Date.parse(sheet.at) > exportTime && line.expected !== line.counted)
        check(!exported.has(line.slug), sheet.id, 'Stock adjusted after the export');
    }
  }
  for (const row of moves) {
    check(shopIds.has(row.shop), row.ref, 'Movement has unknown shop');
    check(catalog.get(row.slug)?.includes(row.size), row.ref, 'Movement has unknown size');
    if (Date.parse(row.at) > exportTime && ['delivery', 'count', 'return'].includes(row.type))
      check(!exported.has(row.slug), row.ref, 'Change after the export to a piece in it');
  }
}
function auditIssues(shopIds: Set<string>) {
  const people = keyed(
    staff.array().parse(fixture('server/db/seed/staff.json')),
    (p) => p.email,
    'Staff',
  );
  const data = z
    .object({ issues: ticket.array(), notes: note.array() })
    .parse(fixture('server/db/seed/counter-issues.json'));
  const issues = keyed(data.issues, (i) => i.id, 'Issues');
  for (const row of issues.values()) {
    check(
      shopIds.has(row.shopId) && people.get(row.ownerEmail)?.shopId === row.shopId,
      row.id,
      'Issue owner works at another shop',
    );
    check(Date.parse(row.updatedAt) >= Date.parse(row.createdAt), row.id, 'Update predates issue');
  }
  for (const n of data.notes) {
    const issue = issues.get(n.issueId);
    check(
      issue && people.get(n.authorEmail)?.shopId === issue.shopId,
      n.id,
      'Handover note belongs to a different shop',
    );
    check(Date.parse(n.createdAt) >= Date.parse(issue.createdAt), n.id, 'Note precedes issue');
  }
}
export function runCounterAudit() {
  const shops = new Set(
    shape
      .array()
      .parse(fixture('shop-system/seed/shops.json'))
      .map((s) => s.id),
  );
  const products = (name: string) =>
    productRecord.array().parse(fixture('server/db/seed/' + name + '.json'));
  const old = products('products'),
    catalog = new Map([...old, ...products('autumn-products')].map((p) => [p.slug, p.sizes]));
  const exported = z
    .object({ exportedAt: z.string() })
    .parse(fixture('shop-system/seed/stock-export.json'));
  const retail = retailSeed.parse(fixture('shop-system/seed/retail.json'));
  const receipts = purchaseDetail.array().parse(fixture('shop-system/seed/receipts-2026-q4.json'));
  const moves = movement.array().parse(fixture('shop-system/seed/movements-history.json'));
  auditReceiving(
    retail,
    shops,
    catalog,
    moves,
    Date.parse(exported.exportedAt),
    new Set(old.map((p) => p.slug)),
  );
  auditReturns(retail, receipts, moves, shops);
  auditIssues(shops);
  console.log(
    'Verified ' +
      retail.deliveries.length +
      ' deliveries, ' +
      retail.counts.length +
      ' count sheets, ' +
      retail.returns.length +
      ' returns and ' +
      retail.cards.length +
      ' cards.',
  );
}
