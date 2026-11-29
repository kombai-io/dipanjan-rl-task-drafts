import { createHash } from 'node:crypto';
import {
  copyAreas,
  copyKinds,
  type CopyKind,
  type TranslationField,
  translationQuery,
  translationBatch,
  fieldProblem,
} from '@st/shared/contracts/translation';
import { productRecord, publicEventSlug } from '@st/shared/contracts/catalog';
import {
  officeBrand,
  officeCollection,
  officePost,
  officeEvent,
} from '@st/shared/contracts/office-catalog';
import { lookbook, type BookEdition } from '@st/shared/contracts/lookbook';
import { copySources } from '../copy-schema.ts';
import { products, events, officeRecords } from '../schema.ts';
import type { Database } from '../index.ts';
import { type Store, type Transaction, recordAudit } from './audit.ts';
import { currentRecords, appendEdition } from './office-versions.ts';
import { saveBookEdition } from './lookbooks.ts';
import { saveRecord, saveProduct, saveEvent } from '../../office/catalog-records.ts';
import { ApiError } from '../../lib/errors.ts';

type RecordData = Record<string, unknown>;
type Source = {
  kind: CopyKind;
  id: string;
  revision: number;
  record: RecordData;
  edition?: BookEdition;
};
type Reviewed = { signature: string; reviewed: boolean };
type Pair = { field: string; en: string[]; es: string[]; limit: number; multiline: boolean };
const digest = (data: unknown) => createHash('sha256').update(JSON.stringify(data)).digest('hex');
function object(value: unknown): RecordData {
  return typeof value === 'object' && value !== null ? (value as RecordData) : {};
}
function atPath(row: RecordData, path: string[]): unknown {
  return path.reduce<unknown>((node, part) => object(node)[part], row);
}
function fieldText(row: RecordData, path: string[]) {
  const value = atPath(row, path);
  return typeof value === 'string' ? value : Array.isArray(value) ? value.join('\n') : '';
}
function assign(row: RecordData, path: string[], value: unknown) {
  let parent = row;
  for (const part of path.slice(0, -1)) {
    parent[part] ??= {};
    parent = object(parent[part]);
  }
  parent[path[path.length - 1]] = value;
}
function fieldPairs(source: Source): Pair[] {
  const pairs: Pair[] = [];
  function pair(en: string, es: string, limit = 6000, multiline = false) {
    pairs.push({ field: en, en: en.split('.'), es: es.split('.'), limit, multiline });
  }
  switch (source.kind) {
    case 'product':
      for (const key of ['name', 'color', 'description', 'details', 'materials', 'care', 'origin'])
        pair(
          key,
          'spanish.' + key,
          ['name', 'color'].includes(key) ? 160 : 6000,
          key === 'details',
        );
      break;
    case 'journal':
      for (const key of ['title', 'summary', 'alt', 'body'])
        pair(key, 'spanish.' + key, ['title', 'alt'].includes(key) ? 160 : 6000, key === 'body');
      break;
    case 'brand':
      pair('note', 'spanishNote');
      break;
    case 'collection':
      pair('title', 'spanishTitle', 160);
      break;
    case 'event':
      pair('title', 'spanish.title', 160);
      pair('note', 'spanish.note');
      pair('time', 'spanish.time', 80);
      break;
    case 'lookbook': {
      pair('title.en', 'title.es', 160);
      pair('intro.en', 'intro.es', 2000);
      const panels = source.record.panels;
      if (Array.isArray(panels))
        panels.forEach((_, index) => {
          const path = 'panels.' + index + '.';
          pair(path + 'alt.en', path + 'alt.es', 160);
          pair(path + 'caption.en', path + 'caption.es', 2000);
        });
    }
  }
  return pairs;
}
async function copyRecords(db: Store, at: Date) {
  const [bases, pieces, programme, revisions, books] = await Promise.all([
    db.select().from(copySources),
    db.select().from(products),
    db.select().from(events),
    db.select().from(officeRecords),
    currentRecords<BookEdition>(db, 'lookbook', at),
  ]);
  const base = new Map(bases.map((b) => [b.kind + '/' + b.id, b.record]));
  const updates = new Map(revisions.map((r) => [r.kind + '/' + r.id, r]));
  const list: Source[] = [];
  for (const { slug: id, record } of pieces) {
    const key = 'product/' + id;
    list.push({
      kind: 'product',
      id,
      revision: updates.get(key)?.revision ?? 0,
      record: {
        ...record,
        spanish: { ...object(base.get(key)?.spanish), ...record.spanish },
      },
    });
  }
  for (const { position, record } of programme) {
    const id = String(position),
      key = 'event/' + id;
    list.push({
      kind: 'event',
      id,
      revision: updates.get(key)?.revision ?? 0,
      record: {
        ...record,
        slug: publicEventSlug(record),
        spanish: record.spanish ?? base.get(key)?.spanish,
      },
    });
  }
  for (const { kind, id, record } of bases) {
    if (kind !== 'brand' && kind !== 'collection' && kind !== 'journal') continue;
    const override = updates.get(kind + '/' + id);
    list.push({
      kind,
      id,
      revision: override?.revision ?? 0,
      record: { ...record, ...object(override?.record) },
    });
  }
  for (const book of books)
    list.push({
      kind: 'lookbook',
      id: book.id,
      revision: book.version,
      edition: book.value,
      record: book.value.record,
    });
  return list;
}
async function fieldsAt(db: Store, at: Date) {
  const [records, reviews] = await Promise.all([
    copyRecords(db, at),
    currentRecords<Reviewed>(db, 'copy-review', at),
  ]);
  const byKey = new Map(reviews.map((r) => [r.id, r]));
  return records.flatMap((source) =>
    fieldPairs(source).flatMap((pair) => {
      const en = fieldText(source.record, pair.en),
        es = fieldText(source.record, pair.es);
      if (!en.trim()) return [];
      const key = [source.kind, source.id, pair.field].join('/'),
        review = byKey.get(key);
      const signature = digest([en, es]);
      const row: TranslationField = {
        key,
        id: source.id,
        kind: source.kind,
        label:
          fieldText(source.record, ['name']) ||
          fieldText(source.record, ['title']) ||
          fieldText(source.record, ['title', 'en']) ||
          source.id,
        field: pair.field,
        en,
        es,
        limit: pair.limit,
        multiline: pair.multiline,
        stamp: digest([key, signature, source.revision, review?.version ?? 0]),
        status: !es.trim()
          ? 'Missing Spanish'
          : review?.value.reviewed && review.value.signature === signature
            ? 'Reviewed'
            : 'Translated',
      };
      return [{ row, pair, source, reviewVersion: review?.version ?? 0 }];
    }),
  );
}
export async function translationFields(db: Store, at: Date) {
  return (await fieldsAt(db, at)).map((entry) => entry.row);
}
export async function missingSpanish(db: Store, at: Date) {
  return (await translationFields(db, at)).filter((field) => field.status === 'Missing Spanish');
}
async function writeCopy(tx: Transaction, source: Source, actor: string, at: Date) {
  const { kind, id, revision, record } = source;
  switch (kind) {
    case 'product':
      return saveProduct(tx, id, revision, productRecord.parse(record));
    case 'event':
      return saveEvent(tx, id, revision, officeEvent.parse(record));
    case 'brand':
      return saveRecord(tx, kind, id, revision, officeBrand.parse(record));
    case 'journal':
      return saveRecord(tx, kind, id, revision, officePost.parse(record));
    case 'collection':
      return saveRecord(tx, kind, id, revision, officeCollection.parse(record));
    case 'lookbook':
      return saveBookEdition(
        tx,
        { ...source.edition!, record: lookbook.parse(record) },
        revision,
        actor,
        at,
      );
  }
}
export async function importTranslations(db: Database, input: unknown, actor: string, at: Date) {
  const { edits } = translationBatch.parse(input);
  const seen = new Set<string>();
  return db.transaction(async (tx) => {
    const fields = new Map((await fieldsAt(tx, at)).map((entry) => [entry.row.key, entry]));
    const changed = new Map<string, Source>();
    for (const edit of [...edits].sort((a, b) => a.key.localeCompare(b.key))) {
      if (seen.has(edit.key))
        throw new ApiError(422, 'DUPLICATE', 'A field appears more than once.');
      seen.add(edit.key);
      const entry = fields.get(edit.key);
      if (!entry || entry.row.stamp !== edit.stamp)
        throw new ApiError(409, 'STALE', 'A field changed. Reload and export the current copy.');
      const { source, pair, row, reviewVersion } = entry;
      const error = fieldProblem(row, edit.spanish);
      if (error) throw new ApiError(422, 'COPY', error, { spanish: error });
      const next = pair.multiline
        ? edit.spanish
            .split('\n')
            .map((s) => s.trim())
            .join('\n')
        : edit.spanish;
      if (next === row.es && edit.reviewed === (row.status === 'Reviewed')) continue;
      if (next !== row.es) {
        assign(source.record, pair.es, pair.multiline ? next.split('\n') : next);
        await recordAudit(tx, {
          actor,
          at,
          entity: 'translation',
          entityId: row.key,
          action: 'translate',
          before: row.es,
          after: next,
        });
      }
      // A review also checks the source record's revision under the write lock.
      changed.set(source.kind + '/' + source.id, source);
      await appendEdition(
        tx,
        'copy-review',
        edit.key,
        reviewVersion,
        { signature: digest([row.en, next]), reviewed: edit.reviewed },
        'review',
        actor,
        at,
      );
    }
    for (const source of changed.values())
      if (!(await writeCopy(tx, source, actor, at)))
        throw new ApiError(409, 'STALE', 'A record changed. Reload before importing again.');
    return { fields: seen.size, records: changed.size };
  });
}

