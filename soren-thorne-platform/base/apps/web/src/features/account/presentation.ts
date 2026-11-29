import { holdCutoff, recordedPickupWindow } from '@st/shared/contracts/customer-reservation';
import { parseLocal, SHOP_ZONE } from '@st/shared/time';
import { shopOn } from '../../shop/index.ts';
import type { AccountReservation } from './api.ts';

export const accountHome = 'red-hook';

const wallClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: SHOP_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function browserWallTime(instant: Date) {
  const parts = wallClock.formatToParts(instant);
  const value = (type: string) => parts.find((part) => part.type === type)?.value;
  const date = parseLocal(
    `${value('year')}-${value('month')}-${value('day')}T${value('hour')}:${value('minute')}`,
  )!;
  date.setSeconds(Number(value('second')), instant.getMilliseconds());
  return date;
}

export function accountDate(stamp: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: SHOP_ZONE }).format(
    new Date(stamp),
  );
}

export function pickupDate(wallTime: Date, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).format(wallTime);
}

export function reservationState(row: AccountReservation, at: Date) {
  const window = recordedPickupWindow(row, shopOn(accountHome, at), (value) =>
    browserWallTime(new Date(value)),
  );
  const collectBy = holdCutoff(window);
  const open =
    row.items.some((line) => !line.collectedAt && !line.releasedAt && !line.cancelledAt) &&
    at < collectBy;
  const status = row.items.every((line) => line.collectedAt)
    ? 'collected'
    : row.items.every((line) => line.cancelledAt)
      ? 'cancelled'
      : !open
        ? 'ended'
        : at < window.ready
          ? 'getting'
          : 'ready';
  return { ready: window.ready, collectBy, open, status };
}
