import { z } from 'zod';
import { officeWorkQuery } from './office-work.ts';
import { browserLetter } from './letter-archive.ts';
export const subscriberQuery = officeWorkQuery.extend({
  sort: z.enum(['email', 'locale', 'topics', 'state', 'subscribedAt']).default('email'),
  locale: z.enum(['en', 'es']).optional(),
  state: z.enum(['confirmed', 'unsubscribed', 'pending']).optional(),
});
export const newsletterCopy = z.object({
  subject: z.string().trim().min(1, 'Enter a subject.').max(200),
  body: z.string().trim().min(1, 'Enter the letter.').max(16000),
});
export const campaignEdit = z.object({
  id: z.string().min(1).max(150).optional(),
  version: z.number().int().nonnegative(),
  title: z.string().trim().min(1).max(160),
  segment: z.enum(['all', 'en', 'es']),
  en: newsletterCopy,
  es: newsletterCopy,
  sendAt: z.string().datetime({ offset: true }).nullable(),
});
export type Campaign = z.infer<typeof campaignEdit> & {
  id: string;
  state: 'draft' | 'scheduled' | 'sent';
  delivered: number;
  failed: number;
  audience: number;
  unsubscribed: number;
};
export type Subscriber = {
  email: string;
  locale: 'en' | 'es';
  topics: string[];
  state: 'pending' | 'confirmed' | 'unsubscribed';
  subscribedAt: string;
};
/** The text a subscriber receives: the browser link, the letter and their preferences link. */
export function letterText(
  letter: Pick<Campaign, 'id' | 'en' | 'es'>,
  locale: 'en' | 'es',
  preferences: string,
) {
  return [
    browserLetter(letter.id, locale),
    letter[locale].body,
    (locale === 'es' ? 'Preferencias de la carta: ' : 'Letter preferences: ') + preferences,
  ].join('\n\n');
}
