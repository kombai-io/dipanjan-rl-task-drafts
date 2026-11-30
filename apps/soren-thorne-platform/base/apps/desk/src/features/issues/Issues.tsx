import { OwnerDates, useOwners } from '../operations/OwnerDates.tsx';
import { useState, type FormEvent, type ReactNode } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input, Select, Textarea } from '@st/ui';
import {
  issueEdit,
  issueInput,
  issueKind,
  type IssueEdit,
  type IssueInput,
} from '@st/shared/contracts/desk-operations';
import type { Staff } from '../../api.ts';
import {
  ConfirmAction,
  DeskDate,
  DeskTime,
  FactsPanel,
  PageHead,
  RequestFeedback,
  ReservationLink,
  StatusPill,
  deskDayKey,
} from '../../DeskParts.tsx';
import { EmptyDesk, useDeskParams } from '../../DeskLists.tsx';
import { DeskNotes } from '../../DeskNotes.tsx';
import { deskDataKey, deskPathKey, useDeskData, type DeskNote } from '../../desk-data.ts';
import { routes } from '../../routes.ts';
import {
  CounterNotice,
  CounterTable,
  errorsFor,
  FormProblem,
  serverFields,
  useCounterPage,
  useCounterWrite,
  type FieldErrors,
} from '../operations/CounterViews.tsx';

const root = '/api/desk/issues';
const issueError = 'Could not load this counter issue.';
type Issue = Omit<IssueInput, 'note'> & {
  id: string;
  version: number;
  status: 'open' | 'resolved';
  owner?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
};
type IssueDetail = { issue: Issue; notes: DeskNote[] };
type Handover = {
  today: string;
  open: number;
  due: number;
  overdue: number;
  recent: { issueId: string; title: string; body: string; at: string; author: string }[];
};
const labels: Record<Issue['kind'], string> = {
  callback: 'Call-back',
  piece: 'Piece to chase',
  'hold-extension': 'Hold extension',
  handover: 'Shift note',
};

const plainIssueMessages = {
  title: 'Enter a title.',
  note: 'Write a first note.',
  ownerEmail: 'Choose a staff member.',
  dueOn: 'Choose a due date.',
};

function issueUrl(id: string) {
  return routes.url('issue', { id });
}

