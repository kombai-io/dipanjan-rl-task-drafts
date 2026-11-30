import { OfficeDate } from '../reports/operations-ui.tsx';
import { plural } from '../../labels.ts';
import { useState, type FormEvent } from 'react';
import { retentionAge, type RetentionSheet } from '@st/shared/contracts/retention';
import { Input, Button, ConfirmDialog } from '@st/ui';
import {
  useWork,
  WorkState,
  useWorkAction,
  useOptimisticWork,
  officeRequest,
} from './OfficeWork.tsx';
import { RecordTable } from '../catalog/records.tsx';
export function Retention({
  query,
  openArchive,
}: {
  query: ReturnType<typeof useWork<RetentionSheet>>;
  openArchive: () => void;
}) {
  return (
    <WorkState label="archive policy" query={query}>
      {(sheet) => (
        <>
          <div className="work-retention">
            <section className="panel">
              <h2>Retention age</h2>
              <Policy sheet={sheet} />
            </section>
            <section className="panel">
              <h2>Archive</h2>
              <p>
                {plural(sheet.eligible, 'entry', 'entries')} eligible now ·{' '}
                {plural(sheet.archived, 'entry', 'entries')} archived
              </p>
              <div className="work-actions">
                <Button variant="outline" onClick={openArchive}>
                  Browse archived entries
                </Button>
              </div>
            </section>
          </div>
          {sheet.runs.length ? (
            <RecordTable
              caption="Audit archive runs"
              rows={sheet.runs}
              rowKey={(r) => r.month}
              searchText={(r) => [r.month, r.before].join(' ')}
              empty="No runs."
              columns={[
                { label: 'Month', value: (r) => r.month },
                {
                  label: 'Run time',
                  value: (r) => r.at,
                  content: (r) => <OfficeDate at={r.at} withTime />,
                },
                {
                  label: 'Cutoff',
                  value: (r) => r.before,
                  content: (r) => <OfficeDate at={r.before} />,
                },
                { label: 'Age in days', value: (r) => r.days, num: true },
                { label: 'Entries archived', value: (r) => r.archived, num: true },
              ]}
            />
          ) : (
            <section className="panel work-runs">
              <h2>Monthly runs</h2>
              <p>The first monthly archive run has not taken place.</p>
            </section>
          )}
        </>
      )}
    </WorkState>
  );
}
function Policy({ sheet }: { sheet: RetentionSheet }) {
  const [draft, setDraft] = useState(String(sheet.days)),
    [error, setError] = useState(''),
    [confirm, setConfirm] = useState(false);
  const action = useWorkAction();
  const optimistic = useOptimisticWork<RetentionSheet>('retention');
  function validate() {
    const result = retentionAge.safeParse(Number(draft));
    setError(result.success ? '' : result.error.issues[0].message);
    return result.success;
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (validate()) setConfirm(true);
  }
  return (
    <>
      <p>
        The monthly run archives entries older than the saved age. Archived entries keep their
        original audit details.
      </p>
      <p>Current age · {plural(sheet.days, 'day')}</p>
      <form className="work-controls" onSubmit={submit} noValidate>
        <Input
          type="number"
          label="Keep active for (days)"
          min={1}
          max={36500}
          value={draft}
          error={error || action.fields.days}
          onBlur={validate}
          onChange={(e) => setDraft(e.target.value)}
        />
        <Button type="submit" disabled={action.pending || Number(draft) === sheet.days}>
          Save retention age
        </Button>
        {(error || action.fields.days) && <p role="alert">Check the retention age.</p>}
        {confirm && (
          <ConfirmDialog
            open
            title="Change the retention age?"
            confirmLabel="Save age"
            cancelLabel="Keep current age"
            pending={action.pending}
            onClose={() => setConfirm(false)}
            onConfirm={() => {
              setConfirm(false);
              const days = Number(draft);
              void action.submit(
                () => officeRequest('retention', 'POST', { days, version: sheet.version }),
                'Retention age saved.',
                undefined,
                optimistic((current) => ({ ...current, days })),
              );
            }}
          >
            <p>
              At the next monthly run, entries older than {draft} days will move into the archive.
            </p>
          </ConfirmDialog>
        )}
        {action.feedback}
      </form>
    </>
  );
}
