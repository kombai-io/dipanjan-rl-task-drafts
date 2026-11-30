import { useWorkParams } from './work-params.ts';
import { apiPath } from '@st/shared/browser-clock';
import { useParams } from 'react-router-dom';
import { Button, Input, DataTable } from '@st/ui';
import { capacityEdit, type EventSeats, type RsvpEntry } from '@st/shared/contracts/office-work';
import {
  useWork,
  useWorkAction,
  useOptimisticWork,
  officeRequest,
  WorkState,
  useWorkForm,
} from './OfficeWork.tsx';
import { PageHeader } from '../catalog/records.tsx';
import { routes } from '../../routes.ts';
import { sentence } from '../../labels.ts';
import { OfficeDate, officeDate } from '../reports/operations-ui.tsx';
import '../content/content.css';
type Sheet = {
  summary: EventSeats;
  entries: RsvpEntry[];
  total: number;
  page: number;
  pageSize: number;
};
const figures = [
  ['capacity', 'Capacity'],
  ['confirmed', 'Confirmed'],
  ['waiting', 'Waiting'],
  ['checkedIn', 'Checked in'],
] as const;
function Capacity({ data, path }: { data: Sheet; path: string }) {
  const form = useWorkForm(
    { capacity: data.summary.capacity, revision: data.summary.revision },
    capacityEdit,
  );
  const action = useWorkAction();
  const optimistic = useOptimisticWork<Sheet>(path);
  return (
    <form
      className="work-controls content-capacity"
      noValidate
      onSubmit={(e) =>
        form.submit(
          e,
          (value) =>
            void action.submit(
              () =>
                officeRequest('work/events/' + data.summary.eventSlug + '/capacity', 'PUT', value),
              'Capacity saved.',
              undefined,
              optimistic((sheet) => ({
                ...sheet,
                summary: {
                  ...sheet.summary,
                  capacity: value.capacity,
                  remaining: Math.max(0, value.capacity - sheet.summary.confirmed),
                },
              })),
            ),
        )
      }
    >
      {form.summary}
      <Input
        label="Room capacity"
        type="number"
        min={1}
        max={1500}
        value={form.draft.capacity}
        error={form.errors.capacity || action.fields.capacity}
        onChange={(e) => form.change('capacity', Number(e.target.value))}
        onBlur={() => form.blur('capacity')}
      />
      <Button type="submit" disabled={action.pending}>
        Save capacity
      </Button>
      {action.feedback}
    </form>
  );
}
export function EventAttendance() {
  const { slug = '' } = useParams();
  const { view, onViewChange } = useWorkParams();
  const base = 'work/events/' + encodeURIComponent(slug);
  const queryParams = new URLSearchParams({
    page: String(view.page),
    pageSize: String(view.pageSize),
    dir: view.desc ? 'desc' : 'asc',
    q: view.q,
  });
  if (view.sort) queryParams.set('sort', view.sort);
  const path = base + '?' + queryParams;
  const query = useWork<Sheet>(path, true, base);
  const summary = query.data?.summary;
  return (
    <>
      <PageHeader
        title="Guest list"
        parent={{ to: routes.url('event', { slug }), label: summary?.eventTitle ?? 'Event' }}
      >
        {summary && (
          <p>
            {officeDate(summary.eventDate)}
            {summary.eventTime && ' · ' + summary.eventTime}
          </p>
        )}
      </PageHeader>
      <WorkState query={query} label="guest list">
        {(data) => (
          <>
            <div className="content-seats">
              <dl className="content-figures" aria-label="Attendance">
                {figures.map(([key, label]) => (
                  <div key={key}>
                    <dt className="micro">{label}</dt>
                    <dd>{data.summary[key]}</dd>
                  </div>
                ))}
              </dl>
              <Capacity key={data.summary.revision} data={data} path={path} />
            </div>
            <DataTable
              view={view}
              onViewChange={onViewChange}
              serverTotal={data.total}
              label="Bookings"
              hideLabel
              searchLabel="Search bookings"
              rows={data.entries}
              getKey={(row) => row.id}
              empty="There are no bookings for this event."
              action={
                <a
                  className="btn-outline"
                  href={apiPath('/api/office/' + base + '/export')}
                  download={slug + '-attendance.csv'}
                >
                  Export CSV
                </a>
              }
              columns={[
                { key: 'name', label: 'Guest', value: (r) => r.name },
                { key: 'email', label: 'Email', value: (r) => r.email },
                { key: 'guests', label: 'Guests', value: (r) => r.guests, num: true },
                { key: 'status', label: 'Booking', value: (r) => sentence(r.status) },
                {
                  key: 'checkedAt',
                  label: 'Checked in',
                  value: (r) => r.checkedAt || '—',
                  render: (r) => (r.checkedAt ? <OfficeDate at={r.checkedAt} withTime /> : '—'),
                },
              ]}
            />
          </>
        )}
      </WorkState>
    </>
  );
}
