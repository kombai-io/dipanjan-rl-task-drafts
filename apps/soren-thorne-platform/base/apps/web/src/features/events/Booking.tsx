import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { ymd } from '@st/shared/pickup';
import type { RsvpEntry } from '@st/shared/contracts/office-work';
import { eventToken } from '@st/shared/contracts/customer-events';
import { localStamp } from '@st/shared/time';
import { Dialog, Retry, Skeleton, Toast, WebError, webRequest } from '../feedback.tsx';
import { PublicPage, editorialDate } from '../public/page.tsx';
import { now, stores } from '../../shop/index.ts';
import { routes } from '../../routes.ts';
import { calendarHref } from './EventRsvp.tsx';
import './events.css';

export function BookingCard({
  entry,
  onCancel,
  showTitle = true,
}: {
  entry: RsvpEntry;
  onCancel?: () => void;
  showTitle?: boolean;
}) {
  const { t, i18n } = useTranslation('rsvp');
  const language = i18n.language === 'es' ? 'es' : 'en';
  const shop = stores.find((item) => item.id === entry.shopId);
  const past = entry.eventDate < ymd(now());
  const status =
    past && entry.status !== 'cancelled' ? (entry.checkedAt ? 'checkedIn' : 'past') : entry.status;
  return (
    <div className="event-booking">
      {showTitle && (
        <h3 className="h-section">
          <Link className="link-under" to={routes.url('event', { slug: entry.eventSlug })}>
            {language === 'es'
              ? t('public:eventItems.' + entry.eventSlug + '.title', {
                  defaultValue: entry.eventTitle,
                })
              : entry.eventTitle}
          </Link>
        </h3>
      )}
      <p className="small">
        <time dateTime={entry.eventDate}>{editorialDate(entry.eventDate, language)}</time> ·{' '}
        {shop?.name}
      </p>
      <p className="small">
        {t('status.' + status)} · {t('party', { count: entry.guests })}
      </p>
      <div className="event-actions">
        {status === 'confirmed' && (
          <a className="link-under" href={calendarHref(entry.eventSlug, language)}>
            {t('calendar')}
          </a>
        )}
        {onCancel &&
          !entry.checkedAt &&
          entry.status !== 'cancelled' &&
          entry.eventDate >= ymd(now()) && (
            <button type="button" className="btn-outline" onClick={onCancel}>
              {t('cancel')}
            </button>
          )}
      </div>
    </div>
  );
}

export function CancelBooking({
  open,
  close,
  pending,
  failure,
  run,
}: {
  open: boolean;
  close(): void;
  pending: boolean;
  failure: boolean;
  run(): void;
}) {
  const { t } = useTranslation('rsvp');
  return (
    <Dialog
      open={open}
      close={() => {
        if (!pending) close();
      }}
      title={t('cancelTitle')}
    >
      <p>{t('cancelNote')}</p>
      {failure && <p role="alert">{t('cancelError')}</p>}
      <div className="event-actions">
        <button className="btn-outline" type="button" disabled={pending} onClick={close}>
          {t('keep')}
        </button>
        <button className="btn" type="button" disabled={pending} onClick={run}>
          {t('cancelConfirm')}
        </button>
      </div>
    </Dialog>
  );
}

async function optimisticBooking(cache: ReturnType<typeof useQueryClient>, key: QueryKey) {
  await cache.cancelQueries({ queryKey: key, exact: true });
  const previous = cache.getQueryData<RsvpEntry>(key);
  if (previous) cache.setQueryData(key, { ...previous, status: 'cancelled' });
  return () => {
    if (previous) cache.setQueryData(key, previous);
  };
}

export function Booking() {
  const { t } = useTranslation('rsvp');
  const { hash } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get('token') ?? '';
  const valid = eventToken.safeParse(token).success;
  const key = ['web', 'booking-link', token, localStamp(now())];
  const cache = useQueryClient();
  const [confirm, setConfirm] = useState(false);
  const entry = useQuery({
    queryKey: key,
    enabled: valid,
    retry: false,
    gcTime: 0,
    queryFn: () => webRequest<RsvpEntry>('/events/booking', 'POST', { token }),
  });
  const cancel = useMutation({
    mutationFn: () => webRequest<RsvpEntry>('/events/booking/cancel', 'POST', { token }),
    onMutate: () => optimisticBooking(cache, key),
    onError: (_error, _value, rollback) => rollback?.(),
    onSuccess: (current) => {
      cache.setQueryData(key, current);
      setConfirm(false);
    },
  });
  const missing = !valid || (entry.error instanceof WebError && entry.error.status === 404);
  return (
    <PublicPage title={t('manage')}>
      <article className="public-article wrap event-manage">
        <h1 className="h-page">{t('manage')}</h1>
        {valid && entry.isPending && <Skeleton />}
        {missing && (
          <p>
            {t('missing')}{' '}
            <Link className="link-under" to={routes.paths.events}>
              {t('browse')}
            </Link>
          </p>
        )}
        {entry.isError && !missing && (
          <Retry message={t('manageError')} run={() => void entry.refetch()} />
        )}
        {entry.data && (
          <BookingCard
            entry={entry.data}
            onCancel={() => {
              cancel.reset();
              setConfirm(true);
            }}
          />
        )}
        {cancel.isSuccess && <Toast>{t('cancelled')}</Toast>}
        <CancelBooking
          open={confirm}
          close={() => setConfirm(false)}
          pending={cancel.isPending}
          failure={cancel.isError}
          run={() => cancel.mutate()}
        />
      </article>
    </PublicPage>
  );
}
