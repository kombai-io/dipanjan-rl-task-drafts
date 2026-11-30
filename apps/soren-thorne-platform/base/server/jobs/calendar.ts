import { SHOP_ZONE, shopTime } from '@st/shared/time';
import type { QueueInput } from './queue.ts';
const date = new Intl.DateTimeFormat('en-CA', {
  timeZone: SHOP_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
export function shopDayKey(at: Date) {
  const p = date.formatToParts(at);
  return ['year', 'month', 'day'].map((k) => p.find((x) => x.type === k)!.value).join('-');
}
function nextCalendar(at: Date, hour: number, weekday?: number) {
  const key = shopDayKey(at),
    noon = new Date(key + 'T12:00:00Z');
  for (let i = 0; i < 9; i++) {
    const part = new Date(+noon + i * 86400000);
    if (weekday !== undefined && part.getUTCDay() !== weekday) continue;
    const d = part.toISOString().slice(0, 10);
    const next = shopTime(d + 'T' + String(hour).padStart(2, '0') + ':00')!;
    if (next >= at) return next;
  }
  throw new Error('Could not locate the next shop calendar date.');
}
function nextArchive(at: Date) {
  const key = shopDayKey(at);
  const month = key.slice(0, 7);
  const first = shopTime(month + '-01T04:00')!;
  if (first >= at) return first;
  const following = new Date(month + '-01T12:00:00Z');
  following.setUTCMonth(following.getUTCMonth() + 1);
  return shopTime(following.toISOString().slice(0, 10) + 'T04:00')!;
}
export function scheduledRuns(after: Date, boot = after): QueueInput[] {
  const minute = new Date(Math.ceil(+after / 60000) * 60000);
  const schedules: [string, Date][] = [
    ['reservation-messages', minute],
    ['hold-reminders', minute],
    ['back-in-stock', minute],
    ['nightly-export', nextCalendar(after, 2)],
    ['search-index', nextCalendar(after, 3)],
    ['audit-retention', nextArchive(after)],
    ['event-reminders', nextCalendar(after, 9)],
    ['wishlist-digest', nextCalendar(after, 9, 4)],
  ];
  return schedules.map(([kind, runAt]) => ({
    kind,
    runAt,
    key: kind + '/' + runAt.toISOString(),
    payload: {
      weekOf: shopDayKey(runAt),
      windowEnd: runAt.toISOString(),
      windowStart: new Date(Math.max(+boot, +runAt - 60000)).toISOString(),
    },
  }));
}
