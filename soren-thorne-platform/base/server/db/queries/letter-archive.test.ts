import { it, expect } from 'vitest';
import { openDatabase } from '../index.ts';
import { letterArchive, publicLetter } from './letter-archive.ts';
import seed from '../seed/office-campaigns.json';
it('lists only sent issues by clock and exposes original copy without subscriber data', async () => {
  const db = await openDatabase('memory://', '');
  try {
    const first = seed[0],
      at = new Date(first.sendAt);
    expect((await letterArchive(db.db, {}, new Date(+at - 1))).rows).toEqual([]);
    await expect(
      publicLetter(db.db, { id: first.id }, { lang: 'es' }, new Date(+at - 1)),
    ).rejects.toThrow('not been published');
    expect(await publicLetter(db.db, { id: first.id }, { lang: 'es' }, at)).toEqual({
      id: first.id,
      sentAt: first.sendAt,
      ...first.es,
      earlier: null,
      later: null,
    });
    const now = new Date('2028-01-01');
    const second = seed[1];
    const middle = await publicLetter(db.db, { id: second.id }, { lang: 'en' }, now);
    expect(middle.earlier).toEqual({
      id: first.id,
      sentAt: first.sendAt,
      subject: first.en.subject,
    });
    expect(middle.later?.id).toBe(seed[2].id);
    const before = await letterArchive(db.db, { lang: 'es' }, now);
    expect(before.total).toBe(seed.length);
    expect(before.rows).toHaveLength(12);
    const filtered = await letterArchive(
      db.db,
      { year: '2024', q: 'lana', lang: 'es', page: 999 },
      now,
    );
    expect(
      filtered.rows.every((r) => r.sentAt.startsWith('2024') && r.subject.includes('lana')),
    ).toBe(true);
    expect(filtered.total).toBeGreaterThan(0);
    expect(filtered.page).toBe(filtered.pages);
  } finally {
    await db.close();
  }
});
