import { useId, useRef, useState, type ReactNode } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, DataTable, Input, Select, Textarea } from '@st/ui';
import { apiPath } from '@st/shared/browser-clock';
import type { OfficeEvent, OfficePost, OfficeRecord } from '@st/shared/contracts/office-catalog';
import type { ListedEvent, ListedPost } from '@st/shared/contracts/office-studio';
import { routes } from '../../routes.ts';
import { OfficeDate, officeToday } from '../reports/operations-ui.tsx';
import { officeImage } from '../catalog/ProductEditor.tsx';
import { MediaPicker } from '../catalog/MediaPicker.tsx';
import { useWorkParams } from '../work/work-params.ts';
import { WorkState } from '../work/OfficeWork.tsx';
import {
  Editor,
  errorsFor,
  PageHeader,
  paragraphs,
  RecordError,
  RecordNav,
  RecordState,
  RecordTable,
  useRecords,
  useSave,
  value,
} from '../catalog/records.tsx';
import {
  StatusPill,
  StudioActions,
  StudioPreview,
  StudioStatus,
  StudioVersions,
  useStudio,
  workingCopy,
  type Studio,
} from './StudioTools.tsx';
import './content.css';

const links = [
  { to: routes.paths.journal, label: 'Journal' },
  { to: routes.paths.events, label: 'Events' },
  { to: routes.paths.lookbooks, label: 'Lookbooks' },
  { to: routes.paths.contentTranslations, label: 'Translations' },
];

export function ContentNav() {
  return <RecordNav label="Content tools" links={links} />;
}

export function ContentHeader({ title, actions }: { title: string; actions?: ReactNode }) {
  return <PageHeader title={title} actions={actions} tabs={<ContentNav />} />;
}

const today = officeToday;

/** Sets a field the way typing would, so the form counts it as an edit. */
function typeInto(field: HTMLInputElement, next: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(field, next);
  field.dispatchEvent(new Event('input', { bubbles: true }));
}

async function createRecord<T>(path: string, record: unknown): Promise<T> {
  const response = await fetch(apiPath('/api/office/' + path), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ record }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new RecordError(
      result.error?.message ?? 'The draft could not be saved.',
      response.status,
      result.error?.fields,
    );
  return result;
}

/** A new post or event: its first save creates the draft, then its editor opens. */
function useCreate<T>(path: string, open: (id: string, record: T) => string) {
  const client = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (record: T) => createRecord<OfficeRecord<T>>(path, record),
    onSuccess: async (created) => {
      await client.invalidateQueries({ queryKey: ['office', path] });
      void navigate(open(created.id, created.record), { state: { created: true } });
    },
  });
}

function Hint({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p className="content-hint" id={id}>
      {children}
    </p>
  );
}

function Created() {
  const { state } = useLocation();
  return state?.created ? (
    <p className="content-created" role="status">
      Draft saved. Publish it when it is ready.
    </p>
  ) : null;
}

export function JournalPage() {
  const query = useRecords<ListedPost[]>('content/journal');
  return (
    <>
      <ContentHeader
        title="Journal"
        actions={
          <Link className="btn" to={routes.url('post', { slug: 'new' })}>
            New post
          </Link>
        }
      />
      <RecordState query={query} label="journal posts">
        {(rows) => (
          <RecordTable
            caption="Journal posts"
            rows={rows}
            rowKey={(row) => row.id}
            searchText={(row) =>
              [
                row.record.title,
                row.record.spanish.title,
                row.record.author,
                row.record.date,
                row.status,
              ].join(' ')
            }
            empty="There are no journal posts yet."
            columns={[
              {
                label: 'Post',
                value: (row) => row.record.title,
                content: (row) => (
                  <Link className="link-under" to={routes.url('post', { slug: row.id })}>
                    {row.record.title}
                  </Link>
                ),
              },
              {
                label: 'Status',
                value: (row) => row.status,
                content: (row) => <StatusPill status={row.status} />,
              },
              {
                label: 'Date',
                value: (row) => row.record.date,
                content: (row) => <OfficeDate at={row.record.date} />,
              },
              { label: 'Author', value: (row) => row.record.author },
              {
                label: 'Spanish',
                value: (row) => (row.record.spanish.body?.length ? 'Done' : 'Missing'),
              },
            ]}
          />
        )}
      </RecordState>
    </>
  );
}

