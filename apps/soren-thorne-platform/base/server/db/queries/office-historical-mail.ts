import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { campaignEdit } from '@st/shared/contracts/office-newsletter';
import { providerEnvelope } from '@st/shared/contracts/provider';
import people from '../seed/office-subscribers.json';
import letters from '../seed/office-campaigns.json';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { serverRoot } from '../index.ts';
import lists from '../seed/office-wishlists.json';
import { officeEditions } from '../office-schema.ts';
import { savedPieces } from '../schema.ts';
import type { Transaction } from './audit.ts';
export async function seedHistoricalMail(tx: Transaction) {
  const subscriptions = z
    .object({
      email: z.string().email(),
      locale: z.enum(['en', 'es']),
      topics: z.string().array(),
      subscribedAt: z.coerce.date(),
      confirmedAt: z.coerce.date(),
      unsubscribedAt: z.coerce.date().nullable(),
    })
    .array()
    .parse(people);
  for (let i = 0; i < subscriptions.length; i += 100) {
    const values = subscriptions
      .slice(i, i + 100)
      .map(
        (r) =>
          sql`(${r.email},${r.locale},${JSON.stringify(r.topics)}::jsonb,${r.subscribedAt.toISOString()}::timestamptz,${r.confirmedAt.toISOString()}::timestamptz,${r.unsubscribedAt?.toISOString() ?? null}::timestamptz)`,
      );
    await tx.execute(
      sql`insert into newsletter_subscriptions(email,locale,topics,subscribed_at,confirmed_at,unsubscribed_at) values ${sql.join(values, sql`,`)} on conflict(email) do nothing`,
    );
  }
  const campaigns = campaignEdit
    .extend({
      id: z.string(),
      state: z.literal('sent'),
      sendAt: z.string().datetime(),
      audience: z.number(),
      delivered: z.number(),
      failed: z.number(),
      unsubscribed: z.number(),
    })
    .array()
    .parse(letters);
  await tx
    .insert(officeEditions)
    .values(
      campaigns.map((c) => ({
        domain: 'newsletter',
        recordId: c.id,
        version: 1,
        at: new Date(c.sendAt),
        action: 'send',
        actor: 'kat@sorenandthorne.com',
        value: c,
      })),
    )
    .onConflictDoNothing();
  const [archive, index] = await Promise.all([
    readFile(join(serverRoot, '../messaging/seed/history.json'), 'utf8'),
    readFile(join(serverRoot, 'db/seed/office-deliveries.json'), 'utf8'),
  ]);
  const envelopes = new Map(
    providerEnvelope
      .array()
      .parse(JSON.parse(archive))
      .map((r) => [r.id, r]),
  );
  const records = z
    .object({ id: z.string(), ref: z.string(), name: z.enum(['Wishlist digest', 'Newsletter']) })
    .array()
    .parse(JSON.parse(index));
  for (let offset = 0; offset < records.length; offset += 100) {
    const batch = records.slice(offset, offset + 100).map(({ id, ref, name }) => {
      const envelope = envelopes.get(id);
      if (!envelope) throw new Error('No recorded provider delivery for ' + id);
      let tokenHash: string | null = null;
      if (name === 'Newsletter') {
        const token = envelope.body.match(/#token=([a-f0-9]{64})$/)?.[1];
        if (!token) throw new Error('Missing newsletter preferences link for ' + id);
        tokenHash = createHash('sha256').update(token).digest('hex');
      }
      return { ...envelope, ref, name, token_hash: tokenHash };
    });
    await tx.execute(sql`
      with mail as (
        select * from jsonb_to_recordset(${JSON.stringify(batch)}::jsonb)
        as envelope(id text, ref text, recipient text, kind text, locale text,
                    name text, subject text, body text, at timestamptz, token_hash text)
      ), deliveries as (
        insert into message_deliveries(id, ref, recipient, kind, locale, name, subject, body, send_at, sent_at)
        select id, ref, recipient, kind, locale, name, subject, body, at, at from mail
        on conflict(id) do nothing
      )
      insert into newsletter_access(token_hash, email, created_at, expires_at)
      select token_hash, recipient, at, at + interval '720 hours' from mail
      where token_hash is not null on conflict(token_hash) do nothing
    `);
  }

  await tx
    .insert(savedPieces)
    .values(lists.map((r) => ({ ...r, savedAt: new Date(r.savedAt) })))
    .onConflictDoNothing();
}
