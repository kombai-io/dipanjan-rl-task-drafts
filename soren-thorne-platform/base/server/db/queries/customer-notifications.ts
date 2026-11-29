import { createHash, randomBytes } from 'node:crypto';
import { and, eq, gt, lte } from 'drizzle-orm';
import {
  newsletterTopics,
  type NotificationChanges,
  type NotificationPreferences,
  type SubscriberPreferences,
} from '@st/shared/contracts/customer-notifications';
import type { CustomerProfile } from '@st/shared/contracts/session';
import type { Database } from '../index.ts';
import { customers } from '../schema.ts';
import {
  newsletterAccess,
  newsletterMembers,
  notificationPreferences,
} from '../customer-notification-schema.ts';
import { ApiError } from '../../lib/errors.ts';
import { recordAudit, type Store } from './audit.ts';

export const tokenHash = (token: string) => createHash('sha256').update(token).digest('hex');
export const makeToken = () => randomBytes(32).toString('hex');
const DAY = 86_400_000;
type Member = typeof newsletterMembers.$inferSelect;

export function isSubscribed(member: Member | undefined, at: Date) {
  return Boolean(
    member?.confirmedAt &&
    member.confirmedAt <= at &&
    (!member.unsubscribedAt || member.unsubscribedAt > at),
  );
}

async function subscriber(db: Store, email: string) {
  const [member] = await db
    .select()
    .from(newsletterMembers)
    .where(eq(newsletterMembers.email, email.toLowerCase()));
  return member;
}

export async function customerNotificationPreferences(
  db: Store,
  customer: { id?: string; email: string },
  at: Date,
): Promise<NotificationPreferences> {
  const id =
    customer.id ??
    (
      await db
        .select({ id: customers.id })
        .from(customers)
        .where(eq(customers.email, customer.email.toLowerCase()))
    )[0]?.id;
  const [member, rows] = await Promise.all([
    subscriber(db, customer.email),
    id
      ? db
          .select()
          .from(notificationPreferences)
          .where(
            and(
              eq(notificationPreferences.customerId, id),
              lte(notificationPreferences.updatedAt, at),
            ),
          )
      : [],
  ]);
  return {
    reminders: rows[0]?.reminders ?? true,
    digest: rows[0]?.digest ?? true,
    events: rows[0]?.events ?? true,
    newsletter: isSubscribed(member, at),
  };
}

export async function setAccountNewsletter(
  db: Store,
  email: string,
  locale: 'en' | 'es',
  enabled: boolean,
  at: Date,
) {
  if (!enabled) {
    await db
      .update(newsletterMembers)
      .set({ unsubscribedAt: at })
      .where(eq(newsletterMembers.email, email));
    return;
  }
  await db
    .insert(newsletterMembers)
    .values({ email, locale, subscribedAt: at, topics: [...newsletterTopics], confirmedAt: at })
    .onConflictDoUpdate({
      target: newsletterMembers.email,
      set: { locale, confirmedAt: at, unsubscribedAt: null },
    });
}

export async function editNotificationPreferences(
  db: Database,
  customer: CustomerProfile,
  changes: NotificationChanges,
  at: Date,
) {
  return db.transaction(async (tx) => {
    await tx
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.id, customer.id))
      .for('update');
    const before = await customerNotificationPreferences(tx, customer, at);
    const after = { ...before, ...changes };
    if (changes.newsletter !== undefined)
      await setAccountNewsletter(tx, customer.email, customer.locale, after.newsletter, at);
    await tx
      .insert(notificationPreferences)
      .values({ ...after, customerId: customer.id, updatedAt: at })
      .onConflictDoUpdate({
        target: notificationPreferences.customerId,
        set: { ...after, updatedAt: at },
      });
    await recordAudit(tx, {
      actor: customer.id,
      entity: 'preferences',
      entityId: customer.id,
      action: 'update',
      at,
      before,
      after,
    });
    return after;
  });
}

export async function newsletterPreferencesLink(db: Store, email: string, at: Date) {
  const token = makeToken();
  await db.insert(newsletterAccess).values({
    email,
    tokenHash: tokenHash(token),
    createdAt: at,
    expiresAt: new Date(at.getTime() + 30 * DAY),
  });
  return '/newsletter/preferences#' + new URLSearchParams({ token });
}

export async function requestNewsletter(
  db: Database,
  email: string,
  locale: 'en' | 'es',
  at: Date,
) {
  const token = makeToken();
  return db.transaction(async (tx) => {
    const before = await subscriber(tx, email);
    await tx
      .insert(newsletterMembers)
      .values({ email, locale, subscribedAt: at, topics: [...newsletterTopics] })
      .onConflictDoNothing();
    await tx.insert(newsletterAccess).values({
      email,
      tokenHash: tokenHash(token),
      createdAt: at,
      expiresAt: new Date(at.getTime() + 30 * DAY),
    });
    await recordAudit(tx, {
      actor: email,
      entity: 'newsletter',
      entityId: email,
      action: 'request-link',
      at,
      before: null,
      after: { requested: true },
    });
    return { token, locale: before?.locale ?? locale, active: isSubscribed(before, at) };
  });
}

async function tokenMember(db: Store, token: string, at: Date) {
  const [entry] = await db
    .select({ member: newsletterMembers })
    .from(newsletterAccess)
    .innerJoin(newsletterMembers, eq(newsletterMembers.email, newsletterAccess.email))
    .where(
      and(
        eq(newsletterAccess.tokenHash, tokenHash(token)),
        lte(newsletterAccess.createdAt, at),
        gt(newsletterAccess.expiresAt, at),
      ),
    );
  if (!entry)
    throw new ApiError(404, 'SUBSCRIPTION_LINK', 'Please request a fresh newsletter link.');
  return entry.member;
}
export async function newsletterPreferenceByToken(
  db: Store,
  token: string,
  at: Date,
): Promise<SubscriberPreferences> {
  const member = await tokenMember(db, token, at);
  return { locale: member.locale, subscribed: isSubscribed(member, at), topics: member.topics };
}

export async function changeNewsletterByToken(
  db: Database,
  token: string,
  at: Date,
  input?: SubscriberPreferences,
) {
  return db.transaction(async (tx) => {
    const found = await tokenMember(tx, token, at);
    const [member] = await tx
      .select()
      .from(newsletterMembers)
      .where(eq(newsletterMembers.email, found.email))
      .for('update');
    const before = {
      locale: member.locale,
      topics: member.topics,
      subscribed: isSubscribed(member, at),
    };
    const after = input ?? { ...before, subscribed: true };
    await tx
      .update(newsletterMembers)
      .set({
        locale: after.locale,
        topics: after.topics,
        confirmedAt: after.subscribed ? (member.confirmedAt ?? at) : member.confirmedAt,
        unsubscribedAt: after.subscribed ? null : at,
      })
      .where(eq(newsletterMembers.email, member.email));
    await recordAudit(tx, {
      actor: member.email,
      entity: 'newsletter',
      entityId: member.email,
      action: after.subscribed ? 'subscribe' : 'unsubscribe',
      at,
      before,
      after,
    });
    return after;
  });
}
