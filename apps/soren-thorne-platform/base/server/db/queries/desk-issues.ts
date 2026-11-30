import { randomUUID } from 'node:crypto';
import { and, asc, desc, eq, lte } from 'drizzle-orm';
import { z } from 'zod';
import {
  issueKind,
  issueStatus,
  type IssueEdit,
  type IssueInput,
} from '@st/shared/contracts/desk-operations';
import { instant } from '@st/shared/contracts/vendor';
import { ymd } from '@st/shared/pickup';
import { ApiError } from '../../lib/errors.ts';
import type { Database } from '../index.ts';
import { staff } from '../schema.ts';
import { counterIssues, counterIssueNotes } from '../desk-operations-schema.ts';
import source from '../seed/counter-issues.json';
import { recordAudit, type Store } from './audit.ts';
import { requireManager, type CounterActor } from './desk-retail.ts';

type Issue = typeof counterIssues.$inferSelect;
const seed = z.object({
  issues: z
    .object({
      id: z.string(),
      shopId: z.string(),
      title: z.string(),
      kind: issueKind,
      ownerEmail: z.string().email(),
      dueOn: z.string().date(),
      reservationRef: z.string().nullable(),
      status: issueStatus,
      createdAt: instant,
      updatedAt: instant,
      resolvedAt: instant.nullable(),
    })
    .array(),
  notes: z
    .object({
      id: z.string(),
      issueId: z.string(),
      authorEmail: z.string().email(),
      body: z.string(),
      createdAt: instant,
    })
    .array(),
});

export async function seedDeskIssues(db: Store) {
  const data = seed.parse(source);
  await db
    .insert(counterIssues)
    .values(
      data.issues.map((row) => ({
        ...row,
        createdAt: new Date(row.createdAt),
        updatedAt: new Date(row.updatedAt),
        resolvedAt: row.resolvedAt ? new Date(row.resolvedAt) : null,
      })),
    )
    .onConflictDoNothing();
  await db
    .insert(counterIssueNotes)
    .values(data.notes.map((row) => ({ ...row, createdAt: new Date(row.createdAt) })))
    .onConflictDoNothing();
}

function issueAt(issue: Issue, at: Date) {
  return issue.resolvedAt && issue.resolvedAt > at
    ? { ...issue, status: 'open' as const, resolvedAt: null }
    : issue;
}

export function deskOwners(db: Store, shop: string) {
  return db
    .select({ email: staff.email, name: staff.name })
    .from(staff)
    .where(eq(staff.shopId, shop))
    .orderBy(asc(staff.name));
}

export async function issuesAt(db: Database, shop: string, at: Date) {
  const rows = await db
    .select({ issue: counterIssues, owner: staff.name })
    .from(counterIssues)
    .innerJoin(staff, eq(staff.email, counterIssues.ownerEmail))
    .where(and(eq(counterIssues.shopId, shop), lte(counterIssues.createdAt, at)));
  return rows.map((row) => ({ ...issueAt(row.issue, at), owner: row.owner }));
}

async function issueRecord(db: Store, id: string, shop: string, at: Date) {
  const [row] = await db
    .select()
    .from(counterIssues)
    .where(
      and(
        eq(counterIssues.id, id),
        eq(counterIssues.shopId, shop),
        lte(counterIssues.createdAt, at),
      ),
    );
  if (!row) throw new ApiError(404, 'issue_not_found', 'This issue could not be found.');
  return row;
}

export async function getIssue(db: Database, id: string, shop: string, at: Date) {
  const [issue, notes] = await Promise.all([
    issueRecord(db, id, shop, at),
    db
      .select({
        id: counterIssueNotes.id,
        body: counterIssueNotes.body,
        authorEmail: counterIssueNotes.authorEmail,
        author: staff.name,
        createdAt: counterIssueNotes.createdAt,
        editedAt: counterIssueNotes.editedAt,
        version: counterIssueNotes.version,
      })
      .from(counterIssueNotes)
      .innerJoin(staff, eq(staff.email, counterIssueNotes.authorEmail))
      .where(and(eq(counterIssueNotes.issueId, id), lte(counterIssueNotes.createdAt, at)))
      .orderBy(asc(counterIssueNotes.createdAt)),
  ]);
  return { issue: issueAt(issue, at), notes };
}

export async function confirmOwner(db: Store, shop: string, email: string, field = 'ownerEmail') {
  const [owner] = await db
    .select()
    .from(staff)
    .where(and(eq(staff.shopId, shop), eq(staff.email, email)));
  if (!owner)
    throw new ApiError(400, 'invalid_owner', 'Choose a member of this shop.', {
      [field]: 'Choose a member of this shop.',
    });
}
function protectIssue(kind: Issue['kind'], actor: CounterActor) {
  if (kind === 'hold-extension')
    requireManager(actor, 'Only a manager can record a hold extension.');
}

