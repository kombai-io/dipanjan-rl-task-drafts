import { useId, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { InfoBox, OldCard, StoreBanner } from '@st/legacy-ui';
import {
  collectionOption,
  stillHeld,
  type CollectionOption,
  type ReservationChange,
  type ReservationChangeView,
} from '@st/shared/contracts/customer-reservation';
import { SHOP_ZONE } from '@st/shared/time';
import { validateEdit, type InputStatus } from './change-form.ts';
import { accountKey, useAccountData } from './api.ts';
import {
  ConfirmDialog,
  FormSummary,
  Retry,
  Skeleton,
  Toast,
  WebError,
  webRequest,
} from '../feedback.tsx';
import { useCatalog } from '../catalog/query.ts';
import { useCustomerFormats } from '../../i18n/format.ts';
import { routes } from '../../routes.ts';
import { shopOn } from '../../shop/index.ts';
import { options } from '../../shop/cart.ts';

export function ChangeReservation({ id, reference }: { id: string; reference: string }) {
  const { t } = useTranslation(['account', 'reservationChange']);
  const path = 'reservations/' + encodeURIComponent(reference) + '/change';
  const detail = useAccountData<ReservationChangeView>(id, path);
  return (
    <>
      <Link className="link-under" to={routes.url('reservation', { ref: reference })}>
        {t('reservationChange:back')}
      </Link>
      <OldCard title={t('reservationChange:title', { reference })}>
        {detail.isPending && <Skeleton count={5} />}
        {detail.isError &&
          (detail.error instanceof WebError && detail.error.status === 404 ? (
            <>
              <p>{t('noReservation')}</p>
              <Link className="link-under" to={routes.paths.reservations}>
                {t('backReservations')}
              </Link>
            </>
          ) : (
            <Retry message={t('loadError')} run={() => void detail.refetch()} />
          ))}
        {detail.data && (
          <ChangeForm
            key={reference}
            id={id}
            path={path}
            view={detail.data}
            retry={() => void detail.refetch()}
          />
        )}
      </OldCard>
    </>
  );
}

function ChangeForm({
  id,
  path,
  view,
  retry,
}: {
  id: string;
  path: string;
  view: ReservationChangeView;
  retry(): void;
}) {
  const { t, i18n } = useTranslation(['reservationChange', 'cart', 'account']);
  const format = useCustomerFormats();
  const cache = useQueryClient();
  const prefix = [...accountKey, id, path];
  const catalog = useCatalog();
  const home = shopOn('red-hook');
  const { reservation, eligibility } = view;
  const lineLabelId = useId();
  const choiceLabelId = useId();
  const [when, setWhen] = useState<CollectionOption>();
  const [selected, setSelected] = useState<string[]>([]);
  const [validation, setValidation] = useState<InputStatus>({});
  const [confirm, setConfirm] = useState<ReservationChange>();
  const [notice, setNotice] = useState<ReservationChange['action']>();
  const live = reservation.items.filter(stillHeld);
  const choice =
    when ?? (collectionOption.safeParse(reservation.when).success ? reservation.when : '');
  const date = (value: string) =>
    new Intl.DateTimeFormat(i18n.language, {
      timeZone: SHOP_ZONE,
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(value));
  const proposed = view.choices.find((option) => option.when === choice);
  const save = useMutation({
    mutationFn: (input: ReservationChange) =>
      webRequest<ReservationChangeView>('/account/' + path, 'POST', input),
    onMutate: async (input) => {
      await cache.cancelQueries({ queryKey: prefix });
      const previous = cache.getQueriesData<ReservationChangeView>({ queryKey: prefix });
      cache.setQueriesData<ReservationChangeView>(
        { queryKey: prefix },
        (value) =>
          value && {
            ...value,
            collectBy:
              input.action === 'when'
                ? (value.choices.find((option) => option.when === input.when)?.collectBy ??
                  value.collectBy)
                : value.collectBy,
            reservation:
              input.action === 'when'
                ? { ...value.reservation, when: input.when }
                : {
                    ...value.reservation,
                    items: value.reservation.items.map((line) =>
                      input.lineIds.includes(line.id)
                        ? { ...line, cancelledAt: value.collectBy }
                        : line,
                    ),
                  },
          },
      );
      return previous;
    },
    onError: (error, _input, previous) => {
      previous?.forEach(([key, value]) => cache.setQueryData(key, value));
      if (error instanceof WebError && (error.fields.lineIds || error.fields.when)) {
        setValidation({
          lineIds: error.fields.lineIds ? 'selectLines' : undefined,
          when: error.fields.when ? 'selectWhen' : undefined,
        });
        setConfirm(undefined);
      }
    },
    onSuccess: (current, input) => {
      cache.setQueriesData({ queryKey: prefix }, current);
      cache.setQueriesData(
        { queryKey: [...accountKey, id, 'reservations/' + encodeURIComponent(reservation.ref)] },
        current.reservation,
      );
      void cache.invalidateQueries({ queryKey: [...accountKey, id, 'reservations'] });
      void cache.invalidateQueries({ queryKey: ['web', 'stock'] });
      void cache.invalidateQueries({ queryKey: ['reservation'] });
      setConfirm(undefined);
      setWhen(undefined);
      setSelected([]);
      setValidation({});
      setNotice(input.action);
    },
  });

  function openConfirmation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (save.isPending || eligibility !== 'open') return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const action = submitter?.value === 'remove' ? 'remove' : 'when';
    const result = validateEdit(action, when, reservation.when, selected, live.length);
    if (!result.ok) {
      setValidation(result.errors);
      return;
    }
    save.reset();
    setNotice(undefined);
    setValidation({});
    setConfirm(result.value);
  }

  return (
    <>
      <StoreBanner
        name={t('collectAt', { shop: home.name })}
        address={home.street + ', ' + home.city}
      />
      <InfoBox>
        <p>{t('account:collectBy', { date: date(view.collectBy) })}</p>
      </InfoBox>
      {eligibility !== 'open' && <p>{t(eligibility)}</p>}
      {catalog.isPending && <Skeleton count={2} />}
      {catalog.isError && (
        <Retry message={t('account:catalogFailed')} run={() => void catalog.refetch()} />
      )}
      <form
        onSubmit={openConfirmation}
        noValidate
        className="reservation-change"
        aria-busy={save.isPending}
      >
        <FormSummary
          errors={[
            validation.when && t(validation.when),
            validation.lineIds && t(validation.lineIds),
          ]}
        />
        <fieldset
          disabled={eligibility !== 'open' || save.isPending}
          aria-describedby={validation.when && choiceLabelId}
        >
          <legend>{t('changeWhen')}</legend>
          {options.map((option) => (
            <label key={option.value}>
              <input
                type="radio"
                name="when"
                checked={choice === option.value}
                value={option.value}
                onChange={() => {
                  setWhen(option.value);
                  setValidation((current) => ({ ...current, when: undefined }));
                }}
                onBlur={() => {
                  if (when === reservation.when)
                    setValidation((current) => ({ ...current, when: 'sameWhen' }));
                }}
              />
              <span>
                {t('cart:' + option.label)} <small>{t('cart:' + option.detail)}</small>
              </span>
            </label>
          ))}
          {validation.when && (
            <p className="web-validation small" id={choiceLabelId}>
              {t(validation.when)}
            </p>
          )}
          <p aria-live="polite">
            {t('newCollectBy', {
              date: date(
                proposed && when && when !== reservation.when ? proposed.collectBy : view.collectBy,
              ),
            })}
          </p>
          <button className="btn-outline" type="submit" value="when">
            {t('reviewWhen')}
          </button>
        </fieldset>
        <fieldset
          disabled={eligibility !== 'open' || save.isPending}
          aria-describedby={validation.lineIds && lineLabelId}
        >
          <legend>{t('removePieces')}</legend>
          {reservation.items.map((line) => {
            const piece = catalog.data?.find((item) => item.slug === line.slug);
            const label = piece?.name ?? line.slug;
            return (
              <label key={line.id}>
                <input
                  name="lineIds"
                  type="checkbox"
                  value={line.id}
                  disabled={!stillHeld(line)}
                  checked={selected.includes(line.id)}
                  onChange={(event) => {
                    const next = event.target.checked
                      ? [...selected, line.id]
                      : selected.filter((value) => value !== line.id);
                    setSelected(next);
                    setValidation((current) => ({ ...current, lineIds: undefined }));
                  }}
                  onBlur={() => {
                    if (selected.length >= live.length && live.length > 0)
                      setValidation((current) => ({ ...current, lineIds: 'keepOne' }));
                  }}
                />
                <span>
                  {label}{' '}
                  <small>
                    {t('account:lineDetail', {
                      size: format.sizeDescription(line.size),
                      count: line.qty,
                    })}
                  </small>
                  {!stillHeld(line) && <small>{t('lineClosed')}</small>}
                </span>
              </label>
            );
          })}
          {validation.lineIds && (
            <p className="web-validation small" id={lineLabelId}>
              {t(validation.lineIds)}
            </p>
          )}
          <button className="btn-outline" type="submit" value="remove" disabled={live.length < 2}>
            {t('reviewRemoval')}
          </button>
          {live.length < 2 && eligibility === 'open' && <p>{t('keepOne')}</p>}
        </fieldset>
      </form>
      {notice && <Toast>{t(notice === 'when' ? 'whenSaved' : 'linesRemoved')}</Toast>}
      <ConfirmDialog
        open={Boolean(confirm)}
        title={t(confirm?.action === 'remove' ? 'confirmRemoval' : 'confirmWhen')}
        close={() => setConfirm(undefined)}
        pending={save.isPending}
        cancelLabel={t('backToForm')}
        confirmLabel={t('confirm')}
        onConfirm={() => {
          if (confirm) save.mutate(confirm);
        }}
      >
        <p>{t(confirm?.action === 'remove' ? 'removeNote' : 'whenNote')}</p>
        {save.isError && (
          <Retry
            message={t(
              save.error instanceof WebError && save.error.status === 409 ? 'changed' : 'saveError',
            )}
            run={() => {
              if (save.error instanceof WebError && save.error.status === 409) {
                setConfirm(undefined);
                retry();
              } else if (confirm) save.mutate(confirm);
            }}
          />
        )}
      </ConfirmDialog>
    </>
  );
}
