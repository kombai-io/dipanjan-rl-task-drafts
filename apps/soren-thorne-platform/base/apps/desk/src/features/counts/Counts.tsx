import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, Select, Table } from '@st/ui';
import { deskCountSubmit } from '@st/shared/contracts/desk-operations';
import type { CountInput, StockCount } from '@st/shared/contracts/vendor-retail';
import type { Staff } from '../../api.ts';
import {
  ConfirmAction,
  DeskTime,
  FactsPanel,
  PageHead,
  plural,
  RequestFeedback,
  shortDateLabel,
  StatusPill,
} from '../../DeskParts.tsx';
import {
  EmptyDesk,
  Pager,
  pageOf,
  pageSettings,
  SortHeading,
  sortedRows,
  tableSort,
  useDeskParams,
  type DeskColumn,
} from '../../DeskLists.tsx';
import {
  deskDataKey,
  deskPathKey,
  pieceColours,
  pieceName,
  useCatalog,
  useDeskData,
} from '../../desk-data.ts';
import { routes } from '../../routes.ts';
import {
  CounterNotice,
  CounterTable,
  deskNumber,
  errorsFor,
  FormProblem,
  serverFields,
  useCounterPage,
  useCounterWrite,
  type FieldErrors,
} from '../operations/CounterViews.tsx';

const root = '/api/desk/counts';
type Count = {
  id: string;
  version: number;
  createdAt: string;
  postedAt: string | null;
  preparedBy: string | null;
  postedBy: string | null;
  vendorCountId: string | null;
  lines: StockCount['lines'];
  names?: Record<string, string>;
};
type BlindRow = { slug: string; size: string; name: string; brand: string; category: string };
type CountEntry = BlindRow & { quantity: string };
const rowId = (row: Pick<BlindRow, 'slug' | 'size'>) => row.slug + '/' + row.size;

function sheetUrl() {
  return routes.url('counts') + '?mode=sheet';
}

export function CountsPage({ at }: { at: Date }) {
  const { params } = useDeskParams();
  const showingSheet = params.get('mode') === 'sheet';
  return (
    <>
      <PageHead title="Stock counts">
        <Link className="btn-outline" to={showingSheet ? routes.url('counts') : sheetUrl()}>
          {showingSheet ? 'Count history' : 'New count sheet'}
        </Link>
      </PageHead>
      <p className="micro">Red Hook</p>
      {showingSheet ? <BlindSheet at={at} /> : <CountHistory at={at} />}
    </>
  );
}

function CountHistory({ at }: { at: Date }) {
  const { params } = useDeskParams();
  const raw = params.get('status');
  const status = raw === 'posted' || raw === 'reviewed' ? raw : 'all';
  const list = useCounterPage<Count>(
    root,
    at,
    'Could not load count history.',
    { status },
    'date',
    'desc',
  );
  return (
    <CounterTable
      label="Count history"
      loading="Loading count history…"
      list={list}
      getKey={(row) => row.id}
      empty={
        status === 'reviewed'
          ? 'No count sheets are waiting for review.'
          : 'No count sheets have been recorded.'
      }
      action={
        <Link className="link-under" to={sheetUrl()}>
          Start a count sheet
        </Link>
      }
      columns={[
        {
          key: 'date',
          label: 'Counted',
          cell: (row) => (
            <Link className="link-under" data-desk-row to={routes.url('count', { id: row.id })}>
              <DeskTime at={row.createdAt} />
            </Link>
          ),
        },
        { key: 'status', label: 'Status', cell: (row) => (row.postedAt ? 'Posted' : 'For review') },
        { key: 'by', label: 'Prepared by', cell: (row) => row.preparedBy ?? 'Red Hook counter' },
        { key: 'lines', label: 'Sizes', cell: (row) => row.lines.length, num: true },
      ]}
    >
      <Select
        label="Count status"
        value={status}
        onChange={(event) => list.update({ status: event.target.value, page: null })}
      >
        <option value="all">All counts</option>
        <option value="reviewed">For review</option>
        <option value="posted">Posted</option>
      </Select>
    </CounterTable>
  );
}

