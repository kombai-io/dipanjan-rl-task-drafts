import { createReadStream } from 'node:fs';
import { clockParams } from '@st/shared/contracts/service';
import { mediaManifest } from '../../db/queries/media-library.ts';
import { cropFile } from '../../db/queries/media-crops.ts';
import { publicLetter, letterArchive } from '../../db/queries/letter-archive.ts';
import { publicBook, publicBookList } from '../../db/queries/lookbooks.ts';
import eventNotes from '../../db/seed/event-recaps.json';
import { events } from '../../db/schema.ts';
import { publicEventSlug } from '@st/shared/contracts/catalog';
import { ymd } from '@st/shared/pickup';
import { sizeGuides } from '../../db/queries/sizing.ts';
import { brandDirectory } from '../../db/queries/brand-directory.ts';
import type { FastifyInstance } from 'fastify';
import type { Database } from '../../db/index.ts';
import { recordParams } from '@st/shared/contracts/service';
import { requestTime } from '../../lib/session.ts';
import {
  listBrands,
  listCollections,
  listPosts,
  listRevised,
} from '../../office/catalog-records.ts';

export function registerWebEditorial(app: FastifyInstance, db: Database) {
  app.get('/api/web/media', (req) => {
    clockParams.parse(req.query);
    return mediaManifest(db, requestTime(req));
  });
  app.get('/api/web/media/crop', async (req, reply) => {
    requestTime(req);
    const file = await cropFile(req.query);
    return reply.type('image/jpeg').send(createReadStream(file));
  });
  app.get('/api/web/newsletter/archive', (req) => letterArchive(db, req.query, requestTime(req)));
  app.get('/api/web/newsletter/archive/:id', (req) =>
    publicLetter(db, req.params, req.query, requestTime(req)),
  );
  app.get('/api/web/lookbooks', (req) => publicBookList(db, requestTime(req)));
  app.get('/api/web/lookbooks/:slug', (req) => publicBook(db, req.params, requestTime(req)));
  app.get('/api/web/event-recaps', async (req) => {
    const today = ymd(requestTime(req));
    const programme = await db.select({ record: events.record }).from(events);
    const notes: Record<string, { photo: string; en: string; es: string }> = eventNotes;
    return Object.fromEntries(
      programme
        .filter(({ record }) => record.date < today)
        .map(({ record }) => publicEventSlug(record))
        .filter((slug) => notes[slug])
        .map((slug) => [slug, notes[slug]]),
    );
  });
  app.get('/api/web/size-guide', (req) => sizeGuides(req.query));
  app.get('/api/web/brands', (req) => brandDirectory(db, req.query));
  app.get<{ Params: { id: string } }>('/api/web/brands/:id', async (req, reply) => {
    requestTime(req);
    const { id } = recordParams.parse(req.params);
    const brands = await listRevised(db, 'brand', await listBrands(db), (row) => row.id);
    return (
      brands.find((row) => row.id === id)?.record ??
      reply.code(404).send({ error: 'Brand not found' })
    );
  });
  app.get<{ Params: { id: string } }>('/api/web/collections/:id', async (req, reply) => {
    requestTime(req);
    const { id } = recordParams.parse(req.params);
    const collections = await listRevised(db, 'collection', listCollections(), (row) => row.id);
    return (
      collections.find((row) => row.id === id)?.record ??
      reply.code(404).send({ error: 'Collection not found' })
    );
  });
  app.get('/api/web/journal', async (req) => {
    requestTime(req);
    const posts = await listRevised(db, 'journal', listPosts(), (row) => row.slug);
    return posts
      .map((row) => row.record)
      .sort((first, second) => second.date.localeCompare(first.date));
  });
}
