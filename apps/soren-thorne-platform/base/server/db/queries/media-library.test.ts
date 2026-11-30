import { expect, it } from 'vitest';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDatabase } from '../index.ts';
import { mediaInventory, mediaManifest, mediaPage, saveMedia } from './media-library.ts';
import { cropFile } from './media-crops.ts';
import { localImagePath } from '../../office/catalog-records.ts';
it('replaces an image across its uses', async () => {
  const store = await openDatabase('memory://', ''),
    at = new Date('2027-04-01'),
    db = store.db;
  try {
    const all = await mediaInventory(db, at);
    expect(all.length).toBe(102);
    const a = all.find((r) => r.path.endsWith('/hero-coat.jpg'))!,
      b = all.find((r) => r.path.endsWith('/visit-shop.jpg'))!;
    expect(a.uses.some((u) => u.route === '/')).toBe(true);
    expect(a.uses.some((u) => u.route.includes('/product/'))).toBe(true);
    for (const use of all.flatMap((r) => r.uses)) {
      const [, section, slug] = use.route.replace('/office/content/', '/').split('/');
      if (section === 'product') expect(use.record).toEqual({ type: 'product', id: slug });
      else if (section === 'journal') expect(use.record).toEqual({ type: 'journal', id: slug });
      else if (section === 'lookbooks') expect(use.record).toEqual({ type: 'lookbook', id: slug });
      else if (use.label.startsWith('Product card · ')) expect(use.record?.type).toBe('product');
      else expect(use.record).toBeUndefined();
    }
    const edit = { ...a, replacement: b.path, en: 'The shop door', es: 'La puerta de la tienda' };
    await saveMedia(db, edit, 'editor', at);
    expect(await mediaManifest(db, new Date(+at - 1))).toEqual({});
    expect((await mediaManifest(db, at))[a.path]).toEqual({
      src: b.path,
      en: edit.en,
      es: edit.es,
    });
    await expect(saveMedia(db, edit, 'editor', at)).rejects.toThrow('changed');
    await expect(saveMedia(db, { ...b, replacement: a.path }, 'editor', at)).rejects.toThrow(
      'back to itself',
    );
    expect(
      (await mediaPage(db, { folder: 'editorial', q: 'visit-shop' }, at)).rows[0].uses.length,
    ).toBeGreaterThan(b.uses.length);
  } finally {
    await store.close();
  }
});
it('renders requested centre crops once and preserves the full original bytes', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'shop-crop-'));
  try {
    const path = '/images/editorial/hero-coat.jpg',
      original = await readFile(localImagePath(path));
    const input = { path, preset: 'square' };
    const [a, b] = await Promise.all([cropFile(input, dir), cropFile(input, dir)]);
    expect(a).toBe(b);
    expect(await readdir(dir)).toHaveLength(1);
    const jpeg = await readFile(a);
    expect(jpeg.subarray(0, 2).toString('hex')).toBe('ffd8');
    const frame = jpeg.indexOf(Buffer.from([255, 192]));
    expect(frame).toBeGreaterThan(0);
    expect([jpeg.readUInt16BE(frame + 5), jpeg.readUInt16BE(frame + 7)]).toEqual([600, 600]);
    expect(await readFile(localImagePath(path))).toEqual(original);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
