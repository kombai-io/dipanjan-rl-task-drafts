import { z } from 'zod';

const shortText = z.string().trim().min(1, 'Enter a value.').max(160);
const copy = z.string().trim().min(1, 'Enter the copy for this language.').max(6000);
const lines = z.array(copy).max(20);
const id = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens.')
  .max(160);
export const catalogImagePath = z
  .string()
  .regex(
    /^\/images\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:jpe?g|png|webp|avif)$/i,
    'Enter a path to an image in /images/.',
  )
  .max(220);
const date = z.string().date('Enter a calendar date.');
const copyFields = z.object({
  name: shortText,
  description: copy,
  details: lines,
  materials: copy,
  care: copy,
  origin: copy,
});

export const officeProductEdit = z.discriminatedUnion('section', [
  copyFields.extend({
    section: z.literal('details'),
    brand: shortText,
    category: shortText,
    isNew: z.boolean(),
    price: z
      .number({ invalid_type_error: 'Enter a price.' })
      .finite('Enter a price.')
      .nonnegative('Enter a price of 0 or more.')
      .max(100_000, 'Enter a price below $100,000.'),
    spanish: copyFields,
  }),
  z.object({
    section: z.literal('variant'),
    color: shortText,
    spanishColor: shortText,
    swatch: z.string().regex(/^#[0-9a-f]{6}$/i, 'Enter a six-digit colour such as #948477.'),
  }),
  z.object({
    section: z.literal('sizes'),
    sizes: z
      .array(shortText)
      .min(1, 'Enter at least one size.')
      .max(20)
      .refine(
        (sizes) => new Set(sizes.map((size) => size.toLowerCase())).size === sizes.length,
        'Each size must be unique.',
      ),
  }),
  z.object({
    section: z.literal('images'),
    image: catalogImagePath,
    gallery: z
      .array(z.object({ src: catalogImagePath, alt: shortText, spanishAlt: shortText }))
      .max(6),
  }),
]);
export type OfficeProductEdit = z.infer<typeof officeProductEdit>;

export const officeBrand = z.object({
  id,
  name: shortText,
  city: shortText.optional(),
  country: z
    .string()
    .regex(/^[A-Z]{2}$/, 'Use a two-letter country code.')
    .optional(),
  online: z.boolean().optional(),
  note: copy,
  spanishNote: copy,
});
export type OfficeBrand = z.infer<typeof officeBrand>;

const collectionFields = z.object({ id, title: shortText, spanishTitle: shortText });
const collectionRules = z.discriminatedUnion('rule', [
  z.object({ rule: z.literal('new') }),
  z.object({
    rule: z.literal('category'),
    categories: z.array(shortText).min(1, 'Choose at least one category.'),
  }),
  z.object({ rule: z.literal('manual'), pieces: z.array(id).max(250) }),
]);
export const officeCollection = collectionRules.and(collectionFields);
export type OfficeCollection = z.infer<typeof officeCollection>;

export const officePost = z.object({
  slug: id,
  date,
  title: shortText,
  author: shortText,
  image: catalogImagePath,
  alt: shortText,
  summary: copy,
  body: lines.min(1, 'Enter at least one paragraph.'),
  spanish: z.object({ title: shortText, summary: copy, alt: shortText, body: lines.optional() }),
});
export type OfficePost = z.infer<typeof officePost>;

export const officeEvent = z.object({
  slug: id,
  date,
  time: z.string().trim().max(80),
  title: shortText,
  shopId: id.nullable(),
  note: copy,
  spanish: z.object({ title: shortText, note: copy, time: z.string().trim().max(80).optional() }),
});
export type OfficeEvent = z.infer<typeof officeEvent>;

export function officeChange<T extends z.ZodTypeAny>(record: T) {
  return z.object({ revision: z.number().int().nonnegative(), record });
}
export type OfficeRecord<T> = { id: string; revision: number; record: T };
