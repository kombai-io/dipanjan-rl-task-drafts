import { z } from 'zod';
import type { DatabaseSync } from 'node:sqlite';
import { providerAt, transportKind } from '@st/shared/contracts/provider';
import { html, layout, when, inboxLink, option, pager } from './inbox-html.ts';
export const recipientFilters = z.object({
  q: z.string().trim().max(150).default(''),
  kind: transportKind.optional(),
  status: z.enum(['any', 'suppressed', 'active']).default('any'),
  sort: z.enum(['recent', 'recipient', 'volume']).default('recent'),
  asOf: providerAt.optional(),
  page: z.coerce.number().int().min(1).max(100000).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .refine((n) => [25, 50].includes(n))
    .default(25),
});
type Filters = z.infer<typeof recipientFilters>;
const summary = z.object({
  recipient: z.string(),
  destination: z.string(),
  kind: transportKind,
  first: providerAt,
  last: providerAt,
  total: z.number(),
  bounced: z.number(),
  failed: z.number(),
  delivered: z.number(),
  suppressedAt: providerAt.nullable(),
});
function projection() {
  return `WITH visible AS (
  SELECT m.id,m.recipient,m.destination,m.kind,m.created_at,
   (SELECT status FROM events WHERE message_id=m.id AND at<=? ORDER BY at DESC,rowid DESC LIMIT 1) AS status
  FROM messages m WHERE m.created_at<=?
 ), recipients AS (
  SELECT v.destination,v.kind,min(v.recipient) AS recipient,
   min(v.created_at) AS first,max(v.created_at) AS last,count(*) AS total,
   sum(v.status='delivered') AS delivered,sum(v.status='failed') AS failed,
   sum(v.status='bounced') AS bounced,s.at AS suppressedAt
  FROM visible v LEFT JOIN suppressions s ON v.destination=s.destination AND s.at<=?
  GROUP BY v.destination,v.kind,s.at
 ) `;
}
export function recipientsAt(db: DatabaseSync, query: Filters, at: Date) {
  const stamp = at.toISOString();
  const args = [stamp, stamp, stamp],
    clauses = ['1=1'];
  if (query.q) {
    clauses.push('instr(lower(recipient),lower(?))>0 OR instr(destination,?)>0');
    args.push(query.q, query.q);
  }
  if (query.kind) {
    clauses.push('kind=?');
    args.push(query.kind);
  }
  if (query.status === 'suppressed') clauses.push('suppressedAt IS NOT NULL');
  if (query.status === 'active') clauses.push('suppressedAt IS NULL');
  const filter = ' FROM recipients WHERE ' + clauses.map((c) => '(' + c + ')').join(' AND ');
  const total = Number(
    db.prepare(projection() + 'SELECT count(*) AS total' + filter).get(...args)?.total,
  );
  const page = Math.min(query.page, Math.max(1, Math.ceil(total / query.pageSize)));
  const order = { recent: 'last DESC', recipient: 'destination ASC', volume: 'total DESC' }[
    query.sort
  ];
  const rows = summary
    .array()
    .parse(
      db
        .prepare(
          projection() +
            'SELECT *' +
            filter +
            ' ORDER BY ' +
            order +
            ',destination ASC LIMIT ? OFFSET ?',
        )
        .all(...args, query.pageSize, (page - 1) * query.pageSize),
    );
  return { rows, page, pageSize: query.pageSize, total };
}
function options(values: Record<string, string>, selected: string) {
  return Object.entries(values)
    .map(([value, label]) => option(value, label, selected))
    .join('');
}
export function recipientPage(query: Filters, result: ReturnType<typeof recipientsAt>) {
  const selected = Boolean(query.q || query.kind || query.status !== 'any');
  const filters =
    '<form action="/inbox/recipients"><label>Find recipient<input type="search" name="q" value="' +
    html(query.q) +
    '"></label>' +
    '<label>Channel<select name="kind">' +
    options({ '': 'Email and SMS', email: 'Email', text: 'SMS' }, query.kind ?? '') +
    '</select></label>' +
    '<label>Suppression<select name="status">' +
    options({ any: 'All recipients', suppressed: 'Suppressed', active: 'Active' }, query.status) +
    '</select></label>' +
    '<label>Order<select name="sort">' +
    options(
      { recent: 'Most recent first', recipient: 'Recipient A–Z', volume: 'Most messages first' },
      query.sort,
    ) +
    '</select></label>' +
    '<label>Rows<select name="pageSize">' +
    options({ 25: '25', 50: '50' }, String(query.pageSize)) +
    '</select></label>' +
    (query.asOf ? '<input type="hidden" name="asOf" value="' + html(query.asOf) + '">' : '') +
    '<button>Apply</button>' +
    (selected ? '<a href="/inbox/recipients">Clear filters</a>' : '') +
    '</form>';
  const rows = result.rows
    .map((row) => {
      const target = new URLSearchParams({
        destination: row.destination,
        ...(query.asOf ? { asOf: query.asOf } : {}),
      });
      const summary = [
        row.delivered + ' delivered',
        row.failed + ' failed',
        row.bounced + ' bounced',
      ].join(' · ');
      return (
        '<tr><th scope="row"><a href="/inbox?' +
        html(target.toString()) +
        '">' +
        html(row.recipient) +
        '</a></th><td>' +
        html(row.kind === 'text' ? 'SMS' : 'Email') +
        '</td><td>' +
        row.total +
        '</td><td>' +
        summary +
        '</td><td>' +
        when(row.last) +
        '</td><td>' +
        (row.suppressedAt ? 'Suppressed since ' + when(row.suppressedAt) : 'Active') +
        '</td></tr>'
      );
    })
    .join('');
  const table = rows
    ? '<div class="scroll"><table><caption>Recipients and delivery outcomes</caption><thead><tr><th>Recipient</th><th>Channel</th><th>Messages</th><th>Outcomes</th><th>Last message</th><th>Suppression</th></tr></thead><tbody>' +
      rows +
      '</tbody></table></div>'
    : '<p role="status">' +
      (selected
        ? 'No recipients match these filters.'
        : 'Recipients appear when a message is accepted.') +
      '</p>';
  const pages = pager(
    'Recipient pages',
    result,
    (page) => inboxLink('/inbox/recipients', query, { page: String(page) }),
    '0 recipients',
  );
  return layout('Recipients', filters + table + pages);
}
