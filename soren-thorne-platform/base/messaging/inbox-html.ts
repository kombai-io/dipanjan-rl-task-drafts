export function html(value: unknown) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[s]!,
  );
}
export function layout(title: string, body: string) {
  return (
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' +
    html(title) +
    ' · Message inbox</title><link rel="stylesheet" href="/inbox/styles.css"></head><body><a class="skip" href="#content">Skip to inbox</a><header><a href="/inbox">Søren &amp; Thorne</a><nav aria-label="Inbox"><a href="/inbox">Messages</a><a href="/inbox/recipients">Recipients</a><a href="/inbox/suppressions">Suppressed recipients</a></nav></header><main id="content"><h1>' +
    html(title) +
    '</h1>' +
    body +
    '</main></body></html>'
  );
}
export function when(at: string) {
  const label = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'medium',
    timeZone: 'America/New_York',
  }).format(new Date(at));
  return '<time datetime="' + html(at) + '">' + html(label) + '</time>';
}
export function option(value: string, label: string, current?: string) {
  return (
    '<option value="' +
    html(value) +
    '"' +
    (current === value ? ' selected' : '') +
    '>' +
    html(label) +
    '</option>'
  );
}
export function inboxLink(
  path: string,
  query: Record<string, unknown>,
  overrides: Record<string, string> = {},
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...query, ...overrides }))
    if (value !== undefined && value !== '') params.set(key, String(value));
  return path + '?' + html(params.toString());
}
export function pager(
  label: string,
  { total, page, pageSize }: { total: number; page: number; pageSize: number },
  link: (page: number) => string,
  empty = '0–0 of 0',
) {
  const range = total
    ? (page - 1) * pageSize + 1 + '–' + Math.min(page * pageSize, total) + ' of ' + total
    : empty;
  return (
    '<nav aria-label="' +
    html(label) +
    '">' +
    (page > 1 ? '<a href="' + link(page - 1) + '">Previous</a>' : '') +
    '<span aria-live="polite">' +
    range +
    '</span>' +
    (page * pageSize < total ? '<a href="' + link(page + 1) + '">Next</a>' : '') +
    '</nav>'
  );
}
