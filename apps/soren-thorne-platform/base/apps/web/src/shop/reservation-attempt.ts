import { localStamp, parseLocal } from '@st/shared/time';

type Attempt = { fingerprint: string; key: string; clock: string };
const storageKey = 'st-pickup-attempt';
let current: Attempt | undefined;

function previous() {
  try {
    const raw: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');
    if (
      raw &&
      typeof raw === 'object' &&
      'fingerprint' in raw &&
      'key' in raw &&
      'clock' in raw &&
      typeof raw.fingerprint === 'string' &&
      typeof raw.key === 'string' &&
      typeof raw.clock === 'string' &&
      /^[a-f0-9]{64}$/.test(raw.fingerprint) &&
      /^[a-f0-9-]{24,40}$/.test(raw.key) &&
      parseLocal(raw.clock)
    ) {
      return raw as Attempt;
    }
  } catch {
    /* private mode */
  }
  return current;
}

function hex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function pendingReservationAttempt() {
  return Boolean(previous());
}

export async function reservationAttempt(body: unknown, at: Date) {
  const material = JSON.stringify(body);
  const digest = globalThis.crypto.subtle
    ? hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(material))))
    : undefined;
  const fingerprint = digest ?? material;
  const saved = previous();
  if (saved?.fingerprint === fingerprint) return saved;
  const key = crypto.randomUUID?.() ?? hex(crypto.getRandomValues(new Uint8Array(18)));
  current = { fingerprint, key, clock: localStamp(at) };
  try {
    if (digest) sessionStorage.setItem(storageKey, JSON.stringify(current));
  } catch {
    /* private mode */
  }
  return current;
}

export function finishReservationAttempt(key: string) {
  if (previous()?.key !== key) return;
  current = undefined;
  try {
    sessionStorage.removeItem(storageKey);
  } catch {
    /* private mode */
  }
}
