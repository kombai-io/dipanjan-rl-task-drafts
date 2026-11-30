import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { LegacyDateRow, LegacyTabs, OldCard } from '@st/legacy-ui';
import { apiPath, now } from '@st/shared/browser-clock';
import { localStamp } from '@st/shared/time';
import {
  notificationKinds,
  type DataExport,
  type NotificationPreferences,
} from '@st/shared/contracts/customer-notifications';
import { accountKey, accountRequest, useAccountData } from './api.ts';
import { accountDate } from './presentation.ts';
import { ConfirmDialog, Retry, Skeleton, Toast, WebError, webRequest } from '../feedback.tsx';

export function DigestToggle({ id }: { id: string }) {
  return <PreferenceEditor id={id} digestOnly />;
}

function PreferenceEditor({ id, digestOnly = false }: { id: string; digestOnly?: boolean }) {
  const { t } = useTranslation('notifications');
  const preferences = useAccountData<NotificationPreferences>(id, 'notifications');
  const cache = useQueryClient();
  const [changed, setChanged] = useState<keyof NotificationPreferences>();
  const prefix = [...accountKey, id, 'notifications'];
  const save = useMutation({
    mutationFn: ({ kind, value }: { kind: keyof NotificationPreferences; value: boolean }) =>
      webRequest<NotificationPreferences>('/account/notifications', 'PATCH', { [kind]: value }),
    onMutate: async ({ kind, value }) => {
      await cache.cancelQueries({ queryKey: prefix });
      const before = cache.getQueriesData<NotificationPreferences>({ queryKey: prefix });
      cache.setQueriesData<NotificationPreferences>(
        { queryKey: prefix },
        (current) => current && { ...current, [kind]: value },
      );
      setChanged(kind);
      return before;
    },
    onError: (_error, _vars, before) =>
      before?.forEach(([key, value]) => cache.setQueryData(key, value)),
    onSuccess: (result, { kind }) => {
      cache.setQueriesData({ queryKey: prefix }, result);
      if (kind === 'newsletter')
        void cache.invalidateQueries({ queryKey: [...accountKey, id, 'profile'] });
    },
  });
  return (
    <OldCard title={t(digestOnly ? 'digestHeading' : 'preferences')}>
      {preferences.isPending && <Skeleton count={digestOnly ? 1 : 4} />}
      {preferences.isError && (
        <Retry message={t('loadError')} run={() => void preferences.refetch()} />
      )}
      {preferences.data && (
        <fieldset className="notification-kinds" disabled={save.isPending}>
          <legend className="sr">{t(digestOnly ? 'digestHeading' : 'preferences')}</legend>
          {(digestOnly ? (['digest'] as const) : notificationKinds).map((kind) => (
            <div className="notification-kind" key={kind}>
              <label>
                <input
                  type="checkbox"
                  checked={preferences.data[kind]}
                  onChange={(event) => save.mutate({ kind, value: event.target.checked })}
                />
                <span>
                  <strong>{t('kind.' + kind)}</strong>
                  <small>{t('description.' + kind)}</small>
                </span>
              </label>
              {save.isError && changed === kind && (
                <Retry
                  message={t('saveError')}
                  run={() => {
                    if (save.variables) save.mutate(save.variables);
                  }}
                />
              )}
              {save.isSuccess && changed === kind && <Toast>{t('saved')}</Toast>}
            </div>
          ))}
        </fieldset>
      )}
    </OldCard>
  );
}

function ExportPanel({ id }: { id: string }) {
  const { t, i18n } = useTranslation('notifications');
  const cache = useQueryClient();
  const at = now();
  const key = [...accountKey, id, 'exports', localStamp(at)];
  const report = useQuery({
    queryKey: key,
    retry: false,
    queryFn: ({ signal }) => accountRequest<DataExport | null>('/account/exports', { signal }, at),
    refetchInterval: (query) => (query.state.data?.status === 'queued' ? 3000 : false),
  });
  const request = useMutation({
    mutationFn: () => webRequest<DataExport>('/account/exports', 'POST', {}),
    onSuccess: (value) => cache.setQueryData(key, value),
  });

  return (
    <OldCard title={t('exportHeading')}>
      <p>{t('exportIntro')}</p>
      {report.isPending && <Skeleton count={2} />}
      {report.isError && <Retry message={t('exportError')} run={() => void report.refetch()} />}
      {report.data === null && <p className="small muted">{t('noExport')}</p>}
      {report.data && (
        <LegacyDateRow
          entries={[
            {
              key: 'requested',
              label: t('requested'),
              value: accountDate(report.data.requestedAt, i18n.language),
              dateTime: report.data.requestedAt,
            },
            {
              key: 'status',
              label: t('status'),
              value: <span role="status">{t('exportStatus.' + report.data.status)}</span>,
            },
          ]}
        />
      )}
      {report.data?.status === 'ready' && (
        <a
          className="btn-outline"
          download
          href={apiPath(
            '/api/web/account/exports/' + encodeURIComponent(report.data.id) + '/download',
          )}
        >
          {t('download')}
        </a>
      )}
      {request.isError && <Retry message={t('exportSaveError')} run={() => request.mutate()} />}
      {!report.isPending && !report.isError && report.data?.status !== 'queued' && (
        <button
          className="btn-outline"
          type="button"
          disabled={request.isPending}
          onClick={() => request.mutate()}
        >
          {t(request.isPending ? 'requesting' : 'requestExport')}
        </button>
      )}
      {request.isSuccess && <Toast>{t('exportRequested')}</Toast>}
    </OldCard>
  );
}

function DeletePanel() {
  const { t } = useTranslation('notifications');
  const [confirm, show] = useState(false);
  const request = useMutation({
    mutationFn: () => webRequest('/account/delete', 'POST', {}),
    onSuccess: () => show(false),
  });
  return (
    <OldCard title={t('deleteHeading')}>
      <p>{t('deleteIntro')}</p>
      {request.isSuccess && <Toast>{t('deleteSent')}</Toast>}
      <button
        className="btn-outline"
        type="button"
        onClick={() => {
          request.reset();
          show(true);
        }}
      >
        {t('requestDeletion')}
      </button>
      <ConfirmDialog
        title={t('requestTitle')}
        open={confirm}
        close={() => show(false)}
        pending={request.isPending}
        cancelLabel={t('keepAccount')}
        confirmLabel={t('sendDeletion')}
        onConfirm={() => request.mutate()}
      >
        <p>{t('requestNote')}</p>
        {request.isError && (
          <p role="alert">
            {t(
              request.error instanceof WebError && request.error.status === 429
                ? 'limited'
                : 'deleteError',
            )}
          </p>
        )}
      </ConfirmDialog>
    </OldCard>
  );
}

export function Notifications({ id }: { id: string }) {
  const { t } = useTranslation('notifications');
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const privacy = params.get('tab') === 'privacy';
  function href(showPrivacy: boolean) {
    const next = new URLSearchParams(params);
    if (showPrivacy) next.set('tab', 'privacy');
    else next.delete('tab');
    return '?' + next;
  }
  return (
    <>
      <LegacyTabs
        label={t('title')}
        onNavigate={(href) => void navigate(href)}
        links={[
          { key: 'preferences', href: href(false), label: t('preferences'), current: !privacy },
          { key: 'privacy', href: href(true), label: t('privacy'), current: privacy },
        ]}
      />
      {privacy ? (
        <>
          <ExportPanel id={id} />
          <DeletePanel />
        </>
      ) : (
        <PreferenceEditor id={id} />
      )}
    </>
  );
}
