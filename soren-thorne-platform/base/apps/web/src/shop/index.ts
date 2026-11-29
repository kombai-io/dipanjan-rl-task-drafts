import shopsJson from '../../../../shop-system/seed/shops.json';
import { useQuery } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';
import { apiPath, now } from '@st/shared/browser-clock';
import { pickupWindow as windowAt, shopOn as recordOn, type PickupWindow } from '@st/shared/pickup';
import { localStamp, parseLocal } from '@st/shared/time';
import type { Store, Stock, Reservation } from '@st/shared/types';
import { reservationAttempt, finishReservationAttempt } from './reservation-attempt.ts';
import { checked } from '../features/feedback.tsx';
import type { ReservationInput } from '@st/shared/contracts/vendor';

export { now };
export const stores = (shopsJson as unknown as Store[]).filter((s) => s.status === 'open');
export const DEFAULT_STORE_ID = 'red-hook';
export const STORE_KEY = 'st-store';

const isStoreId = (id: string | null): id is string => !!id && stores.some((s) => s.id === id);
const storeById = (id: string) => {
  const s = stores.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown shop: ${id}`);
  return s;
};

/* ---------- Selected shop ---------- */

/* ?store=<id> selects a shop and saves it in localStorage. Without it, the saved shop is used,
   and Red Hook if none is saved. Unknown ids are ignored. */
export function getStoreId(): string {
  const asked = new URLSearchParams(location.search).get('store');
  if (isStoreId(asked)) {
    try {
      localStorage.setItem(STORE_KEY, asked);
    } catch {
      /* private mode */
    }
    return asked;
  }
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (isStoreId(saved)) return saved;
  } catch {
    /* private mode */
  }
  return DEFAULT_STORE_ID;
}

/* Saves the shop and reloads the page. Other query params are kept; ?store= is dropped,
   because it would override the saved shop. */
export function setStoreId(id: string) {
  if (!isStoreId(id)) return;
  const url = new URL(location.href);
  try {
    localStorage.setItem(STORE_KEY, id);
    url.searchParams.delete('store');
  } catch {
    url.searchParams.set('store', id); // nowhere to save it, so carry it in the URL
  }
  if (url.href === location.href) location.reload();
  else location.replace(url.href);
}

/* ---------- Shops and pickup times ---------- */

/* A shop's record as it stands at `at`: hours, fitting rooms and so on, with any change in its
   `scheduled` list that has taken effect by then. */
export function shopOn(id: string, at: Date = now()): Store {
  return recordOn(storeById(id), at);
}

/* When a piece reserved at `at` can be collected from a shop: { ready, holdEnds, open }.
   `open` lists the shop's opening periods between ready and holdEnds. `arrives` is for a piece
   with an arrival date when one is supplied. */
export function pickupWindow(storeId: string, at: Date, arrives?: Date): PickupWindow {
  return windowAt(storeById(storeId), at, arrives);
}

export function useStoreId() {
  return useSyncExternalStore(subscribe, getStoreId, () => DEFAULT_STORE_ID);
}
function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('popstate', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('popstate', callback);
  };
}
export async function fetchStock(at = now()): Promise<Stock> {
  const response = await fetch(apiPath('/api/web/stock', at));
  if (!response.ok) throw new Error('Stock request failed: ' + response.status);
  return (await response.json()).stock;
}
export function useStock(enabled = true) {
  const at = now();
  return useQuery({
    queryKey: ['web', 'stock', localStamp(at)],
    queryFn: () => fetchStock(at),
    enabled,
  });
}
export async function fetchReservation(
  ref: string,
  code: string,
  at = now(),
): Promise<Reservation | null> {
  const path =
    '/api/web/reservations/' + encodeURIComponent(ref) + '?' + new URLSearchParams({ code });
  const response = await fetch(apiPath(path, at));
  if (response.status === 404) return null;
  return (await checked(response)).json();
}
export async function createReservation(
  body: Omit<ReservationInput, 'at' | 'locale' | 'items'> & {
    locale?: 'en' | 'es';
    items: ReservationInput['items'][number][];
  },
): Promise<{ ref: string; code: string; createdAt: string }> {
  const input = { ...body, locale: body.locale ?? 'en' };
  const at = now();
  const attempt = await reservationAttempt(input, at);
  const originalClock = parseLocal(attempt.clock) ?? at;
  const response = await fetch(apiPath('/api/web/reservations', originalClock), {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'idempotency-key': attempt.key },
    body: JSON.stringify({ ...input, at: attempt.clock }),
  });
  if (response.status >= 400 && response.status < 500 && ![408, 429].includes(response.status)) {
    finishReservationAttempt(attempt.key);
  }
  const receipt = await (await checked(response)).json();
  finishReservationAttempt(attempt.key);
  return receipt;
}