function postFrom(form: FormData, slug: string): OfficePost {
  const spanishBody = paragraphs(form, 'spanish.body');
  return {
    slug,
    date: value(form, 'date'),
    author: value(form, 'author'),
    image: value(form, 'image'),
    title: value(form, 'title'),
    summary: value(form, 'summary'),
    alt: value(form, 'alt'),
    body: paragraphs(form, 'body'),
    spanish: {
      title: value(form, 'spanish.title'),
      summary: value(form, 'spanish.summary'),
      alt: value(form, 'spanish.alt'),
      body: spanishBody.length ? spanishBody : undefined,
    },
  };
}

const blankPost = (): OfficePost => ({
  slug: '',
  date: today(),
  author: '',
  image: '',
  title: '',
  summary: '',
  alt: '',
  body: [],
  spanish: { title: '', summary: '', alt: '' },
});

/** The image path, the library and a preview of the chosen photograph. */
function ImageField({ image, error }: { image: string; error?: string }) {
  const [path, setPath] = useState(image);
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="content-image" ref={box}>
      {path ? (
        <img className="office-editor-preview" src={officeImage(path)} alt="" />
      ) : (
        <span className="office-editor-preview content-image-empty" />
      )}
      <div className="content-image-path">
        <Input
          name="image"
          label="Image"
          defaultValue={image}
          error={error}
          onChange={(event) => setPath(event.target.value.trim())}
        />
        <MediaPicker
          folder="editorial"
          onChoose={(chosen) => {
            const field = box.current?.querySelector<HTMLInputElement>('input[name="image"]');
            if (field) typeInto(field, chosen);
          }}
        />
      </div>
    </div>
  );
}

function PostCopy({
  record,
  spanish = false,
  errors,
}: {
  record: OfficePost;
  spanish?: boolean;
  errors: ReturnType<typeof errorsFor>;
}) {
  const hint = useId();
  const prefix = spanish ? 'spanish.' : '';
  const copy = spanish ? record.spanish : record;
  const language = spanish ? 'Spanish' : 'English';
  return (
    <fieldset className="office-record-group">
      <legend>{language} copy</legend>
      <Input
        name={prefix + 'title'}
        label={language + ' title'}
        defaultValue={copy.title}
        error={errors(prefix + 'title')}
      />
      <Textarea
        name={prefix + 'summary'}
        label={language + ' summary'}
        rows={3}
        defaultValue={copy.summary}
        error={errors(prefix + 'summary')}
      />
      <Textarea
        className="content-short"
        name={prefix + 'alt'}
        label={language + ' image alternative text'}
        rows={2}
        defaultValue={copy.alt}
        error={errors(prefix + 'alt')}
      />
      <div className="content-field">
        <Textarea
          name={prefix + 'body'}
          label={language + ' body'}
          rows={8}
          defaultValue={copy.body?.join('\n\n')}
          error={errors(prefix + 'body')}
          aria-describedby={hint}
        />
        <Hint id={hint}>
          {spanish
            ? 'Leave it empty to show the English body on Spanish pages. Use a blank line between paragraphs.'
            : 'Use a blank line between paragraphs.'}
        </Hint>
      </div>
    </fieldset>
  );
}

function PostFields({
  record,
  errors,
}: {
  record: OfficePost;
  errors: ReturnType<typeof errorsFor>;
}) {
  return (
    <>
      <fieldset className="office-record-grid">
        <legend>Publication</legend>
        <Input
          type="date"
          name="date"
          label="Publication date"
          defaultValue={record.date}
          error={errors('date')}
        />
        <Input name="author" label="Author" defaultValue={record.author} error={errors('author')} />
        <ImageField image={record.image} error={errors('image')} />
      </fieldset>
      <div className="office-record-grid">
        <PostCopy record={record} errors={errors} />
        <PostCopy record={record} errors={errors} spanish />
      </div>
    </>
  );
}

/** Publish, or schedule when a date is set; the studio errors share the editor's summary. */
function publishOrSchedule<T extends OfficePost | OfficeEvent>(
  studio: Studio,
  save: {
    mutate(change: { revision: number; record: T }, options?: { onSuccess?(): void }): void;
  },
  revision: number,
  record: T,
) {
  if (studio.schedule) {
    void studio.scheduleRecord(record);
    return;
  }
  studio.reset();
  save.mutate({ revision, record }, { onSuccess: () => void studio.sheet.refetch() });
}

