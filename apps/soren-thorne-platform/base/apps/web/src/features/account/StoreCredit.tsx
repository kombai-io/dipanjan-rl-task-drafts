import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LegacyDataList, OldCard } from '@st/legacy-ui';
import type { CreditMovement, CreditPage } from '@st/shared/contracts/customer-retail';
import { routes } from '../../routes.ts';
import { stores } from '../../shop/index.ts';
import { Retry, Skeleton } from '../feedback.tsx';
import { useListParameters, ListControls, ListPagination, ListEmpty } from './ListControls.tsx';
import { useAccountPage } from './api.ts';
import { accountDate } from './presentation.ts';
import { useCustomerFormats } from '../../i18n/format.ts';

export function StoreCredit({ id }: { id: string }) {
  const { t, i18n } = useTranslation('account');
  const state = useListParameters(['kind']);
  const { query } = useAccountPage<CreditMovement, CreditPage>(id, 'credit', state.params);
  const { locale } = useCustomerFormats();
  const currency = new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' });
  function value(row: CreditMovement) {
    return currency.format(((row.kind === 'issued' ? 1 : -1) * row.amountCents) / 100);
  }
  return (
    <OldCard title={t('credit')}>
      {query.isPending && <Skeleton />}
      {query.isError && <Retry message={t('creditUnavailable')} run={() => void query.refetch()} />}
      {query.data && (
        <>
          <p className="account-credit-balance" role="status">
            {t('creditBalance', { amount: currency.format(query.data.balanceCents / 100) })}
          </p>
          <p>{t('creditIntro')}</p>
        </>
      )}
      <ListControls
        state={state}
        sort={['date', 'ref', 'activity', 'shop', 'amount', 'ending']}
        data={query.data}
      >
        <label>
          <span className="micro">{t('column.activity')}</span>
          <select
            value={state.params.get('kind') ?? ''}
            onChange={(e) => state.update('kind', e.target.value)}
          >
            <option value="">{t('creditAll')}</option>
            {(['issued', 'used', 'voided'] as const).map((kind) => (
              <option key={kind} value={kind}>
                {t('creditTypes.' + kind)}
              </option>
            ))}
          </select>
        </label>
      </ListControls>
      {query.data && (
        <>
          <LegacyDataList
            label={t('creditHistory')}
            entries={query.data.rows.map((row) => ({
              key: row.id,
              main: t('creditMovement', {
                activity: t('creditTypes.' + row.kind),
                ending: row.ending,
              }),
              secondary: (
                <>
                  <time dateTime={row.at}>{accountDate(row.at, i18n.language)}</time>
                  {' · '}
                  {stores.find((store) => store.id === row.shopId)?.name ?? row.shopId}
                </>
              ),
              end: value(row),
              actions: (
                <Link className="link-under" to={routes.url('purchase', { id: row.receipt })}>
                  {t('creditReceipt', { receipt: row.receipt })}
                </Link>
              ),
            }))}
          />
          <ListEmpty data={query.data} state={state} message={t('creditEmpty')}>
            <Link className="link-under" to={routes.paths.purchases}>
              {t('purchases')}
            </Link>
          </ListEmpty>
          {query.data.total > 0 && <ListPagination data={query.data} state={state} />}
        </>
      )}
    </OldCard>
  );
}
