import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button, Input, Select } from '@st/ui';
import { apiPath, now } from '@st/shared/browser-clock';
import { deskDayQuery } from '@st/shared/contracts/desk';
import {
  ConfirmAction,
  dateLabel,
  dayDate,
  deskDayKey,
  lineColumns,
  LinesTable,
  PageHead,
  plural,
  RequestFeedback,
  shortDateLabel,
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
import {
  deskDataKey,
  deskPathKey,
  pieceName,
  type ReportLine,
  useCatalog,
  useDeskData,
} from '../../desk-data.ts';
import { DeskRequestError, writeDesk, type Staff } from '../../api.ts';
import { routes } from '../../routes.ts';
import { slipPath } from '../slips/HoldSlip.tsx';

type Lines = { asOf: string; lines: ReportLine[] };
const daySections = [
  {
    key: 'reserved',
    title: 'Reserved',
    time: 'Reserved at',
    empty: 'No lines reserved on this date.',
  },
  {
    key: 'collected',
    title: 'Collected',
    time: 'Collected at',
    empty: 'No lines collected on this date.',
  },
  {
    key: 'released',
    title: 'Released',
    time: 'Released at',
    empty: 'No lines released on this date.',
  },
] as const;
type Day = {
  asOf: string;
  date: string;
  groups: Record<(typeof daySections)[number]['key'], ReportLine[]>;
};

const railPath = '/api/desk/rail';
const railMessage = 'Could not load the hold rail.';

function matchesSearch(row: ReportLine, term: string, names: ReadonlyMap<string, string>) {
  return [row.ref, row.customer, pieceName(row.item.slug, names), row.item.size].some((value) =>
    value.toLowerCase().includes(term),
  );
}

function holdDay(iso: string) {
  return deskDayKey(new Date(iso));
}

function byHoldDay(lines: ReportLine[]) {
  const groups = new Map<string, ReportLine[]>();
  for (const line of lines) {
    const day = holdDay(line.actionAt);
    const group = groups.get(day);
    if (group) group.push(line);
    else groups.set(day, [line]);
  }
  return groups;
}

export function HoldRailPage({ at, user }: { at: Date; user: Staff }) {
  const rail = useDeskData<Lines>(railPath, at, railMessage);
  const catalog = useCatalog(at);
  const names = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));
  const [confirmation, setConfirmation] = useState<string>();
  const [slipRefs, setSlipRefs] = useState<string[]>([]);
  const client = useQueryClient();
  const cacheKey = deskPathKey(railPath, at, railMessage);
  const release = useMutation({
    mutationFn: (ref: string) =>
      writeDesk(
        railPath + '/' + encodeURIComponent(ref) + '/release',
        now(),
        'Could not release this reservation.',
      ),
    onMutate: async (ref) => {
      await client.cancelQueries({ queryKey: cacheKey });
      const before = client.getQueryData<Lines>(cacheKey);
      client.setQueryData<Lines>(
        cacheKey,
        (current) =>
          current && { ...current, lines: current.lines.filter((line) => line.ref !== ref) },
      );
      return { before };
    },
    onError: (_error, _ref, state) => {
      if (state?.before) client.setQueryData(cacheKey, state.before);
    },
    onSettled: () => client.invalidateQueries({ queryKey: deskDataKey }),
  });
  const { params, update } = useDeskParams();
  const { page, limit } = pageSettings(params);
  const sort = tableSort(params, { key: 'time', direction: 'asc' });
  const query = (params.get('q') ?? '').slice(0, 120);
  const status = params.get('held') ?? '';
  const date = params.get('day') ?? '';
  const term = query.trim().toLowerCase();
  const asOf = rail.data && new Date(rail.data.asOf);
  const allLines = rail.data?.lines ?? [];
  const selected = slipRefs.filter((ref) => allLines.some((line) => line.ref === ref));
  const days = [...new Set(allLines.map((row) => holdDay(row.actionAt)))];
  const matching = allLines.filter((row) => {
    const overdue = asOf && Date.parse(row.actionAt) < asOf.getTime();
    return (
      matchesSearch(row, term, names) &&
      (!date || holdDay(row.actionAt) === date) &&
      (!status || (status === 'overdue' ? overdue : !overdue))
    );
  });
  const byDay = byHoldDay(matching);
  const grouped = [...byDay.entries()].sort(([a], [b]) =>
    sort.key === 'time' && sort.direction === 'desc' ? b.localeCompare(a) : a.localeCompare(b),
  );
  const rows = grouped.flatMap(([, lines]) =>
    sortedRows(lines, lineColumns(names, 'Hold ends'), sort),
  );
  const shown = pageOf(rows, page, limit);
  const onPage = byHoldDay(shown.rows);
  const manager = user.role === 'manager';

  return (
    <>
      <PageHead title="Hold rail" date={asOf}>
        {selected.length > 0 ? (
          <Link className="btn-outline desk-no-print" to={slipPath(selected)}>
            Print slips ({selected.length})
          </Link>
        ) : (
          <Button
            className="desk-no-print"
            variant="outline"
            disabled
            aria-describedby="slip-select-help"
          >
            Print slips
          </Button>
        )}
      </PageHead>
      <RequestFeedback
        pending={rail.isPending}
        error={rail.error}
        retry={rail.refetch}
        label="Loading the hold rail…"
      />
      <RequestFeedback error={catalog.error} retry={catalog.refetch} label="Loading pieces…" />
      {rail.data && (
        <section className="desk-section desk-rail" aria-label="Holds on the rail">
          <div className="desk-form-row desk-list-tools">
            <Input
              label="Find on the hold rail"
              type="search"
              data-desk-search
              value={query}
              maxLength={120}
              onChange={(event) => update({ q: event.target.value, page: null }, true)}
            />
            <Select
              label="Hold status"
              value={status}
              onChange={(event) => update({ held: event.target.value, page: null })}
            >
              <option value="">All open holds</option>
              <option value="overdue">Overdue</option>
              <option value="held">Still on hold</option>
            </Select>
            <Select
              label="Hold end date"
              value={date}
              onChange={(event) => update({ day: event.target.value, page: null })}
            >
              <option value="">Every date</option>
              {days.map((day) => (
                <option value={day} key={day}>
                  {shortDateLabel(dayDate(day))}
                </option>
              ))}
            </Select>
          </div>
          <div className="desk-form-row desk-no-print">
            <p id="slip-select-help" className="desk-hint" aria-live="polite">
              {selected.length ? (
                <>
                  {plural(selected.length, 'reservation')} selected ·{' '}
                  <Link className="link-under" to={slipPath(selected)}>
                    Print slips
                  </Link>
                </>
              ) : (
                'Select reservations from the rail to print their hold slips.'
              )}
            </p>
            {!manager && (
              <p className="desk-hint" id="rail-manager">
                Only a manager can release from the hold rail.
              </p>
            )}
          </div>
          <RequestFeedback error={release.error} label="" />
          {release.isSuccess && (
            <p role="status" className="desk-toast">
              {release.variables} returned to the floor.
            </p>
          )}
          {!rows.length && (
            <EmptyDesk
              action={
                allLines.length ? (
                  <Button
                    variant="outline"
                    onClick={() => update({ q: null, held: null, day: null, page: null })}
                  >
                    Clear filters
                  </Button>
                ) : undefined
              }
            >
              {allLines.length ? 'No holds match these filters.' : 'No lines on the hold rail.'}
            </EmptyDesk>
          )}
          {[...onPage].map(([day, lines]) => (
            <section key={day} className="desk-rail-day" aria-labelledby={'hold-' + day}>
              <h2 className="h-section" id={'hold-' + day}>
                {dateLabel(dayDate(day))}
              </h2>
              <LinesTable
                title={'Hold rail · ' + day}
                names={names}
                lines={lines}
                time="Hold ends"
                overdueAt={asOf}
                sort={sort}
                update={update}
                tableClass="desk-rail-table"
                controlHeader="Slip / Release"
                control={(row) =>
                  lines.find((line) => line.ref === row.ref) === row && (
                    <div className="desk-slip-control">
                      <input
                        type="checkbox"
                        aria-label={'Select hold slip ' + row.ref}
                        checked={selected.includes(row.ref)}
                        disabled={!selected.includes(row.ref) && selected.length >= 50}
                        onChange={(event) => {
                          const checked = event.target.checked;
                          setSlipRefs((current) =>
                            checked
                              ? [...current, row.ref]
                              : current.filter((ref) => ref !== row.ref),
                          );
                        }}
                      />
                      <Button
                        variant="outline"
                        disabled={!manager || release.isPending}
                        aria-label={'Release ' + row.ref}
                        aria-describedby={!manager ? 'rail-manager' : undefined}
                        onClick={() => setConfirmation(row.ref)}
                      >
                        Release
                      </Button>
                    </div>
                  )
                }
              />
            </section>
          ))}
          {rows.length > 0 && (
            <Pager
              total={rows.length}
              page={shown.current}
              limit={limit}
              update={update}
              label="Hold rail"
            />
          )}
        </section>
      )}
      {confirmation && (
        <ConfirmAction
          title={'Release ' + confirmation + '?'}
          confirm="Confirm release"
          onClose={() => setConfirmation(undefined)}
          onConfirm={() => {
            release.mutate(confirmation);
            setConfirmation(undefined);
          }}
        >
          Return all open lines on this reservation to the floor.
        </ConfirmAction>
      )}
    </>
  );
}

