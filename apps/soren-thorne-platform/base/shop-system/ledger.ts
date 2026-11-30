import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { Movement, Reservation, ReservationItem } from '@st/shared/types';
import type { AlertInput, ReservationInput } from '@st/shared/contracts/vendor';
import { readInstant } from '@st/shared/request-time';
import { inventoryAt } from './inventory.ts';
import { phoneKey } from '@st/shared/contracts/account';
import type {
  CountInput,
  IssueGiftCard,
  ReceiveDelivery,
  RetailSeed,
  ReturnInput,
} from '@st/shared/contracts/vendor-retail';
import {
  blankRetail,
  countStock,
  dated,
  deliveryView,
  giftCardAt,
  makeGiftCard,
  processReturn,
  purchaseView,
  receipt,
} from './retail.ts';
import { VendorError } from './vendor-error.ts';
import type { ShopWebhookEvent } from '@st/shared/contracts/shop-webhooks';
import { updatedWebhook, type AttemptResult, type WebhookDelivery } from './webhook-outbox.ts';
export { VendorError } from './vendor-error.ts';
import type { VendorSeed } from './seed.ts';

type WebhookInput<T = ShopWebhookEvent> = T extends ShopWebhookEvent ? Omit<T, 'id'> : never;

type Mark = 'preparedAt' | 'collectedAt' | 'releasedAt' | 'cancelledAt';
export type Alert = Omit<AlertInput, 'shops'> & { id: string; shops: string[] | null };
type Journal = {
  reservations: Record<string, Reservation>;
  movements: Movement[];
  alerts: Alert[];
  alertChanges?: { id: string; at: string; size: string | null }[];
  replacedReleases?: string[];
  lastWrites?: Record<string, string>;
  choices?: Record<string, { at: string; when: string; ids?: string[] }[]>;
  idempotency?: Record<string, { fingerprint: string; result: unknown }>;
  retail?: RetailSeed;
  webhooks?: WebhookDelivery[];
};
function movementKey(move: Movement) {
  return [move.ref, move.shop, move.slug, move.size, move.at].join('|');
}
const empty = (): Journal => ({ reservations: {}, movements: [], alerts: [] });
const closed = (line: ReservationItem) =>
  Boolean(line.collectedAt || line.releasedAt || line.cancelledAt);
const existsAt = (stamp: string | null, at: Date) =>
  stamp !== null && Date.parse(stamp) <= at.getTime();
function atTime(row: Reservation, at: Date): Reservation {
  const items = row.items.map((line) => ({
    ...line,
    preparedAt: existsAt(line.preparedAt, at) ? line.preparedAt : null,
    collectedAt: existsAt(line.collectedAt, at) ? line.collectedAt : null,
    releasedAt: existsAt(line.releasedAt, at) ? line.releasedAt : null,
    cancelledAt: existsAt(line.cancelledAt, at) ? line.cancelledAt : null,
  }));
  return { ...row, items };
}

// One shop system process owns the journal. Each accepted write applies its stock and
// reservation changes together before another request can see them.
export class Ledger {
  private journal: Journal;
  private currentWrite?: { key: string; fingerprint: string };
  constructor(
    readonly seed: VendorSeed,
    private readonly filename?: string,
  ) {
    this.journal =
      filename && existsSync(filename) ? JSON.parse(readFileSync(filename, 'utf8')) : empty();
  }

  private update<T>(change: (next: Journal) => T): T {
    const next = structuredClone(this.journal);
    const result = change(next);
    if (this.currentWrite) {
      const { key, fingerprint } = this.currentWrite;
      (next.idempotency ??= {})[key] = { fingerprint, result };
    }
    if (this.filename) {
      mkdirSync(dirname(this.filename), { recursive: true });
      const temporary = this.filename + '.new';
      writeFileSync(temporary, JSON.stringify(next), { mode: 0o600, flush: true });
      renameSync(temporary, this.filename);
    }
    this.journal = next;
    return result;
  }

