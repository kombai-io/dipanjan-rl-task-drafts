import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input, Select, Table } from '@st/ui';
import type { Stock } from '@st/shared/types';
import { PageHead, plural, RequestFeedback } from '../../DeskParts.tsx';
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
import { useCatalog, useDeskData } from '../../desk-data.ts';

const recentKey = 'st-desk-stock-lookups';
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
type Recent = { slug: string; name: string };
type CatalogPiece = NonNullable<ReturnType<typeof useCatalog>['data']>[number];

function readRecent(): Recent[] {
  try {
    const rows: unknown = JSON.parse(localStorage.getItem(recentKey) ?? '[]');
    return Array.isArray(rows)
      ? rows
          .filter((row) => row && typeof row.slug === 'string' && typeof row.name === 'string')
          .slice(0, 6)
      : [];
  } catch {
    return [];
  }
}

function LowStock({ quantity }: { quantity: number }) {
  return (
    <>
      <span className="desk-qty">{quantity}</span>
      {quantity > 0 && quantity <= 2 && <span className="desk-stock-low">Low stock</span>}
    </>
  );
}

/** Up and down arrows move between the pieces in the list. */
function moveBetweenPieces(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  const links = [...document.querySelectorAll<HTMLElement>('.desk-stock-list [data-desk-row]')];
  if (!links.length) return;
  const current = links.indexOf(document.activeElement as HTMLElement);
  const next =
    current < 0
      ? event.key === 'ArrowDown'
        ? 0
        : -1
      : Math.min(links.length - 1, current + (event.key === 'ArrowDown' ? 1 : -1));
  if (next < 0) return;
  event.preventDefault();
  links[next].focus();
}

