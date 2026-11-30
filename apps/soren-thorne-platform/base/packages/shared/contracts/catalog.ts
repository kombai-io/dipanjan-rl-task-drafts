import { z } from 'zod';

const productCopy = z.object({
  name: z.string(),
  color: z.string(),
  description: z.string(),
  details: z.array(z.string()),
  materials: z.string(),
  care: z.string(),
  origin: z.string(),
});
export const productRecord = productCopy.extend({
  slug: z.string(),
  brand: z.string(),
  swatch: z.string(),
  price: z.number().nonnegative(),
  category: z.string(),
  isNew: z.boolean(),
  featuredOrder: z.number().int().nonnegative().optional(),
  arrivalDate: z.string().date().nullable().optional(),
  sizes: z.array(z.string()),
  image: z.string(),
  spanish: productCopy.partial().optional(),
  gallery: z
    .array(z.object({ src: z.string(), alt: z.string(), spanishAlt: z.string() }))
    .optional(),
});
export type Product = z.infer<typeof productRecord>;

export const eventRecord = z.object({
  date: z.string(),
  time: z.string(),
  title: z.string(),
  shopId: z.string().nullable(),
  note: z.string(),
  slug: z.string().optional(),
  spanish: z
    .object({ title: z.string(), note: z.string(), time: z.string().optional() })
    .optional(),
});
export type ShopEvent = z.infer<typeof eventRecord>;

export function catalogSlug(value: string) {
  return value
    .toLowerCase()
    .replaceAll('ø', 'o')
    .replaceAll('æ', 'ae')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function publicEventSlug(event: ShopEvent) {
  return event.slug ?? catalogSlug(event.title);
}
