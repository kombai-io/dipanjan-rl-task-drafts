import { z } from 'zod';
import { customerProfile } from './session.ts';

export function phoneKey(value: string) {
  const digits = value.replace(/\D/g, '');
  return digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
}
const sizes = z.array(z.string().trim().min(1).max(16)).max(12);
export const accountProfile = customerProfile.extend({
  savedSizes: sizes,
  newsletter: z.boolean(),
});
export const updateAccountProfile = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d().\s-]+$/)
    .refine((phone) => /^\d{7,15}$/.test(phoneKey(phone))),
  locale: z.enum(['en', 'es']),
  savedSizes: sizes,
  newsletter: z.boolean(),
});
export const wishlistUpdate = z.object({
  saved: z.boolean(),
  size: z.string().min(1).max(16).nullable().optional(),
});
export const accountWishlist = z.object({
  slugs: z.array(z.string()),
  items: z.array(z.object({ slug: z.string(), size: z.string().nullable() })),
});
export const purchaseRecord = z.object({
  id: z.string(),
  at: z.string(),
  phone: z.string(),
  shopId: z.string(),
  items: z.array(
    z.object({
      slug: z.string(),
      size: z.string(),
      qty: z.number().int().positive(),
      price: z.number().nonnegative(),
    }),
  ),
});
export const alertRecord = z.object({
  id: z.string(),
  at: z.string(),
  slug: z.string(),
  size: z.string(),
  email: z.string().email(),
  shops: z.array(z.string()).nullable(),
  locale: z.enum(['en', 'es']).optional(),
});
export type AccountProfile = z.infer<typeof accountProfile>;
export type AccountPurchase = z.infer<typeof purchaseRecord>;
export type AccountAlert = z.infer<typeof alertRecord>;
