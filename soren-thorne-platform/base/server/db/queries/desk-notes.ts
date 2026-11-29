import { and, asc, desc, eq, lte, sql } from 'drizzle-orm';
import type { Database } from '../index.ts';
import { auditLog, deskCustomerNotes, deskNotes, staff } from '../schema.ts';
import { recordAudit } from './audit.ts';
import { ApiError } from '../../lib/errors.ts';

type NotesContext = { kind: 'reservation' | 'customer'; id: string };
type Author = { email: string; name: string };

export function reservationNotes(db: Database, ref: string, at: Date) {
  return db
    .select({
      id: deskNotes.id,
      body: deskNotes.body,
      author: staff.name,
      authorEmail: staff.email,
      createdAt: deskNotes.createdAt,
      editedAt: deskNotes.editedAt,
      version: deskNotes.version,
    })
    .from(deskNotes)
    .innerJoin(staff, eq(staff.email, deskNotes.authorEmail))
    .where(and(eq(deskNotes.ref, ref), lte(deskNotes.createdAt, at)))
    .orderBy(asc(deskNotes.createdAt), asc(deskNotes.id));
}

export function customerNotes(db: Database, customerKey: string, at: Date) {
  return db
    .select({
      id: deskCustomerNotes.id,
      body: deskCustomerNotes.body,
      author: staff.name,
      authorEmail: staff.email,
      createdAt: deskCustomerNotes.createdAt,
      editedAt: deskCustomerNotes.editedAt,
      version: deskCustomerNotes.version,
    })
    .from(deskCustomerNotes)
    .innerJoin(staff, eq(staff.email, deskCustomerNotes.authorEmail))
    .where(
      and(eq(deskCustomerNotes.customerKey, customerKey), lte(deskCustomerNotes.createdAt, at)),
    )
    .orderBy(asc(deskCustomerNotes.createdAt), asc(deskCustomerNotes.id));
}

export async function saveDeskNote(
  db: Database,
  context: NotesContext,
  author: Author,
  at: Date,
  body: string,
  id?: number,
  version?: number,
) {
  return db.transaction(async (tx) => {
    const table = context.kind === 'reservation' ? deskNotes : deskCustomerNotes;
    const keyColumn =
      context.kind === 'reservation' ? deskNotes.ref : deskCustomerNotes.customerKey;
    const belongs =
      id === undefined
        ? undefined
        : and(eq(table.id, id), eq(keyColumn, context.id), lte(table.createdAt, at));
    const [before] = belongs ? await tx.select().from(table).where(belongs).for('update') : [];
    if (id !== undefined && !before)
      throw new ApiError(404, 'note_not_found', 'This note could not be found.');
    if (before && before.authorEmail !== author.email) {
      throw new ApiError(403, 'note_owner_required', 'You can only edit your own notes.');
    }
    if (before && (before.version !== version || (before.editedAt && before.editedAt > at))) {
      throw new ApiError(409, 'stale_note', 'Someone changed this note. Reload it before saving.');
    }
    const [after] = belongs
      ? await tx
          .update(table)
          .set({ body, editedAt: at, version: (version ?? 0) + 1 })
          .where(belongs)
          .returning()
      : context.kind === 'reservation'
        ? await tx
            .insert(deskNotes)
            .values({ ref: context.id, body, authorEmail: author.email, createdAt: at })
            .returning()
        : await tx
            .insert(deskCustomerNotes)
            .values({ customerKey: context.id, body, authorEmail: author.email, createdAt: at })
            .returning();
    await recordAudit(tx, {
      actor: author.email,
      action: before ? 'note.edited' : 'note.added',
      entity: context.kind,
      entityId: context.id,
      at,
      before: before ?? null,
      after,
    });
    return {
      id: after.id,
      body: after.body,
      author: author.name,
      authorEmail: author.email,
      createdAt: after.createdAt,
      editedAt: after.editedAt,
      version: after.version,
    };
  });
}

export async function reservationActivity(
  db: Database,
  ref: string,
  at: Date,
  page: number,
  limit: number,
) {
  const where = and(
    eq(auditLog.entity, 'reservation'),
    eq(auditLog.entityId, ref),
    lte(auditLog.at, at),
  );
  const [entries, [{ total }]] = await Promise.all([
    db
      .select({
        id: auditLog.id,
        action: auditLog.action,
        actor: auditLog.actor,
        name: staff.name,
        at: auditLog.at,
      })
      .from(auditLog)
      .leftJoin(staff, eq(auditLog.actor, staff.email))
      .where(where)
      .orderBy(desc(auditLog.at), desc(auditLog.id))
      .limit(limit)
      .offset((page - 1) * limit),
    db
      .select({ total: sql<number>`count(*)::int` })
      .from(auditLog)
      .where(where),
  ]);
  return { entries, total };
}
