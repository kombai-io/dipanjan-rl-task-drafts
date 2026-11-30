import { z } from 'zod';
export const jobStates = z.enum(['scheduled', 'running', 'retry', 'completed', 'dead', 'missed']);
export type JobState = z.infer<typeof jobStates>;
export const jobKinds = z.enum([
  'reservation-messages',
  'hold-reminders',
  'back-in-stock',
  'wishlist-digest',
  'event-reminders',
  'newsletter-send',
  'data-export',
  'nightly-export',
  'search-index',
  'audit-retention',
  'content-publish',
  'customer-email',
]);
export type JobKind = z.infer<typeof jobKinds>;
export const queueRequest = z.object({
  kind: jobKinds,
  key: z.string().trim().min(1).max(250),
  runAt: z.coerce.date(),
  payload: z.record(z.unknown()).default({}),
});
export const queueFilters = z.object({
  state: jobStates.optional(),
  kind: jobKinds.optional(),
  q: z.string().trim().max(120).default(''),
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce
    .number()
    .refine((n) => [25, 50].includes(n))
    .default(25),
  sort: z.enum(['time', 'attempts', 'kind']).default('time'),
  direction: z.enum(['asc', 'desc']).default('desc'),
});
export const queueId = z.object({ id: z.string().uuid() });
export const queueReplay = z
  .object({ reason: z.string().trim().min(1).max(500).optional() })
  .strict();
