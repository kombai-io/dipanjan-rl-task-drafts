import { useState, type FormEvent } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiPath, now } from '@st/shared/browser-clock';
import { localStamp } from '@st/shared/time';
import {
  emailToken,
  newsletterTopics,
  subscriberPreferences,
  type SubscriberPreferences,
} from '@st/shared/contracts/customer-notifications';
import {
  ConfirmDialog,
  FormSummary,
  Retry,
  Skeleton,
  Toast,
  WebError,
  webRequest,
} from '../feedback.tsx';
import { PublicPage } from '../public/page.tsx';
import { sessionKey } from '../account/session.ts';
import { accountKey } from '../account/api.ts';
import { NewsletterForm } from '../home/NewsletterForm.tsx';
import { routes } from '../../routes.ts';
import './email-actions.css';

function useEmailToken() {
  const { hash } = useLocation();
  const value = new URLSearchParams(hash.slice(1)).get('token') ?? '';
  return emailToken.safeParse(value).success ? value : undefined;
}

export function NewsletterEmailAction({ confirm = false }: { confirm?: boolean }) {
  const { t } = useTranslation('notifications');
  const token = useEmailToken();
  const [verified, setVerified] = useState(false);
  const verify = useMutation({
    mutationFn: () => webRequest<SubscriberPreferences>('/newsletter/confirm', 'POST', { token }),
    onSuccess: () => setVerified(true),
  });
  const invalid = !token || (verify.error instanceof WebError && verify.error.status === 404);
  return (
    <PublicPage title={t(confirm ? 'confirmTitle' : 'newsletterTitle')}>
      <article className="public-article wrap email-action">
        <h1 className="h-page">{t(confirm ? 'confirmTitle' : 'newsletterTitle')}</h1>
        {invalid ? (
          <>
            <p>{t('newsletterLinkError')}</p>
            <NewsletterForm footer renew />
          </>
        ) : confirm && !verified ? (
          <>
            <p>{t('confirmIntro')}</p>
            {verify.isError && <Retry message={t('confirmError')} run={() => verify.mutate()} />}
            <button
              className="btn"
              type="button"
              disabled={verify.isPending}
              onClick={() => verify.mutate()}
            >
              {t('confirmSignup')}
            </button>
          </>
        ) : (
          <>
            {verified && <Toast>{t('confirmed')}</Toast>}
            <NewsletterPreferences token={token} />
          </>
        )}
      </article>
    </PublicPage>
  );
}

