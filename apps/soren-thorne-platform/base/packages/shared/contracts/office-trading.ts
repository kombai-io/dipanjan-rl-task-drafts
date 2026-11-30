import { z } from 'zod';
import { day } from './service.ts';
export const tradingKinds = z.enum([
  'sell-through',
  'collections',
  'no-shows',
  'alert-conversion',
  'hem-turnaround',
  'returns-rate',
]);
export type Measure = z.infer<typeof tradingKinds>;
export const tradingQuery = z
  .object({
    kind: tradingKinds.default('collections'),
    from: day,
    to: day,
    compareFrom: day.optional(),
    compareTo: day.optional(),
    group: z.enum(['brand', 'category']).default('brand'),
    shop: z.string().max(100).optional(),
  })
  .superRefine((p, c) => {
    if (p.to < p.from)
      c.addIssue({ code: 'custom', path: ['to'], message: 'End the period after it starts.' });
    if (
      Boolean(p.compareFrom) !== Boolean(p.compareTo) ||
      (p.compareFrom && p.compareTo && p.compareFrom > p.compareTo)
    )
      c.addIssue({
        code: 'custom',
        path: ['compareTo'],
        message: 'Enter both comparison dates in order.',
      });
  });
export type TradingRow = {
  key: string;
  shop: string;
  group: string;
  numerator: number;
  denominator: number;
  value: number | null;
  prior: number | null;
};
export type TradingSheet = {
  kind: Measure;
  rows: TradingRow[];
  total: Pick<TradingRow, 'numerator' | 'denominator' | 'value' | 'prior'>;
  unit: string;
  numeratorLabel: string;
  denominatorLabel: string;
  note: string;
  from: string;
  to: string;
  compareFrom: string;
  compareTo: string;
};
export const measures: Record<Measure, string> = {
  'sell-through': 'Sell-through',
  collections: 'Collected against expired',
  'no-shows': 'No-shows',
  'alert-conversion': 'Alert conversion',
  'hem-turnaround': 'Hem turnaround',
  'returns-rate': 'Returns rate',
};
