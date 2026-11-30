import { z } from 'zod';
import { day, emailAddress, writeKey } from './service.ts';
import { listQuery, deskVersion } from './desk-operations.ts';

export const callbackStatus = z.enum(['open', 'closed']);
export const callbackList = listQuery.extend({
  status: z.enum(['open', 'closed', 'all']).default('open'),
  owner: emailAddress.optional(),
});
const text = (max: number, description: string) => z.string().trim().min(1, description).max(max);
export const callbackDetails = z.object({
  customer: text(100, 'Enter the customer’s name.'),
  phone: z
    .string()
    .trim()
    .max(32)
    .regex(/^[+()0-9 .-]+$/, 'Enter a phone number.')
    .refine((v) => v.replace(/\D/g, '').length >= 7, 'Enter a phone number.'),
  piece: text(160, 'Describe the piece or size requested.'),
  size: z.string().trim().max(50),
  owner: emailAddress,
  due: day,
});
const note = text(1500, 'Enter a thread note.');
export const createCallback = callbackDetails.extend({ key: writeKey, note });
export const changeCallback = z.discriminatedUnion('action', [
  deskVersion.extend({ action: z.literal('assign'), owner: emailAddress, due: day }),
  deskVersion.extend({ action: z.literal('note'), note }),
  deskVersion.extend({
    action: z.literal('close'),
    outcome: text(500, 'Record the call-back outcome.'),
  }),
]);
export type CallbackDetails = z.infer<typeof callbackDetails>;
export type CallbackChange = z.infer<typeof changeCallback>;
export type CallbackRecord = CallbackDetails & {
  id: string;
  version: number;
  status: z.infer<typeof callbackStatus>;
  outcome: string;
};
export type CallbackThread = { version: number; at: string; actor: string; body: string };
export type CallbackView = { request: CallbackRecord; thread: CallbackThread[] };