  once<T>(name: string, key: string | undefined, input: unknown, write: () => T): T {
    if (!key) return write();
    const id = name + ':' + key;
    const businessInput =
      input && typeof input === 'object' && 'at' in input
        ? Object.fromEntries(Object.entries(input).filter(([name]) => name !== 'at'))
        : input;
    const fingerprint = createHash('sha256').update(JSON.stringify(businessInput)).digest('hex');
    const existing = this.journal.idempotency?.[id];
    if (existing) {
      if (existing.fingerprint !== fingerprint) {
        throw new VendorError(
          409,
          'This request key already belongs to a different write.',
          'idempotency_conflict',
        );
      }
      return existing.result as T;
    }
    this.currentWrite = { key: id, fingerprint };
    try {
      return write();
    } finally {
      this.currentWrite = undefined;
    }
  }

  private visible(row: Reservation, at: Date, journal = this.journal) {
    const view = atTime(row, at);
    for (const change of journal.choices?.[row.ref] ?? []) {
      if (!dated(change.at, at)) continue;
      if (change.ids) {
        for (const item of view.items) {
          if (change.ids.includes(item.id)) {
            item.when = change.when;
            item.whenChangedAt = change.at;
          }
        }
      } else {
        view.when = change.when;
        view.whenChangedAt = change.at;
        for (const item of view.items) {
          delete item.when;
          delete item.whenChangedAt;
        }
      }
    }
    return view;
  }

  private changeable(row: Reservation, at: Date, ids?: string[]) {
    const view = this.visible(row, at);
    const selected = ids ? view.items.filter((line) => ids.includes(line.id)) : view.items;
    if (ids && selected.length !== new Set(ids).size) throw new VendorError(404, 'Line not found');
    if (
      selected.some((line) => line.preparedAt || (closed(line) && (ids || !line.cancelledAt))) ||
      !selected.some((line) => !closed(line))
    ) {
      throw new VendorError(
        409,
        'The reservation can only change before any line is prepared.',
        'reservation_already_prepared',
      );
    }
    if (
      selected.some((line) => {
        const last = this.journal.lastWrites?.[line.id];
        return last && !dated(last, at);
      }) ||
      this.journal.choices?.[row.ref]?.some(
        (change) =>
          !dated(change.at, at) &&
          (!ids || !change.ids || change.ids.some((id) => ids.includes(id))),
      )
    ) {
      throw new VendorError(
        409,
        'A later reservation change already exists.',
        'later_reservation_change',
      );
    }
  }

  changeWhen(ref: string, when: string, at: Date, ids?: string[]) {
    const row = this.original(ref);
    if (!row || !dated(row.createdAt, at)) throw new VendorError(404, 'Reservation not found');
    this.changeable(row, at, ids);
    return this.update((next) => {
      ((next.choices ??= {})[ref] ??= []).push({ at: at.toISOString(), when, ids });
      return this.visible(row, at, next);
    });
  }

  private assertOpenShop(shop: string) {
    if (!this.seed.shops.some((record) => record.id === shop && record.status === 'open')) {
      throw new VendorError(400, 'Shop is unavailable.', 'shop_unavailable');
    }
  }

  private retail() {
    return this.journal.retail ?? blankRetail();
  }

  purchases(at: Date, phone?: string) {
    return this.seed.purchases.filter(
      (row) => dated(row.at, at) && (!phone || phoneKey(row.phone) === phoneKey(phone)),
    );
  }

  purchase(id: string, at: Date) {
    const row = this.seed.purchases.find((record) => record.id === id && dated(record.at, at));
    if (!row) throw new VendorError(404, 'Purchase not found.', 'purchase_not_found');
    return purchaseView(
      row,
      this.seed.details.find((detail) => detail.id === id),
    );
  }

  deliveries(at: Date, shop?: string, status?: 'expected' | 'received') {
    const rows = new Map(this.seed.retail.deliveries.map((row) => [row.id, row]));
    for (const row of this.retail().deliveries) rows.set(row.id, row);
    return [...rows.values()]
      .filter((row) => dated(row.recordedAt, at) && (!shop || row.shopId === shop))
      .map((row) => deliveryView(row, at))
      .filter((row) => !status || (status === 'received') === Boolean(row.receivedAt));
  }

