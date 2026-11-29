import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { ShopEvent } from '@st/shared/contracts/catalog';
import { Icon } from '@st/ui';
import { ymd } from '@st/shared/pickup';
import { now } from '@st/shared/browser-clock';
import { routes } from '../../routes.ts';
import { eventSlug } from './calendar.ts';
import { useEventCopy } from './event-copy.ts';
import { editorialDate, usePublicLocale } from './page.tsx';
import './event-month.css';

function dateAt(day: string) {
  return new Date(day + 'T12:00:00Z');
}
function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}
function addDays(day: string, amount: number) {
  const date = dateAt(day);
  date.setUTCDate(date.getUTCDate() + amount);
  return dayKey(date);
}
function addMonths(day: string, amount: number) {
  const date = dateAt(day);
  const number = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + amount);
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(number, last));
  return dayKey(date);
}
function weeksOf(month: string) {
  const first = month + '-01';
  const start = addDays(first, -dateAt(first).getUTCDay());
  const weeks: string[][] = [];
  for (let week = start; week.slice(0, 7) <= month; week = addDays(week, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(week, i)));
  }
  return weeks;
}
function eventDays(events: ShopEvent[]) {
  const dates = new Map<string, ShopEvent[]>();
  for (const event of events) {
    const sameDay = dates.get(event.date) ?? [];
    sameDay.push(event);
    dates.set(event.date, sameDay);
  }
  return dates;
}
function ProgrammeEntry({ event }: { event: ShopEvent }) {
  const { t } = usePublicLocale();
  const { slug, title } = useEventCopy(event);
  const href = routes.url('event', { slug });
  return (
    <li>
      <a href={href}>{title}</a>
      {event.shopId && event.date >= ymd(now()) && (
        <a
          className="small link-under"
          href={href + '#event-rsvp-title'}
          aria-label={t('programmeRsvpFor', { title })}
        >
          {t('programmeRsvp')}
        </a>
      )}
    </li>
  );
}
function CellTitle({ event }: { event: ShopEvent }) {
  const { title } = useEventCopy(event);
  return <span title={title}>{title}</span>;
}
function CellTitles({ events }: { events: ShopEvent[] }) {
  if (!events.length) return null;
  return (
    <span className="programme-titles" aria-hidden="true">
      {events.slice(0, 2).map((event) => (
        <CellTitle key={eventSlug(event)} event={event} />
      ))}
      {events.length > 2 && <span className="programme-more">{'+' + (events.length - 2)}</span>}
    </span>
  );
}
export function EventMonth({
  month,
  events,
  changeMonth,
}: {
  month: string;
  events: ShopEvent[];
  changeMonth: (month: string) => void;
}) {
  const { t, locale } = usePublicLocale();
  const today = ymd(now());
  const [picked, setPicked] = useState(today);
  const active = picked.startsWith(month) ? picked : month + '-01';
  const grid = useRef<HTMLTableElement>(null);
  const focusDate = useRef<string | null>(null);
  const days = eventDays(events);
  const weeks = weeksOf(month);
  const name = editorialDate(month + '-01', locale, { month: 'long', year: 'numeric' });
  const selected = days.get(active) ?? [];
  const inMonth = events.filter((e) => e.date.startsWith(month));
  function select(day: string, focus = false) {
    if (focus) focusDate.current = day;
    setPicked(day);
    if (!day.startsWith(month)) changeMonth(day.slice(0, 7));
  }
  useLayoutEffect(() => {
    if (focusDate.current !== active) return;
    grid.current?.querySelector<HTMLButtonElement>('[data-day="' + active + '"]')?.focus();
    focusDate.current = null;
  }, [month, active]);
  function navigate(event: KeyboardEvent<HTMLButtonElement>, day: string) {
    const weekday = dateAt(day).getUTCDay();
    const moves: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -weekday,
      End: 6 - weekday,
    };
    const target =
      event.key === 'PageUp' || event.key === 'PageDown'
        ? addMonths(day, event.key === 'PageUp' ? -1 : 1)
        : Object.hasOwn(moves, event.key)
          ? addDays(day, moves[event.key])
          : null;
    if (!target) return;
    event.preventDefault();
    select(target, true);
  }
  return (
    <section className="programme-month wrap" aria-label={t('programmeCalendar')}>
      <div className="programme-controls">
        <button
          type="button"
          className="btn-outline programme-step"
          onClick={() => select(addMonths(active, -1))}
        >
          <Icon name="arrowLeft" size={14} />
          <span>{t('previousMonth')}</span>
        </button>
        <h2 className="h-section" aria-live="polite">
          {name}
        </h2>
        <button
          type="button"
          className="btn-outline programme-step"
          onClick={() => select(addMonths(active, 1))}
        >
          <span>{t('nextMonth')}</span>
          <Icon name="arrowRight" size={14} />
        </button>
      </div>
      <p className="small muted" id="programme-keys">
        {t('programmeKeys')}
      </p>
      <table
        ref={grid}
        role="grid"
        aria-label={name}
        aria-describedby="programme-keys"
        className="programme-grid"
      >
        <thead>
          <tr>
            {weeks[0].map((date) => (
              <th scope="col" key={date} abbr={editorialDate(date, locale, { weekday: 'long' })}>
                {editorialDate(date, locale, { weekday: 'short' })}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week.map((day) => {
                const onDay = days.get(day) ?? [];
                const count = onDay.length;
                return (
                  <td
                    key={day}
                    aria-selected={day === active}
                    data-outside={!day.startsWith(month) || undefined}
                  >
                    <button
                      type="button"
                      data-day={day}
                      aria-current={day === today ? 'date' : undefined}
                      tabIndex={day === active ? 0 : -1}
                      aria-label={
                        editorialDate(day, locale) +
                        (count ? ' · ' + t('dayBookings', { count }) : '')
                      }
                      onClick={() => select(day, true)}
                      onKeyDown={(event) => navigate(event, day)}
                    >
                      <time dateTime={day}>{Number(day.slice(-2))}</time>
                      {count > 0 && (
                        <span className="programme-count" aria-hidden="true">
                          {count}
                        </span>
                      )}
                      <CellTitles events={onDay} />
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <section aria-live="polite" className="programme-agenda">
        <h3>{editorialDate(active, locale)}</h3>
        {selected.length ? (
          <ul>
            {selected.map((event) => (
              <ProgrammeEntry key={eventSlug(event)} event={event} />
            ))}
          </ul>
        ) : (
          <>
            <p>{t(inMonth.length ? 'dayEmpty' : 'monthEmpty')}</p>
            {inMonth.length ? (
              <button
                type="button"
                className="link-under"
                onClick={() => select(inMonth[0].date, true)}
              >
                {t('firstProgrammeDay')}
              </button>
            ) : (
              <button
                type="button"
                className="link-under"
                onClick={() =>
                  select(
                    events.find((e) => e.date.slice(0, 7) > month)?.date ?? addMonths(active, 1),
                    true,
                  )
                }
              >
                {t('browseNextMonth')}
              </button>
            )}
          </>
        )}
      </section>
    </section>
  );
}
