import { z } from 'zod';
import { officeEventSignup } from './office-work.ts';
import { pageQuery } from './service.ts';

export const customerRsvp = officeEventSignup.strict();
export type CustomerRsvp = z.infer<typeof customerRsvp>;
export const eventToken = z.string().regex(/^[a-f0-9]{64}$/);
export const tokenAccess = z.object({ token: eventToken }).strict();
export const eventActivity = pageQuery.extend({
  sort: z.enum(['date', 'event', 'status', 'guests']).default('date'),
  status: z.enum(['confirmed', 'waitlisted', 'cancelled']).optional(),
});
export type EventActivity = z.infer<typeof eventActivity>;
