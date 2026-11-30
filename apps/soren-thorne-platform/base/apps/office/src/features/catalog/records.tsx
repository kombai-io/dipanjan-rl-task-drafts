import { useWorkParams } from '../work/work-params.ts';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { Link, useLocation, type To } from 'react-router-dom';
import { apiPath } from '@st/shared/browser-clock';
import type { OfficeRecord } from '@st/shared/contracts/office-catalog';
import { Button, DataTable, Icon } from '@st/ui';
import { OfficeError, OfficeLoading } from '../reports/operations-ui.tsx';
import './records.css';

export class RecordError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(apiPath('/api/office/' + path), init);
  if (!response.ok) {
    const message = await response.json().catch(() => ({}));
    throw new RecordError(message.error?.message ?? '', response.status, message.error?.fields);
  }
  return response.json();
}

export function useRecords<T>(path: string) {
  return useQuery({
    queryKey: ['office', path],
    queryFn: ({ signal }) => request<T>(path, { signal }),
    refetchOnWindowFocus: false,
    retry: false,
  });
}

export function useSave<T, R extends OfficeRecord<unknown>>(path: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (change: { revision: number; record: T }) =>
      request<R>(path, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(change),
      }),
    onSuccess: async (saved) => {
      client.setQueryData(['office', path], saved);
      const parent = path.slice(0, path.lastIndexOf('/'));
      await client.invalidateQueries({ queryKey: ['office', parent] });
    },
  });
}

export type TabLink = { to: To; label: string; current?: boolean };

