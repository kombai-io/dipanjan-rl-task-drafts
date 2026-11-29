import { z } from 'zod';
import { phoneKey } from './account.ts';
import {
  clockParams,
  day,
  directions,
  emptyBody,
  identifier,
  pageNumber,
  pageSize,
  refParams,
} from './service.ts';

export const deskRefParams = refParams;
export const deskLineParams = z.object({ lineId: identifier });
export const deskQueueQuery = clockParams.extend({ shop: identifier.optional() });
export const deskStockQuery = clockParams.extend({ slug: identifier.optional() });
export const deskNoteBody = z.object({ body: z.string().trim().min(1).max(1000) });
export const deskNoteEditBody = deskNoteBody.extend({ version: z.number().int().positive() });
const noteId = z.coerce.number().int().positive();
export const deskNoteParams = refParams.extend({ noteId });
export const deskCustomerParams = z.object({ id: z.string().trim().min(1).max(120) });
export const deskCustomerNoteParams = deskCustomerParams.extend({ noteId });
export const deskPagingQuery = clockParams.extend({
  page: pageNumber.optional(),
  limit: pageSize.optional(),
});
export const deskCustomersQuery = deskPagingQuery.extend({
  phone: z
    .string()
    .trim()
    .max(40)
    .transform(phoneKey)
    .pipe(z.string().regex(/^\d{7,15}$/))
    .optional(),
  q: z.string().trim().max(120).optional(),
  sort: z.enum(['name', 'phone', 'email']).optional(),
  direction: directions.optional(),
});
export const deskDayQuery = clockParams.extend({ date: day.optional() });
export const deskBulkPreparedBody = z.object({
  refs: refParams.shape.ref
    .array()
    .min(1)
    .max(50)
    .refine((refs) => new Set(refs).size === refs.length, 'Duplicate reservation'),
});
export const deskEmptyBody = emptyBody;
