import { PageMeta } from '../../layout/PageMeta.tsx';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { NavLink, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { OldCard } from '@st/legacy-ui';
import '@st/legacy-ui/styles.css';
import type { CustomerProfile } from '@st/shared/contracts/session';
import { routes } from '../../routes.ts';
import { accountKey, wishlistKey } from './api.ts';
import { ReservationDetail, Reservations } from './Reservations.tsx';
import { Alerts, Overview, Purchases, Wishlist } from './Activities.tsx';
import { ChangeReservation } from './ChangeReservation.tsx';
import { StoreCredit } from './StoreCredit.tsx';
import { PurchaseDetail } from './PurchaseDetail.tsx';
import { AccountEvents } from './AccountEvents.tsx';
import { Notifications } from './Notifications.tsx';
import { FitProfile } from './FitProfile.tsx';
import { Profile } from './Profile.tsx';
import { Hems } from './Hems.tsx';
import { Field, FormSummary, Retry, Skeleton, Toast, WebError, validEmail } from '../feedback.tsx';
import { redeemSignIn, requestSignIn, sessionKey, signIn, signOut, useSession } from './session.ts';
import './account.css';

const sections = [
  ['overview', routes.paths.account],
  ['reservations', routes.paths.reservations],
  ['purchases', routes.paths.purchases],
  ['credit', routes.paths.credit],
  ['wishlist', routes.paths.wishlist],
  ['alerts', routes.paths.alerts],
  ['hems', routes.paths.hems],
  ['events', routes.paths.accountEvents],
  ['profile', routes.paths.profile],
  ['fit', routes.paths.fit],
  ['notifications', routes.paths.notifications],
] as const;

function SignIn({ dev, quickLogin }: { dev: boolean; quickLogin: boolean }) {
  const { t, i18n } = useTranslation('account');
  const [params] = useSearchParams();
  const { hash, pathname } = useLocation();
  const navigate = useNavigate();
  const cache = useQueryClient();
  const [state, setState] = useState<'idle' | 'pending' | 'error' | 'sent'>('idle');
  const [emailError, setEmailError] = useState(false);
  const [feedback, setFeedback] = useState('');
  const destination = params.get('next');
  const goNext =
    destination && /^\/product\/[a-z0-9-]+$/.test(destination) ? destination : routes.paths.account;
  const attemptedLink = useRef('');
  const devEmail = dev ? (params.get('as')?.trim() ?? '') : '';
  const [email, setEmail] = useState(devEmail);
  const token =
    pathname === '/account/sign-in' ? (new URLSearchParams(hash.slice(1)).get('token') ?? '') : '';

  useEffect(() => {
    const link = token || devEmail;
    if (!link || attemptedLink.current === link) return;
    attemptedLink.current = link;
    setState('pending');
    const enter = token ? redeemSignIn(token) : signIn(devEmail);
    void enter
      .then(async (user) => {
        await cache.invalidateQueries({ queryKey: sessionKey });
        await i18n.changeLanguage(user.locale);
        let next = goNext;
        try {
          const saved = sessionStorage.getItem('st-account-next');
          if (token && saved && /^\/product\/[a-z0-9-]+$/.test(saved)) next = saved;
          sessionStorage.removeItem('st-account-next');
        } catch {
          /* private mode */
        }
        void navigate(next, { replace: true });
      })
      .catch((error) => {
        setFeedback(
          error instanceof WebError && error.code === 'LINK_EXPIRED'
            ? 'linkExpired'
            : error instanceof WebError && error.code === 'LINK_USED'
              ? 'linkUsed'
              : token
                ? 'linkError'
                : 'loginError',
        );
        setState('error');
      });
  }, [token, devEmail, cache, goNext, i18n, navigate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'pending') return;
    setEmailError(!validEmail(email));
    if (!validEmail(email)) return;
    setState('pending');
    setFeedback('');
    try {
      const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
      if (quickLogin && (dev || button?.value === 'dev')) {
        const user = await signIn(email.trim());
        await cache.invalidateQueries({ queryKey: sessionKey });
        await i18n.changeLanguage(user.locale);
        void navigate(goNext, { replace: true });
        return;
      }
      await requestSignIn(email.trim());
      if (goNext !== routes.paths.account) {
        try {
          sessionStorage.setItem('st-account-next', goNext);
        } catch {
          /* private mode */
        }
      }
      setState('sent');
    } catch (error) {
      if (error instanceof WebError && error.fields.email) setEmailError(true);
      setFeedback(
        error instanceof WebError && error.status === 429
          ? 'emailLimited'
          : dev
            ? 'loginError'
            : 'emailError',
      );
      setState('error');
    }
  }

  return (
    <OldCard title={t('login')}>
      {state === 'pending' && <p role="status">{t('wait')}</p>}
      {feedback && <p role="alert">{t(feedback)}</p>}
      {state === 'sent' && <Toast>{t('linkSent')}</Toast>}
      {state !== 'sent' && (
        <>
          <p className="small">{t('signInIntro')}</p>
          <form onSubmit={(event) => void submit(event)} noValidate aria-busy={state === 'pending'}>
            <FormSummary errors={[emailError && t('emailInvalid')]} />
            <Field label={t('email')} error={emailError ? t('emailInvalid') : undefined}>
              {(props) => (
                <input
                  {...props}
                  type="email"
                  name="email"
                  value={email}
                  required
                  autoComplete="email"
                  disabled={state === 'pending'}
                  onBlur={() => setEmailError(!validEmail(email))}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setEmailError(false);
                  }}
                />
              )}
            </Field>
            {!dev && (
              <button className="btn" type="submit" disabled={state === 'pending'}>
                {t('sendLink')}
              </button>
            )}
            {quickLogin && (
              <div className="account-footnote">
                <p>{t('localSignIn')}</p>
                <button
                  className="btn-outline"
                  type="submit"
                  value="dev"
                  disabled={state === 'pending'}
                >
                  {t('login')}
                </button>
              </div>
            )}
          </form>
        </>
      )}
      {state === 'sent' && (
        <button type="button" className="btn-outline" onClick={() => setState('idle')}>
          {t('sendAnother')}
        </button>
      )}
    </OldCard>
  );
}

