import { Photograph } from '@st/ui';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { InfoBox, Modal, OldCard, StoreBanner } from '@st/legacy-ui';
import { Price } from '@st/ui';
import { useCustomerFormats } from '../../i18n/format.ts';
import { useState } from 'react';
import { useCatalog } from '../catalog/query.ts';
import { Retry, Skeleton, Toast, WebError } from '../feedback.tsx';
import { ListControls, ListEmpty, ListPagination, useListParameters } from './ListControls.tsx';
import { now, shopOn } from '../../shop/index.ts';
import { routes } from '../../routes.ts';
import {
  accountBody,
  accountKey,
  accountRequest,
  useAccountPage,
  useAccountReservation,
  type AccountReservation,
} from './api.ts';
import { accountDate, accountHome, pickupDate, reservationState } from './presentation.ts';

export function AccountLoading({ error = false, retry }: { error?: boolean; retry?: () => void }) {
  const { t } = useTranslation('account');
  if (!error) return <Skeleton />;
  return (
    <div className="account-error">
      <p role="alert">{t('loadError')}</p>
      {retry && (
        <button type="button" className="btn-outline" onClick={retry}>
          {t('retry')}
        </button>
      )}
    </div>
  );
}

export function Reservations({ id }: { id: string }) {
  const { t, i18n } = useTranslation('account');
  const state = useListParameters(['status']);
  const { query: list } = useAccountPage<AccountReservation>(id, 'reservations', state.params);
  const statuses = ['getting', 'ready', 'collected', 'cancelled', 'ended'];
  const at = now();
  return (
    <OldCard title={t('reservations')}>
      <ListControls state={state} sort={['date', 'ref', 'status']} data={list.data}>
        <label>
          <span className="micro">{t('column.status')}</span>
          <select
            value={state.params.get('status') ?? ''}
            onChange={(event) => state.update('status', event.target.value)}
          >
            <option value="">{t('allStatuses')}</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {t('status.' + status)}
              </option>
            ))}
          </select>
        </label>
      </ListControls>
      {list.isPending || list.isError ? (
        <AccountLoading error={list.isError} retry={() => void list.refetch()} />
      ) : (
        <>
          <ul className="account-list">
            {list.data.rows.map((row) => {
              const { status } = reservationState(row, at);
              const count = row.items.reduce((total, line) => total + line.qty, 0);
              return (
                <li className="account-list-row" key={row.ref}>
                  <div>
                    <Link to={routes.url('reservation', { ref: row.ref })} className="link-under">
                      {row.ref}
                    </Link>
                    <p className="small muted">
                      {accountDate(row.createdAt, i18n.language)} · {t('pieces', { count })}
                    </p>
                  </div>
                  <span className="account-status micro">{t('status.' + status)}</span>
                </li>
              );
            })}
          </ul>
          <ListEmpty data={list.data} state={state} message={t('noReservations')}>
            <Link className="link-under" to={routes.paths.lookup}>
              {t('find')}
            </Link>
          </ListEmpty>
          {list.data.total > 0 && <ListPagination data={list.data} state={state} />}
        </>
      )}
      {Boolean(list.data?.rows.length) && (
        <p className="account-footnote">
          <Link className="link-under" to={routes.paths.lookup}>
            {t('find')}
          </Link>
        </p>
      )}
    </OldCard>
  );
}

