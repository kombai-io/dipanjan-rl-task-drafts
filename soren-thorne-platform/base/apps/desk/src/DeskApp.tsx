import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Input, StaffShell, signInRefusal } from '@st/ui';
import { now } from '@st/shared/browser-clock';
import { localStamp } from '@st/shared/time';
import {
  deskSessionExpired,
  DeskRequestError,
  readSession,
  signIn,
  signOut,
  type DeskSession,
} from './api.ts';
import { DeskSkeleton } from './DeskParts.tsx';
import { DeskNavigation, DeskWorkspace } from './DeskWorkspace.tsx';
import { deskDataKey } from './desk-data.ts';
import { routes } from './routes.ts';

export function DeskApp() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const at = now();
  const stamp = localStamp(at);
  const sessionKey = ['desk', 'session', stamp];
  const deepLink = pathname === routes.paths.devLogin;
  const linkEmail = deepLink ? new URLSearchParams(search).get('as') : null;
  const [emailDraft, setEmailDraft] = useState<string>();
  const [emailError, setEmailError] = useState('');
  const [expired, setExpired] = useState(false);
  const interaction = useRef(false);
  const [attemptedLink, setAttemptedLink] = useState<string | null>(null);

  const session = useQuery({
    queryKey: sessionKey,
    queryFn: ({ signal }) => readSession(at, signal),
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const login = useMutation({
    mutationFn: (email: string) => signIn(email, at),
    onSuccess: (user) => {
      setExpired(false);
      setEmailError('');
      setEmailDraft(undefined);
      queryClient.removeQueries({ queryKey: deskDataKey });
      queryClient.setQueryData<DeskSession>(sessionKey, { user, developmentLogin: true });
      if (deepLink) void navigate(routes.paths.today, { replace: true });
    },
  });

  const logout = useMutation({
    mutationFn: () => signOut(at),
    onSuccess: () => {
      setExpired(false);
      queryClient.setQueryData<DeskSession>(sessionKey, {
        user: null,
        developmentLogin: Boolean(session.data?.developmentLogin),
      });
      queryClient.removeQueries({ queryKey: deskDataKey });
    },
  });

  const user = session.data?.user;
  const mutateLogin = login.mutate;

  const devEnabled = Boolean(session.data?.developmentLogin);
  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    function resetSession() {
      setExpired(true);
      queryClient.setQueryData<DeskSession>(['desk', 'session', stamp], {
        user: null,
        developmentLogin: devEnabled,
      });
      queryClient.removeQueries({ queryKey: deskDataKey });
    }
    function noteInteraction() {
      interaction.current = true;
    }
    const timer = window.setInterval(() => {
      const background = !interaction.current;
      interaction.current = false;
      void readSession(now(), controller.signal, background)
        .then((current) => {
          if (!current.user && !controller.signal.aborted) resetSession();
        })
        .catch(() => {});
    }, 60_000);
    window.addEventListener(deskSessionExpired, resetSession);
    window.addEventListener('pointerdown', noteInteraction);
    window.addEventListener('keydown', noteInteraction);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener(deskSessionExpired, resetSession);
      window.removeEventListener('pointerdown', noteInteraction);
      window.removeEventListener('keydown', noteInteraction);
    };
  }, [user, devEnabled, queryClient, stamp]);

  useEffect(() => {
    if (!linkEmail || linkEmail === attemptedLink || !session.data?.developmentLogin) return;
    setAttemptedLink(linkEmail);
    mutateLogin(linkEmail);
  }, [linkEmail, attemptedLink, session.data?.developmentLogin, mutateLogin]);

  function validateEmail(value: string) {
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) && value.trim().length <= 254;
    setEmailError(valid ? '' : 'Enter a valid work email.');
    return valid;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get('email');
    if (typeof email === 'string' && validateEmail(email)) mutateLogin(email.trim());
  }

  const devLoginUnavailable = deepLink && session.data && !session.data.developmentLogin;
  const showingDesk = user && !deepLink;
  const refused = login.error instanceof DeskRequestError && login.error.status === 403;
  const emailField =
    emailError ||
    (login.error instanceof DeskRequestError ? login.error.fields?.email : undefined) ||
    (refused ? signInRefusal(login.variables ?? '', 'Shop Desk') : undefined);
  const formProblem = login.isError && !emailField ? login.error.message : '';

  return (
    <StaffShell
      title="Shop Desk"
      mainClassName="desk-main"
      account={
        showingDesk ? (
          <div className="desk-staff desk-no-print">
            <span>
              {user.name}{' '}
              <span className="micro">{user.role === 'manager' ? 'Manager' : 'Staff'}</span>
            </span>
            <Button variant="outline" disabled={logout.isPending} onClick={() => logout.mutate()}>
              Sign out
            </Button>
          </div>
        ) : undefined
      }
      nav={
        showingDesk || (session.isPending && !deepLink) ? (
          <DeskNavigation pathname={pathname} />
        ) : undefined
      }
    >
      {logout.isError && (
        <p role="alert" className="desk-session-error">
          {logout.error.message}
        </p>
      )}
      {session.isPending ? (
        <DeskSkeleton label="Loading your session…" layout={deepLink ? 'card' : 'table'} />
      ) : session.isError ? (
        <div className="desk-feedback">
          <p role="alert">{session.error.message}</p>
          <Button variant="outline" onClick={() => void session.refetch()}>
            Try again
          </Button>
        </div>
      ) : devLoginUnavailable ? (
        <h1>Page not found</h1>
      ) : showingDesk ? (
        <DeskWorkspace at={at} pathname={pathname} user={user} />
      ) : (
        <section className="desk-sign-in">
          <h1>Sign in</h1>
          {expired && (
            <p role="status">Your Desk session ended after inactivity. Sign in to continue.</p>
          )}
          {session.data?.developmentLogin ? (
            <form className="desk-sign-in-form" onSubmit={submit} noValidate>
              {formProblem && <p role="alert">{formProblem}</p>}
              <Input
                label="Work email"
                name="email"
                type="email"
                autoComplete="username"
                value={emailDraft ?? linkEmail ?? ''}
                required
                maxLength={254}
                error={emailField}
                onBlur={(event) => validateEmail(event.target.value)}
                onChange={(event) => {
                  setEmailDraft(event.target.value);
                  setEmailError('');
                  if (login.isError) login.reset();
                }}
              />
              <Button type="submit" disabled={login.isPending}>
                {login.isPending ? 'Signing in…' : 'Sign in'}
              </Button>
            </form>
          ) : (
            <p>Contact your manager for access.</p>
          )}
        </section>
      )}
    </StaffShell>
  );
}
