import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button, Input, Select } from '@st/ui';
import { now } from '@st/shared/browser-clock';
import type { Reservation } from '@st/shared/types';
import { readDesk, writeDesk } from '../../api.ts';
import {
  ConfirmAction,
  LinesTable,
  PageHead,
  RequestFeedback,
  lineColumns,
  plural,
} from '../../DeskParts.tsx';
import {
  EmptyDesk,
  Pager,
  pageOf,
  pageSettings,
  sortedRows,
  tableSort,
  useDeskParams,
} from '../../DeskLists.tsx';
import { deskDataKey, deskPathKey, useCatalog, type ReportLine } from '../../desk-data.ts';
import { routes } from '../../routes.ts';
import { groupQueue, sections, type TodayFacts } from './queue.ts';

const queuePath = '/api/desk/queue';
const timesPath = '/api/desk/today';
type BulkResult = { updated: string[]; failed: { ref: string; message: string }[] };

export function TodayPage({ at }: { at: Date }) {
  const client = useQueryClient();
  const queueKey = deskPathKey(queuePath, at);
  const { params, update } = useDeskParams();
  const section = sections.find((candidate) => candidate.key === params.get('tab')) ?? sections[0];
  const query = (params.get('q') ?? '').slice(0, 120);
  const { page, limit } = pageSettings(params);
  const sort = tableSort(params, {
    key: 'time',
    direction: section.key === 'collected' ? 'desc' : 'asc',
  });
  const [selected, setSelected] = useState<string[]>([]);
  const [confirm, setConfirm] = useState(false);
  const [since, setSince] = useState(Date.now);

  const queue = useQuery({
    queryKey: queueKey,
    queryFn: ({ signal }) =>
      readDesk<Reservation[]>(queuePath, now(), 'Could not load the reservation queue.', signal),
    retry: false,
  });
  const facts = useQuery({
    queryKey: deskPathKey(timesPath, at),
    queryFn: ({ signal }) =>
      readDesk<TodayFacts>(timesPath, now(), 'Could not load hold and collection times.', signal),
    retry: false,
  });

  const atStamp = at.getTime();
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'hidden') return;
      const current = now();
      const keyTime = new Date(atStamp);
      void Promise.allSettled([
        client.fetchQuery({
          queryKey: deskPathKey(queuePath, keyTime),
          queryFn: ({ signal }) =>
            readDesk<Reservation[]>(
              queuePath,
              current,
              'Could not load the reservation queue.',
              signal,
              true,
            ),
          retry: false,
        }),
        client.fetchQuery({
          queryKey: deskPathKey(timesPath, keyTime),
          queryFn: ({ signal }) =>
            readDesk<TodayFacts>(
              timesPath,
              current,
              'Could not load hold and collection times.',
              signal,
              true,
            ),
          retry: false,
        }),
      ]).then(() => setSince(Date.now()));
    }, 60_000);
    const count = window.setInterval(() => setSince(Date.now()), 15_000);
    return () => {
      window.clearInterval(timer);
      window.clearInterval(count);
    };
  }, [atStamp, client]);

  const catalog = useCatalog(at);
  const names = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));
  const bulk = useMutation({
    mutationFn: (refs: string[]) =>
      writeDesk<BulkResult>(
        '/api/desk/reservations/bulk-prepared',
        now(),
        'Could not prepare these reservations.',
        { refs },
      ),
    onMutate: async (refs) => {
      await client.cancelQueries({ queryKey: queueKey });
      const before = client.getQueryData<Reservation[]>(queueKey);
      const timestamp = facts.data?.asOf ?? new Date().toISOString();
      client.setQueryData<Reservation[]>(queueKey, (rows) =>
        rows?.map((row) =>
          refs.includes(row.ref)
            ? {
                ...row,
                items: row.items.map((item) =>
                  item.preparedAt || item.collectedAt || item.releasedAt || item.cancelledAt
                    ? item
                    : { ...item, preparedAt: timestamp },
                ),
              }
            : row,
        ),
      );
      return { before };
    },
    onError: (_error, _refs, state) => {
      if (state?.before) client.setQueryData(queueKey, state.before);
    },
    onSuccess: ({ updated, failed }, _refs, state) => {
      if (failed.length) {
        const rejected = new Set(failed.map((entry) => entry.ref));
        const originals = new Map(state?.before?.map((row) => [row.ref, row]));
        client.setQueryData<Reservation[]>(queueKey, (rows) =>
          rows?.map((row) => (rejected.has(row.ref) ? (originals.get(row.ref) ?? row) : row)),
        );
      }
      setSelected((refs) => refs.filter((ref) => !updated.includes(ref)));
    },
    onSettled: () => client.invalidateQueries({ queryKey: deskDataKey }),
  });

  const timed = facts.data;
  const needsTimes = queue.data?.some((row) => timed && !timed.holdEnds[row.ref]);
  const groups = timed
    ? groupQueue(queue.data?.filter((row) => timed.holdEnds[row.ref]) ?? [], timed)
    : null;
  const lines: ReportLine[] =
    groups?.[section.key].map((line) => ({ ...line, actionAt: line.actionAt.toISOString() })) ?? [];
  const term = query.trim().toLowerCase();
  const matches = term
    ? lines.filter((row) => (row.ref + ' ' + row.customer).toLowerCase().includes(term))
    : lines;
  const columns = lineColumns(names, section.time);
  columns.push({
    key: 'ready',
    label: 'Ready time',
    value: (row) => Date.parse(timed?.readyTimes?.[row.ref] ?? row.actionAt),
  });
  const shown = pageOf(sortedRows(matches, columns, sort), page, limit);
  const shownRefs = [...new Set(shown.rows.map((row) => row.ref))];
  const allChecked = shownRefs.length > 0 && shownRefs.every((ref) => selected.includes(ref));
  const activeRefs = selected.filter((ref) => groups?.prepare.some((row) => row.ref === ref));
  const age = Math.max(0, (since - Math.min(queue.dataUpdatedAt, facts.dataUpdatedAt)) / 1000);
  const selectionEnabled = section.key === 'prepare';

  function toggle(ref: string) {
    setSelected((current) =>
      current.includes(ref)
        ? current.filter((entry) => entry !== ref)
        : [...current, ref].slice(0, 50),
    );
  }

  return (
    <>
      <PageHead title="Today" date={timed && new Date(timed.asOf)}>
        <Link className="btn-outline" to={routes.url('picklist')}>
          Printable pick list
        </Link>
      </PageHead>
      <RequestFeedback
        pending={queue.isPending}
        error={timed ? null : queue.error}
        retry={queue.refetch}
        label="Loading reservations…"
      />
      <RequestFeedback
        pending={facts.isPending}
        error={facts.error}
        retry={facts.refetch}
        label="Loading hold times…"
      />
      <RequestFeedback error={catalog.error} retry={catalog.refetch} label="Loading pieces…" />
      {needsTimes && (
        <RequestFeedback
          label=""
          error={
            new Error(
              'Some reservations arrived while the queue was loading. Refresh their hold times.',
            )
          }
          retry={facts.refetch}
        />
      )}
      {!timed && facts.isError && queue.data && (
        <UntimedQueue reservations={queue.data} names={names} />
      )}
      {groups && (queue.data || queue.isError) && (
        <>
          <nav className="desk-summary" aria-label="Today’s queue">
            {sections.map(({ key, title }) => {
              const next = new URLSearchParams(params);
              next.set('tab', key);
              next.delete('page');
              next.delete('sort');
              next.delete('direction');
              return (
                <Link
                  to={{ search: next.toString() }}
                  aria-current={key === section.key ? 'page' : undefined}
                  key={key}
                >
                  <span className="desk-count">
                    {queue.isError && key !== 'collected' ? '—' : groups[key].length}
                  </span>
                  <span className="micro">{title}</span>
                </Link>
              );
            })}
          </nav>
          <section className="desk-section" aria-labelledby="today-section">
            <h2 className="h-section" id="today-section">
              {section.title}
            </h2>
            <div className="desk-form-row desk-list-tools">
              <Input
                label="Search by customer or reference"
                type="search"
                data-desk-search
                value={query}
                maxLength={120}
                onChange={(event) => update({ q: event.target.value, page: null }, true)}
              />
              <Select
                label="Sort queue"
                value={sort.key === 'ready' ? 'ready' : sort.key === 'time' ? 'time' : 'column'}
                onChange={(event) =>
                  update({
                    sort: event.target.value,
                    direction: section.key === 'collected' ? 'desc' : 'asc',
                    page: null,
                  })
                }
              >
                <option value="time">
                  {section.key === 'collected' ? 'Collection time' : 'Hold end'}
                </option>
                <option value="ready">Ready time</option>
                <option value="column" disabled>
                  Table column
                </option>
              </Select>
              <p className="micro desk-list-status" aria-live="polite">
                {queue.isFetching || facts.isFetching
                  ? 'Updating queue…'
                  : queue.data && !queue.isError && !facts.isError
                    ? age < 60
                      ? 'Updated just now'
                      : 'Updated ' + Math.floor(age / 60) + ' min ago'
                    : 'Queue update incomplete'}
              </p>
            </div>
            {selectionEnabled && Boolean(lines.length) && (
              <div className="desk-form-row desk-actions">
                <Button
                  disabled={!activeRefs.length || bulk.isPending}
                  onClick={() => setConfirm(true)}
                >
                  Mark prepared {activeRefs.length ? '(' + activeRefs.length + ')' : ''}
                </Button>
                <span aria-live="polite">{plural(activeRefs.length, 'reservation')} selected</span>
                <span className="desk-hint">Up to 50 at a time</span>
              </div>
            )}
            {bulk.data?.updated.length ? (
              <p className="desk-toast" role="status">
                Marked {bulk.data.updated.length}{' '}
                {bulk.data.updated.length === 1 ? 'reservation' : 'reservations'} prepared.
              </p>
            ) : null}
            {bulk.data?.failed.length ? (
              <ul className="desk-feedback" role="alert">
                {bulk.data.failed.map((entry) => (
                  <li key={entry.ref}>
                    {entry.ref} · {entry.message}
                  </li>
                ))}
              </ul>
            ) : null}
            <RequestFeedback error={bulk.error} label="" />
            {section.key !== 'collected' && (
              <RequestFeedback error={queue.error} retry={queue.refetch} label="" />
            )}
            {!matches.length && (!queue.isError || section.key === 'collected') && (
              <EmptyDesk
                action={
                  term ? (
                    <Button variant="outline" onClick={() => update({ q: null, page: null })}>
                      Clear search
                    </Button>
                  ) : (
                    <Link className="link-under" to={routes.url('picklist')}>
                      Open the pick list
                    </Link>
                  )
                }
              >
                {term && lines.length ? 'No reservations match this search.' : section.empty}
              </EmptyDesk>
            )}
            <LinesTable
              title={section.title}
              lines={shown.rows}
              names={names}
              time={section.time}
              sort={sort}
              update={update}
              controlHeader={
                selectionEnabled && (
                  <input
                    type="checkbox"
                    aria-label="Select reservations on this page"
                    checked={allChecked}
                    disabled={bulk.isPending}
                    onChange={() =>
                      setSelected((current) =>
                        allChecked
                          ? current.filter((ref) => !shownRefs.includes(ref))
                          : [...new Set([...current, ...shownRefs])].slice(0, 50),
                      )
                    }
                  />
                )
              }
              control={(row) => (
                <input
                  type="checkbox"
                  aria-label={'Select reservation ' + row.ref}
                  checked={selected.includes(row.ref)}
                  disabled={
                    bulk.isPending || (!selected.includes(row.ref) && selected.length >= 50)
                  }
                  onChange={() => toggle(row.ref)}
                />
              )}
            />
            {matches.length > 0 && (
              <Pager
                total={matches.length}
                page={shown.current}
                limit={limit}
                update={update}
                label={section.title}
              />
            )}
          </section>
        </>
      )}
      {confirm && (
        <ConfirmAction
          title="Mark selected reservations prepared?"
          confirm="Mark these prepared"
          onClose={() => setConfirm(false)}
          onConfirm={() => {
            setConfirm(false);
            bulk.mutate(activeRefs);
          }}
        >
          Mark all open lines on {activeRefs.length} selected{' '}
          {activeRefs.length === 1 ? 'reservation' : 'reservations'} prepared.
        </ConfirmAction>
      )}
    </>
  );
}

