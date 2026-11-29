import { useState, type FormEvent } from 'react';
import { Button, Input } from '@st/ui';
import {
  compareRegisters,
  reconciliationDay,
  type RangeDay,
  type RegisterRow,
} from '@st/shared/contracts/reconciliation';
import { RecordTable } from '../catalog/records.tsx';
import { ReportHeader } from './ReportsPage.tsx';
import { OfficeDate, officeDate, officeToday } from './operations-ui.tsx';
import { plural, sentence } from '../../labels.ts';
import { useWork, WorkState, useWorkParams } from '../work/OfficeWork.tsx';
import './reports.css';

function Toggle({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: [string, string][];
  value: string;
  onChange(value: string): void;
}) {
  return (
    <div className="office-toggle" role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>
          {text}
        </button>
      ))}
    </div>
  );
}

function Source({
  label,
  query,
}: {
  label: string;
  query: ReturnType<typeof useWork<RegisterRow[]>>;
}) {
  return (
    <section className="panel office-source" aria-label={label}>
      <h3>{label}</h3>
      <WorkState label={label.toLowerCase()} query={query}>
        {(entries) => (
          <>
            <p role="status">{plural(entries.length, 'record')} read.</p>
            {entries.length > 0 && (
              <details>
                <summary>Inspect {label.toLowerCase()}</summary>
                <table data-density="compact" className="office-plain-table">
                  <caption>{label}</caption>
                  <thead>
                    <tr>
                      <th scope="col">Reference</th>
                      <th scope="col" className="num">
                        Lines
                      </th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((r, index) => (
                      <tr key={r.ref + '/' + index}>
                        <th scope="row">{r.ref}</th>
                        <td className="num">{r.lines}</td>
                        <td>{sentence(r.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            )}
          </>
        )}
      </WorkState>
    </section>
  );
}

function DayView({ day, view, show }: { day: string; view: string; show(v: string): void }) {
  const path = (source: string) =>
    'work/reconciliation/' + source + '?' + new URLSearchParams({ day });
  const platform = useWork<RegisterRow[]>(path('platform'));
  const till = useWork<RegisterRow[]>(path('till'));
  const complete = platform.data !== undefined && till.data !== undefined;
  const all = complete ? compareRegisters(platform.data!, till.data!) : [];
  const differences = all.filter((r) => r.finding !== 'Matches');
  const rows = view === 'all' ? all : differences;
  return (
    <>
      {complete && (
        <section className="panel">
          <div className="office-panel-head">
            <h2>Reconciliation for {officeDate(day)}</h2>
            <Toggle
              label="Results"
              value={view === 'all' ? 'all' : 'mismatches'}
              onChange={show}
              options={[
                ['mismatches', 'Mismatches'],
                ['all', 'All references'],
              ]}
            />
          </div>
          <p role="status" className="office-figure-line">
            {plural(all.length, 'reference')} compared ·{' '}
            {plural(differences.length, 'mismatch', 'mismatches')}
          </p>
          {rows.length ? (
            <RecordTable
              caption="Compared reservations"
              rows={rows}
              rowKey={(r) => r.ref}
              searchText={(r) => [r.ref, r.platform, r.till, r.finding].join(' ')}
              empty="No references."
              columns={[
                { label: 'Reference', value: (r) => r.ref },
                { label: 'Platform lines', value: (r) => r.platformLines ?? '—', num: true },
                { label: 'Till lines', value: (r) => r.tillLines ?? '—', num: true },
                {
                  label: 'Platform status',
                  value: (r) =>
                    r.platform ? r.platform.split(', ').map(sentence).join(', ') : '—',
                },
                { label: 'Till status', value: (r) => (r.till ? sentence(r.till) : '—') },
                {
                  label: 'Result',
                  value: (r) => r.finding,
                  content: (r) => (
                    <span
                      className="status-pill"
                      data-tone={r.finding === 'Matches' ? undefined : 'warn'}
                    >
                      {r.finding}
                    </span>
                  ),
                },
              ]}
            />
          ) : (
            <p>
              {!all.length
                ? 'Neither register has reservations for this day.'
                : 'The registers agree on every reference.'}
            </p>
          )}
        </section>
      )}
      <div className="office-sources">
        <Source label="Website confirmations" query={platform} />
        <Source label="Till register" query={till} />
      </div>
    </>
  );
}

function RangeView({ to, days, open }: { to: string; days: 7 | 30; open(day: string): void }) {
  const query = useWork<RangeDay[]>(
    'work/reconciliation/range?' + new URLSearchParams({ to, days: String(days) }),
  );
  return (
    <WorkState query={query} label="reconciliation days">
      {(rows) => {
        const mismatched = rows.filter((r) => r.mismatches > 0).length;
        return (
          <section className="panel">
            <h2>
              {days} days to {officeDate(to)}
            </h2>
            <p role="status" className="office-figure-line">
              {mismatched
                ? plural(mismatched, 'day') + ' with mismatches'
                : 'The registers agree on every day.'}
            </p>
            <table data-density="compact" className="office-plain-table">
              <caption>Reconciliation by day</caption>
              <thead>
                <tr>
                  <th scope="col">Reservation date</th>
                  <th scope="col" className="num">
                    References
                  </th>
                  <th scope="col">Mismatches</th>
                  <th scope="col">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.day}>
                    <th scope="row">
                      <OfficeDate at={row.day} />
                    </th>
                    <td className="num">{row.compared}</td>
                    <td>
                      {row.mismatches ? (
                        <span className="status-pill" data-tone="warn">
                          {plural(row.mismatches, 'mismatch', 'mismatches')}
                        </span>
                      ) : (
                        'None'
                      )}
                    </td>
                    <td>
                      <Button variant="outline" onClick={() => open(row.day)}>
                        Open day
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        );
      }}
    </WorkState>
  );
}

export function Reconciliation() {
  const { params, update } = useWorkParams();
  const today = officeToday();
  const asked = params.get('day') ?? today;
  const picked = reconciliationDay.safeParse({ day: asked });
  const day = picked.success && picked.data.day <= today ? picked.data.day : today;
  const range = params.get('range') === '30' ? 30 : params.get('range') === '7' ? 7 : null;
  const [draft, setDraft] = useState(day),
    [error, setError] = useState('');
  function valid() {
    const ok = reconciliationDay.safeParse({ day: draft }).success && draft <= today;
    setError(ok ? '' : 'Choose today or an earlier day.');
    return ok;
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (valid()) update({ day: draft, range: '' });
  }
  return (
    <>
      <ReportHeader title="Reservation reconciliation" />
      <div className="panel office-filter-panel">
        <form className="work-controls" onSubmit={submit} noValidate>
          <Input
            label="Reservation date"
            type="date"
            max={today}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={valid}
            error={error}
          />
          <Button type="submit">Read this day</Button>
        </form>
        <Toggle
          label="Period"
          value={range ? String(range) : 'day'}
          onChange={(value) => update({ range: value === 'day' ? '' : value, result: '' })}
          options={[
            ['day', 'One day'],
            ['7', 'Last 7 days'],
            ['30', 'Last 30 days'],
          ]}
        />
      </div>
      {range ? (
        <RangeView
          to={day}
          days={range}
          open={(chosen) => {
            setDraft(chosen);
            update({ day: chosen, range: '' });
          }}
        />
      ) : (
        <DayView
          key={day}
          day={day}
          view={params.get('result') ?? 'mismatches'}
          show={(value) => update({ result: value === 'all' ? 'all' : '' })}
        />
      )}
    </>
  );
}
