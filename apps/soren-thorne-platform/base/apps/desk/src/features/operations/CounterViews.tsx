import { Fragment, useRef, type ReactNode } from 'react';
import { Button, Input, Table } from '@st/ui';
import { now } from '@st/shared/browser-clock';
import type { ZodError } from 'zod';
import { DeskRequestError, writeDesk } from '../../api.ts';
import {
  EmptyDesk,
  Pager,
  SortHeading,
  pageSettings,
  tableSort,
  useDeskParams,
} from '../../DeskLists.tsx';
import { RequestFeedback } from '../../DeskParts.tsx';
import { useDeskData } from '../../desk-data.ts';

export type CounterColumn<T> = {
  key: string;
  label: string;
  cell: (row: T) => ReactNode;
  num?: boolean;
};
export type CounterPage<T> = {
  rows: T[];
  total: number;
  unfiltered: number;
  page: number;
  limit: number;
};
export type FieldErrors = Record<string, string>;

export function useCounterPage<T, Extra extends object = Record<never, never>>(
  path: string,
  at: Date,
  error: string,
  filters: Record<string, string>,
  sortKey: string,
  direction: 'asc' | 'desc' = 'asc',
  enabled = true,
  prefix = '',
) {
  const { params, update } = useDeskParams();
  const { page, limit } = pageSettings(params, prefix);
  const sort = tableSort(params, { key: sortKey, direction }, prefix);
  const search = (params.get(prefix + 'q') ?? '').slice(0, 160);
  const query = new URLSearchParams({
    ...filters,
    q: search,
    page: String(page),
    limit: String(limit),
    sort: sort.key,
    direction: sort.direction,
  });
  const queryPath = path + '?' + query;
  const data = useDeskData<CounterPage<T> & Extra>(queryPath, at, error, enabled);
  return { data, sort, search, params, update, prefix, queryPath };
}
type PageState<T> = ReturnType<typeof useCounterPage<T>>;

export function CounterTable<T>({
  label,
  loading,
  list,
  columns,
  getKey,
  empty,
  action,
  children,
  rowClass,
  className = '',
  tableClass = '',
  groupBy,
}: {
  label: string;
  loading: string;
  list: PageState<T>;
  columns: CounterColumn<T>[];
  getKey: (row: T) => string;
  empty: string;
  action?: ReactNode;
  children?: ReactNode;
  rowClass?: (row: T) => string | undefined;
  className?: string;
  tableClass?: string;
  groupBy?: (row: T) => string;
}) {
  const { data, sort, search, prefix, update } = list;
  const results = data.data;
  return (
    <div className={('desk-list ' + className).trim()}>
      <div className="desk-form-row desk-list-tools">
        <Input
          label={'Search ' + label.toLowerCase()}
          type="search"
          data-desk-search
          value={search}
          maxLength={160}
          onChange={(event) =>
            update({ [prefix + 'q']: event.target.value, [prefix + 'page']: null }, true)
          }
        />
        {children}
      </div>
      <RequestFeedback
        pending={data.isPending}
        error={data.error}
        retry={data.refetch}
        label={loading}
      />
      {results &&
        (results.rows.length ? (
          <>
            <div className="desk-table-scroll">
              <Table
                caption={label}
                density="compact"
                className={('desk-table ' + tableClass).trim()}
              >
                <thead>
                  <tr>
                    {columns.map((column) => (
                      <SortHeading
                        key={column.key}
                        column={column}
                        sort={sort}
                        update={update}
                        prefix={prefix}
                      />
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {results.rows.map((row, index) => {
                    const group = groupBy?.(row);
                    const heading =
                      group !== undefined &&
                      (index === 0 || groupBy?.(results.rows[index - 1]) !== group);
                    return (
                      <Fragment key={getKey(row)}>
                        {heading && (
                          <tr className="desk-group-row">
                            <th scope="colgroup" colSpan={columns.length}>
                              {group}
                            </th>
                          </tr>
                        )}
                        <tr className={rowClass?.(row)}>
                          {columns.map((column, cell) =>
                            cell === 0 ? (
                              <th key={column.key} scope="row">
                                {column.cell(row)}
                              </th>
                            ) : (
                              <td key={column.key} className={column.num ? 'num' : undefined}>
                                {column.cell(row)}
                              </td>
                            ),
                          )}
                        </tr>
                      </Fragment>
                    );
                  })}
                </tbody>
              </Table>
            </div>
            <Pager
              total={results.total}
              page={results.page}
              limit={results.limit}
              label={label}
              update={update}
              prefix={prefix}
            />
          </>
        ) : (
          <EmptyDesk
            action={
              results.unfiltered ? (
                <Button
                  variant="outline"
                  onClick={() => update({ [prefix + 'q']: null, [prefix + 'page']: null })}
                >
                  Clear search
                </Button>
              ) : (
                action
              )
            }
          >
            {results.unfiltered ? 'No entries match this search.' : empty}
          </EmptyDesk>
        ))}
    </div>
  );
}

/** Field messages from a failed parse. `plain` words the message for an empty or missing field. */
export function errorsFor(error: ZodError, plain: Record<string, string> = {}): FieldErrors {
  return Object.fromEntries(
    error.issues.map((issue) => {
      const path = issue.path.join('.') || 'form';
      const empty =
        issue.code === 'invalid_type' ||
        (issue.code === 'too_small' && issue.type === 'string' && issue.minimum === 1);
      return [path, (empty && plain[path]) || issue.message];
    }),
  );
}
export function serverFields(error: Error | null): FieldErrors {
  return error instanceof DeskRequestError ? (error.fields ?? {}) : {};
}
export function FormProblem({ fields, error }: { fields: FieldErrors; error?: Error | null }) {
  if (!Object.keys(fields).length && !error) return null;
  return (
    <div className="desk-form-summary desk-problem" role="alert">
      {Object.keys(fields).length ? (
        <>
          <strong>Check the highlighted fields.</strong>
          <ul>
            {[...new Set(Object.values(fields))].map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </>
      ) : (
        <p>{error?.message}</p>
      )}
    </div>
  );
}
export function CounterNotice({ children }: { children: ReactNode }) {
  return (
    <p className="desk-toast" role="status">
      {children}
    </p>
  );
}

type Attempt = { payload: string; key: string; date: Date };

export function useCounterWrite() {
  const last = useRef<Attempt | undefined>(undefined);
  return <T,>(
    path: string,
    input: object,
    error: string,
    options: { method?: 'POST' | 'PATCH'; repeatSafe?: boolean } = {},
  ) => {
    if (!options.repeatSafe) return writeDesk<T>(path, now(), error, input, options.method);
    const payload = path + '\n' + JSON.stringify(input);
    const attempt =
      last.current?.payload === payload
        ? last.current
        : { payload, key: crypto.randomUUID(), date: now() };
    last.current = attempt;
    return writeDesk<T>(path, attempt.date, error, { ...input, key: attempt.key }, options.method);
  };
}

export const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const cash = (cents: number) => dollars.format(cents / 100);
export function deskNumber(value: string) {
  return /^\d+$/.test(value.trim()) ? Number(value) : Number.NaN;
}
