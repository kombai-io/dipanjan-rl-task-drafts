// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { addDays, officeDate, officeRange, officeToday } from './operations-ui.tsx';

const zone = process.env.TZ;
afterEach(() => {
  vi.useRealTimers();
  process.env.TZ = zone;
  sessionStorage.clear();
  history.replaceState(null, '', '/office');
});

it('takes today from New York, whatever the browser’s own zone', () => {
  process.env.TZ = 'Asia/Tokyo';
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-20T03:30:00Z'));
  expect(officeToday()).toBe('2026-11-19');
  vi.setSystemTime(new Date('2026-11-20T05:10:00Z'));
  expect(officeToday()).toBe('2026-11-20');
});

it('keeps the date of a ?now= time as written', () => {
  process.env.TZ = 'Asia/Tokyo';
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2027-03-01T23:00:00Z'));
  history.replaceState(null, '', '/office/staff/rota?now=2026-11-19T23:30');
  expect(officeToday()).toBe('2026-11-19');
  history.replaceState(null, '', '/office/staff/rota');
  expect(officeToday()).toBe('2026-11-19');
});

it('formats days, times and ranges the same way everywhere', () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-11-19T16:30:00Z'));
  expect(officeDate('2026-11-19')).toBe('Thu 19 Nov');
  expect(officeDate('2026-11-19T19:05:00.000Z', true)).toBe('Thu 19 Nov, 2:05pm');
  expect(officeDate('2026-11-19T17:00:00.000Z', true)).toBe('Thu 19 Nov, 12pm');
  expect(officeDate('2025-09-04')).toBe('Thu 4 Sep 2025');
  expect(officeRange('2026-09-21', '2026-10-20')).toBe('21 Sep – 20 Oct 2026');
  expect(addDays('2026-11-30', 2)).toBe('2026-12-02');
});
