import { z } from 'zod';
import { writeTime } from './vendor.ts';

export const clockParams = z.object({ asOf: writeTime.optional() });
export const identifier = z.string().trim().min(1).max(160);
export const emailAddress = z
  .string()
  .trim()
  .email()
  .max(254)
  .transform((value) => value.toLowerCase());
export const refParams = z.object({
  ref: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^ST-[A-Z0-9]{4}$/),
});
export const slugParams = z.object({ slug: identifier });
export const recordParams = z.object({ id: identifier });
export const day = z.string().date();
export const pageNumber = z.coerce.number().int().min(1).max(1000000);
export const pageSize = z.coerce.number().pipe(z.union([z.literal(25), z.literal(50)]));
export const emptyBody = z.object({}).strict().optional();
export const directions = z.enum(['asc', 'desc']);
export const pageQuery = clockParams.extend({
  page: pageNumber.optional(),
  pageSize: pageSize.default(25),
  q: z.string().trim().max(200).default(''),
  direction: directions.optional(),
});
export const serviceProblem = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    fields: z.record(z.string()).optional(),
  }),
});
export type ServiceProblem = z.infer<typeof serviceProblem>;

export const writeKey = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9._:/-]{1,160}$/, 'Supply a valid idempotency key.');
