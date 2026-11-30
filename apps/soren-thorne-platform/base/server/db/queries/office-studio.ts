import { and, eq } from 'drizzle-orm';
import {
  officeEvent,
  officePost,
  type OfficeEvent,
  type OfficePost,
} from '@st/shared/contracts/office-catalog';
import {
  studioChange,
  studioParams,
  type ContentStatus,
  type ListedEvent,
  type ListedPost,
  type StudioEdition,
} from '@st/shared/contracts/office-studio';
import { enqueueJob } from '../../jobs/queue.ts';
import type { Database } from '../index.ts';
import { events, officeRecords } from '../schema.ts';
import { ApiError } from '../../lib/errors.ts';
import { versions, appendEdition, currentRecords } from './office-versions.ts';
import {
  listEvents,
  listPosts,
  listRevised,
  readEvent,
  missingImages,
} from '../../office/catalog-records.ts';
import { seatsBySlug } from './office-events.ts';
import type { Store, Transaction } from './audit.ts';
import shops from '../../../shop-system/seed/shops.json';
type Category = 'event' | 'journal';
const domain = (type: Category) => type + '-studio';
const everTime = new Date('9999-12-31T00:00:00Z');
export const simpleTime =
  /^(?:from )?(?:\d{1,2}(?::\d{2})?(?:am|pm)?[–-])?\d{1,2}(?::\d{2})?(?:am|pm)$/i;
