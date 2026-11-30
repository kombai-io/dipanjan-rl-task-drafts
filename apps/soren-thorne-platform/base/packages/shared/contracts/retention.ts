import { z } from 'zod';
export const retentionAge = z
  .number()
  .int('Use a whole number of days.')
  .min(1, 'Keep at least one day.')
  .max(36500, 'Choose up to 36,500 days.');
export const retentionChange = z.object({
  days: retentionAge,
  version: z.number().int().nonnegative(),
});
export type ArchiveRun = {
  month: string;
  at: string;
  before: string;
  days: number;
  archived: number;
};
export type RetentionSheet = {
  days: number;
  version: number;
  changedAt: string | null;
  eligible: number;
  archived: number;
  runs: ArchiveRun[];
};