export function PostPage() {
  const { slug = '' } = useParams();
  return slug === 'new' ? <NewPost /> : <PostEditor key={slug} slug={slug} />;
}

function NewPost() {
  const create = useCreate<OfficePost>('content/journal', (id) => routes.url('post', { slug: id }));
  const studio = useStudio('journal', undefined, 0);
  const errors = errorsFor(create.error);
  const collect = (form: FormData) => postFrom(form, 'new');
  return (
    <>
      <PageHeader title="New post" parent={links[0]} />
      <Editor
        save={create}
        revision={0}
        reload={async () => {}}
        submit={(form) => create.mutate(postFrom(form, ''))}
        actions={({ conflict, settle }) => (
          <StudioActions
            studio={studio}
            conflict={conflict}
            settle={settle}
            collect={collect}
            publishing={false}
            draftOnly
          />
        )}
      >
        <PostFields record={blankPost()} errors={errors} />
      </Editor>
      {studio.preview && <StudioPreview record={studio.preview} onClose={studio.closePreview} />}
    </>
  );
}

function PostEditor({ slug }: { slug: string }) {
  const path = 'content/journal/' + encodeURIComponent(slug);
  const query = useRecords<ListedPost>(path);
  const save = useSave<OfficePost, OfficeRecord<OfficePost>>(path);
  const studio = useStudio('journal', slug, query.data?.revision ?? 0);
  const [loaded, reload] = useState(0);
  const state = studio.merge(save);
  const errors = errorsFor(state.error);
  return (
    <>
      <PageHeader
        title={query.data?.record.title ?? 'Journal post'}
        parent={links[0]}
        status={<StudioStatus sheet={studio.sheet.data} />}
      />
      <Created />
      <RecordState query={query} label="journal post">
        {({ record: published, revision }) => (
          <WorkState query={studio.sheet} label="journal post">
            {(sheet) => {
              const collect = (form: FormData) => postFrom(form, published.slug);
              return (
                <>
                  <Editor
                    key={loaded}
                    save={state}
                    revision={revision}
                    reload={() =>
                      Promise.all([
                        query.refetch({ throwOnError: true }),
                        studio.sheet.refetch({ throwOnError: true }),
                      ])
                    }
                    submit={(form) => publishOrSchedule(studio, save, revision, collect(form))}
                    savedMessage="Published."
                    actions={({ conflict, settle }) => (
                      <StudioActions
                        studio={studio}
                        conflict={conflict}
                        settle={settle}
                        collect={collect}
                        publishing={save.isPending}
                        error={errors('schedule')}
                      />
                    )}
                  >
                    <PostFields record={workingCopy(sheet, published)} errors={errors} />
                  </Editor>
                  <StudioVersions
                    type="journal"
                    id={slug}
                    revision={revision}
                    onRestored={() => reload((n) => n + 1)}
                  />
                </>
              );
            }}
          </WorkState>
        )}
      </RecordState>
      {studio.preview && <StudioPreview record={studio.preview} onClose={studio.closePreview} />}
    </>
  );
}

type ShopChoice = { id: string; name: string };
type EventsList = { rows: ListedEvent[]; shops: ShopChoice[] };
type EventDetail = ListedEvent & { shops: ShopChoice[] };

function locationName(shopId: string | null, shops: ShopChoice[]) {
  return shops.find((shop) => shop.id === shopId)?.name ?? 'All shops';
}

