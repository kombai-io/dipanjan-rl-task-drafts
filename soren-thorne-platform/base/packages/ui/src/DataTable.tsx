import { Popover } from './Choices.tsx';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Input } from './controls.tsx';
import { Pagination, LoadingSkeleton } from './PageControls.tsx';
export interface DataColumn<T> {
  key: string;
  label: string;
  value: (row: T) => string | number;
  render?: (row: T) => ReactNode;
  sortable?: boolean;
  /** Numbers, money and quantities: right-aligned, with figures that line up. */
  num?: boolean;
}
export interface TableView {
  q: string;
  sort: string;
  desc: boolean;
  page: number;
  pageSize: number;
  hidden: string[];
  compact: boolean;
}
export const initialTableView: TableView = {
  q: '',
  sort: '',
  desc: false,
  page: 1,
  pageSize: 25,
  hidden: [],
  compact: false,
};
export function readTableView(params: URLSearchParams, prefix: string): TableView {
  const get = (name: string) => params.get(prefix + name);
  return {
    q: get('q') ?? '',
    sort: get('sort') ?? '',
    desc: (get('order') ?? get('dir')) === 'desc',
    page: Math.max(1, Number.parseInt(get('page') ?? '1', 10) || 1),
    pageSize: (get('size') ?? get('pageSize')) === '50' ? 50 : 25,
    hidden: (get('hide') ?? '').split(',').filter(Boolean),
    compact: get('compact') === '1',
  };
}
export function writeTableView(params: URLSearchParams, prefix: string, view: TableView) {
  const updated = new URLSearchParams(params);
  updated.delete(prefix + 'dir');
  updated.delete(prefix + 'order');
  updated.delete(prefix + 'pageSize');
  updated.delete(prefix + 'size');
  const values = {
    q: view.q,
    sort: view.sort,
    [prefix ? 'order' : 'dir']: view.desc ? 'desc' : prefix ? '' : 'asc',
    page: view.page > 1 ? String(view.page) : '',
    [prefix ? 'size' : 'pageSize']: view.pageSize === 50 ? '50' : '',
    hide: view.hidden.join(','),
    compact: view.compact ? '1' : '',
  };
  for (const [key, v] of Object.entries(values)) {
    if (v) updated.set(prefix + key, v);
    else updated.delete(prefix + key);
  }
  return updated;
}
function PageSelection({
  all,
  some,
  onChange,
}: {
  all: boolean;
  some: boolean;
  onChange: () => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = some && !all;
  }, [all, some]);
  return (
    <label>
      <input type="checkbox" ref={ref} checked={all} onChange={onChange} />
      <span className="sr-only">Select page</span>
    </label>
  );
}
export interface DataTableProps<T> {
  label: string;
  rows: readonly T[];
  columns: DataColumn<T>[];
  getKey: (row: T) => string;
  empty: ReactNode;
  selection?: ReadonlySet<string> | readonly string[];
  onSelectionChange?: (ids: Set<string>) => void;
  view?: TableView;
  onViewChange?: (view: TableView) => void;
  pending?: boolean;
  error?: string;
  onRetry?: () => void;
  action?: ReactNode;
  searchLabel?: string;
  noMatches?: string;
  clearLabel?: string;
  firstColumnHeading?: boolean;
  searchText?: (row: T) => string;
  serverTotal?: number;
  rowLabel?: (row: T) => string;
  /** Filters shown in the toolbar between the search and Table options. */
  filters?: ReactNode;
  /** Keeps the heading for screen readers only, when the page title already says it. */
  hideLabel?: boolean;
  /** Rows for a tfoot, such as totals. */
  footer?: ReactNode;
  /** Shows the search and Table options only once the list has this many rows. */
  toolsFrom?: number;
}
export function DataTable<T>({
  label,
  rows,
  columns,
  getKey,
  empty,
  selection,
  onSelectionChange,
  view: controlled,
  onViewChange,
  pending,
  error,
  onRetry,
  action,
  searchLabel,
  noMatches = 'No rows match this search.',
  clearLabel = 'Clear search',
  firstColumnHeading = false,
  searchText,
  serverTotal,
  rowLabel,
  filters,
  hideLabel = false,
  footer,
  toolsFrom = 0,
}: DataTableProps<T>) {
  const id = useId();
  const [local, setLocal] = useState(initialTableView);
  const view = controlled ?? local;
  function update(fields: Partial<TableView>) {
    const next = { ...view, ...fields };
    if (!controlled) setLocal(next);
    onViewChange?.(next);
  }
  const term = view.q.trim().toLocaleLowerCase();
  const visible = columns.filter((c) => !view.hidden.includes(c.key));
  const active = visible.length ? visible : columns.slice(0, 1);
  const result = useMemo(() => {
    if (serverTotal !== undefined) return rows;
    const matched = searchText
      ? rows.filter((row) =>
          term.split(/\s+/).every((word) => searchText(row).toLocaleLowerCase().includes(word)),
        )
      : rows.filter(
          (row) =>
            !term || columns.some((c) => String(c.value(row)).toLocaleLowerCase().includes(term)),
        );
    const c = columns.find((col) => col.key === view.sort && col.sortable !== false);
    if (c)
      matched.sort((a, b) => {
        const left = c.value(a),
          right = c.value(b);
        const cmp =
          typeof left === 'number' && typeof right === 'number'
            ? left - right
            : String(left).localeCompare(String(right), undefined, {
                numeric: true,
                sensitivity: 'base',
              });
        return (view.desc ? -1 : 1) * cmp;
      });
    return matched;
  }, [rows, columns, term, view.sort, view.desc, searchText, serverTotal]);
  const total = serverTotal ?? result.length;
  const current = Math.min(view.page, Math.max(1, Math.ceil(total / view.pageSize)));
  const page =
    serverTotal !== undefined
      ? result
      : result.slice((current - 1) * view.pageSize, current * view.pageSize);
  const tools =
    (serverTotal !== undefined ? serverTotal > 0 : rows.length >= toolsFrom) ||
    Boolean(term) ||
    view.hidden.length > 0;
  const ids = new Set(selection),
    all = page.length > 0 && page.every((row) => ids.has(getKey(row)));
  function togglePage() {
    const next = new Set(ids);
    for (const row of page) {
      if (all) next.delete(getKey(row));
      else next.add(getKey(row));
    }
    onSelectionChange?.(next);
  }
  function toggleRow(row: T) {
    const next = new Set(ids),
      key = getKey(row);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onSelectionChange?.(next);
  }
  return (
    <section className="kit-table" aria-labelledby={id} aria-busy={pending}>
      <h3 id={id} className={hideLabel ? 'sr-only' : undefined}>
        {label}
      </h3>
      {(tools || filters || action) && (
        <div className="kit-table-tools">
          {tools && (
            <Input
              label={searchLabel ?? 'Search ' + label.charAt(0).toLowerCase() + label.slice(1)}
              type="search"
              value={view.q}
              onChange={(e) => update({ q: e.target.value, page: 1 })}
            />
          )}
          {filters}
          {tools && (
            <Popover label="Table options">
              <fieldset>
                <legend>Visible columns</legend>
                {columns.map((c) => (
                  <label key={c.key}>
                    <input
                      type="checkbox"
                      checked={active.some((col) => col.key === c.key)}
                      disabled={active.length === 1 && active[0].key === c.key}
                      onChange={(e) =>
                        update({
                          hidden: e.target.checked
                            ? view.hidden.filter((k) => k !== c.key)
                            : [...view.hidden, c.key],
                        })
                      }
                    />
                    {c.label}
                  </label>
                ))}
              </fieldset>
              <label>
                <input
                  type="checkbox"
                  checked={view.compact}
                  onChange={(e) => update({ compact: e.target.checked })}
                />
                Compact rows
              </label>
            </Popover>
          )}
          {action}
        </div>
      )}
      {error ? (
        <p role="alert">
          {error}{' '}
          {onRetry && (
            <button type="button" onClick={onRetry}>
              Try again
            </button>
          )}
        </p>
      ) : pending ? (
        <LoadingSkeleton
          className="kit-table-skeleton"
          label={'Loading ' + label}
          visibleLabel={false}
        />
      ) : !result.length ? (
        <div role="status">
          {rows.length || term ? (
            <>
              <p>{noMatches}</p>
              <button type="button" onClick={() => update({ q: '', page: 1 })}>
                {clearLabel}
              </button>
            </>
          ) : (
            empty
          )}
        </div>
      ) : (
        <>
          {onSelectionChange && (
            <p role="status" className="kit-selection">
              {ids.size} selected
              {ids.size > 0 && (
                <button
                  type="button"
                  className="link-under"
                  onClick={() => onSelectionChange(new Set())}
                >
                  Clear selection
                </button>
              )}
            </p>
          )}
          <div className="kit-scroll">
            <table data-density={view.compact ? 'compact' : undefined}>
              <caption>{label}</caption>
              <thead>
                <tr>
                  {onSelectionChange && (
                    <th scope="col" className="kit-select">
                      <PageSelection
                        all={all}
                        some={page.some((r) => ids.has(getKey(r)))}
                        onChange={togglePage}
                      />
                    </th>
                  )}
                  {active.map((c) => (
                    <th
                      scope="col"
                      key={c.key}
                      className={c.num ? 'num' : undefined}
                      aria-sort={
                        view.sort === c.key ? (view.desc ? 'descending' : 'ascending') : undefined
                      }
                    >
                      {c.sortable === false ? (
                        c.label
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            update({
                              sort: c.key,
                              desc: view.sort === c.key && !view.desc,
                              page: 1,
                            })
                          }
                        >
                          {c.label}
                          {view.sort === c.key ? (view.desc ? ' ↓' : ' ↑') : ''}
                        </button>
                      )}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {page.map((row) => (
                  <tr key={getKey(row)}>
                    {onSelectionChange && (
                      <td className="kit-select">
                        <label>
                          <input
                            type="checkbox"
                            checked={ids.has(getKey(row))}
                            onChange={() => toggleRow(row)}
                          />{' '}
                          <span className="sr-only">
                            {'Select ' + (rowLabel?.(row) ?? getKey(row))}
                          </span>
                        </label>
                      </td>
                    )}
                    {active.map((c, index) => {
                      const content = c.render ? c.render(row) : c.value(row);
                      const className = c.num ? 'num' : undefined;
                      return firstColumnHeading && !index ? (
                        <th key={c.key} scope="row" className={className}>
                          {content}
                        </th>
                      ) : (
                        <td key={c.key} className={className}>
                          {content}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
              {footer && <tfoot>{footer}</tfoot>}
            </table>
          </div>
          {(total > 25 || current > 1) && (
            <Pagination
              page={current}
              pageSize={view.pageSize}
              total={total}
              onPageChange={(page) => update({ page })}
              onPageSizeChange={(pageSize) => update({ pageSize, page: 1 })}
            />
          )}
        </>
      )}
    </section>
  );
}
