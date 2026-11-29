import type { PurchaseDetail } from '@st/shared/contracts/vendor-retail';
import { phoneKey } from '@st/shared/contracts/account';
import type { CustomerProfile } from '@st/shared/contracts/session';
import type {
  CardHistoryEntry,
  CustomerReceipt,
  CustomerReturn,
  GiftCardBalance,
  ReturnHistoryQuery,
} from '@st/shared/contracts/customer-retail';
import { ApiError } from '../../lib/errors.ts';

export type PublicRetailVendor = {
  purchase(id: string, at: Date): Promise<PurchaseDetail>;
  purchaseReturns(purchaseId: string, at: Date): Promise<CustomerReturn[]>;
  giftCardBalance(
    number: string,
    pin: string,
    at: Date,
  ): Promise<{
    number: string;
    balanceCents: number;
    status: 'active' | 'void';
    history: CardHistoryEntry[];
  }>;
};

function statusCode(error: unknown) {
  return error instanceof Error && 'statusCode' in error ? error.statusCode : undefined;
}

export async function receiptFor(
  vendor: PublicRetailVendor,
  customer: CustomerProfile,
  id: string,
  at: Date,
): Promise<CustomerReceipt> {
  const missing = () => new ApiError(404, 'RECEIPT_NOT_FOUND', 'We couldn’t find that receipt.');
  let purchase: PurchaseDetail;
  try {
    purchase = await vendor.purchase(id, at);
  } catch (error) {
    if (statusCode(error) === 404) throw missing();
    throw error;
  }
  if (
    !purchase ||
    !phoneKey(customer.phone) ||
    phoneKey(purchase.phone) !== phoneKey(customer.phone)
  )
    throw missing();
  return {
    id: purchase.id,
    at: purchase.at,
    items: purchase.items,
    payments: purchase.payments.map(({ method, amountCents }) => ({ method, amountCents })),
  };
}

export async function receiptReturns(
  vendor: PublicRetailVendor,
  customer: CustomerProfile,
  id: string,
  at: Date,
  options: ReturnHistoryQuery,
) {
  await receiptFor(vendor, customer, id, at);
  const records = await vendor.purchaseReturns(id, at);
  const query = options.q.toLowerCase();
  const filtered = records.filter(
    (record) =>
      (!options.kind || record.outcome.kind === options.kind) &&
      (!query ||
        [
          record.id,
          ...record.lines.map((line) => line.slug),
          record.outcome.kind === 'exchange' ? record.outcome.slug : '',
        ].some((term) => term.toLowerCase().includes(query))),
  );
  const direction = options.direction === 'asc' ? 1 : -1;
  filtered.sort(
    (first, second) =>
      direction *
      (options.sort === 'outcome'
        ? first.outcome.kind.localeCompare(second.outcome.kind)
        : options.sort === 'total'
          ? first.amountCents - second.amountCents
          : Date.parse(first.at) - Date.parse(second.at)),
  );
  const page = Math.min(
    options.page ?? 1,
    Math.max(1, Math.ceil(filtered.length / options.pageSize)),
  );
  const offset = (page - 1) * options.pageSize;
  return {
    rows: filtered.slice(offset, offset + options.pageSize).map((record) => ({
      ...record,
      creditCard: record.creditCard?.slice(-4),
    })),
    total: filtered.length,
    unfilteredTotal: records.length,
    page,
    pageSize: options.pageSize,
  };
}

export async function cardBalance(
  vendor: PublicRetailVendor,
  number: string,
  pin: string,
  at: Date,
): Promise<GiftCardBalance> {
  try {
    const card = await vendor.giftCardBalance(number, pin, at);
    if (!card) throw new ApiError(404, 'CARD_NOT_FOUND', 'Check the card number and PIN.');
    return {
      ending: card.number.slice(-4),
      balanceCents: card.balanceCents,
      status: card.status,
      history: [...card.history].sort((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 10),
    };
  } catch (error) {
    if ([401, 403, 404].includes(Number(statusCode(error))))
      throw new ApiError(404, 'CARD_NOT_FOUND', 'Check the card number and PIN.');
    throw error;
  }
}
