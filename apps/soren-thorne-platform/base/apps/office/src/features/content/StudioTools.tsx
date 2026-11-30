import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button, Dialog, Input, Select } from '@st/ui';
import { apiPath } from '@st/shared/browser-clock';
import { SHOP_ZONE, shopTime } from '@st/shared/time';
import { officeEvent, officePost, type OfficeRecord } from '@st/shared/contracts/office-catalog';
import type {
  ContentStatus,
  StudioEdition,
  StudioRecord,
} from '@st/shared/contracts/office-studio';
import type { WorkVersion } from '@st/shared/contracts/office-operations';
import { Diff } from '../work/SystemPage.tsx';
import { sentence } from '../../labels.ts';
import { officeDate } from '../reports/operations-ui.tsx';
import { RecordError } from '../catalog/records.tsx';
import { officeImage } from '../catalog/ProductEditor.tsx';
import { useWork, WorkState, useWorkAction, officeRequest } from '../work/OfficeWork.tsx';
import './content.css';

export type StudioSheet = {
  editions: WorkVersion<StudioEdition>[];
  images: { path: string; alt: string }[];
  published: OfficeRecord<StudioRecord> | null;
};
type Kind = 'journal' | 'event';
type Save = { isPending: boolean; isSuccess: boolean; error: Error | null; reset(): void };

const studioPath = (type: Kind, id: string) => 'work/studio/' + type + '/' + encodeURIComponent(id);
const wallClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: SHOP_ZONE,
  dateStyle: 'short',
  timeStyle: 'short',
  hourCycle: 'h23',
});
/** A stored publication time as the value of a New York `datetime-local` field. */
export function scheduleField(at: string | null | undefined) {
  return at ? wallClock.format(new Date(at)).replace(' ', 'T') : '';
}

/** The copy an editor opens on: a newer draft or scheduled edition, else the published record. */
export function workingCopy<T>(sheet: StudioSheet, published: T): T {
  const latest = sheet.editions[0];
  return latest && latest.value.state !== 'published' ? (latest.value.record as T) : published;
}

export function StatusPill({ status }: { status: ContentStatus }) {
  return (
    <span className="status-pill" data-tone={status === 'published' ? undefined : 'note'}>
      {sentence(status)}
    </span>
  );
}

type Latest = { at: string; state: ContentStatus; schedule: string | null };

/** The header status: the pill, and when a draft or a scheduled edition is waiting. */
export function EditionStatus({ latest, published }: { latest?: Latest; published: boolean }) {
  const status: ContentStatus =
    latest?.state === 'scheduled' ? 'scheduled' : published ? 'published' : 'draft';
  const detail =
    latest?.state === 'scheduled' && latest.schedule
      ? 'Publishes ' + officeDate(latest.schedule, true)
      : latest?.state === 'draft' && latest.at
        ? (published ? 'Newer draft saved ' : 'Saved ') + officeDate(latest.at, true)
        : '';
  return (
    <span className="content-status">
      <StatusPill status={status} />
      {detail && <span>{detail}</span>}
    </span>
  );
}

export function StudioStatus({ sheet }: { sheet?: StudioSheet }) {
  if (!sheet) return null;
  const latest = sheet.editions[0];
  return (
    <EditionStatus
      latest={
        latest && { at: latest.at, state: latest.value.state, schedule: latest.value.schedule }
      }
      published={Boolean(sheet.published)}
    />
  );
}

function fieldsOf(record: StudioRecord, type: Kind) {
  const checked = (type === 'journal' ? officePost : officeEvent).safeParse(record);
  return checked.success
    ? null
    : Object.fromEntries(
        checked.error.issues.map((issue) => [issue.path.join('.'), issue.message]),
      );
}

/**
 * Save draft, preview and schedule for a post or event editor. Errors are `RecordError`s, so the
 * editor shows them in its summary and beside each field, like a failed publication.
 */
