import { z } from 'zod';
import { clockParams, identifier } from './service.ts';
const measure = z.enum(['US', 'bust', 'waist', 'foot', 'inseam', 'backLength']);
export const labelChart = z
  .object({
    brand: identifier,
    kind: z.enum(['clothing', 'shoes']),
    columns: z.array(z.string().min(1)).min(1),
    rows: z.array(z.object({ measure, values: z.array(z.string().min(1)) })).min(1),
    notes: z.object({ en: z.string().min(1), es: z.string().min(1) }),
  })
  .superRefine((chart, ctx) => {
    if (new Set(chart.columns).size !== chart.columns.length)
      ctx.addIssue({ code: 'custom', message: 'Size labels must be unique.' });
    for (const row of chart.rows) {
      if (
        row.values.length !== chart.columns.length ||
        (row.measure !== 'US' &&
          row.values.some((v) => !Number.isFinite(Number(v)) || Number(v) <= 0))
      )
        ctx.addIssue({
          code: 'custom',
          path: ['rows'],
          message: 'Supply a measurement for each size.',
        });
    }
  });
export const sizingQuery = clockParams.extend({ brand: identifier.optional() });
export type LabelChart = z.infer<typeof labelChart>;
export type SizingPage = { labels: { id: string; name: string }[]; chart: LabelChart | null };
