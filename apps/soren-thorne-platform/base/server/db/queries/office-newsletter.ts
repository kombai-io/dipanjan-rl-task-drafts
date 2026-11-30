import { sql, eq, and, count } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import {
  subscriberQuery,
  campaignEdit,
  letterText,
  type Subscriber,
  type Campaign,
} from '@st/shared/contracts/office-newsletter';
import type { Database } from '../index.ts';
import { messageDeliveries } from '../schema.ts';
import type { Store } from './audit.ts';
import { versions, currentRecords, appendEdition } from './office-versions.ts';
import { enqueueJob } from '../../jobs/queue.ts';
import { attemptDelivery } from './deliveries.ts';
import { newsletterPreferencesLink } from './customer-notifications.ts';
import { ApiError } from '../../lib/errors.ts';
async function subscribers(db: Store, at: Date): Promise<Subscriber[]> {
  const result = await db.execute(
    sql`select email,locale,topics,subscribed_at as "subscribedAt",case when unsubscribed_at<=${at.toISOString()}::timestamptz then 'unsubscribed' when confirmed_at<=${at.toISOString()}::timestamptz then 'confirmed' else 'pending' end as state from newsletter_subscriptions where subscribed_at<=${at.toISOString()}::timestamptz order by email`,
  );
  return ('rows' in result ? result.rows : result).map((r) => ({
    email: String(r.email),
    locale: r.locale === 'es' ? 'es' : 'en',
    topics: r.topics as string[],
    state: r.state as Subscriber['state'],
    subscribedAt: new Date(String(r.subscribedAt)).toISOString(),
  }));
}
export async function subscribersPage(db: Store, input: unknown, at: Date) {
  const query = subscriberQuery.parse(input),
    readers = await subscribers(db, at);
  const matches = readers.filter(
    (r) =>
      (!query.locale || r.locale === query.locale) &&
      (!query.state || r.state === query.state) &&
      r.email.includes(query.q.toLowerCase()),
  );
  matches.sort(
    (a, b) =>
      String(a[query.sort]).localeCompare(String(b[query.sort]), undefined, { numeric: true }) *
        (query.dir === 'asc' ? 1 : -1) || a.email.localeCompare(b.email),
  );
  const page = Math.min(query.page, Math.max(1, Math.ceil(matches.length / query.pageSize)));
  return {
    rows: matches.slice((page - 1) * query.pageSize, page * query.pageSize),
    total: matches.length,
    page,
    pageSize: query.pageSize,
    all: readers.length,
  };
}
export async function campaigns(db: Store, at: Date) {
  const rows = (await currentRecords<Campaign>(db, 'newsletter', at))
    .map(({ value, version }) => ({ ...value, version }))
    .sort((a, b) => (b.sendAt ?? '9999').localeCompare(a.sendAt ?? '9999'));
  const active = rows.filter((c) => c.state === 'sent' && !c.id.startsWith('letter-'));
  if (!active.length) return rows;
  const stats =
    await db.execute(sql`with latest as (select distinct on (client_id) client_id,status from provider_receipts where occurred_at<=${at.toISOString()}::timestamptz order by client_id,occurred_at desc,id desc)
 select m.ref,count(*) filter(where latest.status='delivered') as delivered,count(*) filter(where latest.status in ('bounced','failed') or m.status='failed' and latest.status is null) as failed,count(*) filter(where s.unsubscribed_at>=m.sent_at and s.unsubscribed_at<=${at.toISOString()}::timestamptz) as unsubscribed from message_deliveries m left join latest on latest.client_id=m.id left join newsletter_subscriptions s on s.email=m.recipient where m.name='Newsletter' and m.sent_at<=${at.toISOString()}::timestamptz group by m.ref`);
  for (const r of 'rows' in stats ? stats.rows : stats) {
    const c = active.find((x) => x.id === r.ref);
    if (c) {
      c.delivered = Number(r.delivered);
      c.failed = Number(r.failed);
      c.unsubscribed = Number(r.unsubscribed);
    }
  }
  return rows;
}
export async function editCampaign(db: Database, input: unknown, actor: string, at: Date) {
  const edit = campaignEdit.parse(input);
  const id = edit.id ?? randomUUID();
  if (edit.sendAt && Date.parse(edit.sendAt) < +at)
    throw new ApiError(422, 'SCHEDULE', 'Choose a send time in the future.', {
      sendAt: 'Choose a future time.',
    });
  return db.transaction(async (tx) => {
    const [prior] = await versions<Campaign>(tx, 'newsletter', id, at);
    if (prior?.value.state === 'sent')
      throw new ApiError(409, 'SENT', 'A sent campaign is closed.');
    const value: Campaign = {
      ...edit,
      id,
      state: edit.sendAt ? 'scheduled' : 'draft',
      delivered: 0,
      failed: 0,
      audience: 0,
      unsubscribed: 0,
    };
    const edition = await appendEdition(
      tx,
      'newsletter',
      id,
      edit.version,
      value,
      value.state,
      actor,
      at,
    );
    if (edit.sendAt)
      await enqueueJob(
        tx,
        {
          kind: 'newsletter-send',
          key: 'newsletter/' + id + '/' + edition.version,
          runAt: new Date(edit.sendAt),
          payload: { id, version: edition.version },
        },
        at,
      );
    return edition;
  });
}
export async function sendCampaign(db: Database, id: string, version: number, at: Date) {
  const [edition] = await versions<Campaign>(db, 'newsletter', id, at);
  if (!edition || edition.version !== version || edition.value.state !== 'scheduled') return;
  const c = edition.value;
  const segment = (await subscribers(db, at)).filter(
    (s) => s.state === 'confirmed' && (c.segment === 'all' || s.locale === c.segment),
  );
  for (const reader of segment)
    await db.transaction(async (tx) => {
      const key = 'newsletter/' + id + '/' + reader.email;
      const [exists] = await tx
        .select()
        .from(messageDeliveries)
        .where(eq(messageDeliveries.id, key))
        .for('update');
      if (exists) {
        if (exists.status === 'failed')
          await attemptDelivery(tx, { ...exists, sentAt: at }, exists.attempts + 1);
        return;
      }
      const [consent] = await tx
        .execute(
          sql`select email from newsletter_subscriptions where email=${reader.email} and confirmed_at<=${at.toISOString()}::timestamptz and (unsubscribed_at is null or unsubscribed_at>${at.toISOString()}::timestamptz) for share`,
        )
        .then((q) => ('rows' in q ? q.rows : q));
      if (!consent) return;
      const link = await newsletterPreferencesLink(tx, reader.email, at);
      const copy = c[reader.locale];
      const body = letterText(c, reader.locale, new URL(link, 'https://sorenandthorne.com').href);
      const [row] = await tx
        .insert(messageDeliveries)
        .values({
          id: key,
          ref: id,
          recipient: reader.email,
          kind: 'email',
          locale: reader.locale,
          name: 'Newsletter',
          subject: copy.subject,
          body,
          sendAt: new Date(c.sendAt!),
          sentAt: at,
        })
        .onConflictDoNothing()
        .returning();
      if (row) await attemptDelivery(tx, row);
    });
  const tally = await db
    .select({ status: messageDeliveries.status, n: count() })
    .from(messageDeliveries)
    .where(and(eq(messageDeliveries.name, 'Newsletter'), eq(messageDeliveries.ref, id)))
    .groupBy(messageDeliveries.status);
  if (tally.some((r) => r.status === 'failed' && r.n > 0))
    throw new Error('A campaign delivery was not accepted. Retry the remaining envelopes.');
  await db.transaction((tx) =>
    appendEdition(
      tx,
      'newsletter',
      id,
      version,
      {
        ...c,
        state: 'sent',
        audience: tally.reduce((n, r) => n + r.n, 0),
        delivered: 0,
        failed: 0,
      },
      'send',
      'newsletter worker',
      at,
    ),
  );
}
