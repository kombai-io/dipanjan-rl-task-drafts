import { useQuery } from '@tanstack/react-query';
import { apiPath, now } from '@st/shared/browser-clock';
import { localStamp } from '@st/shared/time';
import { customerProfile, type CustomerProfile } from '@st/shared/contracts/session';
import { accountBody, accountRequest } from './api.ts';

export const sessionKey = ['web', 'customer-session'];

export function useSession() {
  const at = now();
  return useQuery({
    queryKey: [...sessionKey, localStamp(at)],
    retry: false,
    staleTime: 30_000,
    queryFn: async ({
      signal,
    }): Promise<{ profile: CustomerProfile | null; devLogin: boolean }> => {
      const response = await fetch(apiPath('/api/web/session', at), { cache: 'no-store', signal });
      const devLogin = response.headers.get('x-st-dev-login') === 'true';
      if (response.status === 401) return { profile: null, devLogin };
      if (!response.ok) throw new Error('Account unavailable');
      const body: unknown = await response.json();
      return { profile: body === null ? null : customerProfile.parse(body), devLogin };
    },
  });
}

export async function signIn(email: string): Promise<CustomerProfile> {
  return customerProfile.parse(await accountRequest('/dev-login', accountBody('POST', { email })));
}

export function requestSignIn(email: string) {
  return accountRequest('/account/sign-in', accountBody('POST', { email }));
}

export async function redeemSignIn(token: string): Promise<CustomerProfile> {
  return customerProfile.parse(
    await accountRequest('/account/sign-in/redeem', accountBody('POST', { token })),
  );
}

export async function signOut() {
  await accountRequest('/logout', { method: 'POST' });
}
