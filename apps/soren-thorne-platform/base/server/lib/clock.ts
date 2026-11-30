import { readInstant } from '@st/shared/request-time';

export function clock(asOf?: string, environment = process.env.ST_CLOCK): Date {
  const fixed = asOf ?? environment;
  return fixed === undefined || fixed === '' ? new Date() : readInstant(fixed);
}
