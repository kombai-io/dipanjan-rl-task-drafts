import { z } from 'zod';
export const providerStatus = z.enum(['queued', 'sent', 'delivered', 'bounced', 'failed']);
export type ProviderStatus = z.infer<typeof providerStatus>;
export const transportKind = z.enum(['email', 'text']);
export const providerAt = z.string().datetime({ offset: true });
export const providerEnvelope = z
  .object({
    id: z.string().trim().min(1).max(250),
    recipient: z.string().trim().min(3).max(320),
    kind: transportKind,
    locale: z.enum(['en', 'es']),
    subject: z.string().max(500).nullish(),
    body: z.string().min(1).max(200000),
    at: providerAt,
  })
  .superRefine((row, ctx) => {
    if (row.kind === 'email' && !z.string().email().safeParse(row.recipient).success)
      ctx.addIssue({
        code: 'custom',
        path: ['recipient'],
        message: 'Enter a valid email address.',
      });
    if (row.kind === 'text' && !/^\+?[0-9() .-]+$/.test(row.recipient))
      ctx.addIssue({ code: 'custom', path: ['recipient'], message: 'Enter a mobile number.' });
  });
export type ProviderEnvelope = z.infer<typeof providerEnvelope>;
export const providerEvent = z.object({
  id: z.string().min(1).max(220),
  messageId: z.string().min(1).max(120),
  clientId: z.string().min(1).max(250),
  status: providerStatus,
  at: providerAt,
  reason: z.string().max(400).nullable(),
  recipient: z.string().max(320),
  kind: transportKind,
});
export type ProviderEvent = z.infer<typeof providerEvent>;
export const providerInbox = z.object({
  asOf: providerAt.optional(),
  recipient: z.string().trim().max(320).optional(),
  destination: z.string().trim().max(320).optional(),
  sort: z.enum(['newest', 'oldest', 'recipient']).default('newest'),
  status: providerStatus.optional(),
  kind: transportKind.optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .refine((n) => [25, 50].includes(n))
    .default(25),
});
export type InboxQuery = z.infer<typeof providerInbox>;
export const providerMessage = z.object({
  id: z.string(),
  clientId: z.string(),
  kind: transportKind,
  recipient: z.string(),
  locale: z.enum(['en', 'es']),
  subject: z.string().nullable(),
  body: z.string(),
  at: providerAt,
  status: providerStatus,
});
export type ProviderMessage = z.infer<typeof providerMessage>;
export const providerReport = z.object({
  message: providerMessage,
  events: providerEvent.array(),
  suppressed: z.boolean(),
});
export const providerSuppressions = z
  .object({ recipient: z.string(), reason: z.string(), at: providerAt, messageId: z.string() })
  .array();
export const providerId = z.object({ id: z.string().min(1).max(250) });
export const providerSecret = () => process.env.MESSAGING_API_KEY ?? 'soren-thorne-local-messaging';
export const webhookSecret = () =>
  process.env.MESSAGING_WEBHOOK_SECRET ?? 'soren-thorne-local-delivery-events';

export const providerRetry = z.object({ eventId: z.string().min(1).max(220) }).strict();
export const providerRetryInput = providerRetry.extend({ at: providerAt });
export const providerRetryResult = z.object({
  id: z.string(),
  clientId: z.string(),
  attempt: z.number().int().min(2),
  at: providerAt,
});
