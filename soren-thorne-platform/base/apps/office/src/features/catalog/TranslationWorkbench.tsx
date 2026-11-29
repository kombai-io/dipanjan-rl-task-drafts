import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Button, Checkbox, Select, Textarea, DataTable, FileDrop } from '@st/ui';
import { apiPath } from '@st/shared/browser-clock';
import {
  copyAreas,
  copyStatuses,
  translationHeaders,
  previewTranslation,
  fieldProblem,
  type TranslationField,
  type TranslationPage,
  type TranslationEdit,
} from '@st/shared/contracts/translation';
import {
  useWork,
  WorkState,
  useWorkParams,
  useWorkAction,
  officeRequest,
  useOptimisticWork,
} from '../work/OfficeWork.tsx';
import { CatalogNav } from './pages.tsx';
import { ContentNav } from '../content/pages.tsx';
import { PageHeader } from './records.tsx';
import { sentence } from '../../labels.ts';
import { useReveal } from './reveal.ts';
const base = 'work/translations';
function EditCopy({
  row,
  path,
  close,
  onSaved,
}: {
  row: TranslationField;
  path: string;
  close(): void;
  onSaved(): void;
}) {
  const [text, setText] = useState(row.es),
    [reviewed, setReviewed] = useState(row.status === 'Reviewed'),
    [error, setError] = useState('');
  const action = useWorkAction(),
    optimistic = useOptimisticWork<TranslationPage>(path);
  const invalid = error || action.fields.spanish;
  const panel = useReveal<HTMLFormElement>();
  function validate() {
    const problem = fieldProblem(row, text) ?? '';
    setError(problem);
    return !problem;
  }
  return (
    <form
      ref={panel}
      tabIndex={-1}
      aria-label="Edit translation"
      className="office-record-editor panel"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!validate()) return;
        void action.submit(
          () =>
            officeRequest(base, 'POST', {
              edits: [{ key: row.key, stamp: row.stamp, spanish: text, reviewed }],
            }),
          'Spanish copy saved.',
          onSaved,
          optimistic((sheet) => ({
            ...sheet,
            rows: sheet.rows.map((r) =>
              r.key === row.key
                ? { ...r, es: text, status: reviewed ? 'Reviewed' : 'Translated' }
                : r,
            ),
          })),
        );
      }}
    >
      <h2>
        {row.label} · {row.field}
      </h2>
      {invalid && <p role="alert">Check the Spanish copy.</p>}
      <div className="office-record-grid">
        <div>
          <h3>English source</h3>
          <p lang="en" style={{ whiteSpace: 'pre-line' }}>
            {row.en}
          </p>
        </div>
        <Textarea
          label="Spanish translation"
          lang="es"
          rows={row.multiline ? 8 : 4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={validate}
          error={invalid}
        />
      </div>
      <Checkbox
        label="Mark this field reviewed"
        checked={reviewed}
        onChange={(e) => setReviewed(e.target.checked)}
      />
      <div className="office-record-actions">
        <Button type="submit" disabled={action.pending}>
          Save translation
        </Button>
        <Button variant="outline" onClick={close} disabled={action.pending}>
          Close editor
        </Button>
        {action.feedback}
      </div>
    </form>
  );
}
function ImportPanel() {
  const source = useWork<TranslationField[]>(base + '/fields'),
    cache = useQueryClient();
  return (
    <WorkState query={source} label="import references">
      {(fields) => {
        const byKey = new Map(fields.map((r) => [r.key, r]));
        return (
          <div className="office-csv-import">
            <FileDrop
              label="Preview translation CSV"
              headers={translationHeaders}
              validate={(cells) => {
                const result = previewTranslation(cells, byKey);
                return typeof result === 'string' ? result : undefined;
              }}
              onImport={async (rows) => {
                const edits: TranslationEdit[] = [],
                  seen = new Set<string>();
                for (const cells of rows) {
                  if (seen.has(cells[0]))
                    throw new Error('A field appears more than once in this file.');
                  seen.add(cells[0]);
                  const result = previewTranslation(cells, byKey);
                  if (typeof result === 'string') throw new Error(result);
                  if (result) edits.push(result);
                }
                if (edits.length) await officeRequest(base, 'POST', { edits });
                await cache.invalidateQueries({ queryKey: ['office'] });
              }}
            />
          </div>
        );
      }}
    </WorkState>
  );
}
export function TranslationWorkbench() {
  const { params, update, view, onViewChange } = useWorkParams();
  const area = useLocation().pathname.includes('/content/') ? 'content' : 'catalog';
  const kinds: readonly string[] = copyAreas[area];
  const [edit, setEdit] = useState<TranslationField>(),
    [importing, setImporting] = useState(false),
    [notice, setNotice] = useState('');
  const askedKind = params.get('kind') ?? '',
    askedStatus = params.get('status') ?? '';
  const kind = kinds.includes(askedKind) ? askedKind : '',
    status = (copyStatuses as readonly string[]).includes(askedStatus) ? askedStatus : '';
  const queryParams = new URLSearchParams({
    area,
    page: String(view.page),
    pageSize: String(view.pageSize),
    q: view.q,
    direction: view.desc ? 'desc' : 'asc',
  });
  if (view.sort) queryParams.set('sort', view.sort);
  if (kind) queryParams.set('kind', kind);
  if (status) queryParams.set('status', status);
  const path = base + '?' + queryParams,
    query = useWork<TranslationPage>(path, true, base);
  const filtered = Boolean(kind || status || view.q);
  const missing = query.data?.missing;
  const missingOnly = status === 'Missing Spanish';
  return (
    <>
      <PageHeader
        title="Translation workbench"
        tabs={area === 'content' ? <ContentNav /> : <CatalogNav />}
      />
      <div className="work-controls office-toolbar">
        <div className="office-toolbar-group">
          <Select
            label="Record type"
            value={kind}
            onChange={(e) => update({ kind: e.target.value })}
          >
            <option value="">All records</option>
            {kinds.map((k) => (
              <option key={k} value={k}>
                {sentence(k)}
              </option>
            ))}
          </Select>
          <Select
            label="Field status"
            value={status}
            onChange={(e) => update({ status: e.target.value })}
          >
            <option value="">Every status</option>
            {copyStatuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
          <button
            type="button"
            className="office-quick-filter"
            aria-pressed={missingOnly}
            onClick={() => update({ status: missingOnly ? '' : 'Missing Spanish' })}
          >
            Missing Spanish
            {missing === undefined ? '' : ' (' + missing.toLocaleString('en-US') + ')'}
          </button>
        </div>
        <div className="office-toolbar-group">
          <a
            className="btn-outline"
            href={apiPath('/api/office/' + base + '/export?' + queryParams)}
            download
          >
            Export filtered CSV
          </a>
          <Button
            variant="outline"
            aria-expanded={importing}
            onClick={() => setImporting(!importing)}
          >
            {importing ? 'Close import' : 'Import translations'}
          </Button>
        </div>
      </div>
      {importing && <ImportPanel />}
      {notice && <p role="status">{notice}</p>}
      {edit && (
        <EditCopy
          key={edit.key}
          path={path}
          row={edit}
          close={() => setEdit(undefined)}
          onSaved={() => {
            setEdit(undefined);
            setNotice('Spanish copy saved.');
          }}
        />
      )}
      <WorkState query={query} label="translation fields">
        {(sheet) => (
          <>
            <DataTable
              view={view}
              onViewChange={onViewChange}
              serverTotal={sheet.total}
              label={area === 'content' ? 'Editorial copy' : 'Catalog copy'}
              hideLabel
              rows={sheet.rows}
              getKey={(r) => r.key}
              empty={
                <div className="office-empty">
                  <p>
                    {filtered
                      ? 'No fields match these filters.'
                      : 'There are no catalog or editorial fields yet.'}
                  </p>
                  <Button
                    variant="outline"
                    onClick={() =>
                      filtered
                        ? update({ kind: '', status: '', 'table.q': '' })
                        : void query.refetch()
                    }
                  >
                    {filtered ? 'Clear filters' : 'Refresh fields'}
                  </Button>
                </div>
              }
              columns={[
                {
                  key: 'label',
                  label: 'Record',
                  value: (r) => r.label,
                  render: (r) => (
                    <button
                      type="button"
                      className="link-under"
                      onClick={() => {
                        setNotice('');
                        setEdit(r);
                      }}
                    >
                      {r.label}
                    </button>
                  ),
                },
                { key: 'kind', label: 'Type', value: (r) => sentence(r.kind) },
                { key: 'field', label: 'Field', value: (r) => r.field },
                {
                  key: 'en',
                  label: 'English',
                  value: (r) => r.en,
                  render: (r) => (
                    <span lang="en" className="office-copy-lines">
                      {r.en}
                    </span>
                  ),
                },
                {
                  key: 'es',
                  label: 'Spanish',
                  value: (r) => r.es || '—',
                  render: (r) => (
                    <span lang="es" className="office-copy-lines">
                      {r.es || '—'}
                    </span>
                  ),
                },
                { key: 'status', label: 'Status', value: (r) => r.status },
              ]}
            />
          </>
        )}
      </WorkState>
    </>
  );
}
