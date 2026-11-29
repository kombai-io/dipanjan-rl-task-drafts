import { z } from 'zod';
import { day, identifier, clockParams, pageNumber, pageSize } from './service.ts';
export const officeEventSignup = z.object({
  name: z.string().trim().min(1).max(160),
  email: z.string().trim().email().toLowerCase(),
  guests: z.number().int().min(1).max(6),
  locale: z.enum(['en', 'es']),
});
export const capacityEdit = z.object({
  capacity: z.number().int().min(1).max(1500),
  revision: z.number().int().nonnegative(),
});
export const officeWorkQuery = clockParams.extend({
  q: z.string().trim().max(200).default(''),
  page: pageNumber.default(1),
  pageSize: pageSize.default(25),
  sort: identifier.optional(),
  dir: z.enum(['asc', 'desc']).default('asc'),
  from: day.optional(),
  to: day.optional(),
  shop: z.enum(['red-hook', 'fort-greene', 'greenpoint']).optional(),
});
export const attendanceQuery = officeWorkQuery
  .pick({ q: true, page: true, pageSize: true, dir: true, asOf: true })
  .extend({
    sort: z
      .enum(['createdAt', 'name', 'email', 'guests', 'status', 'checkedAt'])
      .default('createdAt'),
  });
export const eventSlugParams = z.object({ slug: identifier });
export type RsvpEntry = {
  id: string;
  eventSlug: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  shopId: string | null;
  name: string;
  email: string;
  guests: number;
  locale: 'en' | 'es';
  status: 'confirmed' | 'waitlisted' | 'cancelled';
  createdAt: string;
  checkedAt: string | null;
};
export type EventSeats = {
  eventSlug: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  shopId: string | null;
  capacity: number;
  confirmed: number;
  waiting: number;
  remaining: number;
  checkedIn: number;
  revision: number;
};
