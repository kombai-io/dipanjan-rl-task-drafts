import { z } from 'zod';
import { identifier } from './service.ts';
import { pickupWindow } from '../pickup.ts';
import type { Reservation, ReservationItem, Store } from '../types.ts';

export const collectionOptions = [
  'Today, after 3pm',
  'Tomorrow, from 11am',
  'Later this week',
] as const;

export const collectionOption = z.enum(collectionOptions);
export type CollectionOption = z.infer<typeof collectionOption>;

export const changeReservation = z.discriminatedUnion('action', [
  z.object({ action: z.literal('when'), when: collectionOption }).strict(),
  z
    .object({
      action: z.literal('remove'),
      lineIds: z
        .array(identifier)
        .min(1)
        .max(80)
        .refine((ids) => new Set(ids).size === ids.length, {
          message: 'Select each piece only once.',
        }),
    })
    .strict(),
]);
export type ReservationChange = z.infer<typeof changeReservation>;

export type EditableReservation = Omit<Reservation, 'code'> & { whenChangedAt?: string };

export type ReservationChangeView = {
  reservation: EditableReservation;
  eligibility: 'open' | 'prepared' | 'closed';
  collectBy: string;
  choices: { when: CollectionOption; collectBy: string }[];
};

export function stillHeld(line: ReservationItem) {
  return !line.collectedAt && !line.releasedAt && !line.cancelledAt;
}

export function changedPickupWindow(shop: Store, at: Date, when: CollectionOption) {
  const original = pickupWindow(shop, at);
  if (when === collectionOptions[2]) return original;
  const tomorrow = when === collectionOptions[1];
  const desired = new Date(
    at.getFullYear(),
    at.getMonth(),
    at.getDate() + Number(tomorrow),
    tomorrow ? 11 : 15,
  );
  return pickupWindow(shop, at, desired > original.ready ? desired : original.ready);
}

export function recordedPickupWindow(
  row: EditableReservation,
  shop: Store,
  toDate = (value: string) => new Date(value),
) {
  const option = collectionOption.safeParse(row.when);
  if (row.whenChangedAt && option.success)
    return changedPickupWindow(shop, toDate(row.whenChangedAt), option.data);
  return pickupWindow(shop, toDate(row.createdAt));
}

export function holdCutoff(window: ReturnType<typeof pickupWindow>) {
  return window.open.at(-1)?.to ?? window.holdEnds;
}

export function editEligibility(
  row: EditableReservation,
  at: Date,
  collectBy: Date,
): ReservationChangeView['eligibility'] {
  if (row.items.some((line) => line.preparedAt)) return 'prepared';
  return row.items.some(stillHeld) && at < collectBy ? 'open' : 'closed';
}
