import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Icon } from '@st/ui';
import { Field, FormSummary, Toast, WebError, validEmail, webRequest } from '../feedback.tsx';

export function NewsletterForm({
  footer = false,
  renew = false,
}: {
  footer?: boolean;
  renew?: boolean;
}) {
  const { t, i18n } = useTranslation('home');
  const [email, setEmail] = useState('');
  const [invalid, setInvalid] = useState(false);
  const subscription = useMutation({
    mutationFn: () =>
      webRequest('/newsletter', 'POST', {
        email: email.trim(),
        locale: i18n.language === 'es' ? 'es' : 'en',
      }),
    onSuccess: () => setEmail(''),
    onError: (error) => {
      if (error instanceof WebError && error.fields.email) setInvalid(true);
    },
  });
  function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (subscription.isPending) return;
    setInvalid(!validEmail(email));
    if (validEmail(email)) subscription.mutate();
  }

  return (
    <form className="news-form" onSubmit={subscribe} noValidate aria-busy={subscription.isPending}>
      <FormSummary errors={[invalid && t('newsletterInvalid')]} />
      <Field
        hideLabel
        label={t(footer ? 'newsletterEmail' : 'email')}
        error={invalid ? t('newsletterInvalid') : undefined}
      >
        {(props) => (
          <input
            {...props}
            name="email"
            type="email"
            required
            placeholder={t('yourEmail')}
            autoComplete="email"
            value={email}
            onBlur={() => setInvalid(!validEmail(email))}
            onChange={(event) => {
              setEmail(event.target.value);
              setInvalid(false);
              subscription.reset();
            }}
          />
        )}
      </Field>
      <button type="submit" className="link-arrow" disabled={subscription.isPending}>
        {renew
          ? t(subscription.isPending ? 'sendingLink' : 'newLink')
          : t(subscription.isPending ? 'subscribing' : 'subscribe')}{' '}
        <Icon name="arrowRight" size={16} />
      </button>
      <p className="micro">{t('unsubscribe')}</p>
      {subscription.isSuccess && (
        <Toast>
          {t('thanks')} {t('confirmMessage')}
        </Toast>
      )}
      {subscription.isError && !invalid && <p role="alert">{t('failed')}</p>}
    </form>
  );
}
