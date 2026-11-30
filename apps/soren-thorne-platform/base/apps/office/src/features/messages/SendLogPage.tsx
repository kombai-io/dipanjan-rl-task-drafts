import { Fragment, useId, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, Input, Pagination, Select } from '@st/ui';
import { apiPath } from '@st/shared/browser-clock';
import type { DeliveryOutcome } from '@st/shared/contracts/messages';
import { routes } from '../../routes.ts';
import { languageLabel } from '../../labels.ts';
import { OfficeDate, OfficeError, OfficeLoading, RangeField } from '../reports/operations-ui.tsx';
import { officeRead } from './message-display.tsx';
import { MessagesHeader } from './MessagesHeader.tsx';
import './messages.css';
import { maskTokens, outcomeLabel, OutcomePill } from './delivery-display.tsx';

type Delivery = {
  id: string;
  ref: string | null;
  recipient: string;
  customerId: string | null;
  locale: 'en' | 'es';
  kind: 'email' | 'text';
  name: string;
  subject: string | null;
  body: string;
  sendAt: string;
  sentAt: string;
  status: 'sent' | 'failed';
  outcome: DeliveryOutcome;
  attempts: number;
  lastError: string | null;
};
type Page = { rows: Delivery[]; total: number; unfiltered: number; page: number; pageSize: number };
const logKey = ['office', 'messages', 'log'] as const;
const columns = [
  ['name', 'Message'],
  ['ref', 'Reference'],
  ['recipient', 'Recipient'],
  ['kind', 'Channel'],
  ['locale', 'Language'],
  ['sendAt', 'Scheduled'],
  ['sentAt', 'Sent'],
  ['status', 'Delivery status'],
] as const;
const filters = ['q', 'kind', 'locale', 'status', 'from', 'to'];
const allowed: Record<string, (value: string) => boolean> = {
  q: (v) => v.length <= 200,
  kind: (v) => ['email', 'text'].includes(v),
  locale: (v) => ['en', 'es'].includes(v),
  status: (v) => ['delivered', 'sent', 'failed'].includes(v),
  from: (v) => /^\d{4}-\d{2}-\d{2}$/.test(v),
  to: (v) => /^\d{4}-\d{2}-\d{2}$/.test(v),
  sort: (v) => columns.some(([key]) => key === v),
  dir: (v) => v === 'asc' || v === 'desc',
  page: (v) => /^[1-9]\d{0,5}$/.test(v),
  pageSize: (v) => v === '25' || v === '50',
};

/** The URL's filters, minus any value the log can't read. */
function logParams(params: URLSearchParams) {
  const read = new URLSearchParams();
  for (const [key, test] of Object.entries(allowed)) {
    const value = params.get(key);
    if (value && test(value)) read.set(key, value);
  }
  return read;
}

