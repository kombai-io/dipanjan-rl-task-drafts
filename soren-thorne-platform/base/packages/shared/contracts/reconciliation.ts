import { z } from 'zod';
import { clockParams, day } from './service.ts';
export const reconciliationDay = clockParams.extend({ day });
export const reconciliationRange = clockParams.extend({
  to: day,
  days: z.coerce.number().pipe(z.union([z.literal(7), z.literal(30)])),
});
export type RangeDay = { day: string; compared: number; mismatches: number };
export const registerStatus = z.enum(['recorded', 'partly cancelled', 'cancelled']);
export const registerRow = z.object({
  ref: z.string(),
  lines: z.number().int().nonnegative(),
  status: registerStatus,
});
export type RegisterRow = z.infer<typeof registerRow>;
export type Difference =
  | 'Matches'
  | 'Missing confirmation'
  | 'Missing at till'
  | 'Repeated confirmation'
  | 'Line count differs'
  | 'Status differs';
export type Reconciled = {
  ref: string;
  platform: string;
  till: string;
  platformLines: number | null;
  tillLines: number | null;
  finding: Difference;
};
export function compareRegisters(confirmations: RegisterRow[], till: RegisterRow[]): Reconciled[] {
  const grouped = new Map<string, RegisterRow[]>();
  for (const record of confirmations) {
    const group = grouped.get(record.ref) ?? [];
    group.push(record);
    grouped.set(record.ref, group);
  }
  const shop = new Map(till.map((r) => [r.ref, r]));
  return [...new Set([...grouped.keys(), ...shop.keys()])].sort().map((ref) => {
    const copies = grouped.get(ref) ?? [],
      receipt = copies[0],
      other = shop.get(ref);
    let finding: Difference = 'Matches';
    if (!receipt) finding = 'Missing confirmation';
    else if (!other) finding = 'Missing at till';
    else if (copies.length > 1) finding = 'Repeated confirmation';
    else if (receipt.lines !== other.lines) finding = 'Line count differs';
    else if (receipt.status !== other.status) finding = 'Status differs';
    return {
      ref,
      platform: copies.map((c) => c.status).join(', '),
      till: other?.status ?? '',
      platformLines: copies.length ? copies.reduce((n, c) => n + c.lines, 0) : null,
      tillLines: other?.lines ?? null,
      finding,
    };
  });
}
