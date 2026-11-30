// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiPath, clockStamp, now } from '../browser-clock.ts';
import { localStamp, shopStamp } from '../time.ts';

const zone = process.env.TZ;
function browserIn(timeZone: string) {
  process.env.TZ = timeZone;
}
function open(address: string) {
  history.replaceState(null, '', address);
}
const asOf = (path: string) => new URL(path, location.origin).searchParams.get('asOf');

afterEach(() => {
  process.env.TZ = zone;
  vi.useRealTimers();
  sessionStorage.clear();
  open('/');
});

describe('shop stamps', () => {
  it.each([
    ['2026-11-29T20:05:00Z', '2026-11-29T15:05'],
    ['2026-07-09T20:25:00Z', '2026-07-09T16:25'],
    ['2026-11-30T04:30:00Z', '2026-11-29T23:30'],
    ['2026-11-30T05:00:00Z', '2026-11-30T00:00'],
  ])('writes %s as New York wall time', (instant, stamp) => {
    browserIn('Asia/Tokyo');
    expect(shopStamp(new Date(instant))).toBe(stamp);
  });
});

describe('the API clock', () => {
  it('stamps the shop’s wall time when no time is fixed', () => {
    browserIn('America/Los_Angeles');
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-29T20:05:00Z'));
    open('/account/sizes');
    expect(localStamp(now())).toBe('2026-11-29T12:05');
    expect(asOf(apiPath('/api/web/account/sizes'))).toBe('2026-11-29T15:05');
  });

  it('sends a ?now= time exactly as written, in any browser zone', () => {
    for (const timeZone of ['America/New_York', 'America/Los_Angeles', 'Europe/Oslo']) {
      browserIn(timeZone);
      sessionStorage.clear();
      open('/desk?now=2026-11-19T11:30');
      expect(apiPath('/api/desk/queue')).toBe('/api/desk/queue?asOf=2026-11-19T11%3A30');
    }
  });

  it('gives pages the same wall time it sends', () => {
    browserIn('Asia/Tokyo');
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-30T04:30:00Z'));
    open('/office/staff/rota');
    expect(clockStamp()).toBe('2026-11-29T23:30');
    open('/office/staff/rota?now=2026-11-19T11:30');
    expect(clockStamp()).toBe('2026-11-19T11:30');
  });

  it('keeps a fixed time for later pages in the session', () => {
    browserIn('America/Los_Angeles');
    open('/office?now=2026-10-08T10:15');
    apiPath('/api/office/reports');
    open('/office/catalog');
    expect(asOf(apiPath('/api/office/catalog'))).toBe('2026-10-08T10:15');
  });
});
