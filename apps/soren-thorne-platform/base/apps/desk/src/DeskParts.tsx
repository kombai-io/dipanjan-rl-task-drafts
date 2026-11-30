import { LoadingSkeleton } from '@st/ui';
import { Button, Dialog, Table } from '@st/ui';
import { now } from '@st/shared/browser-clock';
import { SHOP_ZONE } from '@st/shared/time';
import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { type Counter, type ReportLine, pieceName } from './desk-data.ts';
import {
  EmptyDesk,
  SortHeading,
  type DeskColumn,
  type DeskSort,
  type UpdateParams,
} from './DeskLists.tsx';
import { routes } from './routes.ts';

function dates(weekday: 'long' | 'short', month: 'long' | 'short') {
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: SHOP_ZONE,
    weekday,
    day: 'numeric',
    month,
    year: 'numeric',
  });
  return (date: Date, withYear: boolean) => {
    const part = Object.fromEntries(format.formatToParts(date).map((p) => [p.type, p.value]));
    return [part.weekday, part.day, part.month, withYear ? part.year : '']
      .filter(Boolean)
      .join(' ');
  };
}
const dateFormat = dates('long', 'long');
const shortFormat = dates('short', 'short');
const yearFormat = new Intl.DateTimeFormat('en-US', { timeZone: SHOP_ZONE, year: 'numeric' });
const clockFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: SHOP_ZONE,
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});

export function clockLabel(date: Date) {
  return clockFormat.format(date).replace(':00', '').replace(/\s/g, '').toLowerCase();
}

function inThisYear(date: Date) {
  return yearFormat.format(date) === yearFormat.format(now());
}

/** "Tuesday 24 November", with the year when it isn't this year. */
export function dateLabel(date: Date) {
  return dateFormat(date, !inThisYear(date));
}

/** "Thu 10 Dec", with the year when it isn't this year. */
export function shortDateLabel(date: Date) {
  return shortFormat(date, !inThisYear(date));
}

/** A calendar day (YYYY-MM-DD) at midday in the shops' time zone. */
export function dayDate(day: string) {
  return new Date(day + 'T17:00:00Z');
}

export function DeskTime({ at }: { at: string }) {
  const date = new Date(at);
  return (
    <time className="mono" dateTime={date.toISOString()}>
      {dateLabel(date)}, {clockLabel(date)}
    </time>
  );
}

export function DeskDate({ day }: { day: string }) {
  return <time dateTime={day}>{shortDateLabel(dayDate(day))}</time>;
}

export function plural(count: number, one: string, many = one + 's') {
  return count + ' ' + (count === 1 ? one : many);
}

export function PageHead({
  title,
  date,
  back,
  children,
}: {
  title: string;
  date?: Date;
  back?: { to: string; label: string };
  children?: ReactNode;
}) {
  return (
    <>
      {back && (
        <Link className="desk-back desk-no-print" to={back.to}>
          {back.label}
        </Link>
      )}
      <div className="desk-page-head">
        <div>
          {date && <p className="micro">{dateLabel(date)}</p>}
          <h1 tabIndex={-1}>{title}</h1>
        </div>
        {children}
      </div>
    </>
  );
}

export function FactsPanel({
  title,
  facts,
  children,
}: {
  title?: string;
  facts: [string, ReactNode][];
  children?: ReactNode;
}) {
  return (
    <section className="desk-facts-panel" aria-label={title ? undefined : 'Details'}>
      {title && <h2 className="h-section">{title}</h2>}
      <dl className="desk-facts">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {children}
    </section>
  );
}

/** Printable slips. The page head carries the print button. */
export function PrintSet({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section aria-label={label} className="kit-print">
      {children}
    </section>
  );
}

export function PrintButton({ label, disabled }: { label: string; disabled?: boolean }) {
  return (
    <Button className="desk-no-print" disabled={disabled} onClick={() => window.print()}>
      {label}
    </Button>
  );
}

export function StatusPill({ tone, children }: { tone?: 'warn' | 'note'; children: ReactNode }) {
  return (
    <span className="status-pill" data-tone={tone}>
      {children}
    </span>
  );
}

export function PageMissing() {
  return (
    <>
      <PageHead title="Page not found" />
      <EmptyDesk
        action={
          <Link className="btn-outline" to={routes.url('today')}>
            Go to Today
          </Link>
        }
      >
        There is no Shop Desk page at this address.
      </EmptyDesk>
    </>
  );
}

export function CounterHours({ counter }: { counter: Counter }) {
  const hours = counter.today;
  return (
    <address className="desk-counter">
      <p>{counter.place}</p>
      <p className="mono">{counter.address}</p>
      <p className="mono">{counter.hours}</p>
      <p className="mono">
        {hours
          ? 'Today ' + clockLabel(new Date(hours.from)) + '–' + clockLabel(new Date(hours.to))
          : 'Closed today'}
      </p>
    </address>
  );
}

