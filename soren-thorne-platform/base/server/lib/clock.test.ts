import { expect, it, vi } from 'vitest';
import { clock } from './clock.ts';

it('uses the request clock before the configured clock', () => {
  expect(clock('2025-07-10T12:32', '2025-01-15T10:00').toISOString()).toBe(
    '2025-07-10T16:32:00.000Z',
  );
  expect(clock(undefined, '2025-01-15T10:00').toISOString()).toBe('2025-01-15T15:00:00.000Z');
});

it('reads the real instant when there is no configured clock', () => {
  vi.useFakeTimers();
  try {
    vi.setSystemTime(new Date('2025-06-17T15:01:00Z'));
    expect(clock(undefined, '').toISOString()).toBe('2025-06-17T15:01:00.000Z');
  } finally {
    vi.useRealTimers();
  }
});
