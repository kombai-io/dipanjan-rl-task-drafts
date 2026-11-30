import { z } from 'zod';

const identifier = z.string().trim().min(1).max(160);
export const shopStamp = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
export const instant = z.string().datetime({ offset: true });
export const writeTime = z.union([shopStamp, instant]);
export const locale = z.enum(['en', 'es']);
export const stockMap = z.record(z.record(z.record(z.number().int())));

const collectionChoice = z.string().trim().min(1).max(300);
export const reservationItem = z.object({
  slug: identifier,
  size: identifier,
  storeId: identifier,
  qty: z.number().int().positive().safe(),
  when: collectionChoice.optional(),
});
export const newReservation = z.object({
  at: writeTime,
  name: z.string().trim().min(1).max(160),
  phone: z.string().trim().min(1).max(40),
  email: z.string().email().optional(),
  locale,
  when: collectionChoice,
  items: z.array(reservationItem).nonempty(),
});
export const lineMark = z.object({ at: writeTime });
export const cancelLines = lineMark.extend({ lineIds: z.array(identifier).nonempty().optional() });
export const createAlert = z.object({
  at: writeTime,
  slug: identifier,
  size: identifier,
  email: z.string().email(),
  shops: z.array(identifier).nullable().optional(),
  locale: locale.optional(),
});
export const stockQuery = z.object({
  asOf: writeTime.optional(),
  slug: identifier.optional(),
  shop: identifier.optional(),
});
export const reservationQuery = z.object({
  asOf: writeTime.optional(),
  shop: identifier.optional(),
  status: z.literal('open').optional(),
});
export const movementQuery = z.object({ since: writeTime.optional() });

export type ReservationInput = z.infer<typeof newReservation>;
export type AlertInput = z.infer<typeof createAlert>;

export const editAlert = z.object({
  at: writeTime,
  email: z.string().email(),
  size: identifier.nullable(),
});

export const shopSystemApiHeader = 'x-shop-api-key';
export const defaultShopSystemApiKey = 'soren-thorne-local-shop-system';

export const cursorQuery = z.object({
  cursor: z
    .string()
    .regex(/^[A-Za-z0-9_-]{1,256}$/)
    .optional(),
  limit: z.coerce.number().int().min(1).max(250).optional(),
});
export type CursorPage<T> = { rows: T[]; next: string | null };

export const changeWhen = cancelLines.extend({
  when: newReservation.shape.when,
});