function SignedIn({ customer }: { customer: CustomerProfile }) {
  const { t } = useTranslation('account');
  const { pathname } = useLocation();
  const { ref = '', id: receiptId } = useParams();
  const cache = useQueryClient();
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState(false);
  const path = pathname.replace(/\/$/, '');
  const section =
    sections.find(([, href]) => href === path)?.[0] ??
    (path.startsWith(routes.paths.hems + '/')
      ? 'hems'
      : receiptId
        ? 'purchases'
        : ref
          ? 'reservations'
          : 'overview');
  const id = customer.id;
  async function leave() {
    setLeaving(true);
    setError(false);
    try {
      await signOut();
      await cache.invalidateQueries({ queryKey: sessionKey });
      cache.removeQueries({ queryKey: accountKey });
      cache.removeQueries({ queryKey: wishlistKey(id) });
      void navigate(routes.paths.account, { replace: true });
    } catch {
      setError(true);
      setLeaving(false);
    }
  }

  const content = {
    overview: <Overview customer={customer} />,
    reservations: ref ? (
      path.endsWith('/change') ? (
        <ChangeReservation id={id} reference={ref} />
      ) : (
        <ReservationDetail id={id} reference={ref} />
      )
    ) : (
      <Reservations id={id} />
    ),
    purchases: receiptId ? (
      <PurchaseDetail customer={id} receipt={receiptId} />
    ) : (
      <Purchases id={id} />
    ),
    credit: <StoreCredit id={id} />,
    wishlist: <Wishlist id={id} />,
    alerts: <Alerts id={id} />,
    hems: <Hems id={id} reference={ref || undefined} />,
    events: <AccountEvents id={id} />,
    profile: <Profile id={id} />,
    fit: <FitProfile id={id} />,
    notifications: <Notifications id={id} />,
  }[section];
  return (
    <div className="account-layout">
      <div className="account-sidebar">
        <nav aria-label={t('navigation')}>
          <ul>
            {sections.map(([key, href]) => (
              <li key={key}>
                <NavLink to={href} end={key === 'overview'}>
                  {t(key)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <button
          className="btn-outline"
          type="button"
          disabled={leaving}
          onClick={() => void leave()}
        >
          {t('logout')}
        </button>
        {error && <p role="alert">{t('logoutError')}</p>}
      </div>
      <div className="account-main">{content}</div>
    </div>
  );
}

export function Account({ dev = false }: { dev?: boolean }) {
  const { t } = useTranslation('account');
  const { pathname } = useLocation();
  const session = useSession();
  const profile = session.data?.profile;
  const callback = pathname.replace(/\/$/, '') === '/account/sign-in';
  return (
    <section className="account wrap">
      <PageMeta title={t('title')} />
      <h1 className="h-page">{t('title')}</h1>
      {session.isPending ? (
        <Skeleton />
      ) : session.isError ? (
        <Retry message={t('loadError')} run={() => void session.refetch()} />
      ) : dev && !session.data.devLogin ? (
        <p>{t('signInUnavailable')}</p>
      ) : profile && !dev && !callback ? (
        <SignedIn key={profile.id} customer={profile} />
      ) : (
        <div className="account-signin">
          <SignIn dev={dev} quickLogin={session.data.devLogin} />
        </div>
      )}
    </section>
  );
}