export function EventsPage() {
  const query = useRecords<EventsList>('content/events');
  const { params, update, view, onViewChange } = useWorkParams('shop-events.');
  const past = params.get('when') === 'past';
  return (
    <>
      <ContentHeader
        title="Events"
        actions={
          <Link className="btn" to={routes.url('event', { slug: 'new' })}>
            New event
          </Link>
        }
      />
      <RecordState query={query} label="events">
        {({ rows, shops }) => {
          const day = today();
          const upcoming = rows.filter((row) => row.record.date >= day);
          const earlier = rows.filter((row) => row.record.date < day).reverse();
          return (
            <DataTable
              label="Shop events"
              view={view}
              onViewChange={onViewChange}
              rows={past ? earlier : upcoming}
              getKey={(row) => row.id}
              searchLabel="Filter shop events"
              noMatches="No records match that filter."
              clearLabel="Clear filter"
              searchText={(row) =>
                [row.record.title, row.record.date, locationName(row.record.shopId, shops)].join(
                  ' ',
                )
              }
              empty={past ? 'There are no past events.' : 'There are no upcoming events.'}
              filters={
                <div className="content-when" role="group" aria-label="Show events">
                  <Button
                    variant="outline"
                    aria-pressed={!past}
                    onClick={() => update({ when: '' })}
                  >
                    Upcoming ({upcoming.length})
                  </Button>
                  <Button
                    variant="outline"
                    aria-pressed={past}
                    onClick={() => update({ when: 'past' })}
                  >
                    Past ({earlier.length})
                  </Button>
                </div>
              }
              columns={[
                {
                  key: 'Event',
                  label: 'Event',
                  value: (row) => row.record.title,
                  render: (row) => (
                    <Link
                      className="link-under"
                      to={routes.url('event', { slug: row.record.slug })}
                    >
                      {row.record.title}
                    </Link>
                  ),
                },
                {
                  key: 'Status',
                  label: 'Status',
                  value: (row) => row.status,
                  render: (row) => <StatusPill status={row.status} />,
                },
                {
                  key: 'Date',
                  label: 'Date',
                  value: (row) => row.record.date,
                  render: (row) => <OfficeDate at={row.record.date} />,
                },
                { key: 'Time', label: 'Time', value: (row) => row.record.time || '—' },
                {
                  key: 'Shop',
                  label: 'Shop',
                  value: (row) => locationName(row.record.shopId, shops),
                },
                {
                  key: 'Booked',
                  num: true,
                  label: 'Booked',
                  value: (row) => (row.capacity ? row.booked : -1),
                  render: (row) => (row.capacity ? row.booked + ' / ' + row.capacity : '—'),
                },
                {
                  key: 'Guest list',
                  label: 'Guest list',
                  value: (row) => (row.capacity && row.published ? row.record.slug : ''),
                  render: (row) =>
                    row.capacity && row.published ? (
                      <Link to={routes.url('attendance', { slug: row.record.slug })}>
                        Guest list
                      </Link>
                    ) : (
                      '—'
                    ),
                },
              ]}
            />
          );
        }}
      </RecordState>
    </>
  );
}

function eventFrom(form: FormData, slug: string): OfficeEvent {
  return {
    slug,
    date: value(form, 'date'),
    shopId: value(form, 'shopId') || null,
    title: value(form, 'title'),
    note: value(form, 'note'),
    time: value(form, 'time'),
    spanish: {
      title: value(form, 'spanish.title'),
      note: value(form, 'spanish.note'),
      time: value(form, 'spanish.time') || undefined,
    },
  };
}

const blankEvent = (): OfficeEvent => ({
  slug: '',
  date: today(),
  shopId: null,
  title: '',
  note: '',
  time: '',
  spanish: { title: '', note: '' },
});

function EventFields({
  record,
  shops,
  errors,
}: {
  record: OfficeEvent;
  shops: ShopChoice[];
  errors: ReturnType<typeof errorsFor>;
}) {
  const hint = useId();
  return (
    <>
      <fieldset className="office-record-grid">
        <legend>Schedule</legend>
        <Input
          type="date"
          name="date"
          label="Event date"
          defaultValue={record.date}
          error={errors('date')}
        />
        <Select
          name="shopId"
          label="Shop"
          defaultValue={record.shopId ?? ''}
          error={errors('shopId')}
        >
          <option value="">All shops</option>
          {shops.map((shop) => (
            <option key={shop.id} value={shop.id}>
              {shop.name}
            </option>
          ))}
        </Select>
        <Input name="time" label="English time" defaultValue={record.time} error={errors('time')} />
        <div className="content-field">
          <Input
            name="spanish.time"
            label="Spanish time, if custom"
            defaultValue={record.spanish.time}
            error={errors('spanish.time')}
            aria-describedby={hint}
          />
          <Hint id={hint}>
            Times such as 7pm and from 4pm are translated automatically. Add Spanish text for custom
            schedules.
          </Hint>
        </div>
      </fieldset>
      <div className="office-record-grid">
        <fieldset className="office-record-group">
          <legend>English copy</legend>
          <Input
            name="title"
            label="English event title"
            defaultValue={record.title}
            error={errors('title')}
          />
          <Textarea
            name="note"
            label="English event note"
            rows={5}
            defaultValue={record.note}
            error={errors('note')}
          />
        </fieldset>
        <fieldset className="office-record-group">
          <legend>Spanish copy</legend>
          <Input
            name="spanish.title"
            label="Spanish event title"
            defaultValue={record.spanish.title}
            error={errors('spanish.title')}
          />
          <Textarea
            name="spanish.note"
            label="Spanish event note"
            rows={5}
            defaultValue={record.spanish.note}
            error={errors('spanish.note')}
          />
        </fieldset>
      </div>
    </>
  );
}

