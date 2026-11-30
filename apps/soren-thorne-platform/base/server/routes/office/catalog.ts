import { createReadStream } from 'node:fs';
import { extname } from 'node:path';
import { z } from 'zod';
import type { FastifyInstance } from 'fastify';
import {
  catalogImagePath,
  officeBrand,
  officeChange,
  officeCollection,
  officeProductEdit,
} from '@st/shared/contracts/office-catalog';
import type { Database } from '../../db/index.ts';
import {
  applyProductEdit,
  listBrands,
  listCollections,
  listProducts,
  listRevised,
  localImagePath,
  missingImages,
  productForOffice,
  readProduct,
  saveProduct,
  saveRecord,
} from '../../office/catalog-records.ts';
import { editConflict, invalidEdit, officeAccess, parseEdit } from '../../office/http.ts';

type Params = { id: string };
const prefix = '/api/office/catalog';
const imageQuery = z.object({ path: catalogImagePath });
const types: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
};

export function registerOfficeCatalog(app: FastifyInstance, db: Database) {
  const brands = async () => listRevised(db, 'brand', await listBrands(db), (row) => row.id);
  const collections = () => listRevised(db, 'collection', listCollections(), (row) => row.id);

  app.get(prefix + '/assets', async (req, reply) => {
    if (!(await officeAccess(db, req, reply))) return;
    const image = imageQuery.safeParse(req.query);
    if (!image.success) return reply.code(400).send({ error: 'Enter an image path.' });
    const { path } = image.data;
    if ((await missingImages([path])).length)
      return reply.code(404).send({ error: 'Image not found.' });
    return reply
      .type(types[extname(path).toLowerCase()])
      .send(createReadStream(localImagePath(path)));
  });

  app.get(prefix + '/products', async (req, reply) => {
    if (await officeAccess(db, req, reply)) return listProducts(db);
  });
  app.get<{ Params: Params }>(prefix + '/products/:id', async (req, reply) => {
    if (!(await officeAccess(db, req, reply))) return;
    const entry = await readProduct(db, req.params.id);
    return entry
      ? { ...entry, record: productForOffice(entry.record) }
      : reply.code(404).send({ error: 'Product not found.' });
  });
  app.put<{ Params: Params }>(prefix + '/products/:id', async (req, reply) => {
    if (!(await officeAccess(db, req, reply))) return;
    const change = parseEdit(officeChange(officeProductEdit), req.body, reply);
    if (!change) return;
    const current = await readProduct(db, req.params.id);
    if (!current) return reply.code(404).send({ error: 'Product not found.' });
    if (current.revision !== change.revision) return editConflict(reply);
    const edit = change.record;
    if (edit.section === 'details') {
      const rows = await listProducts(db);
      const fields: Record<string, string> = {};
      if (!rows.some((piece) => piece.brand === edit.brand))
        fields.brand = 'Choose a catalog brand.';
      if (!rows.some((piece) => piece.category === edit.category))
        fields.category = 'Choose a catalog category.';
      if (edit.details.length !== edit.spanish.details.length)
        fields['spanish.details'] = 'Enter a Spanish line for each English detail.';
      if (Object.keys(fields).length) return invalidEdit(reply, fields);
    }
    if (edit.section === 'images') {
      const paths = [edit.image, ...edit.gallery.map((image) => image.src)];
      if (new Set(paths).size !== paths.length)
        return invalidEdit(reply, { image: 'Use a different path for each image.' });
      const missing = await missingImages(paths);
      if (missing.length)
        return invalidEdit(reply, { image: 'No image found at ' + missing.join(', ') + '.' });
    }
    const updated = applyProductEdit(current.record, edit);
    const saved = await saveProduct(db, current.id, current.revision, updated);
    return saved ? { ...saved, record: productForOffice(saved.record) } : editConflict(reply);
  });

  app.get(prefix + '/brands', async (req, reply) => {
    if (await officeAccess(db, req, reply)) return brands();
  });
  app.get<{ Params: Params }>(prefix + '/brands/:id', async (req, reply) => {
    if (!(await officeAccess(db, req, reply))) return;
    return (
      (await brands()).find((row) => row.id === req.params.id) ??
      reply.code(404).send({ error: 'Brand not found.' })
    );
  });
  app.put<{ Params: Params }>(prefix + '/brands/:id', async (req, reply) => {
    if (!(await officeAccess(db, req, reply))) return;
    const change = parseEdit(officeChange(officeBrand), req.body, reply);
    if (!change) return;
    const current = (await brands()).find((row) => row.id === req.params.id);
    if (!current) return reply.code(404).send({ error: 'Brand not found.' });
    const record = {
      ...current.record,
      ...change.record,
      id: current.id,
      note: change.record.note,
      spanishNote: change.record.spanishNote,
    };
    return (
      (await saveRecord(db, 'brand', current.id, change.revision, record)) ?? editConflict(reply)
    );
  });

  app.get(prefix + '/collections', async (req, reply) => {
    if (await officeAccess(db, req, reply)) return collections();
  });
  app.get<{ Params: Params }>(prefix + '/collections/:id', async (req, reply) => {
    if (!(await officeAccess(db, req, reply))) return;
    return (
      (await collections()).find((row) => row.id === req.params.id) ??
      reply.code(404).send({ error: 'Collection not found.' })
    );
  });
  app.put<{ Params: Params }>(prefix + '/collections/:id', async (req, reply) => {
    if (!(await officeAccess(db, req, reply))) return;
    const change = parseEdit(officeChange(officeCollection), req.body, reply);
    if (!change) return;
    const current = (await collections()).find((row) => row.id === req.params.id);
    if (!current) return reply.code(404).send({ error: 'Collection not found.' });
    const record = { ...change.record, id: current.id };
    const rows = await listProducts(db);
    if (
      record.rule === 'category' &&
      record.categories.some((category) => !rows.some((row) => row.category === category))
    ) {
      return invalidEdit(reply, { categories: 'Choose categories from the catalog.' });
    }
    if (
      record.rule === 'manual' &&
      record.pieces.some((slug) => !rows.some((row) => row.slug === slug))
    ) {
      return invalidEdit(reply, { pieces: 'Choose products from the catalog.' });
    }
    return (
      (await saveRecord(db, 'collection', current.id, change.revision, record)) ??
      editConflict(reply)
    );
  });
}
