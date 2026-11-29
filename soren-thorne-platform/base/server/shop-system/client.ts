import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import type { Movement, Reservation, Stock, StockExport, Store } from '@st/shared/types';
import type { AccountAlert, AccountPurchase } from '@st/shared/contracts/account';
import {
  defaultShopSystemApiKey,
  shopSystemApiHeader,
  type CursorPage,
  type ReservationInput,
} from '@st/shared/contracts/vendor';
import type {
  CountInput,
  Delivery,
  GiftCard,
  IssueGiftCard,
  PurchaseDetail,
  ReceiveDelivery,
  ReturnInput,
  ReturnRecord,
  StockCount,
} from '@st/shared/contracts/vendor-retail';

export class VendorHttpError extends Error {
  constructor(
    readonly statusCode: number,
    message: string,
    readonly code = 'vendor_request_failed',
    readonly fields?: Record<string, string>,
    readonly retryAfter?: number,
  ) {
    super(message);
  }
}

function retrySeconds(value: string | null) {
  if (!value) return 0;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, Math.ceil(seconds));
  const at = Date.parse(value);
  return Number.isNaN(at) ? 0 : Math.max(0, Math.ceil((at - Date.now()) / 1000));
}

export class ShopSystemClient {
  constructor(
    private readonly base = 'http://127.0.0.1:' + (process.env.SANDBOX_PORT ?? 4100),
    private readonly apiKey = process.env.SHOP_SYSTEM_API_KEY ?? defaultShopSystemApiKey,
  ) {}

  private async request<T>(
    path: string,
    at: Date,
    params: Record<string, string> = {},
    body?: unknown,
    idempotencyKey?: string,
  ): Promise<T> {
    const url = new URL(path, this.base);
    url.search = new URLSearchParams({ ...params, asOf: at.toISOString() }).toString();
    const headers = {
      [shopSystemApiHeader]: this.apiKey,
      ...(idempotencyKey && { 'idempotency-key': idempotencyKey }),
    };
    const options =
      body === undefined
        ? { headers }
        : {
            method: 'POST',
            headers: { ...headers, 'content-type': 'application/json' },
            body: JSON.stringify(body),
          };
    const signal = AbortSignal.timeout(8000);
    let response = await fetch(url, { ...options, signal });
    if (response.status === 429) {
      const wait = retrySeconds(response.headers.get('retry-after'));
      if (wait <= 3 && (body === undefined || idempotencyKey)) {
        await response.body?.cancel();
        await delay(wait * 1000, undefined, { signal });
        response = await fetch(url, { ...options, signal });
      }
    }
    if (!response.ok) {
      const result = await response.json().catch(() => ({}));
      const problem = result.error;
      const message = typeof problem === 'string' ? problem : problem?.message;
      throw new VendorHttpError(
        response.status,
        message || 'Shop system unavailable',
        problem?.code,
        problem?.fields,
        response.status === 429 ? retrySeconds(response.headers.get('retry-after')) : undefined,
      );
    }
    return response.json() as Promise<T>;
  }

  private async many<T>(path: string, at: Date, params: Record<string, string> = {}) {
    const rows: T[] = [];
    const visited = new Set<string>();
    let next: string | null = null;
    do {
      const pageParams: Record<string, string> = { ...params, limit: '125' };
      if (next) pageParams.cursor = next;
      const page: CursorPage<T> | T[] = await this.request(path, at, pageParams);
      if (Array.isArray(page)) return page;
      rows.push(...page.rows);
      next = page.next;
      if (next && visited.has(next))
        throw new Error('The shop system repeated a continuation cursor.');
      if (next) visited.add(next);
    } while (next);
    return rows;
  }

  reservations(at: Date, shop?: string) {
    return this.many<Reservation>('/reservations', at, shop ? { shop } : {});
  }
  queue(at: Date, shop?: string) {
    return this.many<Reservation>('/reservations', at, {
      status: 'open',
      ...(shop ? { shop } : {}),
    });
  }
  reservation(ref: string, code: string, at: Date) {
    return this.request<Reservation>('/reservations/' + encodeURIComponent(ref), at, { code });
  }
  reserve(input: ReservationInput, at: Date, key: string = randomUUID()) {
    return this.request<Pick<Reservation, 'ref' | 'code' | 'createdAt'>>(
      '/reservations',
      at,
      {},
      { ...input, at: at.toISOString() },
      key,
    );
  }
  cancelReservation(ref: string, at: Date, lineIds?: string[]) {
    return this.request<Reservation>(
      '/reservations/' + encodeURIComponent(ref) + '/cancel',
      at,
      {},
      { at: at.toISOString(), lineIds },
    );
  }
  changeReservationWhen(ref: string, when: string, at: Date, lineIds?: string[]) {
    return this.request<Reservation>(
      '/reservations/' + encodeURIComponent(ref) + '/when',
      at,
      {},
      { at: at.toISOString(), when, lineIds },
    );
  }
  markReservation(ref: string, action: 'prepared' | 'collected' | 'released', at: Date) {
    return this.request<Reservation>(
      '/reservations/' + encodeURIComponent(ref) + '/' + action,
      at,
      {},
      { at: at.toISOString() },
    );
  }
  markLine(ref: string, id: string, action: 'prepared' | 'collected' | 'released', at: Date) {
    const path =
      '/reservations/' +
      encodeURIComponent(ref) +
      '/lines/' +
      encodeURIComponent(id) +
      '/' +
      action;
    return this.request<Reservation>(path, at, {}, { at: at.toISOString() });
  }

