import type { FastifyInstance } from 'fastify';
import { slugParams } from '@st/shared/contracts/service';
import { feedbackBody, searchQuery, webAlert } from '@st/shared/contracts/web';
import { customerSession } from '../../lib/session.ts';
import { recordAudit } from '../../db/queries/audit.ts';
import { findPiece, helpTopics, saveFeedback } from '../../db/queries/catalog.ts';
import { ApiError } from '../../lib/errors.ts';
import { searchGroups } from '../../search/sections.ts';
import type { Database } from '../../db/index.ts';
import { requestTime } from '../../lib/session.ts';
import { searchCatalog } from '../../search/index.ts';
import type { ShopSystemClient } from '../../shop-system/client.ts';

export function registerWebCatalog(app: FastifyInstance, db: Database, vendor: ShopSystemClient) {
  app.get<{ Params: { slug: string } }>('/api/web/catalog/:slug', async (request, reply) => {
    requestTime(request);
    const { slug } = slugParams.parse(request.params);
    return (await findPiece(db, slug)) ?? reply.code(404).send({ error: 'Piece not found' });
  });

  app.get('/api/web/search', async (request, reply) => {
    const { q, shop, page, pageSize } = searchQuery.parse(request.query);
    requestTime(request);
    const results = await searchCatalog(db, q, shop);
    if (!results) return reply.code(503).send({ error: 'Search unavailable' });
    if (!page) return results;
    const total = results.products.length;
    const current = Math.min(page, Math.max(1, Math.ceil(total / pageSize)));
    const rows = results.products.slice((current - 1) * pageSize, current * pageSize);
    return {
      products: rows,
      stock: Object.fromEntries(rows.map((piece) => [piece.slug, results.stock[piece.slug]])),
      total,
      pageSize,
      page: current,
    };
  });

  app.get('/api/web/search/groups', async (request) => {
    requestTime(request);
    const { q, shop, lang } = searchQuery.parse(request.query);
    const results = await searchCatalog(db, q, shop);
    const groups = results && (await searchGroups(db, results.products, q, lang));
    if (!groups) throw new ApiError(503, 'SEARCH_UNAVAILABLE', 'Search is unavailable.');
    return groups;
  });

  app.post('/api/web/help/:slug/feedback', async (request, reply) => {
    const { slug } = slugParams.parse(request.params);
    const { helpful } = feedbackBody.parse(request.body);
    if (!Object.hasOwn(helpTopics('en'), slug))
      throw new ApiError(404, 'TOPIC_NOT_FOUND', 'Article not found.');
    await saveFeedback(db, slug, helpful, requestTime(request));
    return reply.code(204).send();
  });

  app.post('/api/web/alerts', async (request, reply) => {
    const at = requestTime(request);
    const body = webAlert.parse(request.body);
    const piece = await findPiece(db, body.slug);
    if (!piece?.sizes.includes(body.size)) return reply.code(404).send({ error: 'Size not found' });
    const result = await vendor.createAlert(body, at);
    if (!result.alreadySubscribed) {
      const user = await customerSession(db, request);
      await recordAudit(db, {
        actor: user?.id ?? body.email,
        action: 'subscribe',
        entity: 'alert',
        entityId: result.id,
        at,
        before: null,
        after: result,
      });
    }
    return reply.code(result.alreadySubscribed ? 200 : 201).send(result);
  });
}
