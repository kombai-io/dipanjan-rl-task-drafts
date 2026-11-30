import { z } from 'zod';
import {
  clockParams,
  day,
  directions,
  identifier,
  pageNumber,
  pageSize,
  refParams,
} from './service.ts';
import {
  condition,
  issueGiftCard,
  postCount,
  postReturn,
  receiveDelivery,
} from './vendor-retail.ts';

const key = z.string().regex(/^[A-Za-z0-9._:/-]{1,160}$/);
export const deskKey = z.object({ key });
export const listQuery = clockParams.extend({
  q: z.string().trim().max(160).default(''),
  sort: identifier.optional(),
  direction: directions.optional(),
  page: pageNumber.default(1),
  limit: pageSize.default(25),
});
export const deskDeliveryList = listQuery.extend({
  status: z.enum(['expected', 'received']).default('expected'),
});
export const deskReceive = receiveDelivery.pick({ lines: true }).merge(deskKey);
export const deskCountList = listQuery.extend({
  status: z.enum(['reviewed', 'posted', 'all']).default('all'),
});
export const deskCountSheetQuery = listQuery.extend({
  group: z.enum(['brand', 'category']).default('brand'),
  value: z.string().trim().max(160).default(''),
});
export const deskCountSubmit = postCount.pick({ lines: true }).superRefine((value, ctx) => {
  value.lines.forEach((row, index) => {
    if (row.expected !== undefined)
      ctx.addIssue({
        code: 'custom',
        path: ['lines', index, 'expected'],
        message: 'The sheet begins with blind counts.',
      });
  });
});
export const deskVersion = z.object({ version: z.number().int().positive() });
export const deskCountApprove = deskKey.merge(deskVersion);
export const deskSlipSelection = clockParams.extend({
  refs: z
    .string()
    .transform((value) => value.split(','))
    .pipe(refParams.shape.ref.array().min(1).max(50)),
});
export const deskPostReturn = postReturn
  .pick({ purchaseId: true, lines: true, outcome: true })
  .merge(deskKey);
export const deskIssueGiftCard = issueGiftCard
  .pick({ amountCents: true, buyer: true, recipient: true, message: true })
  .merge(deskKey);
export { condition };

export const issueStatus = z.enum(['open', 'resolved']);
export const issueKind = z.enum(['callback', 'piece', 'hold-extension', 'handover']);
const noteText = z.string().trim().min(1).max(1000);
export const issueInput = z
  .object({
    title: z.string().trim().min(1).max(160),
    kind: issueKind,
    ownerEmail: z.string().email(),
    dueOn: day,
    reservationRef: refParams.shape.ref.optional(),
    note: noteText,
  })
  .superRefine((row, ctx) => {
    if (row.kind === 'hold-extension' && !row.reservationRef) {
      ctx.addIssue({
        code: 'custom',
        path: ['reservationRef'],
        message: 'Enter the reservation reference.',
      });
    }
  });
export const issueEdit = z
  .object({
    title: z.string().trim().min(1).max(160),
    ownerEmail: z.string().email(),
    dueOn: day,
    status: issueStatus,
  })
  .merge(deskVersion);
export const issueNoteInput = z.object({ body: noteText });
export const issueNoteEdit = issueNoteInput.merge(deskVersion);
export const issueNoteParams = z.object({ id: identifier, noteId: identifier });
export const issueList = listQuery.extend({
  status: z.enum(['open', 'resolved', 'all']).default('open'),
  kind: issueKind.optional(),
  owner: z.string().email().optional(),
  due: z.enum(['today', 'overdue']).optional(),
});
export const walkInInput = z.object({
  name: z.string().trim().min(1).max(160),
  guests: z.number().int().min(1).max(12),
});
export const eventAttendanceParams = z.object({ slug: identifier, id: identifier });
export type DeskListQuery = z.infer<typeof listQuery>;
export type IssueInput = z.infer<typeof issueInput>;
export type IssueEdit = z.infer<typeof issueEdit>;
