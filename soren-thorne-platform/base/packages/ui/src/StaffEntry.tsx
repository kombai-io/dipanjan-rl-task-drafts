import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiPath } from '@st/shared/browser-clock';
import { Button, Input } from './controls.tsx';
import { StaffShell } from './StaffShell.tsx';

type Staff = { name: string; email: string; role: string; shopId: string | null };

/**
 * What a refused sign-in says. Sign-in refuses unknown and unauthorised addresses alike, so a
 * company address is told which app it lacks and any other address gets the general message.
 */
export function signInRefusal(email: string, app: 'Shop Desk' | 'back office') {
  return /@sorenandthorne\.com$/i.test(email.trim())
    ? 'This address doesn’t have ' + app + ' access.'
    : 'This address cannot sign in here.';
}

export function StaffEntry({
  area,
  nav,
  children,
}: {
  area: 'desk' | 'office';
  nav?: (user: Staff) => ReactNode;
  children(user: Staff): ReactNode;
}) {
  const title = area === 'desk' ? 'Shop Desk' : 'Back office';
  const client = useQueryClient();
  const [error, setError] = useState('');
  const [refusal, setRefusal] = useState('');
  const [busy, setBusy] = useState(false);
  const key = [area, 'session'];
  const session = useQuery({
    queryKey: key,
    queryFn: async () => {
      const response = await fetch(apiPath('/api/' + area + '/session'));
      const developmentLogin = response.headers.get('x-st-dev-login') === 'true';
      if (response.status === 401) return { user: null, developmentLogin };
      if (!response.ok) throw new Error('Could not load your session.');
      return { user: (await response.json()) as Staff, developmentLogin };
    },
    retry: false,
  });
  async function signIn(email: string) {
    setBusy(true);
    setError('');
    setRefusal('');
    try {
      const response = await fetch(apiPath('/api/' + area + '/dev-login'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (response.status === 400 || response.status === 403) {
        setRefusal(signInRefusal(email, area === 'desk' ? 'Shop Desk' : 'back office'));
        return;
      }
      if (!response.ok) throw new Error('Could not sign in. Try again.');
      const user = (await response.json()) as Staff;
      client.setQueryData(key, { user, developmentLogin: false });
      if (location.pathname.endsWith('/dev-login')) location.replace('/' + area);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    const email = new URLSearchParams(location.search).get('as');
    if (session.data?.developmentLogin && location.pathname === '/' + area + '/dev-login' && email)
      void signIn(email);
  }, [area, session.data?.developmentLogin]);
  if (
    location.pathname === '/' + area + '/dev-login' &&
    session.data &&
    !session.data.developmentLogin &&
    !busy
  )
    return (
      <main className="staff-main">
        <h1>Page not found</h1>
      </main>
    );
  async function signOut() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(apiPath('/api/' + area + '/logout'), { method: 'POST' });
      if (!response.ok && response.status !== 401)
        throw new Error('Could not sign out. Try again.');
      client.setQueryData(key, { user: null, developmentLogin: session.data?.developmentLogin });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not sign out. Try again.');
    } finally {
      setBusy(false);
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void signIn(String(new FormData(event.currentTarget).get('email')));
  }
  const user = session.data?.user;
  return (
    <StaffShell
      title={title}
      nav={user && nav ? nav(user) : undefined}
      account={
        user ? (
          <>
            <span>{user.name}</span>
            <Button variant="outline" disabled={busy} onClick={() => void signOut()}>
              Sign out
            </Button>
          </>
        ) : undefined
      }
    >
      {session.isPending ? (
        <p role="status">Loading…</p>
      ) : session.isError ? (
        <p role="alert">{session.error.message}</p>
      ) : session.data?.user ? (
        children(session.data.user)
      ) : (
        <>
          <h1>Sign in</h1>
          {session.data?.developmentLogin ? (
            <form onSubmit={submit}>
              {error && <p role="alert">{error}</p>}
              <Input
                label="Work email"
                name="email"
                type="email"
                autoComplete="email"
                required
                defaultValue={
                  location.pathname === '/' + area + '/dev-login'
                    ? (new URLSearchParams(location.search).get('as') ?? undefined)
                    : undefined
                }
                error={refusal || undefined}
                onChange={() => setRefusal('')}
              />
              <Button type="submit" disabled={busy}>
                Sign in
              </Button>
            </form>
          ) : (
            <p>Contact your manager for access.</p>
          )}
        </>
      )}
      {error && user && <p role="alert">{error}</p>}
    </StaffShell>
  );
}
