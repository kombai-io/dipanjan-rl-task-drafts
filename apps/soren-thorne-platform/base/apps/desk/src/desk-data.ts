import { useQuery } from '@tanstack/react-query';
import { now } from '@st/shared/browser-clock';
import { localStamp } from '@st/shared/time';
import type { Reservation, ReservationItem } from '@st/shared/types';
import { readDesk } from './api.ts';

export const deskDataKey = ['desk', 'data'] as const;

export type Counter = {
  place: string;
  address: string;
  hours: string;
  today: { from: string; to: string } | null;
};

export type CounterResponse = { asOf: string; counter: Counter };

export type ReportLine = {
  ref: string;
  customer: string;
  item: ReservationItem;
  actionAt: string;
};

export type DeskNote = {
  id: number | string;
  version: number;
  body: string;
  author: string;
  authorEmail: string;
  createdAt: string;
  editedAt: string | null;
};

export type ReservationDetail = {
  reservation: Omit<Reservation, 'code'>;
  notes: DeskNote[];
  ready: string;
  holdEnds: string;
};

export function deskPathKey(path: string, at: Date, message?: string) {
  const key = [...deskDataKey, path, localStamp(at)] as const;
  return message ? ([...key, message] as const) : key;
}

export function useDeskData<T>(path: string, at: Date, message: string, enabled = true) {
  return useQuery({
    queryKey: deskPathKey(path, at, message),
    queryFn: ({ signal }) => readDesk<T>(path, now(), message, signal),
    retry: false,
    enabled,
  });
}

export function useCatalog(at: Date) {
  return useDeskData<
    {
      slug: string;
      name: string;
      sizes: string[];
      color: string;
      category: string;
      brand: string;
      price?: number;
    }[]
  >('/api/web/catalog', at, 'Could not load pieces.');
}

export function pieceName(slug: string, names: ReadonlyMap<string, string>) {
  return names.get(slug) ?? slug.replaceAll('-', ' ');
}

/** The colour of each piece, by slug, for telling colourways apart. */
export function pieceColours(catalog: ReturnType<typeof useCatalog>) {
  return new Map(catalog.data?.map((piece) => [piece.slug, piece.color]));
}
