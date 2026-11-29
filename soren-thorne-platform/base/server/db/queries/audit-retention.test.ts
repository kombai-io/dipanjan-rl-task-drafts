import { expect, it } from 'vitest';
import { openDatabase } from '../index.ts';
import { auditLog } from '../schema.ts';
import { archiveAudit, changeRetention, retentionSheet } from './audit-retention.ts';
import { auditHistory } from './office-system.ts';
import { scheduledRuns } from '../../jobs/calendar.ts';
it('runs at four on the first day in New York, including after a year boundary', () => {
  for (const [from, expected] of [
    ['2027-03-04T21:00Z', '2027-04-01T08:00:00.000Z'],
    ['2027-12-01T09:01Z', '2028-01-01T09:00:00.000Z'],
  ])
    expect(
      scheduledRuns(new Date(from))
        .find((j) => j.kind === 'audit-retention')
        ?.runAt.toISOString(),
    ).toBe(expected);
});
it('archives a month of entries once', async () => {
  const conn = await openDatabase('memory://', '');
  try {
    const db = conn.db,
      at = new Date('2027-03-01T09:00Z');
    expect((await retentionSheet(db, at)).eligible).toBe(0);
    const cutoff = new Date(+at - 30 * 86400000);
    const actor = 'archive-reader';
    for (const [id, time] of [
      ['before', +cutoff - 1],
      ['boundary', +cutoff],
      ['later', +cutoff + 1],
    ] as const)
      await db.insert(auditLog).values({
        actor,
        action: 'update',
        entity: 'example',
        entityId: id,
        at: new Date(time),
        before: { a: 1 },
        after: { a: 2 },
      });
    await changeRetention(db, { days: 30, version: 0 }, actor, new Date(+at - 1000));
    await expect(changeRetention(db, { days: 1, version: 0 }, actor, at)).rejects.toThrow(
      'changed',
    );
    await archiveAudit(db, at);
    await archiveAudit(db, at);
    const filters = { actor, record: 'example', sort: 'at', dir: 'asc' };
    expect(
      (await auditHistory(db, { ...filters, archive: 'archived' }, at)).rows.map((r) => r.entityId),
    ).toEqual(['before']);
    expect((await auditHistory(db, filters, at)).rows.map((r) => r.entityId)).toEqual([
      'boundary',
      'later',
    ]);
    expect((await auditHistory(db, { ...filters, archive: 'all' }, at)).total).toBe(3);
    expect((await auditHistory(db, filters, new Date(+at - 1))).total).toBe(3);
    const report = await retentionSheet(db, at);
    expect(report.runs).toHaveLength(1);
    expect(report.runs[0].archived).toBeGreaterThan(0);
    expect(report.eligible).toBe(0);
  } finally {
    await conn.close();
  }
});
