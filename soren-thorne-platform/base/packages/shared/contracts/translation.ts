import { pageQuery } from './service.ts';
import { z } from 'zod';
export const copyKinds = [
  'product',
  'brand',
  'collection',
  'journal',
  'event',
  'lookbook',
] as const;
export type CopyKind = (typeof copyKinds)[number];
export const copyAreas = {
  catalog: ['product', 'brand', 'collection'],
  content: ['journal', 'event', 'lookbook'],
} as const satisfies Record<string, readonly CopyKind[]>;
export type CopyArea = keyof typeof copyAreas;
export const copyStatuses = ['Missing Spanish', 'Translated', 'Reviewed'] as const;
export type CopyStatus = (typeof copyStatuses)[number];
export const translationEdit = z.object({
  key: z.string().min(1).max(420),
  stamp: z.string().regex(/^[a-f0-9]{64}$/),
  spanish: z.string().trim().min(1, 'Enter Spanish copy.').max(120000),
  reviewed: z.boolean(),
});
export const translationBatch = z.object({ edits: translationEdit.array().min(1).max(3000) });
export type TranslationEdit = z.infer<typeof translationEdit>;
export type TranslationField = {
  key: string;
  kind: CopyKind;
  id: string;
  label: string;
  field: string;
  en: string;
  es: string;
  stamp: string;
  status: CopyStatus;
  limit: number;
  multiline: boolean;
};
export const translationHeaders = ['Field key', 'Revision', 'English', 'Spanish', 'Reviewed'];
function csvCopy(text: string) {
  return /^\s*[=+@-]/.test(text) ? "'" + text : text;
}
export function translationCsvRow(row: TranslationField) {
  return [row.key, row.stamp, row.en, row.es, row.status === 'Reviewed' ? 'yes' : 'no'];
}
export function previewTranslation(cells: string[], rows: Map<string, TranslationField>) {
  const [key, stamp, english, rawSpanish, reviewed] = cells;
  const row = rows.get(key);
  if (!row) return 'This field does not exist.';
  if (row.stamp !== stamp || csvCopy(row.en) !== english)
    return 'Source or translation changed. Export again.';
  if (!['yes', 'no'].includes(reviewed)) return 'Set Reviewed to yes or no.';
  const spanish =
    rawSpanish === csvCopy(row.es) ? row.es : rawSpanish.replace(/^'(\s*[=+@-])/, '$1').trim();
  const edit = { key, stamp, spanish, reviewed: reviewed === 'yes' };
  if (spanish === row.es && edit.reviewed === (row.status === 'Reviewed')) return null;
  return fieldProblem(row, spanish) || edit;
}
export function fieldProblem(row: Pick<TranslationField, 'limit' | 'multiline'>, value: string) {
  if (!value.trim()) return 'Enter Spanish copy.';
  const parts = row.multiline ? value.split('\n') : [value];
  if (parts.length > 20) return 'Use up to twenty paragraphs.';
  if (parts.some((p) => !p.trim() || p.trim().length > row.limit))
    return 'Each entry needs 1 to ' + row.limit + ' characters.';
}

export const translationQuery = pageQuery.extend({
  area: z.enum(['catalog', 'content']).optional(),
  kind: z.enum(copyKinds).optional(),
  status: z.enum(copyStatuses).optional(),
  sort: z.enum(['label', 'kind', 'field', 'en', 'es', 'status']).default('label'),
});
export type TranslationPage = {
  rows: TranslationField[];
  total: number;
  available: number;
  /** Fields missing Spanish under the same area, record type and search. */
  missing: number;
  page: number;
};
