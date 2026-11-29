import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiPath, now } from '@st/shared/browser-clock';
import { ymd } from '@st/shared/pickup';
import { customerRsvp, type CustomerRsvp } from '@st/shared/contracts/customer-events';
import { accountKey, accountRequest } from '../account/api.ts';
import { useSession } from '../account/session.ts';
import { Field, FormSummary, Retry, Skeleton, Toast, WebError, webRequest } from '../feedback.tsx';
import { routes } from '../../routes.ts';

type Counts = {
  capacity: number;
  confirmed: number;
  remaining: number;
  waiting: number;
  open: boolean;
};
type Signup = { id: string; status: 'confirmed' | 'waitlisted'; guests: number };
type Inputs = { name: string; email: string; guests: string };
const keys = ['name', 'email', 'guests'] as const;

export function calendarHref(slug: string, locale: string) {
  const language = locale === 'es' ? 'es' : 'en';
  return apiPath(
    '/api/web/events/' +
      encodeURIComponent(slug) +
      '/calendar?' +
      new URLSearchParams({ locale: language }),
  );
}

export function EventRsvp({ slug, date }: { slug: string; date: string }) {
  const { t, i18n } = useTranslation('rsvp');
  const at = now();
  const path = '/events/' + encodeURIComponent(slug) + '/rsvp';
  const session = useSession();
  const cache = useQueryClient();
  const profile = session.data?.profile;
  const locale = i18n.language === 'es' ? 'es' : 'en';
  const [inputs, setInputs] = useState<Partial<Inputs>>({});
  const [errors, setErrors] = useState<Partial<Inputs>>({});
  const fields: Inputs = {
    name: inputs.name ?? profile?.name ?? '',
    email: inputs.email ?? profile?.email ?? '',
    guests: inputs.guests ?? '1',
  };
  const seats = useQuery({
    queryKey: ['web', 'event-seats', apiPath('/api/web' + path, at)],
    queryFn: ({ signal }) => accountRequest<Counts>(path, { signal }, at),
    enabled: date >= ymd(at),
    retry: false,
  });
  const book = useMutation({
    mutationFn: (data: CustomerRsvp) => webRequest<Signup>(path, 'POST', data),
    onError: (error) => {
      if (error instanceof WebError)
        setErrors(
          Object.fromEntries(
            keys
              .filter((field) => error.fields[field])
              .map((field) => [
                field,
                field === 'email' && error.status === 409 ? 'alreadyBooked' : field + 'Invalid',
              ]),
          ),
        );
    },
    onSuccess: () => {
      void seats.refetch();
      if (profile)
        void cache.invalidateQueries({ queryKey: [...accountKey, profile.id, 'events'] });
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (book.isPending) return;
    const result = customerRsvp.safeParse({ ...fields, guests: Number(fields.guests), locale });
    if (result.success) {
      setErrors({});
      book.mutate(result.data);
    } else
      setErrors(
        Object.fromEntries(
          result.error.issues.map((issue) => [issue.path[0], issue.path[0] + 'Invalid']),
        ),
      );
  }
  if (date < ymd(at)) return null;
  return (
    <section className="event-rsvp" aria-labelledby="event-rsvp-title">
      <h2 className="h-section" id="event-rsvp-title">
        {t('title')}
      </h2>
      {seats.isPending && <Skeleton count={4} />}
      {seats.isError && <Retry message={t('seatsError')} run={() => void seats.refetch()} />}
      {seats.data && !seats.data.open && (
        <p>
          {t('closed')}{' '}
          <a className="link-under" href={routes.paths.events}>
            {t('browse')}
          </a>
        </p>
      )}
      {book.isSuccess && (
        <div>
          <Toast>
            {t(book.data.status === 'confirmed' ? 'booked' : 'waitlisted', {
              count: book.data.guests,
            })}
          </Toast>
          <p>{t('confirmationEmail')}</p>
          <div className="event-actions">
            {book.data.status === 'confirmed' && (
              <a className="link-under" href={calendarHref(slug, locale)}>
                {t('calendar')}
              </a>
            )}
            {profile && (
              <a className="link-under" href={routes.paths.accountEvents}>
                {t('yourBookings')}
              </a>
            )}
          </div>
        </div>
      )}
      {seats.data?.open && !book.isSuccess && (
        <>
          <p>
            {t(seats.data.remaining && !seats.data.waiting ? 'seats' : 'full', {
              count: seats.data.remaining,
            })}
          </p>
          <form noValidate onSubmit={submit} aria-busy={book.isPending}>
            <FormSummary errors={Object.values(errors).map((key) => t(key))} />
            <div className="event-signup-fields">
              {keys.map((field) => (
                <Field
                  key={field}
                  label={t(field)}
                  error={errors[field] ? t(errors[field]!) : undefined}
                >
                  {(props) => (
                    <input
                      {...props}
                      name={field}
                      value={fields[field]}
                      disabled={book.isPending}
                      required
                      type={field === 'email' ? 'email' : field === 'guests' ? 'number' : 'text'}
                      min={field === 'guests' ? 1 : undefined}
                      max={field === 'guests' ? 6 : undefined}
                      autoComplete={field === 'name' ? 'name' : field === 'email' ? 'email' : 'off'}
                      onBlur={() =>
                        setErrors((current) => ({
                          ...current,
                          [field]: customerRsvp.shape[field].safeParse(
                            field === 'guests' ? Number(fields.guests) : fields[field],
                          ).success
                            ? undefined
                            : field + 'Invalid',
                        }))
                      }
                      onChange={(event) => {
                        setInputs((current) => ({ ...current, [field]: event.target.value }));
                        setErrors((current) => ({ ...current, [field]: undefined }));
                      }}
                    />
                  )}
                </Field>
              ))}
            </div>
            {book.isError && !Object.values(errors).some(Boolean) && (
              <p role="alert">
                {t(
                  book.error instanceof WebError && book.error.status === 429
                    ? 'limited'
                    : 'saveError',
                )}
              </p>
            )}
            <button type="submit" className="btn" disabled={book.isPending}>
              {t(
                book.isPending
                  ? 'booking'
                  : Number(fields.guests) > seats.data.remaining || seats.data.waiting
                    ? 'joinWaitlist'
                    : 'reserve',
              )}
            </button>
          </form>
        </>
      )}
    </section>
  );
}
