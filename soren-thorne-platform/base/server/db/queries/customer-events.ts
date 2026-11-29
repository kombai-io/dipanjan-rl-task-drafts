import type { RsvpEntry } from '@st/shared/contracts/office-work';
import type { EventActivity } from '@st/shared/contracts/customer-events';
import { shopTime } from '@st/shared/time';

export function eventActivityPage(rows: RsvpEntry[], options: EventActivity) {
  const q = options.q.toLowerCase();
  const filtered = rows.filter(
    (row) =>
      (!options.status || row.status === options.status) &&
      (!q ||
        [row.eventSlug, row.eventDate, row.eventTitle, row.status].some((value) =>
          value.toLowerCase().includes(q),
        )),
  );
  const value = (row: RsvpEntry) =>
    options.sort === 'event'
      ? row.eventTitle
      : options.sort === 'status'
        ? row.status
        : options.sort === 'guests'
          ? row.guests
          : row.eventDate;
  const direction = options.direction === 'asc' ? 1 : -1;
  filtered.sort(
    (a, b) =>
      direction * String(value(a)).localeCompare(String(value(b)), undefined, { numeric: true }),
  );
  const page = Math.min(
    options.page ?? 1,
    Math.max(1, Math.ceil(filtered.length / options.pageSize)),
  );
  const start = (page - 1) * options.pageSize;
  return {
    rows: filtered.slice(start, start + options.pageSize),
    total: filtered.length,
    unfilteredTotal: rows.length,
    page,
    pageSize: options.pageSize,
  };
}

const icsEscape = (text: string) =>
  text.replace(/[\\;,]/g, (char) => '\\' + char).replace(/\r?\n/g, '\\n');
const icsInstant = (time: Date) =>
  time
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');

function parseClock(time: string, meridiem?: string) {
  const [hours, minutes = 0] = time.split(':').map(Number);
  if (!Number.isInteger(hours) || hours > 23 || minutes > 59) return null;
  const hour = meridiem ? (hours % 12) + (meridiem.toLowerCase() === 'pm' ? 12 : 0) : hours;
  return String(hour).padStart(2, '0') + ':' + String(minutes).padStart(2, '0');
}

function icsInterval(day: string, time: string) {
  const clocks = [...time.matchAll(/\b(\d{1,2}(?::\d{2})?)\s*(am|pm)?/gi)];
  const dateOnly = day.replaceAll('-', '');
  if (!clocks.length) return ['DTSTART;VALUE=DATE:' + dateOnly];
  const start = parseClock(clocks[0][1], clocks[0][2] ?? clocks[1]?.[2]);
  const end = clocks[1] ? parseClock(clocks[1][1], clocks[1][2] ?? clocks[0][2]) : null;
  const from = start ? shopTime(day + 'T' + start) : null;
  const to = end ? shopTime(day + 'T' + end) : null;
  if (!from) return ['DTSTART;VALUE=DATE:' + dateOnly];
  return [
    'DTSTART:' + icsInstant(from),
    'DTEND:' + icsInstant(to && to > from ? to : new Date(from.getTime() + 60 * 60_000)),
  ];
}

export function eventCalendar(
  event: { id: string; date: string; time: string; title: string; note: string; place: string },
  at: Date,
) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Soren and Thorne//Shop events//EN',
    'BEGIN:VEVENT',
    'UID:' + icsEscape(event.id) + '@sorenandthorne.com',
    'DTSTAMP:' + icsInstant(at),
    ...icsInterval(event.date, event.time),
    'SUMMARY:' + icsEscape(event.title),
    'DESCRIPTION:' + icsEscape(event.note),
    'LOCATION:' + icsEscape(event.place),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
