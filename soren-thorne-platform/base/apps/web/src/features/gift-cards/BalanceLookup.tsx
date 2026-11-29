import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Price } from '@st/ui';
import { giftCardLookup, type GiftCardBalance } from '@st/shared/contracts/customer-retail';
import { SHOP_ZONE } from '@st/shared/time';
import { Field, FormSummary, Skeleton, WebError, webRequest } from '../feedback.tsx';
import { useCustomerFormats } from '../../i18n/format.ts';
import { stores } from '../../shop/index.ts';

type Form = { number: string; pin: string };
type Field = keyof Form;
const fields = ['number', 'pin'] as const;

export function BalanceLookup() {
  const { t, i18n } = useTranslation('giftCards');
  const { locale } = useCustomerFormats();
  const [form, setForm] = useState<Form>({ number: '', pin: '' });
  const [errors, setErrors] = useState<Partial<Form>>({});
  const balance = useMutation({
    mutationFn: (data: Form) => webRequest<GiftCardBalance>('/gift-cards/balance', 'POST', data),
    onSuccess: () => setForm((current) => ({ ...current, pin: '' })),
    onError: (error) => {
      if (error instanceof WebError)
        setErrors(
          Object.fromEntries(
            fields
              .filter((field) => error.fields[field])
              .map((field) => [field, field + 'Invalid']),
          ),
        );
    },
  });
  const problem = balance.error instanceof WebError ? balance.error : undefined;
  const date = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'medium', timeZone: SHOP_ZONE });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (balance.isPending) return;
    const result = giftCardLookup.safeParse(form);
    if (result.success) {
      setErrors({});
      balance.mutate(result.data);
    } else
      setErrors(
        Object.fromEntries(
          result.error.issues.map((issue) => [issue.path[0], issue.path[0] + 'Invalid']),
        ),
      );
  }
  const missing = problem?.status === 404;
  const limited = problem?.status === 429;
  return (
    <section className="gc-balance wrap" aria-labelledby="gc-balance-heading">
      <h2 className="h-section" id="gc-balance-heading">
        {t('balanceTitle')}
      </h2>
      <p>{t('balanceIntro')}</p>
      <form noValidate onSubmit={submit} aria-busy={balance.isPending}>
        <FormSummary errors={Object.values(errors).map((value) => t(value))} />
        <div className="gc-balance-fields">
          {fields.map((field) => (
            <Field
              label={t(field)}
              error={errors[field] ? t(errors[field]!) : undefined}
              key={field}
            >
              {(props) => (
                <input
                  {...props}
                  name={field}
                  required
                  autoComplete="off"
                  inputMode={field === 'pin' ? 'numeric' : undefined}
                  type={field === 'pin' ? 'password' : 'text'}
                  value={form[field]}
                  maxLength={field === 'pin' ? 4 : 13}
                  disabled={balance.isPending}
                  onBlur={() =>
                    setErrors((current) => ({
                      ...current,
                      [field]: giftCardLookup.shape[field].safeParse(form[field]).success
                        ? undefined
                        : field + 'Invalid',
                    }))
                  }
                  onChange={(event) => {
                    setForm((current) => ({ ...current, [field]: event.target.value }));
                    setErrors((current) => ({ ...current, [field]: undefined }));
                    if (balance.isError || balance.isSuccess) balance.reset();
                  }}
                />
              )}
            </Field>
          ))}
          <button type="submit" className="btn" disabled={balance.isPending}>
            {t('checkBalance')}
          </button>
        </div>
        {balance.isError && !Object.values(errors).some(Boolean) && (
          <p role="alert">
            {t(limited ? 'balanceLimited' : missing ? 'balanceMissing' : 'balanceError')}
          </p>
        )}
      </form>
      {balance.isPending && <Skeleton count={3} />}
      {balance.data && (
        <div className="gc-balance-result">
          <h3 className="h-section" role="status">
            {t('credit', { ending: balance.data.ending })}{' '}
            <Price locale={locale} amount={balance.data.balanceCents / 100} />
          </h3>
          {balance.data.status === 'void' && <p>{t('cardVoid')}</p>}
          <h4 className="micro">{t('recentUse')}</h4>
          {balance.data.history.length ? (
            <ul>
              {balance.data.history.map((entry) => (
                <li key={entry.id}>
                  <div>
                    {t('history.' + entry.kind)}
                    <p className="small muted">
                      <time dateTime={entry.at}>{date.format(new Date(entry.at))}</time> ·{' '}
                      {stores.find((shop) => shop.id === entry.shopId)?.name ?? entry.shopId}
                    </p>
                  </div>
                  <Price locale={locale} amount={entry.amountCents / 100} />
                </li>
              ))}
            </ul>
          ) : (
            <p>
              {t('noHistory')}{' '}
              <a className="link-under" href="/shops">
                {t('whereToUse')}
              </a>
            </p>
          )}
        </div>
      )}
    </section>
  );
}
