import { z } from 'zod';
import { catalogImagePath } from './office-catalog.ts';
import type { WorkVersion } from './office-operations.ts';
const title = z.string().trim().min(1, 'Enter a title.').max(160);
const paragraph = z.string().trim().min(1, 'Enter the editorial copy.').max(2000);
const slug = z
  .string()
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use a lowercase public URL.');
const bilingual = (field: typeof paragraph) => z.object({ en: field, es: field });
export const lookbookPanel = z.object({
  piece: slug,
  image: catalogImagePath,
  caption: bilingual(paragraph),
  alt: bilingual(title),
});
export const lookbook = z.object({
  slug,
  title: bilingual(title),
  intro: bilingual(paragraph),
  panels: lookbookPanel
    .array()
    .min(1, 'Add at least one piece.')
    .max(24)
    .refine((p) => new Set(p.map((row) => row.piece)).size === p.length, 'Choose each piece once.'),
});
export const bookChange = z.object({
  record: lookbook,
  version: z.number().int().nonnegative(),
  action: z.enum(['draft', 'publish', 'schedule']),
  schedule: z.string().datetime({ offset: true }).nullable().default(null),
});
export type Lookbook = z.infer<typeof lookbook>;
export type BookEdition = {
  record: Lookbook;
  state: 'draft' | 'published' | 'scheduled';
  schedule: string | null;
};
export type BookSheet = { editions: WorkVersion<BookEdition>[] };
export type BookListing = {
  slug: string;
  title: Lookbook['title'];
  state: BookEdition['state'];
  when: string;
  pieces: number;
};
export type PublicLook = Lookbook & {
  products: Record<string, { name: Lookbook['title']; price: number }>;
};
export type BookChoice = { slug: string; name: string; image: string };
