import { z } from 'zod';
import { clockParams, day, directions, identifier, pageNumber, pageSize } from './service.ts';
import { instant, locale } from './vendor.ts';
import { phoneKey } from './account.ts';

export const hemRefParams = z.object({
  ref: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^HM-[A-Z0-9]{4}$/),
});
export const hemStatus = z.enum(['taken-in', 'with-tailor', 'back', 'ready', 'collected']);
const phone = z
  .string()
  .trim()
  .max(40)
  .refine((value) => /^\d{10}$/.test(phoneKey(value)), 'Enter a US mobile number');
const lengths = {
  inseam: z.number().finite().positive().max(150),
  unit: z.enum(['cm', 'in']),
  pinnedNote: z.string().trim().min(1).max(500),
  notes: z.string().trim().max(2000),
};
export const hemTicket = hemRefParams.extend({
  customerId: identifier,
  customerName: identifier,
  phone,
  locale,
  purchaseId: identifier,
  slug: identifier,
  size: identifier,
  ...lengths,
  promisedDate: day,
  shopId: identifier,
  status: hemStatus,
  takenAt: instant,
  outAt: instant.nullable(),
  backAt: instant.nullable(),
  readyAt: instant.nullable(),
  collectedAt: instant.nullable(),
  takenBy: z.string().email(),
  outBy: z.string().email().nullable(),
  backBy: z.string().email().nullable(),
  readyBy: z.string().email().nullable(),
  collectedBy: z.string().email().nullable(),
});
export type HemTicket = z.infer<typeof hemTicket>;
export const hemListQuery = clockParams.extend({
  q: z.string().trim().max(160).default(''),
  status: hemStatus.optional(),
  customerId: identifier.optional(),
  sort: z
    .enum(['ref', 'customerName', 'slug', 'size', 'promisedDate', 'takenAt', 'status', 'open'])
    .default('promisedDate'),
  dir: directions.default('asc'),
  page: pageNumber.default(1),
  pageSize: pageSize.default(25),
});
export const hemPhoneQuery = clockParams.extend({ phone });
export const hemIntake = z.object({
  purchaseId: identifier,
  slug: identifier,
  size: identifier,
  phone,
  contactPhone: phone,
  ...lengths,
});
export const hemTransition = z.object({ status: hemStatus.exclude(['taken-in']) });
