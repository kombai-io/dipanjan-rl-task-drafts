import { Fragment, useId, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button, Icon, Input, Pagination, Table, type TableView } from '@st/ui';
import { letterText, type Campaign } from '@st/shared/contracts/office-newsletter';
import { OfficeDate } from '../reports/operations-ui.tsx';
import { languageLabel, plural, sentence } from '../../labels.ts';

const preferences = new URL('/newsletter/preferences', 'https://sorenandthorne.com').href;
const segmentLabel = (r: Campaign) =>
  r.segment === 'all' ? 'Both languages' : languageLabel(r.segment);

/** Each edition the letter's audience receives, as the reader sees it. */
export function LetterPreview({ campaign }: { campaign: Campaign }) {
  const editions = campaign.segment === 'all' ? (['en', 'es'] as const) : [campaign.segment];
  return (
    <div className="work-letter-previews">
      {editions.map((lang) => (
        <article
          key={lang}
          className="work-letter"
          aria-label={languageLabel(lang) + ' edition'}
          lang={lang}
        >
          <p className="work-letter-edition" lang="en">
            {languageLabel(lang)} edition
          </p>
          <h4>{campaign[lang].subject}</h4>
          <p className="work-letter-body">{letterText(campaign, lang, preferences)}</p>
        </article>
      ))}
    </div>
  );
}

type Field = {
  key: string;
  label: string;
  value: (row: Campaign) => string | number;
  figure?: boolean;
};
const fields: Field[] = [
  { key: 'title', label: 'Letter', value: (r) => r.title },
  { key: 'sendAt', label: 'Send time', value: (r) => r.sendAt ?? '—' },
  { key: 'state', label: 'Status', value: (r) => sentence(r.state) },
  { key: 'segment', label: 'Language', value: segmentLabel },
  { key: 'audience', label: 'Audience', value: (r) => r.audience, figure: true },
  { key: 'delivered', label: 'Delivered', value: (r) => r.delivered, figure: true },
  { key: 'failed', label: 'Failed', value: (r) => r.failed, figure: true },
  { key: 'unsubscribed', label: 'Unsubscribed', value: (r) => r.unsubscribed, figure: true },
];

export function LetterTable({
  rows,
  view,
  onViewChange,
  onEdit,
}: {
  rows: Campaign[];
  view: TableView;
  onViewChange: (view: TableView) => void;
  onEdit: (id: string) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState<string | null>(null);
  const update = (changes: Partial<TableView>) => onViewChange({ ...view, ...changes });
  const cells: Record<string, (row: Campaign) => ReactNode> = {
    title: (r) => (
      <button
        type="button"
        className="work-link-button work-disclosure"
        aria-expanded={open === r.id}
        aria-controls={open === r.id ? id + r.id : undefined}
        onClick={() => setOpen(open === r.id ? null : r.id)}
      >
        <Icon name="chevronDown" size={14} />
        {r.title}
      </button>
    ),
    sendAt: (r) => (r.sendAt ? <OfficeDate at={r.sendAt} withTime /> : '—'),
    state: (r) => (
      <span className="status-pill" data-tone={r.state === 'scheduled' ? 'note' : undefined}>
        {sentence(r.state)}
      </span>
    ),
    failed: (r) =>
      r.failed ? (
        <Link
          to={'/office/messages/log?' + new URLSearchParams({ q: r.id, status: 'failed' })}
          aria-label={plural(r.failed, 'failed delivery', 'failed deliveries') + ' of ' + r.title}
        >
          {r.failed}
        </Link>
      ) : (
        0
      ),
    unsubscribed: (r) =>
      r.unsubscribed ? (
        <Link
          to={{ search: '?tab=subscribers&state=unsubscribed' }}
          aria-label={plural(r.unsubscribed, 'unsubscribe') + ' after ' + r.title}
        >
          {r.unsubscribed}
        </Link>
      ) : (
        0
      ),
  };
  const term = view.q.trim().toLocaleLowerCase();
  const result = useMemo(() => {
    const matched = rows.filter((r) => {
      const text = [r.title, r.en.subject, r.es.subject, sentence(r.state), segmentLabel(r)]
        .join(' ')
        .toLocaleLowerCase();
      return term.split(/\s+/).every((word) => text.includes(word));
    });
    const c = fields.find((field) => field.key === view.sort);
    if (c)
      matched.sort((a, b) => {
        const left = c.value(a),
          right = c.value(b);
        const cmp =
          typeof left === 'number' && typeof right === 'number'
            ? left - right
            : String(left).localeCompare(String(right), undefined, {
                numeric: true,
                sensitivity: 'base',
              });
        return (view.desc ? -1 : 1) * cmp;
      });
    return matched;
  }, [rows, term, view.sort, view.desc]);
  const pages = Math.max(1, Math.ceil(result.length / view.pageSize));
  const current = Math.min(view.page, pages);
  const page = result.slice((current - 1) * view.pageSize, current * view.pageSize);
  return (
    <section className="kit-table work-letters" aria-labelledby={id}>
      <h3 id={id}>Letters and sends</h3>
      <div className="kit-table-tools">
        <Input
          label="Search letters"
          type="search"
          value={view.q}
          onChange={(e) => update({ q: e.target.value, page: 1 })}
        />
      </div>
      {!rows.length ? (
        <p role="status">No letters yet. Compose the first letter.</p>
      ) : !result.length ? (
        <div role="status">
          <p>No letters match this search.</p>
          <button type="button" onClick={() => update({ q: '', page: 1 })}>
            Clear search
          </button>
        </div>
      ) : (
        <>
          <div className="kit-scroll">
            <Table caption="Letters and sends">
              <thead>
                <tr>
                  {fields.map((c) => (
                    <th
                      key={c.key}
                      scope="col"
                      className={c.figure ? 'num' : undefined}
                      aria-sort={
                        view.sort === c.key ? (view.desc ? 'descending' : 'ascending') : undefined
                      }
                    >
                      <button
                        type="button"
                        onClick={() =>
                          update({ sort: c.key, desc: view.sort === c.key && !view.desc, page: 1 })
                        }
                      >
                        {c.label}
                        {view.sort === c.key ? (view.desc ? ' ↓' : ' ↑') : ''}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {page.map((r) => (
                  <Fragment key={r.id}>
                    <tr data-open={open === r.id || undefined}>
                      {fields.map((c) => (
                        <td key={c.key} className={c.figure ? 'num' : undefined}>
                          {cells[c.key]?.(r) ?? c.value(r)}
                        </td>
                      ))}
                    </tr>
                    {open === r.id && (
                      <tr className="work-letter-detail">
                        <td colSpan={fields.length}>
                          <div id={id + r.id}>
                            <LetterPreview campaign={r} />
                            {r.state !== 'sent' && (
                              <div className="work-actions">
                                <Button onClick={() => onEdit(r.id)}>Edit draft</Button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </Table>
          </div>
          <Pagination
            page={current}
            pageSize={view.pageSize}
            total={result.length}
            onPageChange={(n) => update({ page: n })}
            onPageSizeChange={(n) => update({ pageSize: n, page: 1 })}
          />
        </>
      )}
    </section>
  );
}