export function DayPage({ at }: { at: Date }) {
  const { params, update } = useDeskParams();
  const date = params.get('date') ?? '';
  const [dateInput, setDateInput] = useState<string>();
  useEffect(() => setDateInput(undefined), [date]);
  const [error, setError] = useState('');
  const query = date ? '?date=' + encodeURIComponent(date) : '';
  const day = useDeskData<Day>('/api/desk/day' + query, at, 'Could not load end-of-day activity.');
  const catalog = useCatalog(at);
  const names = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));
  const serverField = day.error instanceof DeskRequestError ? day.error.fields?.date : undefined;
  const fieldError = error || (!dateInput && serverField);
  const search = (params.get('q') ?? '').slice(0, 120);

  function validate(value: string) {
    const valid = deskDayQuery.safeParse({ date: value || undefined }).success;
    setError(valid ? '' : 'Enter a valid report date.');
    return valid;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (dateInput !== undefined && validate(dateInput))
      update({ date: dateInput, reservedpage: null, collectedpage: null, releasedpage: null });
  }

  return (
    <>
      <PageHead title="End of day" date={day.data && dayDate(day.data.date)}>
        {day.data && (
          <a className="btn-outline" href={apiPath('/api/desk/day.csv' + query, now())}>
            Download CSV
          </a>
        )}
      </PageHead>
      <form className="desk-form-row desk-list-tools desk-list" onSubmit={submit} noValidate>
        {fieldError && (
          <p className="desk-form-summary" role="alert">
            Check the report date below.
          </p>
        )}
        <Input
          label="Report date"
          name="date"
          type="date"
          value={dateInput ?? (date || day.data?.date || '')}
          error={fieldError || undefined}
          onBlur={() => validate(dateInput ?? date)}
          onChange={(event) => {
            setDateInput(event.target.value);
            setError('');
          }}
        />
        <Button type="submit" disabled={day.isFetching}>
          View date
        </Button>
        {date && (
          <Button
            variant="outline"
            onClick={() => {
              setDateInput(undefined);
              setError('');
              update({ date: null });
            }}
          >
            Return to today
          </Button>
        )}
        <Input
          label="Search the day"
          type="search"
          data-desk-search
          value={search}
          maxLength={120}
          onChange={(event) =>
            update(
              {
                q: event.target.value,
                reservedpage: null,
                collectedpage: null,
                releasedpage: null,
              },
              true,
            )
          }
        />
      </form>
      <RequestFeedback
        pending={day.isPending}
        error={day.error}
        retry={day.refetch}
        label="Loading day activity…"
      />
      <RequestFeedback error={catalog.error} retry={catalog.refetch} label="Loading pieces…" />
      {day.data && (
        <>
          <nav className="desk-summary desk-summary-day" aria-label="Day totals">
            {daySections.map(({ key, title }) => (
              <a href={'#' + key} key={key}>
                <span className="desk-count">{day.data.groups[key].length}</span>
                <span className="micro">{title}</span>
              </a>
            ))}
          </nav>
          {daySections.map((section) => (
            <section
              key={section.key}
              id={section.key}
              className="desk-section"
              aria-labelledby={section.key + '-title'}
            >
              <h2 className="h-section" id={section.key + '-title'}>
                {section.title}
              </h2>
              <ReportTable
                title={section.title}
                time={section.time}
                lines={day.data.groups[section.key]}
                names={names}
                prefix={section.key}
                defaultDirection="desc"
                term={search}
                empty={{ message: section.empty }}
              />
            </section>
          ))}
        </>
      )}
    </>
  );
}

