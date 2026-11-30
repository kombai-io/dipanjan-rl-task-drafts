import type { FastifyInstance, FastifyReply } from 'fastify';
import type { z } from 'zod';
import { catalogSlug } from '@st/shared/contracts/catalog';
import { officeChange, officeEvent, officePost } from '@st/shared/contracts/office-catalog';
import shops from '../../../shop-system/seed/shops.json';
import type { Database } from '../../db/index.ts';
import { missingImages } from '../../office/catalog-records.ts';
import { editConflict, invalidEdit, officeAccess, parseEdit } from '../../office/http.ts';

import {
  changeStudio,
  createDraft,
  eventListing,
  journalListing,
  nextEventId,
  simpleTime,
  studioHistory,
  takenSlugs,
} from '../../db/queries/office-studio.ts';
import { requestTime, staffSession } from '../../lib/session.ts';
import type { FastifyRequest } from 'fastify';
import type { StudioRecord } from '@st/shared/contracts/office-studio';
import { ApiError } from '../../lib/errors.ts';
async function publish(
  db: Database,
  req: FastifyRequest,
  type: 'event' | 'journal',
  id: string,
  revision: number,
  record: StudioRecord,
) {
  const at = requestTime(req),
    actor = await staffSession(db, req, 'office');
  const sheet = await studioHistory(db, { type, id }, at);
  try {
    const result = await changeStudio(
      db,
      { type, id },
      { record, publishedVersion: revision, version: sheet.editions[0]?.version ?? 0 },
      'publish',
      actor!.email,
      at,
    );
    return { id, record, revision: result.value.publishedVersion };
  } catch (e) {
    if (e instanceof ApiError && e.statusCode === 409) return;
    throw e;
  }
}
/** Reads a new record whose public URL comes from its title. */
function draftFrom<T extends z.ZodTypeAny>(
  schema: T,
  body: unknown,
  taken: string[],
  reply: FastifyReply,
): z.output<T> | undefined {
  const source =
    body && typeof body === 'object' && 'record' in body && body.record instanceof Object
      ? (body.record as Record<string, unknown>)
      : {};
  const slug = catalogSlug(typeof source.title === 'string' ? source.title : '');
  const parsed = schema.safeParse({ ...source, slug });
  const fields: Record<string, string> = parsed.success
    ? {}
    : Object.fromEntries(
        parsed.error.issues.map((issue) =>
          issue.path[0] === 'slug'
            ? ['title', 'Use a title with letters or numbers.']
            : [issue.path.join('.'), issue.message],
        ),
      );
  if (slug === 'new' || /^\d+$/.test(slug)) fields.title = 'Choose another title.';
  else if (taken.includes(slug))
    fields.title = 'This title is already in use. Choose another title.';
  if (!parsed.success || Object.keys(fields).length) {
    invalidEdit(reply, fields);
    return;
  }
  return parsed.data;
}
type Params = { id: string };
const prefix = '/api/office/content';
const openShops = shops
  .filter((shop) => shop.status === 'open')
  .map(({ id, name }) => ({ id, name }));

export function registerOfficeContent(app: FastifyInstance, db: Database) {
  const journal = (req: FastifyRequest) => journalListing(db, requestTime(req));
  const calendar = (req: FastifyRequest) => eventListing(db, requestTime(req));
  const findEvent = async (req: FastifyRequest, id: string) => {
    const rows = await calendar(req);
    return rows.find((row) => row.record.slug === id) ?? rows.find((row) => row.id === id);
  };

  app.get(prefix + '/journal', async (req, reply) => {
    if (await officeAccess(db, req, reply)) return journal(req);
  });
  app.post(prefix + '/journal', async (req, reply) => {
    if (!(await officeAccess(db, req, reply))) return;
    const record = draftFrom(officePost, req.body, await takenSlugs(db, 'journal'), reply);
    if (!record) return;
    if ((await missingImages([record.image])).length)
      return invalidEdit(reply, { image: 'No image found at ' + record.image + '.' });
    const actor = await staffSession(db, req, 'office');
    await createDraft(db, 'journal', record.slug, record, actor!.email, requestTime(req));
    return reply.code(201).send({ id: record.slug, revision: 0, record, status: 'draft' });
  });
  app.get<{ Params: Params }>(prefix + '/journal/:id', async (req, reply) => {
    if (!(await officeAccess(db, req, reply))) return;
    return (
      (await journal(req)).find((row) => row.id === req.params.id) ??
      reply.code(404).send({ error: 'Journal post not found.' })
    );
  });
  app.put<{ Params: Params }>(prefix + '/journal/:id', async (req, reply) => {
    if (!(await officeAccess(db, req, reply))) return;
    const change = parseEdit(officeChange(officePost), req.body, reply);
    if (!change) return;
    const current = (await journal(req)).find((row) => row.id === req.params.id);
    if (!current) return reply.code(404).send({ error: 'Journal post not found.' });
    const record = { ...change.record, slug: current.id };
    if (record.image !== current.record.image && (await missingImages([record.image])).length) {
      return invalidEdit(reply, { image: 'No image found at ' + record.image + '.' });
    }
    return (
      (await publish(db, req, 'journal', current.id, change.revision, record)) ??
      editConflict(reply)
    );
  });

  app.get(prefix + '/events', async (req, reply) => {
    if (await officeAccess(db, req, reply)) return { rows: await calendar(req), shops: openShops };
  });
  app.post(prefix + '/events', async (req, reply) => {
    if (!(await officeAccess(db, req, reply))) return;
    const record = draftFrom(officeEvent, req.body, await takenSlugs(db, 'event'), reply);
    if (!record) return;
    if (record.shopId && !openShops.some((shop) => shop.id === record.shopId))
      return invalidEdit(reply, { shopId: 'Choose an open shop.' });
    if (record.time && !simpleTime.test(record.time) && !record.spanish.time)
      return invalidEdit(reply, {
        'spanish.time': 'Enter the Spanish time for a custom schedule.',
      });
    const actor = await staffSession(db, req, 'office');
    const id = await nextEventId(db);
    await createDraft(db, 'event', id, record, actor!.email, requestTime(req));
    return reply.code(201).send({ id, revision: 0, record, status: 'draft', shops: openShops });
  });
  app.get<{ Params: Params }>(prefix + '/events/:id', async (req, reply) => {
    if (!(await officeAccess(db, req, reply))) return;
    const current = await findEvent(req, req.params.id);
    return current
      ? { ...current, shops: openShops }
      : reply.code(404).send({ error: 'Event not found.' });
  });
  app.put<{ Params: Params }>(prefix + '/events/:id', async (req, reply) => {
    if (!(await officeAccess(db, req, reply))) return;
    const change = parseEdit(officeChange(officeEvent), req.body, reply);
    if (!change) return;
    const current = await findEvent(req, req.params.id);
    if (!current) return reply.code(404).send({ error: 'Event not found.' });
    const record = { ...change.record, slug: current.record.slug };
    if (record.shopId && !openShops.some((shop) => shop.id === record.shopId))
      return invalidEdit(reply, { shopId: 'Choose an open shop.' });
    if (record.time && !simpleTime.test(record.time) && !record.spanish.time) {
      return invalidEdit(reply, {
        'spanish.time': 'Enter the Spanish time for a custom schedule.',
      });
    }
    const saved = await publish(db, req, 'event', current.id, change.revision, record);
    return saved ? { ...saved, shops: openShops } : editConflict(reply);
  });
}