function BlindSheet({ at }: { at: Date }) {
  const { params } = useDeskParams();
  const group = params.get('group') === 'category' ? 'category' : 'brand';
  const value = (params.get('value') ?? '').slice(0, 160);
  const list = useCounterPage<BlindRow, { groups: string[] }>(
    root + '/sheet',
    at,
    'Could not load this count sheet.',
    { group, value },
    group,
  );
  const catalog = useCatalog(at);
  const colours = pieceColours(catalog);
  const grouped = list.sort.key === group;
  const label = (row: BlindRow) =>
    [row.name, colours.get(row.slug), row.size].filter(Boolean).join(' · ');
  const [entries, setEntries] = useState<Record<string, CountEntry>>({});
  const [fields, setFields] = useState<FieldErrors>({});
  const write = useCounterWrite();
  const navigate = useNavigate();
  const client = useQueryClient();
  const mutation = useMutation({
    mutationFn: (lines: CountInput['lines']) =>
      write<Count>(root + '/review', { lines }, 'Could not submit the count for review.'),
    onSuccess: (row) => {
      void client.invalidateQueries({ queryKey: deskDataKey });
      void navigate(routes.url('count', { id: row.id }) + '?submitted=1');
    },
    onError: (error) => setFields(serverFields(error)),
  });
  const fieldId = useId();
  const numbered = Object.values(entries);
  const picked = numbered.filter((row) => row.quantity.trim() !== '');
  const code = (row: BlindRow) => 'count.' + rowId(row);

  function set(row: BlindRow, quantity: string) {
    setEntries((current) => ({ ...current, [rowId(row)]: { ...row, quantity } }));
    const path = code(row);
    if (path in fields)
      setFields((current) =>
        Object.fromEntries(Object.entries(current).filter(([key]) => key !== path)),
      );
    mutation.reset();
  }
  function valid(value: string) {
    const n = deskNumber(value);
    return Number.isInteger(n) && n >= 0 && n <= 10_000;
  }
  function validate(row: BlindRow) {
    const value = entries[rowId(row)]?.quantity;
    if (value && !valid(value))
      setFields((previous) => ({
        ...previous,
        [code(row)]: 'Enter a whole quantity from 0 to 10,000.',
      }));
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const lines = picked.map((row) => ({
      slug: row.slug,
      size: row.size,
      counted: deskNumber(row.quantity),
    }));
    const input = deskCountSubmit.safeParse({ lines });
    if (!input.success) {
      setFields({
        ...errorsFor(input.error),
        ...Object.fromEntries(
          picked
            .filter((row) => !valid(row.quantity))
            .map((row) => [code(row), 'Enter a whole quantity from 0 to 10,000.']),
        ),
      });
      return;
    }
    setFields({});
    mutation.mutate(input.data.lines);
  }

  const groups = list.data.data?.groups ?? [];
  return (
    <section className="desk-section desk-results" aria-labelledby="blind-stock">
      <h2 id="blind-stock" className="h-section">
        Blind count sheet
      </h2>
      <p>Enter the quantities you counted. Expected stock appears in the variance review.</p>
      <form className="desk-table-form desk-count-sheet" onSubmit={submit} noValidate>
        <CounterTable
          label="Count sizes"
          loading="Loading count sizes…"
          list={list}
          getKey={rowId}
          className="desk-sticky"
          tableClass="desk-entry-table"
          groupBy={grouped ? (row) => row[group] : undefined}
          empty="There are no sizes in this group."
          action={
            <Button
              type="button"
              variant="outline"
              onClick={() => list.update({ value: null, page: null })}
            >
              Show all sizes
            </Button>
          }
          columns={[
            { key: 'piece', label: 'Piece', cell: (row) => row.name },
            { key: 'colour', label: 'Colour', cell: (row) => colours.get(row.slug) ?? '—' },
            { key: 'size', label: 'Size', cell: (row) => row.size },
            ...(grouped
              ? []
              : [
                  {
                    key: group,
                    label: group === 'brand' ? 'Brand' : 'Category',
                    cell: (row: BlindRow) => row[group],
                  },
                ]),
            {
              key: 'counted',
              label: 'Counted',
              cell: (row) => (
                <Input
                  label={'Count ' + label(row)}
                  type="number"
                  min={0}
                  max={10000}
                  id={fieldId + '-' + rowId(row)}
                  value={entries[rowId(row)]?.quantity ?? ''}
                  disabled={mutation.isPending}
                  error={fields[code(row)]}
                  onBlur={() => validate(row)}
                  onChange={(event) => set(row, event.target.value)}
                />
              ),
            },
          ]}
        >
          <Select
            label="Group sizes by"
            value={group}
            onChange={(event) =>
              list.update({ group: event.target.value, value: null, page: null })
            }
          >
            <option value="brand">Brand</option>
            <option value="category">Category</option>
          </Select>
          <Select
            label={group === 'brand' ? 'Brand' : 'Category'}
            value={value}
            onChange={(event) => list.update({ value: event.target.value, page: null })}
          >
            <option value="">All {group === 'brand' ? 'brands' : 'categories'}</option>
            {groups.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </CounterTable>
        <div className="desk-form-row desk-actions">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? 'Opening variance review…' : 'Submit for variance review'}
          </Button>
          <p className="desk-hint" aria-live="polite">
            {plural(picked.length, 'size')} counted
          </p>
          <FormProblem fields={fields} error={mutation.error} />
        </div>
      </form>
    </section>
  );
}

