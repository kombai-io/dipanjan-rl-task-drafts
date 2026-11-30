import { and, desc, eq, inArray, lte } from 'drizzle-orm';
import { z } from 'zod';
import {
  lookbook,
  bookChange,
  type BookEdition,
  type BookListing,
  type PublicLook,
} from '@st/shared/contracts/lookbook';
import { slugParams } from '@st/shared/contracts/service';
import { products } from '../schema.ts';
import { bookPublications } from '../lookbook-schema.ts';
import { officeEditions } from '../office-schema.ts';
import { currentRecords, versions, appendEdition } from './office-versions.ts';
import { enqueueJob } from '../../jobs/queue.ts';
import { ApiError } from '../../lib/errors.ts';
import { localizedPiece } from '../../lib/merchandise.ts';
import { missingImages } from '../../office/catalog-records.ts';
import type { Database } from '../index.ts';
import type { Store, Transaction } from './audit.ts';
import seed from '../seed/lookbooks.json';
const domain = 'lookbook';
function publicationJob(id: string, version: number, date: string) {
  return {
    kind: 'content-publish',
    key: domain + '/' + id + '/' + version,
    runAt: new Date(date),
    payload: { type: domain, id, version },
  };
}
export async function seedLookbooks(tx: Transaction) {
  const items = z
    .array(
      z.object({
        record: lookbook,
        state: z.enum(['published', 'scheduled']),
        at: z.coerce.date(),
        schedule: z.string().datetime().nullable(),
      }),
    )
    .parse(seed);
  for (const { record, state, at, schedule } of items) {
    await tx
      .insert(officeEditions)
      .values({
        domain,
        recordId: record.slug,
        version: 1,
        at,
        actor: 'sofie@sorenandthorne.com',
        action: state === 'published' ? 'publish' : 'schedule',
        value: { record, state, schedule },
      })
      .onConflictDoNothing();
    if (state === 'published')
      await tx
        .insert(bookPublications)
        .values({ slug: record.slug, version: 1, at, record })
        .onConflictDoNothing();
  }
}
export async function queueFutureLookbooks(db: Database, boot: Date) {
  const latest = await currentRecords<BookEdition>(db, domain, boot);
  for (const row of latest) {
    const { state, schedule } = row.value;
    if (state === 'scheduled' && schedule && Date.parse(schedule) >= +boot)
      await enqueueJob(db, publicationJob(row.id, row.version, schedule), boot);
  }
}
export async function bookList(db: Database, at: Date): Promise<BookListing[]> {
  const [rows, live] = await Promise.all([
    currentRecords<BookEdition>(db, domain, at),
    db
      .selectDistinct({ slug: bookPublications.slug })
      .from(bookPublications)
      .where(lte(bookPublications.at, at)),
  ]);
  const published = new Set(live.map((row) => row.slug));
  return rows.map(({ id, at, value }) => ({
    slug: id,
    title: value.record.title,
    when: value.schedule ?? at,
    // A later draft leaves the published edition on the site.
    state: value.state === 'draft' && published.has(id) ? 'published' : value.state,
    pieces: value.record.panels.length,
  }));
}
export function bookHistory(db: Store, id: string, at: Date) {
  return versions<BookEdition>(db, domain, id, at);
}
export async function bookChoices(db: Database) {
  return (
    await db.select({ piece: products.record }).from(products).orderBy(products.position)
  ).map(({ piece }) => ({ slug: piece.slug, name: piece.name, image: piece.image }));
}
export async function saveBookEdition(
  tx: Transaction,
  edition: BookEdition,
  expected: number,
  actor: string,
  at: Date,
) {
  const slug = edition.record.slug;
  const action =
    edition.state === 'published'
      ? 'publish'
      : edition.state === 'scheduled'
        ? 'schedule'
        : 'draft';
  const row = await appendEdition(tx, domain, slug, expected, edition, action, actor, at);
  if (action === 'publish')
    await tx
      .insert(bookPublications)
      .values({ slug, version: row.version, at, record: edition.record });
  if (edition.schedule)
    await enqueueJob(tx, publicationJob(slug, row.version, edition.schedule), at);
  return row;
}
export async function changeBook(db: Database, id: string, body: unknown, actor: string, at: Date) {
  const { record, action, version, schedule } = bookChange.parse(body);
  if (id !== record.slug)
    throw new ApiError(422, 'SLUG', 'Keep the public URL.', { slug: 'The public URL is fixed.' });
  if (action === 'schedule' && (!schedule || Date.parse(schedule) <= +at))
    throw new ApiError(422, 'TIME', 'Choose a future publication time.', {
      schedule: 'Choose a future time.',
    });
  const slugs = record.panels.map((p) => p.piece);
  const [existing, missing] = await Promise.all([
    db.select({ slug: products.slug }).from(products).where(inArray(products.slug, slugs)),
    missingImages(record.panels.map((p) => p.image)),
  ]);
  const fields: Record<string, string> = {};
  record.panels.forEach((p, i) => {
    if (!existing.some((row) => row.slug === p.piece))
      fields['panels.' + i + '.piece'] = 'Choose a catalog piece.';
    if (missing.includes(p.image))
      fields['panels.' + i + '.image'] = 'Choose an existing photograph.';
  });
  if (Object.keys(fields).length)
    throw new ApiError(422, 'PANELS', 'Check the lookbook panels.', fields);
  return db.transaction((tx) =>
    saveBookEdition(
      tx,
      {
        record,
        state: action === 'publish' ? 'published' : action === 'schedule' ? 'scheduled' : 'draft',
        schedule: action === 'schedule' ? schedule : null,
      },
      version,
      actor,
      at,
    ),
  );
}
export async function publishLookbook(db: Database, id: string, version: number, at: Date) {
  return db.transaction(async (tx) => {
    const [row] = await bookHistory(tx, id, at);
    if (
      row?.version !== version ||
      row.value.state !== 'scheduled' ||
      !row.value.schedule ||
      Date.parse(row.value.schedule) > +at
    )
      return;
    return saveBookEdition(
      tx,
      { ...row.value, state: 'published', schedule: null },
      version,
      'publication worker',
      at,
    );
  });
}
export async function publicBookList(db: Database, at: Date) {
  const rows = await db
    .selectDistinctOn([bookPublications.slug])
    .from(bookPublications)
    .where(lte(bookPublications.at, at))
    .orderBy(bookPublications.slug, desc(bookPublications.version));
  return rows.map(({ record, at: published }) => ({
    slug: record.slug,
    title: record.title,
    intro: record.intro,
    cover: record.panels[0],
    publishedAt: published.toISOString(),
  }));
}
export async function publicBook(db: Database, params: unknown, at: Date): Promise<PublicLook> {
  const { slug } = slugParams.parse(params);
  const [row] = await db
    .select()
    .from(bookPublications)
    .where(and(eq(bookPublications.slug, slug), lte(bookPublications.at, at)))
    .orderBy(desc(bookPublications.version))
    .limit(1);
  if (!row) throw new ApiError(404, 'LOOKBOOK', 'Lookbook not found.');
  const items = await db
    .select({ piece: products.record })
    .from(products)
    .where(
      inArray(
        products.slug,
        row.record.panels.map((p) => p.piece),
      ),
    );
  return {
    ...row.record,
    products: Object.fromEntries(
      items.map(({ piece }) => [
        piece.slug,
        { name: { en: piece.name, es: localizedPiece(piece, 'es').name }, price: piece.price },
      ]),
    ),
  };
}
