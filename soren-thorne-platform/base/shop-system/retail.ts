import { randomBytes, randomInt, randomUUID } from 'node:crypto';
import { phoneKey, type AccountPurchase } from '@st/shared/contracts/account';
import type {
  CountInput,
  Delivery,
  GiftCard,
  GiftCardRecord,
  IssueGiftCard,
  PurchaseDetail,
  ReceiveDelivery,
  RetailSeed,
  ReturnInput,
  ReturnRecord,
} from '@st/shared/contracts/vendor-retail';
import type { Movement, Stock } from '@st/shared/types';
import { readInstant } from '@st/shared/request-time';
import { ymd } from '@st/shared/pickup';
import { VendorError } from './vendor-error.ts';

export const blankRetail = (): RetailSeed => ({
  deliveries: [],
  counts: [],
  returns: [],
  cards: [],
});
export function dated(stamp: string, at: Date) {
  return Date.parse(stamp) <= at.getTime();
}

export function purchaseView(row: AccountPurchase, detail?: PurchaseDetail): PurchaseDetail {
  return (
    detail ?? {
      ...row,
      items: row.items.map((line, index) => ({
        ...line,
        id: row.id + '-' + (index + 1),
        sale: false,
      })),
      payments: [
        {
          method: 'card',
          amountCents: row.items.reduce(
            (total, line) => total + Math.round(line.price * 100) * line.qty,
            0,
          ),
        },
      ],
    }
  );
}

export function deliveryView(row: Delivery, at: Date): Delivery {
  if (!row.receivedAt || dated(row.receivedAt, at)) return row;
  return {
    ...row,
    receivedAt: null,
    receivedVia: null,
    lines: row.lines.map((line) => ({ ...line, received: 0, damaged: 0, note: '' })),
  };
}

export function receipt(row: Delivery, input: ReceiveDelivery, stock: Stock) {
  if (row.receivedAt)
    throw new VendorError(409, 'This delivery already has a receipt.', 'already_received');
  if (input.shop !== row.shopId)
    throw new VendorError(409, 'This purchase order is for another shop.', 'wrong_shop');
  const values = new Map(input.lines.map((line) => [line.lineId, line]));
  if (values.size !== row.lines.length)
    throw new VendorError(400, 'Enter a received quantity for each line.');
  const at = readInstant(input.at).toISOString();
  const movements: Movement[] = [];
  const lines = row.lines.map((expected, index) => {
    const entry = values.get(expected.id);
    if (!entry)
      throw new VendorError(400, 'A receipt line is missing.', 'missing_line', {
        ['lines.' + index]: 'Enter a quantity.',
      });
    const damaged = entry.damaged ?? 0;
    if (damaged > entry.received) {
      throw new VendorError(400, 'Check the damaged quantity.', 'invalid_damage', {
        ['lines.' + index + '.damaged']: 'Damage cannot exceed the quantity received.',
      });
    }
    if ((damaged || entry.received !== expected.expected) && !entry.note) {
      throw new VendorError(400, 'Add a note about each variance.', 'variance_note_required', {
        ['lines.' + index + '.note']: 'Explain this variance.',
      });
    }
    const sizes = stock[expected.slug]?.[input.shop];
    if (!sizes || !Object.hasOwn(sizes, expected.size))
      throw new VendorError(409, 'The delivery contains an unknown size.');
    const available = entry.received - damaged;
    if (available)
      movements.push({
        at,
        ref: row.id,
        type: 'delivery',
        qty: available,
        shop: input.shop,
        slug: expected.slug,
        size: expected.size,
      });
    return { ...expected, received: entry.received, damaged, note: entry.note ?? '' };
  });
  return { record: { ...row, receivedAt: at, receivedVia: 'desk' as const, lines }, movements };
}

export function countStock(input: CountInput, stock: Stock) {
  const at = readInstant(input.at).toISOString();
  const id = 'CC-' + randomUUID();
  const lines = input.lines.map(({ slug, size, counted, expected }, index) => {
    const before = stock[slug]?.[input.shop]?.[size];
    if (before === undefined) throw new VendorError(400, 'A count size could not be found.');
    if (expected !== undefined && expected !== before) {
      throw new VendorError(409, 'Stock moved after this count was reviewed.', 'stock_moved', {
        ['lines.' + index]: 'Review this line again.',
      });
    }
    return { slug, size, counted, expected: before };
  });
  const movements: Movement[] = lines
    .filter((line) => line.counted !== line.expected)
    .map((line) => ({
      at,
      ref: id,
      shop: input.shop,
      slug: line.slug,
      size: line.size,
      qty: line.counted - line.expected,
      type: 'count',
    }));
  return { record: { id, at, shopId: input.shop, lines }, movements };
}

export function giftCardAt(card: GiftCardRecord, at: Date): GiftCard {
  const { pin: _pin, buyerPhone: _phone, ...details } = card;
  const history = card.history.filter((entry) => dated(entry.at, at));
  const status = history.some((entry) => entry.kind === 'voided') ? 'void' : 'active';
  return {
    ...details,
    status,
    history,
    balanceCents:
      status === 'void'
        ? 0
        : Math.max(
            0,
            card.amountCents -
              history
                .filter((entry) => entry.kind === 'used')
                .reduce((total, entry) => total + entry.amountCents, 0),
          ),
  };
}

