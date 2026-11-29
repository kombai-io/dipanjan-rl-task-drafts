import { createHash } from 'node:crypto';
import type { ProviderEnvelope, ProviderStatus } from '@st/shared/contracts/provider';
export type Outcome = 'delivered' | 'bounced' | 'failed';
export function destination(kind: ProviderEnvelope['kind'], recipient: string) {
  if (kind === 'email') return recipient.trim().toLowerCase();
  const digits = recipient.replace(/\D/g, '');
  if (digits.length === 10) return '+1' + digits;
  if (digits.length >= 11 && digits.length <= 15) return '+' + digits;
  throw new ProviderError(422, 'invalid_mobile', 'Enter a mobile number with its area code.');
}
export class ProviderError extends Error {
  constructor(
    readonly statusCode: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}
export function fingerprint(input: ProviderEnvelope) {
  return createHash('sha256')
    .update(
      JSON.stringify([
        input.kind,
        destination(input.kind, input.recipient),
        input.locale,
        input.subject ?? null,
        input.body,
      ]),
    )
    .digest('hex');
}
export function disposition(
  kind: ProviderEnvelope['kind'],
  to: string,
): { outcome: Outcome; reason: string | null } {
  const local = to.split('@')[0];
  if (
    (kind === 'email' && /(^|[.+_-])bounce([.+_-]|$)/i.test(local)) ||
    (kind === 'text' && to.endsWith('0000'))
  )
    return { outcome: 'bounced', reason: 'The destination does not accept messages.' };
  if (
    (kind === 'email' && /(^|[.+_-])fail([.+_-]|$)/i.test(local)) ||
    (kind === 'text' && to.endsWith('0001'))
  )
    return { outcome: 'failed', reason: 'The carrier rejected this delivery.' };
  return { outcome: 'delivered', reason: null };
}
export function deliveryStages(
  id: string,
  created: string,
  outcome: Outcome,
  reason: string | null,
) {
  const t = Date.parse(created);
  const rows: { status: ProviderStatus; delay: number; reason: string | null }[] = [
    { status: 'queued', delay: 0, reason: null },
    { status: 'sent', delay: 1000, reason: null },
    { status: outcome, delay: 5000, reason },
  ];
  return rows.map(({ status, delay, reason }) => ({
    id: id + '/' + status,
    status,
    at: new Date(t + delay).toISOString(),
    reason,
  }));
}