  delivery(id: string, at: Date) {
    const row = this.deliveries(at).find((record) => record.id === id);
    if (!row) throw new VendorError(404, 'Delivery not found.', 'delivery_not_found');
    return row;
  }

  receive(id: string, input: ReceiveDelivery, key?: string) {
    return this.once('delivery:' + id, key, input, () => {
      this.assertOpenShop(input.shop);
      const at = readInstant(input.at);
      const row =
        this.retail().deliveries.find((record) => record.id === id) ??
        this.seed.retail.deliveries.find((record) => record.id === id);
      if (!row || !dated(row.recordedAt, at))
        throw new VendorError(404, 'Delivery not found.', 'delivery_not_found');
      const { record, movements } = receipt(row, input, this.stock(at));
      return this.update((next) => {
        (next.retail ??= blankRetail()).deliveries.push(record);
        next.movements.push(...movements);
        this.queueWebhook(next, {
          type: 'delivery',
          at: record.receivedAt!,
          shop: input.shop,
          ref: id,
          po: record.po,
          lines: record.lines.map((line) => ({
            slug: line.slug,
            size: line.size,
            qty: line.received,
            damaged: line.damaged,
          })),
        });
        return record;
      });
    });
  }

  counts(at: Date, shop?: string) {
    return [...this.seed.retail.counts, ...this.retail().counts].filter(
      (row) => dated(row.at, at) && (!shop || row.shopId === shop),
    );
  }

  postCount(input: CountInput, key?: string) {
    return this.once('count', key, input, () => {
      this.assertOpenShop(input.shop);
      const { record, movements } = countStock(input, this.stock(readInstant(input.at)));
      return this.update((next) => {
        (next.retail ??= blankRetail()).counts.push(record);
        next.movements.push(...movements);
        return record;
      });
    });
  }

  returns(at: Date, purchase?: string, shop?: string) {
    return this.allReturns().filter(
      (row) =>
        dated(row.at, at) &&
        (!purchase || row.purchaseId === purchase) &&
        (!shop || row.shopId === shop),
    );
  }

  private allReturns() {
    return [...this.seed.retail.returns, ...this.retail().returns];
  }

  postReturn(input: ReturnInput, key?: string) {
    return this.once('return', key, input, () => {
      this.assertOpenShop(input.shop);
      const at = readInstant(input.at);
      const purchase = this.purchase(input.purchaseId, at);
      const history = this.allReturns().filter((row) => row.purchaseId === input.purchaseId);
      if (history.some((row) => !dated(row.at, at)))
        throw new VendorError(409, 'A later return already exists.', 'later_return');
      const { record, movements, card } = processReturn(
        input,
        purchase,
        history,
        this.stock(at),
        new Set(this.allCards().keys()),
      );
      return this.update((next) => {
        const retail = (next.retail ??= blankRetail());
        retail.returns.push(record);
        if (card) retail.cards.push(card);
        next.movements.push(...movements);
        const sales = movements.filter((move) => move.type === 'sale');
        if (sales.length)
          this.queueWebhook(next, {
            type: 'sale',
            at: record.at,
            shop: input.shop,
            ref: record.id,
            lines: sales.map(({ slug, size, qty }) => ({ slug, size, qty: -qty })),
          });
        return record;
      });
    });
  }

  private allCards() {
    return new Map(
      [...this.seed.retail.cards, ...this.retail().cards].map((card) => [card.number, card]),
    );
  }

  giftCards(at: Date, shop?: string) {
    return [...this.allCards().values()]
      .filter((card) => dated(card.issuedAt, at) && (!shop || card.issuedShop === shop))
      .map((card) => giftCardAt(card, at));
  }

