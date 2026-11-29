import { z } from 'zod';

export const customerProfile = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  phone: z.string(),
  locale: z.enum(['en', 'es']),
  homeShop: z.string(),
});
export type CustomerProfile = z.infer<typeof customerProfile>;

export const staffProfile = z.object({
  email: z.string().email(),
  name: z.string(),
  role: z.string(),
  shopId: z.string().nullable(),
});
export type StaffProfile = z.infer<typeof staffProfile>;
