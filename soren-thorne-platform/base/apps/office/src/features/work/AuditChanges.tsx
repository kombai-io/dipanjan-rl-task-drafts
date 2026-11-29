import { Link } from 'react-router-dom';
import { Button, Sheet } from '@st/ui';
import { fieldDiff, type AuditRow } from '@st/shared/contracts/office-operations';
import { OfficeDate, officeDate } from '../reports/operations-ui.tsx';
import { sentence } from '../../labels.ts';
import { routes } from '../../routes.ts';

/** Staff names by work email. */
export type People = ReadonlyMap<string, string>;

const recordNames: Record<string, string> = {
  hem: 'Hem ticket',
  'journal-studio': 'Journal post',
  'event-studio': 'Event',
  'event-capacity': 'Event capacity',
  'event-rsvp': 'Event booking',
  'copy-review': 'Translation review',
  'media-library': 'Photograph',
};
export const recordName = (entity: string) => recordNames[entity] ?? sentence(entity);
export const recordLabel = (row: Pick<AuditRow, 'entity' | 'entityId'>) =>
  recordName(row.entity) + ' · ' + row.entityId;

const pages = {
  product: ['product', 'slug', 'Open product'],
  journal: ['post', 'slug', 'Open journal post'],
  event: ['event', 'slug', 'Open event'],
  lookbook: ['lookbook', 'slug', 'Open lookbook'],
} as const;
function page(kind: keyof typeof pages, id: string) {
  const [route, param, label] = pages[kind];
  return { to: routes.url(route, { [param]: id }), label };
}
const field = (value: unknown, key: string) =>
  value && typeof value === 'object' && key in value
    ? (value as Record<string, unknown>)[key]
    : undefined;

/** The office page for an entry's record, where there is one. */
export function recordPage(row: AuditRow): { to: string; label: string } | null {
  const id = row.entityId;
  if (row.entity === 'journal-studio') return page('journal', id);
  if (row.entity === 'event-studio') return page('event', id);
  if (row.entity === 'lookbook') return page('lookbook', id);
  if (row.entity === 'translation' || row.entity === 'copy-review') {
    const [kind, key] = id.split('/');
    return key && kind in pages ? page(kind as keyof typeof pages, key) : null;
  }
  const slug =
    row.entity === 'event-capacity'
      ? id
      : row.entity === 'event-rsvp'
        ? (field(row.after, 'eventSlug') ?? field(row.before, 'eventSlug'))
        : undefined;
  return typeof slug === 'string' && slug
    ? { to: routes.url('attendance', { slug }), label: 'Open event' }
    : null;
}

/** A stored field path such as `spanish.readyAt` or `panels.0.piece`, for people. */
export function fieldLabel(path: string) {
  if (!path) return 'Value';
  const text = path
    .split('.')
    .map((part) =>
      /^\d+$/.test(part) ? String(Number(part) + 1) : part.replace(/([a-z])([A-Z])/g, '$1 $2'),
    )
    .join(' · ')
    .toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** A stored value as text: dates in the office format, people by name, no JSON. */
export function readable(value: unknown, people?: People): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') return value.toLocaleString('en-US');
  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2}(T[\d:.]+(Z|[+-]\d{2}:?\d{2})?)?$/.test(value))
      return officeDate(value, value.length > 10);
    return people?.get(value.toLowerCase()) ?? value;
  }
  if (Array.isArray(value))
    return value.length ? value.map((v) => readable(v, people)).join(', ') : 'None';
  const entries = Object.entries(value as object);
  return entries.length
    ? entries.map(([k, v]) => fieldLabel(k) + ': ' + readable(v, people)).join('; ')
    : '—';
}

export function Diff({
  before,
  after,
  people,
}: {
  before: unknown;
  after: unknown;
  people?: People;
}) {
  const changed = fieldDiff(before, after);
  const fields =
    changed.length || JSON.stringify(before) === JSON.stringify(after)
      ? changed
      : [{ path: '', before, after }];
  return fields.length ? (
    <table className="work-diff">
      <caption>Changed fields</caption>
      <thead>
        <tr>
          <th scope="col">Field</th>
          <th scope="col">Before</th>
          <th scope="col">After</th>
        </tr>
      </thead>
      <tbody>
        {fields.map((row) => {
          const show = (value: unknown) =>
            typeof value === 'string' && /(^|\.)(status|state)$/.test(row.path) && value
              ? sentence(value)
              : readable(value, people);
          return (
            <tr key={row.path}>
              <th scope="row">{fieldLabel(row.path)}</th>
              <td>{show(row.before)}</td>
              <td>{show(row.after)}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  ) : (
    <p>No field changes.</p>
  );
}

export function Person({ email, people }: { email: string; people: People }) {
  const name = people.get(email.toLowerCase());
  return name ? <span title={email}>{name}</span> : <>{email}</>;
}

/** One audit entry's changes, in a sheet beside the log. */
export function ChangeSheet({
  row,
  people,
  onClose,
}: {
  row: AuditRow;
  people: People;
  onClose: () => void;
}) {
  const target = recordPage(row);
  return (
    <Sheet
      open
      className="work-change-sheet"
      heading={recordLabel(row)}
      closeLabel="Close changes"
      onClose={onClose}
    >
      <div className="work-change">
        <dl className="work-change-facts">
          <div>
            <dt>Person</dt>
            <dd>
              <Person email={row.actor} people={people} />
            </dd>
          </div>
          <div>
            <dt>Action</dt>
            <dd>{sentence(row.action)}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>
              <OfficeDate at={row.at} withTime />
            </dd>
          </div>
        </dl>
        {target && (
          <p>
            <Link className="link-under" to={target.to}>
              {target.label}
            </Link>
          </p>
        )}
        <Diff before={row.before} after={row.after} people={people} />
        <div className="work-actions">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