export async function createIssue(
  db: Database,
  shop: string,
  actor: CounterActor,
  at: Date,
  input: IssueInput,
) {
  protectIssue(input.kind, actor);
  const { note, ...details } = input;
  return db.transaction(async (tx) => {
    await confirmOwner(tx, shop, input.ownerEmail);
    const [after] = await tx
      .insert(counterIssues)
      .values({ ...details, id: randomUUID(), shopId: shop, createdAt: at, updatedAt: at })
      .returning();
    const [entry] = await tx
      .insert(counterIssueNotes)
      .values({
        id: randomUUID(),
        issueId: after.id,
        authorEmail: actor.email,
        body: note,
        createdAt: at,
      })
      .returning();
    await recordAudit(tx, {
      actor: actor.email,
      at,
      action: 'created',
      entity: 'issue',
      entityId: after.id,
      before: null,
      after: { issue: after, note: entry },
    });
    return after;
  });
}

export async function editIssue(
  db: Database,
  id: string,
  shop: string,
  actor: CounterActor,
  at: Date,
  input: IssueEdit,
) {
  return db.transaction(async (tx) => {
    const before = await issueRecord(tx, id, shop, at);
    protectIssue(before.kind, actor);
    const { version, ...patch } = input;
    if (before.updatedAt > at || before.version !== version) {
      throw new ApiError(
        409,
        'stale_issue',
        'Someone changed this issue. Reload it before saving.',
      );
    }
    await confirmOwner(tx, shop, patch.ownerEmail);
    const [after] = await tx
      .update(counterIssues)
      .set({
        ...patch,
        updatedAt: at,
        version: version + 1,
        resolvedAt: patch.status === 'open' ? null : (before.resolvedAt ?? at),
      })
      .where(and(eq(counterIssues.id, id), eq(counterIssues.version, version)))
      .returning();
    if (!after)
      throw new ApiError(
        409,
        'stale_issue',
        'Someone changed this issue. Reload it before saving.',
      );
    await recordAudit(tx, {
      actor: actor.email,
      at,
      action: before.status !== after.status ? after.status : 'updated',
      entity: 'issue',
      entityId: id,
      before,
      after,
    });
    return after;
  });
}

export async function addIssueNote(
  db: Database,
  id: string,
  shop: string,
  actor: CounterActor,
  at: Date,
  body: string,
) {
  return db.transaction(async (tx) => {
    await issueRecord(tx, id, shop, at);
    const [after] = await tx
      .insert(counterIssueNotes)
      .values({
        id: randomUUID(),
        issueId: id,
        authorEmail: actor.email,
        body,
        createdAt: at,
      })
      .returning();
    await recordAudit(tx, {
      actor: actor.email,
      at,
      action: 'note.added',
      entity: 'issue',
      entityId: id,
      before: null,
      after,
    });
    const [author] = await tx
      .select({ name: staff.name })
      .from(staff)
      .where(eq(staff.email, actor.email));
    return { ...after, author: author.name };
  });
}

export async function editIssueNote(
  db: Database,
  id: string,
  noteId: string,
  shop: string,
  actor: CounterActor,
  at: Date,
  body: string,
  version: number,
) {
  return db.transaction(async (tx) => {
    await issueRecord(tx, id, shop, at);
    const [before] = await tx
      .select()
      .from(counterIssueNotes)
      .where(
        and(
          eq(counterIssueNotes.issueId, id),
          eq(counterIssueNotes.id, noteId),
          lte(counterIssueNotes.createdAt, at),
        ),
      )
      .for('update');
    if (!before) throw new ApiError(404, 'note_not_found', 'This note could not be found.');
    if (before.authorEmail !== actor.email)
      throw new ApiError(403, 'note_owner_required', 'You can only edit your own notes.');
    if (before.version !== version || (before.editedAt && before.editedAt > at)) {
      throw new ApiError(
        409,
        'stale_note',
        'This note was changed. Reload the issue before saving.',
      );
    }
    const [after] = await tx
      .update(counterIssueNotes)
      .set({ body, editedAt: at, version: version + 1 })
      .where(eq(counterIssueNotes.id, noteId))
      .returning();
    await recordAudit(tx, {
      actor: actor.email,
      at,
      action: 'note.edited',
      entity: 'issue',
      entityId: id,
      before,
      after,
    });
    const [author] = await tx
      .select({ name: staff.name })
      .from(staff)
      .where(eq(staff.email, actor.email));
    return { ...after, author: author.name };
  });
}

export async function handover(db: Database, shop: string, at: Date) {
  const today = ymd(at);
  const open = (await issuesAt(db, shop, at)).filter((issue) => issue.status === 'open');
  const recent = await db
    .select({
      issueId: counterIssueNotes.issueId,
      title: counterIssues.title,
      body: counterIssueNotes.body,
      at: counterIssueNotes.createdAt,
      author: staff.name,
    })
    .from(counterIssueNotes)
    .innerJoin(counterIssues, eq(counterIssues.id, counterIssueNotes.issueId))
    .innerJoin(staff, eq(staff.email, counterIssueNotes.authorEmail))
    .where(and(eq(counterIssues.shopId, shop), lte(counterIssueNotes.createdAt, at)))
    .orderBy(desc(counterIssueNotes.createdAt))
    .limit(5);
  return {
    today,
    open: open.length,
    overdue: open.filter((issue) => issue.dueOn < today).length,
    due: open.filter((issue) => issue.dueOn === today).length,
    recent,
  };
}
