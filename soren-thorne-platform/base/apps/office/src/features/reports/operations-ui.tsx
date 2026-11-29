import { useId } from 'react';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { Button, LoadingSkeleton } from '@st/ui';
import { apiPath, clockStamp, now } from '@st/shared/browser-clock';
import { SHOP_ZONE } from '@st/shared/time';
import type { OfficeShop } from '@st/shared/contracts/office';
import './operations.css';

class OfficeReadError extends Error {
  constructor(
    readonly status: number,
    message: string,
    /** True when the server gave no message, so the page's own wording can stand in. */
    readonly generic = false,
  ) {
    super(message);
  }
}

export const officeReadKey = (url: string, fallback: string) => ['office', url, fallback];
export function useOperationsRead<T>(
  path: string,
  fallback: string,
  enabled = true,
  retainPageFor?: string,
) {
  const url = apiPath('/api/office/' + path);
  return useQuery<T, OfficeReadError>({
    queryKey: officeReadKey(url, fallback),
    enabled,
    placeholderData: (previous, previousQuery) =>
      retainPageFor &&
      typeof previousQuery?.queryKey[1] === 'string' &&
      previousQuery.queryKey[1].split('?')[0] ===
        apiPath('/api/office/' + retainPageFor).split('?')[0]
        ? previous
        : undefined,
    queryFn: async ({ signal }) => {
      const response = await fetch(url, { signal });
      if (!response.ok) {
        const problem = await response.json().catch(() => null);
        const message = problem?.error?.message;
        throw new OfficeReadError(response.status, message ?? fallback, !message);
      }
      return response.json();
    },
    retry: false,
  });
}

export function OfficeLoading({ label }: { label: string }) {
  return (
    <LoadingSkeleton className="office-skeleton" label={label} count={6} visibleLabel={false} />
  );
}

export function OfficeError({
  message,
  retry,
  retrying = false,
}: {
  message: string;
  retry?: () => void;
  retrying?: boolean;
}) {
  return (
    <div className="office-error">
      <p role="alert">{message}</p>
      {retry && (
        <Button variant="outline" disabled={retrying} onClick={retry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function OperationsState({
  query,
  loading,
  retryMissing = false,
  failure,
}: {
  query: UseQueryResult<unknown, OfficeReadError>;
  loading: string;
  retryMissing?: boolean;
  /** The page's own wording for a failed read the server didn't explain. */
  failure?: string;
}) {
  if (query.isPending) return <OfficeLoading label={loading} />;
  if (!query.isError) return null;
  const unexplained = !(query.error instanceof OfficeReadError) || query.error.generic;
  return (
    <OfficeError
      message={failure && unexplained ? failure : query.error.message}
      retrying={query.isFetching}
      retry={
        retryMissing || query.error.status !== 404
          ? () => {
              void query.refetch();
            }
          : undefined
      }
    />
  );
}

export function shopName(shops: OfficeShop[], id: string) {
  return shops.find((shop) => shop.id === id)?.name ?? id;
}

export const roleLabel = (role: string) => role.charAt(0).toUpperCase() + role.slice(1);

function dayFormat(zone: string, year: boolean) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...(year && { year: 'numeric' }),
  });
}
const yearIn = (zone: string, date: Date) =>
  new Intl.DateTimeFormat('en-US', { timeZone: zone, year: 'numeric' }).format(date);
const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: SHOP_ZONE,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});
const rangeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** "Thu 19 Nov" or "Thu 19 Nov, 2:30pm", with the year when it isn't this year. */
export function officeDate(at: string, withTime = false) {
  const date = new Date(at);
  if (!Number.isFinite(date.getTime())) return at;
  const zone = at.length === 10 ? 'UTC' : SHOP_ZONE;
  const day = dayFormat(zone, yearIn(zone, date) !== yearIn(SHOP_ZONE, now()))
    .format(date)
    .replace(/^(\w+),/, '$1')
    .replace('Sept', 'Sep');
  if (!withTime || at.length === 10) return day;
  return day + ', ' + clock.format(date).replace(':00', '').replace(/\s/g, '').toLowerCase();
}

export function OfficeDate({ at, withTime = false }: { at: string; withTime?: boolean }) {
  return <time dateTime={at}>{officeDate(at, withTime)}</time>;
}

/** Two calendar days (YYYY-MM-DD) as "21 Oct – 19 Nov 2026". */
export function officeRange(from: string, to: string) {
  const start = new Date(from + 'T00:00:00Z'),
    end = new Date(to + 'T00:00:00Z');
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()))
    return from + ' – ' + to;
  return rangeFormat
    .formatRange(start, end)
    .replaceAll('Sept', 'Sep')
    .replace(/\s+–\s+/, ' – ');
}

export type Range = { from: string; to: string };

/** Two dates under one label, so the range lines up with the selects beside it. */
export function RangeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Range;
  onChange(range: Range): void;
}) {
  const id = useId();
  return (
    <div className="form-field office-range">
      <span id={id}>{label}</span>
      <div role="group" aria-labelledby={id}>
        <input
          type="date"
          aria-label={label + ' from'}
          value={value.from}
          max={value.to || undefined}
          onChange={(e) => onChange({ ...value, from: e.target.value })}
        />
        <span aria-hidden="true">–</span>
        <input
          type="date"
          aria-label={label + ' to'}
          value={value.to}
          min={value.from || undefined}
          onChange={(e) => onChange({ ...value, to: e.target.value })}
        />
      </div>
    </div>
  );
}

/** Today in the shops' time zone, as YYYY-MM-DD. A ?now= time keeps its own date. */
export function officeToday() {
  return clockStamp().slice(0, 10);
}

/** A calendar day moved by whole days. */
export function addDays(day: string, days: number) {
  const date = new Date(day + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