function NewsletterPreferences({ token }: { token: string }) {
  const { t, i18n } = useTranslation('notifications');
  const cache = useQueryClient();
  const [form, setForm] = useState<SubscriberPreferences>();
  const [problem, setProblem] = useState(false);
  const [unsubscribe, showUnsubscribe] = useState(false);
  const key = ['web', 'newsletter-preferences', token, localStamp(now())];
  const prefs = useQuery({
    queryKey: key,
    retry: false,
    gcTime: 0,
    queryFn: () => webRequest<SubscriberPreferences>('/newsletter/preferences', 'POST', { token }),
  });
  const current = form ?? prefs.data;
  const save = useMutation({
    mutationFn: (data: SubscriberPreferences) =>
      webRequest<SubscriberPreferences>('/newsletter/preferences', 'PATCH', { ...data, token }),
    onMutate: async (next) => {
      await cache.cancelQueries({ queryKey: key, exact: true });
      const previous = cache.getQueryData<SubscriberPreferences>(key);
      cache.setQueryData(key, next);
      return previous;
    },
    onError: (error, _value, previous) => {
      if (previous) cache.setQueryData(key, previous);
      if (error instanceof WebError && (error.fields.topics || error.fields.locale))
        setProblem(true);
    },
    onSuccess: (saved) => {
      cache.setQueryData(key, saved);
      setForm(undefined);
      showUnsubscribe(false);
      void i18n.changeLanguage(saved.locale);
      void cache.invalidateQueries({ queryKey: accountKey });
    },
  });
  const invalid = prefs.error instanceof WebError && prefs.error.status === 404;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!current || save.isPending) return;
    const result = subscriberPreferences.safeParse(current);
    setProblem(!result.success);
    if (result.success) save.mutate(result.data);
  }
  if (prefs.isPending) return <Skeleton count={4} />;
  if (invalid)
    return (
      <>
        <p>{t('newsletterLinkError')}</p>
        <NewsletterForm footer renew />
      </>
    );
  if (!current) return <Retry message={t('loadError')} run={() => void prefs.refetch()} />;
  return (
    <>
      <p>{t(prefs.data?.subscribed ? 'subscriberActive' : 'subscriberInactive')}</p>
      <form
        noValidate
        onSubmit={submit}
        className="newsletter-preferences"
        aria-busy={save.isPending}
      >
        <FormSummary errors={[problem && t('preferencesInvalid')]} />
        <fieldset disabled={save.isPending}>
          <legend>{t('topics')}</legend>
          {newsletterTopics.map((topic) => (
            <label key={topic}>
              <input
                type="checkbox"
                checked={current.topics.includes(topic)}
                onChange={(event) => {
                  const topics = event.target.checked
                    ? [...current.topics, topic]
                    : current.topics.filter((item) => item !== topic);
                  setForm({ ...current, topics });
                  setProblem(false);
                }}
              />
              {t('topic.' + topic)}
            </label>
          ))}
          {problem && <p className="web-validation small">{t('preferencesInvalid')}</p>}
        </fieldset>
        <label className="newsletter-language">
          <span>{t('language')}</span>
          <select
            value={current.locale}
            disabled={save.isPending}
            onChange={(event) =>
              setForm({ ...current, locale: event.target.value === 'es' ? 'es' : 'en' })
            }
          >
            <option value="en">{t('english')}</option>
            <option value="es">{t('spanish')}</option>
          </select>
        </label>
        {!unsubscribe && save.isError && <p role="alert">{t('saveError')}</p>}
        <div className="account-actions">
          <button className="btn" type="submit" disabled={save.isPending}>
            {t('savePreferences')}
          </button>
          {current.subscribed ? (
            <button
              className="btn-outline"
              type="button"
              disabled={save.isPending}
              onClick={() => {
                save.reset();
                showUnsubscribe(true);
              }}
            >
              {t('unsubscribe')}
            </button>
          ) : (
            <button
              className="btn-outline"
              type="button"
              disabled={save.isPending}
              onClick={() => save.mutate({ ...current, subscribed: true })}
            >
              {t('resubscribe')}
            </button>
          )}
        </div>
      </form>
      {save.isSuccess && <Toast>{t('saved')}</Toast>}
      <ConfirmDialog
        title={t('unsubscribeTitle')}
        open={unsubscribe}
        close={() => showUnsubscribe(false)}
        pending={save.isPending}
        cancelLabel={t('back')}
        confirmLabel={t('unsubscribe')}
        onConfirm={() => save.mutate({ ...current, subscribed: false })}
      >
        <p>{t('unsubscribeNote')}</p>
        {save.isError && <p role="alert">{t('saveError')}</p>}
      </ConfirmDialog>
    </>
  );
}

export function ConfirmAccountDeletion() {
  const token = useEmailToken();
  const { t } = useTranslation('notifications');
  const cache = useQueryClient();
  const [confirm, show] = useState(false);
  const remove = useMutation({
    mutationFn: () => webRequest('/account/delete/confirm', 'POST', { token }),
    onSuccess: () => {
      show(false);
      cache.removeQueries({ queryKey: accountKey });
      void cache.invalidateQueries({ queryKey: sessionKey });
    },
  });
  const invalid = !token || (remove.error instanceof WebError && remove.error.status === 404);
  return (
    <PublicPage title={t('deleteHeading')}>
      <article className="public-article wrap email-action">
        <h1 className="h-page">{t('deleteHeading')}</h1>
        {invalid ? (
          <p>
            {t('deleteLinkError')}{' '}
            <Link className="link-under" to={routes.paths.notifications}>
              {t('title')}
            </Link>
          </p>
        ) : remove.isSuccess ? (
          <>
            <Toast>{t('deleted')}</Toast>
            <Link className="link-under" to={routes.paths.home}>
              {t('home')}
            </Link>
          </>
        ) : (
          <>
            <p>{t('confirmDeleteIntro')}</p>
            <button className="btn-outline" type="button" onClick={() => show(true)}>
              {t('reviewDeletion')}
            </button>
          </>
        )}
        <ConfirmDialog
          title={t('confirmDeleteTitle')}
          open={confirm && !invalid}
          close={() => show(false)}
          pending={remove.isPending}
          cancelLabel={t('keepAccount')}
          confirmLabel={t('deleteHeading')}
          onConfirm={() => remove.mutate()}
        >
          <p>{t('confirmDeleteIntro')}</p>
          {remove.isError && <p role="alert">{t('deleteError')}</p>}
        </ConfirmDialog>
      </article>
    </PublicPage>
  );
}