export function RequestFeedback({
  pending,
  error,
  retry,
  label,
}: {
  pending?: boolean;
  error?: Error | null;
  retry?: () => unknown;
  label: string;
}) {
  if (pending) return <DeskSkeleton label={label} />;
  if (!error) return null;
  return (
    <div className="desk-feedback">
      <p role="alert">{error.message}</p>
      {retry && (
        <Button type="button" variant="outline" onClick={() => void retry()}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function ReservationLink({ ref }: { ref: string }) {
  return (
    <Link className="link-under" data-desk-row to={routes.url('reservation', { ref })}>
      {ref}
    </Link>
  );
}

const dayFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: SHOP_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function deskDayKey(date: Date) {
  return dayFormat.format(date);
}

export function DeskSkeleton({
  label,
  layout = 'table',
}: {
  label: string;
  layout?: 'table' | 'card';
}) {
  return (
    <LoadingSkeleton label={label} className={'desk-skeleton desk-skeleton-' + layout} count={4} />
  );
}

export function ConfirmAction({
  title,
  confirm,
  children,
  onClose,
  onConfirm,
}: {
  title: string;
  confirm: string;
  children: ReactNode;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const trigger = useRef(
    document.activeElement instanceof HTMLElement ? document.activeElement : null,
  );
  useEffect(() => {
    const element = trigger.current;
    return () =>
      queueMicrotask(() => {
        if (element?.isConnected && !element.matches(':disabled')) element.focus();
        else document.querySelector<HTMLElement>('.desk-page-head h1')?.focus();
      });
  }, []);
  return (
    <Dialog open heading={title} closeLabel="Close confirmation" onClose={onClose}>
      <div className="desk-confirm">
        <p>{children}</p>
        <div className="desk-form-row">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>{confirm}</Button>
        </div>
      </div>
    </Dialog>
  );
}

export function lineColumns(
  names: ReadonlyMap<string, string>,
  time: string,
): DeskColumn<ReportLine>[] {
  return [
    { key: 'ref', label: 'Reference', value: (row) => row.ref },
    { key: 'customer', label: 'Customer', value: (row) => row.customer },
    { key: 'piece', label: 'Piece', value: (row) => pieceName(row.item.slug, names) },
    { key: 'size', label: 'Size', value: (row) => row.item.size },
    { key: 'qty', label: 'Qty', value: (row) => row.item.qty, num: true },
    { key: 'time', label: time, value: (row) => Date.parse(row.actionAt) },
  ];
}

export function LinesTable({
  title,
  lines,
  names,
  time,
  empty,
  picks,
  sort,
  update,
  prefix,
  control,
  controlHeader,
  overdueAt,
  hideTime,
  picked,
  onPick,
  tableClass = '',
}: {
  title: string;
  lines: ReportLine[];
  names: ReadonlyMap<string, string>;
  time: string;
  empty?: { message: string; action?: ReactNode };
  picks?: boolean;
  picked?: ReadonlySet<string>;
  onPick?: (key: string, checked: boolean) => void;
  hideTime?: boolean;
  sort?: DeskSort;
  update?: UpdateParams;
  prefix?: string;
  control?: (row: ReportLine) => ReactNode;
  controlHeader?: ReactNode;
  overdueAt?: Date;
  tableClass?: string;
}) {
  if (!lines.length)
    return empty ? <EmptyDesk action={empty.action}>{empty.message}</EmptyDesk> : null;
  const columns = lineColumns(names, time).filter((column) => !hideTime || column.key !== 'time');
  return (
    <div className="desk-table-scroll">
      <Table caption={title} density="compact" className={('desk-table ' + tableClass).trim()}>
        <thead>
          <tr>
            {picks && <th scope="col">Picked</th>}
            {controlHeader && (
              <th scope="col" className="desk-no-print">
                {controlHeader}
              </th>
            )}
            {columns.map((column) =>
              sort && update ? (
                <SortHeading
                  key={column.key}
                  column={column}
                  sort={sort}
                  update={update}
                  prefix={prefix}
                />
              ) : (
                <th key={column.key} scope="col" className={column.num ? 'num' : undefined}>
                  {column.label}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {lines.map((row) => {
            const { ref, customer, item, actionAt } = row;
            const overdue = overdueAt && Date.parse(actionAt) < overdueAt.getTime();
            const key = ref + '/' + item.id;
            return (
              <tr key={key} className={overdue ? 'desk-overdue' : undefined}>
                {picks && (
                  <td>
                    <input
                      type="checkbox"
                      aria-label={
                        'Picked ' + ref + ', ' + pieceName(item.slug, names) + ', ' + item.size
                      }
                      checked={picked?.has(key)}
                      onChange={(event) => onPick?.(key, event.target.checked)}
                    />
                  </td>
                )}
                {controlHeader && <td className="desk-no-print">{control?.(row)}</td>}
                <th scope="row" className="mono">
                  <ReservationLink ref={ref} />
                </th>
                <td>{customer}</td>
                <td>{pieceName(item.slug, names)}</td>
                <td>{item.size}</td>
                <td className="num">{item.qty}</td>
                {!hideTime && (
                  <td>
                    <DeskTime at={actionAt} />
                    {overdue && <span className="desk-overdue-label">Overdue</span>}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}