export function useStudio(type: Kind, id: string | undefined, revision: number) {
  const path = studioPath(type, id ?? '');
  const sheet = useWork<StudioSheet>(path, id !== undefined);
  const cache = useQueryClient();
  const [pending, setPending] = useState(false),
    [error, setError] = useState<RecordError | null>(null),
    [notice, setNotice] = useState(''),
    [schedule, setSchedule] = useState(''),
    [preview, setPreview] = useState<StudioRecord | null>(null);
  const form = useRef<HTMLFormElement | null>(null);
  const latest = sheet.data?.editions[0];
  const pendingAt = latest?.value.state === 'scheduled' ? latest.value.schedule : null;
  useEffect(() => setSchedule(scheduleField(pendingAt)), [latest?.version, pendingAt]);
  function reset() {
    setError(null);
    setNotice('');
  }
  function valid(record: StudioRecord) {
    const fields = fieldsOf(record, type);
    if (fields) {
      setNotice('');
      setError(new RecordError('Check the marked fields and try again.', 422, fields));
    }
    return !fields;
  }
  async function run(op: 'draft' | 'schedule', record: StudioRecord, message: string) {
    if (!sheet.data || !valid(record)) return false;
    const at = op === 'schedule' ? shopTime(schedule)?.toISOString() : undefined;
    setPending(true);
    reset();
    try {
      const response = await fetch(apiPath('/api/office/' + path + '/' + op), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          version: sheet.data.editions[0]?.version ?? 0,
          publishedVersion: revision,
          record,
          schedule: at,
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok)
        throw new RecordError(
          result?.error?.message ?? 'The change could not be saved.',
          response.status,
          result?.error?.fields,
        );
      await cache.invalidateQueries({ queryKey: ['office'] });
      setNotice(at ? message + ' ' + officeDate(at, true) + '.' : message);
      return true;
    } catch (e) {
      setError(e instanceof RecordError ? e : new RecordError('The change could not be saved.', 0));
      return false;
    } finally {
      setPending(false);
    }
  }
  const read = (collect: (data: FormData) => StudioRecord) =>
    form.current ? collect(new FormData(form.current)) : null;
  return {
    sheet,
    form,
    schedule,
    setSchedule,
    notice,
    preview,
    closePreview: () => setPreview(null),
    reset,
    /** The editor's save state with the studio's own actions folded in. */
    merge(save: Save): Save {
      return {
        isPending: save.isPending || pending,
        isSuccess: save.isSuccess,
        error: error ?? save.error,
        reset() {
          save.reset();
          reset();
        },
      };
    },
    async saveDraft(collect: (data: FormData) => StudioRecord, done: () => void) {
      const record = read(collect);
      if (record && (await run('draft', record, 'Draft saved.'))) done();
    },
    async scheduleRecord(record: StudioRecord) {
      await run('schedule', record, 'Scheduled for');
    },
    openPreview(collect: (data: FormData) => StudioRecord) {
      const record = read(collect);
      if (record && valid(record)) {
        reset();
        setPreview(record);
      }
    },
    validate: valid,
  };
}
export type Studio = ReturnType<typeof useStudio>;

/** The one row of publication controls under an editor's fields. */
export function StudioActions({
  studio,
  conflict,
  settle,
  collect,
  publishing,
  error,
  draftOnly = false,
}: {
  studio: Pick<
    Studio,
    'form' | 'schedule' | 'setSchedule' | 'notice' | 'saveDraft' | 'openPreview'
  >;
  conflict: boolean;
  settle(): void;
  collect(data: FormData): StudioRecord;
  publishing: boolean;
  error?: string;
  draftOnly?: boolean;
}) {
  return (
    <div
      className="content-actions"
      ref={(element) => {
        studio.form.current = element?.closest('form') ?? null;
      }}
    >
      {draftOnly ? (
        <Button type="submit" disabled={conflict}>
          Save draft
        </Button>
      ) : (
        <>
          <Input
            type="datetime-local"
            name="schedule"
            label="Publish at (New York time)"
            value={studio.schedule}
            error={error}
            onChange={(event) => studio.setSchedule(event.target.value)}
          />
          <Button type="submit" disabled={conflict}>
            {publishing ? 'Publishing…' : studio.schedule ? 'Schedule' : 'Publish'}
          </Button>
          <Button variant="outline" onClick={() => void studio.saveDraft(collect, settle)}>
            Save draft
          </Button>
        </>
      )}
      <Button variant="outline" onClick={() => studio.openPreview(collect)}>
        Preview
      </Button>
      {studio.notice && <p role="status">{studio.notice}</p>}
    </div>
  );
}

