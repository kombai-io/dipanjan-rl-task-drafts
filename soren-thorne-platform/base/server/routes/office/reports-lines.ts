import { pickupWindow } from '@st/shared/pickup';
import type { OfficeReservation, OfficeShop } from '@st/shared/contracts/office';
import type { ReservationItem, Store } from '@st/shared/types';

export function officeShop({ id, name }: Store): OfficeShop {
  return { id, name };
}

const happened = (stamp: string | null, at: Date) =>
  stamp !== null && Date.parse(stamp) <= at.getTime();

export function officeLineStatus(
  item: ReservationItem,
  createdAt: Date,
  at: Date,
  shop?: Store,
): OfficeReservation['items'][number]['status'] {
  if (happened(item.collectedAt, at)) return 'Collected';
  if (happened(item.cancelledAt, at)) return 'Cancelled';
  const releasedAt =
    item.releasedAt && happened(item.releasedAt, at) ? new Date(item.releasedAt) : null;
  if (shop && pickupWindow(shop, createdAt).holdEnds <= (releasedAt ?? at)) return 'Expired';
  return releasedAt ? 'Released' : 'Holding';
}
