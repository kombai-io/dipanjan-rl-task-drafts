import { useId } from 'react';
import { Button } from './controls.tsx';
export interface CalendarEntry {
  id: string;
  date: string;
  label: string;
  detail?: string;
}
export function weekDays(value: string) {
  const start = new Date(value + 'T12:00:00Z');
  if (Number.isNaN(start.getTime())) return [];
  start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) =>
    new Date(+start + i * 86400000).toISOString().slice(0, 10),
  );
}
export function Calendar({
  label,
  week,
  entries,
  onWeekChange,
  onEntry,
}: {
  label: string;
  week: string;
  entries: CalendarEntry[];
  onWeekChange: (date: string) => void;
  onEntry?: (entry: CalendarEntry) => void;
}) {
  const id = useId(),
    days = weekDays(week);
  const full = new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  function move(n: number) {
    if (days.length)
      onWeekChange(
        new Date(Date.parse(days[0] + 'T12:00:00Z') + n * 7 * 86400000).toISOString().slice(0, 10),
      );
  }
  return (
    <section aria-labelledby={id} className="kit-calendar">
      <header>
        <h3 id={id}>{label}</h3>
        <Button variant="outline" onClick={() => move(-1)}>
          Previous week
        </Button>
        <label>
          Week containing{' '}
          <input
            type="date"
            value={week}
            onChange={(e) => {
              if (e.target.value) onWeekChange(e.target.value);
            }}
          />
        </label>
        <Button variant="outline" onClick={() => move(1)}>
          Next week
        </Button>
      </header>
      <div className="kit-week">
        {days.map((date) => {
          const list = entries.filter((e) => e.date === date);
          return (
            <section key={date} aria-label={full.format(new Date(date + 'T12:00Z'))}>
              <h4>
                <time dateTime={date}>{full.format(new Date(date + 'T12:00Z'))}</time>
              </h4>
              {list.length ? (
                <ul>
                  {list.map((e) => (
                    <li key={e.id}>
                      {onEntry ? (
                        <button type="button" onClick={() => onEntry(e)}>
                          {e.label}
                        </button>
                      ) : (
                        e.label
                      )}
                      {e.detail && <small>{e.detail}</small>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No entries</p>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}
