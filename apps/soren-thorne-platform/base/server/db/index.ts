import { seedCopySources } from './queries/copy-sources.ts';
import { seedLookbooks } from './queries/lookbooks.ts';
import { seedCustomerRequests } from './queries/customer-requests.ts';
import { seedStudio } from './queries/office-studio-seed.ts';
import { seedRota } from './queries/office-rota-seed.ts';
import { seedHistoricalMail } from './queries/office-historical-mail.ts';
import { seedDeskIssues } from './queries/desk-issues.ts';
import { seedOfficeWork } from './seed-office-work.ts';
import { PGlite } from '@electric-sql/pglite';
import { drizzle as embedded } from 'drizzle-orm/pglite';
import { drizzle as postgresDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { sql, eq } from 'drizzle-orm';
import { readdir, readFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { productRecord, eventRecord } from '@st/shared/contracts/catalog';
import { customerProfile, staffProfile } from '@st/shared/contracts/session';
import { z } from 'zod';
import { seedHems } from './seed-hems.ts';
import * as schema from './schema.ts';

export const serverRoot = dirname(
  createRequire(import.meta.url).resolve('@st/server/package.json'),
);
export async function openDatabase(directory?: string, url = process.env.DATABASE_URL) {
  let db;
  let close: () => Promise<void>;
  if (url) {
    const connection = postgres(url);
    db = postgresDatabase(connection, { schema });
    close = () => connection.end();
  } else {
    const location = directory ?? join(serverRoot, '..', '.data', 'db');
    if (location !== 'memory://') await mkdir(location, { recursive: true });
    const connection = await PGlite.create(location);
    db = embedded(connection, { schema });
    close = () => connection.close();
  }
  try {
    const folder = join(serverRoot, 'db', 'migrations');
    const migrations = (await readdir(folder)).filter((name) => name.endsWith('.sql')).sort();
    await db.transaction(async (tx) => {
      if (url) await tx.execute(sql`select pg_advisory_xact_lock(348151)`);
      await tx.execute(sql`create table if not exists schema_migrations (name text primary key)`);
      for (const name of migrations) {
        const rows = await tx.execute(sql`select name from schema_migrations where name = ${name}`);
        const applied = 'rows' in rows ? rows.rows : rows;
        if (applied.length) continue;
        const source = await readFile(join(folder, name), 'utf8');
        for (const statement of source.split('--> statement-breakpoint'))
          await tx.execute(sql.raw(statement));
        await tx.execute(sql`insert into schema_migrations (name) values (${name})`);
      }
      const read = async (name: string) =>
        JSON.parse(await readFile(join(serverRoot, 'db', 'seed', name + '.json'), 'utf8'));
      const versions = new Set(
        (await tx.select().from(schema.seedVersions)).map((row) => row.name),
      );
      if (!versions.has('catalog')) {
        const catalog = productRecord.array().parse(await read('products'));
        const events = eventRecord.array().parse(await read('events'));
        await tx
          .insert(schema.products)
          .values(catalog.map((record, position) => ({ slug: record.slug, position, record })));
        await tx
          .insert(schema.events)
          .values(events.map((record, position) => ({ position, record })));
        await tx.insert(schema.seedVersions).values({ name: 'catalog' });
      }
      if (!versions.has('shop-accounts')) {
        const team = staffProfile.array().parse(await read('staff'));
        const accounts = customerProfile
          .extend({ joinedAt: z.coerce.date() })
          .array()
          .parse(await read('customers'));
        await tx.insert(schema.staff).values(team).onConflictDoNothing();
        await tx.insert(schema.customers).values(accounts);
        await tx.insert(schema.seedVersions).values({ name: 'shop-accounts' });
      }
      if (!versions.has('autumn-catalog')) {
        const additions = productRecord.array().parse(await read('autumn-products'));
        const order = z
          .string()
          .array()
          .parse(await read('catalog-order'));
        await tx
          .insert(schema.products)
          .values(
            additions.map((record) => ({
              slug: record.slug,
              position: order.indexOf(record.slug),
              record,
            })),
          )
          .onConflictDoNothing();
        for (const [position, slug] of order.entries()) {
          await tx.update(schema.products).set({ position }).where(eq(schema.products.slug, slug));
        }
        const accounts = customerProfile
          .extend({ joinedAt: z.coerce.date() })
          .array()
          .parse(await read('customers-2024-26'));
        await tx.insert(schema.customers).values(accounts).onConflictDoNothing();
        const pieces = z
          .object({
            customerId: z.string(),
            slug: z.string(),
            size: z.string(),
            savedAt: z.coerce.date(),
          })
          .array()
          .parse(await read('saved-pieces'));
        await tx.insert(schema.savedPieces).values(pieces).onConflictDoNothing();
        await tx.insert(schema.seedVersions).values({ name: 'autumn-catalog' });
      }
      if (!versions.has('tailor-tickets')) {
        await seedHems(tx);
        await tx.insert(schema.seedVersions).values({ name: 'tailor-tickets' });
      }
      if (!versions.has('winter-programme')) {
        const programme = eventRecord.array().parse(await read('events'));
        await tx
          .insert(schema.events)
          .values(programme.map((record, position) => ({ position, record })))
          .onConflictDoNothing();
        await tx.insert(schema.seedVersions).values({ name: 'winter-programme' });
      }
      if (!versions.has('lookbooks')) {
        await seedLookbooks(tx);
        await tx.insert(schema.seedVersions).values({ name: 'lookbooks' });
      }
      if (!versions.has('editorial-versions')) {
        await seedStudio(tx);
        await tx.insert(schema.seedVersions).values({ name: 'editorial-versions' });
      }
      if (!versions.has('rota-weeks')) {
        await seedRota(tx);
        await tx.insert(schema.seedVersions).values({ name: 'rota-weeks' });
      }
      if (!versions.has('office-mail-history')) {
        await seedHistoricalMail(tx);
        await tx.insert(schema.seedVersions).values({ name: 'office-mail-history' });
      }
      if (!versions.has('customer-requests')) {
        await seedCustomerRequests(tx);
        await tx.insert(schema.seedVersions).values({ name: 'customer-requests' });
      }
      if (!versions.has('translation-sources')) {
        await seedCopySources(tx);
        await tx.insert(schema.seedVersions).values({ name: 'translation-sources' });
      }
      if (!versions.has('counter-handover')) {
        await seedDeskIssues(tx);
        await tx.insert(schema.seedVersions).values({ name: 'counter-handover' });
      }
      if (!versions.has('attendance-history')) {
        await seedOfficeWork(tx);
        await tx.insert(schema.seedVersions).values({ name: 'attendance-history' });
      }
    });
    return { db, close };
  } catch (error) {
    await close();
    throw error;
  }
}
export type Database = Awaited<ReturnType<typeof openDatabase>>['db'];