  giftCard(number: string, at: Date, pin?: string) {
    const card = this.allCards().get(number);
    if (!card || !dated(card.issuedAt, at) || (pin !== undefined && pin !== card.pin)) {
      throw new VendorError(404, 'Check the gift card number and PIN.', 'gift_card_not_found');
    }
    return giftCardAt(card, at);
  }

  issueGiftCard(input: IssueGiftCard, key?: string) {
    return this.once('gift-card', key, input, () => {
      this.assertOpenShop(input.shop);
      const card = makeGiftCard(input, new Set(this.allCards().keys()));
      return this.update((next) => {
        (next.retail ??= blankRetail()).cards.push(card);
        return { ...giftCardAt(card, readInstant(input.at)), pin: card.pin };
      });
    });
  }

  voidGiftCard(number: string, shop: string, at: Date, key?: string) {
    return this.once('void:' + number, key, { shop, at }, () => {
      this.assertOpenShop(shop);
      const view = this.giftCard(number, at);
      if (view.status === 'void') return view;
      const source = this.allCards().get(number)!;
      if (source.history.some((entry) => !dated(entry.at, at))) {
        throw new VendorError(409, 'This card has a later transaction.', 'later_transaction');
      }
      const card = {
        ...source,
        history: [
          ...source.history,
          {
            id: number + '/void',
            kind: 'voided' as const,
            at: at.toISOString(),
            shopId: shop,
            amountCents: view.balanceCents,
          },
        ],
      };
      return this.update((next) => {
        const retail = (next.retail ??= blankRetail());
        retail.cards = [...retail.cards.filter((entry) => entry.number !== number), card];
        return giftCardAt(card, at);
      });
    });
  }

  private queueWebhook(next: Journal, event: WebhookInput) {
    const payload: ShopWebhookEvent = { ...event, id: randomUUID() };
    (next.webhooks ??= []).push({ event: payload, attempts: 0, nextAttemptAt: Date.now() });
  }

  pendingWebhooks(now: number, limit: number) {
    return (this.journal.webhooks ?? [])
      .filter(
        (row) =>
          row.deliveredAt === undefined &&
          row.exhaustedAt === undefined &&
          row.nextAttemptAt <= now,
      )
      .sort((a, b) => a.nextAttemptAt - b.nextAttemptAt)
      .slice(0, limit);
  }

  resolveWebhook(id: string, attempt: number, result: AttemptResult, now: number) {
    const found = this.journal.webhooks?.find((row) => row.event.id === id);
    if (
      !found ||
      found.attempts !== attempt ||
      found.deliveredAt !== undefined ||
      found.exhaustedAt !== undefined
    )
      return false;
    return this.update((next) => {
      next.webhooks = next.webhooks?.map((row) =>
        row.event.id === id ? updatedWebhook(row, result, now) : row,
      );
      return true;
    });
  }

  private seedMovements() {
    const hidden = this.journal.replacedReleases;
    if (!hidden?.length) return this.seed.movements;
    const keys = new Set(hidden);
    return this.seed.movements.filter(
      (move) => move.type !== 'release' || !keys.has(movementKey(move)),
    );
  }
  allMovements() {
    return [...this.seedMovements(), ...this.journal.movements].sort(
      (a, b) => Date.parse(a.at) - Date.parse(b.at),
    );
  }
  stock(at: Date, slug?: string, shop?: string) {
    const result = inventoryAt(this.seed, this.seedMovements(), at, slug, shop);
    // Local sales and holds have never been incorporated into the vendor's saved export.
    for (const move of this.journal.movements) {
      if (
        Date.parse(move.at) > at.getTime() ||
        (slug && slug !== move.slug) ||
        (shop && shop !== move.shop)
      )
        continue;
      const sizes = result[move.slug]?.[move.shop];
      if (sizes) sizes[move.size] = (sizes[move.size] ?? 0) + move.qty;
    }
    return result;
  }

