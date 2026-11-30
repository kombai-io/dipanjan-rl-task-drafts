import { useId } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Input, Pagination } from '@st/ui';
import type { OfficeCustomers } from '@st/shared/contracts/office';
import { routes } from '../../routes.ts';
import { plural } from '../../labels.ts';
import { PageHeader } from '../catalog/records.tsx';
import {
  OfficeDate,
  OperationsState,
  shopName,
  useOperationsRead,
} from '../reports/operations-ui.tsx';
import './customers.css';

const sortable = [
  ['name', 'Name'],
  ['email', 'Email'],
] as const;

export function CustomersPage() {
  const [search, setSearch] = useSearchParams();
  const heading = useId();
  const q = search.get('q') ?? '';
  const rawOffset = Number(search.get('offset'));
  const offset = Number.isSafeInteger(rawOffset) && rawOffset > 0 ? rawOffset : 0;
  const size = search.get('size') === '50' ? 50 : 25;
  const sort = ['email', 'joined'].includes(search.get('sort') ?? '')
    ? search.get('sort')!
    : 'name';
  const dir = search.get('dir') === 'desc' ? 'desc' : 'asc';
  const read = new URLSearchParams({ q, offset: String(offset) });
  if (size !== 25) read.set('size', String(size));
  if (sort !== 'name' || dir !== 'asc') {
    read.set('sort', sort);
    read.set('dir', dir);
  }
  const query = useOperationsRead<OfficeCustomers>(
    'customers?' + read,
    'Could not load customers.',
  );
  const data = query.data;

  function update(values: Record<string, string>) {
    const next = new URLSearchParams(search);
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setSearch(next);
  }
  function showResults(phrase: string) {
    update({ q: phrase, offset: '' });
  }
  function sortBy(key: string) {
    const desc = sort === key && dir === 'asc';
    update({
      sort: key === 'name' && !desc ? '' : key,
      dir: desc ? 'desc' : key === 'name' ? '' : 'asc',
      offset: '',
    });
  }
  function header(key: string, label: string) {
    return (
      <th
        scope="col"
        aria-sort={sort === key ? (dir === 'desc' ? 'descending' : 'ascending') : undefined}
      >
        <button type="button" onClick={() => sortBy(key)}>
          {label}
          {sort === key ? (dir === 'desc' ? ' ↓' : ' ↑') : ''}
        </button>
      </th>
    );
  }

  return (
    <>
      <PageHeader title="Customers" />
      <section className="kit-table" aria-labelledby={heading}>
        <h3 id={heading} className="sr-only">
          Customer accounts
        </h3>
        <form
          className="work-controls office-customer-search"
          key={q}
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            showResults(String(form.get('q') ?? '').trim());
          }}
        >
          <Input
            type="search"
            name="q"
            label="Name, email or phone"
            defaultValue={q}
            maxLength={150}
          />
          <Button type="submit">Search customers</Button>
          {(q || offset > 0) && (
            <Button variant="outline" onClick={() => showResults('')}>
              Clear search
            </Button>
          )}
          {data && (
            <p className="office-result-count" role="status">
              {q
                ? plural(data.total, 'match', 'matches') + ' for “' + q + '”'
                : plural(data.total, 'customer')}
            </p>
          )}
        </form>
        <OperationsState query={query} loading="Loading customers…" />
        {data &&
          (data.rows.length ? (
            <>
              <div className="kit-scroll">
                <table data-density="compact">
                  <caption>Customer accounts</caption>
                  <thead>
                    <tr>
                      {sortable.map(([key, label]) => header(key, label))}
                      <th scope="col">Phone</th>
                      <th scope="col">Home shop</th>
                      {header('joined', 'Joined')}
                    </tr>
                  </thead>
                  <tbody>
                    {data.rows.map((row) => (
                      <tr key={row.id}>
                        <th scope="row">
                          <Link
                            className="link-under"
                            to={routes.url('customer', { id: row.id })}
                            state={{ customerSearch: search.toString() }}
                          >
                            {row.name}
                          </Link>
                        </th>
                        <td>{row.email}</td>
                        <td>{row.phone || '—'}</td>
                        <td>{shopName(data.shops, row.homeShop)}</td>
                        <td>
                          <OfficeDate at={row.joinedAt} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {(data.total > 25 || offset > 0) && (
                <Pagination
                  label="Customer pages"
                  page={Math.floor(offset / size) + 1}
                  pageSize={size}
                  total={data.total}
                  onPageChange={(page) =>
                    update({ offset: page > 1 ? String((page - 1) * size) : '' })
                  }
                  onPageSizeChange={(next) => update({ size: next === 50 ? '50' : '', offset: '' })}
                />
              )}
            </>
          ) : (
            <p className="office-empty-line">
              {q ? 'No customers match this search.' : 'No customer accounts on this date.'}
            </p>
          ))}
      </section>
    </>
  );
}
