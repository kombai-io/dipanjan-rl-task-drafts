import { expect, it } from 'vitest';
import { openDatabase } from '../index.ts';
import {
  translationPage,
  translationFields,
  missingSpanish,
  importTranslations,
} from './translation-work.ts';
import { previewTranslation, translationCsvRow } from '@st/shared/contracts/translation';
import { listRevised, listPosts } from '../../office/catalog-records.ts';
it('edits current catalog and editorial records atomically and ties review to both languages', async () => {
  const store = await openDatabase('memory://', ''),
    db = store.db,
    at = new Date('2027-01-12T12:00:00Z');
  try {
    const all = await translationFields(db, at);
    expect(new Set(all.map((r) => r.kind)).size).toBe(6);
    expect((await translationPage(db, { page: 2, sort: 'field' }, at)).rows).toHaveLength(25);
    const row = (await missingSpanish(db, at)).find(
      (r) => r.kind === 'journal' && r.field === 'body',
    )!;
    expect(row).toBeDefined();
    const fields = new Map([[row.key, row]]);
    expect(previewTranslation(translationCsvRow(row), fields)).toBeNull();
    const cells = translationCsvRow(row);
    cells[3] = 'Primera frase.\nOtra frase.';
    cells[4] = 'yes';
    const edit = previewTranslation(cells, fields);
    expect(typeof edit).toBe('object');
    const duplicate = { edits: [edit, edit] };
    await expect(importTranslations(db, duplicate, 'editor', at)).rejects.toThrow('more than once');
    expect((await missingSpanish(db, at)).some((r) => r.key === row.key)).toBe(true);
    await importTranslations(db, { edits: [edit] }, 'editor', at);
    expect(
      (await translationPage(db, { kind: 'journal', status: 'Reviewed' }, at)).rows[0],
    ).toMatchObject({ key: row.key, es: cells[3] });
    const saved = (await listRevised(db, 'journal', listPosts(), (r) => r.slug)).find(
      (r) => r.id === row.id,
    );
    expect(saved?.record.spanish.body).toEqual(cells[3].split('\n'));
    await expect(importTranslations(db, { edits: [edit] }, 'editor', at)).rejects.toThrow(
      'changed',
    );
  } finally {
    await store.close();
  }
});

it('opens catalog or content fields and counts the ones missing Spanish', async () => {
  const store = await openDatabase('memory://', ''),
    db = store.db,
    at = new Date('2027-01-12T12:00:00Z');
  try {
    const all = await translationFields(db, at);
    const catalog = ['product', 'brand', 'collection'],
      content = ['journal', 'event', 'lookbook'];
    const missing = (kinds: string[]) =>
      all.filter((r) => kinds.includes(r.kind) && r.status === 'Missing Spanish').length;
    const products = await translationPage(db, { area: 'catalog' }, at);
    expect(products.total).toBe(all.filter((r) => catalog.includes(r.kind)).length);
    expect(products.rows.every((r) => catalog.includes(r.kind))).toBe(true);
    expect(products.missing).toBe(missing(catalog));
    const editorial = await translationPage(db, { area: 'content', status: 'Missing Spanish' }, at);
    expect(editorial.missing).toBeGreaterThan(0);
    expect(editorial.total).toBe(missing(content));
    expect(editorial.missing).toBe(missing(content));
    expect((await translationPage(db, { area: 'content', kind: 'event' }, at)).missing).toBe(
      missing(['event']),
    );
    expect((await translationPage(db, { area: 'catalog', kind: 'journal' }, at)).total).toBe(0);
    expect((await translationPage(db, {}, at)).total).toBe(all.length);
  } finally {
    await store.close();
  }
});
