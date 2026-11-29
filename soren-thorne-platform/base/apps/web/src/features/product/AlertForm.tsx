import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Field, FormSummary, Toast, WebError, validEmail, webRequest } from '../feedback.tsx';

export function AlertForm({ slug, size }: { slug: string; size: string }) {
  const { t, i18n } = useTranslation('product');
  const [email, setEmail] = useState('');
  const [invalid, setInvalid] = useState(false);
  const alert = useMutation({
    mutationFn: () =>
      webRequest<{ alreadySubscribed?: boolean }>('/alerts', 'POST', {
        slug,
        size,
        email: email.trim(),
        locale: i18n.language === 'es' ? 'es' : 'en',
      }),
    onError: (error) => {
      if (error instanceof WebError && error.fields.email) setInvalid(true);
    },
  });
  const duplicate =
    alert.data?.alreadySubscribed ||
    (alert.error instanceof WebError && alert.error.code === 'ALERT_EXISTS');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (alert.isPending) return;
    setInvalid(!validEmail(email));
    if (validEmail(email)) alert.mutate();
  }

  return (
    <form className="alert" onSubmit={submit} noValidate aria-busy={alert.isPending}>
      <FormSummary errors={[invalid && t('emailInvalid')]} />
      {duplicate || alert.isSuccess ? (
        <Toast>{t(duplicate ? 'alertDuplicate' : 'alertSent')}</Toast>
      ) : (
        <>
          <p className="small">{t('alertIntro')}</p>
          <div className="alert-row">
            <Field label={t('yourEmail')} error={invalid ? t('emailInvalid') : undefined}>
              {(props) => (
                <input
                  {...props}
                  type="email"
                  name="email"
                  required
                  placeholder={t('yourEmail')}
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setInvalid(false);
                    alert.reset();
                  }}
                  onBlur={() => setInvalid(!validEmail(email))}
                />
              )}
            </Field>
            <button className="btn-outline" type="submit" disabled={alert.isPending}>
              {t(alert.isPending ? 'alertPending' : 'emailMe')}
            </button>
          </div>
          {alert.isError && !invalid && (
            <p className="small" role="alert">
              {t('alertFailed')}
            </p>
          )}
        </>
      )}
    </form>
  );
}
