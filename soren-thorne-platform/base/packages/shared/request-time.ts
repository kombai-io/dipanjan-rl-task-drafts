import { writeTime } from './contracts/vendor.ts';
import { shopTime } from './time.ts';

export function readInstant(value: string): Date {
  const stamp = writeTime.parse(value);
  return shopTime(stamp) ?? new Date(stamp);
}
