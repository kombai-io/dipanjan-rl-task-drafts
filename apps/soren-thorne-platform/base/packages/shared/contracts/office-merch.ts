import { z } from 'zod';
import { workKey, revision } from './office-operations.ts';
export const merchFields = z.object({
  price: z.number().finite().min(0).max(100000),
  isNew: z.boolean(),
  featuredOrder: z.number().int().nonnegative().max(100000).nullable(),
  arrivalDate: z.string().date().nullable(),
  collections: z.array(workKey).max(50),
});
export type MerchFields = z.infer<typeof merchFields>;
export const merchEdits = z
  .object({
    rows: z
      .array(
        z.object({
          slug: workKey,
          version: revision,
          patch: merchFields
            .partial()
            .refine((p) => Object.keys(p).length > 0, 'Choose fields to edit.'),
        }),
      )
      .min(1)
      .max(300),
  })
  .refine(
    (v) => new Set(v.rows.map((r) => r.slug)).size === v.rows.length,
    'Each product may appear once.',
  );
export const undoMerch = z.object({ id: workKey, version: revision });
export type MerchProduct = MerchFields & {
  slug: string;
  name: string;
  brand: string;
  sizes: string[];
  version: number;
};
export type MerchSheet = {
  products: MerchProduct[];
  collections: { id: string; title: string }[];
  last: { id: string; version: number; actor: string; at: string; count: number } | null;
};
export const merchCsv = ['slug', 'price', 'collections', 'new', 'featured order', 'arrival date'];
export function csvMerch(row: string[], products: MerchProduct[], collections: { id: string }[]) {
  const [slug, price, ids, fresh, rank, arrivalDate] = row.map((c) => c.trim());
  const product = products.find((p) => p.slug === slug);
  if (!product) throw new Error('Unknown product ' + slug + '.');
  if (!price || !['true', 'false'].includes(fresh))
    throw new Error('Enter a price and true or false for new.');
  const patch = merchFields.safeParse({
    price: Number(price),
    isNew: fresh === 'true',
    collections: ids.split('|').filter(Boolean),
    featuredOrder: rank ? Number(rank) : null,
    arrivalDate: arrivalDate || null,
  });
  if (!patch.success)
    throw new Error(patch.error.issues.map((i) => i.path.join('.') + ': ' + i.message).join(', '));
  if (patch.data.collections.some((id) => !collections.some((c) => c.id === id)))
    throw new Error('Use a manual collection from this catalog.');
  return { slug: product.slug, version: product.version, patch: patch.data };
}
