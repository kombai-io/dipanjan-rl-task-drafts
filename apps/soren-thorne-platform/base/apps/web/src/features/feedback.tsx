import { LoadingSkeleton } from '@st/ui';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { apiPath } from '@st/shared/browser-clock';

export class WebError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly fields: Record<string, unknown> = {},
  ) {
    super(code);
  }
}

export async function checked(response: Response) {
  if (response.ok) return response;
  const data = await response.json().catch(() => null);
  const detail = data?.error;
  throw new WebError(response.status, detail?.code ?? '', detail?.fields);
}

export async function webRequest<T>(path: string, method: string, body?: unknown): Promise<T> {
  const response = await checked(
    await fetch(apiPath('/api/web' + path), {
      method,
      ...(body === undefined
        ? {}
        : { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
    }),
  );
  if (response.status === 204 || response.status === 202) return undefined as T;
  return response.json();
}

export const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
export const validMobile = (phone: string) =>
  /^[+\d().\-\s]+$/.test(phone) && /^(1)?[2-9]\d{2}[2-9]\d{6}$/.test(phone.replace(/\D/g, ''));

export function Skeleton({
  kind = 'rows',
  count = 3,
}: {
  kind?: 'rows' | 'grid' | 'product';
  count?: number;
}) {
  const { t } = useTranslation('shell');
  return (
    <LoadingSkeleton
      label={t('loadingState')}
      className={'web-skeleton web-skeleton-' + kind}
      count={count}
      visibleLabel={false}
    />
  );
}

export function Retry({ message, run }: { message: string; run(): void }) {
  const { t } = useTranslation('shell');
  return (
    <div className="web-retry" role="alert">
      <p>{message}</p>
      <button className="link-under" type="button" onClick={run}>
        {t('retryState')}
      </button>
    </div>
  );
}

export function Field({
  label,
  error,
  children,
  hideLabel = false,
}: {
  label: string;
  error?: string;
  hideLabel?: boolean;
  children(props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }): ReactNode;
}) {
  const id = useId();
  return (
    <div className="web-field">
      <label className={hideLabel ? 'sr' : 'micro'} htmlFor={id}>
        {label}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? id + '-error' : undefined,
      })}
      {error && (
        <p className="web-validation small" id={id + '-error'}>
          {error}
        </p>
      )}
    </div>
  );
}

export function FormSummary({ errors }: { errors: (string | undefined | false)[] }) {
  const { t } = useTranslation('shell');
  const messages = [
    ...new Set(
      errors.filter(
        (message): message is string => typeof message === 'string' && Boolean(message),
      ),
    ),
  ];
  if (!messages.length) return null;
  return (
    <div role="alert" className="web-validation small">
      <p>{t('formReview')}</p>
      <ul>
        {messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    </div>
  );
}

export function Toast({ children }: { children: ReactNode }) {
  return (
    <p className="web-toast small" role="status">
      {children}
    </p>
  );
}

export function Dialog({
  open,
  title,
  close,
  children,
}: {
  open: boolean;
  title: string;
  close(): void;
  children: ReactNode;
}) {
  const { t } = useTranslation('shell');
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (!open || !node) return;
    const trigger = document.activeElement;
    node.showModal();
    return () => {
      if (node.open) node.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, [open]);
  return (
    <dialog
      className="web-dialog"
      aria-labelledby={id}
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <div className="web-dialog-head">
        <h2 className="h-section" id={id}>
          {title}
        </h2>
        <button type="button" className="link-under" onClick={close}>
          {t('closeDialog')}
        </button>
      </div>
      {open && children}
    </dialog>
  );
}

export function ConfirmDialog({
  open,
  title,
  close,
  onConfirm,
  cancelLabel,
  confirmLabel,
  pending,
  children,
}: {
  open: boolean;
  title: string;
  close: () => void;
  onConfirm: () => void;
  cancelLabel: string;
  confirmLabel: string;
  pending: boolean;
  children: ReactNode;
}) {
  return (
    <Dialog
      open={open}
      title={title}
      close={() => {
        if (!pending) close();
      }}
    >
      {children}
      <div className="account-actions">
        <button className="btn-outline" type="button" disabled={pending} onClick={close}>
          {cancelLabel}
        </button>
        <button className="btn" type="button" disabled={pending} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  );
}
