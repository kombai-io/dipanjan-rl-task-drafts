import { createHash, randomBytes } from 'node:crypto';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { and, eq, gt, lte, sql } from 'drizzle-orm';
import { clockParams } from '@st/shared/contracts/service';
import { recordAudit } from '../db/queries/audit.ts';
import { customerProfile, type CustomerProfile } from '@st/shared/contracts/session';
import type { Database } from '../db/index.ts';
import { customers, customerSessions, staff, staffSessions } from '../db/schema.ts';
import { clock } from './clock.ts';

export type StaffArea = 'desk' | 'office';
type Area = StaffArea | 'web';
const deskIdleMs = 10 * 60 * 60_000;
const deskRoles = new Set(['associate', 'staff', 'manager']);
const officeRoles = new Set(['owner', 'marketing', 'engineering', 'developer']);

function hasAccess(area: StaffArea, user: { shopId: string | null; role: string }) {
  return area === 'desk'
    ? Boolean(user.shopId && deskRoles.has(user.role))
    : user.shopId === null && officeRoles.has(user.role);
}

export function requestTime(req: FastifyRequest) {
  return clock(clockParams.parse(req.query).asOf);
}

function digest(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

function sessionKey(req: FastifyRequest, area: Area) {
  const prefix = 'st_' + area + '=';
  const cookie = req.headers.cookie
    ?.split(';')
    .map((value) => value.trim())
    .find((value) => value.startsWith(prefix));
  return cookie ? digest(cookie.slice(prefix.length)) : undefined;
}

function sendCookie(res: FastifyReply, area: Area, token: string) {
  const attributes = 'Path=/api/' + area + '; HttpOnly; SameSite=Strict';
  res.header(
    'set-cookie',
    'st_' + area + '=' + token + '; ' + attributes + (token ? '' : '; Max-Age=0'),
  );
}

function newSession(createdAt: Date, duration = 24 * 60 * 60_000) {
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(createdAt.getTime() + duration);
  return { token, record: { tokenHash: digest(token), createdAt, expiresAt } };
}

export async function staffSession(db: Database, req: FastifyRequest, area: StaffArea) {
  const time = requestTime(req);
  const hash = sessionKey(req, area);
  if (!hash) return;
  const [row] = await db
    .select({ user: staff })
    .from(staffSessions)
    .innerJoin(staff, eq(staff.email, staffSessions.email))
    .where(
      and(
        eq(staffSessions.tokenHash, hash),
        eq(staffSessions.area, area),
        lte(staffSessions.createdAt, time),
        gt(staffSessions.expiresAt, time),
      ),
    );
  if (!row || !hasAccess(area, row.user)) return;
  if (area === 'desk' && req.headers['x-st-background'] !== '1') {
    const renewed = new Date(time.getTime() + deskIdleMs);
    // A slower request must never shorten the shift of another open till tab.
    await db
      .update(staffSessions)
      .set({
        expiresAt: sql`greatest(${staffSessions.expiresAt}, ${renewed.toISOString()}::timestamptz)`,
      })
      .where(eq(staffSessions.tokenHash, hash));
  }
  return row.user;
}

export async function customerSession(
  db: Database,
  req: FastifyRequest,
): Promise<CustomerProfile | undefined> {
  const time = requestTime(req);
  const hash = sessionKey(req, 'web');
  if (!hash) return;
  const [row] = await db
    .select({ user: customers })
    .from(customerSessions)
    .innerJoin(customers, eq(customers.id, customerSessions.customerId))
    .where(
      and(
        eq(customerSessions.tokenHash, hash),
        lte(customerSessions.createdAt, time),
        gt(customerSessions.expiresAt, time),
      ),
    );
  return row && customerProfile.parse(row.user);
}

export async function signInStaff(
  db: Database,
  req: FastifyRequest,
  res: FastifyReply,
  area: StaffArea,
  email: string,
) {
  const time = requestTime(req);
  const [user] = await db.select().from(staff).where(eq(staff.email, email));
  if (!user || !hasAccess(area, user)) return res.code(403).send({ error: 'Access denied' });
  const { token, record } = newSession(time, area === 'desk' ? deskIdleMs : undefined);
  await db.transaction(async (tx) => {
    await tx.insert(staffSessions).values({ ...record, email, area });
    await recordAudit(tx, {
      actor: email,
      entity: 'session',
      entityId: area,
      action: 'sign-in',
      at: time,
      before: null,
      after: { area },
    });
  });
  sendCookie(res, area, token);
  return res.send(user);
}

export async function signInCustomer(
  db: Database,
  req: FastifyRequest,
  res: FastifyReply,
  email: string,
) {
  const time = requestTime(req);
  const [user] = await db.select().from(customers).where(eq(customers.email, email));
  if (!user) return res.code(403).send({ error: 'Access denied' });
  const { token, record } = newSession(time);
  await db.transaction(async (tx) => {
    await tx.insert(customerSessions).values({ ...record, customerId: user.id });
    await recordAudit(tx, {
      actor: user.id,
      entity: 'session',
      entityId: 'web',
      action: 'sign-in',
      at: time,
      before: null,
      after: { area: 'web' },
    });
  });
  sendCookie(res, 'web', token);
  return res.send(customerProfile.parse(user));
}

export async function endSession(db: Database, req: FastifyRequest, res: FastifyReply, area: Area) {
  const at = requestTime(req);
  const hash = sessionKey(req, area);
  if (hash) {
    await db.transaction(async (tx) => {
      const [row] =
        area === 'web'
          ? await tx
              .delete(customerSessions)
              .where(eq(customerSessions.tokenHash, hash))
              .returning()
          : await tx
              .delete(staffSessions)
              .where(and(eq(staffSessions.tokenHash, hash), eq(staffSessions.area, area)))
              .returning();
      if (row)
        await recordAudit(tx, {
          actor: 'email' in row ? row.email : row.customerId,
          entity: 'session',
          entityId: area,
          action: 'sign-out',
          at,
          before: { area },
          after: null,
        });
    });
  }
  sendCookie(res, area, '');
  return res.code(204).send();
}
