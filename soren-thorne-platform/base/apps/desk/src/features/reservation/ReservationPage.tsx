import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button, Table } from '@st/ui';
import { now } from '@st/shared/browser-clock';
import type { ReservationItem } from '@st/shared/types';
import { ConfirmAction, DeskTime, PageHead, RequestFeedback } from '../../DeskParts.tsx';
import {
  EmptyDesk,
  Pager,
  pageOf,
  pageSettings,
  SortHeading,
  sortedRows,
  tableSort,
  useDeskParams,
  type DeskColumn,
} from '../../DeskLists.tsx';
import { DeskNotes } from '../../DeskNotes.tsx';
import { DeskRequestError, writeDesk, type Staff } from '../../api.ts';
import {
  deskDataKey,
  deskPathKey,
  pieceName,
  useCatalog,
  useDeskData,
  type ReservationDetail,
} from '../../desk-data.ts';
import { routes } from '../../routes.ts';

const actions = [
  {
    key: 'prepared',
    label: 'Prepared',
    field: 'preparedAt',
    success: 'Reservation marked prepared.',
    question: (ref: string) => 'Mark ' + ref + ' prepared?',
    confirm: 'Mark prepared',
  },
  {
    key: 'collected',
    label: 'Collected',
    field: 'collectedAt',
    success: 'Reservation marked collected.',
    question: (ref: string) => 'Mark ' + ref + ' collected?',
    confirm: 'Mark collected',
  },
  {
    key: 'released',
    label: 'Back to the floor',
    field: 'releasedAt',
    success: 'Remaining pieces returned to the floor.',
    question: (ref: string) => 'Return ' + ref + ' to the floor?',
    confirm: 'Return to the floor',
  },
] as const;
type Action = (typeof actions)[number];

const events: Record<string, string> = {
  prepared: 'Marked prepared',
  collected: 'Marked collected',
  released: 'Returned to the floor',
  'line.prepared': 'Marked a line prepared',
  'line.collected': 'Marked a line collected',
  'line.released': 'Returned a line to the floor',
  'ready-text.resent': 'Resent the ready text',
  'ready-text.failed': 'Ready text delivery failed',
  'note.edited': 'Edited a note',
  'note.added': 'Added a note',
};

function isOpen(line: ReservationItem) {
  return !line.collectedAt && !line.releasedAt && !line.cancelledAt;
}

