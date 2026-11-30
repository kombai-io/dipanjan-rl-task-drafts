import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Input, Textarea, Select } from '@st/ui';
import {
  createCallback,
  changeCallback,
  type CallbackRecord,
  type CallbackChange,
  type CallbackView,
} from '@st/shared/contracts/customer-request';
import { routes } from '../../routes.ts';
import type { Staff } from '../../api.ts';
import {
  PageHead,
  RequestFeedback,
  deskDayKey,
  DeskDate,
  DeskTime,
  ConfirmAction,
  FactsPanel,
  StatusPill,
} from '../../DeskParts.tsx';
import { deskDataKey, deskPathKey, useCatalog, useDeskData } from '../../desk-data.ts';
import { useDeskParams } from '../../DeskLists.tsx';
import {
  CounterTable,
  useCounterPage,
  useCounterWrite,
  CounterNotice,
  FormProblem,
  errorsFor,
  serverFields,
  type FieldErrors,
} from '../operations/CounterViews.tsx';
import { OwnerDates, useOwners } from '../operations/OwnerDates.tsx';

const endpoint = '/api/desk/requests';
const detailError = 'Could not load the call-back thread.';
const intakeSchema = createCallback.omit({ key: true });
const detailUrl = (id: string) => routes.url('request', { id });
const newLink = (
  <Link className="btn-outline" to={routes.paths.requestNew}>
    Record a customer request
  </Link>
);
const back = { to: routes.paths.requests, label: 'Back to customer requests' };
const statusLabels: Record<CallbackRecord['status'], string> = { open: 'Open', closed: 'Closed' };

function overdue(row: Pick<CallbackRecord, 'status' | 'due'>, at: Date) {
  return row.status === 'open' && row.due < deskDayKey(at);
}

function Due({ row, at }: { row: Pick<CallbackRecord, 'status' | 'due'>; at: Date }) {
  return (
    <>
      <DeskDate day={row.due} />
      {overdue(row, at) && (
        <>
          {' '}
          <StatusPill tone="warn">Overdue</StatusPill>
        </>
      )}
    </>
  );
}

