import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button, Input } from '@st/ui';
import { walkInInput } from '@st/shared/contracts/desk-operations';
import type { EventSeats, RsvpEntry } from '@st/shared/contracts/office-work';
import { DeskDate, DeskTime, PageHead, RequestFeedback } from '../../DeskParts.tsx';
import { deskDataKey, deskPathKey, useDeskData } from '../../desk-data.ts';
import { routes } from '../../routes.ts';
import {
  CounterNotice,
  CounterTable,
  deskNumber,
  errorsFor,
  FormProblem,
  serverFields,
  useCounterPage,
  useCounterWrite,
  type CounterPage,
  type FieldErrors,
} from '../operations/CounterViews.tsx';

const root = '/api/desk/events';
const attendanceError = 'Could not load the event door list.';
type Attendance = CounterPage<RsvpEntry> & { summary: EventSeats };
const timeLabel = (time: string) => (time.includes(':') ? time : time.trim());

type NextEvent = { slug: string; title: string; date: string; time: string };

export function DeskEventsPage({ at }: { at: Date }) {
  const list = useCounterPage<EventSeats>(root, at, 'Could not load today’s events.', {}, 'time');
  const quiet = list.data.data?.unfiltered === 0;
  const next = useDeskData<NextEvent[]>(
    root + '/next',
    at,
    'Could not load the next events.',
    quiet,
  );
  return (
    <>
      <PageHead title="Today’s events" />
      <CounterTable
        label="Events"
        list={list}
        loading="Loading today’s events…"
        getKey={(row) => row.eventSlug}
        empty="There are no events at this shop today."
        columns={[
          {
            key: 'name',
            label: 'Event',
            cell: (row) => (
              <Link
                className="link-under"
                data-desk-row
                to={routes.url('deskEvent', { slug: row.eventSlug })}
              >
                {row.eventTitle}
              </Link>
            ),
          },
          { key: 'time', label: 'Starts', cell: (row) => timeLabel(row.eventTime) },
          { key: 'capacity', label: 'Capacity', cell: (row) => row.capacity, num: true },
          {
            key: 'confirmed',
            label: 'Confirmed seats',
            cell: (row) => row.confirmed,
            num: true,
          },
          { key: 'checked', label: 'Checked in', cell: (row) => row.checkedIn, num: true },
        ]}
      />
      {quiet && (
        <section className="desk-section" aria-labelledby="next-events">
          <h2 id="next-events" className="h-section">
            Coming up at this shop
          </h2>
          <RequestFeedback
            pending={next.isPending}
            error={next.error}
            retry={next.refetch}
            label="Loading the next events…"
          />
          {next.data &&
            (next.data.length ? (
              <ol className="desk-notes">
                {next.data.map((event) => (
                  <li key={event.slug}>
                    <strong>{event.title}</strong>
                    <p className="desk-meta">
                      <DeskDate day={event.date} /> · {timeLabel(event.time)}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="desk-hint">Nothing else is planned at this shop yet.</p>
            ))}
        </section>
      )}
    </>
  );
}

export function DeskEventPage({ at, slug }: { at: Date; slug: string }) {
  const path = root + '/' + encodeURIComponent(slug);
  const list = useCounterPage<RsvpEntry, { summary: EventSeats }>(
    path,
    at,
    attendanceError,
    {},
    'name',
  );
  const client = useQueryClient();
  const queryKey = deskPathKey(list.queryPath, at, attendanceError);
  const write = useCounterWrite();
  const [checked, setChecked] = useState('');
  const seat = list.data.data?.summary;
  const mark = useMutation({
    mutationFn: (entry: RsvpEntry) =>
      write<RsvpEntry>(
        path + '/check-in/' + encodeURIComponent(entry.id),
        {},
        'Could not check in this guest.',
      ),
    onMutate: async (entry) => {
      await client.cancelQueries({ queryKey });
      const before = client.getQueryData<Attendance>(queryKey);
      if (before)
        client.setQueryData<Attendance>(queryKey, {
          ...before,
          summary: { ...before.summary, checkedIn: before.summary.checkedIn + entry.guests },
          rows: before.rows.map((row) =>
            row.id === entry.id ? { ...row, checkedAt: new Date().toISOString() } : row,
          ),
        });
      return { before, queryKey };
    },
    onError: (_problem, _entry, context) => {
      if (context?.before) client.setQueryData(context.queryKey, context.before);
    },
    onSuccess: (after) => {
      setChecked(after.name + ' checked in.');
      void client.invalidateQueries({ queryKey: deskDataKey });
    },
  });

  return (
    <>
      <PageHead
        title={seat?.eventTitle ?? 'Event check-in'}
        back={{ to: routes.url('deskEvents'), label: 'Back to today’s events' }}
      />
      {seat && (
        <>
          <p className="desk-hint desk-event-when">
            <DeskDate day={seat.eventDate} /> · {timeLabel(seat.eventTime)}
          </p>
          <dl className="desk-counter-summary" aria-live="polite">
            <div>
              <dt>Capacity</dt>
              <dd>{seat.capacity}</dd>
            </div>
            <div>
              <dt>Confirmed seats</dt>
              <dd>{seat.confirmed}</dd>
            </div>
            <div>
              <dt>Checked in</dt>
              <dd>{seat.checkedIn}</dd>
            </div>
          </dl>
          {seat.waiting > 0 && <p className="desk-hint">{seat.waiting} on the waitlist</p>}
        </>
      )}
      {checked && <CounterNotice>{checked}</CounterNotice>}
      <RequestFeedback error={mark.error} label="" />
      <CounterTable
        label="Door list"
        list={list}
        loading="Loading door list…"
        getKey={(row) => row.id}
        empty="There are no RSVPs on this door list yet."
        action={
          <Button
            variant="outline"
            onClick={() => document.getElementById('walk-in-name')?.focus()}
          >
            Record a walk-in
          </Button>
        }
        columns={[
          {
            key: 'name',
            label: 'Guest',
            cell: (row) => (
              <>
                {row.name}
                {row.email && <span className="desk-guest-email">{row.email}</span>}
              </>
            ),
          },
          { key: 'guests', label: 'Seats', cell: (row) => row.guests, num: true },
          {
            key: 'status',
            label: 'Booking',
            cell: (row) => (row.status === 'waitlisted' ? 'Waitlist' : 'Confirmed'),
          },
          {
            key: 'checkIn',
            label: 'Check-in',
            cell: (row) =>
              row.checkedAt ? (
                <DeskTime at={row.checkedAt} />
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  data-desk-row
                  aria-label={'Check in ' + row.name}
                  disabled={mark.isPending || row.status !== 'confirmed'}
                  onClick={() => mark.mutate(row)}
                >
                  {row.status === 'waitlisted' ? 'Waitlisted' : 'Check in'}
                </Button>
              ),
          },
        ]}
      />
      {seat && <WalkIn path={path} seats={Math.max(0, seat.capacity - seat.confirmed)} />}
    </>
  );
}

function WalkIn({ path, seats }: { path: string; seats: number }) {
  const [name, setName] = useState('');
  const [guests, setGuests] = useState('1');
  const [fields, setFields] = useState<FieldErrors>({});
  const write = useCounterWrite();
  const client = useQueryClient();
  const walk = useMutation({
    mutationFn: (data: { name: string; guests: number }) =>
      write<RsvpEntry>(path + '/walk-in', data, 'Could not add this walk-in.'),
    onError: (error) => setFields(serverFields(error)),
    onSuccess: () => {
      setName('');
      setGuests('1');
      setFields({});
      void client.invalidateQueries({ queryKey: deskDataKey });
    },
  });
  function validate() {
    const parsed = walkInInput.safeParse({ name, guests: deskNumber(guests) });
    const errors = parsed.success ? {} : errorsFor(parsed.error);
    if (Number(guests) > seats) errors.guests = 'Only ' + seats + ' places are available.';
    if (!name.trim()) errors.name = 'Enter the guest’s name.';
    setFields(errors);
    return parsed.success && !Object.keys(errors).length ? parsed.data : undefined;
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = validate();
    if (data) walk.mutate(data);
  }
  return (
    <section className="desk-section desk-results" aria-labelledby="walk-in">
      <h2 id="walk-in" className="h-section">
        Walk-ins
      </h2>
      {seats === 0 && (
        <p id="event-capacity" className="desk-hint">
          This event is full. Walk-ins are closed.
        </p>
      )}
      <form className="desk-form-row" onSubmit={submit} noValidate>
        <FormProblem fields={fields} error={walk.error} />
        <Input
          id="walk-in-name"
          label="Guest name"
          value={name}
          maxLength={160}
          disabled={walk.isPending || !seats}
          error={fields.name}
          onBlur={validate}
          onChange={(event) => {
            setName(event.target.value);
            walk.reset();
          }}
        />
        <Input
          label="Seats including guest"
          type="number"
          value={guests}
          min={1}
          max={Math.min(12, seats)}
          disabled={walk.isPending || !seats}
          error={fields.guests}
          onBlur={validate}
          onChange={(event) => {
            setGuests(event.target.value);
            walk.reset();
          }}
        />
        <Button
          type="submit"
          disabled={walk.isPending || !seats}
          aria-describedby={!seats ? 'event-capacity' : undefined}
        >
          {walk.isPending ? 'Checking in…' : 'Add and check in walk-in'}
        </Button>
      </form>
      {walk.data && <CounterNotice>{walk.data.name} checked in as a walk-in.</CounterNotice>}
    </section>
  );
}
