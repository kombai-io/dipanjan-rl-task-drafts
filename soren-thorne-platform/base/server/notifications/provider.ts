import { providerRetryResult } from '@st/shared/contracts/provider';
import { z } from 'zod';
import {
  providerEnvelope,
  providerReport,
  providerSecret,
  providerSuppressions,
  type ProviderEnvelope,
} from '@st/shared/contracts/provider';
import { ApiError } from '../lib/errors.ts';
type Submission = Omit<ProviderEnvelope, 'at'> & { at: Date };
const accepted = z.object({ id: z.string(), clientId: z.string() });
async function request<T>(
  path: string,
  decode: z.ZodType<T>,
  options: RequestInit = {},
): Promise<T> {
  const base =
    process.env.MESSAGING_URL ?? 'http://127.0.0.1:' + (process.env.MESSAGING_PORT ?? 4200);
  let response: Response;
  try {
    response = await fetch(new URL(path, base), {
      ...options,
      headers: { 'x-messaging-key': providerSecret(), ...options.headers },
      signal: AbortSignal.timeout(4000),
    });
  } catch {
    throw new ApiError(
      503,
      'MAIL_UNAVAILABLE',
      'The messaging provider is unavailable. Please try again.',
    );
  }
  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    const missing = response.status === 404;
    throw new ApiError(
      missing ? 404 : response.status === 409 ? 409 : 503,
      missing ? 'DELIVERY_NOT_FOUND' : (detail?.error?.code ?? 'MAIL_UNAVAILABLE'),
      detail?.error?.message ?? 'The provider could not complete the request.',
    );
  }
  return decode.parse(await response.json());
}
export async function sendProviderMessage(input: Submission) {
  const payload = providerEnvelope.parse({ ...input, at: input.at.toISOString() });
  return request('/v1/messages', accepted, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'idempotency-key': input.id },
    body: JSON.stringify(payload),
  });
}
export const providerHistory = (id: string, at: Date) =>
  request(
    '/v1/messages/' + encodeURIComponent(id) + '?asOf=' + encodeURIComponent(at.toISOString()),
    providerReport,
  );
export const suppressionList = (at: Date) =>
  request('/v1/suppressions?asOf=' + encodeURIComponent(at.toISOString()), providerSuppressions);

export const retryProviderMessage = (id: string, eventId: string, at: Date) =>
  request('/v1/messages/' + encodeURIComponent(id) + '/retry', providerRetryResult, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'idempotency-key': eventId },
    body: JSON.stringify({ eventId, at: at.toISOString() }),
  });
