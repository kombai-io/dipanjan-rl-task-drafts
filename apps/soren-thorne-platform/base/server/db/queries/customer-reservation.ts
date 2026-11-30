import type { CustomerProfile } from '@st/shared/contracts/session';
import {
  changedPickupWindow,
  collectionOptions,
  editEligibility,
  holdCutoff,
  recordedPickupWindow,
  stillHeld,
  type ReservationChange,
  type ReservationChangeView,
} from '@st/shared/contracts/customer-reservation';
import type { Reservation, Store } from '@st/shared/types';
import type { Database } from '../index.ts';
import { ApiError } from '../../lib/errors.ts';
import { belongsTo, withoutCode } from './account.ts';
import { recordAudit } from './audit.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';

export type ReservationChangeVendor = Pick<
  ShopSystemClient,
  'reservations' | 'shops' | 'changeReservationWhen' | 'cancelReservation'
>;

function changeView(row: Reservation, home: Store, at: Date): ReservationChangeView {
  const reservation = withoutCode(row);
  const cutoff = holdCutoff(recordedPickupWindow(reservation, home));
  return {
    reservation,
    eligibility: editEligibility(reservation, at, cutoff),
    collectBy: cutoff.toISOString(),
    choices: collectionOptions.map((when) => ({
      when,
      collectBy: holdCutoff(changedPickupWindow(home, at, when)).toISOString(),
    })),
  };
}

async function ownedChangeContext(
  vendor: ReservationChangeVendor,
  user: CustomerProfile,
  ref: string,
  at: Date,
) {
  const rows = await vendor.reservations(at);
  const row = rows.find((record) => record.ref === ref && belongsTo(user, record));
  if (!row) throw new ApiError(404, 'RESERVATION_NOT_FOUND', 'This reservation is unavailable.');
  const home = (await vendor.shops(at)).find((shop) => shop.id === 'red-hook');
  if (!home) throw new ApiError(502, 'SHOP_UNAVAILABLE', 'Pickup details are unavailable.');
  return { view: changeView(row, home, at), home };
}

export async function ownedChangeView(
  vendor: ReservationChangeVendor,
  user: CustomerProfile,
  ref: string,
  at: Date,
) {
  return (await ownedChangeContext(vendor, user, ref, at)).view;
}

export async function applyReservationChange(
  db: Database,
  vendor: ReservationChangeVendor,
  user: CustomerProfile,
  ref: string,
  input: ReservationChange,
  at: Date,
) {
  const { view: before, home } = await ownedChangeContext(vendor, user, ref, at);
  if (before.eligibility === 'prepared')
    throw new ApiError(409, 'RESERVATION_PREPARED', 'Your pieces are already being prepared.');
  if (before.eligibility === 'closed')
    throw new ApiError(409, 'RESERVATION_CLOSED', 'This reservation has closed.');
  const active = before.reservation.items.filter(stillHeld);
  if (
    input.action === 'remove' &&
    (input.lineIds.some((id) => !active.some((line) => line.id === id)) ||
      input.lineIds.length >= active.length)
  ) {
    throw new ApiError(
      400,
      'RESERVATION_LINES',
      'Choose held pieces and leave at least one on the reservation.',
      {
        lineIds: 'Choose held pieces and leave at least one on the reservation.',
      },
    );
  }
  if (input.action === 'when' && input.when === before.reservation.when) return before;
  let updated: Reservation;
  try {
    updated =
      input.action === 'when'
        ? await vendor.changeReservationWhen(ref, input.when, at)
        : await vendor.cancelReservation(ref, at, input.lineIds);
  } catch (error) {
    if (error instanceof Error && 'statusCode' in error && error.statusCode === 409) {
      throw new ApiError(
        409,
        'RESERVATION_CHANGED',
        'The reservation changed while you were editing it. Reload and check its latest status.',
      );
    }
    throw error;
  }
  await recordAudit(db, {
    actor: user.id,
    entity: 'reservation',
    entityId: ref,
    action: input.action === 'when' ? 'change-collection' : 'remove-pieces',
    at,
    before: before.reservation,
    after: withoutCode(updated),
  });
  return changeView(updated, home, at);
}