export function EventPage() {
  const { slug = '' } = useParams();
  return slug === 'new' ? <NewEvent /> : <EventEditor key={slug} slug={slug} />;
}

function NewEvent() {
  const shops = useRecords<EventsList>('content/events');
  const create = useCreate<OfficeEvent>('content/events', (_, record) =>
    routes.url('event', { slug: record.slug }),
  );
  const studio = useStudio('event', undefined, 0);
  const errors = errorsFor(create.error);
  const collect = (form: FormData) => eventFrom(form, 'new');
  return (
    <>
      <PageHeader title="New event" parent={links[1]} />
      <RecordState query={shops} label="shops">
        {(list) => (
          <Editor
            save={create}
            revision={0}
            reload={async () => {}}
            submit={(form) => create.mutate(eventFrom(form, ''))}
            actions={({ conflict, settle }) => (
              <StudioActions
                studio={studio}
                conflict={conflict}
                settle={settle}
                collect={collect}
                publishing={false}
                draftOnly
              />
            )}
          >
            <EventFields record={blankEvent()} shops={list.shops} errors={errors} />
          </Editor>
        )}
      </RecordState>
      {studio.preview && <StudioPreview record={studio.preview} onClose={studio.closePreview} />}
    </>
  );
}

function EventEditor({ slug }: { slug: string }) {
  const path = 'content/events/' + encodeURIComponent(slug);
  const query = useRecords<EventDetail>(path);
  const save = useSave<OfficeEvent, EventDetail>(path);
  const studio = useStudio('event', query.data?.id, query.data?.revision ?? 0);
  const { search } = useLocation();
  const [loaded, reload] = useState(0);
  const state = studio.merge(save);
  const errors = errorsFor(state.error);
  if (query.data && query.data.record.slug !== slug)
    return <Navigate replace to={routes.url('event', { slug: query.data.record.slug }) + search} />;
  const live = studio.sheet.data?.published?.record as OfficeEvent | undefined;
  return (
    <>
      <PageHeader
        title={query.data?.record.title ?? 'Event'}
        parent={links[1]}
        status={<StudioStatus sheet={studio.sheet.data} />}
        actions={
          live?.shopId ? (
            <Link className="btn-outline" to={routes.url('attendance', { slug })}>
              Guest list
            </Link>
          ) : undefined
        }
      />
      <Created />
      <RecordState query={query} label="event">
        {({ id, record: published, revision, shops }) => (
          <WorkState query={studio.sheet} label="event">
            {(sheet) => {
              const collect = (form: FormData) => eventFrom(form, published.slug);
              return (
                <>
                  <Editor
                    key={loaded}
                    save={state}
                    revision={revision}
                    reload={() =>
                      Promise.all([
                        query.refetch({ throwOnError: true }),
                        studio.sheet.refetch({ throwOnError: true }),
                      ])
                    }
                    submit={(form) => publishOrSchedule(studio, save, revision, collect(form))}
                    savedMessage="Published."
                    actions={({ conflict, settle }) => (
                      <StudioActions
                        studio={studio}
                        conflict={conflict}
                        settle={settle}
                        collect={collect}
                        publishing={save.isPending}
                        error={errors('schedule')}
                      />
                    )}
                  >
                    <EventFields
                      record={workingCopy(sheet, published)}
                      shops={shops}
                      errors={errors}
                    />
                  </Editor>
                  <StudioVersions
                    type="event"
                    id={id}
                    revision={revision}
                    onRestored={() => reload((n) => n + 1)}
                  />
                </>
              );
            }}
          </WorkState>
        )}
      </RecordState>
      {studio.preview && <StudioPreview record={studio.preview} onClose={studio.closePreview} />}
    </>
  );
}
