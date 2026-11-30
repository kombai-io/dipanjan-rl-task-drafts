import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiPath, now } from '@st/shared/browser-clock';
import { fitPreference, type BrandFit, type FitLabel } from '@st/shared/contracts/customer-fit';
import { OldCard, LegacyDataList } from '@st/legacy-ui';
import {
  Field,
  FormSummary,
  Dialog,
  ConfirmDialog,
  Retry,
  Skeleton,
  Toast,
  WebError,
  webRequest,
} from '../feedback.tsx';
import { accountKey, accountRequest, type AccountPage } from './api.ts';
import { ListControls, ListEmpty, ListPagination, useListParameters } from './ListControls.tsx';
import { useCustomerFormats } from '../../i18n/format.ts';
import { bySize } from '../catalog/listing.ts';

type FitPage = AccountPage<BrandFit> & { labels: FitLabel[] };
type Draft = { brand: string; size: string; note: string };
const blank = { brand: '', size: '', note: '' };
type Save = { draft: Draft; remove?: boolean };

export function FitProfile({ id }: { id: string }) {
  const { t } = useTranslation(['fit', 'account']);
  const { sizeLabel } = useCustomerFormats();
  const params = useListParameters(['size'], { sort: 'brand', direction: 'asc' });
  const at = now();
  const route = '/account/sizes?' + params.params.toString();
  const prefix = [...accountKey, id, 'sizes'];
  const key = [...prefix, apiPath('/api/web' + route, at)];
  const cache = useQueryClient();
  const [draft, setDraft] = useState<Draft>();
  const [errors, setErrors] = useState<Partial<Draft>>({});
  const [remove, setRemove] = useState<Draft>();
  const form = draft ?? blank;
  const data = useQuery({
    queryKey: key,
    retry: false,
    queryFn: ({ signal }) => accountRequest<FitPage>(route, { signal }, at),
  });
  const options = data.data?.labels ?? [];
  const sizes = options.find((label) => label.id === form.brand)?.sizes ?? [];
  const possibleSizes = [...new Set(options.flatMap((label) => label.sizes))].sort(bySize);

  const save = useMutation({
    mutationFn: (action: Save) =>
      webRequest<BrandFit | null>(
        '/account/sizes/' + encodeURIComponent(action.draft.brand),
        action.remove ? 'DELETE' : 'PUT',
        action.remove ? undefined : { size: action.draft.size, note: action.draft.note },
      ),
    onMutate: async (action) => {
      await cache.cancelQueries({ queryKey: key, exact: true });
      const previous = cache.getQueryData<FitPage>(key);
      cache.setQueryData<FitPage>(key, (current) => {
        if (!current) return current;
        const found = current.rows.find((row) => row.brand === action.draft.brand);
        if (!found) return current;
        return {
          ...current,
          rows: action.remove
            ? current.rows.filter((row) => row !== found)
            : current.rows.map((row) =>
                row === found ? { ...row, size: action.draft.size, note: action.draft.note } : row,
              ),
        };
      });
      return previous;
    },
    onError: (error, _value, previous) => {
      if (previous) cache.setQueryData(key, previous);
      if (error instanceof WebError)
        setErrors(
          Object.fromEntries(
            ['brand', 'size', 'note']
              .filter((field) => error.fields[field])
              .map((field) => [field, field + 'Invalid']),
          ),
        );
    },
    onSuccess: (_value, action) => {
      setDraft(undefined);
      setRemove(undefined);
      setErrors({});
      void cache.invalidateQueries({ queryKey: prefix });
      void cache.invalidateQueries({
        queryKey: [...accountKey, id, 'sizes/' + encodeURIComponent(action.draft.brand)],
      });
    },
  });

  function blur(field: keyof Draft) {
    const validation = fitPreference.safeParse({ size: form.size, note: form.note });
    const issue =
      field === 'brand'
        ? !form.brand
        : !validation.success && validation.error.issues.some((item) => item.path[0] === field);
    setErrors((current) => ({ ...current, [field]: issue ? field + 'Invalid' : undefined }));
  }
  function edit(values: Draft) {
    save.reset();
    setErrors({});
    setDraft(values);
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.isPending) return;
    const result = fitPreference.safeParse({ size: form.size, note: form.note });
    const next: Partial<Draft> = {};
    if (!form.brand) next.brand = 'brandInvalid';
    if (!result.success)
      for (const issue of result.error.issues)
        next[issue.path[0] as keyof Draft] = issue.path[0] + 'Invalid';
    setErrors(next);
    if (form.brand && result.success) save.mutate({ draft: { ...form, ...result.data } });
  }

  return (
    <>
      <OldCard title={t('title')}>
        <p>{t('intro')}</p>
        <ListControls state={params} sort={['brand', 'size', 'date']} data={data.data}>
          <label>
            <span className="micro">{t('account:column.size')}</span>
            <select
              value={params.params.get('size') ?? ''}
              onChange={(event) => params.update('size', event.target.value)}
            >
              <option value="">{t('allSizes')}</option>
              {possibleSizes.map((size) => (
                <option key={size} value={size}>
                  {sizeLabel(size)}
                </option>
              ))}
            </select>
          </label>
        </ListControls>
        {data.isPending && <Skeleton />}
        {data.isError && <Retry message={t('loadError')} run={() => void data.refetch()} />}
        {data.data && (
          <>
            <LegacyDataList
              label={t('title')}
              entries={data.data.rows.map((row) => ({
                key: row.brand,
                main: <strong>{row.name}</strong>,
                secondary: row.note,
                end: sizeLabel(row.size),
                actions: (
                  <>
                    <button className="link-under" type="button" onClick={() => edit(row)}>
                      {t('edit')}
                    </button>
                    <button
                      className="link-under"
                      type="button"
                      onClick={() => {
                        save.reset();
                        setRemove(row);
                      }}
                    >
                      {t('remove')}
                    </button>
                  </>
                ),
              }))}
            />
            <ListEmpty data={data.data} state={params} message={t('empty')}>
              <button className="btn-outline" type="button" onClick={() => edit(blank)}>
                {t('add')}
              </button>
            </ListEmpty>
            {data.data.total > 0 && (
              <>
                <ListPagination data={data.data} state={params} />
                <button className="btn-outline" type="button" onClick={() => edit(blank)}>
                  {t('add')}
                </button>
              </>
            )}
          </>
        )}
        {save.isSuccess && <Toast>{t(save.variables.remove ? 'removed' : 'saved')}</Toast>}
      </OldCard>
      <Dialog
        title={t('saveTitle')}
        open={Boolean(draft)}
        close={() => {
          if (!save.isPending) setDraft(undefined);
        }}
      >
        <form noValidate onSubmit={submit} className="fit-form">
          <FormSummary errors={Object.values(errors).map((value) => t(value))} />
          <fieldset disabled={save.isPending}>
            <legend className="sr">{t('saveTitle')}</legend>
            <Field label={t('brand')} error={errors.brand && t(errors.brand)}>
              {(props) => (
                <select
                  {...props}
                  value={form.brand}
                  onBlur={() => blur('brand')}
                  onChange={(event) => edit({ ...form, brand: event.target.value, size: '' })}
                >
                  <option value="">{t('chooseBrand')}</option>
                  {options.map((label) => (
                    <option key={label.id} value={label.id}>
                      {label.name}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label={t('size')} error={errors.size && t(errors.size)}>
              {(props) => (
                <select
                  {...props}
                  value={form.size}
                  onBlur={() => blur('size')}
                  onChange={(event) => edit({ ...form, size: event.target.value })}
                >
                  <option value="">{t('chooseSize')}</option>
                  {sizes.map((size) => (
                    <option key={size} value={size}>
                      {sizeLabel(size)}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field label={t('note')} error={errors.note && t(errors.note)}>
              {(props) => (
                <textarea
                  {...props}
                  rows={3}
                  maxLength={300}
                  value={form.note}
                  onBlur={() => blur('note')}
                  onChange={(event) => edit({ ...form, note: event.target.value })}
                />
              )}
            </Field>
            {save.isError && !Object.values(errors).some(Boolean) && (
              <p role="alert">{t('saveError')}</p>
            )}
            <button className="btn" type="submit" disabled={save.isPending}>
              {t('save')}
            </button>
          </fieldset>
        </form>
      </Dialog>
      <ConfirmDialog
        title={t('confirmRemove')}
        open={Boolean(remove)}
        close={() => setRemove(undefined)}
        pending={save.isPending}
        cancelLabel={t('keep')}
        confirmLabel={t('remove')}
        onConfirm={() => {
          if (remove) save.mutate({ draft: remove, remove: true });
        }}
      >
        <p>{t('removeNote')}</p>
        {save.isError && <p role="alert">{t('saveError')}</p>}
      </ConfirmDialog>
    </>
  );
}
