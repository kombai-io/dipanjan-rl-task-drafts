import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  mediaEdit,
  mediaSearch,
  mediaSrc,
  type MediaEdit,
  type MediaMap,
  type MediaRow,
  type PhotoRecord,
  type PhotoUse,
} from '@st/shared/contracts/media';
import { catalogImagePath } from '@st/shared/contracts/office-catalog';
import type { BookEdition } from '@st/shared/contracts/lookbook';
import { currentRecords, appendEdition } from './office-versions.ts';
import {
  listProducts,
  productForOffice,
  listPosts,
  listEvents,
  listRevised,
  localImagePath,
  missingImages,
} from '../../office/catalog-records.ts';
import { ApiError } from '../../lib/errors.ts';
import { serverRoot, type Database } from '../index.ts';
import type { Store } from './audit.ts';
import recaps from '../seed/event-recaps.json';
import shopSeed from '../../../shop-system/seed/shops.json';
const domain = 'media-library';
const folders = ['products', 'editorial', 'shops'] as const;
type Editors = Map<string, MediaEdit>;
function effective(path: string, edits: Editors) {
  const visited = new Set<string>();
  let target = path,
    preset: MediaEdit['preset'] = null;
  for (;;) {
    if (visited.has(target))
      throw new ApiError(422, 'CYCLE', 'This replacement would point back to itself.', {
        replacement: 'Choose another original.',
      });
    visited.add(target);
    const edit = edits.get(target);
    if (!edit) break;
    preset ??= edit.preset;
    if (edit.replacement === target) break;
    target = edit.replacement;
  }
  return { target, preset, visited };
}
async function editions(db: Store, at: Date) {
  const rows = await currentRecords<MediaEdit>(db, domain, at);
  return new Map(rows.map((r) => [r.id, { ...r.value, version: r.version }]));
}
export async function mediaManifest(db: Store, at: Date): Promise<MediaMap> {
  const edits = await editions(db, at);
  return Object.fromEntries(
    [...edits].map(([path, row]) => {
      const { target, preset } = effective(path, edits);
      return [path, { src: mediaSrc(target, preset), en: row.en, es: row.es }];
    }),
  );
}
async function originalPaths() {
  const files = await Promise.all(
    folders.map(async (folder) =>
      (await readdir(localImagePath('/images/' + folder), { withFileTypes: true }))
        .filter((e) => e.isFile())
        .map((e) => '/images/' + folder + '/' + e.name)
        .filter((p) => catalogImagePath.safeParse(p).success),
    ),
  );
  return files.flat().sort();
}
const homeSlots: Record<string, string> = {
  'editorial/hero-coat.jpg': 'heroCoat',
  'editorial/hero-interior.jpg': 'interior',
  'products/brushed-alpaca-crewneck.jpg': 'oat',
  'editorial/visit-shop.jpg': 'shopImg',
  'editorial/visit-bar.jpg': 'wineImg',
  'editorial/event-tasting.jpg': 'wineAlt',
  'editorial/editorial-window.jpg': 'silkAlt',
};
async function homeCopy(lang: string) {
  return z
    .record(z.unknown())
    .parse(
      JSON.parse(
        await readFile(join(serverRoot, '../apps/web/src/i18n', lang, 'home.json'), 'utf8'),
      ),
    );
}
async function placements(db: Store, at: Date) {
  const uses = new Map<string, PhotoUse[]>(),
    descriptions = new Map<string, { en: string; es: string }>();
  function use(
    path: string,
    route: string,
    label: string,
    en?: string,
    es?: string,
    record?: PhotoRecord,
  ) {
    const group = uses.get(path) ?? [];
    if (!group.some((r) => r.route === route && r.label === label))
      group.push(record ? { label, route, record } : { label, route });
    uses.set(path, group);
    if (en && es && !descriptions.has(path)) descriptions.set(path, { en, es });
  }
  const [pieces, posts, books, events, en, es] = await Promise.all([
    listProducts(db),
    listRevised(db, 'journal', listPosts(), (r) => r.slug),
    currentRecords<BookEdition>(db, 'lookbook', at),
    listEvents(db),
    homeCopy('en'),
    homeCopy('es'),
  ]);
  for (const record of pieces) {
    const p = productForOffice(record),
      route = '/product/' + p.slug,
      piece: PhotoRecord = { type: 'product', id: p.slug };
    use(
      p.image,
      route,
      p.name + ' · primary',
      p.name + ' · ' + p.color,
      p.spanish.name + ' · ' + p.spanish.color,
      piece,
    );
    use(p.image, '/shop', 'Product card · ' + p.name, undefined, undefined, piece);
    p.gallery.forEach((g, i) =>
      use(g.src, route, p.name + ' · gallery ' + (i + 1), g.alt, g.spanishAlt, piece),
    );
  }
  for (const { record: r } of posts)
    use(r.image, '/journal/' + r.slug, r.title, r.alt, r.spanish.alt, {
      type: 'journal',
      id: r.slug,
    });
  for (const { value } of books) {
    const { record, state } = value;
    record.panels.forEach((p, i) =>
      use(
        p.image,
        state === 'published'
          ? '/lookbooks/' + record.slug
          : '/office/content/lookbooks/' + record.slug,
        record.title.en + ' · panel ' + (i + 1),
        p.alt.en,
        p.alt.es,
        { type: 'lookbook', id: record.slug },
      ),
    );
  }
  const eventTitles = new Map(events.map(({ record }) => [record.slug, record.title]));
  for (const [slug, r] of Object.entries(recaps))
    use(
      r.photo,
      '/events/' + slug,
      'Event recap · ' + (eventTitles.get(slug) ?? slug.replaceAll('-', ' ')),
    );
  for (const shop of shopSeed.filter((s) => s.status === 'open'))
    use(
      '/images/shops/' + shop.id + '.jpg',
      '/shops/' + shop.id,
      shop.name,
      shop.name + ' shop',
      'Tienda de ' + shop.name,
    );
  for (const [file, key] of Object.entries(homeSlots))
    use('/images/' + file, '/', 'Home · ' + String(en[key]), String(en[key]), String(es[key]));
  for (const slug of [
    'cashmere-polo-jumper',
    'double-faced-wool-coat',
    'pleated-wool-trousers',
    'bias-cut-silk-skirt',
  ])
    use('/images/products/' + slug + '.jpg', '/', 'Home category · ' + slug.replaceAll('-', ' '));
  for (const name of ['editorial-hands', 'editorial-window'])
    use('/images/editorial/' + name + '.jpg', '/shop', 'Catalog feature');
  use('/images/editorial/visit-bar.jpg', '/bar', 'Wine bar');
  return { uses, descriptions };
}
export async function mediaInventory(db: Store, at: Date) {
  const [paths, edits, { uses, descriptions }] = await Promise.all([
    originalPaths(),
    editions(db, at),
    placements(db, at),
  ]);
  const inherited = new Map<string, PhotoUse[]>();
  for (const [slot, locations] of uses) {
    const { visited } = effective(slot, edits);
    for (const path of visited) {
      const group = inherited.get(path) ?? [];
      for (const location of locations)
        if (!group.some((u) => u.label === location.label && u.route === location.route))
          group.push(location);
      inherited.set(path, group);
    }
  }
  return paths.map((path): MediaRow => ({
    path,
    version: 0,
    replacement: path,
    preset: null,
    en: '',
    es: '',
    ...descriptions.get(path),
    ...edits.get(path),
    uses: inherited.get(path) ?? [],
  }));
}
export async function mediaPage(db: Store, input: unknown, at: Date) {
  const query = mediaSearch.parse(input),
    all = await mediaInventory(db, at),
    term = query.q.toLocaleLowerCase();
  const rows = all.filter(
    (r) =>
      (!query.folder || r.path.startsWith('/images/' + query.folder + '/')) &&
      (!query.usage || Boolean(r.uses.length) === (query.usage === 'used')) &&
      (!term ||
        [r.path, r.en, r.es, ...r.uses.map((u) => u.label)].some((s) =>
          s.toLocaleLowerCase().includes(term),
        )),
  );
  rows.sort((a, b) => {
    const sort = query.sort;
    const result = sort === 'uses' ? a.uses.length - b.uses.length : a[sort].localeCompare(b[sort]);
    return (query.direction === 'desc' ? -1 : 1) * result || a.path.localeCompare(b.path);
  });
  const total = rows.length,
    page = Math.min(query.page ?? 1, Math.max(1, Math.ceil(total / query.pageSize)));
  return {
    rows: rows.slice((page - 1) * query.pageSize, page * query.pageSize),
    total,
    page,
    choices: all.map((r) => r.path),
  };
}
export async function saveMedia(db: Database, input: unknown, actor: string, at: Date) {
  const change = mediaEdit.parse(input);
  if ((await missingImages([change.path, change.replacement])).length)
    throw new ApiError(422, 'IMAGE', 'Choose an existing photograph.', {
      replacement: 'Photograph not found.',
    });
  return db.transaction(async (tx) => {
    // Concurrent swaps between two slots must check the same replacement graph.
    await tx.execute(sql`select pg_advisory_xact_lock(461923)`);
    const rows = await editions(tx, at);
    // Future editions on another path can close a cycle after a backdated swap.
    if (change.replacement !== change.path) {
      const latest = await currentRecords<MediaEdit>(tx, domain, new Date('9999-12-31'));
      if (latest.some((row) => Date.parse(row.at) > +at))
        throw new ApiError(409, 'STALE', 'A later media edit exists. Reload the media library.');
    }
    rows.set(change.path, change);
    effective(change.path, rows);
    return appendEdition(
      tx,
      domain,
      change.path,
      change.version,
      change,
      'edit photograph',
      actor,
      at,
    );
  });
}
