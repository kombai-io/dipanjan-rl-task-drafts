import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button, Dialog, Input, Select, Textarea } from '@st/ui';
import { shopTime } from '@st/shared/time';
import {
  bookChange,
  type BookEdition,
  type BookListing,
  type BookSheet,
  type Lookbook,
  type BookChoice,
} from '@st/shared/contracts/lookbook';
import { routes } from '../../routes.ts';
import { sentence } from '../../labels.ts';
import { OfficeDate, officeDate } from '../reports/operations-ui.tsx';
import { PageHeader, RecordTable, useUnsavedGuard } from '../catalog/records.tsx';
import { MediaPicker } from '../catalog/MediaPicker.tsx';
import { officeImage } from '../catalog/ProductEditor.tsx';
import { ContentHeader } from './pages.tsx';
import { EditionStatus, StatusPill, scheduleField } from './StudioTools.tsx';
import { Diff } from '../work/SystemPage.tsx';
import {
  useWork,
  WorkState,
  useWorkAction,
  useOptimisticWork,
  officeRequest,
} from '../work/OfficeWork.tsx';
import './content.css';
const listPath = 'work/lookbooks';
const bookUrl = (slug: string) => routes.url('lookbook', { slug });
const emptyCopy = () => ({ en: '', es: '' });
const newPanel = (): Lookbook['panels'][number] => ({
  piece: '',
  image: '',
  alt: emptyCopy(),
  caption: emptyCopy(),
});
const newBook = (): Lookbook => ({
  slug: '',
  title: emptyCopy(),
  intro: emptyCopy(),
  panels: [newPanel()],
});
const language = { en: 'English', es: 'Spanish' } as const;

/** A field path from the lookbook's checks, as the label its field carries. */
function fieldLabel(path: string) {
  const [first, index, part, lang] = path.split('.');
  if (first === 'slug') return 'Public URL slug';
  if (first === 'schedule') return 'Publish at';
  if (first === 'title' || first === 'intro')
    return language[index as 'en' | 'es'] + (first === 'title' ? ' title' : ' introduction');
  if (first === 'panels' && index !== undefined) {
    const panel = 'Panel ' + (Number(index) + 1);
    if (part === 'piece') return panel + ' piece';
    if (part === 'image') return panel + ' photograph path';
    if (part === 'alt' || part === 'caption')
      return (
        panel +
        ' ' +
        language[lang as 'en' | 'es'] +
        (part === 'alt' ? ' image description' : ' caption')
      );
    return panel;
  }
  return 'Pieces';
}

