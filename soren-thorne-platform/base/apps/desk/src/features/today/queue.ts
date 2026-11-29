import type { Reservation, ReservationItem } from '@st/shared/types';

type Collection = Pick<Reservation, 'ref' | 'name' | 'items'>;

export type TodayFacts = {
  asOf: string;
  counter: {
    place: string;
    address: string;
    hours: string;
    today: { from: string; to: string } | null;
  };
  holdEnds: Record<string, string>;
  readyTimes?: Record<string, string>;
  collections: Collection[];
};

export type DeskLine = {
  ref: string;
  customer: string;
  item: ReservationItem;
  actionAt: Date;
};

export const sections = [
  { key: 'prepare', title: 'To prepare', time: 'Hold ends', empty: 'No lines to prepare.' },
  { key: 'rail', title: 'On the rail', time: 'Hold ends', empty: 'No lines on the rail.' },
  {
    key: 'collected',
    title: 'Collected today',
    time: 'Collected at',
    empty: 'No lines collected today.',
  },
  {
    key: 'overdue',
    title: 'Past their hold',
    time: 'Hold ended',
    empty: 'No lines past their hold.',
  },
] as const;

type SectionKey = (typeof sections)[number]['key'];

export function groupQueue(queue: Reservation[], { asOf, collections, holdEnds }: TodayFacts) {
  const at = new Date(asOf);
  const days: Record<SectionKey, DeskLine[]> = {
    prepare: [],
    rail: [],
    collected: [],
    overdue: [],
  };
  const collected = new Set<string>();
  for (const row of collections) {
    for (const item of row.items) {
      const key = row.ref + '/' + item.id;
      if (!item.collectedAt || collected.has(key)) continue;
      collected.add(key);
      days.collected.push({
        ref: row.ref,
        customer: row.name,
        item,
        actionAt: new Date(item.collectedAt),
      });
    }
  }

  for (const row of queue) {
    const open = row.items.filter(
      (item) =>
        !item.collectedAt &&
        !item.releasedAt &&
        !item.cancelledAt &&
        !collected.has(row.ref + '/' + item.id),
    );
    if (!open.length) continue;

    const holdEnd = holdEnds[row.ref];
    if (!holdEnd) throw new Error('Could not load the hold time for ' + row.ref + '.');
    const actionAt = new Date(holdEnd);
    for (const item of open) {
      const key = at > actionAt ? 'overdue' : item.preparedAt ? 'rail' : 'prepare';
      days[key].push({ ref: row.ref, customer: row.name, item, actionAt });
    }
  }

  for (const key of ['prepare', 'rail', 'overdue'] as const) {
    days[key].sort((a, b) => a.actionAt.getTime() - b.actionAt.getTime());
  }
  days.collected.sort((a, b) => b.actionAt.getTime() - a.actionAt.getTime());
  return days;
}