export function makeGiftCard(
  input: IssueGiftCard,
  existing: Set<string>,
  buyerPhone?: string,
): GiftCardRecord {
  let number: string;
  do {
    number = 'GC-' + randomBytes(5).toString('hex').toUpperCase();
  } while (existing.has(number));
  const at = readInstant(input.at).toISOString();
  return {
    number,
    pin: String(randomInt(10_000)).padStart(4, '0'),
    issuedAt: at,
    issuedShop: input.shop,
    issuedVia: 'desk',
    amountCents: input.amountCents,
    buyer: input.buyer,
    recipient: input.recipient,
    message: input.message,
    buyerPhone,
    history: [
      {
        id: number + '/issue',
        at,
        shopId: input.shop,
        kind: 'issued',
        amountCents: input.amountCents,
      },
    ],
  };
}

function daysBetween(earlier: Date, later: Date) {
  return (Date.parse(ymd(later)) - Date.parse(ymd(earlier))) / 86_400_000;
}

export function processReturn(
  input: ReturnInput,
  purchase: PurchaseDetail,
  returns: ReturnRecord[],
  stock: Stock,
  existing: Set<string>,
) {
  const at = readInstant(input.at);
  const timestamp = at.toISOString();
  const id = 'RT-' + randomUUID();
  if (daysBetween(new Date(purchase.at), at) > 14) {
    throw new VendorError(
      409,
      'The purchase is outside the 14-day return window.',
      'return_window_closed',
    );
  }
  const lines = input.lines.map((line, index) => {
    const original = purchase.items.find((item) => item.id === line.lineId);
    if (!original)
      throw new VendorError(400, 'This line was not on the receipt.', 'receipt_line_missing');
    const prior = returns
      .flatMap((record) => record.lines)
      .filter((item) => item.lineId === original.id)
      .reduce((total, entry) => total + entry.qty, 0);
    if (line.qty > original.qty - prior)
      throw new VendorError(
        409,
        'The return exceeds the remaining receipt quantity.',
        'quantity_exceeds_available',
        { ['lines.' + index + '.qty']: 'Enter the remaining quantity or less.' },
      );
    if (line.condition !== 'as-new')
      throw new VendorError(
        409,
        'Returns must be unworn with the tags attached.',
        'condition_ineligible',
        { ['lines.' + index + '.condition']: 'Only as-new pieces can be returned.' },
      );
    if (original.sale && input.outcome.kind !== 'exchange') {
      throw new VendorError(409, 'Sale pieces can be exchanged.', 'sale_exchange_only', {
        outcome: 'Choose an exchange for a sale piece.',
      });
    }
    return { ...line, slug: original.slug, size: original.size, unitPrice: original.price };
  });
  const amountCents = lines.reduce(
    (total, line) => total + Math.round(line.unitPrice * 100) * line.qty,
    0,
  );
  const record: ReturnRecord = {
    id,
    at: timestamp,
    shopId: input.shop,
    purchaseId: input.purchaseId,
    lines,
    outcome: input.outcome,
    amountCents,
  };
  const movements: Movement[] = lines.map((line) => ({
    at: timestamp,
    shop: input.shop,
    slug: line.slug,
    size: line.size,
    qty: line.qty,
    type: 'return',
    ref: id,
  }));
  const outcome = input.outcome;
  if (outcome.kind === 'exchange') {
    const available = stock[outcome.slug]?.[input.shop]?.[outcome.size];
    if (
      available === undefined ||
      available < outcome.qty ||
      outcome.qty !== lines.reduce((total, line) => total + line.qty, 0)
    ) {
      throw new VendorError(
        409,
        'The exchange quantity or size is unavailable at this shop.',
        'exchange_unavailable',
        { outcome: 'Choose an available size and exchange the same number of pieces.' },
      );
    }
    movements.push({
      at: timestamp,
      shop: input.shop,
      slug: outcome.slug,
      size: outcome.size,
      qty: -outcome.qty,
      type: 'sale',
      ref: id,
    });
  }
  if (outcome.kind === 'refund')
    record.payments = refundPaymentAmounts(purchase, returns, amountCents);
  const card =
    outcome.kind === 'credit' && amountCents > 0
      ? makeGiftCard(
          {
            at: timestamp,
            shop: input.shop,
            amountCents,
            buyer: 'Shop credit',
            recipient: 'Receipt ' + purchase.id,
            message: '',
          },
          existing,
          phoneKey(purchase.phone),
        )
      : undefined;
  if (card) record.creditCard = card.number;
  return { record, movements, card };
}

function refundPaymentAmounts(purchase: PurchaseDetail, returns: ReturnRecord[], amount: number) {
  let balance = amount;
  return purchase.payments.flatMap((payment) => {
    const prior = returns
      .flatMap((row) => row.payments ?? [])
      .filter((row) => row.method === payment.method && row.reference === payment.reference)
      .reduce((total, row) => total + row.amountCents, 0);
    const refunded = Math.min(balance, Math.max(0, payment.amountCents - prior));
    balance -= refunded;
    return refunded > 0 ? [{ ...payment, amountCents: refunded }] : [];
  });
}