export function Tabs({ label, links }: { label: string; links: TabLink[] }) {
  const { pathname } = useLocation();
  return (
    <nav className="office-record-nav" aria-label={label}>
      {links.map((link) => {
        const target = typeof link.to === 'string' ? link.to : (link.to.pathname ?? '');
        const current = link.current ?? pathname === target.split('?')[0];
        return (
          <Link key={link.label} to={link.to} aria-current={current ? 'page' : undefined}>
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function PageHeader({
  title,
  parent,
  tabs,
  actions,
  status,
  image,
  children,
}: {
  title: string;
  parent?: { to: To; label: string };
  tabs?: ReactNode;
  actions?: ReactNode;
  status?: ReactNode;
  image?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="office-page-header">
      {parent && (
        <Link className="office-breadcrumb" to={parent.to}>
          <Icon name="arrowLeft" size={14} />
          {parent.label}
        </Link>
      )}
      <div className="office-page-title">
        {image}
        <h1>{title}</h1>
        {status}
        {actions && <div className="office-page-actions">{actions}</div>}
      </div>
      {children}
      {tabs}
    </header>
  );
}

export function RecordNav({ label, links }: { label: string; links: TabLink[] }) {
  return <Tabs label={label} links={links} />;
}

export function RecordState<T>({
  query,
  label,
  children,
}: {
  query: UseQueryResult<T>;
  label: string;
  children(data: T): ReactNode;
}) {
  if (query.isPending) return <OfficeLoading label={'Loading ' + label + '…'} />;
  if (query.isError && !query.data) {
    const message = query.error.message || 'Could not load the ' + label + '.';
    if (query.error instanceof RecordError && query.error.status === 404)
      return <OfficeError message={message} />;
    return (
      <OfficeError
        message={message}
        retrying={query.isFetching}
        retry={() => void query.refetch()}
      />
    );
  }
  return children(query.data as T);
}

type Column<T> = {
  label: string;
  value(row: T): string | number;
  content?(row: T): ReactNode;
  sortable?: boolean;
  num?: boolean;
};
export function RecordTable<T>({
  caption,
  rows,
  columns,
  rowKey,
  searchText,
  empty,
}: {
  caption: string;
  rows: T[];
  columns: Column<T>[];
  rowKey(row: T): string;
  searchText(row: T): string;
  empty: string;
}) {
  const { view, onViewChange } = useWorkParams(
    caption.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.',
  );
  return (
    <DataTable
      label={caption}
      view={view}
      onViewChange={onViewChange}
      noMatches="No records match that filter."
      clearLabel="Clear filter"
      searchLabel={'Filter ' + caption.toLowerCase()}
      hideLabel
      toolsFrom={10}
      searchText={searchText}
      rows={rows}
      getKey={rowKey}
      empty={empty}
      columns={columns.map((c) => ({
        key: c.label,
        label: c.label,
        value: c.value,
        render: c.content,
        sortable: c.sortable,
        num: c.num,
      }))}
    />
  );
}

type SaveState = {
  isPending: boolean;
  isSuccess: boolean;
  error: Error | null;
  reset(): void;
};

/** Asks before leaving the page while `unsaved` is true: closing the tab, or following a link. */
export function useUnsavedGuard(unsaved: boolean) {
  useEffect(() => {
    if (!unsaved) return;
    const message = 'Leave this page? Your changes have not been saved.';
    function beforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = '';
    }
    function click(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest?.('a[href]');
      if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute('download'))
        return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const next = new URL(link.href, location.href);
      if (next.origin !== location.origin) return;
      if (next.pathname === location.pathname && next.search === location.search) return;
      if (!window.confirm(message)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener('beforeunload', beforeUnload);
    document.addEventListener('click', click, true);
    return () => {
      window.removeEventListener('beforeunload', beforeUnload);
      document.removeEventListener('click', click, true);
    };
  }, [unsaved]);
}

const EditorChange = createContext<() => void>(() => {});

/** Counts a change made outside a named input, such as a library choice, as an edit. */
export function useEditorChange() {
  return useContext(EditorChange);
}

function FieldSummary({ form, error }: { form: HTMLFormElement | null; error: RecordError }) {
  const items = Object.entries(error.fields).map(([name, message]) => {
    const named = (key: string) => {
      const found = form?.elements.namedItem(key);
      return found instanceof RadioNodeList
        ? (found[0] as HTMLElement)
        : (found as HTMLElement | null);
    };
    const control = named(name) ?? named(name.split('.')[0]);
    // A checkbox or radio group is named by its legend, not by its first option.
    const group =
      control instanceof HTMLInputElement && ['checkbox', 'radio'].includes(control.type)
        ? control.closest('fieldset')?.querySelector(':scope > legend')?.textContent
        : undefined;
    const label =
      group ??
      (control && 'labels' in control
        ? (control as HTMLInputElement).labels?.[0]?.textContent
        : undefined);
    return { name, message, label, control };
  });
  return (
    <div className="office-form-summary" role="alert">
      <p>{error.message || 'Check the marked fields and try again.'}</p>
      <ul>
        {items.map((item) => (
          <li key={item.name}>
            {item.control ? (
              <button type="button" className="link-under" onClick={() => item.control?.focus()}>
                {item.label ? item.label + ': ' + item.message : item.message}
              </button>
            ) : (
              item.message
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Editor({
  save,
  reload,
  submit,
  revision,
  children,
  actions,
  savedMessage = 'Changes saved.',
}: {
  save: SaveState;
  reload(): Promise<unknown>;
  submit(form: FormData): void;
  revision: number;
  children: ReactNode;
  /** Replaces the Save button. `settle` marks the form as saved after an action of its own. */
  actions?(state: { conflict: boolean; settle(): void }): ReactNode;
  savedMessage?: string;
}) {
  const [changed, change] = useState(false);
  const [reloading, setReloading] = useState(false);
  const [reloadError, setReloadError] = useState('');
  const [formKey, resetForm] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const edited = useCallback(() => change(true), []);
  const failure = save.error;
  const conflict = failure instanceof RecordError && failure.status === 409;
  const fieldFailure =
    failure instanceof RecordError && Object.keys(failure.fields).length > 0 ? failure : null;
  useUnsavedGuard((changed || Boolean(failure)) && !reloading);
  useEffect(() => {
    if (!fieldFailure) return;
    const first = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    first?.focus();
  }, [fieldFailure]);
  async function reloadRecord() {
    setReloading(true);
    setReloadError('');
    try {
      await reload();
      save.reset();
      change(false);
      resetForm((current) => current + 1);
    } catch {
      setReloadError('Could not reload the record. Try again.');
    } finally {
      setReloading(false);
    }
  }
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit(new FormData(event.currentTarget));
    change(false);
  }
  return (
    <form
      noValidate
      ref={form}
      className="office-record-editor"
      key={revision + '-' + formKey}
      onSubmit={handleSubmit}
      onChange={(event) => {
        if ((event.target as Partial<HTMLInputElement>).name) change(true);
      }}
    >
      {fieldFailure && <FieldSummary form={form.current} error={fieldFailure} />}
      <fieldset className="office-record-fields" disabled={save.isPending || reloading}>
        <EditorChange.Provider value={edited}>{children}</EditorChange.Provider>
        <div className="office-record-actions">
          {actions ? (
            actions({ conflict, settle: () => change(false) })
          ) : (
            <Button type="submit" disabled={conflict}>
              {save.isPending ? 'Saving…' : 'Save changes'}
            </Button>
          )}
          {conflict && (
            <Button variant="outline" onClick={() => void reloadRecord()}>
              {reloading ? 'Reloading…' : 'Reload record'}
            </Button>
          )}
          {save.isSuccess && !changed && <p role="status">{savedMessage}</p>}
          {failure && !fieldFailure && <p role="alert">{failure.message}</p>}
          {reloadError && <p role="alert">{reloadError}</p>}
        </div>
      </fieldset>
    </form>
  );
}

export function errorsFor(error: Error | null) {
  const fields = error instanceof RecordError ? error.fields : {};
  return (field: string) =>
    fields[field] ?? Object.entries(fields).find(([name]) => name.startsWith(field + '.'))?.[1];
}
export function value(form: FormData, name: string) {
  return String(form.get(name) ?? '').trim();
}
export function lines(form: FormData, name: string) {
  return value(form, name)
    .split(/\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}
export function paragraphs(form: FormData, name: string) {
  return value(form, name)
    .split(/\n\s*\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}
