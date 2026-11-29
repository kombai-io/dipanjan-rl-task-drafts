import { z } from 'zod';
import { clockParams, day, emailAddress, identifier, pageNumber, pageQuery } from './service.ts';
import { locale, newReservation } from './vendor.ts';
import { phoneKey } from './account.ts';

export const loginBody = z.object({ email: emailAddress });
export const signInToken = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/) });
export const catalogPageQuery = clockParams.extend({
  page: pageNumber.optional(),
  pageSize: z.coerce.number().pipe(z.literal(48)).default(48),
});
export const searchQuery = catalogPageQuery.extend({
  q: z.string().trim().max(200).default(''),
  shop: identifier.default('red-hook'),
  lang: locale.default('en'),
});
export const guestCode = z.object({
  code: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]{6}$/),
});
export const lookupQuery = clockParams.merge(guestCode);
export const pickupRequest = newReservation.omit({ at: true }).extend({
  phone: z
    .string()
    .trim()
    .max(40)
    .refine(
      (v) => /^[+\d().\s-]+$/.test(v) && /^\d{10}$/.test(phoneKey(v)),
      'Enter a US mobile number.',
    ),
  when: z.enum(['Today, after 3pm', 'Tomorrow, from 11am', 'Later this week']),
});
export const webAlert = z.object({
  slug: identifier,
  size: identifier,
  email: emailAddress,
  locale: locale.optional(),
});
export const alertChanges = z.object({ size: identifier });
export const feedbackBody = z.object({ helpful: z.boolean() });
export const reservationList = pageQuery.extend({
  status: z.enum(['getting', 'ready', 'ended', 'collected', 'cancelled']).optional(),
  sort: z.enum(['date', 'status', 'ref']).default('date'),
});
export const purchaseList = pageQuery
  .extend({
    from: day.optional(),
    to: day.optional(),
    sort: z.enum(['date', 'total']).default('date'),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    path: ['to'],
    message: 'Choose an end date on or after the start.',
  });
export const alertList = pageQuery.extend({
  sort: z.enum(['date', 'slug', 'size']).default('date'),
});
export const wishlistQuery = pageQuery.extend({ sort: z.enum(['slug', 'size']).default('slug') });
