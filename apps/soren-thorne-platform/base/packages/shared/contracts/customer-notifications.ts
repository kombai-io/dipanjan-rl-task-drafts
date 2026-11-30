import { z } from 'zod';
import { emailAddress } from './service.ts';

export const newsletterTopics = ['new-arrivals', 'journal', 'events'] as const;
export const newsletterLocale = z.enum(['en', 'es']);
export const newsletterSignup = z
  .object({ email: emailAddress, locale: newsletterLocale.default('en') })
  .strict();
export const emailToken = z.string().regex(/^[a-f0-9]{64}$/);
export const emailTokenBody = z.object({ token: emailToken }).strict();
export const subscriberPreferences = z.object({
  topics: z
    .array(z.enum(newsletterTopics))
    .max(newsletterTopics.length)
    .transform((values) => [...new Set(values)]),
  locale: newsletterLocale,
  subscribed: z.boolean(),
});
export type SubscriberPreferences = z.infer<typeof subscriberPreferences>;
export const subscriberChanges = subscriberPreferences.extend({ token: emailToken }).strict();

export const notificationKinds = ['reminders', 'digest', 'newsletter', 'events'] as const;
export const notifications = z
  .object({
    reminders: z.boolean(),
    digest: z.boolean(),
    newsletter: z.boolean(),
    events: z.boolean(),
  })
  .strict();
export const notificationChanges = notifications
  .partial()
  .refine((input) => Object.keys(input).length > 0, 'Choose a notification to change.');
export type NotificationPreferences = z.infer<typeof notifications>;
export type NotificationChanges = z.infer<typeof notificationChanges>;

export type DataExport = {
  id: string;
  requestedAt: string;
  readyAt: string | null;
  status: 'queued' | 'ready' | 'failed';
};
