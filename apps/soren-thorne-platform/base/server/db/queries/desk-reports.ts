import { encodeCsv } from '@st/shared/csv';
import { pickupWindow, ymd } from '@st/shared/pickup';
import type { Reservation, ReservationItem, Store } from '@st/shared/types';
import { isOpen } from './desk-actions.ts';

type ReportLine = { ref: string; customer: string; item: ReservationItem; actionAt: string };
export const dayKinds = ['reserved', 'collected', 'released'] as const;
type DayKind = (typeof dayKinds)[number];

function reportLine(row: Reservation, item: ReservationItem, actionAt: string): ReportLine {
  return { ref: row.ref, customer: row.name, item, actionAt };
}

export function openDeskLines(counter: Store, reservations: Reservation[], preparedOnly: boolean) {
  return reservations
    .flatMap((row) => {
      const holdEnds = pickupWindow(counter, new Date(row.createdAt)).holdEnds.toISOString();
      return row.items
        .filter((item) => isOpen(item) && (!preparedOnly || item.preparedAt))
        .map((item) => reportLine(row, item, holdEnds));
    })
    .sort((a, b) => a.actionAt.localeCompare(b.actionAt));
}

export function deskDay(reservations: Reservation[], date: string, at: Date) {
  const groups: Record<DayKind, ReportLine[]> = { reserved: [], collected: [], released: [] };
  function onDay(stamp: string | null) {
    const event = stamp && new Date(stamp);
    return event && event <= at && ymd(event) === date;
  }

  for (const row of reservations) {
    for (const item of row.items) {
      if (onDay(row.createdAt)) groups.reserved.push(reportLine(row, item, row.createdAt));
      if (item.collectedAt && onDay(item.collectedAt))
        groups.collected.push(reportLine(row, item, item.collectedAt));
      if (item.releasedAt && onDay(item.releasedAt))
        groups.released.push(reportLine(row, item, item.releasedAt));
    }
  }
  for (const lines of Object.values(groups))
    lines.sort((a, b) => Date.parse(b.actionAt) - Date.parse(a.actionAt));
  return groups;
}

export function deskDayCsv(groups: ReturnType<typeof deskDay>) {
  return encodeCsv(
    [
      ['Activity', 'Reference', 'Customer', 'Piece', 'Size', 'Quantity', 'Time (UTC)'],
      ...dayKinds.flatMap((kind) =>
        groups[kind].map(({ ref, customer, item, actionAt }) => [
          kind,
          ref,
          customer,
          item.slug,
          item.size,
          item.qty,
          actionAt,
        ]),
      ),
    ],
    true,
  );
}
