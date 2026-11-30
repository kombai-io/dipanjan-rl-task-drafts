import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { FormRow, OldCard } from '@st/legacy-ui';
import {
  accountProfile,
  updateAccountProfile,
  type AccountProfile,
} from '@st/shared/contracts/account';
import { shopOn } from '../../shop/index.ts';
import { Field, FormSummary, Toast, WebError } from '../feedback.tsx';
import { accountBody, accountKey, accountRequest, useAccountProfile } from './api.ts';
import { accountHome } from './presentation.ts';
import { AccountLoading } from './Reservations.tsx';
import { sessionKey } from './session.ts';

type Draft = {
  name: string;
  phone: string;
  locale: 'en' | 'es';
  sizes: string;
  newsletter: boolean;
};
type FieldName = keyof Draft;
type Errors = Partial<Record<FieldName, string>>;

const draftFrom = (profile: AccountProfile): Draft => ({
  name: profile.name,
  phone: profile.phone,
  locale: profile.locale,
  sizes: profile.savedSizes.join(', '),
  newsletter: profile.newsletter,
});

function validate(draft: Draft) {
  const savedSizes = [
    ...new Set(
      draft.sizes
        .split(',')
        .map((size) => size.trim())
        .filter(Boolean),
    ),
  ];
  const parsed = updateAccountProfile.safeParse({ ...draft, savedSizes });
  const errors: Errors = {};
  if (!parsed.success)
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] === 'savedSizes' ? 'sizes' : (issue.path[0] as FieldName);
      errors[key] = key + 'Invalid';
    }
  return { parsed, errors };
}

function ProfileForm({ profile }: { profile: AccountProfile }) {
  const { t, i18n } = useTranslation('account');
  const cache = useQueryClient();
  const [draft, setDraft] = useState(() => draftFrom(profile));
  const [errors, setErrors] = useState<Errors>({});
  const prefix = [...accountKey, profile.id, 'profile'];
  const save = useMutation({
    mutationFn: async (value: unknown) =>
      accountProfile.parse(await accountRequest('/account/profile', accountBody('PATCH', value))),
    onMutate: async (value) => {
      await cache.cancelQueries({ queryKey: prefix });
      const old = cache.getQueriesData<AccountProfile>({ queryKey: prefix });
      cache.setQueriesData<AccountProfile>(
        { queryKey: prefix },
        (current) => current && { ...current, ...updateAccountProfile.parse(value) },
      );
      return old;
    },
    onError: (error, _variables, old) => {
      old?.forEach(([key, value]) => cache.setQueryData(key, value));
      if (error instanceof WebError) {
        const fields: Errors = {};
        for (const key of ['name', 'phone', 'locale', 'newsletter'] as const)
          if (error.fields[key]) fields[key] = key + 'Invalid';
        if (Object.keys(error.fields).some((key) => key.startsWith('savedSizes')))
          fields.sizes = 'sizesInvalid';
        setErrors(fields);
      }
    },
    onSuccess: async (current) => {
      cache.setQueriesData({ queryKey: prefix }, current);
      setDraft(draftFrom(current));
      await cache.invalidateQueries({ queryKey: sessionKey });
      await i18n.changeLanguage(current.locale);
    },
  });
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.isPending) return;
    const result = validate(draft);
    setErrors(result.errors);
    if (result.parsed.success) save.mutate(result.parsed.data);
  }
  function update<K extends FieldName>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    if (save.isError || save.isSuccess) save.reset();
  }
  function blur(key: FieldName) {
    setErrors((current) => ({ ...current, [key]: validate(draft).errors[key] }));
  }
  const message = (key: FieldName) => (errors[key] ? t(errors[key]!) : undefined);
  return (
    <form className="account-profile" onSubmit={submit} noValidate aria-busy={save.isPending}>
      <FormSummary errors={Object.values(errors).map((key) => key && t(key))} />
      <fieldset disabled={save.isPending}>
        <Field label={t('name')} error={message('name')}>
          {(props) => (
            <input
              {...props}
              name="name"
              autoComplete="name"
              value={draft.name}
              required
              maxLength={100}
              onBlur={() => blur('name')}
              onChange={(event) => update('name', event.target.value)}
            />
          )}
        </Field>
        <FormRow label={t('email')}>
          {(id) => <input id={id} value={profile.email} readOnly />}
        </FormRow>
        <Field label={t('mobile')} error={message('phone')}>
          {(props) => (
            <input
              {...props}
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              value={draft.phone}
              onBlur={() => blur('phone')}
              onChange={(event) => update('phone', event.target.value)}
            />
          )}
        </Field>
        <Field label={t('savedSizes')} error={message('sizes')}>
          {(props) => (
            <div>
              <input
                {...props}
                name="sizes"
                value={draft.sizes}
                onBlur={() => blur('sizes')}
                onChange={(event) => update('sizes', event.target.value)}
                aria-describedby={[props['aria-describedby'], 'account-sizes-hint']
                  .filter(Boolean)
                  .join(' ')}
              />
              <p className="small muted" id="account-sizes-hint">
                {t('sizesHint')}
              </p>
            </div>
          )}
        </Field>
        <Field label={t('language')} error={message('locale')}>
          {(props) => (
            <select
              {...props}
              name="locale"
              value={draft.locale}
              onBlur={() => blur('locale')}
              onChange={(event) => update('locale', event.target.value === 'es' ? 'es' : 'en')}
            >
              <option value="en">{t('english')}</option>
              <option value="es">{t('spanish')}</option>
            </select>
          )}
        </Field>
        <Field label={t('newsletter')} error={message('newsletter')}>
          {(props) => (
            <input
              {...props}
              type="checkbox"
              name="newsletter"
              checked={draft.newsletter}
              onBlur={() => blur('newsletter')}
              onChange={(event) => update('newsletter', event.target.checked)}
            />
          )}
        </Field>
      </fieldset>
      <p className="account-home-shop">{t('yourShop', { shop: shopOn(accountHome).name })}</p>
      <div className="account-actions">
        <button type="submit" className="btn" disabled={save.isPending}>
          {t('saveProfile')}
        </button>
        {save.isSuccess && <Toast>{t('profileSaved')}</Toast>}
        {save.isError && !Object.values(errors).some(Boolean) && (
          <p role="alert">{t('profileError')}</p>
        )}
      </div>
    </form>
  );
}

export function Profile({ id }: { id: string }) {
  const { t } = useTranslation('account');
  const profile = useAccountProfile(id);
  return (
    <OldCard title={t('profile')}>
      {profile.data ? (
        <ProfileForm key={id} profile={profile.data} />
      ) : (
        <AccountLoading error={profile.isError} retry={() => void profile.refetch()} />
      )}
    </OldCard>
  );
}
