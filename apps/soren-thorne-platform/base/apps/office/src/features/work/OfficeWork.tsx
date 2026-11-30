import { useState, type ReactNode, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
export { useWorkParams } from './work-params.ts';
import { apiPath } from '@st/shared/browser-clock';
import { OperationsState, useOperationsRead, officeReadKey } from '../reports/operations-ui.tsx';
import type { ZodTypeAny } from 'zod';
import './work.css';

export class WorkError extends Error {
  constructor(
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
  }
}
export async function officeRequest<T>(
  path: string,
  method = 'GET',
  data?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(apiPath('/api/office/' + path), {
    method,
    signal,
    cache: 'no-store',
    ...(data !== undefined && {
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data),
    }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok)
    throw new WorkError(
      result?.error?.message ?? 'The office could not complete the request.',
      result?.error?.fields,
    );
  return result;
}
export function useWork<T>(path: string, enabled = true, retainPageFor?: string) {
  return useOperationsRead<T>(path, 'The office could not load this view.', enabled, retainPageFor);
}
export function WorkState<T>({
  query,
  label,
  children,
}: {
  query: ReturnType<typeof useWork<T>>;
  label: string;
  children: (data: T) => ReactNode;
}) {
  if (!query.isSuccess)
    return (
      <OperationsState
        query={query}
        loading={'Loading ' + label}
        failure={'Could not load the ' + label + '.'}
        retryMissing
      />
    );
  return <>{children(query.data)}</>;
}
export function useOptimisticWork<T>(path: string) {
  const cache = useQueryClient(),
    key = officeReadKey(apiPath('/api/office/' + path), 'The office could not load this view.');
  return (change: (data: T) => T) => async () => {
    await cache.cancelQueries({ queryKey: key, exact: true });
    const previous = cache.getQueryData<T>(key);
    if (previous === undefined) return () => {};
    const optimistic = change(previous);
    cache.setQueryData(key, optimistic);
    const snapshot = cache.getQueryData(key);
    return () => {
      if (cache.getQueryData(key) === snapshot) cache.setQueryData(key, previous);
    };
  };
}
export function useWorkAction() {
  const cache = useQueryClient();
  const [pending, setPending] = useState(false),
    [notice, setNotice] = useState(''),
    [error, setError] = useState(''),
    [fields, setFields] = useState<Record<string, string>>({});
  async function submit<T>(
    job: () => Promise<T>,
    message: string,
    done?: (data: T) => void,
    optimistic?: () => Promise<() => void>,
  ) {
    let rollback: (() => void) | undefined;
    setPending(true);
    setNotice('');
    setError('');
    setFields({});
    try {
      rollback = await optimistic?.();
      const result = await job();
      await cache.invalidateQueries({ queryKey: ['office'] });
      done?.(result);
      setNotice(message);
    } catch (e) {
      rollback?.();
      setError(e instanceof Error ? e.message : 'The change could not be saved.');
      if (e instanceof WorkError) setFields(e.fields);
    } finally {
      setPending(false);
    }
  }
  return {
    pending,
    notice,
    error,
    fields,
    submit,
    feedback: (
      <>
        {error && <p role="alert">{error}</p>}
        {notice && <p role="status">{notice}</p>}
      </>
    ),
  };
}
export function useWorkForm<T>(initial: T, schema: ZodTypeAny) {
  const [draft, setDraft] = useState(initial),
    [errors, setErrors] = useState<Record<string, string>>({});
  function check(value: T) {
    const result = schema.safeParse(value);
    return result.success
      ? {}
      : Object.fromEntries(
          result.error.issues.map((issue) => [issue.path.join('.'), issue.message]),
        );
  }
  function change<K extends keyof T>(key: K, value: T[K]) {
    setDraft((old) => ({ ...old, [key]: value }));
  }
  function blur(key: keyof T) {
    const root = String(key),
      issues = check(draft);
    setErrors((old) => ({
      ...Object.fromEntries(
        Object.entries(old).filter(([p]) => p !== root && !p.startsWith(root + '.')),
      ),
      ...Object.fromEntries(
        Object.entries(issues).filter(([p]) => p === root || p.startsWith(root + '.')),
      ),
    }));
  }
  function submit(event: FormEvent, fn: (data: T) => void) {
    event.preventDefault();
    const issues = check(draft);
    setErrors(issues);
    if (!Object.keys(issues).length) fn(draft);
  }
  const problems = Object.values(errors).filter(Boolean);
  return {
    draft,
    setDraft,
    change,
    blur,
    submit,
    errors,
    summary: problems.length ? (
      <div role="alert">
        <p>Check the marked fields.</p>
        <ul>
          {[...new Set(problems)].map((value) => (
            <li key={value}>{value}</li>
          ))}
        </ul>
      </div>
    ) : null,
  };
}
export function downloadText(filename: string, content: string, type = 'text/csv;charset=utf-8') {
  const href = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
