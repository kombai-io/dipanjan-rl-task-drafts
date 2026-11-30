import { createHash, randomBytes } from 'node:crypto';
import { sendProviderMessage } from '../../notifications/provider.ts';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { and, eq, gt, lte, isNull } from 'drizzle-orm';
import { signInToken, loginBody } from '@st/shared/contracts/web';
import { AttemptLimit } from '../../lib/rate-limit.ts';
import { ApiError } from '../../lib/errors.ts';
import { recordAudit } from '../../db/queries/audit.ts';
import { type Database } from '../../db/index.ts';
import { customerSignInLinks, customers } from '../../db/schema.ts';
import { requestTime, signInCustomer } from '../../lib/session.ts';

const LINK_MINUTES = 20;
const copy = {
  en: {
    subject: 'Sign in to Søren & Thorne',
    greeting: (name: string) => `Hello, ${name}.`,
    intro: 'Use this link to open your account. It works once and expires in 20 minutes.',
  },
  es: {
    subject: 'Inicia sesión en Søren & Thorne',
    greeting: (name: string) => `Hola, ${name}.`,
    intro: 'Usa este enlace para abrir tu cuenta. Es de un solo uso y vence en 20 minutos.',
  },
};

type AccountLinkEmail = {
  to: string;
  subject: string;
  body: string;
  createdAt: string;
  locale: 'en' | 'es';
  id: string;
};
export type DeliverAccountLink = (message: AccountLinkEmail) => Promise<void>;

function tokenHash(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

function storefrontOrigin(req: FastifyRequest) {
  const configured = process.env.ST_WEB_ORIGIN;
  if (configured) return new URL(configured).origin;
  const address = req.headers.origin;
  if (address && URL.canParse(address)) {
    const origin = new URL(address);
    const port = process.env.WEB_PORT ?? '5173';
    if (
      origin.protocol === 'http:' &&
      origin.port === port &&
      ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname)
    )
      return origin.origin;
  }
  return 'http://127.0.0.1:' + (process.env.WEB_PORT ?? '5173');
}

const deliverToInbox: DeliverAccountLink = async ({ id, to, subject, body, locale, createdAt }) => {
  await sendProviderMessage({
    id,
    recipient: to,
    kind: 'email',
    subject,
    body,
    locale,
    at: new Date(createdAt),
  });
};

export function registerAccountSignIn(
  app: FastifyInstance,
  db: Database,
  deliver: DeliverAccountLink = deliverToInbox,
) {
  const requests = new AttemptLimit(5, 15 * 60_000);
  app.post('/api/web/account/sign-in', async (req, res) => {
    res.header('cache-control', 'no-store');
    const { email } = loginBody.parse(req.body);
    const at = requestTime(req);
    requests.take(email, at);
    const [user] = await db
      .select()
      .from(customers)
      .where(and(eq(customers.email, email), lte(customers.joinedAt, at)));
    if (user) {
      const token = randomBytes(32).toString('hex');
      const expiresAt = new Date(at.getTime() + LINK_MINUTES * 60_000);
      const hash = tokenHash(token);
      const link = new URL('/account/sign-in', storefrontOrigin(req));
      link.hash = new URLSearchParams({ token }).toString();
      const { subject, greeting, intro } = copy[user.locale];
      await db.transaction(async (tx) => {
        await tx
          .insert(customerSignInLinks)
          .values({ tokenHash: hash, customerId: user.id, createdAt: at, expiresAt });
        await recordAudit(tx, {
          actor: user.id,
          entity: 'account',
          entityId: user.id,
          action: 'request-link',
          at,
          before: null,
          after: { expiresAt },
        });
      });
      try {
        await deliver({
          to: user.email,
          id: 'account-link/' + hash,
          locale: user.locale,
          subject,
          body: [greeting(user.name), intro, link.href].join('\n\n'),
          createdAt: at.toISOString(),
        });
      } catch (error) {
        await db.delete(customerSignInLinks).where(eq(customerSignInLinks.tokenHash, hash));
        req.log.error({ err: error }, 'Could not deliver account sign-in email');
        throw new ApiError(
          503,
          'MAIL_UNAVAILABLE',
          'Your sign-in email could not be delivered. Please try again.',
        );
      }
    }
    return res.code(202).send();
  });

  app.post('/api/web/account/sign-in/redeem', async (req, res) => {
    res.header('cache-control', 'no-store');
    const { token } = signInToken.parse(req.body);
    const at = requestTime(req);
    const [link] = await db
      .update(customerSignInLinks)
      .set({ usedAt: at })
      .where(
        and(
          eq(customerSignInLinks.tokenHash, tokenHash(token)),
          lte(customerSignInLinks.createdAt, at),
          gt(customerSignInLinks.expiresAt, at),
          isNull(customerSignInLinks.usedAt),
        ),
      )
      .returning();
    if (!link) {
      const [found] = await db
        .select()
        .from(customerSignInLinks)
        .where(eq(customerSignInLinks.tokenHash, tokenHash(token)));
      if (found?.usedAt && found.usedAt <= at)
        throw new ApiError(403, 'LINK_USED', 'This sign-in link has already been used.');
      throw new ApiError(403, 'LINK_EXPIRED', 'Please request a fresh sign-in link.');
    }
    const [user] = await db
      .select({ email: customers.email })
      .from(customers)
      .where(eq(customers.id, link.customerId));
    if (!user) return res.code(403).send({ error: 'Sign-in link is invalid or expired' });
    return signInCustomer(db, req, res, user.email);
  });
}