export function ReservationDetail({ id, reference }: { id: string; reference: string }) {
  const { t, i18n } = useTranslation(['account', 'reservationChange']);
  const { locale, sizeDescription } = useCustomerFormats();
  const cache = useQueryClient();
  const detail = useAccountReservation(id, reference);
  const catalog = useCatalog();
  const [confirm, setConfirm] = useState(false);
  const prefix = [...accountKey, id, 'reservations/' + encodeURIComponent(reference)];
  const at = now();
  const cancel = useMutation({
    mutationFn: () =>
      accountRequest<AccountReservation>(
        '/account/reservations/' + encodeURIComponent(reference) + '/cancel',
        accountBody('POST', {}),
      ),
    onMutate: async () => {
      await cache.cancelQueries({ queryKey: prefix });
      const previous = detail.data;
      if (previous)
        cache.setQueriesData<AccountReservation>(
          { queryKey: prefix },
          {
            ...previous,
            items: previous.items.map((item) =>
              item.collectedAt || item.releasedAt
                ? item
                : { ...item, cancelledAt: at.toISOString() },
            ),
          },
        );
      return previous;
    },
    onError: (_error, _variables, previous) => {
      if (previous) cache.setQueriesData({ queryKey: prefix }, previous);
    },
    onSuccess: async (current) => {
      cache.setQueriesData({ queryKey: prefix }, current);
      await Promise.all([
        cache.invalidateQueries({ queryKey: [...accountKey, id, 'reservations'] }),
        cache.invalidateQueries({ queryKey: ['web', 'stock'] }),
        cache.invalidateQueries({ queryKey: ['reservation'] }),
      ]);
      setConfirm(false);
    },
  });
  if (!detail.data)
    return (
      <>
        <Link className="link-under" to={routes.paths.reservations}>
          {t('backReservations')}
        </Link>
        <OldCard title={t('reservationTitle', { reference })}>
          {detail.error instanceof WebError && detail.error.status === 404 ? (
            <p>{t('noReservation')}</p>
          ) : (
            <AccountLoading error={detail.isError} retry={() => void detail.refetch()} />
          )}
        </OldCard>
      </>
    );
  const row = detail.data;
  const shop = shopOn(accountHome, at);
  const { collectBy, ready, status, open } = reservationState(row, at);
  return (
    <>
      <Link className="link-under" to={routes.paths.reservations}>
        {t('backReservations')}
      </Link>
      <OldCard title={t('reservationTitle', { reference: row.ref })}>
        <div className="account-detail-meta">
          <span className="account-status micro">{t('status.' + status)}</span>
          <p className="small muted">
            {t('reservedOn', { date: accountDate(row.createdAt, i18n.language) })}
          </p>
        </div>
        {catalog.isPending && <Skeleton count={Math.min(row.items.length, 3)} />}
        {catalog.isError && (
          <Retry message={t('catalogFailed')} run={() => void catalog.refetch()} />
        )}
        <ul className="account-list">
          {row.items.map((item) => {
            const product = catalog.data?.find((piece) => piece.slug === item.slug);
            return (
              <li className="account-list-row account-piece" key={item.id}>
                {product && <Photograph src={product.image} alt="" width="54" height="72" />}
                <div>
                  <Link className="link-under" to={routes.url('product', { slug: item.slug })}>
                    {product?.name ?? item.slug}
                  </Link>
                  <p className="small muted">
                    {t('lineDetail', { size: sizeDescription(item.size), count: item.qty })}
                  </p>
                </div>
                {product && <Price locale={locale} amount={product.price * item.qty} />}
              </li>
            );
          })}
        </ul>
      </OldCard>
      <StoreBanner name={shop.name} address={shop.street + ', ' + shop.city} />
      {open && (
        <InfoBox>
          {status === 'getting' && (
            <p>{t('readyFrom', { date: pickupDate(ready, i18n.language) })}</p>
          )}
          <p>{t('collectBy', { date: pickupDate(collectBy, i18n.language) })}</p>
        </InfoBox>
      )}
      {open && (
        <div className="account-actions">
          <Link className="btn-outline" to={routes.url('changeReservation', { ref: reference })}>
            {t('reservationChange:link')}
          </Link>
          <button
            type="button"
            className="btn-outline"
            onClick={() => {
              cancel.reset();
              setConfirm(true);
            }}
          >
            {t('cancel')}
          </button>
        </div>
      )}
      {cancel.isSuccess && <Toast>{t('cancelledNotice')}</Toast>}
      <Modal
        open={confirm}
        onClose={() => {
          if (!cancel.isPending) setConfirm(false);
        }}
        heading={t('cancelTitle')}
        closeLabel={t('close')}
      >
        <div className="account-dialog-content">
          <p>{t('cancelIntro')}</p>
          {cancel.isError && <p role="alert">{t('cancelError')}</p>}
          <div className="account-actions">
            <button
              type="button"
              className="btn-outline"
              disabled={cancel.isPending}
              onClick={() => setConfirm(false)}
            >
              {t('keepReservation')}
            </button>
            <button
              type="button"
              className="btn"
              disabled={cancel.isPending}
              onClick={() => cancel.mutate()}
            >
              {t('cancelConfirm')}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
