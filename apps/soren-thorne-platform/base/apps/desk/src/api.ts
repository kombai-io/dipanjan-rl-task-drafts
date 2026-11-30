import { apiPath } from '@st/shared/browser-clock';

export type Staff = { email: string; name: string; role: string; shopId: string };
export type DeskSession = { user: Staff | null; developmentLogin: boolean };
export const deskSessionExpired = 'st-desk-session-expired';

export class DeskRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

async function requestError(response: Response, fallback: string) {
  const payload = await response.json().catch(() => null);
  if (response.status === 401) window.dispatchEvent(new Event(deskSessionExpired));
  const problem = payload?.error;
  if (response.status >= 500 || typeof problem !== 'object' || !problem) {
    return new DeskRequestError(response.status, fallback);
  }
  return new DeskRequestError(
    response.status,
    typeof problem.message === 'string' ? problem.message : fallback,
    problem.fields,
  );
}

export async function readDesk<T>(
  path: string,
  at: Date,
  message: string,
  signal: AbortSignal,
  background = false,
): Promise<T> {
  const response = await fetch(apiPath(path, at), {
    signal,
    ...(background && { headers: { 'X-ST-Background': '1' } }),
  });
  if (!response.ok) throw await requestError(response, message);
  return response.json() as Promise<T>;
}

export async function readSession(
  at: Date,
  signal: AbortSignal,
  background = false,
): Promise<DeskSession> {
  const response = await fetch(apiPath('/api/desk/session', at), {
    signal,
    ...(background && { headers: { 'X-ST-Background': '1' } }),
  });
  const developmentLogin = response.headers.get('x-st-dev-login') === 'true';
  if (response.status === 401) return { user: null, developmentLogin };
  if (!response.ok) throw await requestError(response, 'Could not load your session.');
  return { user: (await response.json()) as Staff, developmentLogin };
}

export async function signIn(email: string, at: Date): Promise<Staff> {
  const response = await fetch(apiPath('/api/desk/dev-login', at), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!response.ok) {
    const message =
      response.status === 400 || response.status === 403
        ? 'This address cannot sign in to the Shop Desk.'
        : 'Could not sign in. Try again.';
    throw await requestError(response, message);
  }
  return response.json() as Promise<Staff>;
}

export async function signOut(at: Date): Promise<void> {
  const response = await fetch(apiPath('/api/desk/logout', at), { method: 'POST' });
  if (!response.ok && response.status !== 401)
    throw await requestError(response, 'Could not sign out. Try again.');
}

export async function writeDesk<T = void>(
  path: string,
  at: Date,
  message: string,
  body?: object,
  method: 'POST' | 'PATCH' = 'POST',
): Promise<T> {
  const response = await fetch(apiPath(path, at), {
    method,
    ...(body && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }),
  });
  if (!response.ok) throw await requestError(response, message);
  return response.status === 204 ? (undefined as T) : (response.json() as Promise<T>);
}
