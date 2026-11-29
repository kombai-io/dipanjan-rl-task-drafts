import type {
  InboxQuery,
  providerReport,
  ProviderEvent,
  ProviderMessage,
} from '@st/shared/contracts/provider';
import type { z } from 'zod';
import { html, layout, when, option, inboxLink, pager } from './inbox-html.ts';
function status(value: string) {
  return '<span class="status">' + html(value) + '</span>';
}
export function inboxPage(
  query: InboxQuery,
  result: { rows: ProviderMessage[]; total: number; page: number; pageSize: number },
) {
  const { rows, pageSize } = result;
  const filters =
    '<form action="/inbox"><label>Search <input name="q" value="' +
    html(query.q) +
    '" placeholder="Recipient, subject or reference"></label><label>Recipient <input name="recipient" value="' +
    html(query.recipient) +
    '"></label><label>Channel <select name="kind">' +
    option('', 'All channels', query.kind) +
    option('email', 'Email', query.kind) +
    option('text', 'SMS', query.kind) +
    '</select></label><label>Delivery status <select name="status">' +
    option('', 'All statuses') +
    ['queued', 'sent', 'delivered', 'bounced', 'failed']
      .map((v) => option(v, v, query.status))
      .join('') +
    '</select></label><label>Order <select name="sort">' +
    option('newest', 'Newest first', query.sort) +
    option('oldest', 'Oldest first', query.sort) +
    option('recipient', 'Recipient A–Z', query.sort) +
    '</select></label><label>Rows <select name="pageSize">' +
    [25, 50].map((v) => option(String(v), String(v), String(pageSize))).join('') +
    '</select></label>' +
    (query.destination
      ? '<input type="hidden" name="destination" value="' + html(query.destination) + '">'
      : '') +
    (query.asOf ? '<input type="hidden" name="asOf" value="' + html(query.asOf) + '">' : '') +
    '<button>Apply</button></form>';
  const link = (row: ProviderMessage) =>
    '/inbox/messages/' +
    encodeURIComponent(row.id) +
    (query.asOf ? '?asOf=' + encodeURIComponent(query.asOf) : '');
  const table = rows.length
    ? '<div class="scroll"><table><caption>Message submissions</caption><thead><tr><th scope="col">Sent at</th><th scope="col">Recipient</th><th scope="col">Message</th><th scope="col">Channel</th><th scope="col">Status</th></tr></thead><tbody>' +
      rows
        .map(
          (r) =>
            '<tr><td>' +
            when(r.at) +
            '</td><td><a href="' +
            inboxLink('/inbox', query, { recipient: r.recipient, page: '1' }) +
            '">' +
            html(r.recipient) +
            '</a></td><td><a href="' +
            html(link(r)) +
            '">' +
            html(r.subject || r.body.slice(0, 80)) +
            '</a></td><td>' +
            html(r.kind) +
            '</td><td>' +
            status(r.status) +
            '</td></tr>',
        )
        .join('') +
      '</tbody></table></div>'
    : query.q || query.kind || query.status || query.recipient
      ? '<p>No deliveries match these filters. <a href="/inbox">Clear filters</a></p>'
      : '<p>The inbox is empty. Submitted messages will appear here. <a href="/inbox">Refresh</a></p>';
  const pagination = pager('Message pages', result, (page) =>
    inboxLink('/inbox', query, { page: String(page) }),
  );
  const heading = query.destination
    ? '<p>Messages for <strong>' +
      html(query.destination) +
      '</strong> · <a href="/inbox/recipients">All recipients</a></p>'
    : '';
  return layout('Message inbox', heading + filters + table + pagination);
}
function eventItem(e: ProviderEvent) {
  return (
    '<li>' +
    status(e.status) +
    ' ' +
    when(e.at) +
    (e.reason ? '<p>' + html(e.reason) + '</p>' : '') +
    '</li>'
  );
}
export function messagePage(
  report: z.infer<typeof providerReport>,
  callbacks: Record<string, unknown>[],
  deliveries: Record<string, unknown>[] = [],
) {
  const m = report.message;
  const detail =
    '<p><a href="/inbox">All messages</a></p><dl><dt>Recipient</dt><dd>' +
    html(m.recipient) +
    '</dd><dt>Channel</dt><dd>' +
    html(m.kind) +
    '</dd><dt>Reference</dt><dd>' +
    html(m.clientId) +
    '</dd><dt>Submitted</dt><dd>' +
    when(m.at) +
    '</dd></dl><section lang="' +
    html(m.locale) +
    '"><h2>' +
    html(m.subject || 'Text message') +
    '</h2><p class="body">' +
    html(m.body) +
    '</p></section>';
  const receipts =
    '<h2>Delivery timeline</h2><ol>' + report.events.map(eventItem).join('') + '</ol>';
  const attempts = callbacks.filter((c) => report.events.some((e) => e.status === c.status));
  const history = attempts.length
    ? '<h2>Platform receipts</h2><ul>' +
      attempts
        .map(
          (c) =>
            '<li>' +
            html(c.status) +
            ' · ' +
            (c.acknowledgedAt
              ? 'Acknowledged'
              : c.lastError
                ? html(c.lastError)
                : 'Awaiting acknowledgement') +
            ' · ' +
            html(c.attempts) +
            ' attempts</li>',
        )
        .join('') +
      '</ul>'
    : '';
  const transport = deliveries.length
    ? '<details><summary>Webhook attempts</summary><div class="scroll"><table><caption>Delivery to the platform</caption><thead><tr><th>Event</th><th>Attempt</th><th>Started</th><th>Result</th><th>Next try</th></tr></thead><tbody>' +
      deliveries
        .map((r) => {
          const started = when(new Date(Number(r.startedAt)).toISOString());
          const next = r.nextAt ? when(new Date(Number(r.nextAt)).toISOString()) : '—';
          const result = r.error
            ? html(r.error)
            : r.finishedAt
              ? 'HTTP ' + html(r.code ?? 'accepted')
              : 'In progress';
          return (
            '<tr><th scope="row">' +
            html(r.status) +
            '</th><td>' +
            html(r.number) +
            '</td><td>' +
            started +
            '</td><td>' +
            result +
            '</td><td>' +
            next +
            '</td></tr>'
          );
        })
        .join('') +
      '</tbody></table></div></details>'
    : '';
  return layout('Delivery details', detail + receipts + history + transport);
}
export function suppressionPage(
  rows: { recipient: string; reason: string; at: string; messageId: string }[],
) {
  return layout(
    'Suppressed recipients',
    rows.length
      ? '<table><caption>Destinations with a permanent bounce</caption><thead><tr><th>Recipient</th><th>Reason</th><th>Since</th></tr></thead><tbody>' +
          rows
            .map(
              (r) =>
                '<tr><td><a href="/inbox/messages/' +
                encodeURIComponent(r.messageId) +
                '">' +
                html(r.recipient) +
                '</a></td><td>' +
                html(r.reason) +
                '</td><td>' +
                when(r.at) +
                '</td></tr>',
            )
            .join('') +
          '</tbody></table>'
      : '<p>No permanent bounces recorded. <a href="/inbox">Open inbox</a></p>',
  );
}

export function viewerProblem(status: number, details: string[], asOf?: string) {
  const missing = status === 404;
  const href = asOf ? '/inbox?' + html(new URLSearchParams({ asOf }).toString()) : '/inbox';
  const title = missing
    ? 'Message unavailable'
    : status === 422
      ? 'Check the inbox filters'
      : 'Inbox unavailable';
  const explanation = missing
    ? 'The message may belong to a later date. Open the inbox to choose another submission.'
    : status === 422
      ? 'Check the following fields and apply the filters again.'
      : 'The inbox could not load this view. Open it again to retry.';
  return layout(
    title,
    '<p role="alert">' +
      explanation +
      '</p><ul>' +
      details.map((issue) => '<li>' + html(issue) + '</li>').join('') +
      '</ul><a href="' +
      href +
      '">Open inbox</a>',
  );
}
