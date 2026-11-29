import { z } from 'zod';
import { day } from './service.ts';
import { revision } from './office-operations.ts';
export const rotaShop = z.enum(['red-hook', 'fort-greene', 'greenpoint']);
export const rotaQuery = z.object({ shop: rotaShop, week: day });
export const templates = {
  opening: { label: 'Opening shift', start: '09:30', end: '16:00' },
  floor: { label: 'Shop floor', start: '11:00', end: '19:00' },
  closing: { label: 'Closing shift', start: '13:00', end: '19:30' },
} as const;
export const shiftEdit = z
  .object({
    id: z.string().max(160).optional(),
    date: day,
    email: z.string().email(),
    start: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    end: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
    role: z.string().trim().min(1).max(100),
    version: revision,
  })
  .refine((v) => v.start < v.end, { path: ['end'], message: 'End the shift after it begins.' });
export const coverEdit = z.object({
  id: z.string().min(1),
  version: revision,
  substitute: z.string().email(),
  note: z.string().trim().min(1).max(500),
});
export const coverDecision = z.object({
  id: z.string().min(1),
  version: revision,
  decision: z.enum(['approve', 'decline']),
});
export type Shift = {
  id: string;
  shop: z.infer<typeof rotaShop>;
  date: string;
  email: string;
  start: string;
  end: string;
  role: string;
  cover: null | {
    substitute: string;
    note: string;
    state: 'requested' | 'approved' | 'declined';
    requestedBy: string;
    decisionBy?: string;
  };
};
export type RotaSheet = {
  shop: string;
  week: string;
  staff: { name: string; email: string }[];
  shifts: (Shift & { version: number })[];
  totalHours: number;
  hours: { email: string; hours: number }[];
};
export function monday(day: string) {
  const date = new Date(day + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}
export function shiftMinutes(start: string, end: string) {
  const toMinutes = (value: string) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
  return toMinutes(end) - toMinutes(start);
}
