import type { FastifyInstance } from 'fastify';
import { and, eq, lte } from 'drizzle-orm';
import { slugParams } from '@st/shared/contracts/service';
import { wishlistQuery } from '@st/shared/contracts/web';
import { wishlistPage } from '../db/queries/account.ts';
import { recordAudit } from '../db/queries/audit.ts';
import type { Database } from '../db/index.ts';
import { products, savedPieces } from '../db/schema.ts';
import { wishlistUpdate } from '@st/shared/contracts/account';
import { customerSession, requestTime } from '../lib/session.ts';

export function registerSavedPieces(app: FastifyInstance, db: Database) {
  app.get('/api/web/wishlist', async (req, res) => {
    res.header('cache-control', 'no-store');
    const user = await customerSession(db, req);
    if (!user) return res.code(401).send({ error: 'Sign in' });
    const options = wishlistQuery.parse(req.query);
    const items = await db
      .select({ slug: savedPieces.slug, size: savedPieces.size })
      .from(savedPieces)
      .where(and(eq(savedPieces.customerId, user.id), lte(savedPieces.savedAt, requestTime(req))))
      .orderBy(savedPieces.savedAt, savedPieces.slug);
    if (options.page) return wishlistPage(items, options);
    return { slugs: items.map((row) => row.slug), items };
  });
  app.put('/api/web/wishlist/:slug', async (req, res) => {
    res.header('cache-control', 'no-store');
    const user = await customerSession(db, req);
    if (!user) return res.code(401).send({ error: 'Sign in' });
    const { slug } = slugParams.parse(req.params);
    const { saved, size } = wishlistUpdate.parse(req.body);
    const [piece] = await db
      .select({ record: products.record })
      .from(products)
      .where(eq(products.slug, slug));
    if (!piece) return res.code(404).send({ error: 'Piece not found' });
    if (size && !piece.record.sizes.includes(size))
      return res.code(400).send({ error: 'Unknown size' });
    const key = and(eq(savedPieces.customerId, user.id), eq(savedPieces.slug, slug));
    const at = requestTime(req);
    await db.transaction(async (tx) => {
      const [before] = await tx.select().from(savedPieces).where(key);
      if (saved) {
        const insert = tx
          .insert(savedPieces)
          .values({ customerId: user.id, slug, size: size ?? null, savedAt: at });
        if (size === undefined) await insert.onConflictDoNothing();
        else
          await insert.onConflictDoUpdate({
            target: [savedPieces.customerId, savedPieces.slug],
            set: { size },
          });
      } else {
        await tx.delete(savedPieces).where(key);
      }
      const [after] = await tx.select().from(savedPieces).where(key);
      await recordAudit(tx, {
        actor: user.id,
        action: saved ? 'save' : 'remove',
        entity: 'wishlist',
        entityId: slug,
        at,
        before: before ?? null,
        after: after ?? null,
      });
    });
    return { saved };
  });
}