export function CallbackList({ at }: { at: Date }) {
  const { params } = useDeskParams();
  const status = params.get('status') ?? 'open';
  const owner = params.get('owner') ?? '';
  const list = useCounterPage<CallbackRecord>(
    endpoint,
    at,
    'Could not load customer requests.',
    { status, ...(owner && { owner }) },
    'due',
  );
  const team = useOwners(at);
  return (
    <>
      <PageHead title="Customer requests">{newLink}</PageHead>
      <RequestFeedback
        pending={team.isPending}
        error={team.error}
        retry={team.refetch}
        label="Loading staff…"
      />
      <CounterTable
        label="Customer requests"
        loading="Loading call-backs…"
        list={list}
        getKey={(r) => r.id}
        empty="There are no call-backs in this view."
        action={newLink}
        columns={[
          {
            key: 'customer',
            label: 'Customer',
            cell: (r) => (
              <Link className="link-under" data-desk-row to={detailUrl(r.id)}>
                {r.customer}
              </Link>
            ),
          },
          { key: 'piece', label: 'Piece', cell: (r) => r.piece },
          { key: 'size', label: 'Size', cell: (r) => r.size || '—' },
          {
            key: 'owner',
            label: 'Owner',
            cell: (r) => team.data?.find((p) => p.email === r.owner)?.name ?? r.owner,
          },
          { key: 'due', label: 'Due date', cell: (r) => <Due row={r} at={at} /> },
          {
            key: 'status',
            label: 'Status',
            cell: (r) => <StatusPill>{statusLabels[r.status]}</StatusPill>,
          },
        ]}
      >
        <Select
          label="Request status"
          value={status}
          onChange={(e) => list.update({ status: e.target.value, page: null })}
        >
          <option value="open">Open</option>
          <option value="closed">Closed</option>
          <option value="all">All requests</option>
        </Select>
        <Select
          label="Assigned staff"
          value={owner}
          onChange={(e) => list.update({ owner: e.target.value || null, page: null })}
        >
          <option value="">All staff</option>
          {team.data?.map((p) => (
            <option key={p.email} value={p.email}>
              {p.name}
            </option>
          ))}
        </Select>
      </CounterTable>
    </>
  );
}
export function CallbackIntake({ at, user }: { at: Date; user: Staff }) {
  const [draft, setDraft] = useState({
    customer: '',
    phone: '',
    piece: '',
    size: '',
    note: '',
    owner: user.email,
    due: deskDayKey(at),
  });
  const [fields, setFields] = useState<FieldErrors>({});
  const team = useOwners(at);
  const catalog = useCatalog(at);
  const choices = (catalog.data ?? []).map((piece) => ({
    label: piece.name + (piece.color ? ' · ' + piece.color : ''),
    sizes: piece.sizes ?? [],
  }));
  const chosen = choices.find((choice) => choice.label === draft.piece);
  const write = useCounterWrite();
  const client = useQueryClient();
  const navigate = useNavigate();
  const save = useMutation({
    mutationFn: (data: typeof draft) =>
      write<CallbackRecord>(endpoint, data, 'Could not record this request.', { repeatSafe: true }),
    onError: (e) => setFields(serverFields(e)),
    onSuccess: (record) => {
      void client.invalidateQueries({ queryKey: deskDataKey });
      void navigate(detailUrl(record.id) + '?saved=1');
    },
  });
  function validate() {
    const parsed = intakeSchema.safeParse(draft);
    setFields(parsed.success ? {} : errorsFor(parsed.error));
    return parsed;
  }
  function text(key: 'customer' | 'phone' | 'piece' | 'size', label: string) {
    return (
      <Input
        label={label}
        type={key === 'phone' ? 'tel' : 'text'}
        value={draft[key]}
        list={key === 'piece' ? 'request-pieces' : undefined}
        onChange={(e) => change(key, e.target.value)}
        onBlur={validate}
        error={fields[key]}
      />
    );
  }
  function change(key: keyof typeof draft, value: string) {
    save.reset();
    setDraft({ ...draft, [key]: value });
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = validate();
    if (parsed.success) save.mutate(parsed.data);
  }
  return (
    <>
      <PageHead title="Record a customer request" back={back} />
      <RequestFeedback
        pending={team.isPending}
        error={team.error}
        retry={team.refetch}
        label="Loading staff…"
      />
      <form className="desk-counter-form" onSubmit={submit} noValidate>
        <FormProblem fields={fields} error={save.error} />
        <div className="desk-field-pair">
          {text('customer', 'Customer name')}
          {text('phone', 'Call-back phone')}
        </div>
        <div className="desk-field-pair">
          {text('piece', 'Requested piece')}
          {chosen?.sizes.length ? (
            <Select
              label="Size, if known"
              value={draft.size}
              error={fields.size}
              onBlur={validate}
              onChange={(e) => change('size', e.target.value)}
            >
              <option value="">Not sure</option>
              {chosen.sizes.map((size) => (
                <option key={size}>{size}</option>
              ))}
            </Select>
          ) : (
            text('size', 'Size, if known')
          )}
        </div>
        <datalist id="request-pieces">
          {choices.map((choice) => (
            <option key={choice.label} value={choice.label} />
          ))}
        </datalist>
        <OwnerDates
          owners={team.data ?? []}
          ownerEmail={draft.owner}
          due={draft.due}
          fields={{ ownerEmail: fields.owner, dueOn: fields.due }}
          validate={validate}
          onOwner={(v) => change('owner', v)}
          onDue={(v) => change('due', v)}
        />
        <Textarea
          label="First thread note"
          rows={3}
          maxLength={1500}
          value={draft.note}
          error={fields.note}
          onBlur={validate}
          onChange={(e) => change('note', e.target.value)}
        />
        <Button type="submit" disabled={save.isPending || !team.data}>
          Record request
        </Button>
      </form>
    </>
  );
}
export function CallbackDetail({ id, at, user }: { id: string; at: Date; user: Staff }) {
  const path = endpoint + '/' + encodeURIComponent(id);
  const query = useDeskData<CallbackView>(path, at, detailError);
  const team = useOwners(at);
  const { params } = useDeskParams();
  const staffName = (email: string) =>
    team.data?.find((person) => person.email === email)?.name ?? email;
  return (
    <>
      <PageHead title={query.data?.request.customer ?? 'Customer call-back'} back={back} />
      <RequestFeedback
        pending={query.isPending}
        error={query.error}
        retry={query.refetch}
        label="Loading call-back…"
      />
      {query.data && (
        <>
          {params.has('saved') && <CounterNotice>Customer request recorded.</CounterNotice>}
          <div className="desk-details">
            <FactsPanel
              title="Request"
              facts={[
                ['Requested piece', query.data.request.piece],
                ['Size', query.data.request.size || 'Unspecified'],
                [
                  'Status',
                  <StatusPill key="status">{statusLabels[query.data.request.status]}</StatusPill>,
                ],
                ...(query.data.request.outcome
                  ? [['Outcome', query.data.request.outcome] as [string, string]]
                  : []),
              ]}
            />
            <FactsPanel
              title="Call-back"
              facts={[
                [
                  'Phone',
                  <span className="desk-contact" key="phone">
                    <a className="link-under" href={'tel:' + query.data.request.phone}>
                      Call {query.data.request.phone}
                    </a>
                    <a className="link-under" href={'sms:' + query.data.request.phone}>
                      Text {query.data.request.phone}
                    </a>
                  </span>,
                ],
                ['Assigned to', staffName(query.data.request.owner)],
                ['Due date', <Due key="due" row={query.data.request} at={at} />],
              ]}
            />
          </div>
          <section className="desk-section" aria-label="Call-back thread">
            <h2 className="h-section">Thread</h2>
            <ol className="desk-notes">
              {query.data.thread.map((note) => (
                <li key={note.version}>
                  <p className="desk-note-body">{note.body}</p>
                  <p className="desk-meta">
                    {staffName(note.actor)} · <DeskTime at={note.at} />
                  </p>
                </li>
              ))}
            </ol>
          </section>
          <CallbackActions at={at} path={path} view={query.data} user={user} />
        </>
      )}
    </>
  );
}

