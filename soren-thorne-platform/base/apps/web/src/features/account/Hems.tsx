import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Skeleton, Retry } from '../feedback.tsx';
import { LegacyDataList, LegacyDateRow, LegacyPager, OldCard } from '@st/legacy-ui';
import { hemStatus, type HemTicket } from '@st/shared/contracts/hems';
import { shopOn } from '../../shop/index.ts';
import { useCatalog } from '../catalog/query.ts';
import { useAccountData } from './api.ts';
import { accountDate, accountHome } from './presentation.ts';

const listPath = '/account/hems';
type Ticket = Pick<
  HemTicket,
  | 'ref'
  | 'slug'
  | 'size'
  | 'status'
  | 'promisedDate'
  | 'inseam'
  | 'unit'
  | 'takenAt'
  | 'outAt'
  | 'backAt'
  | 'readyAt'
  | 'collectedAt'
>;
type Page = { rows: Ticket[]; total: number; unfiltered: number; page: number; pageSize: number };
const sortKeys = ['promisedDate', 'takenAt', 'ref', 'slug', 'size', 'status'] as const;

function LoadState({ loading, retry }: { loading?: boolean; retry(): unknown }) {
  const { t } = useTranslation('hems');
  return loading ? <Skeleton /> : <Retry message={t('failed')} run={() => void retry()} />;
}

