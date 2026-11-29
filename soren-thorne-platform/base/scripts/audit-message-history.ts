import { z } from 'zod';
import { providerEnvelope } from '@st/shared/contracts/provider';
import { campaignEdit } from '@st/shared/contracts/office-newsletter';
import { check, fixture, keyed } from './audit-fixtures.ts';
const time = z.string().datetime({ offset: true });
const envelope = z.intersection(
  providerEnvelope,
  z.object({ outcome: z.enum(['delivered', 'failed', 'bounced']).optional() }),
);
const platform = z.intersection(
  envelope,
  z.object({ ref: z.string().nullable(), name: z.string() }),
);
const hem = z.object({
  ref: z.string(),
  readyAt: time.nullable(),
  phone: z.string(),
  locale: z.enum(['en', 'es']),
});
const subscriber = z.object({
  email: z.string().email(),
  locale: z.enum(['en', 'es']),
  subscribedAt: time,
  confirmedAt: time.nullable(),
  unsubscribedAt: time.nullable(),
  topics: z.string().array(),
});
const edition = campaignEdit.extend({
  id: z.string(),
  sendAt: time,
  delivered: z.number().int().nonnegative(),
  failed: z.number().int().nonnegative(),
  audience: z.number().int().nonnegative(),
  unsubscribed: z.number().int().nonnegative(),
});
type Envelope = z.infer<typeof envelope>;
export function auditCopies(
  archive: Envelope[],
  logs: z.infer<typeof platform>[],
  hems: z.infer<typeof hem>[],
) {
  const provider = keyed(archive, (r) => r.id, 'Provider message'),
    tx = keyed(logs, (r) => r.id, 'Send log');
  for (const row of tx.values()) {
    const accepted = provider.get(row.id);
    check(accepted, row.id, 'Send log missing in provider');
    for (const key of ['recipient', 'at', 'kind', 'locale', 'body', 'subject'] as const) {
      check(
        (row[key] ?? null) === (accepted[key] ?? null),
        row.id,
        'Provider differs from send log on ' + key,
      );
    }
  }
  for (const ticket of hems) {
    if (!ticket.readyAt) continue;
    const id = ticket.ref + '/Hem ready',
      sent = provider.get(id);
    check(sent, id, 'Hem ready mark missing from provider');
    check(
      Date.parse(sent.at) === Date.parse(ticket.readyAt) &&
        sent.recipient === ticket.phone &&
        sent.locale === ticket.locale,
      id,
      'Hem ready delivery does not match ticket',
    );
    tx.delete(id);
  }
  const known = new Set([
    ...logs.map((r) => r.id),
    ...hems.filter((h) => h.readyAt).map((h) => h.ref + '/Hem ready'),
  ]);
  for (const row of archive)
    check(known.has(row.id), row.id, 'Provider history has no source record');
}
function auditOptIn(members: z.infer<typeof subscriber>[]) {
  const emails = keyed(members, (m) => m.email.toLowerCase(), 'Newsletter members');
  for (const member of emails.values()) {
    const subscribed = Date.parse(member.subscribedAt);
    if (member.confirmedAt)
      check(
        Date.parse(member.confirmedAt) >= subscribed,
        member.email,
        'Confirmation precedes subscription',
      );
    if (member.unsubscribedAt)
      check(
        Date.parse(member.unsubscribedAt) >= subscribed,
        member.email,
        'Unsubscribe precedes subscription',
      );
    check(
      new Set(member.topics).size === member.topics.length,
      member.email,
      'Duplicated newsletter topic',
    );
  }
  return emails;
}
function auditCampaigns(
  letters: z.infer<typeof edition>[],
  logs: z.infer<typeof platform>[],
  members: ReturnType<typeof auditOptIn>,
) {
  const editions = keyed(letters, (r) => r.id, 'Newsletter editions');
  const sent = new Map<string, typeof logs>();
  for (const row of logs.filter((r) => r.name === 'Newsletter' || r.id.startsWith('newsletter/'))) {
    const id = row.id.split('/')[1];
    const rows = sent.get(id) ?? [];
    rows.push(row);
    sent.set(id, rows);
  }
  for (const l of editions.values()) {
    const rows = sent.get(l.id) ?? [],
      recipients = keyed(rows, (r) => r.recipient.toLowerCase(), l.id);
    const at = Date.parse(l.sendAt);
    const eligible = [...members.values()].filter(
      (m) =>
        m.confirmedAt &&
        Date.parse(m.confirmedAt) <= at &&
        (!m.unsubscribedAt || Date.parse(m.unsubscribedAt) > at) &&
        (l.segment === 'all' || l.segment === m.locale),
    );
    check(
      eligible.length === recipients.size &&
        eligible.every((m) => recipients.has(m.email.toLowerCase())),
      l.id,
      'Archived recipients differ from confirmed segment',
    );
    const completed = rows.filter((row) => (row.outcome ?? 'delivered') === 'delivered').length;
    check(
      rows.length === l.audience &&
        completed === l.delivered &&
        rows.length - completed === l.failed,
      l.id,
      'Archive outcomes differ from campaign figures',
    );
    check(
      l.delivered + l.failed === l.audience,
      l.id,
      'Delivery figures do not cover the audience',
    );
    check(l.unsubscribed <= l.delivered, l.id, 'More unsubscribes than successful deliveries');
  }
  for (const row of logs.filter((r) => r.id.startsWith('newsletter/'))) {
    const [, id] = row.id.split('/'),
      letter = editions.get(id),
      member = members.get(row.recipient.toLowerCase());
    check(letter, row.id, 'Missing campaign');
    check(member, row.id, 'Unknown subscriber');
    check(
      letter.segment === 'all' || letter.segment === row.locale,
      row.id,
      'Recipient language outside segment',
    );
    const copy = letter[row.locale];
    check(
      copy.subject === row.subject && row.body.includes(copy.body),
      row.id,
      'Sent copy differs from language edition',
    );
  }
}
export function runMessageAudit() {
  const provider = envelope.array().parse(fixture('messaging/seed/history.json'));
  const archive = keyed(provider, (m) => m.id, 'Provider messages');
  const index = z
    .object({ id: z.string(), ref: z.string().nullable(), name: z.string() })
    .array()
    .parse(fixture('server/db/seed/office-deliveries.json'));
  const logs = index.map((entry) => {
    const envelope = archive.get(entry.id);
    check(envelope, entry.id, 'Platform log missing provider receipt');
    return platform.parse({ ...envelope, ...entry });
  });
  const hems = hem.array().parse(fixture('server/db/seed/hem-tickets.json'));
  auditCopies(provider, logs, hems);
  const members = auditOptIn(
    subscriber.array().parse(fixture('server/db/seed/office-subscribers.json')),
  );
  const campaigns = edition.array().parse(fixture('server/db/seed/office-campaigns.json'));
  auditCampaigns(campaigns, logs, members);
  console.log(
    'Verified ' +
      provider.length +
      ' provider envelopes, ' +
      members.size +
      ' subscribers and ' +
      campaigns.length +
      ' newsletter editions.',
  );
}