  private original(ref: string) {
    return this.journal.reservations[ref] ?? this.seed.reservations.find((row) => row.ref === ref);
  }
  list(at: Date, shop?: string, open = false) {
    const records = new Map(this.seed.reservations.map((row) => [row.ref, row]));
    for (const row of Object.values(this.journal.reservations)) records.set(row.ref, row);
    return [...records.values()]
      .filter((row) => existsAt(row.createdAt, at))
      .map((row) => this.visible(row, at))
      .filter(
        (row) =>
          (!shop || row.items.some((line) => line.storeId === shop)) &&
          (!open || row.items.some((line) => !closed(line))),
      );
  }
  lookup(ref: string, code: string, at: Date) {
    const row = this.original(ref.trim().toUpperCase());
    if (!row || !existsAt(row.createdAt, at)) throw new VendorError(404, 'Reservation not found');
    if (row.code !== code.trim().toLowerCase()) throw new VendorError(404, 'Incorrect lookup code');
    return this.visible(row, at);
  }

  reserve(input: ReservationInput) {
    const at = readInstant(input.at);
    const timestamp = at.toISOString();
    const counts = this.stock(at);
    for (const item of input.items) {
      const shop = this.seed.shops.find((record) => record.id === item.storeId);
      if (shop?.status !== 'open') throw new VendorError(400, 'Shop is unavailable');
      const sizes = Object.hasOwn(counts, item.slug) ? counts[item.slug][item.storeId] : undefined;
      if (!sizes || !Object.hasOwn(sizes, item.size) || sizes[item.size] < item.qty)
        throw new VendorError(409, 'Size is unavailable');
      sizes[item.size] -= item.qty;
    }
    let ref: string;
    do {
      ref = 'ST-' + randomBytes(3).toString('hex').slice(0, 4).toUpperCase();
    } while (this.original(ref));
    const code = randomBytes(4).toString('hex').slice(0, 6);
    const row: Reservation = {
      ref,
      code,
      name: input.name,
      phone: input.phone,
      email: input.email,
      locale: input.locale,
      when: input.when,
      createdAt: timestamp,
      items: input.items.map((item, index) => ({
        ...item,
        id: ref + '-' + (index + 1),
        preparedAt: null,
        collectedAt: null,
        releasedAt: null,
        cancelledAt: null,
      })),
    };
    return this.update((next) => {
      next.reservations[ref] = row;
      for (const item of row.items)
        next.movements.push({
          at: timestamp,
          type: 'hold',
          ref,
          shop: item.storeId,
          slug: item.slug,
          size: item.size,
          qty: -item.qty,
        });
      return { ref, code, createdAt: timestamp };
    });
  }

  mark(ref: string, ids: string[] | undefined, mark: Mark, at: Date) {
    const row = this.original(ref);
    if (!row || !existsAt(row.createdAt, at)) throw new VendorError(404, 'Reservation not found');
    if (mark === 'cancelledAt' && ids) this.changeable(row, at, ids);
    const seeded = this.seed.reservations.find((reservation) => reservation.ref === ref);
    const selected = new Set(ids ?? row.items.map((item) => item.id));
    if ([...selected].some((id) => !row.items.some((item) => item.id === id)))
      throw new VendorError(404, 'Line not found');
    const timestamp = at.toISOString();
    return this.update((next) => {
      const updated = structuredClone(row);
      for (const item of updated.items) {
        if (!selected.has(item.id)) continue;
        const originalLine = seeded?.items.find((line) => line.id === item.id);
        const marks = ['collectedAt', 'releasedAt', 'cancelledAt', 'preparedAt'] as const;
        const futureEntry = marks.some(
          (field) =>
            item[field] &&
            item[field] !== originalLine?.[field] &&
            Date.parse(item[field]!) > at.getTime(),
        );
        const previousWrite = next.lastWrites?.[item.id];
        if (futureEntry || (previousWrite && Date.parse(previousWrite) > at.getTime())) {
          throw new VendorError(409, 'A later counter entry exists');
        }
        const visible = atTime({ ...row, items: [item] }, at).items[0];
        if (visible[mark]) continue;
        if (closed(visible)) {
          if (!ids) continue;
          throw new VendorError(409, 'Line already closed');
        }
        if (mark !== 'preparedAt') {
          if (item.releasedAt && !visible.releasedAt) {
            const scheduled = this.seed.movements.find(
              (move) =>
                move.type === 'release' &&
                move.ref === ref &&
                move.slug === item.slug &&
                move.size === item.size &&
                move.shop === item.storeId &&
                Date.parse(move.at) === Date.parse(item.releasedAt!),
            );
            if (scheduled) (next.replacedReleases ??= []).push(movementKey(scheduled));
          }
          item.collectedAt = null;
          item.releasedAt = null;
          item.cancelledAt = null;
          if (!visible.preparedAt) item.preparedAt = null;
        }
        (next.lastWrites ??= {})[item.id] = timestamp;
        item[mark] = timestamp;
        if (mark === 'releasedAt' || mark === 'cancelledAt') {
          if (item.preparedAt && !existsAt(item.preparedAt, at)) item.preparedAt = null;
          next.movements.push({
            at: timestamp,
            type: 'release',
            ref,
            slug: item.slug,
            shop: item.storeId,
            size: item.size,
            qty: item.qty,
          });
        }
      }
      next.reservations[ref] = updated;
      return this.visible(updated, at, next);
    });
  }