export function IssuesPage({ at }: { at: Date }) {
  const { params } = useDeskParams();
  const kind = issueKind.safeParse(params.get('kind'));
  const raw = params.get('status');
  const status = raw === 'resolved' || raw === 'all' ? raw : 'open';
  const owner = params.get('owner') ?? '';
  const due =
    params.get('due') === 'today' || params.get('due') === 'overdue' ? params.get('due')! : '';
  const list = useCounterPage<Issue>(
    root,
    at,
    'Could not load counter issues.',
    {
      status,
      ...(kind.success && { kind: kind.data }),
      ...(owner && { owner }),
      ...(due && { due }),
    },
    'due',
  );
  const today = deskDayKey(at);
  const owners = useOwners(at);
  return (
    <>
      <PageHead title="Issues and handover">
        <Link className="btn-outline" to={routes.url('issueNew')}>
          Record an issue
        </Link>
      </PageHead>
      <HandoverSummary at={at} />
      <section className="desk-section" aria-labelledby="counter-issues">
        <h2 id="counter-issues" className="h-section">
          Counter issues
        </h2>
        <RequestFeedback error={owners.error} retry={owners.refetch} label="Loading staff…" />
        <CounterTable
          label="Issues"
          list={list}
          loading="Loading issues…"
          getKey={(row) => row.id}
          empty={
            status === 'open'
              ? 'There are no open issues for this shop.'
              : 'There are no issues in this view.'
          }
          action={
            <Link className="link-under" to={routes.url('issueNew')}>
              Record an issue
            </Link>
          }
          columns={[
            {
              key: 'title',
              label: 'Issue',
              cell: (row) => (
                <Link className="link-under" data-desk-row to={issueUrl(row.id)}>
                  {row.title}
                </Link>
              ),
            },
            { key: 'kind', label: 'Type', cell: (row) => labels[row.kind] },
            { key: 'owner', label: 'Owner', cell: (row) => row.owner ?? row.ownerEmail },
            {
              key: 'due',
              label: 'Due',
              cell: (row) => (
                <>
                  <DeskDate day={row.dueOn} />
                  {row.status === 'open' && row.dueOn < today && (
                    <>
                      {' '}
                      <StatusPill tone="warn">Overdue</StatusPill>
                    </>
                  )}
                </>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              cell: (row) => <StatusPill>{row.status === 'open' ? 'Open' : 'Resolved'}</StatusPill>,
            },
          ]}
        >
          <Select
            label="Issue status"
            value={status}
            onChange={(event) => list.update({ status: event.target.value, page: null })}
          >
            <option value="open">Open</option>
            <option value="resolved">Resolved</option>
            <option value="all">All issues</option>
          </Select>
          <Select
            label="Issue type"
            value={kind.success ? kind.data : ''}
            onChange={(event) => list.update({ kind: event.target.value, page: null })}
          >
            <option value="">All types</option>
            {issueKind.options.map((key) => (
              <option value={key} key={key}>
                {labels[key]}
              </option>
            ))}
          </Select>
          <Select
            label="Due"
            value={due}
            onChange={(event) => list.update({ due: event.target.value, page: null })}
          >
            <option value="">Any date</option>
            <option value="today">Due today</option>
            <option value="overdue">Overdue</option>
          </Select>
          <Select
            label="Owner"
            value={owner}
            onChange={(event) => list.update({ owner: event.target.value, page: null })}
          >
            <option value="">All staff</option>
            {owners.data?.map((row) => (
              <option key={row.email} value={row.email}>
                {row.name}
              </option>
            ))}
          </Select>
        </CounterTable>
      </section>
    </>
  );
}

function HandoverSummary({ at }: { at: Date }) {
  const query = useDeskData<Handover>(root + '/handover', at, 'Could not load the shift handover.');
  const data = query.data;
  const { params } = useDeskParams();
  function filtered(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete('page');
    return next.toString();
  }
  return (
    <section className="desk-section" aria-labelledby="handover-summary">
      <h2 className="h-section" id="handover-summary">
        Shift handover
      </h2>
      <RequestFeedback
        pending={query.isPending}
        error={query.error}
        retry={query.refetch}
        label="Loading the shift handover…"
      />
      {data && (
        <>
          <nav className="desk-summary desk-summary-day" aria-label="Issue totals">
            {(
              [
                ['Open', data.open, ''],
                ['Due today', data.due, 'today'],
                ['Overdue', data.overdue, 'overdue'],
              ] as const
            ).map(([label, count, due]) => (
              <Link
                key={label}
                to={{ search: filtered({ status: null, due: due || null }) }}
                aria-current={(params.get('due') ?? '') === due ? 'page' : undefined}
              >
                <span className="desk-count">{count}</span>
                <span className="micro">{label}</span>
              </Link>
            ))}
          </nav>
          {data.recent.length ? (
            <>
              <h3 className="desk-subhead">Latest notes</h3>
              <ol className="desk-notes">
                {data.recent.slice(0, 3).map((row, index) => (
                  <li key={row.issueId + '/' + index}>
                    <p>
                      <Link className="link-under" to={issueUrl(row.issueId)}>
                        {row.title}
                      </Link>
                    </p>
                    <p className="desk-note-body">{row.body}</p>
                    <p className="desk-meta">
                      {row.author} · <DeskTime at={row.at} />
                    </p>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <EmptyDesk
              action={
                <Link className="link-under" to={routes.url('issueNew')}>
                  Leave a shift note
                </Link>
              }
            >
              There are no recent handover notes.
            </EmptyDesk>
          )}
        </>
      )}
    </section>
  );
}

const emptyDraft = (user: Staff, at: Date) => ({
  title: '',
  kind: 'callback' as Issue['kind'],
  ownerEmail: user.email,
  dueOn: deskDayKey(at),
  reservationRef: '',
  note: '',
});

export function NewIssuePage({ at, user }: { at: Date; user: Staff }) {
  const [draft, setDraft] = useState(() => emptyDraft(user, at));
  const [fields, setFields] = useState<FieldErrors>({});
  const owners = useOwners(at);
  const write = useCounterWrite();
  const navigate = useNavigate();
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: (data: IssueInput) => write<Issue>(root, data, 'Could not record this issue.'),
    onError: (error) => setFields(serverFields(error)),
    onSuccess: (after) => {
      void client.invalidateQueries({ queryKey: deskDataKey });
      void navigate(issueUrl(after.id) + '?saved=1');
    },
  });
  function validate() {
    const parsed = issueInput.safeParse({
      ...draft,
      reservationRef: draft.reservationRef || undefined,
    });
    setFields(parsed.success ? {} : errorsFor(parsed.error, plainIssueMessages));
    return parsed;
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = validate();
    if (data.success) save.mutate(data.data);
  }
  function change(field: keyof typeof draft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    save.reset();
  }
  return (
    <>
      <PageHead
        title="Record an issue"
        back={{ to: routes.url('issues'), label: 'Back to issues' }}
      />
      <RequestFeedback
        pending={owners.isPending}
        error={owners.error}
        retry={owners.refetch}
        label="Loading staff…"
      />
      <form className="desk-counter-form" onSubmit={submit} noValidate>
        <FormProblem fields={fields} error={save.error} />
        <Input
          label="Issue title"
          value={draft.title}
          maxLength={160}
          error={fields.title}
          onBlur={validate}
          onChange={(event) => change('title', event.target.value)}
        />
        <Select
          label="Issue type"
          value={draft.kind}
          error={fields.kind}
          onBlur={validate}
          onChange={(event) => change('kind', event.target.value)}
        >
          {issueKind.options.map((kind) => (
            <option
              value={kind}
              key={kind}
              disabled={kind === 'hold-extension' && user.role !== 'manager'}
            >
              {labels[kind]}
            </option>
          ))}
        </Select>
        {user.role !== 'manager' && (
          <p className="desk-hint">Only a manager can record a hold extension.</p>
        )}
        <OwnerDates
          owners={owners.data ?? []}
          ownerEmail={draft.ownerEmail}
          due={draft.dueOn}
          fields={fields}
          validate={validate}
          onOwner={(value) => change('ownerEmail', value)}
          onDue={(value) => change('dueOn', value)}
        />
        <Input
          label="Reservation reference"
          value={draft.reservationRef}
          maxLength={7}
          error={fields.reservationRef}
          onBlur={validate}
          onChange={(event) => change('reservationRef', event.target.value)}
        />
        <Textarea
          label="First note"
          value={draft.note}
          maxLength={1000}
          rows={4}
          error={fields.note}
          onBlur={validate}
          onChange={(event) => change('note', event.target.value)}
        />
        <Button type="submit" disabled={save.isPending || !owners.data}>
          {save.isPending ? 'Recording issue…' : 'Record issue'}
        </Button>
      </form>
    </>
  );
}

export function IssuePage({ id, at, user }: { id: string; at: Date; user: Staff }) {
  const path = root + '/' + encodeURIComponent(id);
  const issue = useDeskData<IssueDetail>(path, at, issueError);
  const cache = deskPathKey(path, at, issueError);
  const client = useQueryClient();
  const saved = useDeskParams().params.has('saved');
  return (
    <>
      <PageHead
        title={issue.data?.issue.title ?? 'Counter issue'}
        back={{ to: routes.url('issues'), label: 'Back to issues' }}
      />
      {saved && issue.data && <CounterNotice>Counter issue recorded.</CounterNotice>}
      <RequestFeedback
        pending={issue.isPending}
        error={issue.error}
        retry={issue.refetch}
        label="Loading issue…"
      />
      {issue.data && (
        <>
          <FactsPanel
            facts={[
              ['Type', labels[issue.data.issue.kind]],
              [
                'Status',
                <StatusPill key="status">
                  {issue.data.issue.status === 'open' ? 'Open' : 'Resolved'}
                </StatusPill>,
              ],
              ['Recorded', <DeskTime key="recorded" at={issue.data.issue.createdAt} />],
              ...(issue.data.issue.reservationRef
                ? [
                    [
                      'Reservation',
                      <ReservationLink key="ref" ref={issue.data.issue.reservationRef} />,
                    ] as [string, ReactNode],
                  ]
                : []),
            ]}
          />
          <EditIssue at={at} user={user} path={path} detail={issue.data} reload={issue.refetch} />
          <DeskNotes
            at={at.toISOString()}
            path={path + '/notes'}
            notes={issue.data.notes}
            user={user}
            onChange={(notes) =>
              client.setQueryData<IssueDetail>(
                cache,
                (previous) => previous && { ...previous, notes },
              )
            }
          />
        </>
      )}
    </>
  );
}

function EditIssue({
  at,
  user,
  path,
  detail,
  reload,
}: {
  at: Date;
  user: Staff;
  path: string;
  detail: IssueDetail;
  reload: () => Promise<{ data?: IssueDetail }>;
}) {
  const owners = useOwners(at);
  const cache = deskPathKey(path, at, issueError);
  const client = useQueryClient();
  const write = useCounterWrite();
  const initial = detail.issue;
  const values = (row: Issue): IssueEdit => ({
    title: row.title,
    ownerEmail: row.ownerEmail,
    dueOn: row.dueOn,
    status: row.status,
    version: row.version,
  });
  const [draft, setDraft] = useState(() => values(initial));
  const [fields, setFields] = useState<FieldErrors>({});
  const [confirm, setConfirm] = useState<IssueEdit>();
  const protect = initial.kind === 'hold-extension' && user.role !== 'manager';
  const save = useMutation({
    mutationFn: (body: IssueEdit) =>
      write<Issue>(path, body, 'Could not update the issue.', { method: 'PATCH' }),
    onMutate: async (body) => {
      await client.cancelQueries({ queryKey: cache });
      const before = client.getQueryData<IssueDetail>(cache);
      if (before) client.setQueryData(cache, { ...before, issue: { ...before.issue, ...body } });
      return before;
    },
    onError: (error, _body, before) => {
      if (before) client.setQueryData(cache, before);
      setFields(serverFields(error));
    },
    onSuccess: (after) => {
      client.setQueryData<IssueDetail>(
        cache,
        (previous) => previous && { ...previous, issue: after },
      );
      setDraft(values(after));
      void client.invalidateQueries({ queryKey: deskDataKey });
    },
  });
  function validate() {
    const result = issueEdit.safeParse(draft);
    setFields(result.success ? {} : errorsFor(result.error, plainIssueMessages));
    return result;
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = validate();
    if (!data.success || protect) return;
    if (data.data.status !== detail.issue.status) setConfirm(data.data);
    else save.mutate(data.data);
  }
  function change(field: keyof IssueEdit, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    save.reset();
  }
  return (
    <section className="desk-section" aria-labelledby="issue-edit">
      <h2 id="issue-edit" className="h-section">
        Issue details
      </h2>
      {protect && <p id="issue-manager">Only a manager can edit or close a hold extension.</p>}
      <RequestFeedback
        pending={owners.isPending}
        error={owners.error}
        retry={owners.refetch}
        label="Loading staff…"
      />
      <form className="desk-counter-form" onSubmit={submit} noValidate>
        <FormProblem fields={fields} error={save.error} />
        <fieldset
          className="desk-fields"
          disabled={protect || save.isPending}
          aria-describedby={protect ? 'issue-manager' : undefined}
        >
          <Input
            label="Issue title"
            value={draft.title}
            maxLength={160}
            error={fields.title}
            onBlur={validate}
            onChange={(event) => change('title', event.target.value)}
          />
          <OwnerDates
            owners={owners.data ?? []}
            ownerEmail={draft.ownerEmail}
            due={draft.dueOn}
            fields={fields}
            validate={validate}
            onOwner={(email) => change('ownerEmail', email)}
            onDue={(day) => change('dueOn', day)}
          />
          <Select
            label="Status"
            value={draft.status}
            error={fields.status}
            onBlur={validate}
            onChange={(event) => change('status', event.target.value)}
          >
            <option value="open">Open</option>
            <option value="resolved">Resolved</option>
          </Select>
        </fieldset>
        <div className="desk-form-row">
          <Button type="submit" disabled={protect || save.isPending || !owners.data}>
            {save.isPending ? 'Saving issue…' : 'Save issue'}
          </Button>
          {save.error && (
            <Button
              variant="outline"
              disabled={save.isPending}
              onClick={() => {
                void reload().then((result) => {
                  if (result.data) {
                    setDraft(values(result.data.issue));
                    save.reset();
                    setFields({});
                  }
                });
              }}
            >
              Load latest issue
            </Button>
          )}
        </div>
        {save.isSuccess && <CounterNotice>Issue updated.</CounterNotice>}
      </form>
      {confirm && (
        <ConfirmAction
          title={confirm.status === 'resolved' ? 'Resolve this issue?' : 'Reopen this issue?'}
          confirm={confirm.status === 'resolved' ? 'Resolve issue' : 'Reopen issue'}
          onClose={() => setConfirm(undefined)}
          onConfirm={() => {
            const data = confirm;
            setConfirm(undefined);
            save.mutate(data);
          }}
        >
          The note thread remains on record for the next shift.
        </ConfirmAction>
      )}
    </section>
  );
}