export function SendLogPage() {
  const [params, setParams] = useSearchParams();
  const path = apiPath('/api/office/messages/log?' + logParams(params));
  const [notice, setNotice] = useState('');
  const [retrying, setRetrying] = useState('');
  const [error, setError] = useState('');
  const [open, setOpen] = useState<string[]>([]);
  const heading = useId();
  const client = useQueryClient();
  const log = useQuery({
    queryKey: [...logKey, path],
    queryFn: ({ signal }) => officeRead<Page>(path, signal, 'Could not load the send log.'),
    retry: false,
  });
  const run = useMutation({
    mutationFn: async (): Promise<{ delivered: number }> => {
      const result = await fetch(apiPath('/api/office/messages/run'), { method: 'POST' });
      if (!result.ok) throw new Error('Could not run the message sender.');
      return result.json();
    },
    onSuccess: async (result) => {
      setNotice(result.delivered + (result.delivered === 1 ? ' message sent.' : ' messages sent.'));
      await client.invalidateQueries({ queryKey: logKey });
    },
  });
  function update(values: Record<string, string>) {
    setParams(
      (old) => {
        const result = new URLSearchParams(old);
        if (!('page' in values)) result.delete('page');
        for (const [key, value] of Object.entries(values)) {
          if (value) result.set(key, value);
          else result.delete(key);
        }
        return result;
      },
      { replace: true },
    );
  }
  async function retry(id: string) {
    setRetrying(id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(apiPath('/api/office/messages/retry'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (!response.ok) throw new Error('Could not retry this delivery.');
      const row: Delivery = await response.json();
      if (row.status === 'failed') setError(row.lastError || 'Delivery failed.');
      else setNotice(row.name + ' sent.');
      await client.invalidateQueries({ queryKey: logKey });
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : 'Could not retry this delivery.');
    } finally {
      setRetrying('');
    }
  }
  const data = log.data;
  const sort = params.get('sort') || 'sentAt',
    dir = params.get('dir') || 'desc';
  const filtered = filters.some((key) => params.get(key));
  return (
    <>
      <MessagesHeader
        title="Send log"
        actions={
          <Button
            variant="outline"
            disabled={run.isPending}
            onClick={() => {
              setNotice('');
              run.mutate();
            }}
          >
            {run.isPending ? 'Running sender…' : 'Run due messages'}
          </Button>
        }
      />
      {notice && <p role="status">{notice}</p>}
      {run.isError && <p role="alert">{run.error.message}</p>}
      {error && <p role="alert">{error}</p>}
      <section className="kit-table office-send-log" aria-labelledby={heading}>
        <h3 id={heading} className="sr-only">
          Sent messages
        </h3>
        <div className="kit-table-tools office-send-log-tools">
          <Input
            label="Search deliveries"
            type="search"
            value={params.get('q') ?? ''}
            maxLength={200}
            onChange={(event) => update({ q: event.target.value })}
          />
          <Select
            label="Channel"
            value={params.get('kind') || ''}
            onChange={(event) => update({ kind: event.target.value })}
          >
            <option value="">All channels</option>
            <option value="text">Text</option>
            <option value="email">Email</option>
          </Select>
          <Select
            label="Language"
            value={params.get('locale') || ''}
            onChange={(event) => update({ locale: event.target.value })}
          >
            <option value="">All languages</option>
            <option value="en">English</option>
            <option value="es">Spanish</option>
          </Select>
          <Select
            label="Delivery status"
            value={params.get('status') || ''}
            onChange={(event) => update({ status: event.target.value })}
          >
            <option value="">All deliveries</option>
            <option value="delivered">Delivered</option>
            <option value="sent">Sent, no receipt yet</option>
            <option value="failed">Failed or bounced</option>
          </Select>
          <RangeField
            label="Sent between"
            value={{ from: params.get('from') ?? '', to: params.get('to') ?? '' }}
            onChange={(range) => update({ from: range.from, to: range.to })}
          />
        </div>
        {log.isPending ? (
          <OfficeLoading label="Loading send log…" />
        ) : log.isError ? (
          <OfficeError
            message={log.error.message}
            retrying={log.isFetching}
            retry={() => void log.refetch()}
          />
        ) : data && data.rows.length ? (
          <>
            <div className="kit-scroll">
              <table data-density="compact">
                <caption>Sent messages</caption>
                <thead>
                  <tr>
                    {columns.map(([key, label]) => (
                      <th
                        scope="col"
                        key={key}
                        aria-sort={
                          sort === key ? (dir === 'desc' ? 'descending' : 'ascending') : undefined
                        }
                      >
                        <button
                          type="button"
                          onClick={() =>
                            update({
                              sort: key,
                              dir: sort === key && dir === 'asc' ? 'desc' : 'asc',
                            })
                          }
                        >
                          {label}
                          {sort === key ? (dir === 'desc' ? ' ↓' : ' ↑') : ''}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((row) => {
                    const expanded = open.includes(row.id);
                    return (
                      <Fragment key={row.id}>
                        <tr>
                          <th scope="row">
                            <button
                              type="button"
                              className="office-disclosure"
                              aria-expanded={expanded}
                              aria-controls={'delivery-' + row.id}
                              onClick={() =>
                                setOpen((ids) =>
                                  expanded ? ids.filter((id) => id !== row.id) : [...ids, row.id],
                                )
                              }
                            >
                              {row.name}
                            </button>
                          </th>
                          <td>{row.ref ?? '—'}</td>
                          <td>
                            {row.customerId ? (
                              <Link to={routes.url('customer', { id: row.customerId })}>
                                {row.recipient}
                              </Link>
                            ) : (
                              row.recipient
                            )}
                          </td>
                          <td>{row.kind === 'email' ? 'Email' : 'Text'}</td>
                          <td>{languageLabel(row.locale)}</td>
                          <td>
                            <OfficeDate at={row.sendAt} withTime />
                          </td>
                          <td>
                            {row.status === 'sent' ? <OfficeDate at={row.sentAt} withTime /> : '—'}
                          </td>
                          <td>
                            {retrying === row.id ? (
                              'Retrying…'
                            ) : (
                              <OutcomePill outcome={row.outcome} />
                            )}
                            {row.status === 'failed' && (
                              <Button
                                variant="outline"
                                disabled={Boolean(retrying)}
                                onClick={() => void retry(row.id)}
                              >
                                Retry delivery
                              </Button>
                            )}
                          </td>
                        </tr>
                        {expanded && (
                          <tr className="office-detail-row" id={'delivery-' + row.id}>
                            <td colSpan={columns.length}>
                              {row.subject && (
                                <p lang={row.locale} className="office-message-subject">
                                  {row.subject}
                                </p>
                              )}
                              <p lang={row.locale} className="office-message-body">
                                {maskTokens(row.body)}
                              </p>
                              {row.status === 'failed' && row.lastError && (
                                <p className="office-detail-note">
                                  {outcomeLabel(row.outcome)}: {row.lastError}
                                </p>
                              )}
                              <Link
                                className="link-under"
                                to={routes.url('deliveryHistory', { id: row.id })}
                              >
                                Delivery history
                              </Link>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {(data.total > 25 || data.page > 1) && (
              <Pagination
                label="Send log pages"
                page={data.page}
                pageSize={data.pageSize}
                total={data.total}
                onPageChange={(page) => update({ page: String(page) })}
                onPageSizeChange={(size) => update({ pageSize: String(size) })}
              />
            )}
          </>
        ) : data ? (
          <div role="status" className="office-empty">
            <p>
              {data.unfiltered && filtered
                ? 'No deliveries match these filters.'
                : 'No messages sent at this time.'}
            </p>
            {data.unfiltered && filtered ? (
              <Button
                variant="outline"
                onClick={() => update(Object.fromEntries(filters.map((key) => [key, ''])))}
              >
                Clear filters
              </Button>
            ) : (
              <Button variant="outline" disabled={run.isPending} onClick={() => run.mutate()}>
                Check for due messages
              </Button>
            )}
          </div>
        ) : null}
      </section>
    </>
  );
}