function HemList({ id }: { id: string }) {
  const { t, i18n } = useTranslation('hems');
  const [params, setParams] = useSearchParams();
  const filter = new URLSearchParams(params);
  filter.delete('now');
  const data = useAccountData<Page>(id, 'hems?' + filter);
  const set = (key: string, value: string) =>
    setParams(
      (old) => {
        const copy = new URLSearchParams(old);
        if (value) copy.set(key, value);
        else copy.delete(key);
        if (key !== 'page') copy.delete('page');
        return copy;
      },
      { replace: true },
    );
  const result = data.data;
  const shop = shopOn(accountHome);
  return (
    <OldCard title={t('title')}>
      <div className="account-list-controls">
        <label>
          <span className="micro">{t('find')}</span>
          <input
            type="search"
            maxLength={160}
            value={params.get('q') ?? ''}
            onChange={(event) => set('q', event.target.value)}
          />
        </label>
        <label>
          <span className="micro">{t('stage')}</span>
          <select
            value={params.get('status') ?? ''}
            onChange={(event) => set('status', event.target.value)}
          >
            <option value="">{t('all')}</option>
            {hemStatus.options.map((stage) => (
              <option value={stage} key={stage}>
                {t(stage)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="micro">{t('sort')}</span>
          <select
            value={params.get('sort') ?? 'promisedDate'}
            onChange={(event) => set('sort', event.target.value)}
          >
            {sortKeys.map((key) => (
              <option key={key} value={key}>
                {t(key)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="micro">{t('dir')}</span>
          <select
            value={params.get('dir') ?? 'asc'}
            onChange={(event) => set('dir', event.target.value)}
          >
            <option value="asc">{t('asc')}</option>
            <option value="desc">{t('desc')}</option>
          </select>
        </label>
      </div>
      {data.isPending || data.isError ? (
        <LoadState loading={data.isPending} retry={data.refetch} />
      ) : (
        result &&
        (result.rows.length ? (
          <>
            <ul className="account-list">
              {result.rows.map((row) => (
                <li className="account-list-row account-hem-row" key={row.ref}>
                  <Link className="link-under" to={listPath + '/' + row.ref}>
                    {row.ref}
                  </Link>
                  <span>{t(row.status)}</span>
                  <time dateTime={row.promisedDate}>
                    {accountDate(row.promisedDate + 'T12:00:00Z', i18n.language)}
                  </time>
                  <span>
                    {t('collect')} · {shop.street}, {shop.name}
                  </span>
                </li>
              ))}
            </ul>
            {(result.page > 1 || result.total > 25) && (
              <LegacyPager
                page={result.page}
                pageSize={result.pageSize}
                total={result.total}
                rowCount={result.rows.length}
                labels={{
                  navigation: t('account:listPaging'),
                  pageSize: t('pageSize'),
                  previous: t('prev'),
                  next: t('next'),
                  range: (from, to, total) => t('count', { from, to, total }),
                }}
                onPage={(next) => set('page', String(next))}
                onPageSize={(next) => set('pageSize', String(next))}
              />
            )}
          </>
        ) : result.unfiltered ? (
          <>
            <p>{t('noMatches')}</p>
            <Link className="link-under" to={listPath}>
              {t('reset')}
            </Link>
          </>
        ) : (
          <>
            <p>{t('none')}</p>
            <Link className="link-under" to="/help/alterations">
              {t('help')}
            </Link>
          </>
        ))
      )}
    </OldCard>
  );
}

function TicketDetail({ id, reference }: { id: string; reference: string }) {
  const { t, i18n } = useTranslation('hems');
  const data = useAccountData<Ticket>(id, 'hems/' + encodeURIComponent(reference));
  const catalog = useCatalog();
  const ticket = data.data;
  const piece = catalog.data?.find((row) => row.slug === ticket?.slug);
  const shop = shopOn(accountHome);
  const history = [
    ['taken-in', 'takenAt'],
    ['with-tailor', 'outAt'],
    ['back', 'backAt'],
    ['ready', 'readyAt'],
    ['collected', 'collectedAt'],
  ] as const;
  return (
    <>
      <Link className="link-under" to={listPath}>
        {t('list')}
      </Link>
      <OldCard title={t('detail', { ref: reference })}>
        {data.isPending || data.isError ? (
          <LoadState loading={data.isPending} retry={data.refetch} />
        ) : (
          ticket && (
            <>
              <div className="account-detail-meta">
                <span className="account-status micro">{t(ticket.status)}</span>
              </div>
              {catalog.isError ? (
                <p role="alert">
                  {t('missingPiece')}{' '}
                  <button
                    type="button"
                    className="link-under"
                    onClick={() => void catalog.refetch()}
                  >
                    {t('retry')}
                  </button>
                </p>
              ) : catalog.isPending ? (
                <p role="status">{t('loadPiece')}</p>
              ) : (
                <p>
                  <Link className="link-under" to={'/product/' + ticket.slug}>
                    {piece?.name ?? t('pieceLink')}
                  </Link>{' '}
                  · {ticket.size}
                </p>
              )}
              <LegacyDateRow
                entries={[
                  {
                    key: 'promised',
                    label: t('promisedDate'),
                    value: accountDate(ticket.promisedDate + 'T12:00:00Z', i18n.language),
                    dateTime: ticket.promisedDate,
                  },
                  {
                    key: 'inseam',
                    label: t('inseam'),
                    value: t('length', {
                      value: new Intl.NumberFormat(i18n.language).format(ticket.inseam),
                      unit: ticket.unit,
                    }),
                  },
                  {
                    key: 'collect',
                    label: t('collect'),
                    value: shop.street + ', ' + shop.name + ', ' + shop.city,
                  },
                ]}
              />
              <h3 className="micro">{t('history')}</h3>
              <LegacyDataList
                label={t('history')}
                entries={history.flatMap(([stage, mark]) => {
                  const at = ticket[mark];
                  return at
                    ? [
                        {
                          key: mark,
                          main: (
                            <>
                              {t(stage)} ·{' '}
                              <time dateTime={at}>{accountDate(at, i18n.language)}</time>
                            </>
                          ),
                        },
                      ]
                    : [];
                })}
              />
            </>
          )
        )}
      </OldCard>
    </>
  );
}

export function Hems({ id, reference }: { id: string; reference?: string }) {
  return reference ? <TicketDetail id={id} reference={reference} /> : <HemList id={id} />;
}
