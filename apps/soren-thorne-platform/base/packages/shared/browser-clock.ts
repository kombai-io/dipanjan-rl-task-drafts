import { localStamp, parseLocal, shopStamp } from './time.ts';

const NOW_KEY = 'st-now';
/* ---------- Clock ---------- */

/* The current time. ?now=YYYY-MM-DDTHH:mm (local time) fixes it, and sessionStorage keeps it
   fixed for the rest of the session. Add ?now= again to change it. */
export function now(): Date {
  const asked = new URLSearchParams(location.search).get('now');
  const fixed = parseLocal(asked);
  if (fixed) {
    try {
      sessionStorage.setItem(NOW_KEY, asked!);
    } catch {
      /* private mode */
    }
    return fixed;
  }
  try {
    const saved = parseLocal(sessionStorage.getItem(NOW_KEY));
    if (saved) return saved;
  } catch {
    /* private mode */
  }
  return new Date();
}

function fixedClock(): boolean {
  if (parseLocal(new URLSearchParams(location.search).get('now'))) return true;
  try {
    return Boolean(parseLocal(sessionStorage.getItem(NOW_KEY)));
  } catch {
    return false;
  }
}

/* A ?now= time as written. Otherwise the shop's wall time. */
export function clockStamp(at = now()) {
  return fixedClock() ? localStamp(at) : shopStamp(at);
}

export function apiPath(path: string, at = now()) {
  const url = new URL(path, location.origin);
  url.searchParams.set('asOf', clockStamp(at));
  return url.pathname + url.search;
}
