import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Database } from '../../db/index.ts';
import { ApiError } from '../../lib/errors.ts';
import { customerSession } from '../../lib/session.ts';

export async function accountViewer(db: Database, request: FastifyRequest, reply: FastifyReply) {
  reply.header('cache-control', 'no-store');
  const customer = await customerSession(db, request);
  if (!customer) throw new ApiError(401, 'SIGN_IN', 'Sign in to your account.');
  return customer;
}