/** The edition as readers would see it, in either language. */
export function StudioPreview({ record, onClose }: { record: StudioRecord; onClose(): void }) {
  const [lang, setLang] = useState<'en' | 'es'>('en');
  const es = lang === 'es';
  return (
    <Dialog open heading="Preview" closeLabel="Close the preview" onClose={onClose}>
      <article className="content-preview" aria-label="Draft preview">
        <Select
          label="Preview language"
          value={lang}
          onChange={(e) => setLang(e.target.value as 'en' | 'es')}
        >
          <option value="en">English</option>
          <option value="es">Spanish</option>
        </Select>
        <h3>{es ? record.spanish.title : record.title}</h3>
        {'image' in record ? (
          <>
            <p className="small muted">
              {officeDate(record.date)} · {record.author}
            </p>
            <img
              src={officeImage(record.image)}
              alt={es ? record.spanish.alt : record.alt}
              width={240}
            />
            <p>{es ? record.spanish.summary : record.summary}</p>
            {(es ? (record.spanish.body ?? record.body) : record.body).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </>
        ) : (
          <>
            <p className="small muted">
              {officeDate(record.date)}
              {record.time && ' · ' + (es ? record.spanish.time || record.time : record.time)}
            </p>
            <p>{es ? record.spanish.note : record.note}</p>
          </>
        )}
      </article>
    </Dialog>
  );
}

/** Every saved edition, compared with the published copy, and restored as a new draft. */
export function StudioVersions({
  type,
  id,
  revision,
  onRestored,
}: {
  type: Kind;
  id: string;
  revision: number;
  onRestored(): void;
}) {
  const path = studioPath(type, id);
  const query = useWork<StudioSheet>(path);
  const action = useWorkAction();
  const [choice, setChoice] = useState<number | null>(null);
  return (
    <section className="panel content-versions" aria-label="Versions">
      <h2>Versions</h2>
      <WorkState query={query} label="versions">
        {(sheet) => {
          const selected = sheet.editions.find((r) => r.version === choice);
          return sheet.editions.length ? (
            <>
              <Select
                label="Compare version with published copy"
                value={choice ?? ''}
                onChange={(e) => setChoice(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">Choose a version</option>
                {sheet.editions.map((r) => (
                  <option key={r.version} value={r.version}>
                    {r.version} · {sentence(r.action)} · {officeDate(r.at, true)} · {r.actor}
                  </option>
                ))}
              </Select>
              {selected && (
                <>
                  <Diff before={sheet.published?.record ?? {}} after={selected.value.record} />
                  <div className="content-actions">
                    <Button
                      variant="outline"
                      disabled={action.pending}
                      onClick={() =>
                        void action.submit(
                          () =>
                            officeRequest(path + '/restore', 'POST', {
                              version: sheet.editions[0].version,
                              publishedVersion: revision,
                              record: selected.value.record,
                              source: selected.version,
                            }),
                          'Restored as a new draft.',
                          () => {
                            setChoice(null);
                            onRestored();
                          },
                        )
                      }
                    >
                      Restore as draft
                    </Button>
                    {action.feedback}
                  </div>
                </>
              )}
              {!selected && action.feedback}
            </>
          ) : (
            <p>Each draft you save is kept here as a version.</p>
          );
        }}
      </WorkState>
    </section>
  );
}
