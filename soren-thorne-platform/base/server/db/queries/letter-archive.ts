import { and, desc, eq, lte, sql } from 'drizzle-orm';
import {
  archiveQuery,
  editionQuery,
  type LetterArchive,
  type LetterSummary,
  type PublicLetter,
} from '@st/shared/contracts/letter-archive';
import { recordParams } from '@st/shared/contracts/service';
import { officeEditions } from '../office-schema.ts';
import type { Database } from '../index.ts';
import { ApiError } from '../../lib/errors.ts';
const sent = (at: Date) =>
  and(
    eq(officeEditions.domain, 'newsletter'),
    eq(officeEditions.action, 'send'),
    lte(officeEditions.at, at),
  );
const copyField = (lang: 'en' | 'es', field: 'subject' | 'body') =>
  sql<string>`${officeEditions.value} -> ${lang}::text ->> ${field}::text`;
async function sentLetters(db: Database, lang: 'en' | 'es', at: Date): Promise<LetterSummary[]> {
  const letters = await db
    .select({
      id: officeEditions.recordId,
      sent: officeEditions.at,
      subject: copyField(lang, 'subject'),
    })
    .from(officeEditions)
    .where(sent(at))
    .orderBy(desc(officeEditions.at), officeEditions.recordId);
  return letters.map(({ sent, ...row }) => ({ ...row, sentAt: sent.toISOString() }));
}
export async function letterArchive(
  db: Database,
  input: unknown,
  at: Date,
): Promise<LetterArchive> {
  const { lang, q, page: asked, year } = archiveQuery.parse(input);
  const rows = await sentLetters(db, lang, at);
  const years = [...new Set(rows.map((r) => r.sentAt.slice(0, 4)))];
  const matches = rows.filter(
    (r) =>
      (!year || r.sentAt.startsWith(year)) &&
      r.subject.toLocaleLowerCase(lang).includes(q.toLocaleLowerCase(lang)),
  );
  const pages = Math.max(1, Math.ceil(matches.length / 12)),
    page = Math.min(asked, pages),
    offset = (page - 1) * 12;
  return {
    rows: matches.slice(offset, offset + 12),
    years,
    unfiltered: rows.length,
    total: matches.length,
    first: matches.length ? offset + 1 : 0,
    last: Math.min(offset + 12, matches.length),
    page,
    pages,
  };
}
export async function publicLetter(
  db: Database,
  params: unknown,
  input: unknown,
  at: Date,
): Promise<PublicLetter> {
  const { id } = recordParams.parse(params),
    { lang } = editionQuery.parse(input);
  const [row] = await db
    .select({
      id: officeEditions.recordId,
      sent: officeEditions.at,
      subject: copyField(lang, 'subject'),
      body: copyField(lang, 'body'),
    })
    .from(officeEditions)
    .where(and(sent(at), eq(officeEditions.recordId, id)))
    .orderBy(desc(officeEditions.at))
    .limit(1);
  if (!row) throw new ApiError(404, 'EDITION', 'This edition has not been published.');
  const letters = await sentLetters(db, lang, at);
  const index = letters.findIndex((letter) => letter.id === id);
  return {
    id,
    sentAt: row.sent.toISOString(),
    subject: row.subject,
    body: row.body,
    later: index > 0 ? letters[index - 1] : null,
    earlier: index >= 0 ? (letters[index + 1] ?? null) : null,
  };
}