export async function translationSelection(db: Store, input: unknown, at: Date) {
  const query = translationQuery.parse(input);
  const fields = await translationFields(db, at);
  const kinds: readonly CopyKind[] = query.area ? copyAreas[query.area] : copyKinds;
  const term = query.q.toLocaleLowerCase();
  const scoped = fields.filter(
    (r) =>
      kinds.includes(r.kind) &&
      (!query.kind || query.kind === r.kind) &&
      (!term ||
        [r.id, r.label, r.field, r.en, r.es].some((value) =>
          value.toLocaleLowerCase().includes(term),
        )),
  );
  const rows = scoped.filter((r) => !query.status || query.status === r.status);
  const missing = scoped.filter((r) => r.status === 'Missing Spanish').length;
  rows.sort(
    (a, b) =>
      (query.direction === 'desc' ? -1 : 1) * a[query.sort].localeCompare(b[query.sort]) ||
      a.key.localeCompare(b.key),
  );
  return { rows, query, available: fields.length, missing };
}
export async function translationPage(db: Store, input: unknown, at: Date) {
  const { rows, query, available, missing } = await translationSelection(db, input, at);
  const total = rows.length,
    page = Math.min(query.page ?? 1, Math.max(1, Math.ceil(total / query.pageSize)));
  const start = (page - 1) * query.pageSize;
  return { rows: rows.slice(start, start + query.pageSize), total, page, available, missing };
}
