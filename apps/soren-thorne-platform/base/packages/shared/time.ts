/* Time helpers. The shops run on New York time; the shop system stores times in UTC. */

export const SHOP_ZONE = 'America/New_York';

const LOCAL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

/* "2026-11-19T11:30" read as the browser's local time. Pages use this for ?now=. */
export function parseLocal(value: string | null | undefined): Date | null {
  const m = value ? LOCAL.exec(value) : null;
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  return Number.isNaN(d.getTime()) ? null : d;
}

/* The browser-local wall time of `d`, as "2026-11-19T11:30". The API reads it as shop time. */
export function localStamp(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function wallParts(t: number, zone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(new Date(t));
  return (type: string) => parts.find((x) => x.type === type)?.value ?? '';
}

/* Minutes `zone` is ahead of UTC at instant `t` (New York in winter: -300). */
function zoneOffset(t: number, zone: string): number {
  const part = wallParts(t, zone);
  const get = (type: string) => Number(part(type));
  return (
    (Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute')) -
      Math.floor(t / 60000) * 60000) /
    60000
  );
}

/* The wall time of `d` in shop time, as "2026-11-19T11:30", whatever the browser's zone. */
export function shopStamp(d: Date, zone = SHOP_ZONE): string {
  const part = wallParts(d.getTime(), zone);
  return `${part('year')}-${part('month')}-${part('day')}T${part('hour')}:${part('minute')}`;
}

/* A wall time in shop time ("2026-11-19T11:30") as an instant. Used on the server, whose own
   time zone can be anything. */
export function shopTime(value: string, zone = SHOP_ZONE): Date | null {
  const m = LOCAL.exec(value);
  if (!m) return null;
  const wall = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  let t = wall - zoneOffset(wall, zone) * 60000;
  t = wall - zoneOffset(t, zone) * 60000; // second pass settles a DST change
  return new Date(t);
}