const journalPosts = (db: Store) => listRevised(db, 'journal', listPosts(), (r) => r.slug);
function status(published: boolean, latest?: StudioEdition): ContentStatus {
  if (latest?.state === 'scheduled') return 'scheduled';
  return published ? 'published' : 'draft';
}
/** Published posts, then posts that exist only as drafts, newest first. */
export async function journalListing(db: Store, at: Date): Promise<ListedPost[]> {
  const [posts, latest] = await Promise.all([
    journalPosts(db),
    currentRecords<StudioEdition>(db, domain('journal'), at),
  ]);
  const editions = new Map(latest.map((row) => [row.id, row.value]));
  const rows: ListedPost[] = posts.map((row) => ({
    ...row,
    status: status(true, editions.get(row.id)),
    published: true,
  }));
  for (const row of latest)
    if (!posts.some((post) => post.id === row.id))
      rows.push({
        id: row.id,
        revision: 0,
        record: officePost.parse(row.value.record),
        status: status(false, row.value),
        published: false,
      });
  return rows.sort((first, second) => second.record.date.localeCompare(first.record.date));
}
/** The calendar with drafts, each with its confirmed guests and room capacity. */
export async function eventListing(db: Store, at: Date): Promise<ListedEvent[]> {
  const [published, latest, seats] = await Promise.all([
    listEvents(db),
    currentRecords<StudioEdition>(db, domain('event'), at),
    seatsBySlug(db, at),
  ]);
  const editions = new Map(latest.map((row) => [row.id, row.value]));
  const rows = published.map((row) => ({
    ...row,
    status: status(true, editions.get(row.id)),
    published: true,
  }));
  for (const row of latest)
    if (!published.some((event) => event.id === row.id))
      rows.push({
        id: row.id,
        revision: 0,
        record: officeEvent.parse(row.value.record),
        status: status(false, row.value),
        published: false,
      });
  return rows
    .map((row) => ({ ...row, ...seats(row.record.slug, row.record.shopId) }))
    .sort((first, second) => first.record.date.localeCompare(second.record.date));
}
/** Public URLs already used by a published or drafted record, at any time. */
export async function takenSlugs(db: Store, type: Category) {
  const drafts = await currentRecords<StudioEdition>(db, domain(type), everTime);
  const published =
    type === 'event'
      ? (await listEvents(db)).map((row) => row.record.slug)
      : (await journalPosts(db)).map((row) => row.id);
  return [...published, ...drafts.map((row) => row.value.record.slug)];
}
/** The id a new event takes: one past every published and drafted event. */
export async function nextEventId(db: Store) {
  const [rows, drafts] = await Promise.all([
    db.select({ position: events.position }).from(events),
    currentRecords(db, domain('event'), everTime),
  ]);
  const ids = [...rows.map((row) => row.position), ...drafts.map((row) => Number(row.id))];
  return String(Math.max(-1, ...ids.filter(Number.isInteger)) + 1);
}
/** Starts a post or event as a draft; nothing reaches the site until it is published. */
export async function createDraft(
  db: Database,
  type: Category,
  id: string,
  record: OfficePost | OfficeEvent,
  actor: string,
  at: Date,
) {
  const value: StudioEdition = { record, state: 'draft', schedule: null, publishedVersion: 0 };
  return db.transaction((tx) => appendEdition(tx, domain(type), id, 0, value, 'draft', actor, at));
}
export async function studioHistory(db: Store, where: unknown, at: Date) {
  const { type, id } = studioParams.parse(where);
  const [published, editions] = await Promise.all([
    type === 'event'
      ? readEvent(db, id)
      : journalPosts(db).then((rows) => rows.find((r) => r.id === id)),
    versions<StudioEdition>(db, domain(type), id, at),
  ]);
  if (!published && !editions.length) throw new ApiError(404, 'CONTENT', 'Record not found.');
  const images = listPosts().map((p) => ({ path: p.image, alt: p.alt }));
  return { editions, published: published ?? null, images };
}
async function writePublic(tx: Transaction, type: Category, id: string, edition: StudioEdition) {
  const t = officeRecords;
  const next = {
    revision: edition.publishedVersion + 1,
    record: type === 'journal' ? edition.record : {},
  };
  const updated =
    edition.publishedVersion === 0
      ? await tx
          .insert(t)
          .values({ kind: type, id, ...next })
          .onConflictDoNothing()
          .returning()
      : await tx
          .update(t)
          .set(next)
          .where(and(eq(t.kind, type), eq(t.id, id), eq(t.revision, edition.publishedVersion)))
          .returning();
  if (!updated.length)
    throw new ApiError(
      409,
      'PUBLISHED_CHANGED',
      'The published record has changed. Reload the editor.',
    );
  if (type === 'event') {
    const record = officeEvent.parse(edition.record);
    await tx
      .insert(events)
      .values({ position: Number(id), record })
      .onConflictDoUpdate({ target: events.position, set: { record } });
  }
  return next.revision;
}
export async function changeStudio(
  db: Database,
  where: unknown,
  body: unknown,
  op: 'draft' | 'publish' | 'restore' | 'schedule',
  actor: string,
  at: Date,
) {
  const { type, id } = studioParams.parse(where),
    change = studioChange.parse(body),
    sheet = await studioHistory(db, where, at);
  const published = sheet.published ?? {
    revision: 0,
    record: sheet.editions[sheet.editions.length - 1].value.record,
  };
  if (change.publishedVersion !== published.revision)
    throw new ApiError(409, 'STALE', 'The published record has changed. Reload the editor.');
  const restored = change.source && sheet.editions.find((r) => r.version === change.source);
  const candidate =
    op === 'restore' ? (restored ? restored.value.record : undefined) : change.record;
  const record = type === 'event' ? officeEvent.parse(candidate) : officePost.parse(candidate);
  if (record.slug !== published.record.slug)
    throw new ApiError(422, 'SLUG', 'The public URL is fixed.');
  if ('image' in record && (await missingImages([record.image])).length)
    throw new ApiError(422, 'IMAGE', 'Choose an existing image.', { image: 'Image not found.' });
  if (
    'shopId' in record &&
    record.shopId &&
    !shops.some((s) => s.id === record.shopId && s.status === 'open')
  )
    throw new ApiError(422, 'SHOP', 'Choose an open shop.', { shopId: 'Choose an open shop.' });
  if (
    (op === 'schedule' || op === 'publish') &&
    'shopId' in record &&
    record.time &&
    !simpleTime.test(record.time) &&
    !record.spanish.time
  )
    throw new ApiError(422, 'TIME', 'Check the marked fields and try again.', {
      'spanish.time': 'Enter the Spanish time for a custom schedule.',
    });
  if (op === 'schedule' && (!change.schedule || Date.parse(change.schedule) <= +at))
    throw new ApiError(422, 'TIME', 'Schedule publication after this time.', {
      schedule: 'Choose a future time.',
    });
  return db.transaction(async (tx) => {
    const value: StudioEdition = {
      record,
      state: op === 'publish' ? 'published' : op === 'schedule' ? 'scheduled' : 'draft',
      schedule: op === 'schedule' ? change.schedule! : null,
      publishedVersion: change.publishedVersion,
    };
    if (op === 'publish') value.publishedVersion = await writePublic(tx, type, id, value);
    const entry = await appendEdition(tx, domain(type), id, change.version, value, op, actor, at);
    if (value.schedule)
      await enqueueJob(
        tx,
        {
          kind: 'content-publish',
          key: domain(type) + '/' + id + '/' + entry.version,
          runAt: new Date(value.schedule),
          payload: { type, id, version: entry.version },
        },
        at,
      );
    return entry;
  });
}
export async function publishScheduled(
  db: Database,
  type: Category,
  id: string,
  version: number,
  at: Date,
) {
  return db.transaction(async (tx) => {
    const [edition] = await versions<StudioEdition>(tx, domain(type), id, at);
    if (!edition || edition.version !== version || edition.value.state !== 'scheduled') return;
    const publishedVersion = await writePublic(tx, type, id, edition.value);
    await appendEdition(
      tx,
      domain(type),
      id,
      version,
      { ...edition.value, publishedVersion, state: 'published', schedule: null },
      'publish',
      'publication worker',
      at,
    );
  });
}
