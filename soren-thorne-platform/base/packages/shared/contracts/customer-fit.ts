import { z } from 'zod';
import { pageQuery } from './service.ts';

export const fitBrand = z.object({
  brand: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]{1,80}$/),
});
export const fitPreferencesQuery = pageQuery.extend({
  sort: z.enum(['brand', 'size', 'date']).default('brand'),
  size: z.string().trim().min(1).max(16).optional(),
});
export const fitPreference = z
  .object({
    size: z.string().trim().min(1).max(16),
    note: z.string().trim().max(300).default(''),
  })
  .strict();
export type FitPreference = z.infer<typeof fitPreference>;
export type BrandFit = FitPreference & { brand: string; name: string; changedAt: string };
export type FitLabel = { id: string; name: string; sizes: string[] };
