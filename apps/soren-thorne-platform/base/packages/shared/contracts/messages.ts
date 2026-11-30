import { z } from 'zod';

import { clockParams, day, directions, pageNumber, pageSize } from './service.ts';
import { hemRefParams } from './hems.ts';

export type Message = {
  kind: 'email' | 'text';
  name: string;
  sendAt: Date;
  subject?: string;
  body: string;
};
export const messageReference = z.object({
  ref: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^ST-[A-Z0-9]{4}$/),
  code: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]{6}$/),
});

export const digestWeek = z
  .string()
  .date()
  .refine((value) => new Date(value + 'T12:00:00Z').getUTCDay() === 4, 'Choose a Thursday.');
export const messagePreviewQuery = z.union([
  clockParams.extend({
    digest: z.string().trim().min(1).max(160),
    week: digestWeek,
    hem: z.undefined(),
    ref: z.undefined(),
    code: z.undefined(),
  }),
  clockParams.extend({
    digest: z.undefined(),
    hem: hemRefParams.shape.ref,
    ref: z.undefined(),
    code: z.undefined(),
  }),
  clockParams.merge(messageReference).extend({ digest: z.undefined(), hem: z.undefined() }),
]);
export const deliveryQuery = clockParams.extend({
  q: z.string().trim().max(200).default(''),
  kind: z.enum(['email', 'text']).optional(),
  locale: z.enum(['en', 'es']).optional(),
  status: z.enum(['delivered', 'sent', 'failed']).optional(),
  from: day.optional(),
  to: day.optional(),
  sort: z
    .enum(['id', 'ref', 'recipient', 'name', 'kind', 'locale', 'sendAt', 'sentAt', 'status'])
    .default('sentAt'),
  dir: directions.default('desc'),
  page: pageNumber.default(1),
  pageSize: pageSize.default(25),
  offset: z.coerce.number().int().nonnegative().max(1000000).optional(),
});
export const deliveryRetry = z.object({ id: z.string().min(1).max(250) });
export type DeliveryOutcome = 'delivered' | 'sent' | 'bounced' | 'failed';