function UntimedQueue({
  reservations,
  names,
}: {
  reservations: Reservation[];
  names: ReadonlyMap<string, string>;
}) {
  const { params, update } = useDeskParams();
  const { page, limit } = pageSettings(params);
  const sort = tableSort(params, { key: 'ref', direction: 'asc' });
  const lines = reservations.flatMap((reservation) =>
    reservation.items
      .filter((item) => !item.collectedAt && !item.releasedAt && !item.cancelledAt)
      .map((item) => ({
        ref: reservation.ref,
        customer: reservation.name,
        item,
        actionAt: reservation.createdAt,
      })),
  );
  const query = (params.get('q') ?? '').slice(0, 120);
  const term = query.trim().toLowerCase();
  const matches = lines.filter((line) =>
    (line.ref + ' ' + line.customer).toLowerCase().includes(term),
  );
  const shown = pageOf(
    sortedRows(
      matches,
      lineColumns(names, '').filter((column) => column.key !== 'time'),
      sort,
    ),
    page,
    limit,
  );

  return (
    <section className="desk-section" aria-labelledby="untimed-queue">
      <h2 id="untimed-queue" className="h-section">
        Open reservations
      </h2>
      {lines.length > 0 && (
        <div className="desk-form-row desk-list-tools">
          <Input
            label="Search by customer or reference"
            type="search"
            data-desk-search
            value={query}
            maxLength={120}
            onChange={(event) => update({ q: event.target.value, page: null }, true)}
          />
        </div>
      )}
      <LinesTable
        title="Open reservations"
        lines={shown.rows}
        names={names}
        time=""
        hideTime
        sort={sort}
        update={update}
        empty={
          lines.length
            ? {
                message: 'No reservations match this search.',
                action: (
                  <Button variant="outline" onClick={() => update({ q: null, page: null })}>
                    Clear search
                  </Button>
                ),
              }
            : {
                message: 'No reservations are open.',
                action: (
                  <Link className="link-under" to={routes.url('picklist')}>
                    Open the pick list
                  </Link>
                ),
              }
        }
      />
      {matches.length > 0 && (
        <Pager
          total={matches.length}
          page={shown.current}
          limit={limit}
          update={update}
          label="Open reservations"
        />
      )}
    </section>
  );
}
