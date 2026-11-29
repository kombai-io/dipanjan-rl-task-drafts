import { OfficeDate, OperationsState, RangeField, officeDate } from '../reports/operations-ui.tsx';
import { sentence } from '../../labels.ts';
import { Retention } from './Retention.tsx';
import { useMemo, useState } from 'react';
import { Button, Select, Input, DataTable, ConfirmDialog, FilterBar, Tooltip, Menu } from '@st/ui';
import type { AuditRow } from '@st/shared/contracts/office-operations';
import type { OfficeStaff } from '@st/shared/contracts/office';
import type { RetentionSheet } from '@st/shared/contracts/retention';
import { Link } from 'react-router-dom';
import { useWork, useWorkParams, useWorkAction, officeRequest, WorkState } from './OfficeWork.tsx';
import { PageHeader, Tabs } from '../catalog/records.tsx';
import { ChangeSheet, Person, recordLabel, recordPage } from './AuditChanges.tsx';
export { Diff } from './AuditChanges.tsx';
const filterNames: Record<string, string> = {
  q: 'Search',
  actor: 'Person',
  record: 'Record',
  from: 'From',
  to: 'Through',
};
type Sheet<T> = { rows: T[]; total: number; page: number; pageSize: number };
type Job = {
  id: string;
  kind: string;
  attempts: number;
  lastError: string | null;
  runAt: string;
  state: string;
};
export function SystemPage() {
  const { params, update, view, onViewChange } = useWorkParams(''),
    jobs = params.get('tab') === 'jobs',
    retention = params.get('tab') === 'retention';
  const access = useWork<{ role: string }>('session');
  const [chosen, setChosen] = useState<AuditRow | null>(null);
  const [confirm, setConfirm] = useState<Job | null>(null);
  const [detail, setDetail] = useState('');
  const history = useWork<{
    kind: string;
    events: { number: number; startedAt: string; outcome: string; detail: string | null }[];
  }>('jobs/' + encodeURIComponent(detail), Boolean(detail) && jobs);
  const replayAllowed = ['developer', 'engineering'].includes(access.data?.role ?? '');
  const denied =
    access.isSuccess && !['owner', 'developer', 'engineering'].includes(access.data.role);
  const action = useWorkAction();
  const q = new URLSearchParams(params);
  q.delete('tab');
  if (jobs && q.has('dir')) {
    q.set('direction', q.get('dir')!);
    q.delete('dir');
  }
  const log = !jobs && !retention;
  const audit = useWork<Sheet<AuditRow>>('work/audit?' + q, !denied && log, 'work/audit'),
    dead = useWork<Sheet<Job>>('jobs?state=dead&' + q, !denied && jobs, 'jobs'),
    staff = useWork<OfficeStaff>('staff', !denied && log);
  const policy = useWork<RetentionSheet>('retention', !denied && retention);
  const team = staff.data?.rows ?? [];
  const people = useMemo(
    () => new Map((staff.data?.rows ?? []).map((r) => [r.email.toLowerCase(), r.name])),
    [staff.data],
  );
  const actor = params.get('actor') ?? '';
  const chip = (key: string) => {
    const value = params.get(key) ?? '';
    return (
      filterNames[key] +
      ' · ' +
      (key === 'actor'
        ? (people.get(value.toLowerCase()) ?? value)
        : key === 'from' || key === 'to'
          ? officeDate(value)
          : value)
    );
  };
  return (
    <>
      <PageHeader
        title="System"
        tabs={
          access.isSuccess &&
          !denied && (
            <Tabs
              label="System"
              links={[
                { to: { search: '' }, label: 'Audit log', current: log },
                { to: { search: '?tab=jobs' }, label: 'Dead letters', current: jobs },
                { to: { search: '?tab=retention' }, label: 'Audit retention', current: retention },
              ]}
            />
          )
        }
      />
      {!access.isSuccess ? (
        <OperationsState query={access} loading="Loading System" />
      ) : denied ? (
        <p role="alert" className="office-notice">
          You don’t have access to System. Ask the owner if you need it.
        </p>
      ) : retention ? (
        <Retention
          query={policy}
          openArchive={() => update({ tab: '', archive: 'archived', page: '1' })}
        />
      ) : jobs ? (
        <>
          <WorkState query={dead} label="dead letters">
            {(data) => (
              <>
                <DataTable
                  serverTotal={data.total}
                  view={{
                    ...view,
                    sort: view.sort || 'time',
                    desc: params.has('dir') ? view.desc : true,
                  }}
                  onViewChange={onViewChange}
                  searchLabel="Search jobs"
                  label="Jobs awaiting replay"
                  hideLabel
                  rows={data.rows}
                  getKey={(r) => r.id}
                  empty="There are no dead letters in this view."
                  columns={[
                    { key: 'kind', label: 'Job', value: (r) => sentence(r.kind) },
                    { key: 'attempts', label: 'Attempts', value: (r) => r.attempts, num: true },
                    {
                      key: 'time',
                      label: 'Run time',
                      value: (r) => r.runAt,
                      render: (r) => <OfficeDate at={r.runAt} withTime />,
                    },
                    {
                      key: 'lastError',
                      sortable: false,
                      label: 'Last error',
                      value: (r) => r.lastError || '—',
                    },
                    {
                      key: 'id',
                      sortable: false,
                      label: 'Replay',
                      value: (r) => r.id,
                      render: (r) => (
                        <div>
                          <Menu
                            label="Job actions"
                            items={[
                              { label: 'Attempt history', onSelect: () => setDetail(r.id) },
                              ...(replayAllowed
                                ? [{ label: 'Review replay', onSelect: () => setConfirm(r) }]
                                : []),
                            ]}
                          />
                          {!replayAllowed && (
                            <Tooltip label="Developer access is required to replay a job">
                              <Button disabled>Review replay</Button>
                            </Tooltip>
                          )}
                        </div>
                      ),
                    },
                  ]}
                />
              </>
            )}
          </WorkState>
          {detail && (
            <section aria-label="Job attempt history">
              <h3>Attempt history</h3>
              <WorkState query={history} label="attempt history">
                {(data) => (
                  <>
                    <p>{sentence(data.kind)}</p>
                    {data.events.length ? (
                      <ol>
                        {data.events.map((entry) => (
                          <li key={entry.number}>
                            <OfficeDate at={entry.startedAt} withTime /> · {sentence(entry.outcome)}{' '}
                            {entry.detail}
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p>No attempts recorded.</p>
                    )}
                  </>
                )}
              </WorkState>
              <Button variant="outline" onClick={() => setDetail('')}>
                Close history
              </Button>
            </section>
          )}
          {confirm && (
            <ConfirmDialog
              open
              title="Replay job"
              confirmLabel="Replay job"
              cancelLabel="Cancel"
              pending={action.pending}
              onClose={() => setConfirm(null)}
              onConfirm={() =>
                void action.submit(
                  () =>
                    officeRequest('jobs/' + encodeURIComponent(confirm.id) + '/replay', 'POST', {}),
                  'Job queued.',
                  () => setConfirm(null),
                )
              }
            >
              <p>Replay {confirm.kind} using its original payload?</p>
            </ConfirmDialog>
          )}
          {action.feedback}
        </>
      ) : (
        <>
          <FilterBar
            label="Activity filters"
            chips={['q', 'actor', 'record', 'from', 'to']
              .filter((k) => params.get(k))
              .map((k) => ({ id: k, label: chip(k) }))}
            onRemove={(k) => update({ [k]: '' })}
            onClear={() => update({ actor: '', record: '', from: '', to: '', q: '' })}
          >
            <Select
              label="Audit collection"
              value={params.get('archive') ?? 'active'}
              onChange={(e) => update({ archive: e.target.value })}
            >
              <option value="active">Active entries</option>
              <option value="archived">Archived entries</option>
              <option value="all">All entries</option>
            </Select>
            <Select
              label="Person"
              value={actor}
              onChange={(e) => update({ actor: e.target.value })}
            >
              <option value="">Anyone</option>
              {actor && !people.has(actor.toLowerCase()) && <option value={actor}>{actor}</option>}
              {team.map((r) => (
                <option key={r.email} value={r.email}>
                  {r.name}
                </option>
              ))}
            </Select>
            <Input
              label="Record"
              value={params.get('record') || ''}
              onChange={(e) => update({ record: e.target.value })}
            />
            <RangeField
              label="Activity dates"
              value={{ from: params.get('from') || '', to: params.get('to') || '' }}
              onChange={(range) => update({ from: range.from, to: range.to })}
            />
          </FilterBar>
          <WorkState query={audit} label="audit log">
            {(data) => (
              <>
                <DataTable
                  serverTotal={data.total}
                  view={{
                    ...view,
                    sort: view.sort || 'at',
                    desc: params.has('dir') ? view.desc : true,
                  }}
                  onViewChange={onViewChange}
                  searchLabel="Search activity"
                  label="Audit entries"
                  hideLabel
                  rows={data.rows}
                  getKey={(r) => String(r.id)}
                  empty="No activity matches the selected filters."
                  columns={[
                    {
                      key: 'at',
                      label: 'Time',
                      value: (r) => r.at,
                      render: (r) => <OfficeDate at={r.at} withTime />,
                    },
                    {
                      key: 'actor',
                      label: 'Person',
                      value: (r) => r.actor,
                      render: (r) => <Person email={r.actor} people={people} />,
                    },
                    { key: 'action', label: 'Action', value: (r) => sentence(r.action) },
                    {
                      key: 'entity',
                      label: 'Record',
                      value: (r) => recordLabel(r),
                      render: (r) => {
                        const target = recordPage(r);
                        return (
                          <span className="work-record">
                            <Button
                              variant="outline"
                              aria-haspopup="dialog"
                              onClick={() => setChosen(r)}
                            >
                              {recordLabel(r)}
                            </Button>
                            {target && (
                              <Link className="link-under" to={target.to}>
                                {target.label}
                              </Link>
                            )}
                          </span>
                        );
                      },
                    },
                  ]}
                />
              </>
            )}
          </WorkState>
          {chosen && <ChangeSheet row={chosen} people={people} onClose={() => setChosen(null)} />}
        </>
      )}
    </>
  );
}
