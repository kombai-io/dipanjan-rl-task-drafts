import type { FastifyInstance } from 'fastify';
import { HemProblem } from './hems.ts';

export function registerHemErrorHandler(scope: FastifyInstance) {
  scope.setErrorHandler((error, _request, reply) => {
    if (!(error instanceof HemProblem)) throw error;
    const { statusCode, message, field } = error;
    return reply.code(statusCode).send({
      error: {
        code: statusCode === 404 ? 'NOT_FOUND' : statusCode === 409 ? 'CONFLICT' : 'HEM_ERROR',
        message,
        ...(field && { fields: { [field]: message } }),
      },
    });
  });
}
