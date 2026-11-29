import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LegacyDataList, LegacyDateRow, OldCard } from '@st/legacy-ui';
import { Price } from '@st/ui';
import type { CustomerReceipt, CustomerReturn } from '@st/shared/contracts/customer-retail';
import { useCatalog } from '../catalog/query.ts';
import { Retry, Skeleton, WebError } from '../feedback.tsx';
import { useCustomerFormats } from '../../i18n/format.ts';
import { useAccountData, useAccountPage } from './api.ts';
import { accountDate } from './presentation.ts';
import { ListControls, ListEmpty, ListPagination, useListParameters } from './ListControls.tsx';
import { routes } from '../../routes.ts';
import { stores } from '../../shop/index.ts';

export function PurchaseDetail({ customer, receipt }: { customer: string; receipt: string }) {
  const { t, i18n } = useTranslation(['receipt', 'account']);
  const { locale, sizeDescription, sizeLabel } = useCustomerFormats();
  const lineSize = (size: string) =>
    size === 'One size' ? sizeLabel(size) : sizeDescription(size);
  const path = 'purchases/' + encodeURIComponent(receipt);
  const details = useAccountData<CustomerReceipt>(customer, path);
  const filters = useListParameters(['kind']);
  const { query: history } = useAccountPage<CustomerReturn>(
    customer,
    path + '/returns',
    filters.params,
  );
  const catalog = useCatalog(Boolean(details.data?.items.length || history.data?.rows.length));
  const names = new Map((catalog.data ?? []).map((piece) => [piece.slug, piece.name]));
  const title = t('title', { receipt });
  const shopName = (id: string) => stores.find((shop) => shop.id === id)?.name ?? id;
  function pieceLink(slug: string) {
    return (
      <Link className="link-under" to={routes.url('product', { slug })}>
        {names.get(slug) ?? slug}
      </Link>
    );
  }
  const missing = details.error instanceof WebError && details.error.status === 404;
  return (
    <>
      <Link className="link-under" to={routes.paths.purchases}>
        {t('back')}
      </Link>
      <OldCard title={title}>
        {details.isPending && <Skeleton count={4} />}
        {missing && (
          <>
            <p>{t('missing')}</p>
            <Link className="link-under" to={routes.paths.purchases}>
              {t('back')}
            </Link>
          </>
        )}
        {details.isError && !missing && (
          <Retry message={t('receiptError')} run={() => void details.refetch()} />
        )}
        {details.data && (
          <>
            <LegacyDateRow
              entries={[
                {
                  key: 'date',
                  label: t('account:column.date'),
                  value: accountDate(details.data.at, i18n.language),
                  dateTime: details.data.at,
                },
              ]}
            />
            {catalog.isPending && <Skeleton count={2} />}
            {catalog.isError && (
              <Retry message={t('account:catalogFailed')} run={() => void catalog.refetch()} />
            )}
            <LegacyDataList
              label={t('pieces')}
              entries={details.data.items.map((line) => ({
                key: line.id,
                main: pieceLink(line.slug),
                secondary: t('account:lineDetail', {
                  size: lineSize(line.size),
                  count: line.qty,
                }),
                end: <Price locale={locale} amount={line.price * line.qty} />,
              }))}
            />
            <div className="account-list-row">
              <strong>{t('account:column.total')}</strong>
              <Price
                locale={locale}
                amount={details.data.items.reduce(
                  (total, line) => total + line.price * line.qty,
                  0,
                )}
              />
            </div>
            {details.data.payments.length > 0 && (
              <div>
                <h3 className="micro">{t('payments')}</h3>
                <ul className="account-list">
                  {details.data.payments.map((payment, index) => (
                    <li className="account-list-row" key={index}>
                      <span>{t('payment.' + payment.method)}</span>
                      <Price locale={locale} amount={payment.amountCents / 100} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </OldCard>
      {!missing && (
        <OldCard title={t('returnsTitle')}>
          <ListControls state={filters} sort={['date', 'outcome', 'total']} data={history.data}>
            <label>
              <span className="micro">{t('outcomeType')}</span>
              <select
                value={filters.params.get('kind') ?? ''}
                onChange={(event) => filters.update('kind', event.target.value)}
              >
                <option value="">{t('allOutcomes')}</option>
                {['refund', 'exchange', 'credit'].map((kind) => (
                  <option key={kind} value={kind}>
                    {t('outcome.' + kind)}
                  </option>
                ))}
              </select>
            </label>
          </ListControls>
          {history.isPending && <Skeleton />}
          {history.isError && (
            <Retry message={t('returnsError')} run={() => void history.refetch()} />
          )}
          {history.data && (
            <>
              <ul className="account-list">
                {history.data.rows.map((record) => (
                  <li className="account-receipt" key={record.id}>
                    <header className="account-list-row">
                      <div>
                        <h3>{t('outcome.' + record.outcome.kind)}</h3>
                        <p className="small muted">
                          {accountDate(record.at, i18n.language)} · {shopName(record.shopId)}
                        </p>
                      </div>
                      <Price locale={locale} amount={record.amountCents / 100} />
                    </header>
                    <ul className="account-list">
                      {record.lines.map((line, index) => (
                        <li className="account-list-row" key={index}>
                          <div>
                            {pieceLink(line.slug)}
                            <p className="small muted">
                              {t('account:lineDetail', {
                                size: lineSize(line.size),
                                count: line.qty,
                              })}
                            </p>
                          </div>
                          <span className="micro">{t('condition.' + line.condition)}</span>
                        </li>
                      ))}
                    </ul>
                    {record.outcome.kind === 'exchange' && (
                      <p>
                        {t('replacement')} {pieceLink(record.outcome.slug)}{' '}
                        {record.outcome.size && lineSize(record.outcome.size)}
                      </p>
                    )}
                    {record.creditCard && <p>{t('creditEnding', { ending: record.creditCard })}</p>}
                  </li>
                ))}
              </ul>
              <ListEmpty data={history.data} state={filters} message={t('returnsEmpty')}>
                <Link className="link-under" to={routes.url('article', { slug: 'returns' })}>
                  {t('returnPolicy')}
                </Link>
              </ListEmpty>
              {history.data.total > 0 && <ListPagination state={filters} data={history.data} />}
            </>
          )}
        </OldCard>
      )}
    </>
  );
}