  createAlert(
    input: { email: string; slug: string; size: string; locale?: 'en' | 'es' },
    at: Date,
  ) {
    return this.request<AccountAlert & { alreadySubscribed?: boolean }>(
      '/alerts',
      at,
      {},
      { ...input, at: at.toISOString() },
    );
  }
  reviseAlert(id: string, email: string, size: string | null, at: Date) {
    return this.request<{ alert: AccountAlert | null }>(
      '/alerts/' + encodeURIComponent(id) + '/revise',
      at,
      {},
      { email, size, at: at.toISOString() },
    );
  }
  alerts(email: string | undefined, at: Date) {
    return this.many<AccountAlert>('/alerts', at, email ? { email } : {});
  }
  purchases(phone: string, at: Date) {
    return this.many<AccountPurchase>('/purchases', at, { phone });
  }
  allPurchases(at: Date) {
    return this.many<AccountPurchase>('/purchases', at);
  }
  purchase(id: string, at: Date) {
    return this.request<PurchaseDetail>('/purchases/' + encodeURIComponent(id), at);
  }

  stock(at: Date, slug?: string, shop?: string) {
    return this.request<{ asOf: string; stock: Stock }>('/stock', at, {
      ...(slug ? { slug } : {}),
      ...(shop ? { shop } : {}),
    });
  }
  shops(at: Date) {
    return this.many<Store>('/shops', at);
  }
  stockExport(at: Date) {
    return this.request<StockExport>('/stock/export', at);
  }
  movements(at: Date, since?: string) {
    return this.many<Movement>('/movements', at, since ? { since } : {});
  }

  deliveries(at: Date, shop: string, status?: 'expected' | 'received') {
    return this.many<Delivery>('/deliveries', at, { shop, ...(status && { status }) });
  }
  delivery(id: string, at: Date) {
    return this.request<Delivery>('/deliveries/' + encodeURIComponent(id), at);
  }
  receiveDelivery(id: string, input: Omit<ReceiveDelivery, 'at'>, at: Date, key: string) {
    return this.request<Delivery>(
      '/deliveries/' + encodeURIComponent(id) + '/receive',
      at,
      {},
      { ...input, at: at.toISOString() },
      key,
    );
  }
  counts(at: Date, shop: string) {
    return this.many<StockCount>('/counts', at, { shop });
  }
  postCount(input: Omit<CountInput, 'at'>, at: Date, key: string) {
    return this.request<StockCount>('/counts', at, {}, { ...input, at: at.toISOString() }, key);
  }
  returns(at: Date, purchaseId?: string, shop?: string) {
    return this.many<ReturnRecord>('/returns', at, {
      ...(purchaseId && { purchase: purchaseId }),
      ...(shop && { shop }),
    });
  }
  purchaseReturns(purchaseId: string, at: Date) {
    return this.returns(at, purchaseId);
  }
  postReturn(input: Omit<ReturnInput, 'at'>, at: Date, key: string) {
    return this.request<ReturnRecord>('/returns', at, {}, { ...input, at: at.toISOString() }, key);
  }
  giftCard(number: string, at: Date, pin?: string) {
    return this.request<GiftCard>(
      '/gift-cards/' + encodeURIComponent(number),
      at,
      pin ? { pin } : {},
    );
  }
  giftCardBalance(number: string, pin: string, at: Date) {
    return this.giftCard(number, at, pin);
  }
  giftCards(at: Date, shop?: string) {
    return this.many<GiftCard>('/gift-cards', at, shop ? { shop } : {});
  }
  issueGiftCard(input: Omit<IssueGiftCard, 'at'>, at: Date, key: string) {
    return this.request<GiftCard & { pin: string }>(
      '/gift-cards',
      at,
      {},
      { ...input, at: at.toISOString() },
      key,
    );
  }
  voidGiftCard(number: string, shop: string, at: Date, key: string) {
    return this.request<GiftCard>(
      '/gift-cards/' + encodeURIComponent(number) + '/void',
      at,
      {},
      { shop, at: at.toISOString() },
      key,
    );
  }
}