export function PicklistPage({ at }: { at: Date }) {
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const picklist = useDeskData<Lines>(
    '/api/desk/print/picklist',
    at,
    'Could not load the pick list.',
  );
  const catalog = useCatalog(at);
  const names = new Map(catalog.data?.map((piece) => [piece.slug, piece.name]));

  function onPick(key: string, checked: boolean) {
    setPicked((current) => {
      const next = new Set(current);
      if (checked) next.add(key);
      else next.delete(key);
      return next;
    });
  }

  return (
    <>
      <PageHead title="Pick list" date={picklist.data && new Date(picklist.data.asOf)}>
        <Button
          variant="outline"
          className="desk-no-print"
          disabled={!picklist.data?.lines.length || catalog.isPending}
          onClick={() => window.print()}
        >
          Print pick list
        </Button>
      </PageHead>
      <RequestFeedback
        pending={picklist.isPending}
        error={picklist.error}
        retry={picklist.refetch}
        label="Loading the pick list…"
      />
      <RequestFeedback error={catalog.error} retry={catalog.refetch} label="Loading pieces…" />
      {picklist.data && (
        <>
          <div className="desk-no-print desk-list">
            <ReportTable
              title="Pick list"
              time="Hold ends"
              lines={picklist.data.lines}
              picks
              picked={picked}
              onPick={onPick}
              names={names}
              prefix=""
              defaultDirection="asc"
              empty={{
                message: 'No lines on the pick list.',
                action: (
                  <Link className="link-under" to={routes.url('today')}>
                    Open Today
                  </Link>
                ),
              }}
            />
          </div>
          <div className="desk-print-only">
            <LinesTable
              title="Pick list"
              time="Hold ends"
              lines={picklist.data.lines}
              picks
              picked={picked}
              onPick={onPick}
              names={names}
            />
          </div>
        </>
      )}
    </>
  );
}

