import { Photograph } from '@st/ui';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { FormRow, OldCard } from '@st/legacy-ui';
import { Price } from '@st/ui';
import { useCustomerFormats } from '../../i18n/format.ts';
import type { AccountAlert, AccountPurchase } from '@st/shared/contracts/account';
import type { Product } from '@st/shared/contracts/catalog';
import type { CustomerProfile } from '@st/shared/contracts/session';
import { useCatalog } from '../catalog/query.ts';
import { now, shopOn, useStock, useStoreId } from '../../shop/index.ts';
import { routes } from '../../routes.ts';
import { addToCart, cartKey, readCart } from '../../shop/cart.ts';
import { ConfirmDialog, Retry, Skeleton, Toast, WebError, webRequest } from '../feedback.tsx';
import { ListControls, ListEmpty, ListPagination, useListParameters } from './ListControls.tsx';
import {
  optimisticRows,
  saveWishlist,
  useAccountAlerts,
  useAccountPage,
  useAccountReservations,
  useAccountWishlist,
  wishlistKey,
  type SavedPiece,
} from './api.ts';
import { accountDate, accountHome, pickupDate, reservationState } from './presentation.ts';
import { DigestToggle } from './Notifications.tsx';
import { AccountLoading } from './Reservations.tsx';

export function Overview({ customer }: { customer: CustomerProfile }) {
  const { t, i18n } = useTranslation('account');
  const reservations = useAccountReservations(customer.id);
  const wishlist = useAccountWishlist(customer.id);
  const alerts = useAccountAlerts(customer.id);
  const at = now();
  const shop = shopOn(accountHome, at);
  const next = reservations.data
    ?.map((row) => ({ row, ...reservationState(row, at) }))
    .filter((row) => row.open)
    .sort((a, b) => a.ready.getTime() - b.ready.getTime())[0];
  return (
    <>
      <OldCard title={t('hello', { name: customer.name })}>
        <p className="small muted">{customer.email}</p>
      </OldCard>
      <div className="account-overview-grid">
        <OldCard title={t('nextPickup')}>
          {reservations.isPending || reservations.isError ? (
            <AccountLoading
              error={reservations.isError}
              retry={() => void reservations.refetch()}
            />
          ) : next ? (
            <>
              <p>
                {t('nextPickupWhen', {
                  date: pickupDate(next.ready, i18n.language),
                  shop: shop.name,
                })}
              </p>
              <p className="account-footnote">
                <Link className="link-under" to={routes.url('reservation', { ref: next.row.ref })}>
                  {t('viewReservation')}
                </Link>
              </p>
            </>
          ) : (
            <>
              <p>{t('noPickup')}</p>
              <Link className="link-under small" to={routes.paths.shop}>
                {t('shopPieces')}
              </Link>
            </>
          )}
        </OldCard>
        <OldCard title={t('wishlist')}>
          {wishlist.isPending || wishlist.isError ? (
            <AccountLoading error={wishlist.isError} retry={() => void wishlist.refetch()} />
          ) : (
            <p>{t('savedCount', { count: wishlist.data.items.length })}</p>
          )}
          <p className="account-footnote">
            <Link className="link-under" to={routes.paths.wishlist}>
              {t('viewWishlist')}
            </Link>
          </p>
        </OldCard>
        <OldCard title={t('alerts')}>
          {alerts.isPending || alerts.isError ? (
            <AccountLoading error={alerts.isError} retry={() => void alerts.refetch()} />
          ) : (
            <p>{t('alertCount', { count: alerts.data.length })}</p>
          )}
          <p className="account-footnote">
            <Link className="link-under" to={routes.paths.alerts}>
              {t('viewAlerts')}
            </Link>
          </p>
        </OldCard>
      </div>
    </>
  );
}

function ProductLink({ slug, product }: { slug: string; product?: Product }) {
  return (
    <Link to={routes.url('product', { slug })} className="link-under">
      {product?.name ?? slug}
    </Link>
  );
}

