import { createHash, timingSafeEqual } from 'node:crypto';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import {
  cursorQuery,
  defaultShopSystemApiKey,
  shopSystemApiHeader,
} from '@st/shared/contracts/vendor';
import { ZodError } from 'zod';
import { VendorError } from './vendor-error.ts';

type Window = { count: number; expires: number };

export function authenticateVendor(
  app: FastifyInstance,
  options: { apiKey?: string; maxPerMinute?: number },
) {
  const key = options.apiKey ?? process.env.SHOP_SYSTEM_API_KEY ?? defaultShopSystemApiKey;
  const digest = (value: string) => createHash('sha256').update(value).digest();
  const expected = digest(key);
  const maximum = options.maxPerMinute ?? 300;
  let window: Window = { count: 0, expires: 0 };

  app.addHook('onRequest', async (request, reply) => {
    const header = request.headers[shopSystemApiHeader];
    if (typeof header !== 'string' || !timingSafeEqual(expected, digest(header))) {
      return reply.code(401).send({
        error: { code: 'invalid_api_key', message: 'The shop system API key is required.' },
      });
    }
    const now = Date.now();
    if (now >= window.expires) window = { count: 0, expires: now + 60_000 };
    if (window.count >= maximum) {
      const seconds = Math.max(1, Math.ceil((window.expires - now) / 1000));
      return reply
        .header('Retry-After', String(seconds))
        .code(429)
        .send({
          error: { code: 'rate_limited', message: 'The shop system is busy. Try again shortly.' },
        });
    }
    window.count++;
  });

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ZodError) {
      const fields = Object.fromEntries(
        error.issues.map((issue) => [issue.path.join('.'), issue.message]),
      );
      return reply
        .code(400)
        .send({ error: { code: 'validation_error', message: 'Check the request.', fields } });
    }
    if (error instanceof VendorError) {
      return reply
        .code(error.statusCode)
        .send({ error: { code: error.code, message: error.message, fields: error.fields } });
    }
    request.log.error(error);
    return reply
      .code(500)
      .send({ error: { code: 'shop_system_unavailable', message: 'Shop system unavailable.' } });
  });
}

export function cursorPage<T>(request: FastifyRequest, rows: T[]) {
  const { cursor, limit } = cursorQuery.parse(request.query);
  if (!cursor && !limit) return rows;
  const text = cursor ? Buffer.from(cursor, 'base64url').toString('utf8') : '0';
  if (!/^\d{1,8}$/.test(text))
    throw new VendorError(400, 'The cursor is invalid.', 'invalid_cursor');
  const start = Number(text);
  const end = start + (limit ?? 100);
  return {
    rows: rows.slice(start, end),
    next: end < rows.length ? Buffer.from(String(end)).toString('base64url') : null,
  };
}

export function vendorWriteKey(request: FastifyRequest) {
  const key = request.headers['idempotency-key'];
  if (key === undefined) return;
  if (typeof key !== 'string' || !/^[A-Za-z0-9._:/-]{1,160}$/.test(key)) {
    throw new VendorError(400, 'The idempotency key is invalid.', 'invalid_idempotency_key');
  }
  return key;
}
