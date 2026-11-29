import { VendorHttpError } from '../shop-system/client.ts';
import type { FastifyInstance } from 'fastify';
import { ZodError } from 'zod';
import type { ServiceProblem } from '@st/shared/contracts/service';

export class ApiError extends Error {
  constructor(
    readonly statusCode: number,
    readonly code: string,
    message: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

const codes: Record<number, string> = {
  400: 'INVALID_REQUEST',
  401: 'SIGN_IN_REQUIRED',
  403: 'ACCESS_DENIED',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  429: 'RATE_LIMITED',
  502: 'SERVICE_UNAVAILABLE',
};

export function installErrors(app: FastifyInstance) {
  app.addHook('preSerialization', async (_request, reply, payload) => {
    if (
      reply.statusCode >= 400 &&
      payload &&
      typeof payload === 'object' &&
      'error' in payload &&
      typeof payload.error === 'string'
    ) {
      const message =
        'message' in payload && typeof payload.message === 'string'
          ? payload.message
          : payload.error;
      const fields = 'fields' in payload ? (payload.fields as Record<string, string>) : undefined;
      return {
        error: { code: codes[reply.statusCode] ?? 'REQUEST_FAILED', message, fields },
      } satisfies ServiceProblem;
    }
    return payload;
  });
  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ZodError) {
      const fields: Record<string, string> = {};
      for (const issue of error.issues) fields[issue.path.join('.') || 'form'] ??= issue.message;
      return reply.code(400).send({
        error: { code: 'INVALID_REQUEST', message: 'Check the highlighted fields.', fields },
      });
    }
    if (error instanceof VendorHttpError) {
      if (error.retryAfter !== undefined) reply.header('retry-after', String(error.retryAfter));
      return reply
        .code(error.statusCode)
        .send({ error: { code: error.code, message: error.message, fields: error.fields } });
    }
    if (error instanceof ApiError) {
      return reply
        .code(error.statusCode)
        .send({ error: { code: error.code, message: error.message, fields: error.fields } });
    }
    if (
      error instanceof Error &&
      'statusCode' in error &&
      typeof error.statusCode === 'number' &&
      error.statusCode < 500
    ) {
      return reply.code(error.statusCode).send({ error: error.message });
    }
    request.log.error(error);
    return reply.code(502).send({ error: 'Shop service unavailable' });
  });
}
