/* Pickup times: when a reserved piece can be collected from a shop.

   Pure functions over shop records. Client scripts use them through apps/web/src/shop/index.ts.
   Dates are read in the runtime's local time, which for customers is the shops' own. */

import type { Store } from './types.ts';

export type Period = { from: Date; to: Date };
export type PickupWindow = {
  ready: Date; // when the piece can first be collected
  holdEnds: Date; // 48 hours after ready
  open: Period[]; // when the shop is open between ready and holdEnds
};

const HOUR = 60 * 60 * 1000;
export const HOLD_HOURS = 48;
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

const later = (a: Date, b: Date) => (a.getTime() >= b.getTime() ? a : b);
const earlier = (a: Date, b: Date) => (a.getTime() <= b.getTime() ? a : b);
const addDays = (day: Date, n: number) =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate() + n);

/* A clock time ("17:00") on the same date as `day` */
function clock(day: Date, hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m);
}

/* "2026-11-26" for a local date */
export const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/* The shop's record as it stands on `at`'s date, with any scheduled changes that have taken
   effect by then (`scheduled` in shops.json). */
export function shopOn(shop: Store, at: Date): Store {
  let record = shop;
  for (const change of shop.scheduled ?? []) {
    if (ymd(at) >= change.from) record = { ...record, ...change.changes };
  }
  return record;
}

/* The shop's opening hours on `day`'s date, or null if it's closed: its weekly day off, a date in
   its closures, or a holiday it's closed. Holiday hours replace the usual hours on their date. */
export function hoursOn(shop: Store, day: Date): Period | null {
  const date = ymd(day);
  if (shop.closures?.some((c) => c.date === date)) return null;
  const holiday = shop.holidayHours?.find((h) => h.date === date);
  const hours = holiday ? holiday.open : shopOn(shop, day).openHours[DAYS[day.getDay()]];
  return hours ? { from: clock(day, hours[0]), to: clock(day, hours[1]) } : null;
}

/* The shop's opening hours on the first open day after `day`'s date */
export function nextOpenDay(shop: Store, day: Date): Period {
  for (let i = 1; i <= 14; i++) {
    const hours = hoursOn(shop, addDays(day, i));
    if (hours) return hours;
  }
  throw new Error(`No opening hours for ${shop.id}`);
}

/* When a piece reserved at `at` can be collected from a shop, using its pickupRules, opening
   hours, closures, holiday hours and scheduled changes.

   - Shops with readyAfterHours: if `at` is on an open day and before sameDayCutoff, the piece
     is ready readyAfterHours after the later of `at` and that day's opening time. Otherwise
     it's ready readyAfterHours after the shop next opens.
   - Shops with readyNextOpenDay: ready at opening time on the first open day after `at`'s date.
   - `arrives` is for a piece sent from another shop, and replaces the rules above: the piece
     is ready at the first moment, at or after `arrives`, when the shop is open.
     (We don't send pieces between shops yet: docs/decisions/0008-no-transfers.md.)
   - The piece is held for 48 hours from ready.

   `open` lists the shop's opening periods between ready and holdEnds, cut to that window. */
export function pickupWindow(shop: Store, at: Date, arrives?: Date): PickupWindow {
  const rules = shopOn(shop, at).pickupRules;
  let ready: Date;

  if (arrives) {
    const hours = hoursOn(shop, arrives);
    ready =
      hours && arrives.getTime() < hours.to.getTime()
        ? later(arrives, hours.from)
        : nextOpenDay(shop, arrives).from;
  } else if (rules.readyNextOpenDay) {
    ready = nextOpenDay(shop, at).from;
  } else {
    const hours = hoursOn(shop, at);
    const cutoff = hours && (rules.sameDayCutoff ? clock(at, rules.sameDayCutoff) : hours.to);
    const sameDay = hours && cutoff && at.getTime() < cutoff.getTime();
    const start = sameDay ? later(at, hours.from) : nextOpenDay(shop, at).from;
    ready = new Date(start.getTime() + (rules.readyAfterHours ?? 0) * HOUR);
  }
  ready = new Date(ready);

  const holdEnds = new Date(ready.getTime() + HOLD_HOURS * HOUR);
  const open: Period[] = [];
  for (
    let day = ready;
    clock(day, '00:00').getTime() <= holdEnds.getTime();
    day = addDays(day, 1)
  ) {
    const hours = hoursOn(shop, day);
    if (!hours) continue;
    const from = later(hours.from, ready);
    const to = earlier(hours.to, holdEnds);
    if (from.getTime() < to.getTime()) open.push({ from, to });
  }
  return { ready, holdEnds, open };
}
