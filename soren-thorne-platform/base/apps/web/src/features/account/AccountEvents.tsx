import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { OldCard } from '@st/legacy-ui';
import type { RsvpEntry } from '@st/shared/contracts/office-work';
import { useAccountPage, optimisticRows } from './api.ts';
import { ListControls, ListEmpty, ListPagination, useListParameters } from './ListControls.tsx';
import { BookingCard, CancelBooking } from '../events/Booking.tsx';
import { Retry, Skeleton, Toast, webRequest } from '../feedback.tsx';
import { routes } from '../../routes.ts';

export function AccountEvents({ id }: { id: string }) {
  const { t } = useTranslation(['rsvp', 'account']);
  const params = useListParameters(['status']);
  const { query: bookings, key, prefix } = useAccountPage<RsvpEntry>(id, 'events', params.params);
  const cache = useQueryClient();
  const [selected, select] = useState<string>();
  const cancel = useMutation({
    mutationFn: (entry: string) =>
      webRequest<RsvpEntry>('/account/events/' + encodeURIComponent(entry) + '/cancel', 'POST', {}),
    onMutate: (entry) =>
      optimisticRows<RsvpEntry>(cache, key, (rows) =>
        rows.map((row) => (row.id === entry ? { ...row, status: 'cancelled' } : row)),
      ),
    onError: (_error, _entry, rollback) => rollback?.(),
    onSuccess: () => {
      select(undefined);
      void cache.invalidateQueries({ queryKey: prefix });
    },
  });
  return (
    <OldCard title={t('yourBookings')}>
      <ListControls
        state={params}
        sort={['date', 'event', 'status', 'guests']}
        data={bookings.data}
      >
        <label>
          <span className="micro">{t('account:column.status')}</span>
          <select
            value={params.params.get('status') ?? ''}
            onChange={(event) => params.update('status', event.target.value)}
          >
            <option value="">{t('account:allStatuses')}</option>
            {['confirmed', 'waitlisted', 'cancelled'].map((status) => (
              <option key={status} value={status}>
                {t('status.' + status)}
              </option>
            ))}
          </select>
        </label>
      </ListControls>
      {bookings.isPending && <Skeleton />}
      {bookings.isError && <Retry message={t('listError')} run={() => void bookings.refetch()} />}
      {bookings.data && (
        <>
          {bookings.data.rows.length > 0 && (
            <ul className="event-booking-list">
              {bookings.data.rows.map((entry) => (
                <li key={entry.id}>
                  <BookingCard
                    entry={entry}
                    onCancel={() => {
                      cancel.reset();
                      select(entry.id);
                    }}
                  />
                </li>
              ))}
            </ul>
          )}
          <ListEmpty data={bookings.data} state={params} message={t('empty')}>
            <Link className="link-under" to={routes.paths.events}>
              {t('browse')}
            </Link>
          </ListEmpty>
          {bookings.data.total > 0 && <ListPagination state={params} data={bookings.data} />}
        </>
      )}
      {cancel.isSuccess && <Toast>{t('cancelled')}</Toast>}
      <CancelBooking
        open={Boolean(selected)}
        close={() => select(undefined)}
        pending={cancel.isPending}
        failure={cancel.isError}
        run={() => {
          if (selected) cancel.mutate(selected);
        }}
      />
    </OldCard>
  );
}
