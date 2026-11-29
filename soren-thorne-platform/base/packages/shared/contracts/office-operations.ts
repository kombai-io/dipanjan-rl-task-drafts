import { z } from 'zod';
import { officeWorkQuery } from './office-work.ts';
export const auditFilters = officeWorkQuery
  .extend({
    archive: z.enum(['active', 'archived', 'all']).default('active'),
    sort: z.enum(['at', 'actor', 'action', 'entity']).default('at'),
    dir: z.enum(['asc', 'desc']).default('desc'),
    actor: z.string().trim().max(160).optional(),
    record: z.string().trim().max(160).optional(),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    path: ['to'],
    message: 'End date must follow the start date.',
  });
export type AuditRow = {
  id: number;
  at: string;
  actor: string;
  entity: string;
  entityId: string;
  action: string;
  before: unknown;
  after: unknown;
};
export type FieldDiff = { path: string; before: unknown; after: unknown };
function fields(
  value: unknown,
  path = '',
  bag: Record<string, unknown> = {},
): Record<string, unknown> {
  if (value !== null && typeof value === 'object' && Object.keys(value).length) {
    for (const [key, child] of Object.entries(value))
      fields(child, path ? path + '.' + key : key, bag);
  } else if (path) bag[path] = value;
  return bag;
}
export function fieldDiff(before: unknown, after: unknown): FieldDiff[] {
  const left = fields(before),
    right = fields(after);
  return [...new Set([...Object.keys(left), ...Object.keys(right)])]
    .sort()
    .filter((key) => JSON.stringify(left[key]) !== JSON.stringify(right[key]))
    .map((path) => ({ path, before: left[path], after: right[path] }));
}
export const workKey = z.string().trim().min(1).max(160);
export const revision = z.number().int().min(0);
export type WorkVersion<T> = {
  version: number;
  at: string;
  actor: string;
  action: string;
  value: T;
};
