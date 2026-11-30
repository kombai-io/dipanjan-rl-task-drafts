import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LegacyPager } from '@st/legacy-ui';
import type { ReactNode } from 'react';
import type { AccountPage } from './api.ts';

export function useListParameters(
  additional: string[] = [],
  defaults = { sort: 'date', direction: 'desc' },
) {
  const [url, setUrl] = useSearchParams();
  const keys = ['q', 'sort', 'direction', 'page', 'pageSize', ...additional];
  const params = new URLSearchParams({ page: '1', pageSize: '25', ...defaults });
  keys.forEach((key) => {
    if (url.has(key)) params.set(key, url.get(key)!);
  });
  if (!/^[1-9]\d*$/.test(params.get('page')!) || Number(params.get('page')) > 10_000)
    params.set('page', '1');
  if (params.get('pageSize') !== '50') params.set('pageSize', '25');
  if (!['asc', 'desc'].includes(params.get('direction')!))
    params.set('direction', defaults.direction);

  function update(key: string, value: string) {
    const next = new URLSearchParams(url);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setUrl(next, { replace: key !== 'page', preventScrollReset: true });
  }
  function reset() {
    const next = new URLSearchParams(url);
    keys.forEach((key) => next.delete(key));
    setUrl(next, { replace: true, preventScrollReset: true });
  }
  return { params, update, reset };
}

type ListState = ReturnType<typeof useListParameters>;

export function ListControls({
  state,
  sort,
  data,
  children,
}: {
  state: ListState;
  sort: string[];
  data?: { unfilteredTotal: number };
  children?: ReactNode;
}) {
  const { t } = useTranslation('account');
  if (data?.unfilteredTotal === 0) return null;
  return (
    <div className="account-list-controls">
      <label>
        <span className="micro">{t('listSearch')}</span>
        <input
          type="search"
          maxLength={200}
          value={state.params.get('q') ?? ''}
          onChange={(event) => state.update('q', event.target.value)}
        />
      </label>
      {children}
      <label>
        <span className="micro">{t('sortBy')}</span>
        <select
          value={state.params.get('sort') ?? sort[0]}
          onChange={(event) => state.update('sort', event.target.value)}
        >
          {sort.map((key) => (
            <option key={key} value={key}>
              {t('column.' + key)}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="micro">{t('direction')}</span>
        <select
          value={state.params.get('direction') ?? 'desc'}
          onChange={(event) => state.update('direction', event.target.value)}
        >
          <option value="asc">{t('ascending')}</option>
          <option value="desc">{t('descending')}</option>
        </select>
      </label>
    </div>
  );
}

export function ListPagination({ data, state }: { data: AccountPage<unknown>; state: ListState }) {
  const { t } = useTranslation('account');
  if (data.page === 1 && data.total <= 25) return null;
  return (
    <LegacyPager
      page={data.page}
      pageSize={data.pageSize}
      total={data.total}
      rowCount={data.rows.length}
      labels={{
        navigation: t('listPaging'),
        pageSize: t('perPage'),
        previous: t('previous'),
        next: t('next'),
        range: (first, last, count) => t('range', { first, last, count }),
      }}
      onPage={(next) => state.update('page', String(next))}
      onPageSize={(next) => state.update('pageSize', String(next))}
    />
  );
}

export function ListEmpty({
  data,
  state,
  message,
  children,
}: {
  data: AccountPage<unknown>;
  state: ListState;
  message: string;
  children: ReactNode;
}) {
  const { t } = useTranslation('account');
  if (data.rows.length) return null;
  return (
    <div className="account-footnote">
      <p>{data.unfilteredTotal ? t('noMatches') : message}</p>
      {data.unfilteredTotal ? (
        <button type="button" className="link-under" onClick={state.reset}>
          {t('resetFilters')}
        </button>
      ) : (
        children
      )}
    </div>
  );
}
