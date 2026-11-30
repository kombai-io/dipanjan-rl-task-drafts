import { z } from 'zod';
import { clockParams, pageNumber } from './service.ts';
const language = z.enum(['en', 'es']).default('en');
export const editionQuery = clockParams.extend({ lang: language });
export const archiveQuery = editionQuery.extend({
  page: pageNumber.default(1),
  year: z
    .string()
    .regex(/^\d{4}$/)
    .optional(),
  q: z.string().trim().max(150).default(''),
});
export type LetterSummary = { id: string; sentAt: string; subject: string };
export type PublicLetter = LetterSummary & {
  body: string;
  earlier: LetterSummary | null;
  later: LetterSummary | null;
};
export type LetterArchive = {
  rows: LetterSummary[];
  years: string[];
  unfiltered: number;
  total: number;
  first: number;
  last: number;
  page: number;
  pages: number;
};
export const editionPath = (id: string) => '/newsletter/archive/' + encodeURIComponent(id);
export function browserLetter(id: string, lang: 'en' | 'es') {
  const url = new URL(editionPath(id), 'https://sorenandthorne.com');
  url.searchParams.set('lang', lang);
  return (lang === 'es' ? 'Ver en el navegador: ' : 'View in browser: ') + url.href;
}
