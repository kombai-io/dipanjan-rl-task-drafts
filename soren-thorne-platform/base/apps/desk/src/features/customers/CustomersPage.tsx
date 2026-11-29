import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button, Input, Table } from '@st/ui';
import type { AccountPurchase } from '@st/shared/contracts/account';
import type { Reservation } from '@st/shared/types';
import {
  DeskDate,
  DeskTime,
  FactsPanel,
  PageHead,
  RequestFeedback,
  ReservationLink,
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
import { DeskNotes } from '../../DeskNotes.tsx';
import { deskPathKey, pieceName, useCatalog, useDeskData, type DeskNote } from '../../desk-data.ts';
import type { DeskRequestError, Staff } from '../../api.ts';
import { routes } from '../../routes.ts';

type Customer = { id: string; name: string; phone: string; email?: string };
type CustomerReservation = Pick<Reservation, 'ref' | 'createdAt' | 'when' | 'items'>;
type PurchaseLine = AccountPurchase['items'][number] & { key: string; at: string };
type HemSummary = { ref: string; slug: string; size: string; promisedDate: string; status: string };

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const customerColumns = [
  { key: 'name', label: 'Name' },
  { key: 'phone', label: 'Mobile' },
  { key: 'email', label: 'Email' },
];
const profileTabs = [
  { key: 'reservations', title: 'Reservations' },
  { key: 'purchases', title: 'In-shop purchases' },
  { key: 'hems', title: 'Hem tickets' },
] as const;
const shortDigits = (term: string) =>
  /^\+?[0-9().\s-]+$/.test(term) && term.replace(/\D/g, '').length < 3;

const hemStatus: Record<string, string> = {
  'taken-in': 'Taken in',
  'with-tailor': 'With the tailor',
  back: 'Back in the shop',
  ready: 'Ready',
  collected: 'Collected',
};

export function CustomersPage({ at }: { at: Date }) {
  const { params, update } = useDeskParams();
  const search = (params.get('q') ?? '').slice(0, 120);
  const [draft, setDraft] = useState(search);
  const [error, setError] = useState('');
  const { page, limit } = pageSettings(params);
  const sort = tableSort(params, { key: 'name', direction: 'asc' });
  const sortKey = customerColumns.some((column) => column.key === sort.key) ? sort.key : 'name';
  const listOptions = new URLSearchParams({
    q: search,
    page: String(page),
    limit: String(limit),
    sort: sortKey,
    direction: sort.direction,
  });
  const tooShort = shortDigits(search.trim());
  const matches = useDeskData<{ rows: Customer[]; total: number; directoryTotal: number }>(
    '/api/desk/customers?' + listOptions,
    at,
    'Could not look up customers.',
    !tooShort,
  );
  const last = matches.data && Math.max(1, Math.ceil(matches.data.total / limit));
  useEffect(() => {
    setDraft(search);
    setError('');
  }, [search]);
  useEffect(() => {
    if (last && page > last) update({ page: last }, true);
  }, [last, page, update]);
  // Results follow the box as staff type; a short run of digits waits for Find customer.
  useEffect(() => {
    const term = draft.trim();
    if (term === search.trim() || (term && shortDigits(term))) return;
    const timer = window.setTimeout(() => update({ q: term || null, page: null }, true), 250);
    return () => window.clearTimeout(timer);
  }, [draft, search, update]);

  function validate() {
    const term = draft.trim();
    const message = !term
      ? 'Enter a name, email or mobile number.'
      : shortDigits(term)
        ? 'Enter at least three digits.'
        : '';
    setError(message);
    return !message;
  }

  function find(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (validate()) update({ q: draft.trim(), page: null });
  }

  const fieldError =
    error ||
    (tooShort && draft.trim() === search.trim() ? 'Enter at least three digits.' : '') ||
    (matches.error as DeskRequestError | null)?.fields?.q;

  return (
    <>
      <PageHead title="Customers" />
      <form className="desk-form-row desk-list-tools desk-list" onSubmit={find} noValidate>
        <Input
          label="Mobile number, name or email"
          name="q"
          type="search"
          data-desk-search
          value={draft}
          maxLength={120}
          onBlur={() => {
            if (draft) validate();
          }}
          onChange={(event) => {
            setDraft(event.target.value);
            setError('');
          }}
          error={fieldError}
        />
        <Button type="submit" disabled={matches.isFetching}>
          Find customer
        </Button>
        {search && (
          <Button variant="outline" onClick={() => update({ q: null, page: null })}>
            Clear search
          </Button>
        )}
      </form>
      <RequestFeedback
        pending={!tooShort && matches.isPending}
        error={matches.error}
        retry={matches.refetch}
        label="Looking up customers…"
      />
      {matches.data && !tooShort && (
        <section
          className="desk-section desk-results desk-sticky"
          aria-labelledby="customer-results"
        >
          <h2 className="h-section" id="customer-results">
            {search ? 'Matches' : 'Customer directory'}
          </h2>
          {matches.data.rows.length ? (
            <>
              <div className="desk-table-scroll">
                <Table
                  caption={search ? 'Matching customers' : 'Customer directory'}
                  density="compact"
                  className="desk-table"
                >
                  <thead>
                    <tr>
                      {customerColumns.map((column) => (
                        <SortHeading key={column.key} column={column} sort={sort} update={update} />
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {matches.data.rows.map((customer) => (
                      <tr key={customer.id}>
                        <th scope="row">
                          <Link
                            className="link-under"
                            data-desk-row
                            to={routes.url('customer', { id: customer.id })}
                          >
                            {customer.name}
                          </Link>
                        </th>
                        <td>{customer.phone}</td>
                        <td>{customer.email ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
              <Pager
                total={matches.data.total}
                page={page}
                limit={limit}
                update={update}
                label="Customers"
              />
            </>
          ) : (
            <EmptyDesk
              action={
                search ? (
                  <Button variant="outline" onClick={() => update({ q: null, page: null })}>
                    Show all customers
                  </Button>
                ) : undefined
              }
            >
              {search && matches.data.directoryTotal
                ? 'No customers match this search.'
                : 'There are no customers in the directory yet.'}
            </EmptyDesk>
          )}
        </section>
      )}
    </>
  );
}

export function CustomerPage({ at, id, user }: { at: Date; id: string; user: Staff }) {
  const path = '/api/desk/customers/' + encodeURIComponent(id);
  const profile = useDeskData<Customer>(path + '/profile', at, 'Could not load this customer.');
  const data = profile.data;
  const { params } = useDeskParams();
  const tab =
    profileTabs.find((candidate) => candidate.key === params.get('tab')) ?? profileTabs[0];
  const reservations = useDeskData<CustomerReservation[]>(
    path + '/reservations',
    at,
    'Could not load reservations.',
  );
  const purchases = useDeskData<AccountPurchase[]>(
    path + '/purchases',
    at,
    'Could not load in-shop purchases.',
  );
  const hems = useDeskData<{ total: number }>(
    '/api/desk/hems?' + new URLSearchParams({ customerId: id, pageSize: '25' }),
    at,
    'Could not load hem tickets.',
  );
  const counts: Record<(typeof profileTabs)[number]['key'], number | undefined> = {
    reservations: reservations.data?.length,
    purchases: purchases.data?.reduce((total, purchase) => total + purchase.items.length, 0),
    hems: hems.data?.total,
  };

  return (
    <>
      <PageHead
        title={data?.name ?? 'Customer'}
        back={{ to: routes.url('customers'), label: 'Back to customers' }}
      />
      <RequestFeedback
        pending={profile.isPending}
        error={profile.error}
        retry={profile.refetch}
        label="Loading customer…"
      />
      {data && (
        <>
          <FactsPanel
            title="Contact"
            facts={[
              [
                'Mobile',
                <span className="desk-contact" key="phone">
                  <a className="link-under" href={'tel:' + data.phone}>
                    Call {data.phone}
                  </a>
                  <a className="link-under" href={'sms:' + data.phone}>
                    Text {data.phone}
                  </a>
                </span>,
              ],
              ...(data.email
                ? [
                    [
                      'Email',
                      <a key="email" className="link-under" href={'mailto:' + data.email}>
                        {data.email}
                      </a>,
                    ] as [string, ReactNode],
                  ]
                : []),
            ]}
          />
          <nav className="desk-tabs" aria-label="Customer activity">
            {profileTabs.map((item) => {
              const next = new URLSearchParams(params);
              next.set('tab', item.key);
              return (
                <Link
                  key={item.key}
                  to={{ search: next.toString() }}
                  aria-current={item.key === tab.key ? 'page' : undefined}
                >
                  {item.title}
                  {counts[item.key] !== undefined && <span>{counts[item.key]}</span>}
                </Link>
              );
            })}
          </nav>
          <section className="desk-section" aria-labelledby="customer-tab">
            <h2 className="h-section" id="customer-tab">
              {tab.title}
            </h2>
            {tab.key === 'reservations' && <ReservationHistory path={path} at={at} />}
            {tab.key === 'purchases' && <Purchases path={path} at={at} />}
            {tab.key === 'hems' && <CustomerHems id={id} at={at} />}
          </section>
          <CustomerNotes path={path} at={at} user={user} />
        </>
      )}
    </>
  );
}

function ReservationHistory({ path, at }: { path: string; at: Date }) {
  const reservations = useDeskData<CustomerReservation[]>(
    path + '/reservations',
    at,
    'Could not load reservations.',
  );
  const columns: DeskColumn<CustomerReservation>[] = [
    { key: 'ref', label: 'Reference', value: (row) => row.ref },
    { key: 'date', label: 'Reserved', value: (row) => Date.parse(row.createdAt) },
    { key: 'when', label: 'Collection choice', value: (row) => row.when },
    { key: 'pieces', label: 'Pieces', value: pieces, num: true },
  ];
  function pieces(row: CustomerReservation) {
    return row.items.reduce((total, item) => total + item.qty, 0);
  }

  return (
    <>
      <RequestFeedback
        pending={reservations.isPending}
        error={reservations.error}
        retry={reservations.refetch}
        label="Loading reservations…"
      />
      {reservations.data && (
        <HistoryTable
          title="Customer reservations"
          rows={reservations.data}
          columns={columns}
          defaultSort="date"
          prefix="reservations"
          empty="No reservations for this mobile number."
          row={(entry) => (
            <tr key={entry.ref}>
              <th scope="row">
                <ReservationLink ref={entry.ref} />
              </th>
              <td>
                <DeskTime at={entry.createdAt} />
              </td>
              <td>{entry.when}</td>
              <td className="num">{pieces(entry)}</td>
            </tr>
          )}
        />
      )}
    </>
  );
}

function Purchases({ path, at }: { path: string; at: Date }) {
  const data = useDeskData<AccountPurchase[]>(
    path + '/purchases',
    at,
    'Could not load in-shop purchases.',
  );
  const catalog = useCatalog(at);
  const names = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));
  const rows: PurchaseLine[] | undefined = data.data?.flatMap((purchase) =>
    purchase.items.map((item, index) => ({
      ...item,
      key: purchase.id + '/' + index,
      at: purchase.at,
    })),
  );
  const columns: DeskColumn<PurchaseLine>[] = [
    { key: 'date', label: 'Purchased', value: (row) => Date.parse(row.at) },
    { key: 'shop', label: 'Shop', value: () => 'Red Hook' },
    { key: 'piece', label: 'Piece', value: (row) => pieceName(row.slug, names) },
    { key: 'size', label: 'Size', value: (row) => row.size },
    { key: 'qty', label: 'Qty', value: (row) => row.qty, num: true },
    { key: 'price', label: 'Unit price', value: (row) => row.price, num: true },
  ];
  return (
    <>
      <RequestFeedback
        pending={data.isPending}
        error={data.error}
        retry={data.refetch}
        label="Loading in-shop purchases…"
      />
      <RequestFeedback error={catalog.error} retry={catalog.refetch} label="Loading pieces…" />
      {rows && (
        <HistoryTable
          title="In-shop purchases"
          rows={rows}
          columns={columns}
          defaultSort="date"
          prefix="purchases"
          empty="No in-shop purchases for this mobile number."
          row={(item) => (
            <tr key={item.key}>
              <td>
                <DeskTime at={item.at} />
              </td>
              <td>Red Hook</td>
              <th scope="row">{pieceName(item.slug, names)}</th>
              <td>{item.size}</td>
              <td className="num">{item.qty}</td>
              <td className="num">{usd.format(item.price)}</td>
            </tr>
          )}
        />
      )}
    </>
  );
}

function CustomerHems({ id, at }: { id: string; at: Date }) {
  const { params, update } = useDeskParams();
  const { page, limit } = pageSettings(params, 'hems');
  const sort = tableSort(params, { key: 'promisedDate', direction: 'desc' }, 'hems');
  const fields = new URLSearchParams({
    customerId: id,
    page: String(page),
    pageSize: String(limit),
    sort: sort.key,
    dir: sort.direction,
  });
  const data = useDeskData<{ rows: HemSummary[]; total: number }>(
    '/api/desk/hems?' + fields,
    at,
    'Could not load hem tickets.',
  );
  const catalog = useCatalog(at);
  const names = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));

  return (
    <>
      <RequestFeedback
        pending={data.isPending}
        error={data.error}
        retry={data.refetch}
        label="Loading hem tickets…"
      />
      <RequestFeedback error={catalog.error} retry={catalog.refetch} label="Loading pieces…" />
      {data.data &&
        (data.data.total ? (
          <>
            <div className="desk-table-scroll">
              <Table caption="Customer hem tickets" density="compact" className="desk-table">
                <thead>
                  <tr>
                    <SortHeading
                      column={{ key: 'ref', label: 'Reference' }}
                      sort={sort}
                      update={update}
                      prefix="hems"
                    />
                    <SortHeading
                      column={{ key: 'slug', label: 'Piece' }}
                      sort={sort}
                      update={update}
                      prefix="hems"
                    />
                    <SortHeading
                      column={{ key: 'size', label: 'Size' }}
                      sort={sort}
                      update={update}
                      prefix="hems"
                    />
                    <SortHeading
                      column={{ key: 'status', label: 'Status' }}
                      sort={sort}
                      update={update}
                      prefix="hems"
                    />
                    <SortHeading
                      column={{ key: 'promisedDate', label: 'Promised date' }}
                      sort={sort}
                      update={update}
                      prefix="hems"
                    />
                  </tr>
                </thead>
                <tbody>
                  {data.data.rows.map((row) => (
                    <tr key={row.ref}>
                      <th scope="row">
                        <Link
                          className="link-under"
                          data-desk-row
                          to={routes.url('hem', { ref: row.ref })}
                        >
                          {row.ref}
                        </Link>
                      </th>
                      <td>{pieceName(row.slug, names)}</td>
                      <td>{row.size}</td>
                      <td>{hemStatus[row.status] ?? row.status}</td>
                      <td>
                        <DeskDate day={row.promisedDate} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
            <Pager
              total={data.data.total}
              page={page}
              limit={limit}
              update={update}
              label="Hem tickets"
              prefix="hems"
            />
          </>
        ) : (
          <EmptyDesk
            action={
              <Link className="link-under" to={routes.url('hems')}>
                Open hem tickets
              </Link>
            }
          >
            No hem tickets for this customer yet.
          </EmptyDesk>
        ))}
    </>
  );
}

function CustomerNotes({ path, at, user }: { path: string; at: Date; user: Staff }) {
  const notesPath = path + '/notes';
  const notesMessage = 'Could not load customer notes.';
  const notes = useDeskData<DeskNote[]>(notesPath, at, notesMessage);
  const client = useQueryClient();
  return (
    <>
      <RequestFeedback
        pending={notes.isPending}
        error={notes.error}
        retry={notes.refetch}
        label="Loading customer notes…"
      />
      {notes.data && (
        <DeskNotes
          path={notesPath}
          notes={notes.data}
          at={at.toISOString()}
          user={user}
          onChange={(next) => client.setQueryData(deskPathKey(notesPath, at, notesMessage), next)}
        />
      )}
    </>
  );
}

function HistoryTable<T>({
  title,
  rows,
  columns,
  defaultSort,
  prefix,
  empty,
  row,
}: {
  title: string;
  rows: T[];
  columns: DeskColumn<T>[];
  defaultSort: string;
  prefix: string;
  empty: string;
  row: (item: T) => ReactNode;
}) {
  const { params, update } = useDeskParams();
  const { page, limit } = pageSettings(params, prefix);
  const sort = tableSort(params, { key: defaultSort, direction: 'desc' }, prefix);
  const query = (params.get(prefix + 'q') ?? '').slice(0, 120);
  const term = query.trim().toLowerCase();
  const matches = term
    ? rows.filter((item) =>
        columns.some((column) => String(column.value(item)).toLowerCase().includes(term)),
      )
    : rows;
  const shown = pageOf(sortedRows(matches, columns, sort), page, limit);
  return (
    <>
      {rows.length > 0 && (
        <div className="desk-form-row desk-list-tools">
          <Input
            label={'Search ' + title.toLowerCase()}
            type="search"
            value={query}
            data-desk-search
            maxLength={120}
            onChange={(event) =>
              update({ [prefix + 'q']: event.target.value, [prefix + 'page']: null }, true)
            }
          />
        </div>
      )}
      {shown.rows.length ? (
        <>
          <div className="desk-table-scroll">
            <Table caption={title} density="compact" className="desk-table">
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
              <tbody>{shown.rows.map(row)}</tbody>
            </Table>
          </div>
          <Pager
            total={matches.length}
            page={shown.current}
            limit={limit}
            update={update}
            label={title}
            prefix={prefix}
          />
        </>
      ) : (
        <EmptyDesk
          action={
            rows.length ? (
              <Button variant="outline" onClick={() => update({ [prefix + 'q']: null })}>
                Clear search
              </Button>
            ) : undefined
          }
        >
          {rows.length ? 'No entries match this search.' : empty}
        </EmptyDesk>
      )}
    </>
  );
}