function CallbackActions({
  at,
  path,
  view,
  user,
}: {
  at: Date;
  path: string;
  view: CallbackView;
  user: Staff;
}) {
  const row = view.request;
  const [action, setAction] = useState<CallbackChange['action']>('note');
  const [note, setNote] = useState('');
  const [outcome, setOutcome] = useState('');
  const [owner, setOwner] = useState(row.owner);
  const [due, setDue] = useState(row.due);
  const [fields, setFields] = useState<FieldErrors>({});
  const [confirm, setConfirm] = useState<CallbackChange>();
  const [notice, setNotice] = useState('');
  const team = useOwners(at);
  const write = useCounterWrite();
  const client = useQueryClient();
  const cache = deskPathKey(path, at, detailError);
  const save = useMutation({
    mutationFn: (data: CallbackChange) =>
      write<CallbackView>(path, data, 'Could not update this call-back.', { method: 'PATCH' }),
    onMutate: async (data) => {
      await client.cancelQueries({ queryKey: cache });
      const before = client.getQueryData<CallbackView>(cache);
      if (before) {
        const request = { ...before.request, version: before.request.version + 1 };
        let body = '';
        if (data.action === 'assign') {
          request.owner = data.owner;
          request.due = data.due;
          body = 'Updating assignment…';
        } else if (data.action === 'close') {
          request.status = 'closed';
          request.outcome = data.outcome;
          body = data.outcome;
        } else body = data.note;
        client.setQueryData(cache, {
          request,
          thread: [
            ...before.thread,
            { version: request.version, actor: user.email, at: at.toISOString(), body },
          ],
        });
      }
      return before;
    },
    onError: (e, _data, before) => {
      if (before) client.setQueryData(cache, before);
      setFields(serverFields(e));
    },
    onSuccess: (next, data) => {
      client.setQueryData(cache, next);
      setNote('');
      setOutcome('');
      setNotice(data.action === 'close' ? 'Call-back closed.' : 'Thread updated.');
      void client.invalidateQueries({ queryKey: deskDataKey });
    },
  });
  function validate() {
    const input = {
      action,
      version: row.version,
      ...(action === 'note' ? { note } : action === 'close' ? { outcome } : { owner, due }),
    };
    const parsed = changeCallback.safeParse(input);
    setFields(parsed.success ? {} : errorsFor(parsed.error));
    return parsed;
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    const parsed = validate();
    if (!parsed.success) return;
    if (action === 'close') setConfirm(parsed.data);
    else save.mutate(parsed.data);
  }
  return (
    <>
      {notice && <CounterNotice>{notice}</CounterNotice>}
      {row.status === 'open' && (
        <form className="desk-counter-form" onSubmit={submit} noValidate>
          <h2 className="h-section">Update call-back</h2>
          <FormProblem fields={fields} error={save.error} />
          {save.isError && (
            <Button
              type="button"
              variant="outline"
              onClick={() => void client.invalidateQueries({ queryKey: cache })}
            >
              Reload thread
            </Button>
          )}
          <div className="desk-tabs" role="group" aria-label="Thread action">
            {(
              [
                ['note', 'Add note'],
                ['assign', 'Change owner or date'],
                ['close', 'Close with outcome'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={action === key}
                onClick={() => {
                  setAction(key);
                  setFields({});
                  save.reset();
                  setNotice('');
                }}
              >
                {label}
              </button>
            ))}
          </div>
          {action === 'assign' && (
            <>
              <RequestFeedback
                pending={team.isPending}
                error={team.error}
                retry={team.refetch}
                label="Loading staff…"
              />
              <OwnerDates
                owners={team.data ?? []}
                due={due}
                ownerEmail={owner}
                onOwner={setOwner}
                onDue={setDue}
                validate={validate}
                fields={{ ownerEmail: fields.owner, dueOn: fields.due }}
              />
            </>
          )}
          {action === 'note' && (
            <Textarea
              label="Thread note"
              rows={3}
              value={note}
              error={fields.note}
              onBlur={validate}
              onChange={(e) => setNote(e.target.value)}
            />
          )}
          {action === 'close' && (
            <Textarea
              label="Call-back outcome"
              rows={3}
              value={outcome}
              error={fields.outcome}
              onBlur={validate}
              onChange={(e) => setOutcome(e.target.value)}
            />
          )}
          <Button type="submit" disabled={save.isPending || (action === 'assign' && !team.data)}>
            {action === 'close'
              ? 'Close request'
              : action === 'assign'
                ? 'Save assignment'
                : 'Save note'}
          </Button>
        </form>
      )}
      {confirm && (
        <ConfirmAction
          title="Close this call-back?"
          confirm="Confirm closure"
          onClose={() => setConfirm(undefined)}
          onConfirm={() => {
            setConfirm(undefined);
            save.mutate(confirm);
          }}
        >
          The outcome will be saved with the thread.
        </ConfirmAction>
      )}
    </>
  );
}