export function CountPage({ at, id, user }: { at: Date; id: string; user: Staff }) {
  const path = root + '/' + encodeURIComponent(id);
  const error = 'Could not load this count.';
  const count = useDeskData<Count>(path, at, error);
  const catalog = useCatalog(at);
  const client = useQueryClient();
  const write = useCounterWrite();
  const [confirm, setConfirm] = useState(false);
  const [notice, setNotice] = useState('');
  const cache = deskPathKey(path, at, error);
  const save = (after: Count, message: string) => {
    client.setQueryData(cache, after);
    setNotice(message);
    void client.invalidateQueries({ queryKey: deskDataKey });
  };
  const refresh = useMutation({
    mutationFn: (version: number) =>
      write<Count>(path + '/review', { version }, 'Could not refresh the variance review.'),
    onSuccess: (after) => save(after, 'Variance review updated.'),
  });
  const approval = useMutation({
    mutationFn: (version: number) =>
      write<Count>(path + '/approve', { version }, 'Could not post this count.', {
        repeatSafe: true,
      }),
    onMutate: async () => {
      await client.cancelQueries({ queryKey: cache });
      const before = client.getQueryData<Count>(cache);
      if (before)
        client.setQueryData(cache, {
          ...before,
          postedAt: new Date().toISOString(),
          postedBy: user.email,
        });
      return before;
    },
    onError: (_error, _version, before) => {
      if (before) client.setQueryData(cache, before);
    },
    onSuccess: (after) => save(after, 'Stock count posted at Red Hook.'),
  });
  const row = count.data;
  const { params, update } = useDeskParams();
  const { page, limit } = pageSettings(params);
  const names = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));
  const colours = pieceColours(catalog);
  const columns: DeskColumn<StockCount['lines'][number]>[] = [
    { key: 'piece', label: 'Piece', value: (line) => pieceName(line.slug, names) },
    { key: 'colour', label: 'Colour', value: (line) => colours.get(line.slug) ?? '' },
    { key: 'size', label: 'Size', value: (line) => line.size },
    { key: 'expected', label: 'Expected', value: (line) => line.expected, num: true },
    { key: 'counted', label: 'Counted', value: (line) => line.counted, num: true },
    {
      key: 'variance',
      label: 'Variance',
      value: (line) => line.counted - line.expected,
      num: true,
    },
  ];
  const sort = tableSort(params, { key: 'piece', direction: 'asc' });
  const onlyVariances = params.get('variances') === 'only';
  const lines = (row?.lines ?? []).filter(
    (line) => !onlyVariances || line.counted !== line.expected,
  );
  const sorted = sortedRows(lines, columns, sort);
  const varied = row?.lines.filter((line) => line.counted !== line.expected).length ?? 0;
  const who = (email: string) => row?.names?.[email] ?? (email === user.email ? user.name : email);
  const facts: [string, ReactNode][] = row
    ? [
        ['Shop', 'Red Hook'],
        ['Counted', <DeskTime key="counted" at={row.createdAt} />],
        ...(row.preparedBy ? [['Prepared by', who(row.preparedBy)] as [string, string]] : []),
        ...(row.postedAt
          ? [
              [
                'Posted',
                <span key="posted">
                  <DeskTime at={row.postedAt} />
                  {row.postedBy && ' · ' + who(row.postedBy)}
                </span>,
              ] as [string, ReactNode],
            ]
          : []),
        ['Sizes', plural(row.lines.length, 'size') + ' · ' + plural(varied, 'variance')],
      ]
    : [];
  const shown = pageOf(sorted, page, limit);
  const manager = user.role === 'manager';
  return (
    <>
      <PageHead
        title={
          (row?.postedAt ? 'Posted count' : 'Variance review') +
          (row ? ', ' + shortDateLabel(new Date(row.createdAt)) : '')
        }
        back={{ to: routes.url('counts'), label: 'Back to count history' }}
      />
      <RequestFeedback
        pending={count.isPending}
        error={count.error}
        retry={count.refetch}
        label="Loading count…"
      />
      <RequestFeedback error={catalog.error} retry={catalog.refetch} label="Loading pieces…" />
      {row && (
        <>
          <FactsPanel facts={facts} />
          {params.has('submitted') && !notice && !row.postedAt && (
            <CounterNotice>Count submitted for manager review.</CounterNotice>
          )}
          {notice && <CounterNotice>{notice}</CounterNotice>}
          {approval.isPending && <p role="status">Posting adjustments…</p>}
          <section className="desk-section" aria-labelledby="count-lines">
            <div className="desk-section-head">
              <h2 id="count-lines" className="h-section">
                Sizes counted
              </h2>
              {varied > 0 && (
                <label className="check-field desk-no-print">
                  <input
                    type="checkbox"
                    checked={onlyVariances}
                    onChange={(event) =>
                      update({ variances: event.target.checked ? 'only' : null, page: null })
                    }
                  />
                  Only variances
                </label>
              )}
            </div>
            {shown.rows.length ? (
              <>
                <div className="desk-table-scroll">
                  <Table caption="Count variances" density="compact" className="desk-table">
                    <thead>
                      <tr>
                        {columns.map((column) => (
                          <SortHeading
                            key={column.key}
                            column={column}
                            sort={sort}
                            update={update}
                          />
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {shown.rows.map((line) => {
                        const variance = line.counted - line.expected;
                        return (
                          <tr key={rowId(line)}>
                            <th scope="row">{pieceName(line.slug, names)}</th>
                            <td>{colours.get(line.slug) ?? '—'}</td>
                            <td>{line.size}</td>
                            <td className="num">{line.expected}</td>
                            <td className="num">{line.counted}</td>
                            <td className="num">
                              {variance ? (
                                <StatusPill tone="note">
                                  {variance > 0 ? '+' + variance : variance}
                                </StatusPill>
                              ) : (
                                0
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </Table>
                </div>
                <Pager
                  total={sorted.length}
                  page={shown.current}
                  limit={limit}
                  update={update}
                  label="Count variances"
                />
              </>
            ) : onlyVariances ? (
              <EmptyDesk
                action={
                  <Button variant="outline" onClick={() => update({ variances: null })}>
                    Show every size
                  </Button>
                }
              >
                Every counted size matches the expected stock.
              </EmptyDesk>
            ) : (
              <EmptyDesk
                action={
                  <Link className="link-under" to={sheetUrl()}>
                    Start a count sheet
                  </Link>
                }
              >
                No sizes were counted.
              </EmptyDesk>
            )}
          </section>
          <RequestFeedback
            error={refresh.error ?? approval.error}
            label=""
            retry={() => void count.refetch()}
          />
          {!row.postedAt && (
            <>
              {!manager && (
                <p id="count-manager" className="desk-hint">
                  A manager must approve and post adjustments.
                </p>
              )}
              <div className="desk-form-row desk-actions">
                <Button
                  variant="outline"
                  disabled={refresh.isPending || approval.isPending}
                  onClick={() => refresh.mutate(row.version)}
                >
                  {refresh.isPending ? 'Refreshing…' : 'Recheck expected stock'}
                </Button>
                <Button
                  disabled={
                    !manager || refresh.isPending || approval.isPending || !row.lines.length
                  }
                  aria-describedby={!manager ? 'count-manager' : undefined}
                  onClick={() => setConfirm(true)}
                >
                  Approve count
                </Button>
              </div>
            </>
          )}
          {confirm && (
            <ConfirmAction
              title="Approve these adjustments?"
              confirm="Approve and post"
              onClose={() => setConfirm(false)}
              onConfirm={() => {
                setConfirm(false);
                approval.mutate(row.version);
              }}
            >
              Post the reviewed count at Red Hook.
            </ConfirmAction>
          )}
        </>
      )}
    </>
  );
}