export function StockPage({ at }: { at: Date }) {
  const { params, update } = useDeskParams();
  const query = (params.get('q') ?? '').slice(0, 120);
  const slug = (params.get('piece') ?? '').slice(0, 120);
  const brand = (params.get('brand') ?? '').slice(0, 120);
  const category = (params.get('category') ?? '').slice(0, 120);
  const [recent, setRecent] = useState(readRecent);
  const [error, setError] = useState('');
  const catalog = useCatalog(at);
  const pieces = catalog.data ?? [];
  const brands = [...new Set(pieces.map((piece) => piece.brand).filter(Boolean))].sort();
  const categories = [...new Set(pieces.map((piece) => piece.category).filter(Boolean))].sort();
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtered = Boolean(terms.length || brand || category);
  const matching = pieces.filter((piece) => {
    const text = [piece.name, piece.slug.replaceAll('-', ' '), piece.color, piece.category]
      .join(' ')
      .toLowerCase();
    return (
      terms.every((term) => text.includes(term)) &&
      (!brand || piece.brand === brand) &&
      (!category || piece.category === category)
    );
  });
  const single = !slug && terms.length > 0 && matching.length === 1 ? matching[0] : undefined;
  const shown = slug || single?.slug || '';
  const piece = pieces.find((row) => row.slug === shown);
  const stock = useDeskData<{ stock: Stock }>(
    '/api/desk/stock?slug=' + encodeURIComponent(shown),
    at,
    'Could not load stock.',
    Boolean(shown),
  );
  const everything = useDeskData<{ stock: Stock }>(
    '/api/desk/stock',
    at,
    'Could not load stock.',
    !shown,
  );
  const sizes = stock.data?.stock[shown]?.['red-hook'];
  const reportedSizes = piece?.sizes ?? Object.keys(sizes ?? {});
  const { page, limit } = pageSettings(params);
  const listed = pageOf(matching, page, limit);
  const sort = tableSort(params, { key: '', direction: 'asc' }, 'size');
  const columns: DeskColumn<string>[] = [
    { key: 'size', label: 'Size', value: (size) => size },
    { key: 'qty', label: 'Red Hook', value: (size) => sizes?.[size] ?? 0 },
  ];

  function remember(row: Pick<CatalogPiece, 'slug' | 'name'>) {
    const next = [
      { slug: row.slug, name: row.name },
      ...recent.filter((item) => item.slug !== row.slug),
    ].slice(0, 6);
    setRecent(next);
    try {
      localStorage.setItem(recentKey, JSON.stringify(next));
    } catch {
      /* private mode */
    }
  }

  function choose(row: Pick<CatalogPiece, 'slug' | 'name'>) {
    update({ piece: row.slug, sizesort: null, sizedirection: null });
    remember(row);
  }

  function pieceSearch(row: Pick<CatalogPiece, 'slug'>) {
    const next = new URLSearchParams(params);
    next.set('piece', row.slug);
    next.delete('sizesort');
    next.delete('sizedirection');
    return next.toString();
  }

  function validate() {
    const invalid = !query.trim() && !brand && !category;
    setError(invalid ? 'Enter a piece name.' : '');
    return !invalid;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (validate() && matching.length) choose(matching[0]);
  }

  return (
    <>
      <PageHead title="Stock" />
      <div className="desk-list">
        <form className="desk-form-row desk-list-tools" onSubmit={submit} noValidate>
          {error && (
            <p role="alert" className="desk-form-summary">
              Check the piece name below.
            </p>
          )}
          <Input
            label="Piece name"
            name="piece"
            type="search"
            data-desk-search
            value={query}
            maxLength={120}
            error={error || undefined}
            onBlur={() => {
              if (query) validate();
            }}
            onKeyDown={moveBetweenPieces}
            onChange={(event) => {
              update({ q: event.target.value, page: null, piece: null }, true);
              setError('');
            }}
          />
          <Select
            label="Brand"
            value={brand}
            onChange={(event) => update({ brand: event.target.value, page: null, piece: null })}
          >
            <option value="">All brands</option>
            {brands.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
          <Select
            label="Category"
            value={category}
            onChange={(event) => update({ category: event.target.value, page: null, piece: null })}
          >
            <option value="">All categories</option>
            {categories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
          <Button type="submit" disabled={catalog.isPending}>
            Search stock
          </Button>
        </form>
        {!shown && !filtered && recent.length > 0 && (
          <nav className="desk-recent" aria-label="Recent lookups">
            <span className="micro">Recent lookups</span>
            {recent.map((row) => (
              <Link key={row.slug} to={{ search: pieceSearch(row) }} onClick={() => remember(row)}>
                {row.name}
              </Link>
            ))}
          </nav>
        )}
        <RequestFeedback
          pending={catalog.isPending}
          error={catalog.error}
          retry={catalog.refetch}
          label="Loading pieces…"
        />
        {shown ? (
          <section className="desk-stock-piece" aria-labelledby="stock-piece">
            <div className="desk-section-head">
              <h2 id="stock-piece" className="h-section">
                {piece?.name ?? shown.replaceAll('-', ' ')}
              </h2>
              <Button
                variant="outline"
                onClick={() => update(slug ? { piece: null } : { q: null, page: null })}
              >
                Back to the stock list
              </Button>
            </div>
            {piece && (
              <dl className="desk-piece-facts">
                {(
                  [
                    ['Brand', piece.brand],
                    ['Colour', piece.color],
                    ['Category', piece.category],
                    ['Price', piece.price === undefined ? undefined : usd.format(piece.price)],
                  ] as const
                )
                  .filter(([, value]) => value)
                  .map(([label, value]) => (
                    <div key={label}>
                      <dt className="micro">{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
              </dl>
            )}
            <RequestFeedback
              pending={stock.isPending}
              error={stock.error}
              retry={stock.refetch}
              label="Loading sizes…"
            />
            {stock.data &&
              (reportedSizes.length ? (
                <div className="desk-table-scroll">
                  <Table
                    caption={(piece?.name ?? shown) + ' stock'}
                    density="compact"
                    className="desk-table"
                  >
                    <thead>
                      <tr>
                        {columns.map((column) => (
                          <SortHeading
                            key={column.key}
                            column={column}
                            sort={sort}
                            update={update}
                            prefix="size"
                          />
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sortedRows(reportedSizes, columns, sort).map((size) => (
                        <tr key={size}>
                          <th scope="row">{size}</th>
                          <td>
                            <LowStock quantity={sizes?.[size] ?? 0} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <EmptyDesk
                  action={
                    <Button variant="outline" onClick={() => update({ piece: null })}>
                      Look up another piece
                    </Button>
                  }
                >
                  No sizes have been recorded for this piece.
                </EmptyDesk>
              ))}
          </section>
        ) : (
          catalog.data && (
            <section className="desk-stock-pieces" aria-labelledby="stock-results">
              <div className="desk-section-head">
                <h2 id="stock-results" className="h-section">
                  {filtered ? 'Matching pieces' : 'All pieces'}
                </h2>
                {matching.length > 0 && (
                  <p className="desk-hint" aria-live="polite">
                    {plural(matching.length, 'piece')}
                  </p>
                )}
              </div>
              {matching.length ? (
                <>
                  <RequestFeedback
                    pending={everything.isPending}
                    error={everything.error}
                    retry={everything.refetch}
                    label="Loading stock…"
                  />
                  {everything.data && (
                    <div className="desk-table-scroll" onKeyDown={moveBetweenPieces}>
                      <Table
                        caption="Stock by piece and size"
                        density="compact"
                        className="desk-table desk-stock-list"
                      >
                        <thead>
                          <tr>
                            <th scope="col">Piece</th>
                            <th scope="col">Colour</th>
                            <th scope="col">Size</th>
                            <th scope="col">Red Hook</th>
                          </tr>
                        </thead>
                        {listed.rows.map((row) => {
                          const counts = everything.data.stock[row.slug]?.['red-hook'] ?? {};
                          const rowSizes = row.sizes.length ? row.sizes : Object.keys(counts);
                          return (
                            <tbody key={row.slug}>
                              {(rowSizes.length ? rowSizes : ['—']).map((size, index) => (
                                <tr key={size}>
                                  {index === 0 && (
                                    <>
                                      <th scope="rowgroup" rowSpan={rowSizes.length || 1}>
                                        <Link
                                          className="desk-piece-link"
                                          data-desk-row
                                          to={{ search: pieceSearch(row) }}
                                          onClick={() => remember(row)}
                                        >
                                          {row.name}
                                        </Link>
                                        {row.brand && (
                                          <span className="desk-piece-brand">{row.brand}</span>
                                        )}
                                      </th>
                                      <td rowSpan={rowSizes.length || 1}>{row.color}</td>
                                    </>
                                  )}
                                  <td>{size}</td>
                                  <td>
                                    {rowSizes.length ? (
                                      <LowStock quantity={counts[size] ?? 0} />
                                    ) : (
                                      '—'
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          );
                        })}
                      </Table>
                    </div>
                  )}
                  <Pager
                    total={matching.length}
                    page={listed.current}
                    limit={limit}
                    update={update}
                    label="Stock list"
                  />
                </>
              ) : (
                <EmptyDesk
                  action={
                    <Button
                      variant="outline"
                      onClick={() => update({ q: null, brand: null, category: null, page: null })}
                    >
                      Clear search
                    </Button>
                  }
                >
                  {catalog.data.length ? (
                    query ? (
                      <>No pieces match “{query}”.</>
                    ) : (
                      'No pieces match these filters.'
                    )
                  ) : (
                    'There are no pieces in the catalog yet.'
                  )}
                </EmptyDesk>
              )}
            </section>
          )
        )}
      </div>
    </>
  );
}
