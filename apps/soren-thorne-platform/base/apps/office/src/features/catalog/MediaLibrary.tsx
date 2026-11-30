import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Select, Textarea, DataTable, Dialog } from '@st/ui';
import {
  mediaEdit,
  presets,
  mediaSrc,
  type MediaRow,
  type MediaSheet,
  type MediaEdit,
  type PhotoUse,
  type Preset,
} from '@st/shared/contracts/media';
import { routes } from '../../routes.ts';
import { plural } from '../../labels.ts';
import { useReveal } from './reveal.ts';
import {
  useWork,
  WorkState,
  useWorkForm,
  useWorkAction,
  officeRequest,
  useWorkParams,
  useOptimisticWork,
} from '../work/OfficeWork.tsx';
import { officeImage } from './ProductEditor.tsx';
import { CatalogHeader } from './pages.tsx';
import { apiPath } from '@st/shared/browser-clock';
const base = 'work/media';
function preview(path: string, preset: Preset | null) {
  return preset ? apiPath(mediaSrc(path, preset)) : officeImage(path);
}
function fileName(path: string) {
  return path.slice(path.lastIndexOf('/') + 1);
}
function folderOf(path: string) {
  return path.slice(0, path.lastIndexOf('/') + 1);
}
function editorFor({ record }: PhotoUse) {
  if (record?.type === 'product') return routes.url('product', { slug: record.id }) + '?tab=images';
  if (record?.type === 'journal') return routes.url('post', { slug: record.id });
  if (record?.type === 'lookbook') return routes.url('lookbook', { slug: record.id });
}
function PhotoEditor({
  row,
  choices,
  path,
  close,
  completed,
}: {
  row: MediaRow;
  choices: string[];
  path: string;
  close(): void;
  completed(): void;
}) {
  const { uses, ...input } = row,
    form = useWorkForm<MediaEdit>(input, mediaEdit);
  const [confirmation, setConfirmation] = useState(false);
  const action = useWorkAction(),
    optimistic = useOptimisticWork<MediaSheet>(path);
  const [failedImage, setFailedImage] = useState(''),
    [retry, setRetry] = useState(0);
  const url = preview(form.draft.replacement, form.draft.preset);
  const panel = useReveal<HTMLElement>();
  function save() {
    setConfirmation(false);
    void action.submit(
      () => officeRequest(base, 'POST', form.draft),
      'Photograph updated.',
      completed,
      optimistic((data) => ({
        ...data,
        rows: data.rows.map((r) => (r.path === row.path ? { ...r, ...form.draft } : r)),
      })),
    );
  }
  return (
    <section
      ref={panel}
      tabIndex={-1}
      className="panel office-photo-editor"
      aria-label="Edit photograph"
    >
      <header>
        <h2>{fileName(row.path)}</h2>
        <p>{row.path}</p>
      </header>
      <div className="office-photo-layout">
        <div>
          {failedImage === url ? (
            <div role="alert">
              The photograph could not be loaded.{' '}
              <Button
                variant="outline"
                onClick={() => {
                  setRetry(retry + 1);
                  setFailedImage('');
                }}
              >
                Retry photograph
              </Button>
            </div>
          ) : (
            <img
              key={url + retry}
              className="office-photo-preview"
              src={url}
              alt={form.draft.en}
              onError={() => setFailedImage(url)}
            />
          )}
          <h3>Where used</h3>
          {uses.length ? (
            <ul className="office-photo-uses">
              {uses.map((use) => {
                const editor = editorFor(use);
                return (
                  <li key={use.route + use.label}>
                    {editor ? (
                      <Link className="link-under" to={editor}>
                        {use.label}
                      </Link>
                    ) : (
                      use.label
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p>This original has no recorded uses.</p>
          )}
        </div>
        <form
          noValidate
          onSubmit={(e) =>
            form.submit(e, () =>
              form.draft.replacement !== row.replacement ? setConfirmation(true) : save(),
            )
          }
        >
          {form.summary}
          {action.feedback}
          <Textarea
            label="English alternative text"
            rows={3}
            value={form.draft.en}
            onChange={(e) => form.change('en', e.target.value)}
            onBlur={() => form.blur('en')}
            error={form.errors.en || action.fields.en}
          />
          <Textarea
            label="Spanish alternative text"
            lang="es"
            rows={3}
            value={form.draft.es}
            onChange={(e) => form.change('es', e.target.value)}
            onBlur={() => form.blur('es')}
            error={form.errors.es || action.fields.es}
          />
          <div className="office-record-grid">
            <Select
              label="Photograph across all uses"
              value={form.draft.replacement}
              onChange={(e) => form.change('replacement', e.target.value)}
              onBlur={() => form.blur('replacement')}
              error={form.errors.replacement || action.fields.replacement}
            >
              {choices.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </Select>
            <Select
              label="Crop preset"
              value={form.draft.preset ?? ''}
              onChange={(e) => form.change('preset', (e.target.value || null) as Preset | null)}
            >
              <option value="">Original proportions</option>
              {Object.entries(presets).map(([key, p]) => (
                <option key={key} value={key}>
                  {p.label} · {p.width} × {p.height}
                </option>
              ))}
            </Select>
          </div>
          <div className="office-record-actions">
            <Button type="submit" disabled={action.pending}>
              Save photograph
            </Button>
            <Button variant="outline" onClick={close} disabled={action.pending}>
              Close photograph
            </Button>
          </div>
        </form>
      </div>
      {confirmation && (
        <Dialog
          open
          onClose={() => setConfirmation(false)}
          heading="Replace this photograph?"
          closeLabel="Keep editing"
        >
          <p>
            {plural(uses.length, 'recorded use')} will show {form.draft.replacement}. The original
            stays in the library.
          </p>
          <div className="office-record-actions">
            <Button onClick={save}>Replace across uses</Button>
            <Button variant="outline" onClick={() => setConfirmation(false)}>
              Keep editing
            </Button>
          </div>
        </Dialog>
      )}
    </section>
  );
}
export function MediaLibrary() {
  const { params, update, view, onViewChange } = useWorkParams();
  const folder = params.get('folder') ?? '',
    usage = params.get('usage') ?? '';
  const filter = new URLSearchParams({
    page: String(view.page),
    pageSize: String(view.pageSize),
    q: view.q,
    direction: view.desc ? 'desc' : 'asc',
  });
  if (view.sort) filter.set('sort', view.sort);
  if (folder) filter.set('folder', folder);
  if (usage) filter.set('usage', usage);
  const path = base + '?' + filter,
    query = useWork<MediaSheet>(path, true, base);
  const [selected, setSelected] = useState<MediaRow>(),
    [notice, setNotice] = useState('');
  const filtered = Boolean(folder || usage || view.q);
  return (
    <>
      <CatalogHeader title="Media library" />
      <div className="work-controls">
        <Select
          label="Photo folder"
          value={folder}
          onChange={(e) => update({ folder: e.target.value })}
        >
          <option value="">Every folder</option>
          {['products', 'editorial', 'shops'].map((f) => (
            <option key={f}>{f}</option>
          ))}
        </Select>
        <Select label="Usage" value={usage} onChange={(e) => update({ usage: e.target.value })}>
          <option value="">Every photograph</option>
          <option value="used">In use</option>
          <option value="unused">Unused</option>
        </Select>
      </div>
      {notice && <p role="status">{notice}</p>}
      <WorkState query={query} label="media library">
        {(sheet) => (
          <>
            {selected && (
              <PhotoEditor
                key={selected.path}
                row={selected}
                choices={sheet.choices}
                path={path}
                close={() => setSelected(undefined)}
                completed={() => {
                  setSelected(undefined);
                  setNotice('Photograph updated.');
                }}
              />
            )}
            <DataTable
              view={view}
              onViewChange={onViewChange}
              serverTotal={sheet.total}
              label="Photographs"
              hideLabel
              rows={sheet.rows}
              getKey={(r) => r.path}
              empty={
                <div className="office-empty">
                  <p>
                    {filtered
                      ? 'No photographs match these filters.'
                      : 'There are no photographs in the library yet.'}
                  </p>
                  <Button
                    variant="outline"
                    onClick={() =>
                      filtered
                        ? update({ folder: '', usage: '', 'table.q': '' })
                        : void query.refetch()
                    }
                  >
                    {filtered ? 'Clear filters' : 'Refresh library'}
                  </Button>
                </div>
              }
              columns={[
                {
                  key: 'preview',
                  label: 'Preview',
                  sortable: false,
                  value: (r) => r.path,
                  render: (r) => (
                    <img
                      className="office-record-thumbnail"
                      src={preview(r.replacement, r.preset)}
                      alt=""
                      loading="lazy"
                    />
                  ),
                },
                {
                  key: 'path',
                  label: 'Original',
                  value: (r) => r.path,
                  render: (r) => (
                    <>
                      <button
                        type="button"
                        className="link-under"
                        onClick={() => {
                          setNotice('');
                          setSelected(r);
                        }}
                      >
                        {fileName(r.path)}
                      </button>
                      <span className="office-cell-note">{folderOf(r.path)}</span>
                    </>
                  ),
                },
                { key: 'en', label: 'English alt', value: (r) => r.en },
                { key: 'es', label: 'Spanish alt', value: (r) => r.es },
                { key: 'uses', label: 'Uses', value: (r) => r.uses.length, num: true },
              ]}
            />
          </>
        )}
      </WorkState>
    </>
  );
}
