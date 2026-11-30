import { expect, it } from 'vitest';
import { compareRegisters } from '@st/shared/contracts/reconciliation';
import { openDatabase } from '../index.ts';
import { auditLog } from '../schema.ts';
import { readSeed } from '../../../shop-system/seed.ts';
import { platformRegister, reconcileDays, tillRegister } from './reconciliation.ts';
it('reconciles independent historical confirmations and later register activity at the report clock', async () => {
  const conn = await openDatabase('memory://', '');
  try {
    const seed = readSeed();
    const at = new Date('2026-11-15T17:32Z');
    const platform = await platformRegister(conn.db, '2026-11-13', at);
    const shop = await tillRegister(
      { reservations: async () => seed.reservations },
      '2026-11-13',
      at,
    );
    expect(
      compareRegisters(platform, shop)
        .filter((r) => r.finding !== 'Matches')
        .map((r) => [r.ref, r.finding]),
    ).toEqual([
      ['ST-30B9', 'Repeated confirmation'],
      ['ST-3172', 'Line count differs'],
    ]);
    const ref = 'ST-ABC3',
      createdAt = '2027-04-23T02:30:00Z',
      when = new Date('2027-04-23T04:00Z');
    const detail = { ref, createdAt, items: [{}, {}] };
    await conn.db.insert(auditLog).values([
      {
        entity: 'reservation',
        entityId: ref,
        actor: 'guest',
        action: 'reserve',
        at: new Date(createdAt),
        after: detail,
      },
      {
        entity: 'reservation',
        entityId: ref,
        actor: 'guest',
        action: 'cancel',
        at: when,
        after: {
          ...detail,
          items: [{ cancelledAt: when.toISOString() }, { cancelledAt: when.toISOString() }],
        },
      },
    ]);
    const active = await platformRegister(conn.db, '2027-04-22', new Date(createdAt));
    expect(active).toEqual([{ ref, lines: 2, status: 'recorded' }]);
    const ended = await platformRegister(conn.db, '2027-04-22', when);
    expect(compareRegisters(active, ended)[0].finding).toBe('Status differs');
    expect(await platformRegister(conn.db, '2027-04-23', when)).toEqual([]);
    expect(compareRegisters([], active)[0].finding).toBe('Missing confirmation');
    expect(compareRegisters(active, [])[0].finding).toBe('Missing at till');
  } finally {
    await conn.close();
  }
});

it('counts each day’s references and mismatches over a range with one register read', async () => {
  const conn = await openDatabase('memory://', '');
  try {
    const seed = readSeed();
    let reads = 0;
    const vendor = {
      reservations: async () => {
        reads++;
        return seed.reservations;
      },
    };
    const at = new Date('2026-11-15T17:32Z');
    const days = await reconcileDays(conn.db, vendor, '2026-11-13', 7, at);
    expect(reads).toBe(1);
    expect(days.map((d) => d.day)).toEqual([
      '2026-11-13',
      '2026-11-12',
      '2026-11-11',
      '2026-11-10',
      '2026-11-09',
      '2026-11-08',
      '2026-11-07',
    ]);
    const thirteenth = days[0];
    const platform = await platformRegister(conn.db, '2026-11-13', at);
    const till = await tillRegister(vendor, '2026-11-13', at);
    const compared = compareRegisters(platform, till);
    expect(thirteenth).toEqual({
      day: '2026-11-13',
      compared: compared.length,
      mismatches: 2,
    });
  } finally {
    await conn.close();
  }
});
