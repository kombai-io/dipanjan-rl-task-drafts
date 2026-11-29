import { count, eq } from 'drizzle-orm';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { serverRoot, type Database } from '../index.ts';
import { products, helpFeedback, newsletterSubscriptions } from '../schema.ts';
import { recordAudit } from './audit.ts';

export { listProducts } from '../../office/catalog-records.ts';

export async function catalogPage(db: Database, page: number, pageSize: number) {
  return db.transaction(async (tx) => {
    const [{ total }] = await tx.select({ total: count() }).from(products);
    const current = Math.min(page, Math.max(1, Math.ceil(total / pageSize)));
    const records = await tx
      .select({ record: products.record })
      .from(products)
      .orderBy(products.position, products.slug)
      .limit(pageSize)
      .offset((current - 1) * pageSize);
    return { rows: records.map((row) => row.record), page: current, pageSize, total };
  });
}

export async function findPiece(db: Database, slug: string) {
  const [row] = await db
    .select({ piece: products.record })
    .from(products)
    .where(eq(products.slug, slug));
  return row?.piece;
}

type HelpTopic = { title: string; summary: string };
export function helpTopics(lang: 'en' | 'es'): Record<string, HelpTopic> {
  return JSON.parse(
    readFileSync(join(serverRoot, '../apps/web/src/i18n', lang, 'public.json'), 'utf8'),
  ).helpItems;
}

export async function saveFeedback(db: Database, slug: string, helpful: boolean, at: Date) {
  await db.transaction(async (tx) => {
    const [row] = await tx.insert(helpFeedback).values({ slug, helpful, at }).returning();
    await recordAudit(tx, {
      actor: 'reader',
      entity: 'help-feedback',
      entityId: String(row.id),
      action: 'answer',
      at,
      before: null,
      after: { slug, helpful },
    });
  });
}

export async function subscribe(db: Database, email: string, at: Date) {
  await db.transaction(async (tx) => {
    const [added] = await tx
      .insert(newsletterSubscriptions)
      .values({ email, subscribedAt: at })
      .onConflictDoNothing()
      .returning();
    if (added)
      await recordAudit(tx, {
        actor: email,
        action: 'subscribe',
        entity: 'newsletter',
        entityId: email,
        at,
        before: null,
        after: { subscribed: true },
      });
  });
}
