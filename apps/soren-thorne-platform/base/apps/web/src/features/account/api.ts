import { useQuery, type QueryClient, type QueryKey } from '@tanstack/react-query';
import { apiPath, now } from '@st/shared/browser-clock';
import { localStamp } from '@st/shared/time';
import { accountProfile, accountWishlist, type AccountAlert } from '@st/shared/contracts/account';
import type { Reservation } from '@st/shared/types';
import { checked } from '../feedback.tsx';

export type AccountReservation = Omit<Reservation, 'code'>;
export const accountKey = ['web', 'account'];
export const wishlistKey = (customerId?: string) => ['web', 'wishlist', customerId];

export async function accountRequest<T>(path: string, init?: RequestInit, at?: Date): Promise<T> {
  const response = await checked(
    await fetch(apiPath('/api/web' + path, at), { cache: 'no-store', ...init }),
  );
  return response.status === 202 || response.status === 204 ? (undefined as T) : response.json();
}

export function accountBody(method: 'POST' | 'PUT' | 'PATCH', value: unknown): RequestInit {
  return { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(value) };
}

export function useAccountData<T>(
  customerId: string,
  section: string,
  select?: (data: unknown) => T,
) {
  const at = now();
  return useQuery({
    queryKey: [...accountKey, customerId, section, localStamp(at)],
    queryFn: ({ signal }) => accountRequest<T>('/account/' + section, { signal }, at),
    select,
    retry: false,
    staleTime: 15_000,
  });
}

export const useAccountProfile = (customerId: string) =>
  useAccountData(customerId, 'profile', accountProfile.parse);
export const useAccountReservations = (customerId: string) =>
  useAccountData<AccountReservation[]>(customerId, 'reservations');
export const useAccountReservation = (customerId: string, ref: string) =>
  useAccountData<AccountReservation>(customerId, 'reservations/' + encodeURIComponent(ref));
export const useAccountAlerts = (customerId: string) =>
  useAccountData<AccountAlert[]>(customerId, 'alerts');

export function useAccountWishlist(customerId?: string) {
  const at = now();
  return useQuery({
    queryKey: [...wishlistKey(customerId), localStamp(at)],
    enabled: Boolean(customerId),
    queryFn: ({ signal }) => accountRequest<unknown>('/wishlist', { signal }, at),
    select: accountWishlist.parse,
    retry: false,
    staleTime: 15_000,
  });
}

export function saveWishlist(slug: string, saved: boolean, size?: string | null) {
  return accountRequest(
    '/wishlist/' + encodeURIComponent(slug),
    accountBody('PUT', { saved, size }),
  );
}

export type SavedPiece = { slug: string; size: string | null };
export type AccountPage<T> = {
  rows: T[];
  total: number;
  page: number;
  pageSize: number;
  unfilteredTotal: number;
};
export function useAccountPage<T, Page extends AccountPage<T> = AccountPage<T>>(
  id: string,
  section: string,
  params: URLSearchParams,
) {
  const at = now();
  const route = section === 'wishlist' ? '/wishlist' : '/account/' + section;
  const prefix = [...accountKey, id, section];
  const path = route + '?' + params;
  const key = [...prefix, localStamp(at), path];
  const query = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => accountRequest<Page>(path, { signal }, at),
    staleTime: 15_000,
    retry: false,
  });
  return { query, key, prefix };
}

export async function optimisticRows<T>(
  cache: QueryClient,
  key: QueryKey,
  transform: (rows: T[]) => T[],
) {
  await cache.cancelQueries({ queryKey: key, exact: true });
  const previous = cache.getQueryData<AccountPage<T>>(key);
  if (previous) {
    const rows = transform(previous.rows);
    cache.setQueryData(key, {
      ...previous,
      rows,
      total: previous.total + rows.length - previous.rows.length,
    });
  }
  return () => {
    if (previous) cache.setQueryData(key, previous);
  };
}