export function LookbookList() {
  const query = useWork<BookListing[]>(listPath);
  return (
    <>
      <ContentHeader
        title="Lookbooks"
        actions={
          <Link className="btn" to={bookUrl('new')}>
            New lookbook
          </Link>
        }
      />
      <WorkState label="lookbooks" query={query}>
        {(rows) => (
          <RecordTable
            caption="Lookbook editions"
            rows={rows}
            rowKey={(r) => r.slug}
            searchText={(r) => [r.title.en, r.title.es, r.state, r.slug].join(' ')}
            empty="No lookbooks yet. Start the first edition."
            columns={[
              {
                label: 'Lookbook',
                value: (r) => r.title.en,
                content: (r) => (
                  <Link className="link-under" to={bookUrl(r.slug)}>
                    {r.title.en}
                  </Link>
                ),
              },
              { label: 'Spanish title', value: (r) => r.title.es },
              {
                label: 'State',
                value: (r) => sentence(r.state),
                content: (r) => <StatusPill status={r.state} />,
              },
              { label: 'Pieces', value: (r) => r.pieces, num: true },
              {
                label: 'Edition date',
                value: (r) => r.when,
                content: (r) => <OfficeDate at={r.when} />,
              },
            ]}
          />
        )}
      </WorkState>
    </>
  );
}
type Mode = 'draft' | 'schedule' | 'publish';
export function LookbookStudio() {
  const { slug = 'new' } = useParams();
  const query = useWork<BookSheet>(listPath + '/' + encodeURIComponent(slug), slug !== 'new');
  const latest = slug === 'new' ? undefined : query.data?.editions[0];
  return (
    <>
      <PageHeader
        title={slug === 'new' ? 'New lookbook' : (latest?.value.record.title.en ?? 'Lookbook')}
        parent={{ to: routes.paths.lookbooks, label: 'Lookbooks' }}
        status={
          latest && (
            <EditionStatus
              latest={{ at: latest.at, state: latest.value.state, schedule: latest.value.schedule }}
              published={query.data!.editions.some((e) => e.value.state === 'published')}
            />
          )
        }
      />
      {slug === 'new' ? (
        <BookEditor key={slug} slug={slug} sheet={{ editions: [] }} />
      ) : (
        <WorkState label="lookbook history" query={query}>
          {(sheet) =>
            sheet.editions.length ? (
              <BookEditor key={slug} slug={slug} sheet={sheet} />
            ) : (
              <p>
                This lookbook has no editions. <Link to={bookUrl('new')}>Start a lookbook</Link>
              </p>
            )
          }
        </WorkState>
      )}
    </>
  );
}
function BookPreview({
  record,
  pieces,
  onClose,
}: {
  record: Lookbook;
  pieces: BookChoice[];
  onClose(): void;
}) {
  const [lang, setLang] = useState<'en' | 'es'>('en');
  return (
    <Dialog open heading="Preview" closeLabel="Close the preview" onClose={onClose}>
      <article className="content-preview" aria-label="Lookbook preview">
        <Select
          label="Preview language"
          value={lang}
          onChange={(e) => setLang(e.target.value as 'en' | 'es')}
        >
          <option value="en">English</option>
          <option value="es">Spanish</option>
        </Select>
        <h3>{record.title[lang]}</h3>
        <p>{record.intro[lang]}</p>
        <ol className="content-preview-panels">
          {record.panels.map((panel, i) => (
            <li key={i}>
              {panel.image && <img src={officeImage(panel.image)} alt={panel.alt[lang]} />}
              <p className="small muted">
                {pieces.find((piece) => piece.slug === panel.piece)?.name}
              </p>
              <p>{panel.caption[lang]}</p>
            </li>
          ))}
        </ol>
      </article>
    </Dialog>
  );
}
function BookEditor({ slug, sheet }: { slug: string; sheet: BookSheet }) {
  const latest = sheet.editions[0];
  const [record, setRecord] = useState<Lookbook>(() => latest?.value.record ?? newBook());
  const [saved, setSaved] = useState(() => JSON.stringify(record));
  const [date, setDate] = useState(() => scheduleField(latest?.value.schedule));
  const [fields, setFields] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState('');
  const [confirm, setConfirm] = useState<number>();
  const [preview, setPreview] = useState(false);
  const choices = useWork<BookChoice[]>('work/lookbook-pieces');
  const action = useWorkAction();
  const optimistic = useOptimisticWork<BookSheet>(listPath + '/' + encodeURIComponent(slug));
  const navigate = useNavigate();
  const { search } = useLocation();
  useUnsavedGuard(JSON.stringify(record) !== saved);
  const previous = sheet.editions.find((e) => String(e.version) === selected);
  const field = (path: string) =>
    fields[path] ?? action.fields[path] ?? action.fields['record.' + path];
  const problems = { ...action.fields, ...fields };
  const ready = !action.pending && Boolean(choices.data?.length);
  function updatePanel(index: number, edit: Partial<Lookbook['panels'][number]>) {
    setRecord((r) => ({
      ...r,
      panels: r.panels.map((p, i) => (i === index ? { ...p, ...edit } : p)),
    }));
  }
  function move(index: number, by: number) {
    setRecord((r) => {
      const panels = [...r.panels];
      [panels[index], panels[index + by]] = [panels[index + by], panels[index]];
      return { ...r, panels };
    });
  }
  function validate(mode: Mode = date ? 'schedule' : 'publish') {
    const input = {
      record,
      version: latest?.version ?? 0,
      action: mode,
      schedule: mode === 'schedule' ? (shopTime(date)?.toISOString() ?? null) : null,
    };
    const parsed = bookChange.safeParse(input);
    const errors: Record<string, string> = parsed.success
      ? {}
      : Object.fromEntries(
          parsed.error.issues.map((i) => [
            i.path.filter((k) => k !== 'record').join('.'),
            i.message,
          ]),
        );
    if (record.slug === 'new') errors.slug = 'Choose a different public URL.';
    if (mode === 'schedule' && !input.schedule)
      errors.schedule = 'Choose a publication date and time.';
    setFields(errors);
    return !Object.keys(errors).length && parsed.success ? parsed.data : undefined;
  }
  function save(mode: Mode) {
    const data = validate(mode);
    if (!data) return;
    const state: BookEdition['state'] =
      mode === 'publish' ? 'published' : mode === 'schedule' ? 'scheduled' : 'draft';
    const value = { record: data.record, state, schedule: data.schedule };
    const path = listPath + '/' + encodeURIComponent(data.record.slug);
    const sent = JSON.stringify(record);
    void action.submit(
      () => officeRequest(path, 'POST', data),
      mode === 'publish'
        ? 'Lookbook published.'
        : mode === 'schedule'
          ? 'Publication scheduled for ' + officeDate(data.schedule!, true) + '.'
          : 'Draft saved.',
      () => {
        setSaved(sent);
        if (mode !== 'schedule') setDate('');
        if (slug === 'new') void navigate(bookUrl(data.record.slug) + '?created=1');
      },
      slug === 'new'
        ? undefined
        : optimistic((before) => ({
            ...before,
            editions: [
              { version: data.version + 1, at: '', actor: '', action: mode, value },
              ...before.editions,
            ],
          })),
    );
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    save(date ? 'schedule' : 'publish');
  }
  return (
    <>
      <form className="office-record-editor content-book" noValidate onSubmit={submit}>
        {new URLSearchParams(search).has('created') && (
          <p className="content-created" role="status">
            Lookbook created.
          </p>
        )}
        {Object.keys(problems).length > 0 && (
          <div className="office-form-summary" role="alert">
            <p>Check the marked fields and try again.</p>
            <ul>
              {Object.entries(problems).map(([k, v]) => (
                <li key={k}>
                  {fieldLabel(k.replace(/^record\./, ''))}: {v}
                </li>
              ))}
            </ul>
          </div>
        )}
        <fieldset className="office-record-fields">
          <fieldset className="office-record-grid">
            <legend>Edition</legend>
            <Input
              label="Public URL slug"
              value={record.slug}
              disabled={slug !== 'new'}
              error={field('slug')}
              onChange={(e) => setRecord({ ...record, slug: e.target.value })}
            />
          </fieldset>
          <div className="office-record-grid">
            {(['en', 'es'] as const).map((lang) => (
              <fieldset className="office-record-group" key={lang}>
                <legend>{language[lang]} copy</legend>
                <Input
                  label={language[lang] + ' title'}
                  value={record.title[lang]}
                  error={field('title.' + lang)}
                  onChange={(e) =>
                    setRecord({ ...record, title: { ...record.title, [lang]: e.target.value } })
                  }
                />
                <Textarea
                  label={language[lang] + ' introduction'}
                  value={record.intro[lang]}
                  error={field('intro.' + lang)}
                  onChange={(e) =>
                    setRecord({ ...record, intro: { ...record.intro, [lang]: e.target.value } })
                  }
                />
              </fieldset>
            ))}
          </div>
          <h2 className="content-section-title">Piece sequence</h2>
          <WorkState query={choices} label="catalog pieces">
            {(pieces) => (
              <>
                {!pieces.length && (
                  <p>
                    No catalog pieces yet. <Link to={routes.paths.products}>Open catalog</Link>
                  </p>
                )}
                {record.panels.map((panel, i) => (
                  <fieldset className="content-panel" key={i}>
                    <legend>Panel {i + 1}</legend>
                    <div className="office-record-grid">
                      <Select
                        label={'Piece ' + (i + 1)}
                        value={panel.piece}
                        error={field('panels.' + i + '.piece') ?? field('panels')}
                        onChange={(e) => {
                          const piece = pieces.find((p) => p.slug === e.target.value);
                          if (piece) updatePanel(i, { piece: piece.slug, image: piece.image });
                        }}
                      >
                        <option value="">Choose a piece</option>
                        {pieces.map((p) => (
                          <option key={p.slug} value={p.slug}>
                            {p.name}
                          </option>
                        ))}
                      </Select>
                      <div className="content-image-path">
                        <Input
                          label="Photograph path"
                          value={panel.image}
                          error={field('panels.' + i + '.image')}
                          onChange={(e) => updatePanel(i, { image: e.target.value })}
                        />
                        <MediaPicker onChoose={(path) => updatePanel(i, { image: path })} />
                      </div>
                    </div>
                    <div className="office-record-grid">
                      {(['en', 'es'] as const).map((lang) => (
                        <div className="office-record-group" key={lang}>
                          <Input
                            label={language[lang] + ' image description'}
                            value={panel.alt[lang]}
                            error={field('panels.' + i + '.alt.' + lang)}
                            onChange={(e) =>
                              updatePanel(i, { alt: { ...panel.alt, [lang]: e.target.value } })
                            }
                          />
                          <Textarea
                            label={language[lang] + ' caption'}
                            value={panel.caption[lang]}
                            error={field('panels.' + i + '.caption.' + lang)}
                            onChange={(e) =>
                              updatePanel(i, {
                                caption: { ...panel.caption, [lang]: e.target.value },
                              })
                            }
                          />
                        </div>
                      ))}
                    </div>
                    <div className="content-panel-tools">
                      <Button variant="outline" disabled={i === 0} onClick={() => move(i, -1)}>
                        Move earlier
                      </Button>
                      <Button
                        variant="outline"
                        disabled={i === record.panels.length - 1}
                        onClick={() => move(i, 1)}
                      >
                        Move later
                      </Button>
                      {confirm === i ? (
                        <div
                          className="content-confirm"
                          role="group"
                          aria-label="Confirm panel removal"
                        >
                          <p>Remove this piece from the draft?</p>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setRecord({
                                ...record,
                                panels: record.panels.filter((_, j) => j !== i),
                              });
                              setConfirm(undefined);
                            }}
                          >
                            Confirm removal
                          </Button>
                          <button
                            type="button"
                            className="content-quiet"
                            onClick={() => setConfirm(undefined)}
                          >
                            Keep panel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="content-quiet"
                          onClick={() => setConfirm(i)}
                        >
                          Remove panel
                        </button>
                      )}
                    </div>
                  </fieldset>
                ))}
                <div>
                  <Button
                    variant="outline"
                    disabled={record.panels.length >= 24}
                    onClick={() => setRecord({ ...record, panels: [...record.panels, newPanel()] })}
                  >
                    Add a piece
                  </Button>
                </div>
              </>
            )}
          </WorkState>
          <div className="office-record-actions">
            <div className="content-actions">
              <Input
                label="Publish at (New York time)"
                type="datetime-local"
                value={date}
                error={field('schedule')}
                onChange={(e) => setDate(e.target.value)}
              />
              <Button type="submit" disabled={!ready}>
                {date ? 'Schedule' : 'Publish'}
              </Button>
              <Button variant="outline" disabled={!ready} onClick={() => save('draft')}>
                Save draft
              </Button>
              <Button
                variant="outline"
                disabled={!choices.data}
                onClick={() => {
                  if (validate('draft')) setPreview(true);
                }}
              >
                Preview
              </Button>
              {action.feedback}
            </div>
          </div>
        </fieldset>
      </form>
      {preview && (
        <BookPreview
          record={record}
          pieces={choices.data ?? []}
          onClose={() => setPreview(false)}
        />
      )}
      <section className="panel content-versions" aria-label="Version history">
        <h2>Version history</h2>
        {sheet.editions.length ? (
          <>
            <Select
              label="Inspect an edition"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              <option value="">Choose an edition</option>
              {sheet.editions.map((e) => (
                <option value={e.version} key={e.version}>
                  {e.version} · {sentence(e.value.state)} ·{' '}
                  {e.at ? officeDate(e.at, true) + ' · ' : ''}
                  {e.actor}
                </option>
              ))}
            </Select>
            {previous && (
              <>
                <Diff before={record} after={previous.value.record} />
                <div className="content-actions">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setRecord(previous.value.record);
                      setFields({});
                    }}
                  >
                    Load edition into draft
                  </Button>
                </div>
              </>
            )}
          </>
        ) : (
          <p>Save a draft to record its first version.</p>
        )}
      </section>
    </>
  );
}
