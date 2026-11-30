import { Photograph } from '@st/ui';
import { holdCutoff, recordedPickupWindow } from '@st/shared/contracts/customer-reservation';
import { PageMeta } from '../../layout/PageMeta.tsx';
import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { translateSchedule } from '../public/schedule.ts';
import { Icon, Price } from '@st/ui';
import { useCustomerFormats } from '../../i18n/format.ts';
import { localStamp, parseLocal, SHOP_ZONE } from '@st/shared/time';
import { fetchReservation, now, shopOn } from '../../shop/index.ts';
import { useCatalog } from '../catalog/query.ts';
import {
  Dialog,
  Field,
  FormSummary,
  Retry,
  Skeleton,
  Toast,
  WebError,
  webRequest,
} from '../feedback.tsx';
import type { Reservation } from '@st/shared/types';
import './lookup.css';

function displayTime(date: Date, language: string) {
  if (language === 'es')
    return new Intl.DateTimeFormat('es-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  const day = date.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
  const minutes = date.getMinutes();
  const hour =
    String(date.getHours() % 12 || 12) + (minutes ? ':' + String(minutes).padStart(2, '0') : '');
  return day.replace(/^(\w+),? /, '$1 ') + ', ' + hour + (date.getHours() < 12 ? 'am' : 'pm');
}

const shopCalendar = new Intl.DateTimeFormat('sv-SE', {
  timeZone: SHOP_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
function shopWallTime(stamp: string) {
  const instant = new Date(stamp);
  const parts = shopCalendar.formatToParts(instant);
  const get = (key: string) => parts.find((part) => part.type === key)?.value;
  const date = parseLocal(
    `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`,
  )!;
  date.setSeconds(Number(get('second')), instant.getMilliseconds());
  return date;
}

export function Lookup() {
  const { t, i18n } = useTranslation(['lookup', 'shell', 'cart', 'giftCards']);
  const { locale, sizeDescription } = useCustomerFormats();
  const at = now();
  const shop = shopOn('red-hook', at);
  const [params, setParams] = useState(() => new URLSearchParams(location.search));
  const ref = params.get('ref') ?? '';
  const code = params.get('code') ?? '';
  const [input, setInput] = useState({ ref, code });
  const [errors, setErrors] = useState<{ ref?: string; code?: string }>({});
  const [confirm, setConfirm] = useState(false);
  const cache = useQueryClient();
  const validRef = (value: string) => /^ST-[A-Z0-9]{4}$/i.test(value.trim());
  const validCode = (value: string) => /^[A-Z0-9]{6}$/i.test(value.trim());
  const key = ['reservation', ref, code, localStamp(at)] as const;
  const reservation = useQuery({
    queryKey: key,
    queryFn: () => fetchReservation(ref, code, at),
    enabled: validRef(ref) && validCode(code),
    retry: false,
    staleTime: 60_000,
  });
  const catalog = useCatalog(Boolean(reservation.data));
  const cancel = useMutation({
    mutationFn: () =>
      webRequest<Reservation>('/reservations/' + encodeURIComponent(ref) + '/cancel', 'POST', {
        code,
      }),
    onMutate: async () => {
      await cache.cancelQueries({ queryKey: key });
      const previous = cache.getQueryData<Reservation>(key);
      if (previous)
        cache.setQueryData(key, {
          ...previous,
          items: previous.items.map((item) =>
            item.collectedAt || item.releasedAt ? item : { ...item, cancelledAt: at.toISOString() },
          ),
        });
      return previous;
    },
    onError: (_error, _variables, previous) => {
      if (previous) cache.setQueryData(key, previous);
    },
    onSuccess: (result) => {
      cache.setQueryData(key, result);
      setConfirm(false);
      void cache.invalidateQueries({ queryKey: ['web', 'account'] });
      void cache.invalidateQueries({ queryKey: ['web', 'stock'] });
    },
  });
  const row = reservation.data;
  const responseError = reservation.error instanceof WebError ? reservation.error : undefined;
  const wrongCode = responseError?.status === 403;
  const missing = row === null;
  const limited = responseError?.status === 429;
  const window = row && recordedPickupWindow(row, shop, shopWallTime);
  const by = window && holdCutoff(window);
  const language = i18n.language;
  const status =
    row &&
    window &&
    by &&
    (row.items.every((item) => item.collectedAt)
      ? 'collected'
      : row.items.every((item) => item.collectedAt || item.releasedAt || item.cancelledAt)
        ? 'ended'
        : at < window.ready
          ? 'getting'
          : at < by
            ? 'ready'
            : 'ended');
  const methods = shop.payment
    .map((value) =>
      value === 'Apple Pay'
        ? value
        : language === 'es'
          ? (({ cash: 'efectivo', card: 'tarjeta' } as Record<string, string>)[
              value.toLowerCase()
            ] ?? value.toLowerCase())
          : value.toLowerCase(),
    )
    .join(', ')
    .replace(/, ([^,]*)$/, language === 'es' ? ' o $1' : ' or $1');
  function find(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const invalid = {
      ref: validRef(input.ref) ? undefined : 'refInvalid',
      code: validCode(input.code) ? undefined : 'codeInvalid',
    };
    setErrors(invalid);
    if (invalid.ref || invalid.code) return;
    const next = new URLSearchParams(location.search);
    next.set('ref', input.ref.trim().toUpperCase());
    next.set('code', input.code.trim().toLowerCase());
    history.replaceState(null, '', '?' + next);
    cancel.reset();
    if (next.get('ref') === ref && next.get('code') === code) void reservation.refetch();
    else setParams(next);
  }
  const canCancel = Boolean(row && (status === 'ready' || status === 'getting'));
  return (
    <>
      <PageMeta title={t('title')} description={t('meta')} />
      <nav className="crumbs micro wrap" aria-label={t('giftCards:crumb')}>
        <a href="/">{t('shell:brand')}</a> / <span>{t('title')}</span>
      </nav>
      <section className="res wrap">
        <header className="res-head">
          <h1 className="h-page">{t('title')}</h1>
          <p className="small muted">{t('intro')}</p>
        </header>
        <FormSummary errors={Object.values(errors).map((key) => key && t(key))} />
        <form className="res-find" onSubmit={find} noValidate>
          <Field label={t('ref')} error={errors.ref && t(errors.ref)}>
            {(props) => (
              <input
                {...props}
                name="ref"
                placeholder="ST-0000"
                value={input.ref}
                autoComplete="off"
                required
                onChange={(event) => {
                  setInput({ ...input, ref: event.target.value });
                  setErrors({ ...errors, ref: undefined });
                }}
                onBlur={() =>
                  setErrors({ ...errors, ref: validRef(input.ref) ? undefined : 'refInvalid' })
                }
              />
            )}
          </Field>
          <Field label={t('code')} error={errors.code && t(errors.code)}>
            {(props) => (
              <input
                {...props}
                name="code"
                placeholder={t('hint')}
                value={input.code}
                autoComplete="off"
                required
                onChange={(event) => {
                  setInput({ ...input, code: event.target.value });
                  setErrors({ ...errors, code: undefined });
                }}
                onBlur={() =>
                  setErrors({ ...errors, code: validCode(input.code) ? undefined : 'codeInvalid' })
                }
              />
            )}
          </Field>
          <button className="btn" type="submit" disabled={reservation.isFetching}>
            {t('find')}
          </button>
          {(missing || wrongCode || limited) && (
            <p className="small res-error" role="alert">
              {t(limited ? 'limited' : wrongCode ? 'wrongCode' : 'missing', { phone: shop.phone })}
            </p>
          )}
        </form>
        {reservation.isFetching && !row && <Skeleton count={4} />}
        {reservation.isError && !missing && !wrongCode && !limited && (
          <Retry message={t('networkError')} run={() => void reservation.refetch()} />
        )}
        {cancel.isSuccess && <Toast>{t('cancellationSaved')}</Toast>}
        {row && window && by && status && (
          <div className="res-body">
            <div className="res-main">
              <p className="micro">
                {t('assigned', { ref: row.ref, first: row.name.split(' ')[0] })}
              </p>
              <h2 className="res-status">{t(status)}</h2>
              <p className="small">
                {t(status + 'Note', { ready: displayTime(window.ready, language) })}
              </p>
              {catalog.isPending && <Skeleton count={Math.min(3, row.items.length)} />}
              {catalog.isError && (
                <Retry message={t('catalogError')} run={() => void catalog.refetch()} />
              )}
              <ul className="res-items">
                {row.items.map((item) => {
                  const product = catalog.data?.find((p) => p.slug === item.slug);
                  return (
                    product && (
                      <li key={item.id}>
                        <a href={'/product/' + item.slug}>
                          <Photograph src={product.image} alt="" width="72" height="96" />
                        </a>
                        <div>
                          <p className="ri-name">{product.name}</p>
                          <p className="small muted">
                            {product.brand} · {product.color} · {sizeDescription(item.size)}
                          </p>
                          {item.collectedAt && <p className="micro">{t('collected')}</p>}
                        </div>
                        <p className="small">
                          <Price locale={locale} amount={product.price * item.qty} />
                        </p>
                      </li>
                    )
                  );
                })}
              </ul>
            </div>
            <aside className="res-side">
              <div className="res-box">
                <Icon name="store" size={20} />
                <div>
                  <p className="micro">{t('from')}</p>
                  <p>{t('address', shop)}</p>
                  <p className="small muted">
                    {shop.hours
                      .map((parts) =>
                        parts
                          .map((text) =>
                            language === 'es'
                              ? translateSchedule(text, (key) => t('public:hoursWords.' + key))
                              : text,
                          )
                          .join(' '),
                      )
                      .join(' · ')}
                  </p>
                  <p className="small muted">
                    {language === 'es' ? t('public:shopItems.red-hook.transit') : shop.gettingThere}
                  </p>
                </div>
              </div>
              <div className="res-box">
                <Icon name="clock" size={20} />
                <div>
                  <p className="micro">{t('by')}</p>
                  <p>{displayTime(by, language)}</p>
                  <p className="small muted">{t('hold')}</p>
                </div>
              </div>
              <p className="small">{t('pay', { methods })}</p>
              <p className="small muted">{t('longer', { phone: shop.phone })}</p>
              {canCancel && (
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
              )}
            </aside>
          </div>
        )}
        <Dialog
          open={confirm}
          title={t('cancelTitle')}
          close={() => {
            if (!cancel.isPending) setConfirm(false);
          }}
        >
          <p>{t('cancelIntro')}</p>
          {cancel.isError && <p role="alert">{t('cancelError')}</p>}
          <div className="account-actions">
            <button
              type="button"
              className="btn-outline"
              disabled={cancel.isPending}
              onClick={() => setConfirm(false)}
            >
              {t('keep')}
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
        </Dialog>
      </section>
    </>
  );
}