export function Purchases({ id }: { id: string }) {
  const { t, i18n } = useTranslation('account');
  const { locale, sizeDescription, sizeLabel } = useCustomerFormats();
  const state = useListParameters(['from', 'to']);
  const { query: purchases } = useAccountPage<AccountPurchase>(id, 'purchases', state.params);
  const catalog = useCatalog(Boolean(purchases.data?.rows.length));
  const shop = shopOn(accountHome);
  const products = new Map(catalog.data?.map((piece) => [piece.slug, piece]));
  return (
    <OldCard title={t('purchases')}>
      <p className="small muted">{t('purchasesIntro')}</p>
      <ListControls state={state} sort={['date', 'total']} data={purchases.data}>
        {['from', 'to'].map((key) => (
          <label key={key}>
            <span className="micro">{t('column.' + key)}</span>
            <input
              type="date"
              value={state.params.get(key) ?? ''}
              onChange={(event) => state.update(key, event.target.value)}
            />
          </label>
        ))}
      </ListControls>
      {purchases.isPending || purchases.isError ? (
        <AccountLoading error={purchases.isError} retry={() => void purchases.refetch()} />
      ) : (
        <>
          {Boolean(purchases.data.rows.length) && catalog.isPending && <Skeleton />}
          {catalog.isError && (
            <Retry message={t('catalogFailed')} run={() => void catalog.refetch()} />
          )}
          <div className="account-receipts">
            {purchases.data.rows.map((purchase) => (
              <section className="account-receipt" key={purchase.id}>
                <header className="account-list-row">
                  <div>
                    <h3>
                      <Link className="link-under" to={routes.url('purchase', { id: purchase.id })}>
                        {accountDate(purchase.at, i18n.language)}
                      </Link>
                    </h3>
                    <p className="small muted">{shop.name}</p>
                  </div>
                  <Price
                    locale={locale}
                    amount={purchase.items.reduce((sum, item) => sum + item.price * item.qty, 0)}
                  />
                </header>
                <ul className="account-list">
                  {purchase.items.map((item, index) => (
                    <li
                      className="account-list-row"
                      key={item.slug + ':' + item.size + ':' + index}
                    >
                      <div>
                        <ProductLink slug={item.slug} product={products.get(item.slug)} />
                        <p className="small muted">
                          {t('lineDetail', {
                            size:
                              item.size === 'One size'
                                ? sizeLabel(item.size)
                                : sizeDescription(item.size),
                            count: item.qty,
                          })}
                        </p>
                      </div>
                      {purchase.items.length > 1 && (
                        <Price locale={locale} amount={item.price * item.qty} />
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <ListEmpty data={purchases.data} state={state} message={t('noPurchases')}>
            <Link className="link-under" to={routes.paths.profile}>
              {t('profile')}
            </Link>
          </ListEmpty>
          {purchases.data.total > 0 && <ListPagination data={purchases.data} state={state} />}
        </>
      )}
    </OldCard>
  );
}

type WishlistChange = {
  piece: SavedPiece;
  action: 'edit' | 'remove' | 'move';
  size?: string | null;
};

export function Wishlist({ id }: { id: string }) {
  const { t } = useTranslation('account');
  const { sizeLabel } = useCustomerFormats();
  const state = useListParameters([], { sort: 'slug', direction: 'asc' });
  const { query: saved, key, prefix } = useAccountPage<SavedPiece>(id, 'wishlist', state.params);
  const catalog = useCatalog(Boolean(saved.data?.rows.length));
  const stock = useStock(Boolean(saved.data?.rows.length));
  const shop = useStoreId();
  const cache = useQueryClient();
  const [confirm, setConfirm] = useState<WishlistChange>();
  const products = new Map(catalog.data?.map((piece) => [piece.slug, piece]));
  const change = useMutation({
    mutationFn: async ({ piece, action, size }: WishlistChange) => {
      if (action !== 'move') return saveWishlist(piece.slug, action === 'edit', size);
      const product = products.get(piece.slug);
      const available = piece.size ? (stock.data?.[piece.slug]?.[shop]?.[piece.size] ?? 0) : 0;
      if (!piece.size || !product || available < 1) throw new WebError(409, 'CART_FULL');
      const { slug, name, brand, color, price, image } = product;
      const item = { slug, name, brand, color, price, image, storeId: shop, size: piece.size };
      const existing = readCart().find((row) => cartKey(row) === cartKey(item));
      if ((existing?.qty ?? 0) >= available) throw new WebError(409, 'CART_FULL');
      await saveWishlist(piece.slug, false);
      if (!addToCart(item, available)) {
        await saveWishlist(piece.slug, true, piece.size);
        throw new WebError(409, 'CART_FULL');
      }
    },
    onMutate: ({ piece, action, size }) =>
      optimisticRows<SavedPiece>(cache, key, (rows) =>
        action === 'edit'
          ? rows.map((row) => (row.slug === piece.slug ? { ...row, size: size ?? null } : row))
          : rows.filter((row) => row.slug !== piece.slug),
      ),
    onError: (_error, _variables, rollback) => rollback?.(),
    onSettled: () =>
      Promise.all([
        cache.invalidateQueries({ queryKey: prefix }),
        cache.invalidateQueries({ queryKey: wishlistKey(id) }),
      ]),
    onSuccess: () => setConfirm(undefined),
  });

  return (
    <>
      <DigestToggle id={id} />
      <OldCard title={t('wishlist')}>
        <ListControls state={state} sort={['slug', 'size']} data={saved.data} />
        {saved.isPending || saved.isError ? (
          <AccountLoading error={saved.isError} retry={() => void saved.refetch()} />
        ) : (
          <>
            {Boolean(saved.data.rows.length) && (catalog.isPending || stock.isPending) && (
              <Skeleton />
            )}
            {catalog.isError && (
              <Retry message={t('catalogFailed')} run={() => void catalog.refetch()} />
            )}
            {stock.isError && <Retry message={t('stockFailed')} run={() => void stock.refetch()} />}
            <ul className="account-list">
              {saved.data.rows.map((piece) => {
                const product = products.get(piece.slug);
                const availability = stock.data?.[piece.slug]?.[shop] ?? {};
                const selectedAvailable = piece.size && (availability[piece.size] ?? 0) > 0;
                const available = piece.size
                  ? selectedAvailable
                  : product?.sizes.some((size) => (availability[size] ?? 0) > 0);
                return (
                  <li
                    className="account-list-row account-piece account-wishlist-row"
                    key={piece.slug}
                  >
                    {product && (
                      <Photograph
                        src={product.image}
                        alt=""
                        width="54"
                        height="72"
                        loading="lazy"
                      />
                    )}
                    <div>
                      <ProductLink slug={piece.slug} product={product} />
                      {product && (
                        <p className="small muted">
                          {product.brand} · {product.color}
                        </p>
                      )}
                      {stock.isSuccess && (
                        <p className="small">{t(available ? 'available' : 'soldOut')}</p>
                      )}
                    </div>
                    <div className="account-wishlist-actions">
                      {product && (
                        <FormRow label={t('savedSize')}>
                          {(inputId) => (
                            <select
                              id={inputId}
                              value={piece.size ?? ''}
                              disabled={change.isPending}
                              onChange={(event) =>
                                change.mutate({
                                  piece,
                                  action: 'edit',
                                  size: event.target.value || null,
                                })
                              }
                            >
                              <option value="">{t('anySize')}</option>
                              {product.sizes.map((size) => (
                                <option key={size} value={size}>
                                  {sizeLabel(size)}
                                </option>
                              ))}
                            </select>
                          )}
                        </FormRow>
                      )}
                      <button
                        type="button"
                        className="btn-outline"
                        disabled={change.isPending || !selectedAvailable || !product}
                        onClick={() => change.mutate({ piece, action: 'move' })}
                      >
                        {t('moveToCart')}
                      </button>
                      <button
                        type="button"
                        className="link-under account-remove"
                        disabled={change.isPending}
                        aria-label={t('removePiece', { product: product?.name ?? piece.slug })}
                        onClick={() => {
                          change.reset();
                          setConfirm({ piece, action: 'remove' });
                        }}
                      >
                        {t('remove')}
                      </button>
                      {change.isError &&
                        change.variables?.piece.slug === piece.slug &&
                        !confirm && (
                          <p role="alert">
                            {t(
                              change.error instanceof WebError && change.error.code === 'CART_FULL'
                                ? 'cartFull'
                                : 'wishlistError',
                            )}
                          </p>
                        )}
                    </div>
                  </li>
                );
              })}
            </ul>
            <ListEmpty data={saved.data} state={state} message={t('noWishlist')}>
              <Link className="link-under" to={routes.paths.shop}>
                {t('shopPieces')}
              </Link>
            </ListEmpty>
            {saved.data.total > 0 && <ListPagination data={saved.data} state={state} />}
          </>
        )}
        {change.isSuccess && (
          <Toast>
            {t(
              change.variables.action === 'move'
                ? 'movedToCart'
                : change.variables.action === 'remove'
                  ? 'removedPiece'
                  : 'sizeSaved',
            )}
          </Toast>
        )}
        <ConfirmDialog
          open={Boolean(confirm)}
          title={t('removeTitle')}
          close={() => setConfirm(undefined)}
          pending={change.isPending}
          cancelLabel={t('keepPiece')}
          confirmLabel={t('remove')}
          onConfirm={() => {
            if (confirm) change.mutate(confirm);
          }}
        >
          <p>{t('removeWishlistIntro')}</p>
          {change.isError && <p role="alert">{t('wishlistError')}</p>}
        </ConfirmDialog>
      </OldCard>
    </>
  );
}

type AlertChange = { alert: AccountAlert; size?: string };

export function Alerts({ id }: { id: string }) {
  const { t, i18n } = useTranslation('account');
  const { sizeDescription, sizeLabel } = useCustomerFormats();
  const state = useListParameters();
  const { query: alerts, key, prefix } = useAccountPage<AccountAlert>(id, 'alerts', state.params);
  const catalog = useCatalog(Boolean(alerts.data?.rows.length));
  const products = new Map(catalog.data?.map((piece) => [piece.slug, piece]));
  const cache = useQueryClient();
  const [remove, setRemove] = useState<AccountAlert>();
  const change = useMutation({
    mutationFn: ({ alert, size }: AlertChange) =>
      webRequest(
        '/account/alerts/' + encodeURIComponent(alert.id),
        size ? 'PATCH' : 'DELETE',
        size ? { size } : undefined,
      ),
    onMutate: ({ alert, size }) =>
      optimisticRows<AccountAlert>(cache, key, (rows) =>
        size
          ? rows.map((row) => (row.id === alert.id ? { ...row, size } : row))
          : rows.filter((row) => row.id !== alert.id),
      ),
    onError: (_error, _variables, rollback) => rollback?.(),
    onSettled: () => cache.invalidateQueries({ queryKey: prefix }),
    onSuccess: () => setRemove(undefined),
  });
  return (
    <OldCard title={t('alerts')}>
      <p className="small muted">{t('alertsIntro')}</p>
      <ListControls state={state} sort={['date', 'slug', 'size']} data={alerts.data} />
      {alerts.isPending || alerts.isError ? (
        <AccountLoading error={alerts.isError} retry={() => void alerts.refetch()} />
      ) : (
        <>
          {Boolean(alerts.data.rows.length) && catalog.isPending && <Skeleton />}
          {catalog.isError && (
            <Retry message={t('catalogFailed')} run={() => void catalog.refetch()} />
          )}
          <ul className="account-list">
            {alerts.data.rows.map((alert) => {
              const product = products.get(alert.slug);
              return (
                <li className="account-list-row" key={alert.id}>
                  <div>
                    <ProductLink slug={alert.slug} product={product} />
                    <p className="small muted">{sizeDescription(alert.size)}</p>
                    <time className="small muted" dateTime={alert.at}>
                      {accountDate(alert.at, i18n.language)}
                    </time>
                  </div>
                  <div className="account-wishlist-actions">
                    {product && (
                      <FormRow label={t('alertSize')}>
                        {(inputId) => (
                          <select
                            id={inputId}
                            value={alert.size}
                            disabled={change.isPending}
                            onChange={(event) => change.mutate({ alert, size: event.target.value })}
                          >
                            {[...new Set([alert.size, ...product.sizes])].map((size) => (
                              <option key={size} value={size}>
                                {sizeLabel(size)}
                              </option>
                            ))}
                          </select>
                        )}
                      </FormRow>
                    )}
                    <button
                      type="button"
                      className="link-under"
                      disabled={change.isPending}
                      onClick={() => {
                        change.reset();
                        setRemove(alert);
                      }}
                    >
                      {t('deleteAlert')}
                    </button>
                    {change.isError && change.variables?.alert.id === alert.id && !remove && (
                      <p role="alert">
                        {t(
                          change.error instanceof WebError && change.error.fields.size
                            ? 'alertSizeInvalid'
                            : 'alertError',
                        )}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <ListEmpty data={alerts.data} state={state} message={t('noAlerts')}>
            <Link className="link-under" to={routes.paths.shop}>
              {t('shopPieces')}
            </Link>
          </ListEmpty>
          {alerts.data.total > 0 && <ListPagination data={alerts.data} state={state} />}
        </>
      )}
      {change.isSuccess && (
        <Toast>{t(change.variables.size ? 'alertSaved' : 'alertDeleted')}</Toast>
      )}
      <ConfirmDialog
        open={Boolean(remove)}
        title={t('deleteAlertTitle')}
        close={() => setRemove(undefined)}
        pending={change.isPending}
        cancelLabel={t('keepAlert')}
        confirmLabel={t('deleteAlert')}
        onConfirm={() => {
          if (remove) change.mutate({ alert: remove });
        }}
      >
        <p>{t('deleteAlertIntro')}</p>
        {change.isError && <p role="alert">{t('alertError')}</p>}
      </ConfirmDialog>
    </OldCard>
  );
}