function ReportTable({
  title,
  time,
  lines,
  names,
  prefix,
  defaultDirection,
  empty,
  picks,
  picked,
  onPick,
  term: shared,
}: {
  title: string;
  time: string;
  lines: ReportLine[];
  names: ReadonlyMap<string, string>;
  prefix: string;
  defaultDirection: 'asc' | 'desc';
  empty: { message: string; action?: ReactNode };
  picks?: boolean;
  picked?: ReadonlySet<string>;
  onPick?: (key: string, checked: boolean) => void;
  term?: string;
}) {
  const { params, update } = useDeskParams();
  const sort = tableSort(params, { key: 'time', direction: defaultDirection }, prefix);
  const { page, limit } = pageSettings(params, prefix);
  const query = shared ?? (params.get(prefix + 'q') ?? '').slice(0, 120);
  const term = query.trim().toLowerCase();
  const matching = term ? lines.filter((row) => matchesSearch(row, term, names)) : lines;
  const shown = pageOf(sortedRows(matching, lineColumns(names, time), sort), page, limit);

  return (
    <>
      {shared === undefined && lines.length > 0 && (
        <div className="desk-form-row desk-list-tools">
          <Input
            label={'Search ' + title.toLowerCase()}
            type="search"
            value={query}
            data-desk-search
            maxLength={120}
            onChange={(event) =>
              update({ [prefix + 'q']: event.target.value, [prefix + 'page']: null }, true)
            }
          />
        </div>
      )}
      <LinesTable
        title={title}
        time={time}
        lines={shown.rows}
        names={names}
        picks={picks}
        picked={picked}
        onPick={onPick}
        sort={sort}
        update={update}
        prefix={prefix}
        empty={
          lines.length
            ? {
                message: 'No lines match this search.',
                action: (
                  <Button
                    variant="outline"
                    onClick={() =>
                      update(
                        shared === undefined
                          ? { [prefix + 'q']: null, [prefix + 'page']: null }
                          : { q: null },
                      )
                    }
                  >
                    Clear search
                  </Button>
                ),
              }
            : empty
        }
      />
      {matching.length > 0 && (
        <Pager
          total={matching.length}
          page={shown.current}
          limit={limit}
          update={update}
          label={title}
          prefix={prefix}
        />
      )}
    </>
  );
}