  alerts(at: Date, query: { email?: string; slug?: string; size?: string }) {
    const versions = new Map<string, string | null>();
    for (const change of this.journal.alertChanges ?? []) {
      if (existsAt(change.at, at)) versions.set(change.id, change.size);
    }
    const rows: Alert[] = [];
    for (const source of [...this.seed.alerts, ...this.journal.alerts]) {
      if (
        !existsAt(source.at, at) ||
        (query.email && source.email.toLowerCase() !== query.email.toLowerCase())
      )
        continue;
      const size = versions.has(source.id) ? versions.get(source.id) : source.size;
      if (
        !size ||
        (query.slug && source.slug !== query.slug) ||
        (query.size && size !== query.size)
      )
        continue;
      rows.push({ ...source, size });
    }
    return rows;
  }
  addAlert(input: AlertInput) {
    const at = readInstant(input.at);
    const stock = this.seed.exported.stock;
    if (
      !Object.hasOwn(stock, input.slug) ||
      !Object.values(stock[input.slug]).some((sizes) => Object.hasOwn(sizes, input.size))
    )
      throw new VendorError(400, 'Unknown size');
    if (input.shops?.some((id) => !this.seed.shops.some((s) => s.status === 'open' && s.id === id)))
      throw new VendorError(400, 'Unknown shop');
    const [existing] = this.alerts(at, input);
    if (existing) return { ...existing, alreadySubscribed: true };
    const row: Alert = {
      ...input,
      at: at.toISOString(),
      shops: input.shops ?? null,
      id: randomUUID(),
    };
    return this.update((next) => {
      next.alerts.push(row);
      return row;
    });
  }
  reviseAlert(id: string, email: string, size: string | null, at: Date) {
    const active = this.alerts(at, { email });
    const current = active.find((entry) => entry.id === id);
    if (!current) throw new VendorError(404, 'Alert not found');
    if (size === current.size) return current;
    if (
      size &&
      !Object.values(this.seed.exported.stock[current.slug] ?? {}).some((sizes) =>
        Object.hasOwn(sizes, size),
      )
    ) {
      throw new VendorError(400, 'Unknown size');
    }
    if (
      size &&
      active.some((entry) => entry.id !== id && entry.slug === current.slug && entry.size === size)
    ) {
      throw new VendorError(409, 'You already have an alert for that size');
    }
    if (
      this.journal.alertChanges?.some(
        (change) => change.id === id && Date.parse(change.at) > at.getTime(),
      )
    ) {
      throw new VendorError(409, 'There is a newer change to this alert');
    }
    return this.update((next) => {
      (next.alertChanges ??= []).push({ id, size, at: at.toISOString() });
      return size ? { ...current, size } : null;
    });
  }
}
