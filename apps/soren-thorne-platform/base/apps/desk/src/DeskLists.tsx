import { useEffect, type RefObject, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@st/ui';

export type ParamUpdates = Record<string, string | number | null>;
export type UpdateParams = (changes: ParamUpdates, replace?: boolean) => void;

export function useDeskParams() {
  const [params, setParams] = useSearchParams();
  function update(changes: ParamUpdates, replace = false) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, String(value));
      else next.delete(key);
    }
    setParams(next, { replace });
  }
  return { params, update };
}

export function pageSettings(params: URLSearchParams, prefix = '') {
  const requested = Number(params.get(prefix + 'page'));
  const page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
  const limit = params.get(prefix + 'limit') === '50' ? 50 : 25;
  return { page, limit };
}

export function pageOf<T>(rows: T[], page: number, limit: number) {
  const current = Math.min(page, Math.max(1, Math.ceil(rows.length / limit)));
  return { current, rows: rows.slice((current - 1) * limit, current * limit) };
}

const smallestPage = 25;

/** Paging for a list. Lists that fit on the smallest page show no pager. */
export function Pager({
  total,
  page,
  limit,
  update,
  label,
  prefix = '',
}: {
  total: number;
  page: number;
  limit: number;
  update: UpdateParams;
  label: string;
  prefix?: string;
}) {
  const last = Math.max(1, Math.ceil(total / limit));
  const current = Math.min(last, page);
  if (total <= smallestPage) return null;
  return (
    <nav className="desk-pager desk-no-print" aria-label={label + ' pagination'}>
      <p className="mono" role="status">
        {total ? (current - 1) * limit + 1 : 0}–{Math.min(current * limit, total)} of {total}
      </p>
      <label>
        Rows per page{' '}
        <select
          value={limit}
          onChange={(event) =>
            update({ [prefix + 'limit']: event.target.value, [prefix + 'page']: null })
          }
        >
          <option>25</option>
          <option>50</option>
        </select>
      </label>
      <Button
        variant="outline"
        disabled={current <= 1}
        onClick={() => update({ [prefix + 'page']: current - 1 })}
      >
        Previous
      </Button>
      <Button
        variant="outline"
        disabled={current >= last}
        onClick={() => update({ [prefix + 'page']: current + 1 })}
      >
        Next
      </Button>
    </nav>
  );
}

export type DeskSort = { key: string; direction: 'asc' | 'desc' };
export type DeskColumn<T> = {
  key: string;
  label: string;
  value: (row: T) => string | number;
  num?: boolean;
};

export function tableSort(params: URLSearchParams, fallback: DeskSort, prefix = ''): DeskSort {
  const key = params.get(prefix + 'sort');
  const direction = params.get(prefix + 'direction');
  return key ? { key, direction: direction === 'desc' ? 'desc' : 'asc' } : fallback;
}

export function sortedRows<T>(rows: T[], columns: DeskColumn<T>[], sort: DeskSort) {
  const column = columns.find((candidate) => candidate.key === sort.key);
  if (!column) return rows;
  return [...rows].sort((a, b) => {
    const left = column.value(a);
    const right = column.value(b);
    const result =
      typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left).localeCompare(String(right), 'en', { numeric: true });
    return sort.direction === 'desc' ? -result : result;
  });
}

export function SortHeading({
  column,
  sort,
  update,
  prefix = '',
}: {
  column: Pick<DeskColumn<never>, 'key' | 'label' | 'num'>;
  sort: DeskSort;
  update: UpdateParams;
  prefix?: string;
}) {
  const active = sort.key === column.key;
  return (
    <th
      scope="col"
      className={column.num ? 'num' : undefined}
      aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
    >
      <button
        type="button"
        className="desk-sort"
        onClick={() =>
          update({
            [prefix + 'sort']: column.key,
            [prefix + 'direction']: active && sort.direction === 'asc' ? 'desc' : 'asc',
            [prefix + 'page']: null,
          })
        }
      >
        {column.label}
        {active && <span aria-hidden="true">{sort.direction === 'asc' ? ' ↑' : ' ↓'}</span>}
      </button>
    </th>
  );
}

export function EmptyDesk({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="desk-empty desk-empty-action">
      <p>{children}</p>
      {action}
    </div>
  );
}

export function useDeskShortcuts(area: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.defaultPrevented ||
        document.querySelector('dialog[open]') ||
        target?.closest('input, select, textarea, [contenteditable]')
      )
        return;
      if (event.key === '/') {
        const search = area.current?.querySelector<HTMLElement>('[data-desk-search]');
        if (search) {
          event.preventDefault();
          search.focus();
        }
        return;
      }
      const links = [
        ...(area.current?.querySelectorAll<HTMLElement>('[data-desk-row]') ?? []),
      ].filter((link) => !link.closest('[hidden]'));
      if (!links.length) return;
      if (event.key === 'j' || event.key === 'k') {
        const current = links.findIndex((link) => link === target);
        const next =
          current < 0
            ? event.key === 'j'
              ? 0
              : links.length - 1
            : Math.max(0, Math.min(links.length - 1, current + (event.key === 'j' ? 1 : -1)));
        event.preventDefault();
        links[next]?.focus();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [area]);
}
