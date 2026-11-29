import { z } from 'zod';
import { catalogImagePath } from './office-catalog.ts';
import { clockParams, pageQuery } from './service.ts';
export const presets = {
  square: { label: 'Square', width: 600, height: 600 },
  portrait: { label: 'Portrait', width: 600, height: 800 },
  landscape: { label: 'Landscape', width: 900, height: 600 },
} as const;
export const cropPreset = z.enum(['square', 'portrait', 'landscape']);
export type Preset = z.infer<typeof cropPreset>;
export const cropQuery = clockParams.extend({ path: catalogImagePath, preset: cropPreset });
export const mediaSearch = pageQuery.extend({
  folder: z.enum(['products', 'editorial', 'shops']).optional(),
  usage: z.enum(['used', 'unused']).optional(),
  sort: z.enum(['path', 'en', 'es', 'uses']).default('path'),
});
const alt = z
  .string()
  .trim()
  .min(1, 'Describe the photograph.')
  .max(300, 'Use up to 300 characters.');
export const mediaEdit = z.object({
  path: catalogImagePath,
  version: z.number().int().nonnegative(),
  replacement: catalogImagePath,
  preset: cropPreset.nullable(),
  en: alt,
  es: alt,
});
export type MediaEdit = z.infer<typeof mediaEdit>;
/** The office record behind a use, where the office has an editor for it. */
export type PhotoRecord = { type: 'product' | 'journal' | 'lookbook'; id: string };
export type PhotoUse = { label: string; route: string; record?: PhotoRecord };
export type MediaRow = MediaEdit & { uses: PhotoUse[] };
export type MediaSheet = { rows: MediaRow[]; total: number; page: number; choices: string[] };
export type MediaOverride = { src: string; en: string; es: string };
export type MediaMap = Record<string, MediaOverride>;
export function mediaSrc(path: string, preset: Preset | null) {
  return preset ? '/api/web/media/crop?' + new URLSearchParams({ path, preset }) : path;
}