export function ReservationPage({ at, refCode, user }: { at: Date; refCode: string; user: Staff }) {
  const path = '/api/desk/reservations/' + encodeURIComponent(refCode);
  const recordMessage = 'Could not load this reservation.';
  const record = useDeskData<ReservationDetail>(path, at, recordMessage);
  const catalog = useCatalog(at);
  const names = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));
  const client = useQueryClient();
  const key = deskPathKey(path, at, recordMessage);
  const [confirmation, setConfirmation] = useState<Action>();
  const mark = useMutation({
    mutationFn: (action: Action) =>
      writeDesk(
        path + '/' + action.key,
        now(),
        'Could not update this reservation. Check the lines and try again.',
      ),
    onMutate: async (action) => {
      await client.cancelQueries({ queryKey: key });
      const before = client.getQueryData<ReservationDetail>(key);
      const optimisticTime = now().toISOString();
      client.setQueryData<ReservationDetail>(
        key,
        (previous) =>
          previous && {
            ...previous,
            reservation: {
              ...previous.reservation,
              items: previous.reservation.items.map((line) =>
                isOpen(line) && !line[action.field]
                  ? { ...line, [action.field]: optimisticTime }
                  : line,
              ),
            },
          },
      );
      return { before };
    },
    onError: (_problem, _action, state) => {
      if (state?.before) client.setQueryData(key, state.before);
    },
    onSettled: () => client.invalidateQueries({ queryKey: deskDataKey }),
  });
  const resend = useMutation({
    mutationFn: () =>
      writeDesk<{ id: string; status: 'sent' | 'failed' }>(
        path + '/resend-ready',
        now(),
        'Could not send the ready text. Try again.',
      ),
    onSuccess: () =>
      client.invalidateQueries({
        predicate: (query) => String(query.queryKey[2]).startsWith(path + '/activity'),
      }),
  });
  const { params, update } = useDeskParams();
  const { page, limit } = pageSettings(params, 'lines');
  const sort = tableSort(params, { key: '', direction: 'asc' }, 'lines');
  const columns: DeskColumn<ReservationItem>[] = [
    { key: 'piece', label: 'Piece', value: (line) => pieceName(line.slug, names) },
    { key: 'size', label: 'Size', value: (line) => line.size },
    { key: 'qty', label: 'Qty', value: (line) => line.qty, num: true },
    ...actions.map(({ field, label }) => ({
      key: field,
      label,
      value: (line: ReservationItem) => line[field] ?? '',
    })),
    { key: 'cancelledAt', label: 'Cancelled', value: (line) => line.cancelledAt ?? '' },
  ];

  const missing = record.error instanceof DeskRequestError && record.error.status === 404;
  return (
    <>
      <PageHead
        title={
          record.data ? record.data.reservation.ref + ' · ' + record.data.reservation.name : refCode
        }
        back={{ to: routes.url('today'), label: 'Back to Today' }}
      >
        {record.data && (
          <Link
            className="btn-outline desk-no-print"
            to={routes.url('slip', { ref: record.data.reservation.ref })}
          >
            Print hold slip
          </Link>
        )}
      </PageHead>
      <RequestFeedback
        pending={record.isPending}
        label="Loading reservation…"
        error={missing ? null : record.error}
        retry={record.refetch}
      />
      {missing && (
        <EmptyDesk
          action={
            <>
              <Link className="btn-outline" to={routes.url('today')}>
                Back to Today
              </Link>
              <Link className="link-under" to={routes.url('customers')}>
                Look up a customer
              </Link>
            </>
          }
        >
          {record.error?.message}
        </EmptyDesk>
      )}
      <RequestFeedback error={catalog.error} retry={catalog.refetch} label="Loading pieces…" />
      {record.data &&
        (() => {
          const { reservation, notes, ready, holdEnds } = record.data;
          const open = reservation.items.filter(isOpen);
          const shown = pageOf(sortedRows(reservation.items, columns, sort), page, limit);
          const readyToSend = Boolean(reservation.phone && open.some((line) => line.preparedAt));
          return (
            <>
              <div className="desk-details">
                <section aria-labelledby="reservation-contact">
                  <h2 id="reservation-contact" className="h-section">
                    Customer
                  </h2>
                  <p>
                    <Link
                      className="link-under"
                      to={
                        routes.url('customers') +
                        '?' +
                        new URLSearchParams({ q: reservation.phone })
                      }
                    >
                      {reservation.name}
                    </Link>
                  </p>
                  <p className="desk-contact">
                    <a className="link-under" href={'tel:' + reservation.phone}>
                      Call {reservation.phone}
                    </a>
                    <a className="link-under" href={'sms:' + reservation.phone}>
                      Text {reservation.phone}
                    </a>
                  </p>
                  {reservation.email && (
                    <p>
                      <a className="link-under" href={'mailto:' + reservation.email}>
                        {reservation.email}
                      </a>
                    </p>
                  )}
                </section>
                <section aria-labelledby="reservation-hold">
                  <h2 id="reservation-hold" className="h-section">
                    Pickup
                  </h2>
                  <dl className="desk-facts">
                    <dt>Reserved</dt>
                    <dd>
                      <DeskTime at={reservation.createdAt} />
                    </dd>
                    <dt>Collection choice</dt>
                    <dd className="mono">{reservation.when}</dd>
                    <dt>Ready from</dt>
                    <dd>
                      <DeskTime at={ready} />
                    </dd>
                    <dt>Hold ends</dt>
                    <dd>
                      <DeskTime at={holdEnds} />
                    </dd>
                  </dl>
                </section>
              </div>
              <section className="desk-section" aria-labelledby="reservation-lines">
                <h2 className="h-section" id="reservation-lines">
                  Lines
                </h2>
                {shown.rows.length ? (
                  <div className="desk-table-scroll">
                    <Table caption="Reservation lines" density="compact" className="desk-table">
                      <thead>
                        <tr>
                          {columns.map((column) => (
                            <SortHeading
                              key={column.key}
                              column={column}
                              sort={sort}
                              update={update}
                              prefix="lines"
                            />
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {shown.rows.map((line) => (
                          <tr key={line.id}>
                            <th scope="row">{pieceName(line.slug, names)}</th>
                            <td>{line.size}</td>
                            <td className="num">{line.qty}</td>
                            {[
                              line.preparedAt,
                              line.collectedAt,
                              line.releasedAt,
                              line.cancelledAt,
                            ].map((stamp, index) => (
                              <td key={index}>{stamp ? <DeskTime at={stamp} /> : '—'}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                ) : (
                  <EmptyDesk
                    action={
                      <Link className="link-under" to={routes.url('today')}>
                        Back to Today
                      </Link>
                    }
                  >
                    There are no lines on this reservation.
                  </EmptyDesk>
                )}
                {reservation.items.length > limit && (
                  <Pager
                    total={reservation.items.length}
                    page={shown.current}
                    limit={limit}
                    update={update}
                    label="Reservation lines"
                    prefix="lines"
                  />
                )}
                <div className="desk-form-row desk-actions" aria-label="Reservation actions">
                  {actions.map((action) => (
                    <Button
                      key={action.key}
                      variant={action.key === 'prepared' ? 'solid' : 'outline'}
                      disabled={
                        mark.isPending ||
                        open.length === 0 ||
                        (action.key === 'prepared' && open.every((line) => line.preparedAt))
                      }
                      onClick={() => setConfirmation(action)}
                    >
                      {action.label}
                    </Button>
                  ))}
                  <Button
                    variant="outline"
                    disabled={!readyToSend || resend.isPending || mark.isPending}
                    aria-describedby={!readyToSend ? 'resend-help' : undefined}
                    onClick={() => resend.mutate()}
                  >
                    Resend ready text
                  </Button>
                </div>
                {!readyToSend && (
                  <p className="micro" id="resend-help">
                    Available when a prepared piece is still on hold.
                  </p>
                )}
                {mark.isSuccess && (
                  <p className="desk-toast" role="status">
                    {mark.variables.success}
                  </p>
                )}
                {resend.data?.status === 'sent' && (
                  <p className="desk-toast" role="status">
                    Ready text sent.
                  </p>
                )}
                {resend.data?.status === 'failed' && (
                  <p role="alert">
                    The ready text could not be sent. It is in the send log for retry.
                  </p>
                )}
                <RequestFeedback error={mark.error} label="" />
                <RequestFeedback error={resend.error} label="" />
              </section>
              <DeskNotes
                path={path + '/notes'}
                notes={notes}
                user={user}
                at={now().toISOString()}
                onChange={(next) => {
                  client.setQueryData<ReservationDetail>(
                    key,
                    (current) => current && { ...current, notes: next },
                  );
                  void client.invalidateQueries({
                    predicate: (query) => String(query.queryKey[2]).startsWith(path + '/activity'),
                  });
                }}
              />
            </>
          );
        })()}
      {record.data && <Activity path={path} at={at} />}
      {confirmation && (
        <ConfirmAction
          title={confirmation.question(refCode)}
          confirm={confirmation.confirm}
          onClose={() => setConfirmation(undefined)}
          onConfirm={() => {
            mark.mutate(confirmation);
            setConfirmation(undefined);
          }}
        >
          Apply this action to all open lines on the reservation.
        </ConfirmAction>
      )}
    </>
  );
}

function Activity({ path, at }: { path: string; at: Date }) {
  const { params, update } = useDeskParams();
  const { page, limit } = pageSettings(params, 'activity');
  const data = useDeskData<{
    entries: { id: number; action: string; actor: string; name: string | null; at: string }[];
    total: number;
  }>(
    path + '/activity?page=' + page + '&limit=' + limit,
    at,
    'Could not load the activity history.',
  );
  return (
    <section className="desk-section" aria-labelledby="reservation-activity">
      <h2 id="reservation-activity" className="h-section">
        Activity history
      </h2>
      <RequestFeedback
        pending={data.isPending}
        error={data.error}
        retry={data.refetch}
        label="Loading activity…"
      />
      {data.data &&
        (data.data.total ? (
          <>
            <ol className="desk-notes">
              {data.data.entries.map((entry) => (
                <li key={entry.id}>
                  <strong>{events[entry.action] ?? entry.action}</strong>
                  <p>
                    {entry.name ?? entry.actor} · <DeskTime at={entry.at} />
                  </p>
                </li>
              ))}
            </ol>
            <Pager
              total={data.data.total}
              page={page}
              limit={limit}
              update={update}
              label="Activity history"
              prefix="activity"
            />
          </>
        ) : (
          <EmptyDesk>No desk actions recorded yet.</EmptyDesk>
        ))}
    </section>
  );
}
