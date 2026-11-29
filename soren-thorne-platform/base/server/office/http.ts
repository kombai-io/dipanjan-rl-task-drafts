import type { FastifyReply, FastifyRequest } from 'fastify';
import type { z } from 'zod';
import type { Database } from '../db/index.ts';
import { staffSession } from '../lib/session.ts';

export async function officeAccess(db: Database, request: FastifyRequest, reply: FastifyReply) {
  reply.header('cache-control', 'no-store');
  if (await staffSession(db, request, 'office')) return true;
  reply.code(401).send({ error: 'Sign in to the back office.' });
  return false;
}

export function parseEdit<T extends z.ZodTypeAny>(
  schema: T,
  body: unknown,
  reply: FastifyReply,
): z.output<T> | undefined {
  const parsed = schema.safeParse(body);
  if (parsed.success) return parsed.data;
  const fields = Object.fromEntries(
    parsed.error.issues.map((issue) => [
      issue.path.filter((segment) => segment !== 'record').join('.'),
      issue.message,
    ]),
  );
  reply.code(400).send({ error: 'Check the marked fields and try again.', fields });
}

export function invalidEdit(reply: FastifyReply, fields: Record<string, string>) {
  return reply.code(400).send({ error: 'Check the marked fields and try again.', fields });
}

export function editConflict(reply: FastifyReply) {
  return reply
    .code(409)
    .send({ error: 'Someone saved a newer version. Reload the record before editing again.' });
}
